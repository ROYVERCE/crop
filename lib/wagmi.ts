import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";
import { avalancheFuji, polygonAmoy, bscTestnet } from "viem/chains";

/**
 * Wallet connection supports the three EVM test networks.
 * Payment execution is still Fuji-only until each chain has a deployed router,
 * token allow-list and chain-aware backend verifier. Solana uses a separate adapter.
 */
export const wagmiConfig = getDefaultConfig({
  appName: "CROP",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo",
  chains: [avalancheFuji, polygonAmoy, bscTestnet],
  ssr: true,
  transports: {
    [avalancheFuji.id]: http(process.env.NEXT_PUBLIC_AVALANCHE_RPC || avalancheFuji.rpcUrls.default.http[0]),
    [polygonAmoy.id]: http(process.env.NEXT_PUBLIC_POLYGON_AMOY_RPC || polygonAmoy.rpcUrls.default.http[0]),
    [bscTestnet.id]: http(process.env.NEXT_PUBLIC_BNB_TESTNET_RPC || bscTestnet.rpcUrls.default.http[0]),
  },
});
