// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @notice TESTNET ONLY. Swaps test USDC and test cTZS from a pre-funded pool at an illustrative rate.
/// @dev Holds no mint rights. Both tokens must have 6 decimals.
contract CROPConvert is Ownable, Pausable, ReentrancyGuard {
    using SafeERC20 for IERC20;
    IERC20 public immutable usdc;
    IERC20 public immutable ctzs;
    uint256 public rate = 2500; // cTZS per 1 USDC

    event Converted(address indexed user, bool usdcToCtzs, uint256 amountIn, uint256 amountOut);
    event RateChanged(uint256 rate);

    constructor(IERC20 usdc_, IERC20 ctzs_) Ownable(msg.sender) {
        usdc = usdc_;
        ctzs = ctzs_;
    }

    function buy(uint256 usdcIn, uint256 minOut) external nonReentrant whenNotPaused {
        uint256 out = usdcIn * rate;
        require(out > 0 && out >= minOut, "bad amount");
        usdc.safeTransferFrom(msg.sender, address(this), usdcIn);
        ctzs.safeTransfer(msg.sender, out);
        emit Converted(msg.sender, true, usdcIn, out);
    }

    function sell(uint256 ctzsIn, uint256 minOut) external nonReentrant whenNotPaused {
        uint256 out = ctzsIn / rate;
        require(out > 0 && out >= minOut, "bad amount");
        uint256 used = out * rate; // never take the remainder
        ctzs.safeTransferFrom(msg.sender, address(this), used);
        usdc.safeTransfer(msg.sender, out);
        emit Converted(msg.sender, false, used, out);
    }

    function setRate(uint256 r) external onlyOwner {
        require(r > 0, "bad rate");
        rate = r;
        emit RateChanged(r);
    }

    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }
    function withdraw(IERC20 token, uint256 amount) external onlyOwner { token.safeTransfer(owner(), amount); }
}
