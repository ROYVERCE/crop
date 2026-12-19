import { isAddress, type Address } from "viem";
import { avalancheFuji, polygonAmoy, bscTestnet } from "viem/chains";

export type CropPaymentChain = {
  id: 43113 | 80002 | 97;
  name: string;
  symbol: string;
  explorerUrl: string;
  rpcUrl: string;
  tokenAddress?: Address;
  routerAddress?: Address;
  enabled: boolean;
  reason?: string;
};

const address = (value?: string): Address | undefined =>
  value && isAddress(value) ? value : undefined;

const definitions: CropPaymentChain[] = [
  {
    id: 43113,
    name: "Avalanche Fuji",
    symbol: process.env.NEXT_PUBLIC_FUJI_TOKEN_SYMBOL || "USDC",
    explorerUrl: "https://testnet.snowtrace.io",
    rpcUrl: process.env.NEXT_PUBLIC_AVALANCHE_RPC || avalancheFuji.rpcUrls.default.http[0],
    tokenAddress: address(process.env.NEXT_PUBLIC_USDC_ADDRESS),
    routerAddress: address(process.env.NEXT_PUBLIC_CROP_CONTRACT_ADDRESS),
  },
  {
    id: 80002,
    name: "Polygon Amoy",
    symbol: process.env.NEXT_PUBLIC_POLYGON_AMOY_TOKEN_SYMBOL || "TEST",
    explorerUrl: "https://amoy.polygonscan.com",
    rpcUrl: process.env.NEXT_PUBLIC_POLYGON_AMOY_RPC || polygonAmoy.rpcUrls.default.http[0],
    tokenAddress: address(process.env.NEXT_PUBLIC_POLYGON_AMOY_TOKEN_ADDRESS),
    routerAddress: address(process.env.NEXT_PUBLIC_POLYGON_AMOY_ROUTER_ADDRESS),
  },
  {
    id: 97,
    name: "BNB Smart Chain Testnet",
    symbol: process.env.NEXT_PUBLIC_BNB_TESTNET_TOKEN_SYMBOL || "TEST",
    explorerUrl: "https://testnet.bscscan.com",
    rpcUrl: process.env.NEXT_PUBLIC_BNB_TESTNET_RPC || bscTestnet.rpcUrls.default.http[0],
    tokenAddress: address(process.env.NEXT_PUBLIC_BNB_TESTNET_TOKEN_ADDRESS),
    routerAddress: address(process.env.NEXT_PUBLIC_BNB_TESTNET_ROUTER_ADDRESS),
  },
].map((chain) => ({
  ...chain,
  enabled: Boolean(chain.tokenAddress && chain.routerAddress && chain.rpcUrl),
  reason: chain.tokenAddress && chain.routerAddress ? undefined : "A test token and CROP router must be deployed and configured first.",
}));

export const CROP_PAYMENT_CHAINS = definitions;
export function getPaymentChainConfig(chainId: number): CropPaymentChain {
  const chain = definitions.find((item) => item.id === chainId);
  if (!chain) throw new Error("Unsupported payment network.");
  if (!chain.enabled || !chain.tokenAddress || !chain.routerAddress) {
    throw new Error(`${chain.name} payments are not configured yet. Deploy its test token and CROP router first.`);
  }
  return chain as CropPaymentChain & { tokenAddress: Address; routerAddress: Address };
}
