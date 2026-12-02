import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Download,
  Printer,
  Calendar,
  Smartphone,
  Copy,
  Check,
  FileJson
} from 'lucide-react';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useWorkspace } from '../hooks/useWorkspace';
import { filterReviews } from '../utils/filters';
import {
  calculateMetrics,
  getSentimentChartData,
  getComplaintCategoriesData,
  getDynamicClusters
} from '../utils/analytics';
import {
  exportReviewsToCsv,
  exportSummaryToCsv,
  exportReviewsToJson,
  buildMarkdownBrief
} from '../utils/csv';
import {
  ResponsiveContainer,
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

export default function ReportsPage() {
  const { showToast } = useOutletContext() || { showToast: () => {} };
  const { apps, reviews: allReviews } = useWorkspace();

  const [selectedAppId, setSelectedAppId] = useState('all');
  const [dateRange, setDateRange] = useState('90d');
  const [copiedBrief, setCopiedBrief] = useState(false);

  const selectedApp = apps.find((a) => a.id === selectedAppId);

  const filteredReviews = useMemo(() => {
    return filterReviews(allReviews, {
      appId: selectedAppId,
      dateRange,
      sortBy: 'date-desc'
    });
  }, [allReviews, selectedAppId, dateRange]);

  const metrics = useMemo(() => calculateMetrics(filteredReviews), [filteredReviews]);
  const sentimentData = useMemo(() => getSentimentChartData(metrics), [metrics]);
  const complaintData = useMemo(() => getComplaintCategoriesData(filteredReviews), [filteredReviews]);
  const dynamicClusters = useMemo(() => getDynamicClusters(filteredReviews), [filteredReviews]);

  const handleExportReviewsCsv = () => {
    if (filteredReviews.length === 0) {
      showToast('No reviews match the selected filters', 'warning');
      return;
    }
    const appSlug = selectedApp ? selectedApp.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'all-apps';
    const filename = `reviewradar-reviews-${appSlug}-${dateRange}.csv`;
    if (exportReviewsToCsv(filteredReviews, filename)) {
      showToast(`Exported ${filteredReviews.length} reviews to ${filename}`);
    }
  };

  const handleExportSummaryCsv = () => {
    const appName = selectedApp ? selectedApp.name : 'All Tracked Applications';
    const filename = `reviewradar-executive-summary-${dateRange}.csv`;
    if (exportSummaryToCsv(metrics, appName, filename)) {
      showToast(`Exported analytics summary to ${filename}`);
    }
  };

  const handleExportJson = () => {
    if (filteredReviews.length === 0) {
      showToast('No reviews to export', 'warning');
      return;
    }
    const filename = `reviewradar-dataset-${dateRange}.json`;
    if (exportReviewsToJson(filteredReviews, filename)) {
      showToast(`Exported ${filteredReviews.length} records to ${filename}`);
    }
  };

  const handleCopyMarkdownBrief = async () => {
    const appName = selectedApp ? selectedApp.name : 'All Tracked Applications';
    const md = buildMarkdownBrief({
      metrics,
      appName,
      dateRange,
      clusters: dynamicClusters,
      complaintData
    });
    try {
      await navigator.clipboard.writeText(md);
      setCopiedBrief(true);
      showToast('Markdown sprint brief copied to clipboard');
      setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      showToast('Clipboard access unavailable', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="saas-card p-5 sm:p-6 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <Badge variant="positive" size="xs" className="mb-1.5">Executive Exports</Badge>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Reports &amp; Sprint Briefs
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Compile printable executive dossiers or export structured CSV, JSON, and Markdown briefs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" icon={Download} onClick={handleExportReviewsCsv}>
              Reviews CSV
            </Button>
            <Button variant="secondary" size="sm" icon={Download} onClick={handleExportSummaryCsv}>
              Summary CSV
            </Button>
            <Button variant="secondary" size="sm" icon={FileJson} onClick={handleExportJson}>
              JSON
            </Button>
            <Button
              variant={copiedBrief ? 'success' : 'secondary'}
              size="sm"
              icon={copiedBrief ? Check : Copy}
              onClick={handleCopyMarkdownBrief}
            >
              {copiedBrief ? 'Copied Brief' : 'Copy MD Brief'}
            </Button>
            <Button variant="primary" size="sm" icon={Printer} onClick={() => window.print()}>
              Print PDF
            </Button>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 saas-select px-3 py-1.5">
            <Smartphone className="w-3.5 h-3.5 text-slate-400" />
            <select
              aria-label="Report application scope"
              value={selectedAppId}
              onChange={(e) => setSelectedAppId(e.target.value)}
              className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
            >
              <option value="all" className="dark:bg-slate-900">All Applications</option>
              {apps.map((a) => (
                <option key={a.id} value={a.id} className="dark:bg-slate-900">{a.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 saas-select px-3 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <select
              aria-label="Report time window"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
            >
              <option value="10d" className="dark:bg-slate-900">Last 10 days</option>
              <option value="30d" className="dark:bg-slate-900">Last 30 days</option>
              <option value="90d" className="dark:bg-slate-900">Last 90 days</option>
              <option value="all" className="dark:bg-slate-900">All time</option>
            </select>
          </div>

          <span className="font-mono text-xs text-slate-400 sm:ml-auto tabular-nums">
            {filteredReviews.length} records in scope
          </span>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <div className="saas-card print-card p-6 sm:p-10 space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-display font-bold text-base text-slate-900 dark:text-white">ReviewRadar</span>
              <Badge variant="brand" size="xs">Executive Report</Badge>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Customer Feedback Analytics Summary
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Scope: {selectedApp ? selectedApp.name : 'All Tracked Applications'} · Window: {dateRange}
            </p>
          </div>

          <div className="sm:text-right text-xs">
            <p className="text-slate-400">Generated on</p>
            <p className="font-semibold text-slate-900 dark:text-white">
              {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">Product Intelligence Dossier</p>
          </div>
        </div>

        {/* Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-500">Total Reviews</span>
            <span className="font-mono font-bold text-2xl text-slate-900 dark:text-white block mt-1 tabular-nums">
              {metrics.totalReviews}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-500">Average Rating</span>
            <span className="font-mono font-bold text-2xl text-slate-900 dark:text-white block mt-1 tabular-nums">
              {metrics.averageRating} / 5.0
            </span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-500">Negative Sentiment</span>
            <span className="font-mono font-bold text-2xl text-rose-600 dark:text-rose-400 block mt-1 tabular-nums">
              {metrics.negativePercent}%
            </span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-500">Issues Flagged</span>
            <span className="font-mono font-bold text-2xl text-slate-900 dark:text-white block mt-1 tabular-nums">
              {metrics.detectedIssues}
            </span>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <h4 className="font-semibold text-sm text-slate-900 dark:text-white mb-3">Sentiment Breakdown</h4>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip />
                  <Pie data={sentimentData} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={46} outerRadius={74} paddingAngle={3}>
                    {sentimentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center text-xs">
              {sentimentData.map((s) => (
                <div key={s.name}>
                  <span className="text-slate-400 block text-[11px]">{s.name}</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">{s.percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <h4 className="font-semibold text-sm text-slate-900 dark:text-white mb-3">Top Complaint Categories</h4>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={complaintData.slice(0, 5)} margin={{ top: 5, right: 15, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                  <XAxis type="number" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={120} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#F43F5E" radius={[0, 4, 4, 0]} maxBarSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Priority Issues Table */}
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
            <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
              Priority Issue Clusters Requiring Resolution
            </h4>
          </div>
          <div tabindex="0" role="region" aria-label="Priority issues report table" className="saas-table-wrap">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="p-3 font-semibold">Issue Cluster</th>
                  <th className="p-3 font-semibold">Category</th>
                  <th className="p-3 font-semibold">Severity</th>
                  <th className="p-3 font-semibold">Frequency</th>
                  <th className="p-3 font-semibold">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {dynamicClusters.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-400">
                      No active issue clusters in the selected MongoDB scope.
                    </td>
                  </tr>
                ) : (
                  dynamicClusters.slice(0, 5).map((cl) => (
                    <tr key={cl.id}>
                      <td className="p-3 font-medium text-slate-900 dark:text-white">{cl.title}</td>
                      <td className="p-3 capitalize text-slate-500">{cl.category}</td>
                      <td className="p-3"><Badge variant={cl.severity} size="xs" dot>{cl.severity}</Badge></td>
                      <td className="p-3 font-mono tabular-nums">{cl.frequency}</td>
                      <td className="p-3 font-mono text-rose-600 dark:text-rose-400">{cl.trend}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-2">
          <span>Methodology: On-device sentiment tokenization &amp; deterministic complaint clustering.</span>
          <span>ReviewRadar Product Intelligence</span>
        </div>
      </div>
    </div>
  );
}
