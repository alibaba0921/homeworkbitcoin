# DAT.co Monitor

A professional financial dashboard for monitoring Digital Asset Treasury (DAT) companies, featuring mNAV indicators and AI-powered insights.

## Features

- **mNAV Analysis**: Track the Modified Net Asset Value ratio for companies like MicroStrategy (MSTR).
- **Real-time Data**: Live Bitcoin prices from CoinGecko and stock data via a proxy to Yahoo Finance.
- **AI Insights**: Automated trend analysis and recommendations powered by Google Gemini.
- **Interactive Charts**: High-performance data visualization using Recharts.
- **Modern UI**: Built with React, Tailwind CSS, and shadcn/ui.

## Deployment

### GitHub

1. Create a new repository on GitHub.
2. Initialize your local directory as a git repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```
3. Link to your GitHub repo and push:
   ```bash
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

### Vercel

This project is configured to work with Vercel's Serverless Functions for the backend API.

1. Connect your GitHub repository to Vercel.
2. Set the following environment variables in the Vercel dashboard:
   - `GEMINI_API_KEY`: Your Google Gemini API key.
3. Vercel will automatically detect the Vite project and the `api/` directory for serverless functions.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

Create a `.env` file in the root directory and add:
```env
GEMINI_API_KEY=your_api_key_here
```
