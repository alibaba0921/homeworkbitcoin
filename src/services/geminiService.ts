import { GoogleGenAI } from "@google/genai";
import { IndicatorData, AIInsight } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getAIInsights(data: IndicatorData[]): Promise<AIInsight> {
  const latest = data[data.length - 1];
  const previous = data[data.length - 2];
  
  const mNAVChange = ((latest.mNAV - previous.mNAV) / previous.mNAV) * 100;
  const btcChange = ((latest.btcPrice - previous.btcPrice) / previous.btcPrice) * 100;

  const prompt = `
    Analyze the following financial data for a Digital Asset Treasury (DAT) company (MicroStrategy).
    
    Current Indicators:
    - Date: ${latest.date}
    - BTC Price: $${latest.btcPrice.toLocaleString()} (${btcChange.toFixed(2)}% change)
    - Stock Price: $${latest.stockPrice.toFixed(2)}
    - mNAV (Modified Net Asset Value): ${latest.mNAV.toFixed(2)} (${mNAVChange.toFixed(2)}% change)
    - Market Cap: $${(latest.marketCap / 1e9).toFixed(2)}B
    - NAV: $${(latest.nav / 1e9).toFixed(2)}B
    
    Context: mNAV is the ratio of Market Cap to Net Asset Value. A high mNAV suggests the market is pricing the company at a premium to its underlying digital assets.
    
    Provide a summary of the current trend, an interpretation of the mNAV, and a brief recommendation for traders.
    Return the response in JSON format with the following structure:
    {
      "summary": "string",
      "trend": "bullish" | "bearish" | "neutral",
      "recommendation": "string"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error('Error getting AI insights:', error);
    return {
      summary: "Unable to generate AI insights at this time.",
      trend: "neutral",
      recommendation: "Monitor the mNAV ratio closely as it approaches historical support/resistance levels."
    };
  }
}
