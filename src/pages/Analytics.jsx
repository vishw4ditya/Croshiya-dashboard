import { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Download } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { REVENUE_CHART_DATA } from '../data/mockOrders';

const PIE_COLORS = ['#FF3193', '#2447E8', '#090909', '#F8C9DC', '#999999'];

export default function Analytics() {
  const { products, addToast } = useStore();
  const [range, setRange] = useState('Last 6 Months');

  const categoryData = Object.values(
    products.reduce((acc, p) => {
      if (!acc[p.category]) acc[p.category] = { name: p.category, revenue: 0, units: 0 };
      acc[p.category].revenue += p.revenue;
      acc[p.category].units += p.unitsSold;
      return acc;
    }, {})
  );

  const handleExport = () => {
    addToast(`Exported KNOTÉ Analytics Report (${range}) as CSV`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#090909]">Storefront Analytics</h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Deep dive into revenue, category performance, order trends, and conversion rate
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#E5E2DC] bg-white text-xs font-medium"
          >
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
            <option>Last 6 Months</option>
          </select>
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#090909] hover:bg-[#2447E8] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Report
          </button>
        </div>
      </div>

      {/* Conversion & Customer KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <p className="text-xs text-[#666666]">Store Conversion Rate</p>
          <p className="font-display text-2xl font-bold text-[#FF3193] mt-1">3.84%</p>
          <p className="text-[11px] text-[#666666] mt-1">+0.42% vs previous period</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <p className="text-xs text-[#666666]">Repeat Customer Rate</p>
          <p className="font-display text-2xl font-bold text-[#2447E8] mt-1">34.2%</p>
          <p className="text-[11px] text-[#666666] mt-1">109 returning buyers</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <p className="text-xs text-[#666666]">Custom Order Share</p>
          <p className="font-display text-2xl font-bold text-[#090909] mt-1">18.5%</p>
          <p className="text-[11px] text-[#666666] mt-1">High-margin bespoke pieces</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <p className="text-xs text-[#666666]">Cart Abandonment</p>
          <p className="font-display text-2xl font-bold text-[#090909] mt-1">41.0%</p>
          <p className="text-[11px] text-emerald-600 mt-1">-3.1% improved</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6">
          <h3 className="font-display text-base font-bold text-[#090909] mb-4">
            Monthly Order Volume
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_CHART_DATA.monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DC" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#666666' }} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#666666' }} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#090909',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="orders" fill="#2447E8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6">
          <h3 className="font-display text-base font-bold text-[#090909] mb-4">
            Category Revenue Share
          </h3>
          <div className="h-64 flex flex-col sm:flex-row items-center gap-4">
            <div className="w-full sm:w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="revenue"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {categoryData.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`}
                    contentStyle={{
                      backgroundColor: '#090909',
                      border: 'none',
                      borderRadius: '10px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full sm:w-1/2 space-y-2 text-xs">
              {categoryData.map((c, idx) => (
                <div key={c.name} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="truncate text-[#444444]">{c.name}</span>
                  </div>
                  <span className="font-semibold text-[#090909]">
                    ₹{c.revenue.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sales Trend */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6">
        <h3 className="font-display text-base font-bold text-[#090909] mb-4">
          Daily Sales Trend (Current Week)
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={REVENUE_CHART_DATA.daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DC" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#666666' }} axisLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#666666' }}
                axisLine={false}
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`}
                contentStyle={{
                  backgroundColor: '#090909',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#FFFFFF',
                  fontSize: '12px',
                }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#FF3193"
                strokeWidth={3}
                dot={{ r: 4, fill: '#FF3193' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
