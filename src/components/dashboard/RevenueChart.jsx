import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { REVENUE_CHART_DATA } from '../../data/mockOrders';

export default function RevenueChart() {
  const [period, setPeriod] = useState('monthly');
  const [showComparison, setShowComparison] = useState(true);

  const data = REVENUE_CHART_DATA[period];

  return (
    <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="font-display text-base font-bold text-[#090909]">Revenue Analytics</h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Track gross sales & period-over-period comparison
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowComparison(!showComparison)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
              showComparison
                ? 'border-[#2447E8] bg-[#2447E8]/10 text-[#2447E8]'
                : 'border-[#E5E2DC] text-[#666666]'
            }`}
          >
            Compare Previous
          </button>

          <div className="inline-flex bg-[#F4F2EE] p-1 rounded-xl">
            {['daily', 'weekly', 'monthly'].map((tab) => (
              <button
                key={tab}
                onClick={() => setPeriod(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                  period === tab
                    ? 'bg-[#090909] text-white'
                    : 'text-[#666666] hover:text-[#090909]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="pinkGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF3193" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#FF3193" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2447E8" stopOpacity={0.12} />
                <stop offset="95%" stopColor="#2447E8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DC" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: '#666666' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#666666' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#090909',
                border: 'none',
                borderRadius: '12px',
                color: '#FFFFFF',
                fontSize: '12px',
              }}
              formatter={(value, name) => [
                `₹${Number(value).toLocaleString('en-IN')}`,
                name === 'revenue' ? 'Current Period' : 'Previous Period',
              ]}
            />
            {showComparison && (
              <Area
                type="monotone"
                dataKey="previous"
                stroke="#2447E8"
                strokeWidth={2}
                strokeDasharray="4 4"
                fill="url(#blueGrad)"
              />
            )}
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#FF3193"
              strokeWidth={2.5}
              fill="url(#pinkGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
