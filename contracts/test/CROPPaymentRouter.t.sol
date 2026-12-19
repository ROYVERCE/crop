// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {CROPPaymentRouter} from "../src/CROPPaymentRouter.sol";

contract MockUSDC is ERC20 {
    constructor() ERC20("Mock USDC", "USDC") {}
    function decimals() public pure override returns (uint8) { return 6; }
    function mint(address to, uint256 a) external { _mint(to, a); }
}

contract CROPPaymentRouterTest is Test {
    event PaymentProcessed(bytes32 indexed paymentId, address indexed sender, uint256 grossAmount, uint256 netAmount, uint256 feeAmount);

    MockUSDC usdc;
    CROPPaymentRouter router;
    address owner = makeAddr("owner");
    address feeT = makeAddr("feeTreasury");
    address settleT = makeAddr("settlementTreasury");
    address alice = makeAddr("alice");
    address mallory = makeAddr("mallory");
    bytes32 constant ID = keccak256("payment-1");

    function setUp() public {
        usdc = new MockUSDC();
        router = new CROPPaymentRouter(IERC20(address(usdc)), feeT, settleT, 100, owner); // 1%
        usdc.mint(alice, 1_000e6);
    }

    function test_SuccessfulPaymentSplitsFeeAndNet() public {
        vm.startPrank(alice);
        usdc.approve(address(router), 100e6);
        vm.expectEmit(true, true, false, true);
        emit PaymentProcessed(ID, alice, 100e6, 99e6, 1e6);
        router.pay(ID, 100e6);
        vm.stopPrank();
        assertEq(usdc.balanceOf(feeT), 1e6);
        assertEq(usdc.balanceOf(settleT), 99e6);
        assertEq(usdc.balanceOf(address(router)), 0);
        assertTrue(router.processed(ID));
    }

    function test_RevertWhen_InsufficientAllowance() public {
        vm.prank(alice);
        usdc.approve(address(router), 10e6);
        vm.prank(alice);
        vm.expectRevert();
        router.pay(ID, 100e6);
    }

    function test_RevertWhen_InsufficientBalance() public {
        vm.startPrank(alice);
        usdc.approve(address(router), 5_000e6);
        vm.expectRevert();
        router.pay(ID, 5_000e6);
        vm.stopPrank();
    }

    function test_RevertWhen_DuplicatePaymentId() public {
        vm.startPrank(alice);
        usdc.approve(address(router), 200e6);
        router.pay(ID, 100e6);
        vm.expectRevert(abi.encodeWithSelector(CROPPaymentRouter.DuplicatePayment.selector, ID));
        router.pay(ID, 100e6);
        vm.stopPrank();
    }

    function testFuzz_FeeAndNetSumToGross(uint96 amount) public {
        amount = uint96(bound(amount, 1, 1_000e6));
        (uint256 fee, uint256 net) = router.quoteFee(amount);
        assertEq(fee + net, amount);
        assertEq(fee, (uint256(amount) * 100) / 10_000);
    }

    function test_RevertWhen_Paused() public {
        vm.prank(owner);
        router.pause();
        vm.startPrank(alice);
        usdc.approve(address(router), 100e6);
        vm.expectRevert(Pausable.EnforcedPause.selector);
        router.pay(ID, 100e6);
        vm.stopPrank();
        vm.prank(owner);
        router.unpause();
        vm.prank(alice);
        router.pay(ID, 100e6);
    }

    function test_RevertWhen_UnauthorizedAdmin() public {
        bytes memory err = abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, mallory);
        vm.startPrank(mallory);
        vm.expectRevert(err); router.setFeeBps(200);
        vm.expectRevert(err); router.setTreasuries(mallory, mallory);
        vm.expectRevert(err); router.pause();
        vm.stopPrank();
    }

    function test_OwnerCanConfigureWithinCap() public {
        vm.startPrank(owner);
        router.setFeeBps(250);
        vm.expectRevert(abi.encodeWithSelector(CROPPaymentRouter.FeeTooHigh.selector, uint16(501)));
        router.setFeeBps(501);
        vm.expectRevert(CROPPaymentRouter.ZeroAddress.selector);
        router.setTreasuries(address(0), settleT);
        vm.stopPrank();
    }
}
