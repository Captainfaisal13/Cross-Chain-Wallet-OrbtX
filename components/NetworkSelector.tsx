"use client";

import React from "react";
import { NETWORKS } from "@/lib/utils/constants";
import { StorageService } from "@/lib/utils/storage";

interface NetworkSelectorProps {
  selectedNetwork: string;
  onNetworkChange: (networkId: string) => void;
}

export const NetworkSelector: React.FC<NetworkSelectorProps> = ({
  selectedNetwork,
  onNetworkChange,
}) => {
  const handleChange = (networkId: string) => {
    onNetworkChange(networkId);

    // Persist to localStorage
    StorageService.saveNetworkFilter(networkId);
    console.log(`✅ Network filter saved: ${networkId}`);
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => handleChange("all")}
        className={`px-4 py-2 rounded-lg font-medium transition-all text-sm md:text-base ${
          selectedNetwork === "all"
            ? "bg-purple-600 text-white shadow-lg ring-2 ring-purple-300 dark:ring-purple-500"
            : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
        }`}
      >
        🌐 All Chains
      </button>
      {NETWORKS.map((network) => (
        <button
          key={network.id}
          onClick={() => handleChange(network.id)}
          className={`px-4 py-2 rounded-lg font-medium transition-all text-sm md:text-base ${
            selectedNetwork === network.id
              ? "bg-blue-600 text-white shadow-lg ring-2 ring-blue-300 dark:ring-blue-500"
              : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
          }`}
        >
          {network.name}
        </button>
      ))}
    </div>
  );
};
