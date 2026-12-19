import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";
import { avalancheFuji, polygonAmoy, bscTestnet } from "viem/chains";

export const wagmiConfig = getDefaultConfig({
  appName: "CROP",
  // WalletConnect needs a real project ID from cloud.walletconnect.com.
  // Injected wallets can still be used, but WalletConnect QR/mobile sessions
  // will not work until this environment variable is configured.
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "missing-walletconnect-project-id",
  chains: [avalancheFuji, polygonAmoy, bscTestnet],
  ssr: true,
  transports: {
    [avalancheFuji.id]: http(process.env.NEXT_PUBLIC_AVALANCHE_RPC || avalancheFuji.rpcUrls.default.http[0]),
    [polygonAmoy.id]: http(process.env.NEXT_PUBLIC_POLYGON_AMOY_RPC || polygonAmoy.rpcUrls.default.http[0]),
    [bscTestnet.id]: http(process.env.NEXT_PUBLIC_BNB_TESTNET_RPC || bscTestnet.rpcUrls.default.http[0]),
  },
});
