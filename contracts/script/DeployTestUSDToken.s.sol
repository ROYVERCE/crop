// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {CROPTestUSDToken} from "../src/CROPTestUSDToken.sol";

/// Deploys a worthless tUSD development token on supported EVM testnets only.
contract DeployTestUSDToken is Script {
    function run() external {
        uint256 id = block.chainid;
        require(id == 43113 || id == 80002 || id == 97, "Testnets only");
        address tokenOwner = vm.envAddress("CTZS_TEST_TOKEN_OWNER");

        vm.startBroadcast();
        CROPTestUSDToken token = new CROPTestUSDToken(tokenOwner);
        vm.stopBroadcast();

        console.log("Chain ID:", id);
        console.log("CROP_TEST_USD_TOKEN:", address(token));
        console.log("Owner:", tokenOwner);
        console.log("WARNING: tUSD has no value and is not backed by USD.");
    }
}
