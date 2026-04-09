export interface BTCPricePoint {
  date: string;
  price: number;
}

export interface CompanyData {
  symbol: string;
  name: string;
  btcHoldings: number;
  cash: number;
  debt: number;
  sharesOutstanding: number;
  currentPrice: number;
}

export interface IndicatorData {
  date: string;
  btcPrice: number;
  stockPrice: number;
  mNAV: number;
  nav: number;
  marketCap: number;
}

export interface AIInsight {
  summary: string;
  trend: 'bullish' | 'bearish' | 'neutral';
  recommendation: string;
}
