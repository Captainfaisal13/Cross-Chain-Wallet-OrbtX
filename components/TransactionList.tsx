"use client";

import React from "react";
import { useAppSelector } from "@/lib/store/hooks";
import { Transaction } from "@/lib/types";
import { TransactionItem } from "./TransactionItem";

interface TransactionListProps {
  transactions: Transaction[];
  getPriceForTransaction: (tx: Transaction) => number;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  getPriceForTransaction,
}) => {
  const { loading, error } = useAppSelector((state) => state.transactions);

  // Loading state with skeleton loaders
  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 animate-pulse"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex-1 space-y-3">
                {/* Status badges */}
                <div className="flex items-center gap-2">
                  <div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-5 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>

                {/* From/To addresses */}
                <div className="space-y-2">
                  <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-4 w-2/3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>

                {/* Timestamp */}
                <div className="h-3 w-1/2 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>

              {/* Amount section */}
              <div className="text-right space-y-2">
                <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded ml-auto"></div>
                <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded ml-auto"></div>
              </div>
            </div>

            {/* Transaction hash */}
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              <div className="h-3 w-full bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <div className="flex items-start gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <h3 className="text-red-800 dark:text-red-200 font-semibold mb-1">
              Error Loading Transactions
            </h3>
            <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  // Empty state
  if (transactions.length === 0) {
    return (
      <div className="p-12 text-center bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="text-6xl mb-4">📭</div>
        <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
          No Transactions Found
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Try switching to a different network or check back later
        </p>
      </div>
    );
  }

  // Success state with transactions
  return (
    <div className="space-y-4">
      {transactions.map((tx, index) => (
        <TransactionItem
          key={`${tx.hash}-${index}`}
          transaction={tx}
          usdPrice={getPriceForTransaction(tx)}
        />
      ))}
    </div>
  );
};
