export class PriceService {
  private cache: Map<string, { price: number; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 300000; // 5 minutes
  private lastRequestTime = 0;
  private readonly MIN_REQUEST_INTERVAL = 1500; // 1.5 seconds between requests

  /**
   * Get token price with improved error handling and debugging
   */
  async getTokenPrice(symbol: string): Promise<number> {
    // Check cache first
    const cached = this.cache.get(symbol);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      console.log(
        `  📦 Using cached price for ${symbol}: $${cached.price.toFixed(2)}`
      );
      return cached.price;
    }

    // Rate limiting
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    if (timeSinceLastRequest < this.MIN_REQUEST_INTERVAL) {
      const delay = this.MIN_REQUEST_INTERVAL - timeSinceLastRequest;
      console.log(
        `  ⏱️  Rate limiting: waiting ${delay}ms before fetching ${symbol} price`
      );
      await new Promise((resolve) => setTimeout(resolve, delay));
    }

    try {
      const coinId = this.getCoinGeckoId(symbol);

      console.log(
        `  🔍 Fetching price for ${symbol} (CoinGecko ID: ${coinId})...`
      );

      this.lastRequestTime = Date.now();

      const url = `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`;
      console.log(`  📡 API URL: ${url}`);

      const response = await fetch(url, {
        headers: {
          Accept: "application/json",
        },
      });

      console.log(`  📊 Response status: ${response.status}`);

      if (!response.ok) {
        if (response.status === 429) {
          console.warn("⚠️  CoinGecko rate limit hit, using fallback");
          return this.getFallbackPrice(symbol);
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log(`  📦 API Response:`, JSON.stringify(data, null, 2));

      // Check if data exists
      if (!data[coinId]) {
        console.error(`  ❌ No data found for coin ID: ${coinId}`);
        console.log(`  🔍 Available keys in response:`, Object.keys(data));
        return this.getFallbackPrice(symbol);
      }

      const price = data[coinId]?.usd;

      if (price === undefined || price === null) {
        console.error(`  ❌ USD price not found in response for ${coinId}`);
        return this.getFallbackPrice(symbol);
      }

      // Cache the result
      this.cache.set(symbol, { price, timestamp: Date.now() });

      console.log(
        `  ✅ Fetched fresh price for ${symbol}: $${price.toFixed(2)}`
      );
      return price;
    } catch (error) {
      console.error(`❌ Error fetching price for ${symbol}:`, error);

      // Return cached price even if expired
      if (cached) {
        console.log(
          `  ⚠️  Using stale cached price for ${symbol}: $${cached.price.toFixed(
            2
          )}`
        );
        return cached.price;
      }

      return this.getFallbackPrice(symbol);
    }
  }

  /**
   * Map token symbols to CoinGecko IDs
   * Updated with correct IDs
   */
  private getCoinGeckoId(symbol: string): string {
    const mapping: Record<string, string> = {
      ETH: "ethereum",
      MATIC: "polygon-ecosystem-token", // Updated: Polygon's new token (POL)
      POL: "polygon-ecosystem-token",
      WETH: "weth",
      BTC: "bitcoin",
    };

    const coinId = mapping[symbol.toUpperCase()];

    if (!coinId) {
      console.warn(
        `⚠️  No CoinGecko ID mapping found for symbol: ${symbol}, defaulting to lowercase`
      );
      return symbol.toLowerCase();
    }

    return coinId;
  }

  /**
   * Fallback prices when API fails
   * Updated with more realistic values
   */
  private getFallbackPrice(symbol: string): number {
    const fallbacks: Record<string, number> = {
      ETH: 3500,
      MATIC: 0.5, // Approximate MATIC/POL price
      POL: 0.5,
      BTC: 65000,
    };

    const price = fallbacks[symbol.toUpperCase()] || 0;
    console.log(
      `  📍 Using fallback price for ${symbol}: $${price.toFixed(2)}`
    );
    return price;
  }

  /**
   * Clear cache (useful for forcing fresh data)
   */
  clearCache(): void {
    this.cache.clear();
    console.log("🗑️  Price cache cleared");
  }

  /**
   * Get cache status for debugging
   */
  getCacheStatus(): { symbol: string; price: number; age: number }[] {
    const now = Date.now();
    return Array.from(this.cache.entries()).map(([symbol, data]) => ({
      symbol,
      price: data.price,
      age: Math.floor((now - data.timestamp) / 1000),
    }));
  }

  /**
   * Test API connection
   */
  async testConnection(): Promise<void> {
    try {
      console.log("🧪 Testing CoinGecko API connection...");

      const response = await fetch("https://api.coingecko.com/api/v3/ping");
      const data = await response.json();

      console.log("✅ CoinGecko API is reachable:", data);
    } catch (error) {
      console.error("❌ CoinGecko API test failed:", error);
    }
  }
}
