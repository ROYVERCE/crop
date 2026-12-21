import {
  createPublicClient,
  getAddress,
  http,
  parseAbi,
} from "viem";
import { avalancheFuji, polygonAmoy, bscTestnet } from "viem/chains";
import { CROP_PAYMENT_CHAINS, getPaymentChainConfig } from "@/lib/payment-chains";

const ROUTER_ABI = parseAbi(["function token() view returns (address)"]);
const TOKEN_ABI = parseAbi(["function decimals() view returns (uint8)"]);

export type ChainHealth = {
  id: number;
  name: string;
  status: "ready" | "missing_configuration" | "rpc_error" | "wrong_chain" | "router_missing" | "token_mismatch" | "wrong_decimals";
  detail: string;
};

export async function inspectPaymentChain(chainId: number): Promise<ChainHealth> {
  const listed = CROP_PAYMENT_CHAINS.find((item) => item.id === chainId);
  if (!listed) {
    return { id: chainId, name: "Unknown network", status: "missing_configuration", detail: "Unsupported chain ID." };
  }
  if (!listed.enabled) {
    return { id: listed.id, name: listed.name, status: "missing_configuration", detail: listed.reason || "Token/router addresses are missing." };
  }

  try {
    const configured = getPaymentChainConfig(chainId);
    const chain = chainId === 43113 ? avalancheFuji : chainId === 80002 ? polygonAmoy : bscTestnet;
    const client = createPublicClient({
      chain,
      transport: http(configured.rpcUrl, { timeout: 6_000, retryCount: 0 }),
    });

    const actualChainId = await client.getChainId();
    if (actualChainId !== chainId) {
      return { id: chainId, name: configured.name, status: "wrong_chain", detail: `RPC returned chain ID ${actualChainId}, expected ${chainId}.` };
    }

    const code = await client.getCode({ address: configured.routerAddress });
    if (!code || code === "0x") {
      return { id: chainId, name: configured.name, status: "router_missing", detail: "No contract bytecode found at the configured CROP router address." };
    }

    const routerToken = await client.readContract({
      address: configured.routerAddress,
      abi: ROUTER_ABI,
      functionName: "token",
    });
    if (getAddress(routerToken) !== getAddress(configured.tokenAddress)) {
      return { id: chainId, name: configured.name, status: "token_mismatch", detail: "The deployed router points to a different ERC-20 token." };
    }

    const decimals = await client.readContract({
      address: configured.tokenAddress,
      abi: TOKEN_ABI,
      functionName: "decimals",
    });
    if (decimals !== 6) {
      return { id: chainId, name: configured.name, status: "wrong_decimals", detail: "The configured payment token must use six decimals." };
    }

    return { id: chainId, name: configured.name, status: "ready", detail: "RPC, router, token and decimals verified." };
  } catch (error) {
    console.error("CROP chain health check failed:", chainId, error);
    return {
      id: chainId,
      name: listed.name,
      status: "rpc_error",
      detail: "Could not reach or verify this RPC/router. Check server logs and RPC credentials.",
    };
  }
}
