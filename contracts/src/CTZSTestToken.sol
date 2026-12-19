// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title CTZSTestToken
/// @notice Test-only cTZS token for CROP development on testnets.
/// @dev NOT TZS, not reserve-backed, not redeemable, and not approved for real payments.
///      Do not deploy to mainnet or describe this token as a real stablecoin.
contract CTZSTestToken is ERC20, Ownable {
    constructor(address initialOwner)
        ERC20("CROP Test Tanzanian Shilling", "cTZS")
        Ownable(initialOwner)
    {}

    /// @notice Six decimals to match CROP's USDC-oriented test accounting.
    function decimals() public pure override returns (uint8) {
        return 6;
    }

    /// @notice Test faucet controlled by the owner. Use only on testnets.
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    /// @notice Holders may burn their own test tokens.
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
}
