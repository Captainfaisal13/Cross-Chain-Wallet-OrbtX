"use client";

import { useEffect } from "react";
import { ethers } from "ethers";
import { useAppDispatch } from "@/lib/store/hooks";
import { connectSuccess, disconnect } from "@/lib/store/walletSlice";
import { StorageService } from "@/lib/utils/storage";

/**
 * Hook to handle wallet persistence and auto-reconnection
 */
export function useWalletPersistence() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Only run on client side after hydration
    if (typeof window === "undefined") return;

    const reconnectWallet = async () => {
      try {
        // Check if MetaMask is available
        if (typeof (window as any).ethereum === "undefined") {
          console.log("MetaMask not detected");
          return;
        }

        // Get saved wallet data
        const savedWallet = StorageService.getWalletConnection();
        if (!savedWallet) {
          console.log("No saved wallet connection");
          return;
        }

        // Try to reconnect without triggering MetaMask popup
        const provider = new ethers.BrowserProvider((window as any).ethereum);
        const accounts = await provider.send("eth_accounts", []); // Silent check

        if (accounts.length === 0) {
          console.log("No accounts connected in MetaMask");
          StorageService.clearWalletData();
          return;
        }

        // Verify the saved address matches current connected account
        const currentAddress = accounts[0].toLowerCase();
        const savedAddress = savedWallet.address.toLowerCase();

        if (currentAddress !== savedAddress) {
          console.log("Connected account changed");
          StorageService.clearWalletData();
          return;
        }

        // Get current network
        const network = await provider.getNetwork();
        const currentChainId = Number(network.chainId);

        // Restore connection in Redux
        dispatch(
          connectSuccess({
            address: accounts[0],
            chainId: currentChainId,
          })
        );

        console.log("Wallet reconnected successfully");
      } catch (error) {
        console.error("Error reconnecting wallet:", error);
        StorageService.clearWalletData();
        dispatch(disconnect());
      }
    };

    // Wait for hydration to complete
    reconnectWallet();
  }, [dispatch]);
}
