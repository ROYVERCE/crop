import { isAddress, type Address } from "viem";
import { avalancheFuji } from "viem/chains";

export type CropPaymentChain = {
  id: 43113;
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

// CROP's first release is intentionally Avalanche C-Chain only.
// Fuji is the only enabled environment until the cTZS issuer and bridge
// deployments have completed independent review.
const rawDefinitions: ChainDefinition[] = [
  {
    id: 43113,
    name: "Avalanche Fuji",
    symbol: process.env.NEXT_PUBLIC_FUJI_TOKEN_SYMBOL || "USDC",
    explorerUrl: "https://testnet.snowtrace.io",
    rpcUrl: process.env.NEXT_PUBLIC_AVALANCHE_RPC || avalancheFuji.rpcUrls.default.http[0],
    tokenAddress: address(
      process.env.NEXT_PUBLIC_CROP_PAYMENT_TOKEN_ADDRESS ||
      process.env.NEXT_PUBLIC_USDC_ADDRESS,
    ),
    routerAddress: address(process.env.NEXT_PUBLIC_CROP_CONTRACT_ADDRESS),
  },
];

export const CROP_PAYMENT_CHAINS: CropPaymentChain[] = rawDefinitions.map((chain) => {
  const enabled = Boolean(chain.tokenAddress && chain.routerAddress && chain.rpcUrl);
  return {
    ...chain,
    enabled,
    reason: enabled
      ? undefined
      : "Deploy and configure the Fuji payment token and CROP router before enabling payments.",
  };
});

export function getPaymentChainConfig(chainId: number): ConfiguredCropPaymentChain {
  const chain = CROP_PAYMENT_CHAINS.find((item) => item.id === chainId);
  if (!chain) throw new Error("CROP currently supports Avalanche Fuji only.");
  if (!chain.enabled || !chain.tokenAddress || !chain.routerAddress) {
    throw new Error("Avalanche Fuji payments are not configured. Deploy the payment token and CROP router first.");
  }
  return chain as ConfiguredCropPaymentChain;
}
