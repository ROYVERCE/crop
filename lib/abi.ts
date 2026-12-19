import { parseAbi } from "viem";
export const erc20Abi = parseAbi(["function balanceOf(address) view returns (uint256)", "function allowance(address,address) view returns (uint256)", "function approve(address,uint256) returns (bool)", "function decimals() view returns (uint8)"]);
export const routerAbi = parseAbi(["function pay(bytes32 paymentId, uint256 grossAmount)", "function feeBps() view returns (uint16)"]);
