import React, { useState, useMemo } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  AlertOctagon,
  Flame,
  ArrowRight,
  Tag,
  Sparkles,
  Layers,
  Smartphone,
  ThumbsUp,
  Plus,
  GitBranch
} from 'lucide-react';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Dialog from '../components/common/Dialog';
import MetricCard from '../components/dashboard/MetricCard';
import {
  getStoredApps,
  getStoredReviews,
  getStoredFeatureRequests,
  saveFeatureRequests
} from '../utils/storage';
import {
  calculateMetrics,
  getComplaintCategoriesData,
  extractKeywordFrequencies,
  getVersionHealthData
} from '../utils/analytics';
import { RECURRING_CLUSTERS } from '../data/complaints';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function AnalysisPage() {
  const navigate = useNavigate();
  const { showToast } = useOutletContext() || { showToast: () => {} };
  const apps = getStoredApps();
  const reviews = getStoredReviews();

  const [selectedAppId, setSelectedAppId] = useState('all');
  const [featureRequests, setFeatureRequests] = useState(() => getStoredFeatureRequests());
  const [newFeatureOpen, setNewFeatureOpen] = useState(false);
  const [featTitle, setFeatTitle] = useState('');
  const [featSample, setFeatSample] = useState('');
  const [featAppId, setFeatAppId] = useState(apps[0]?.id || 'app-1');

  const filteredReviews = useMemo(() => {
    if (selectedAppId === 'all') return reviews;
    return reviews.filter((r) => r.appId === selectedAppId);
  }, [reviews, selectedAppId]);

  const metrics = useMemo(() => calculateMetrics(filteredReviews), [filteredReviews]);
  const categoriesData = useMemo(() => getComplaintCategoriesData(filteredReviews), [filteredReviews]);
  const keywordsData = useMemo(() => extractKeywordFrequencies(filteredReviews), [filteredReviews]);
  const versionHealth = useMemo(() => getVersionHealthData(filteredReviews), [filteredReviews]);

  const scopedFeatures = useMemo(() => {
    const list =
      selectedAppId === 'all'
        ? featureRequests
        : featureRequests.filter((f) => f.appId === selectedAppId);
    return [...list].sort((a, b) => b.requestedCount - a.requestedCount);
  }, [featureRequests, selectedAppId]);

  const clusters = useMemo(() => {
    if (selectedAppId === 'all') return RECURRING_CLUSTERS;
    return RECURRING_CLUSTERS.filter((c) => c.affectedAppId === selectedAppId);
  }, [selectedAppId]);

  const topCat = categoriesData[0];

  const handleUpvoteFeature = (id) => {
    const updated = featureRequests.map((f) => {
      if (f.id !== id) return f;
      const voted = !f.userUpvoted;
      return {
        ...f,
        userUpvoted: voted,
        requestedCount: voted ? f.requestedCount + 1 : Math.max(0, f.requestedCount - 1)
      };
    });
    setFeatureRequests(updated);
    saveFeatureRequests(updated);
  };

  const handleCycleFeatureStatus = (id) => {
    const order = ['under_review', 'planned', 'in_progress', 'shipped'];
    const updated = featureRequests.map((f) => {
      if (f.id !== id) return f;
      const cur = f.status || 'under_review';
      const next = order[(order.indexOf(cur) + 1) % order.length];
      return { ...f, status: next };
    });
    setFeatureRequests(updated);
    saveFeatureRequests(updated);
    showToast('Updated feature roadmap status');
  };

  const handleCreateFeature = (e) => {
    e.preventDefault();
    if (!featTitle.trim()) return;
    const newFeat = {
      id: `feat-${Date.now()}`,
      title: featTitle.trim(),
      requestedCount: 1,
      category: 'Product Roadmap',
      priority: 'Medium Priority',
      sampleReview: featSample.trim() || 'Added directly by product team during review triage.',
      appId: featAppId,
      status: 'under_review',
      userUpvoted: true
    };
    const updated = [newFeat, ...featureRequests];
    setFeatureRequests(updated);
    saveFeatureRequests(updated);
    setNewFeatureOpen(false);
    setFeatTitle('');
    setFeatSample('');
    showToast('Feature request added to roadmap');
  };

  const statusLabels = {
    under_review: 'Under Review',
    planned: 'Planned',
    in_progress: 'In Progress',
    shipped: 'Shipped'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="saas-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="critical" size="xs" className="mb-1.5">Pattern Detection</Badge>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Complaint Analysis &amp; Feature Roadmap
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Uncover systemic friction clusters, version regressions, and vote on customer feature requests.
          </p>
        </div>

        <div className="flex items-center gap-2 saas-select px-3 py-1.5 self-start">
          <Smartphone className="w-3.5 h-3.5 text-slate-400" />
          <select
            aria-label="Filter analysis by application"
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
      </div>

      {/* Insight Highlight Card */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-7 shadow-saas-lg border border-slate-800 relative overflow-hidden">
        <div className="max-w-3xl relative z-10">
          <div className="flex items-center gap-2 mb-2.5">
            <span className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
              Primary Friction Driver
            </span>
            <span className="text-xs text-slate-400 font-mono">On-device clustering</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight leading-snug">
            {topCat
              ? `${topCat.name} leads user friction with ${topCat.count} matching reviews (${topCat.negativeCount} negative)`
              : 'No major complaint clusters detected'}
          </h3>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            {topCat?.description || 'Keep monitoring incoming app store reviews to surface emerging patterns.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              variant="white"
              size="sm"
              icon={ArrowRight}
              onClick={() => navigate(`/reviews?category=${topCat?.id || 'crashes'}`)}
            >
              Inspect Related Reviews
            </Button>
            <span className="text-xs text-slate-400">
              Across {filteredReviews.length} analyzed reviews
            </span>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Negative Reviews" value={metrics.negativeCount} subtitle={`${metrics.negativePercent}% of total`} icon={AlertOctagon} accentColor="coral" />
        <MetricCard title="Active Domains" value={categoriesData.filter((c) => c.count > 0).length} subtitle="Friction categories" icon={Layers} accentColor="indigo" />
        <MetricCard title="Top Friction Area" value={topCat?.name.split(' ')[0] || 'Crashes'} subtitle={`${topCat?.count || 0} matching reviews`} icon={Flame} accentColor="yellow" />
        <MetricCard title="Feature Requests" value={scopedFeatures.length} subtitle="Tracked opportunities" icon={Sparkles} accentColor="mint" />
      </div>

      {/* Recurring Complaint Clusters */}
      <div className="saas-card p-5 sm:p-6">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-semibold text-base text-slate-900 dark:text-white">
              Recurring Complaint Clusters
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Grouped bug reports with representative customer quotes
            </p>
          </div>
          <Badge variant="brand" size="xs">{clusters.length} clusters</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clusters.map((cluster) => (
            <div
              key={cluster.id}
              className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge variant={cluster.severity} size="xs" dot>{cluster.severity}</Badge>
                  <span className="font-mono text-[11px] font-medium text-rose-600 dark:text-rose-400">
                    {cluster.trend}
                  </span>
                </div>
                <h4 className="font-semibold text-sm text-slate-900 dark:text-white leading-snug">
                  {cluster.title}
                </h4>
                <div className="mt-3 p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-xs italic text-slate-600 dark:text-slate-300 leading-relaxed">
                  "{cluster.sampleExcerpt}"
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {cluster.frequency} occurrences
                </span>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => navigate(`/reviews?category=${cluster.category}`)}
                >
                  Inspect
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Breakdown & Version Regression Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 saas-card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-base text-slate-900 dark:text-white">
                Complaint Category Breakdown
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Systematic classification of feedback</p>
            </div>
            <span className="font-mono text-xs text-slate-400">{categoriesData.length} topics</span>
          </div>
          <div tabindex="0" role="region" aria-label="Complaint categories table" className="saas-table-wrap">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500">
                  <th className="p-3.5 font-semibold">Category</th>
                  <th className="p-3.5 font-semibold">Matches</th>
                  <th className="p-3.5 font-semibold">Neg %</th>
                  <th className="p-3.5 font-semibold">Severity</th>
                  <th className="p-3.5 font-semibold text-right">Explorer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {categoriesData.map((cat) => {
                  const negPct = cat.count > 0 ? Math.round((cat.negativeCount / cat.count) * 100) : 0;
                  return (
                    <tr key={cat.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-900 dark:text-white">{cat.name}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-1">{cat.description}</div>
                      </td>
                      <td className="p-3.5 font-mono font-semibold tabular-nums">{cat.count}</td>
                      <td className="p-3.5 font-mono font-semibold tabular-nums">
                        <span className={negPct > 50 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500'}>
                          {negPct}%
                        </span>
                      </td>
                      <td className="p-3.5">
                        <Badge variant={cat.severity} size="xs" dot>{cat.severity}</Badge>
                      </td>
                      <td className="p-3.5 text-right">
                        <Button variant="secondary" size="xs" onClick={() => navigate(`/reviews?category=${cat.id}`)}>
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Version Regression Matrix */}
        <div className="lg:col-span-4 saas-card p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-semibold text-base text-slate-900 dark:text-white">Version Regressions</h3>
              <p className="text-xs text-slate-500">Negative rate by app build</p>
            </div>
            <GitBranch className="w-4 h-4 text-slate-400" />
          </div>
          <div className="space-y-2.5 max-h-80 overflow-y-auto">
            {versionHealth.slice(0, 8).map((v) => (
              <div
                key={v.version}
                className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">{v.version}</span>
                  <span className="font-mono text-[11px] text-slate-500">{v.avgRating}★ · {v.count} rev</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${v.negativePercent > 35 ? 'bg-rose-500' : 'bg-amber-400'}`}
                    style={{ width: `${Math.max(4, v.negativePercent)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>{v.negativePercent}% negative</span>
                  <span>{v.crashCount} crashes</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Keyword Chart & Interactive Feature Request Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="saas-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-semibold text-base text-slate-900 dark:text-white">Keyword Frequency</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Click any tag below to search reviews</p>
              </div>
              <Tag className="w-4 h-4 text-slate-400" />
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={keywordsData.slice(0, 7)} margin={{ top: 8, right: 20, left: 20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="keyword" tick={{ fontSize: 11 }} width={95} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="Mentions" fill="#4F46E5" radius={[0, 6, 6, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
            {keywordsData.slice(0, 9).map((k) => (
              <button
                key={k.keyword}
                type="button"
                onClick={() => navigate(`/reviews?search=${encodeURIComponent(k.keyword)}`)}
                className="px-2.5 py-1 rounded-full text-xs font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-300 transition-colors cursor-pointer"
              >
                #{k.keyword} ({k.count})
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Feature Roadmap */}
        <div className="saas-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-semibold text-base text-slate-900 dark:text-white">
                  Feature Request Roadmap
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Upvote requests or click status pill to advance stage
                </p>
              </div>
              <Button variant="secondary" size="xs" icon={Plus} onClick={() => setNewFeatureOpen(true)}>
                Add Request
              </Button>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {scopedFeatures.map((feat) => {
                const st = feat.status || 'under_review';
                return (
                  <div
                    key={feat.id}
                    className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <button
                          type="button"
                          onClick={() => handleCycleFeatureStatus(feat.id)}
                          title="Click to cycle roadmap status"
                          className="cursor-pointer"
                        >
                          <Badge variant={st} size="xs" dot>{statusLabels[st] || st}</Badge>
                        </button>
                        <span className="text-[11px] text-slate-400">{feat.category}</span>
                      </div>
                      <h4 className="font-semibold text-xs text-slate-900 dark:text-white">{feat.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 italic mt-1 line-clamp-2">
                        "{feat.sampleReview}"
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleUpvoteFeature(feat.id)}
                      className={`flex flex-col items-center justify-center px-2.5 py-1.5 rounded-xl border text-xs font-mono font-semibold flex-shrink-0 transition-colors cursor-pointer ${
                        feat.userUpvoted
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5 mb-0.5" />
                      <span className="tabular-nums">{feat.requestedCount}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Add Feature Request Dialog */}
      <Dialog
        isOpen={newFeatureOpen}
        onClose={() => setNewFeatureOpen(false)}
        title="Add Feature Opportunity"
        subtitle="Track a customer wishlist item on your roadmap"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateFeature} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Target App
            </label>
            <select value={featAppId} onChange={(e) => setFeatAppId(e.target.value)} className="saas-input">
              {apps.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Feature Title *
            </label>
            <input
              type="text"
              value={featTitle}
              onChange={(e) => setFeatTitle(e.target.value)}
              placeholder="e.g. Apple Health two-way sync"
              className="saas-input"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Supporting Customer Quote
            </label>
            <textarea
              rows={3}
              value={featSample}
              onChange={(e) => setFeatSample(e.target.value)}
              placeholder="Quote or context from user feedback..."
              className="saas-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setNewFeatureOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" type="submit">Add to Roadmap</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
