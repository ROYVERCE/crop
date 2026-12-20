// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {CTZSToken} from "../src/CTZSToken.sol";

/// @notice Deploys the issuer-controlled cTZS contract to Fuji only.
/// @dev Do not use this script for a production/mainnet deployment. Production
///      requires a verified issuer, reserve controls, legal sign-off, multisig
///      administration, independent security review and a separate deployment runbook.
contract DeployCTZSToken is Script {
    function run() external {
        require(block.chainid == 43113, "Fuji testnet only");

        address admin = vm.envAddress("CTZS_ADMIN");
        address issuer = vm.envAddress("CTZS_ISSUER");
        address redemptionOperator = vm.envAddress("CTZS_REDEMPTION_OPERATOR");
        address pauser = vm.envAddress("CTZS_PAUSER");

        vm.startBroadcast();
        CTZSToken token = new CTZSToken(admin, issuer, redemptionOperator, pauser);
        vm.stopBroadcast();

        console.log("Chain ID:", block.chainid);
        console.log("cTZS token:", address(token));
        console.log("Admin:", admin);
        console.log("Issuer:", issuer);
        console.log("Redemption operator:", redemptionOperator);
        console.log("Pauser:", pauser);
        console.log("WARNING: Fuji test deployment; no fiat reserves are created or verified.");
    }
}
