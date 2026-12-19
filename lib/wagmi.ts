import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";
import { chain } from "./config";
export const wagmiConfig = getDefaultConfig({
  appName: "CROP", projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo", chains: [chain], ssr: true,
  transports: { [chain.id]: http(process.env.NEXT_PUBLIC_AVALANCHE_RPC) },
});
