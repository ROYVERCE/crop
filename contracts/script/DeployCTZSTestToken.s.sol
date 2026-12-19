// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {CTZSTestToken} from "../src/CTZSTestToken.sol";

/// @notice Deploys the non-redeemable cTZS test token to Avalanche Fuji only.
contract DeployCTZSTestToken is Script {
    function run() external {
        require(block.chainid == 43113, "Fuji testnet only");
        address tokenOwner = vm.envAddress("CTZS_TEST_TOKEN_OWNER");

        vm.startBroadcast();
        CTZSTestToken token = new CTZSTestToken(tokenOwner);
        vm.stopBroadcast();

        console.log("CTZS_TEST_TOKEN:", address(token));
        console.log("Owner:", tokenOwner);
        console.log("WARNING: test token only; not redeemable or TZS-backed.");
    }
}
