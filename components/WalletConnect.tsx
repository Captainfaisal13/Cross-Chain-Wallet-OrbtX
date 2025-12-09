"use client";

import React from "react";
import { ethers } from "ethers";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  connectStart,
  connectSuccess,
  connectFailure,
  disconnect,
} from "@/lib/store/walletSlice";
import { shortenAddress } from "@/lib/utils/helpers";

export const WalletConnect: React.FC = () => {
  const dispatch = useAppDispatch();
  const { address, isConnected, isConnecting, error } = useAppSelector(
    (state) => state.wallet
  );

  const handleConnect = async () => {
    if (typeof (window as any).ethereum === "undefined") {
      dispatch(
        connectFailure(
          "MetaMask is not installed. Please install it to continue."
        )
      );
      return;
    }

    dispatch(connectStart());

    try {
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const network = await provider.getNetwork();

      dispatch(connectSuccess({ address, chainId: Number(network.chainId) }));
    } catch (error: any) {
      dispatch(connectFailure(error.message || "Failed to connect wallet"));
    }
  };

  const handleDisconnect = () => {
    dispatch(disconnect());
  };

  return (
    <div className="flex items-center gap-4">
      {error && (
        <div className="text-sm text-red-600 dark:text-red-400">{error}</div>
      )}

      {!isConnected ? (
        <button
          onClick={handleConnect}
          disabled={isConnecting}
          className="text-xs md:text-sm px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
        >
          {isConnecting ? "Connecting..." : "Connect Wallet"}
        </button>
      ) : (
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-green-100 dark:bg-green-900 rounded-lg">
            <span className="text-xs md:text-sm font-mono text-green-800 dark:text-green-200">
              {shortenAddress(address!)}
            </span>
          </div>
          <button
            onClick={handleDisconnect}
            className="text-xs md:text-sm px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
};
