/**
 * Safe localStorage wrapper for Next.js
 * Handles SSR/hydration issues
 */

export const STORAGE_KEYS = {
  WALLET_ADDRESS: "wallet_address",
  WALLET_CHAIN_ID: "wallet_chain_id",
  SELECTED_NETWORK: "selected_network",
  DARK_MODE: "darkMode",
  WALLET_CONNECTED: "wallet_connected",
} as const;

export class StorageService {
  /**
   * Check if we're in a browser environment
   */
  private static isBrowser(): boolean {
    return typeof window !== "undefined";
  }

  /**
   * Set item in localStorage with error handling
   */
  static setItem<T>(key: string, value: T): void {
    if (!this.isBrowser()) return;

    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
    } catch (error) {
      console.error(`Error saving to localStorage (${key}):`, error);
    }
  }

  /**
   * Get item from localStorage with type safety
   */
  static getItem<T>(key: string, fallback?: T): T | null {
    if (!this.isBrowser()) return fallback || null;

    try {
      const item = localStorage.getItem(key);
      if (item === null) return fallback || null;
      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`Error reading from localStorage (${key}):`, error);
      return fallback || null;
    }
  }

  /**
   * Remove item from localStorage
   */
  static removeItem(key: string): void {
    if (!this.isBrowser()) return;

    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing from localStorage (${key}):`, error);
    }
  }

  /**
   * Clear all wallet-related data
   */
  static clearWalletData(): void {
    this.removeItem(STORAGE_KEYS.WALLET_ADDRESS);
    this.removeItem(STORAGE_KEYS.WALLET_CHAIN_ID);
    this.removeItem(STORAGE_KEYS.WALLET_CONNECTED);
  }

  /**
   * Save wallet connection state
   */
  static saveWalletConnection(address: string, chainId: number): void {
    this.setItem(STORAGE_KEYS.WALLET_ADDRESS, address);
    this.setItem(STORAGE_KEYS.WALLET_CHAIN_ID, chainId);
    this.setItem(STORAGE_KEYS.WALLET_CONNECTED, true);
  }

  /**
   * Get saved wallet connection state
   */
  static getWalletConnection(): { address: string; chainId: number } | null {
    const isConnected = this.getItem<boolean>(STORAGE_KEYS.WALLET_CONNECTED);
    if (!isConnected) return null;

    const address = this.getItem<string>(STORAGE_KEYS.WALLET_ADDRESS);
    const chainId = this.getItem<number>(STORAGE_KEYS.WALLET_CHAIN_ID);

    if (!address || !chainId) return null;

    return { address, chainId };
  }

  /**
   * Save selected network filter
   */
  static saveNetworkFilter(networkId: string): void {
    this.setItem(STORAGE_KEYS.SELECTED_NETWORK, networkId);
  }

  /**
   * Get saved network filter
   */
  static getNetworkFilter(): string {
    return this.getItem<string>(STORAGE_KEYS.SELECTED_NETWORK) || "all";
  }
}
