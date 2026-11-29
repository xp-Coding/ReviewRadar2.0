import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { useTheme } from '../../hooks/useTheme';

function SaasTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 shadow-saas-lg text-xs">
        {label && (
          <p className="font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1.5 mb-1.5">
            {label}
          </p>
        )}
        <div className="space-y-1">
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: entry.color || entry.fill || '#4F46E5' }}
                />
                {entry.name}
              </span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                {entry.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

export default function DashboardCharts({
  sentimentData = [],
  activityData = [],
  ratingData = [],
  complaintData = []
}) {
  const { isDark } = useTheme();
  const axisStroke = isDark ? '#64748B' : '#94A3B8';
  const gridStroke = isDark ? '#1E293B' : '#F1F5F9';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Chart A: Sentiment Distribution */}
      <div className="saas-card p-5 flex flex-col">
        <div className="flex items-center justify-between pb-4 mb-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-semibold text-base text-slate-900 dark:text-white">
              Sentiment Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Share of positive, neutral, and negative feedback
            </p>
          </div>
          <span className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            Live Ratio
          </span>
        </div>

        <div className="h-60 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<SaasTooltip />} />
              <Pie
                data={sentimentData}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={86}
                stroke={isDark ? '#0F172A' : '#FFFFFF'}
                strokeWidth={3}
                paddingAngle={3}
              >
                {sentimentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mt-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
          {sentimentData.map((s) => (
            <div
              key={s.name}
              className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
            >
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                {s.name}
              </span>
              <span className="font-mono font-semibold text-base text-slate-900 dark:text-white tabular-nums block mt-0.5">
                {s.percentage}%
              </span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {s.count} reviews
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Chart B: Review Volume Timeline */}
      <div className="saas-card p-5 flex flex-col">
        <div className="flex items-center justify-between pb-4 mb-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-semibold text-base text-slate-900 dark:text-white">
              Review Volume Timeline
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Daily incoming feedback velocity
            </p>
          </div>
          <span className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            {activityData.length} active days
          </span>
        </div>

        <div className="h-60 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activityData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="saasReviewFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="saasNegFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: axisStroke }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => {
                  try {
                    const d = new Date(val);
                    return `${d.getMonth() + 1}/${d.getDate()}`;
                  } catch {
                    return val;
                  }
                }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: axisStroke }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<SaasTooltip />} />
              <Area
                type="monotone"
                dataKey="total"
                name="Total Reviews"
                stroke="#4F46E5"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#saasReviewFill)"
              />
              <Area
                type="monotone"
                dataKey="negative"
                name="Negative"
                stroke="#F43F5E"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#saasNegFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
          <span>Tracks total velocity vs negative spikes</span>
          <span className="font-medium text-indigo-600 dark:text-indigo-400">
            Indigo: Total · Rose: Negative
          </span>
        </div>
      </div>

      {/* Chart C: Star Rating Breakdown */}
      <div className="saas-card p-5 flex flex-col">
        <div className="flex items-center justify-between pb-4 mb-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-semibold text-base text-slate-900 dark:text-white">
              Star Rating Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Distribution across 1 to 5 star scores
            </p>
          </div>
          <span className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
            Ratings
          </span>
        </div>

        <div className="h-60 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ratingData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="star"
                tick={{ fontSize: 11, fill: axisStroke }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: axisStroke }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<SaasTooltip />} />
              <Bar dataKey="count" name="Reviews" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {ratingData.map((entry, index) => (
                  <Cell key={`bar-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
          <span className="text-slate-500 dark:text-slate-400">5-Star Share</span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {ratingData.find((r) => r.star === '5★')?.count || 0} reviews
          </span>
        </div>
      </div>

      {/* Chart D: Top Complaint Categories */}
      <div className="saas-card p-5 flex flex-col">
        <div className="flex items-center justify-between pb-4 mb-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-semibold text-base text-slate-900 dark:text-white">
              Complaint Categories
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Top friction domains by review volume
            </p>
          </div>
          <span className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
            Top Issues
          </span>
        </div>

        <div className="h-60 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={complaintData.slice(0, 5)}
              margin={{ top: 8, right: 20, left: 10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: axisStroke }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 11, fill: isDark ? '#CBD5E1' : '#334155', fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
                width={132}
              />
              <Tooltip content={<SaasTooltip />} />
              <Bar
                dataKey="count"
                name="Reports"
                fill="#F43F5E"
                radius={[0, 6, 6, 0]}
                maxBarSize={22}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
          <span className="text-slate-500 dark:text-slate-400">Highest Friction Area</span>
          <span className="font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
            {complaintData[0]?.name || 'Application Crashes'} ({complaintData[0]?.count || 0})
          </span>
        </div>
      </div>
    </div>
  );
}
