import { Network } from "../types";

// Single API key for all networks
export const ALCHEMY_API_KEY =
  process.env.NEXT_PUBLIC_ALCHEMY_API_KEY || "YOUR_API_KEY";

export const NETWORKS: Network[] = [
  {
    id: "ethereum",
    name: "Ethereum",
    chainId: 1,
    rpcUrl: `https://eth-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
    symbol: "ETH",
    explorer: "https://etherscan.io",
  },
  {
    id: "polygon",
    name: "Polygon",
    chainId: 137,
    rpcUrl: `https://polygon-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
    symbol: "MATIC",
    explorer: "https://polygonscan.com",
  },
  {
    id: "arbitrum",
    name: "Arbitrum",
    chainId: 42161,
    rpcUrl: `https://arb-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
    symbol: "ETH",
    explorer: "https://arbiscan.io",
  },
];

export const CACHE_DURATION = 60000; // 1 minute
