import type { VercelRequest, VercelResponse } from '@vercel/node';
import axios from 'axios';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  const { symbol } = req.query;
  const range = (req.query.range as string) || '1mo';
  const interval = (req.query.interval as string) || '1d';

  if (!symbol) {
    return res.status(400).json({ error: 'Symbol is required' });
  }

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=${range}&interval=${interval}`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    const result = response.data.chart.result[0];
    const timestamps = result.timestamp;
    const prices = result.indicators.quote[0].close;

    const chartData = timestamps.map((ts: number, i: number) => ({
      date: new Date(ts * 1000).toISOString().split('T')[0],
      price: prices[i]
    })).filter((d: any) => d.price !== null);

    res.status(200).json({
      symbol,
      currentPrice: result.meta.regularMarketPrice,
      history: chartData
    });
  } catch (error) {
    console.error(`Error fetching stock data for ${symbol}:`, error);
    res.status(500).json({ error: 'Failed to fetch stock data' });
  }
}
