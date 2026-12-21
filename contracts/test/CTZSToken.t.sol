// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {CTZSToken} from "../src/CTZSToken.sol";

contract CTZSTokenTest is Test {
    CTZSToken internal token;
    address internal admin = makeAddr("admin");
    address internal issuer = makeAddr("issuer");
    address internal redemptionOperator = makeAddr("redemptionOperator");
    address internal pauser = makeAddr("pauser");
    address internal alice = makeAddr("alice");
    address internal mallory = makeAddr("mallory");

    function setUp() public {
        token = new CTZSToken(admin, issuer, redemptionOperator, pauser);
    }

    function test_MetadataAndSixDecimals() public view {
        assertEq(token.name(), "CROP Tanzanian Shilling");
        assertEq(token.symbol(), "cTZS");
        assertEq(token.decimals(), 6);
    }

    function test_IssuerCanMintOnceForVerifiedDepositReference() public {
        bytes32 depositId = keccak256("bank-deposit-001");
        vm.prank(issuer);
        token.mintForDeposit(depositId, alice, 125_000_000);
        assertEq(token.balanceOf(alice), 125_000_000);
        assertEq(token.totalSupply(), 125_000_000);
        assertTrue(token.processedDepositIds(depositId));
    }

    function test_DepositReferenceCannotBeReplayed() public {
        bytes32 depositId = keccak256("bank-deposit-002");
        vm.startPrank(issuer);
        token.mintForDeposit(depositId, alice, 1_000_000);
        vm.expectRevert(abi.encodeWithSelector(CTZSToken.DuplicateDeposit.selector, depositId));
        token.mintForDeposit(depositId, alice, 1_000_000);
        vm.stopPrank();
    }

    function test_NonIssuerCannotMint() public {
        vm.prank(mallory);
        vm.expectRevert();
        token.mintForDeposit(keccak256("deposit"), alice, 1_000_000);
    }

    function test_RedemptionOperatorBurnsOnlyWithHolderApproval() public {
        bytes32 depositId = keccak256("deposit-for-redemption");
        bytes32 redemptionId = keccak256("redemption-001");

        vm.prank(issuer);
        token.mintForDeposit(depositId, alice, 10_000_000);

        vm.prank(alice);
        token.approve(redemptionOperator, 4_000_000);

        vm.prank(redemptionOperator);
        token.burnForRedemption(redemptionId, alice, 4_000_000);

        assertEq(token.balanceOf(alice), 6_000_000);
        assertEq(token.totalSupply(), 6_000_000);
        assertTrue(token.processedRedemptionIds(redemptionId));
    }

    function test_RedemptionCannotBeReplayed() public {
        bytes32 depositId = keccak256("deposit-2");
        bytes32 redemptionId = keccak256("redemption-002");

        vm.prank(issuer);
        token.mintForDeposit(depositId, alice, 5_000_000);
        vm.prank(alice);
        token.approve(redemptionOperator, 5_000_000);

        vm.startPrank(redemptionOperator);
        token.burnForRedemption(redemptionId, alice, 1_000_000);
        vm.expectRevert(abi.encodeWithSelector(CTZSToken.DuplicateRedemption.selector, redemptionId));
        token.burnForRedemption(redemptionId, alice, 1_000_000);
        vm.stopPrank();
    }

    function test_RedemptionOperatorCannotBurnWithoutAllowance() public {
        vm.prank(issuer);
        token.mintForDeposit(keccak256("deposit-3"), alice, 1_000_000);

        vm.prank(redemptionOperator);
        vm.expectRevert();
        token.burnForRedemption(keccak256("redemption-003"), alice, 1_000_000);
    }

    function test_OnlyPauserRoleCanPauseAndUnpause() public {
        vm.prank(mallory);
        vm.expectRevert();
        token.pause();

        vm.prank(pauser);
        token.pause();
        assertTrue(token.paused());

        vm.prank(issuer);
        vm.expectRevert();
        token.mintForDeposit(keccak256("blocked-deposit"), alice, 1_000_000);

        vm.prank(pauser);
        token.unpause();
        assertFalse(token.paused());
    }

    function test_ZeroAmountAndEmptyDepositAreRejected() public {
        vm.startPrank(issuer);
        vm.expectRevert(CTZSToken.EmptyReference.selector);
        token.mintForDeposit(bytes32(0), alice, 1);
        vm.expectRevert(CTZSToken.ZeroAmount.selector);
        token.mintForDeposit(keccak256("zero-amount"), alice, 0);
        vm.stopPrank();
    }
}
