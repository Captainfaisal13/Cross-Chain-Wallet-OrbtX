"use client";

import React from "react";

interface LoadingSkeletonProps {
  count?: number;
}

export const TransactionSkeleton: React.FC = () => {
  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex-1 space-y-3">
          {/* Status badges skeleton */}
          <div className="flex items-center gap-2">
            <div className="h-6 w-16 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded animate-pulse"></div>
            <div className="h-6 w-24 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded animate-pulse"></div>
          </div>

          {/* From/To addresses skeleton */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="h-4 w-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div className="h-4 w-40 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded animate-pulse"></div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-4 w-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div className="h-4 w-40 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded animate-pulse"></div>
            </div>
          </div>

          {/* Timestamp and network skeleton */}
          <div className="h-3 w-48 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded animate-pulse"></div>
        </div>

        {/* Amount section skeleton */}
        <div className="text-right space-y-2">
          <div className="h-7 w-32 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded animate-pulse ml-auto"></div>
          <div className="h-5 w-24 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded animate-pulse ml-auto"></div>
        </div>
      </div>

      {/* Transaction hash skeleton */}
      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="h-3 w-full bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded animate-pulse"></div>
      </div>
    </div>
  );
};

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  count = 5,
}) => {
  return (
    <div className="space-y-4">
      {[...Array(count)].map((_, i) => (
        <TransactionSkeleton key={i} />
      ))}
    </div>
  );
};
