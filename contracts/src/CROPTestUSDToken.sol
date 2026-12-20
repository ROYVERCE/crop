// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title CROPTestUSDToken
/// @notice Worthless development token for testing payment routing on EVM testnets.
/// @dev Not USDC, not USD-backed, not redeemable and not a stablecoin.
contract CROPTestUSDToken is ERC20, Ownable {
    constructor(address initialOwner)
        ERC20("CROP Test Dollar", "tUSD")
        Ownable(initialOwner)
    {}

    function decimals() public pure override returns (uint8) {
        return 6;
    }

    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
}
