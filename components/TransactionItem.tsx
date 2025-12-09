import React from "react";
import { Transaction } from "../lib/types";
import {
  shortenAddress,
  formatEther,
  formatTimestamp,
} from "../lib/utils/helpers";

interface TransactionItemProps {
  transaction: Transaction;
  usdPrice: number;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  usdPrice,
}) => {
  const ethValue = parseFloat(formatEther(transaction.value));
  const usdValue = (ethValue * usdPrice).toFixed(2);

  const statusColors = {
    confirmed:
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    pending:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    failed: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  };

  const typeColors = {
    sent: "text-red-600 dark:text-red-400",
    received: "text-green-600 dark:text-green-400",
  };

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200 dark:border-gray-700">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`text-sm font-semibold ${
                typeColors[transaction.type]
              }`}
            >
              {transaction.type.toUpperCase()}
            </span>
            <span
              className={`px-2 py-1 rounded text-xs font-medium ${
                statusColors[transaction.status]
              }`}
            >
              {transaction.status}
            </span>
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex flex-wrap gap-x-4">
              <span className="text-gray-600 dark:text-gray-400">
                From:{" "}
                <span className="font-mono text-gray-900 dark:text-gray-100">
                  {shortenAddress(transaction.from)}
                </span>
              </span>
              <span className="text-gray-600 dark:text-gray-400">
                To:{" "}
                <span className="font-mono text-gray-900 dark:text-gray-100">
                  {shortenAddress(transaction.to)}
                </span>
              </span>
            </div>

            <div className="text-gray-500 dark:text-gray-400 text-xs">
              {formatTimestamp(transaction.timestamp)} • {transaction.network}
            </div>
          </div>
        </div>

        <div className="text-right sm:text-right">
          <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
            {ethValue.toFixed(6)}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            ${usdValue} USD
          </div>
        </div>
      </div>

      {transaction.hash && (
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <a
            href={`https://etherscan.io/tx/${transaction.hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-mono hidden md:block"
          >
            {transaction.hash}
          </a>
          <div className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-mono md:hidden flex items-center gap-1">
            <a
              href={`https://etherscan.io/tx/${transaction.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-mono md:hidden flex items-center gap-1"
            >
              <span className="text-xs">Txn Hash ↗</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
