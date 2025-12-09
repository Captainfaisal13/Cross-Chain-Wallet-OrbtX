"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { useWalletPersistence } from "@/lib/hooks/useWalletPersistence";
import { WalletConnect } from "./WalletConnect";
import { NetworkSelector } from "./NetworkSelector";
import { TransactionList } from "./TransactionList";
import { LoadingSkeleton } from "./LoadingSkeleton";
import { AlchemyService } from "@/lib/services/alchemyService";
import { PriceService } from "@/lib/services/priceService";
import {
  fetchStart,
  fetchSuccess,
  fetchFailure,
  clearTransactions,
} from "@/lib/store/transactionSlice";
import { updateChainId } from "@/lib/store/walletSlice";
import { NETWORKS, CACHE_DURATION } from "@/lib/utils/constants";
import { StorageService, STORAGE_KEYS } from "@/lib/utils/storage";
import { Transaction } from "@/lib/types";

const alchemyService = new AlchemyService(NETWORKS);
const priceService = new PriceService();

export default function DashboardContent() {
  const dispatch = useAppDispatch();
  const { address, isConnected, chainId } = useAppSelector(
    (state) => state.wallet
  );
  const { lastFetched, transactions, loading } = useAppSelector(
    (state) => state.transactions
  );

  const [selectedNetwork, setSelectedNetwork] = useState<string>("all");
  const [usdPrices, setUsdPrices] = useState<Map<string, number>>(new Map());
  const [darkMode, setDarkMode] = useState(false);
  const [allChainData, setAllChainData] = useState<Map<string, Transaction[]>>(
    new Map()
  );
  const [mounted, setMounted] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pricesLoading, setPricesLoading] = useState(false);

  useWalletPersistence();

  // Initialize
  useEffect(() => {
    setMounted(true);
    const savedNetwork = StorageService.getNetworkFilter();
    setSelectedNetwork(savedNetwork);
    const savedDarkMode = StorageService.getItem<boolean>(
      STORAGE_KEYS.DARK_MODE
    );
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    setDarkMode(savedDarkMode !== null ? savedDarkMode : prefersDark);
  }, []);

  // Dark mode
  useEffect(() => {
    if (!mounted) return;
    if (darkMode) {
      window.document.documentElement.classList.add("dark");
    } else {
      window.document.documentElement.classList.remove("dark");
    }
    StorageService.setItem(STORAGE_KEYS.DARK_MODE, darkMode);
  }, [darkMode, mounted]);

  // Fetch transactions when wallet connects
  useEffect(() => {
    if (!mounted) return;
    if (isConnected && address) {
      const shouldFetch =
        !lastFetched || Date.now() - lastFetched > CACHE_DURATION;
      if (shouldFetch) {
        console.log("🔄 Fetching transactions for all chains...");
        fetchAllChainTransactions();
      }
    } else {
      dispatch(clearTransactions());
      setAllChainData(new Map());
    }
  }, [isConnected, address, mounted]);

  // Filter transactions when network changes
  useEffect(() => {
    if (allChainData.size > 0) {
      filterTransactions();
    }
  }, [selectedNetwork, allChainData]);

  /**
   * Fetch USD prices based on selected network
   * This runs whenever the network filter changes
   */
  useEffect(() => {
    if (!mounted) return;

    const fetchPricesForCurrentView = async () => {
      setPricesLoading(true);

      try {
        const prices = new Map<string, number>();

        if (selectedNetwork === "all") {
          // Fetch prices for ALL networks
          console.log("💰 Fetching prices for all networks...");
          const pricePromises = NETWORKS.map(async (network) => {
            const price = await priceService.getTokenPrice(network.symbol);
            return { symbol: network.symbol, price };
          });

          const results = await Promise.all(pricePromises);
          results.forEach(({ symbol, price }) => {
            prices.set(symbol, price);
            console.log(`  ✓ ${symbol}: $${price.toFixed(2)}`);
          });
        } else {
          // Fetch price only for selected network
          const network = NETWORKS.find((n) => n.id === selectedNetwork);
          if (network) {
            console.log(`💰 Fetching price for ${network.name}...`);
            const price = await priceService.getTokenPrice(network.symbol);
            prices.set(network.symbol, price);
            console.log(`  ✓ ${network.symbol}: $${price.toFixed(2)}`);

            // Keep previously fetched prices in cache
            usdPrices.forEach((oldPrice, symbol) => {
              if (!prices.has(symbol)) {
                prices.set(symbol, oldPrice);
              }
            });
          }
        }

        setUsdPrices(prices);
      } catch (error) {
        console.error("❌ Error fetching prices:", error);
      } finally {
        setPricesLoading(false);
      }
    };

    fetchPricesForCurrentView();
  }, [selectedNetwork, mounted]);

  // MetaMask event listeners
  useEffect(() => {
    if (!mounted || typeof (window as any).ethereum === "undefined") return;

    const handleAccountsChanged = (accounts: string[]) => {
      console.log("🔄 Account changed in MetaMask");
      if (accounts.length === 0) {
        StorageService.clearWalletData();
        dispatch(clearTransactions());
      } else {
        (window as any).location.reload();
      }
    };

    const handleChainChanged = (chainIdHex: string) => {
      const newChainId = parseInt(chainIdHex, 16);
      console.log(`🔄 Network changed to Chain ID: ${newChainId}`);
      dispatch(updateChainId(newChainId));
      const savedWallet = StorageService.getWalletConnection();
      if (savedWallet) {
        StorageService.saveWalletConnection(savedWallet.address, newChainId);
      }
      window.location.reload();
    };

    (window as any).ethereum.on("accountsChanged", handleAccountsChanged);
    (window as any).ethereum.on("chainChanged", handleChainChanged);

    return () => {
      (window as any).ethereum.removeListener(
        "accountsChanged",
        handleAccountsChanged
      );
      (window as any).ethereum.removeListener(
        "chainChanged",
        handleChainChanged
      );
    };
  }, [dispatch, mounted]);

  const fetchAllChainTransactions = async () => {
    if (!address) return;

    setIsRefreshing(true);
    dispatch(fetchStart());

    try {
      const allData = await alchemyService.getAllChainTransactions(address, 10);
      setAllChainData(allData);

      if (selectedNetwork === "all") {
        const merged = await alchemyService.getMergedTransactions(address, 10);
        dispatch(fetchSuccess(merged));
      } else {
        const networkData = allData.get(selectedNetwork) || [];
        dispatch(fetchSuccess(networkData));
      }

      console.log("✅ Transactions fetched successfully");
    } catch (error: any) {
      console.error("❌ Error fetching transactions:", error);
      dispatch(fetchFailure(error.message || "Failed to fetch transactions"));
    } finally {
      setIsRefreshing(false);
    }
  };

  const filterTransactions = () => {
    if (selectedNetwork === "all") {
      const merged: Transaction[] = [];
      allChainData.forEach((txs) => merged.push(...txs));
      merged.sort((a, b) => b.timestamp - a.timestamp);
      dispatch(fetchSuccess(merged.slice(0, 10)));
    } else {
      const networkData = allChainData.get(selectedNetwork) || [];
      dispatch(fetchSuccess(networkData));
    }
  };

  const handleNetworkChange = (networkId: string) => {
    console.log(`🔄 Network filter changed to: ${networkId}`);
    setSelectedNetwork(networkId);
  };

  /**
   * Get USD price for a specific transaction
   * This ensures each transaction shows the correct price for its network
   */
  const getPriceForTransaction = useCallback(
    (tx: Transaction): number => {
      const network = NETWORKS.find((n) => n.name === tx.network);
      if (!network) {
        console.log("⚠️  Unknown network for transaction:", tx);
        return 0;
      }

      const price = usdPrices.get(network.symbol) || 0;
      return price;
    },
    [usdPrices]
  );

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="relative inline-block">
            <div className="w-16 h-16 border-4 border-blue-200 dark:border-blue-900 rounded-full"></div>
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">
            Loading Dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
                Cross-Chain Wallet Dashboard
              </h1>
              <p className="text-sm md:text-base text-gray-600 dark:text-gray-400">
                View activity across all chains in one place
              </p>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 md:p-3 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                aria-label="Toggle dark mode"
              >
                <span className="text-sm md:text-xl">
                  {darkMode ? "☀️" : "🌙"}
                </span>
              </button>
              <WalletConnect />
            </div>
          </div>

          {isConnected && (
            <div className="space-y-4 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-xs md:text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Filter by Network
                  </label>
                  <div className="flex items-center gap-2">
                    {pricesLoading && (
                      <span className="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-1">
                        <span className="animate-spin">⏳</span>
                        Updating prices...
                      </span>
                    )}
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      💾 Selection persisted
                    </span>
                  </div>
                </div>
                <NetworkSelector
                  selectedNetwork={selectedNetwork}
                  onNetworkChange={handleNetworkChange}
                />
              </div>

              {/* Transaction count per chain */}
              {allChainData.size > 0 && (
                <div className="flex flex-wrap gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <div className="text-xs text-gray-600 dark:text-gray-400 font-semibold w-full mb-1">
                    📊 Transaction Count:
                  </div>
                  {NETWORKS.map((network) => {
                    const count = allChainData.get(network.id)?.length || 0;
                    return (
                      <div key={network.id} className="text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          {network.name}:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-gray-100">
                          {count} txs
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </header>

        <main>
          {!isConnected ? (
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 px-4 md:px-6">
              <div className="text-7xl mb-6">🔗</div>
              <h2 className="text-xl md:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-3">
                Connect Your Wallet
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm md:text-lg mb-2">
                Connect to view transactions across all supported chains
              </p>
              <p className="text-xs md:text-sm text-gray-500 dark:text-gray-500">
                💡 Your connection will be saved for next time
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                <h2 className="text-base md:text-2xl font-bold text-gray-800 dark:text-gray-200">
                  {selectedNetwork === "all"
                    ? "All Transactions"
                    : `${
                        NETWORKS.find((n) => n.id === selectedNetwork)?.name
                      } Transactions`}
                </h2>
                <button
                  onClick={fetchAllChainTransactions}
                  disabled={isRefreshing || loading}
                  className="py-2 px-4 md:px-5 md:py-2.5 text-xs md:text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <span className={isRefreshing ? "animate-spin" : ""}>
                    {isRefreshing ? "⏳" : "🔄"}
                  </span>
                  {isRefreshing ? "Refreshing..." : "Refresh All Chains"}
                </button>
              </div>

              {loading ? (
                <LoadingSkeleton count={5} />
              ) : (
                <TransactionList
                  transactions={transactions}
                  getPriceForTransaction={getPriceForTransaction}
                />
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
