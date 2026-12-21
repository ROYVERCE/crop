import {
  createPublicClient, http, parseAbiItem, decodeEventLog, parseAbi,
  type Hex, type Address, getAddress,
} from "viem";
import { avalancheFuji, polygonAmoy, bscTestnet } from "viem/chains";
import { getPaymentChainConfig } from "@/lib/payment-chains";

const EVENT = parseAbiItem("event PaymentProcessed(bytes32 indexed paymentId, address indexed sender, uint256 grossAmount, uint256 netAmount, uint256 feeAmount)");
const ROUTER_TOKEN_ABI = parseAbi(["function token() view returns (address)"]);
const TOKEN_DECIMALS_ABI = parseAbi(["function decimals() view returns (uint8)"]);

export interface VerifyInput {
  txHash: Hex;
  paymentId: Hex;
  chainId: number;
  expectedSender: Address;
  expectedToken: Address;
  expectedRouter: Address;
}
export interface VerifiedPayment {
  sender: Address;
  grossAmount: bigint;
  netAmount: bigint;
  feeAmount: bigint;
  blockNumber: bigint;
  chainId: number;
}

/** Server-side verification. All chain/token/router values come from the stored payment intent. */
export async function verifyPayment(i: VerifyInput): Promise<VerifiedPayment> {
  const configured = getPaymentChainConfig(i.chainId);
  if (getAddress(configured.routerAddress) !== getAddress(i.expectedRouter)) throw new Error("Payment router does not match the prepared intent");
  if (getAddress(configured.tokenAddress) !== getAddress(i.expectedToken)) throw new Error("Payment token does not match the prepared intent");

  const client = createPublicClient({
    chain: i.chainId === 43113 ? avalancheFuji : i.chainId === 80002 ? polygonAmoy : bscTestnet,
    transport: http(configured.rpcUrl, { timeout: 12_000, retryCount: 2 }),
  });

  if (await client.getChainId() !== i.chainId) throw new Error("RPC chain ID mismatch");

  const routerToken = await client.readContract({
    address: configured.routerAddress,
    abi: ROUTER_TOKEN_ABI,
    functionName: "token",
  });
  if (getAddress(routerToken) !== getAddress(configured.tokenAddress)) throw new Error("Router is configured for a different payment token");
  const decimals = await client.readContract({ address: configured.tokenAddress, abi: TOKEN_DECIMALS_ABI, functionName: "decimals" });
  if (decimals !== 6) throw new Error("CROP payment tokens must use 6 decimals in this release");

  let receipt;
  try {
    receipt = await client.getTransactionReceipt({ hash: i.txHash });
  } catch {
    throw new Error("Payment transaction is not indexed yet; retry verification shortly");
  }
  if (receipt.status !== "success") throw new Error("Transaction reverted");
  if (!receipt.to || getAddress(receipt.to) !== getAddress(configured.routerAddress)) {
    throw new Error("Transaction was not sent to the configured CROP router");
  }

  const latestBlock = await client.getBlockNumber();
  const minConfirmations = Number(process.env.MIN_PAYMENT_CONFIRMATIONS ?? 1);
  if (latestBlock - receipt.blockNumber + 1n < BigInt(Math.max(1, minConfirmations))) {
    throw new Error("Payment is included but is waiting for network confirmations");
  }

  for (const log of receipt.logs) {
    if (getAddress(log.address) !== getAddress(configured.routerAddress)) continue;
    try {
      const ev = decodeEventLog({ abi: [EVENT], data: log.data, topics: log.topics });
      if (ev.args.paymentId.toLowerCase() !== i.paymentId.toLowerCase()) continue;
      if (getAddress(ev.args.sender) !== getAddress(i.expectedSender)) throw new Error("Sender mismatch");
      return {
        sender: ev.args.sender,
        grossAmount: ev.args.grossAmount,
        netAmount: ev.args.netAmount,
        feeAmount: ev.args.feeAmount,
        blockNumber: receipt.blockNumber,
        chainId: i.chainId,
      };
    } catch (e) {
      if (e instanceof Error && e.message === "Sender mismatch") throw e;
    }
  }
  throw new Error("No matching CROP PaymentProcessed event was found");
}
