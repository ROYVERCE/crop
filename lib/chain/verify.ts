import { createPublicClient, http, parseAbiItem, decodeEventLog, type Hex, type Address, getAddress } from "viem";
import { avalancheFuji, avalanche } from "viem/chains";

const EVENT = parseAbiItem("event PaymentProcessed(bytes32 indexed paymentId, address indexed sender, uint256 grossAmount, uint256 netAmount, uint256 feeAmount)");
const ERC20_DECIMALS = parseAbiItem("function decimals() view returns (uint8)");

export interface VerifyInput { txHash: Hex; paymentId: Hex; expectedSender?: Address }
export interface VerifiedPayment { sender: Address; grossAmount: bigint; netAmount: bigint; feeAmount: bigint; blockNumber: bigint }

/** Authoritative on-chain verification via RPC receipt + contract event. Never trusts the browser. */
export async function verifyPayment(i: VerifyInput, client = makeClient()): Promise<VerifiedPayment> {
  const chainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID);
  if (chainId === 43114 && process.env.ALLOW_MAINNET !== "true") throw new Error("Mainnet disabled");
  if ((await client.getChainId()) !== chainId) throw new Error("RPC chain ID mismatch");

  const router = getAddress(process.env.NEXT_PUBLIC_CROP_CONTRACT_ADDRESS!);
  const usdc = getAddress(process.env.NEXT_PUBLIC_USDC_ADDRESS!);
  if ((await client.readContract({ address: usdc, abi: [ERC20_DECIMALS], functionName: "decimals" })) !== 6)
    throw new Error("Configured token does not have 6 decimals");

  const receipt = await client.getTransactionReceipt({ hash: i.txHash });
  if (receipt.status !== "success") throw new Error("Transaction reverted");
  if (receipt.to?.toLowerCase() !== router.toLowerCase()) throw new Error("Transaction not sent to CROP contract");

  for (const log of receipt.logs) {
    if (log.address.toLowerCase() !== router.toLowerCase()) continue; // wrong contract => ignored
    try {
      const ev = decodeEventLog({ abi: [EVENT], data: log.data, topics: log.topics });
      if (ev.args.paymentId.toLowerCase() !== i.paymentId.toLowerCase()) continue;
      if (i.expectedSender && ev.args.sender.toLowerCase() !== i.expectedSender.toLowerCase()) throw new Error("Sender mismatch");
      return { sender: ev.args.sender, grossAmount: ev.args.grossAmount, netAmount: ev.args.netAmount, feeAmount: ev.args.feeAmount, blockNumber: receipt.blockNumber };
    } catch (e) { if (e instanceof Error && e.message === "Sender mismatch") throw e; }
  }
  throw new Error("No matching PaymentProcessed event for this payment ID");
}

function makeClient() {
  const chain = Number(process.env.NEXT_PUBLIC_CHAIN_ID) === 43114 ? avalanche : avalancheFuji;
  return createPublicClient({ chain, transport: http(process.env.NEXT_PUBLIC_AVALANCHE_RPC) });
}
