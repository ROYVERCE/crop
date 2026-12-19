// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {CROPPaymentRouter} from "../src/CROPPaymentRouter.sol";

/// Fuji only. Refuses to run on any other chain unless ALLOW_MAINNET=true is explicitly set.
/// Usage: forge script script/Deploy.s.sol --rpc-url fuji --account deployer --broadcast
contract Deploy is Script {
    function run() external {
        require(block.chainid == 43113 || vm.envOr("ALLOW_MAINNET", false), "Fuji (43113) only");
        address usdc = vm.envAddress("USDC_ADDRESS");
        address feeTreasury = vm.envAddress("FEE_TREASURY");
        address settlementTreasury = vm.envAddress("SETTLEMENT_TREASURY");
        address contractOwner = vm.envAddress("CONTRACT_OWNER");
        uint16 feeBps = uint16(vm.envOr("FEE_BPS", uint256(100)));

        vm.startBroadcast();
        CROPPaymentRouter router = new CROPPaymentRouter(IERC20(usdc), feeTreasury, settlementTreasury, feeBps, contractOwner);
        vm.stopBroadcast();
        console.log("CROPPaymentRouter:", address(router));
    }
}
