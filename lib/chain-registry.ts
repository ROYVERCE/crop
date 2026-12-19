import { avalancheFuji, polygonAmoy, bscTestnet } from "viem/chains";

/**
 * EVM test networks available in the CROP wallet connection layer.
 * The current payment contract + server verifier still execute on Fuji only.
 * A network must not be treated as payment-enabled until token/router addresses,
 * a matching verifier and end-to-end tests have been configured for that chain.
 */
export const CROP_EVM_TEST_CHAINS = [avalancheFuji, polygonAmoy, bscTestnet] as const;

export const CROP_CHAIN_REGISTRY = {
  avalancheFuji: {
    namespace: "eip155",
    chainId: 43113,
    name: "Avalanche Fuji",
    explorerUrl: "https://testnet.snowtrace.io",
    rpcEnv: "NEXT_PUBLIC_AVALANCHE_RPC",
    paymentEnabled: true,
    tokenEnv: "NEXT_PUBLIC_USDC_ADDRESS",
    routerEnv: "NEXT_PUBLIC_CROP_CONTRACT_ADDRESS",
  },
  polygonAmoy: {
    namespace: "eip155",
    chainId: 80002,
    name: "Polygon Amoy",
    explorerUrl: "https://amoy.polygonscan.com",
    rpcEnv: "NEXT_PUBLIC_POLYGON_AMOY_RPC",
    paymentEnabled: false,
    tokenEnv: "NEXT_PUBLIC_POLYGON_AMOY_TOKEN_ADDRESS",
    routerEnv: "NEXT_PUBLIC_POLYGON_AMOY_ROUTER_ADDRESS",
  },
  bnbTestnet: {
    namespace: "eip155",
    chainId: 97,
    name: "BNB Smart Chain Testnet",
    explorerUrl: "https://testnet.bscscan.com",
    rpcEnv: "NEXT_PUBLIC_BNB_TESTNET_RPC",
    paymentEnabled: false,
    tokenEnv: "NEXT_PUBLIC_BNB_TESTNET_TOKEN_ADDRESS",
    routerEnv: "NEXT_PUBLIC_BNB_TESTNET_ROUTER_ADDRESS",
  },
  solanaDevnet: {
    namespace: "solana",
    cluster: "devnet",
    name: "Solana Devnet",
    explorerUrl: "https://explorer.solana.com/?cluster=devnet",
    paymentEnabled: false,
    tokenEnv: "NEXT_PUBLIC_SOLANA_DEVNET_MINT",
  },
} as const;

export type CropEvmChainKey = keyof typeof CROP_CHAIN_REGISTRY;
