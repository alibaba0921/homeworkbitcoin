import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { format } from 'date-fns';
import { IndicatorData } from '../types';

interface Props {
  data: IndicatorData[];
  type: 'mNAV' | 'btc' | 'stock';
}

export const IndicatorChart: React.FC<Props> = ({ data, type }) => {
  const chartConfig = useMemo(() => {
    switch (type) {
      case 'mNAV':
        return {
          dataKey: 'mNAV',
          color: '#f59e0b',
          label: 'mNAV Ratio',
          domain: ['auto', 'auto'],
        };
      case 'btc':
        return {
          dataKey: 'btcPrice',
          color: '#3b82f6',
          label: 'BTC Price ($)',
          domain: ['auto', 'auto'],
        };
      case 'stock':
        return {
          dataKey: 'stockPrice',
          color: '#10b981',
          label: 'Stock Price ($)',
          domain: ['auto', 'auto'],
        };
      default:
        return {
          dataKey: 'mNAV',
          color: '#f59e0b',
          label: 'mNAV Ratio',
          domain: ['auto', 'auto'],
        };
    }
  }, [type]);

  const formattedData = useMemo(() => {
    return data.map(d => ({
      ...d,
      formattedDate: format(new Date(d.date), 'MMM dd'),
    }));
  }, [data]);

  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={formattedData}>
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={chartConfig.color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={chartConfig.color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis 
            dataKey="formattedDate" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#6b7280' }}
            minTickGap={30}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#6b7280' }}
            domain={chartConfig.domain as any}
            tickFormatter={(value) => type === 'mNAV' ? value.toFixed(2) : `$${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip 
            contentStyle={{ 
              borderRadius: '8px', 
              border: 'none', 
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              fontSize: '12px'
            }}
            formatter={(value: number) => [
              type === 'mNAV' ? value.toFixed(3) : `$${value.toLocaleString()}`,
              chartConfig.label
            ]}
          />
          <Area 
            type="monotone" 
            dataKey={chartConfig.dataKey} 
            stroke={chartConfig.color} 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorValue)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
