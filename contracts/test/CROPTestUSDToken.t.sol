// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {CROPTestUSDToken} from "../src/CROPTestUSDToken.sol";

contract CROPTestUSDTokenTest is Test {
    CROPTestUSDToken internal token;
    address internal owner = makeAddr("owner");
    address internal alice = makeAddr("alice");

    function setUp() public {
        token = new CROPTestUSDToken(owner);
    }

    function test_MetadataAndDecimals() public view {
        assertEq(token.name(), "CROP Test Dollar");
        assertEq(token.symbol(), "tUSD");
        assertEq(token.decimals(), 6);
    }

    function test_OwnerMintsAndHolderBurns() public {
        vm.prank(owner);
        token.mint(alice, 25_000_000);
        assertEq(token.balanceOf(alice), 25_000_000);

        vm.prank(alice);
        token.burn(5_000_000);
        assertEq(token.balanceOf(alice), 20_000_000);
    }

    function test_NonOwnerCannotMint() public {
        vm.prank(alice);
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, alice));
        token.mint(alice, 1_000_000);
    }
}
