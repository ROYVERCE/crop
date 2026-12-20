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

export type ConfiguredCropPaymentChain = CropPaymentChain & {
  tokenAddress: Address;
  routerAddress: Address;
};

const address = (value?: string): Address | undefined =>
  value && isAddress(value) ? value : undefined;

type ChainDefinition = Omit<CropPaymentChain, "enabled" | "reason">;

const rawDefinitions: ChainDefinition[] = [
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
    symbol: process.env.NEXT_PUBLIC_POLYGON_AMOY_TOKEN_SYMBOL || "tUSD",
    explorerUrl: "https://amoy.polygonscan.com",
    rpcUrl: process.env.NEXT_PUBLIC_POLYGON_AMOY_RPC || polygonAmoy.rpcUrls.default.http[0],
    tokenAddress: address(process.env.NEXT_PUBLIC_POLYGON_AMOY_TOKEN_ADDRESS),
    routerAddress: address(process.env.NEXT_PUBLIC_POLYGON_AMOY_ROUTER_ADDRESS),
  },
  {
    id: 97,
    name: "BNB Smart Chain Testnet",
    symbol: process.env.NEXT_PUBLIC_BNB_TESTNET_TOKEN_SYMBOL || "tUSD",
    explorerUrl: "https://testnet.bscscan.com",
    rpcUrl: process.env.NEXT_PUBLIC_BNB_TESTNET_RPC || bscTestnet.rpcUrls.default.http[0],
    tokenAddress: address(process.env.NEXT_PUBLIC_BNB_TESTNET_TOKEN_ADDRESS),
    routerAddress: address(process.env.NEXT_PUBLIC_BNB_TESTNET_ROUTER_ADDRESS),
  },
];

export const CROP_PAYMENT_CHAINS: CropPaymentChain[] = rawDefinitions.map((chain) => {
  const enabled = Boolean(chain.tokenAddress && chain.routerAddress && chain.rpcUrl);
  return {
    ...chain,
    enabled,
    reason: enabled ? undefined : "A 6-decimal test token and CROP router must be deployed and configured first.",
  };
});

export function getPaymentChainConfig(chainId: number): ConfiguredCropPaymentChain {
  const chain = CROP_PAYMENT_CHAINS.find((item) => item.id === chainId);
  if (!chain) throw new Error("Unsupported payment network.");
  if (!chain.enabled || !chain.tokenAddress || !chain.routerAddress) {
    throw new Error(`${chain.name} payments are not configured yet. Deploy its 6-decimal token and CROP router first.`);
  }
  return chain as ConfiguredCropPaymentChain;
}
