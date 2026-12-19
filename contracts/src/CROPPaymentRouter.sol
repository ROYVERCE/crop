// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Ownable, Ownable2Step} from "@openzeppelin/contracts/access/Ownable2Step.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title CROPPaymentRouter
/// @notice Splits a USDC payment into a platform fee and a net settlement amount.
/// @dev Holds no funds and has no withdrawal function: tokens move sender -> treasuries in one tx.
///      Knows nothing about phone numbers, FX rates or payout providers (all off-chain).
contract CROPPaymentRouter is Ownable2Step, Pausable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    uint16 public constant BPS_DENOMINATOR = 10_000;
    uint16 public constant MAX_FEE_BPS = 500; // hard cap: 5%

    IERC20 public immutable token;
    address public feeTreasury;
    address public settlementTreasury;
    uint16 public feeBps;

    mapping(bytes32 => bool) public processed;

    event PaymentProcessed(
        bytes32 indexed paymentId, address indexed sender, uint256 grossAmount, uint256 netAmount, uint256 feeAmount
    );
    event FeeUpdated(uint16 feeBps);
    event TreasuriesUpdated(address feeTreasury, address settlementTreasury);

    error ZeroAddress();
    error ZeroAmount();
    error InvalidPaymentId();
    error DuplicatePayment(bytes32 paymentId);
    error FeeTooHigh(uint16 feeBps);

    constructor(IERC20 token_, address feeTreasury_, address settlementTreasury_, uint16 feeBps_, address owner_)
        Ownable(owner_)
    {
        if (address(token_) == address(0)) revert ZeroAddress();
        token = token_;
        _setTreasuries(feeTreasury_, settlementTreasury_);
        _setFee(feeBps_);
    }

    /// @notice Pay `grossAmount` USDC. Caller must have approved this contract first.
    function pay(bytes32 paymentId, uint256 grossAmount) external whenNotPaused nonReentrant {
        if (paymentId == bytes32(0)) revert InvalidPaymentId();
        if (grossAmount == 0) revert ZeroAmount();
        if (processed[paymentId]) revert DuplicatePayment(paymentId);
        processed[paymentId] = true;

        uint256 fee = (grossAmount * feeBps) / BPS_DENOMINATOR;
        uint256 net = grossAmount - fee;

        if (fee > 0) token.safeTransferFrom(msg.sender, feeTreasury, fee);
        token.safeTransferFrom(msg.sender, settlementTreasury, net);

        emit PaymentProcessed(paymentId, msg.sender, grossAmount, net, fee);
    }

    function quoteFee(uint256 grossAmount) external view returns (uint256 fee, uint256 net) {
        fee = (grossAmount * feeBps) / BPS_DENOMINATOR;
        net = grossAmount - fee;
    }

    function setFeeBps(uint16 feeBps_) external onlyOwner { _setFee(feeBps_); }

    function setTreasuries(address feeTreasury_, address settlementTreasury_) external onlyOwner {
        _setTreasuries(feeTreasury_, settlementTreasury_);
    }

    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }

    function _setFee(uint16 feeBps_) private {
        if (feeBps_ > MAX_FEE_BPS) revert FeeTooHigh(feeBps_);
        feeBps = feeBps_;
        emit FeeUpdated(feeBps_);
    }

    function _setTreasuries(address f, address s) private {
        if (f == address(0) || s == address(0)) revert ZeroAddress();
        feeTreasury = f;
        settlementTreasury = s;
        emit TreasuriesUpdated(f, s);
    }
}
