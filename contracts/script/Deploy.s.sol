// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {CROPPaymentRouter} from "../src/CROPPaymentRouter.sol";

/// Deploys a CROP router to an approved EVM testnet.
/// Supported testnets: Avalanche Fuji, Polygon Amoy and BNB Smart Chain Testnet.
/// Mainnet deployments are deliberately blocked by this script.
contract Deploy is Script {
    function run() external {
        uint256 id = block.chainid;
        require(id == 43113 || id == 80002 || id == 97, "Unsupported chain: testnets only");

        address paymentToken = vm.envOr("PAYMENT_TOKEN_ADDRESS", address(0));
        if (paymentToken == address(0)) paymentToken = vm.envAddress("USDC_ADDRESS");
        address feeTreasury = vm.envAddress("FEE_TREASURY");
        address settlementTreasury = vm.envAddress("SETTLEMENT_TREASURY");
        address contractOwner = vm.envAddress("CONTRACT_OWNER");
        uint16 feeBps = uint16(vm.envOr("FEE_BPS", uint256(100)));

        vm.startBroadcast();
        CROPPaymentRouter router = new CROPPaymentRouter(
            IERC20(paymentToken), feeTreasury, settlementTreasury, feeBps, contractOwner
        );
        vm.stopBroadcast();

        console.log("Chain ID:", id);
        console.log("Payment token:", paymentToken);
        console.log("CROPPaymentRouter:", address(router));
        console.log("WARNING: testnet deployment only; configure matching CROP API environment variables.");
    }
}
