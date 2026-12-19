// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {CTZSTestToken} from "../src/CTZSTestToken.sol";

contract CTZSTestTokenTest is Test {
    CTZSTestToken internal token;
    address internal owner = makeAddr("owner");
    address internal alice = makeAddr("alice");
    address internal bob = makeAddr("bob");

    function setUp() public {
        token = new CTZSTestToken(owner);
    }

    function test_MetadataAndDecimals() public view {
        assertEq(token.name(), "CROP Test Tanzanian Shilling");
        assertEq(token.symbol(), "cTZS");
        assertEq(token.decimals(), 6);
    }

    function test_OwnerCanMint() public {
        vm.prank(owner);
        token.mint(alice, 125_000_000);
        assertEq(token.balanceOf(alice), 125_000_000);
        assertEq(token.totalSupply(), 125_000_000);
    }

    function test_NonOwnerCannotMint() public {
        vm.prank(alice);
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, alice));
        token.mint(bob, 1_000_000);
    }

    function test_HolderCanBurnOwnTokens() public {
        vm.prank(owner);
        token.mint(alice, 7_500_000);

        vm.prank(alice);
        token.burn(2_500_000);

        assertEq(token.balanceOf(alice), 5_000_000);
        assertEq(token.totalSupply(), 5_000_000);
    }

    function test_CannotBurnMoreThanBalance() public {
        vm.prank(owner);
        token.mint(alice, 1_000_000);

        vm.prank(alice);
        vm.expectRevert();
        token.burn(1_000_001);
    }

    function test_TransfersWorkLikeERC20() public {
        vm.prank(owner);
        token.mint(alice, 10_000_000);

        vm.prank(alice);
        token.transfer(bob, 3_000_000);

        assertEq(token.balanceOf(alice), 7_000_000);
        assertEq(token.balanceOf(bob), 3_000_000);
    }
}
