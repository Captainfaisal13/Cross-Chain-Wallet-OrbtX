import { ethers } from "ethers";
import axios from "axios";
import { Transaction, Network } from "../types";
import { ALCHEMY_API_KEY, NETWORKS } from "../utils/constants";

export class AlchemyService {
  private providers: Map<string, ethers.JsonRpcProvider> = new Map();

  constructor(networks: Network[]) {
    networks.forEach((network) => {
      this.providers.set(
        network.id,
        new ethers.JsonRpcProvider(network.rpcUrl)
      );
    });
  }

  /**
   * Fetch transactions for ALL chains in parallel
   * This is much more efficient than sequential calls
   */
  async getAllChainTransactions(
    address: string,
    limit: number = 10
  ): Promise<Map<string, Transaction[]>> {
    const results = new Map<string, Transaction[]>();

    // Fetch from all chains in parallel
    const promises = NETWORKS.map(async (network) => {
      try {
        const transactions = await this.getTransactionHistory(
          address,
          network,
          limit
        );
        return { networkId: network.id, transactions };
      } catch (error) {
        console.error(`Error fetching from ${network.name}:`, error);
        return { networkId: network.id, transactions: [] };
      }
    });

    const allResults = await Promise.all(promises);

    allResults.forEach(({ networkId, transactions }) => {
      results.set(networkId, transactions);
    });

    return results;
  }

  /**
   * Fetch and merge transactions from all chains, sorted by timestamp
   */
  async getMergedTransactions(
    address: string,
    limit: number = 10
  ): Promise<Transaction[]> {
    const allChainTransactions = await this.getAllChainTransactions(
      address,
      limit
    );

    // Merge all transactions into a single array
    const merged: Transaction[] = [];
    allChainTransactions.forEach((transactions) => {
      merged.push(...transactions);
    });

    // Sort by timestamp (most recent first)
    merged.sort((a, b) => b.timestamp - a.timestamp);

    // Return top N transactions
    return merged.slice(0, limit);
  }

  /**
   * Get transaction history for a specific network
   * Now uses single API key with network-specific RPC URL
   */
  async getTransactionHistory(
    address: string,
    network: Network,
    limit: number = 10
  ): Promise<Transaction[]> {
    try {
      // Using single API key with network-specific endpoint
      const response = await axios.post(network.rpcUrl, {
        jsonrpc: "2.0",
        id: 1,
        method: "alchemy_getAssetTransfers",
        params: [
          {
            fromBlock: "0x0",
            toBlock: "latest",
            fromAddress: address,
            category: ["external", "internal", "erc20"],
            maxCount: `0x${Math.min(limit * 2, 1000).toString(16)}`,
            order: "desc",
            withMetadata: true,
          },
        ],
      });

      const sentTxs = response.data.result?.transfers || [];

      // Get received transactions
      const receivedResponse = await axios.post(network.rpcUrl, {
        jsonrpc: "2.0",
        id: 2,
        method: "alchemy_getAssetTransfers",
        params: [
          {
            fromBlock: "0x0",
            toBlock: "latest",
            toAddress: address,
            category: ["external", "internal", "erc20"],
            maxCount: `0x${Math.min(limit * 2, 1000).toString(16)}`,
            order: "desc",
            withMetadata: true,
          },
        ],
      });

      const receivedTxs = receivedResponse.data.result?.transfers || [];

      // Combine and format
      const allTxs = [
        ...sentTxs.map((tx: any) => ({ ...tx, type: "sent" })),
        ...receivedTxs.map((tx: any) => ({ ...tx, type: "received" })),
      ];

      // Remove duplicates and sort
      const uniqueTxs = this.removeDuplicates(allTxs);
      uniqueTxs.sort((a, b) => {
        const blockA = parseInt(b.blockNum, 16);
        const blockB = parseInt(a.blockNum, 16);
        return blockA - blockB;
      });

      // Format transactions
      const formatted = await this.formatTransactions(
        uniqueTxs.slice(0, limit),
        network
      );

      return formatted;
    } catch (error: any) {
      console.error(`Error fetching transactions from ${network.name}:`, error);

      // Provide more specific error messages
      if (error.response?.status === 429) {
        throw new Error(
          `Rate limit reached for ${network.name}. Please try again later.`
        );
      }

      throw new Error(`Failed to fetch transactions from ${network.name}`);
    }
  }

  /**
   * Remove duplicate transactions based on hash
   */
  private removeDuplicates(transactions: any[]): any[] {
    const seen = new Set<string>();
    return transactions.filter((tx) => {
      if (!tx.hash || seen.has(tx.hash)) {
        return false;
      }
      seen.add(tx.hash);
      return true;
    });
  }

  /**
   * Format raw transaction data
   */
  private async formatTransactions(
    transactions: any[],
    network: Network
  ): Promise<Transaction[]> {
    const provider = this.providers.get(network.id);

    return Promise.all(
      transactions.map(async (tx) => {
        let timestamp = Date.now() / 1000;
        let status: "confirmed" | "pending" | "failed" = "confirmed";

        try {
          // Use metadata if available (faster)
          if (tx.metadata?.blockTimestamp) {
            timestamp = new Date(tx.metadata.blockTimestamp).getTime() / 1000;
          } else {
            const block = await provider?.getBlock(parseInt(tx.blockNum, 16));
            timestamp = block?.timestamp || timestamp;
          }

          if (tx.hash) {
            const receipt = await provider?.getTransactionReceipt(tx.hash);
            status = receipt?.status === 1 ? "confirmed" : "failed";
          }
        } catch (error) {
          console.warn("Failed to fetch transaction details:", error);
        }

        return {
          hash: tx.hash || "",
          from: tx.from || "",
          to: tx.to || tx.rawContract?.address || "",
          value: tx.value
            ? ethers.parseEther(tx.value.toString()).toString()
            : "0",
          timestamp: Math.floor(timestamp),
          status,
          type: tx.type,
          network: network.name,
          blockNumber: parseInt(tx.blockNum, 16),
        } as Transaction;
      })
    );
  }
}
