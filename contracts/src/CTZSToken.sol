// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Permit} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import {ERC20Pausable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import {AccessControlDefaultAdminRules} from "@openzeppelin/contracts/access/extensions/AccessControlDefaultAdminRules.sol";

/// @title CTZSToken
/// @notice CROP's issuer-controlled, six-decimal TZS token contract foundation.
/// @dev This contract does NOT prove that off-chain TZS reserves exist. Only deploy
///      a production instance after issuer, reserve custody, redemption process,
///      legal approvals and independent assurance are in place. Admin must be a
///      multisig in production. The initial admin transfer delay is two days.
contract CTZSToken is ERC20, ERC20Permit, ERC20Pausable, AccessControlDefaultAdminRules {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant BURNER_ROLE = keccak256("BURNER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    mapping(bytes32 => bool) public processedDepositIds;
    mapping(bytes32 => bool) public processedRedemptionIds;

    error ZeroAddress();
    error ZeroAmount();
    error EmptyReference();
    error DuplicateDeposit(bytes32 depositId);
    error DuplicateRedemption(bytes32 redemptionId);

    event DepositMinted(bytes32 indexed depositId, address indexed recipient, uint256 amount);
    event RedemptionBurned(bytes32 indexed redemptionId, address indexed account, uint256 amount);

    constructor(address admin, address issuer, address redemptionOperator, address pauser)
        ERC20("CROP Tanzanian Shilling", "cTZS")
        ERC20Permit("CROP Tanzanian Shilling")
        AccessControlDefaultAdminRules(2 days, admin)
    {
        if (admin == address(0) || issuer == address(0) || redemptionOperator == address(0) || pauser == address(0)) {
            revert ZeroAddress();
        }

        _grantRole(MINTER_ROLE, issuer);
        _grantRole(BURNER_ROLE, redemptionOperator);
        _grantRole(PAUSER_ROLE, pauser);
    }

    /// @notice cTZS uses six decimals: 1 TZS = 1e6 base units.
    function decimals() public pure override returns (uint8) {
        return 6;
    }

    /// @notice Mint only after an off-chain deposit has been verified and reconciled.
    /// @dev The issuer is responsible for verifying the actual fiat deposit and reserve.
    function mintForDeposit(bytes32 depositId, address recipient, uint256 amount)
        external
        onlyRole(MINTER_ROLE)
    {
        if (depositId == bytes32(0)) revert EmptyReference();
        if (processedDepositIds[depositId]) revert DuplicateDeposit(depositId);
        if (recipient == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();

        processedDepositIds[depositId] = true;
        _mint(recipient, amount);
        emit DepositMinted(depositId, recipient, amount);
    }

    /// @notice Burn after the off-chain TZS payout has been confirmed.
    /// @dev The holder must approve the redemption operator for the requested amount.
    ///      Never call this before payout confirmation. A failed payout must not burn.
    function burnForRedemption(bytes32 redemptionId, address account, uint256 amount)
        external
        onlyRole(BURNER_ROLE)
    {
        if (redemptionId == bytes32(0)) revert EmptyReference();
        if (processedRedemptionIds[redemptionId]) revert DuplicateRedemption(redemptionId);
        if (account == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();

        processedRedemptionIds[redemptionId] = true;
        _spendAllowance(account, msg.sender, amount);
        _burn(account, amount);
        emit RedemptionBurned(redemptionId, account, amount);
    }

    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    function _update(address from, address to, uint256 value)
        internal
        override(ERC20, ERC20Pausable)
    {
        super._update(from, to, value);
    }
}
