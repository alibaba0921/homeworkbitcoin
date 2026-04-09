import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  Info, 
  RefreshCw, 
  Bitcoin, 
  BarChart3, 
  Activity,
  BrainCircuit,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Skeleton } from './ui/skeleton';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { IndicatorChart } from './IndicatorChart';
import { fetchBTCHistorical, calculateIndicators, MSTR_DATA, fetchStockData } from '../services/dataService';
import { getAIInsights } from '../services/geminiService';
import { IndicatorData, AIInsight } from '../types';

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<IndicatorData[]>([]);
  const [insights, setInsights] = useState<AIInsight | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [btcHistory, stockData] = await Promise.all([
        fetchBTCHistorical(30),
        fetchStockData(MSTR_DATA.symbol)
      ]);
      
      const indicators = calculateIndicators(btcHistory, MSTR_DATA, stockData.history);
      setData(indicators);
      
      // Load AI insights
      setAiLoading(true);
      const aiInsights = await getAIInsights(indicators);
      setInsights(aiInsights);
      setAiLoading(false);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    loadData();
  }, []);

  const latest = data[data.length - 1];
  const previous = data[data.length - 2];

  const getChange = (curr: number, prev: number) => {
    if (!prev) return 0;
    return ((curr - prev) / prev) * 100;
  };

  if (loading && data.length === 0) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-blue-100">
      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl font-bold tracking-tight text-slate-900"
            >
              DAT.co Monitor
            </motion.h1>
            <p className="text-slate-500 mt-1">Digital Asset Treasury Performance & mNAV Analysis</p>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={loadData}
              disabled={loading}
              className="bg-white"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </Button>
            <Badge variant="secondary" className="px-3 py-1 bg-blue-50 text-blue-700 border-blue-100">
              Live: {MSTR_DATA.symbol}
            </Badge>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            title="Bitcoin Price" 
            value={`$${latest?.btcPrice.toLocaleString()}`}
            change={getChange(latest?.btcPrice, previous?.btcPrice)}
            icon={<Bitcoin className="w-5 h-5 text-orange-500" />}
          />
          <StatCard 
            title="mNAV Ratio" 
            value={latest?.mNAV.toFixed(3)}
            change={getChange(latest?.mNAV, previous?.mNAV)}
            icon={<Activity className="w-5 h-5 text-blue-500" />}
            info="Market Cap / Net Asset Value. >1.0 means trading at a premium to BTC holdings."
          />
          <StatCard 
            title="Stock Price (MSTR)" 
            value={`$${latest?.stockPrice.toFixed(2)}`}
            change={getChange(latest?.stockPrice, previous?.stockPrice)}
            icon={<BarChart3 className="w-5 h-5 text-emerald-500" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart Area */}
          <Card className="lg:col-span-2 shadow-sm border-slate-200 overflow-hidden">
            <CardHeader className="bg-white border-b border-slate-100">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-lg font-semibold">Indicator Analysis</CardTitle>
                  <CardDescription>30-day time series visualization</CardDescription>
                </div>
                <Tabs defaultValue="mNAV" className="w-auto">
                  <TabsList className="bg-slate-100 p-1">
                    <TabsTrigger value="mNAV" className="text-xs px-3 py-1.5">mNAV</TabsTrigger>
                    <TabsTrigger value="btc" className="text-xs px-3 py-1.5">BTC</TabsTrigger>
                    <TabsTrigger value="stock" className="text-xs px-3 py-1.5">Stock</TabsTrigger>
                  </TabsList>
                  <div className="mt-6">
                    <TabsContent value="mNAV">
                      <IndicatorChart data={data} type="mNAV" />
                    </TabsContent>
                    <TabsContent value="btc">
                      <IndicatorChart data={data} type="btc" />
                    </TabsContent>
                    <TabsContent value="stock">
                      <IndicatorChart data={data} type="stock" />
                    </TabsContent>
                  </div>
                </Tabs>
              </div>
            </CardHeader>
          </Card>

          {/* AI Insights & Info */}
          <div className="space-y-6">
            <Card className="shadow-sm border-slate-200 bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <BrainCircuit className="w-5 h-5 text-purple-600" />
                  AI Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                {aiLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-4/6" />
                  </div>
                ) : insights ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-500">Trend:</span>
                      <Badge 
                        className={
                          insights.trend === 'bullish' ? 'bg-emerald-100 text-emerald-700' :
                          insights.trend === 'bearish' ? 'bg-rose-100 text-rose-700' :
                          'bg-slate-100 text-slate-700'
                        }
                      >
                        {insights.trend.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {insights.summary}
                    </p>
                    <Separator />
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Recommendation</span>
                      <p className="text-sm text-slate-700 mt-1 font-medium italic">
                        "{insights.recommendation}"
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <p className="text-sm text-slate-400 italic">No insights available.</p>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-sm border-slate-200 bg-slate-900 text-white">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Info className="w-5 h-5 text-blue-400" />
                  About mNAV
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-300 space-y-3">
                <p>
                  Modified Net Asset Value (mNAV) is a critical metric for evaluating companies that hold significant digital assets.
                </p>
                <ul className="list-disc pl-4 space-y-2">
                  <li><span className="text-white font-medium">Premium:</span> mNAV &gt; 1.0 indicates the market values the company's operational leverage or brand more than its raw BTC holdings.</li>
                  <li><span className="text-white font-medium">Discount:</span> mNAV &lt; 1.0 suggests the market is undervaluing the company's assets.</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Holdings Table */}
        <Card className="shadow-sm border-slate-200 overflow-hidden">
          <CardHeader className="bg-white border-b border-slate-100 flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold">Treasury Details</CardTitle>
            <span className="text-xs text-slate-400">Last Verified: April 2026</span>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Asset</th>
                    <th className="px-6 py-4 font-semibold">Quantity</th>
                    <th className="px-6 py-4 font-semibold">Current Value</th>
                    <th className="px-6 py-4 font-semibold">% of NAV</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="bg-white hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium flex items-center gap-2">
                      <Bitcoin className="w-4 h-4 text-orange-500" /> Bitcoin
                    </td>
                    <td className="px-6 py-4">{MSTR_DATA.btcHoldings.toLocaleString()} BTC</td>
                    <td className="px-6 py-4 font-mono">${(MSTR_DATA.btcHoldings * (latest?.btcPrice || 0) / 1e9).toFixed(2)}B</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-orange-500" style={{ width: '95%' }}></div>
                        </div>
                        95%
                      </div>
                    </td>
                  </tr>
                  <tr className="bg-white hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium">Cash & Equivalents</td>
                    <td className="px-6 py-4">-</td>
                    <td className="px-6 py-4 font-mono">${(MSTR_DATA.cash / 1e6).toFixed(1)}M</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500" style={{ width: '2%' }}></div>
                        </div>
                        2%
                      </div>
                    </td>
                  </tr>
                  <tr className="bg-slate-50/50 font-semibold">
                    <td className="px-6 py-4">Total NAV</td>
                    <td className="px-6 py-4"></td>
                    <td className="px-6 py-4 font-mono text-blue-600">${(latest?.nav / 1e9).toFixed(2)}B</td>
                    <td className="px-6 py-4">100%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: string | number | undefined;
  change: number;
  icon: React.ReactNode;
  info?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, icon, info }) => {
  const isPositive = change >= 0;

  return (
    <Card className="shadow-sm border-slate-200 bg-white hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-medium text-slate-500">{title}</span>
              {info && (
                <div className="group relative">
                  <Info className="w-3.5 h-3.5 text-slate-400 cursor-help" />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                    {info}
                  </div>
                </div>
              )}
            </div>
            <div className="text-2xl font-bold tracking-tight text-slate-900">
              {value || <Skeleton className="h-8 w-24" />}
            </div>
            <div className={`flex items-center text-xs font-semibold ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
              {isPositive ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
              {Math.abs(change).toFixed(2)}%
              <span className="text-slate-400 font-normal ml-1">vs yesterday</span>
            </div>
          </div>
          <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
