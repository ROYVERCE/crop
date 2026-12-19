import { avalancheFuji, avalanche } from "viem/chains";
export const CHAIN_ID = Number(process.env.NEXT_PUBLIC_CHAIN_ID ?? 43113);
if (CHAIN_ID === 43114 && process.env.NEXT_PUBLIC_ALLOW_MAINNET !== "true") throw new Error("Mainnet is disabled. Set NEXT_PUBLIC_ALLOW_MAINNET=true deliberately.");
export const chain = CHAIN_ID === 43114 ? avalanche : avalancheFuji;
export const USDC = process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}`;
export const ROUTER = process.env.NEXT_PUBLIC_CROP_CONTRACT_ADDRESS as `0x${string}`;
export const EXPLORER = CHAIN_ID === 43114 ? "https://snowtrace.io" : "https://testnet.snowtrace.io";
