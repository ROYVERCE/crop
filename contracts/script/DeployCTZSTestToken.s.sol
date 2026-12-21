// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {CTZSTestToken} from "../src/CTZSTestToken.sol";

/// Deploys a non-redeemable cTZS test token on approved EVM testnets only.
contract DeployCTZSTestToken is Script {
    function run() external {
        uint256 id = block.chainid;
        require(id == 43113 || id == 80002 || id == 97, "Testnets only");
        address tokenOwner = vm.envAddress("CTZS_TEST_TOKEN_OWNER");

        vm.startBroadcast();
        CTZSTestToken token = new CTZSTestToken(tokenOwner);
        vm.stopBroadcast();

        console.log("Chain ID:", id);
        console.log("CTZS_TEST_TOKEN:", address(token));
        console.log("Owner:", tokenOwner);
        console.log("WARNING: test token only; not redeemable or TZS-backed.");
    }
}
