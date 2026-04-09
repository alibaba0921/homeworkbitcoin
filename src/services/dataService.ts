import { BTCPricePoint, CompanyData, IndicatorData } from '../types';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

// Static data for MSTR (MicroStrategy) as of April 2026
// Note: In a production environment, this should be fetched from an official IR API or a reliable aggregator.
export const MSTR_DATA: CompanyData = {
  symbol: 'MSTR',
  name: 'MicroStrategy Inc.',
  btcHoldings: 766970, // Latest live tracking figure
  cash: 250000000, // ~$250M
  debt: 12500000000, // ~$12.5B (reflecting aggressive convertible note strategy)
  sharesOutstanding: 245000000, // Reflecting significant ATM equity issuance for BTC purchases
  currentPrice: 350, 
};

export async function fetchBTCPrice(): Promise<number> {
  try {
    const response = await fetch(`${COINGECKO_API}/simple/price?ids=bitcoin&vs_currencies=usd`);
    const data = await response.json();
    return data.bitcoin.usd;
  } catch (error) {
    console.error('Error fetching BTC price:', error);
    return 65000; // Fallback
  }
}

export async function fetchBTCHistorical(days: number = 30): Promise<BTCPricePoint[]> {
  try {
    const response = await fetch(`${COINGECKO_API}/coins/bitcoin/market_chart?vs_currency=usd&days=${days}&interval=daily`);
    const data = await response.json();
    return data.prices.map((p: [number, number]) => ({
      date: new Date(p[0]).toISOString().split('T')[0],
      price: p[1],
    }));
  } catch (error) {
    console.error('Error fetching historical BTC price:', error);
    return [];
  }
}

export async function fetchStockData(symbol: string): Promise<{ currentPrice: number, history: { date: string, price: number }[] }> {
  try {
    const response = await fetch(`/api/stock/${symbol}`);
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
  } catch (error) {
    console.error(`Error fetching stock data for ${symbol}:`, error);
    return {
      currentPrice: 180,
      history: []
    };
  }
}

export function calculateIndicators(
  btcPrices: BTCPricePoint[],
  company: CompanyData,
  stockHistory: { date: string, price: number }[]
): IndicatorData[] {
  // Create a map for quick stock price lookup by date
  const stockMap = new Map(stockHistory.map(h => [h.date, h.price]));

  return btcPrices.map((p) => {
    const btcValue = p.price * company.btcHoldings;
    const nav = btcValue + company.cash - company.debt;
    
    // Use real stock price if available, otherwise fallback to a calculated one
    const stockPrice = stockMap.get(p.date) || (p.price / 350);
    const marketCap = stockPrice * company.sharesOutstanding;
    const mNAV = marketCap / nav;

    return {
      date: p.date,
      btcPrice: p.price,
      stockPrice: stockPrice,
      mNAV,
      nav,
      marketCap,
    };
  });
}

