// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {CTZSTestToken} from "../src/CTZSTestToken.sol";
import {CROPConvert} from "../src/CROPConvert.sol";

contract CROPConvertTest is Test {
    CTZSTestToken usdc;
    CTZSTestToken ctzs;
    CROPConvert c;
    address user = address(0xBEEF);

    function setUp() public {
        usdc = new CTZSTestToken(address(this)); // stands in for USDC
        ctzs = new CTZSTestToken(address(this));
        c = new CROPConvert(usdc, ctzs);
        ctzs.mint(address(c), 1_000_000e6);
        usdc.mint(user, 100e6);
        vm.startPrank(user);
        usdc.approve(address(c), type(uint256).max);
        ctzs.approve(address(c), type(uint256).max);
        vm.stopPrank();
    }

    function testFuzzRoundTrip(uint256 amount) public {
        amount = bound(amount, 1, 100e6);
        vm.startPrank(user);
        c.buy(amount, amount * 2500);
        assertEq(ctzs.balanceOf(user), amount * 2500);
        c.sell(amount * 2500, amount);
        assertEq(usdc.balanceOf(user), 100e6);
    }

    function testPausedAndOwnerOnly() public {
        vm.prank(user);
        vm.expectRevert();
        c.setRate(1);
        c.pause();
        vm.prank(user);
        vm.expectRevert();
        c.buy(1e6, 0);
    }
}
