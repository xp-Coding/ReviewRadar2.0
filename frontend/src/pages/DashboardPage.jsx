import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import {
  MessageSquare,
  Star,
  AlertTriangle,
  Flame,
  ArrowRight,
  RotateCcw,
  Calendar,
  ExternalLink,
  ChevronRight,
  Smartphone,
  BellRing,
  Copy,
  Check
} from 'lucide-react';
import MetricCard from '../components/dashboard/MetricCard';
import DashboardCharts from '../components/dashboard/DashboardCharts';
import StarRating from '../components/common/StarRating';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Dialog from '../components/common/Dialog';
import { useWorkspace } from '../hooks/useWorkspace';
import {
  calculateMetrics,
  getSentimentChartData,
  getActivityTimelineData,
  getRatingDistributionChartData,
  getComplaintCategoriesData,
  evaluateAlertRules,
  getDynamicClusters
} from '../utils/analytics';
import { filterReviews } from '../utils/filters';
import { formatDate } from '../utils/dates';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { showToast } = useOutletContext() || { showToast: () => {} };
  const { apps, reviews, alerts, settings, updateReview } = useWorkspace();

  const [selectedAppId, setSelectedAppId] = useState(settings.defaultAppId || 'all');
  const [dateRange, setDateRange] = useState(settings.defaultDateRange || '90d');
  const [selectedReview, setSelectedReview] = useState(null);
  const [copied, setCopied] = useState(false);

  const filteredReviews = useMemo(() => {
    return filterReviews(reviews, {
      appId: selectedAppId,
      dateRange,
      sortBy: 'date-desc'
    });
  }, [reviews, selectedAppId, dateRange]);

  const metrics = useMemo(() => calculateMetrics(filteredReviews), [filteredReviews]);
  const sentimentChartData = useMemo(() => getSentimentChartData(metrics), [metrics]);
  const activityData = useMemo(() => getActivityTimelineData(filteredReviews), [filteredReviews]);
  const ratingData = useMemo(() => getRatingDistributionChartData(metrics.ratingCounts), [metrics]);
  const complaintData = useMemo(() => getComplaintCategoriesData(filteredReviews), [filteredReviews]);

  const triggeredAlerts = useMemo(() => {
    return evaluateAlertRules(alerts, reviews, apps).filter(
      (a) => a.triggered && !a.acknowledged
    );
  }, [alerts, reviews, apps]);

  const topIssues = useMemo(() => {
    return getDynamicClusters(filteredReviews).slice(0, 4);
  }, [filteredReviews]);

  const handleStatusChange = async (reviewId, newStatus) => {
    try {
      await updateReview(reviewId, { status: newStatus });
      setSelectedReview((prev) => (prev && prev.id === reviewId ? { ...prev, status: newStatus } : prev));
      showToast(`Marked review as ${newStatus.replace('_', ' ')}`);
    } catch (err) {
      showToast(err.message || 'Failed to update review', 'error');
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      showToast('Review content copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Clipboard access unavailable', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="saas-card p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="brand" size="xs" dot>Live Telemetry</Badge>
              <span className="text-xs text-slate-400">Updated from local workspace</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Product Feedback Overview
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Monitor review velocity, sentiment health, and emerging complaint clusters across your apps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 saas-select px-3 py-1.5">
              <Smartphone className="w-3.5 h-3.5 text-slate-400" />
              <select
                aria-label="Filter by application"
                value={selectedAppId}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="bg-transparent text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
              >
                <option value="all" className="dark:bg-slate-900">All Applications ({apps.length})</option>
                {apps.map((a) => (
                  <option key={a.id} value={a.id} className="dark:bg-slate-900">
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 saas-select px-3 py-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <select
                aria-label="Filter by time window"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="bg-transparent text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
              >
                <option value="10d" className="dark:bg-slate-900">Last 10 days</option>
                <option value="30d" className="dark:bg-slate-900">Last 30 days</option>
                <option value="90d" className="dark:bg-slate-900">Last 90 days</option>
                <option value="all" className="dark:bg-slate-900">All time</option>
              </select>
            </div>

            <Button
              variant="secondary"
              size="sm"
              icon={RotateCcw}
              onClick={() => {
                setSelectedAppId('all');
                setDateRange('90d');
              }}
            >
              Reset
            </Button>
          </div>
        </div>
      </div>

      {/* Active Alert Strip */}
      {triggeredAlerts.length > 0 && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/80 dark:bg-rose-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0">
              <BellRing className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-rose-900 dark:text-rose-200">
                {triggeredAlerts.length} Watchlist {triggeredAlerts.length === 1 ? 'Alert' : 'Alerts'} Triggered
              </p>
              <p className="text-xs text-rose-700/90 dark:text-rose-300/80">
                {triggeredAlerts[0].name}: {triggeredAlerts[0].summary}
              </p>
            </div>
          </div>
          <Button variant="danger" size="xs" onClick={() => navigate('/alerts')}>
            Inspect Alerts
          </Button>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Reviews"
          value={metrics.totalReviews}
          subtitle={`Window: ${dateRange === 'all' ? 'All time' : `Last ${dateRange}`}`}
          icon={MessageSquare}
          trend={`${metrics.positivePercent}% positive`}
          trendPositive={metrics.positivePercent >= 50}
          accentColor="indigo"
        />

        <MetricCard
          title="Average Rating"
          value={metrics.averageRating}
          subtitle={`${metrics.ratingCounts[5] || 0} five-star reviews`}
          icon={Star}
          trend={Number(metrics.averageRating) >= 4 ? 'Healthy' : 'Needs focus'}
          trendPositive={Number(metrics.averageRating) >= 4}
          accentColor="mint"
        />

        <MetricCard
          title="Negative Reviews"
          value={metrics.negativeCount}
          subtitle={`${metrics.negativePercent}% of filtered volume`}
          icon={AlertTriangle}
          trend={`${metrics.negativeCount} flagged`}
          trendPositive={metrics.negativePercent < 25}
          accentColor="coral"
        />

        <MetricCard
          title="Detected Issues"
          value={metrics.detectedIssues}
          subtitle={`${metrics.resolvedCount} resolved (${metrics.resolutionRate}%)`}
          icon={Flame}
          trend={`${complaintData.filter((c) => c.severity === 'critical').length} critical topics`}
          trendPositive={false}
          accentColor="yellow"
        />
      </div>

      {/* Charts Grid */}
      <DashboardCharts
        sentimentData={sentimentChartData}
        activityData={activityData}
        ratingData={ratingData}
        complaintData={complaintData}
      />

      {/* Bottom Split: Recent Reviews & Top Issues */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Reviews */}
        <div className="lg:col-span-2 saas-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-semibold text-base text-slate-900 dark:text-white">
                  Recent Incoming Reviews
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click any review to triage or copy feedback
                </p>
              </div>
              <Link
                to="/reviews"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <span>View all ({filteredReviews.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredReviews.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-400">
                  No reviews in MongoDB yet. Add an app and ingest or import reviews to see incoming feedback.
                </p>
              ) : (
                filteredReviews.slice(0, 4).map((rev) => (
                <button
                  key={rev.id}
                  type="button"
                  onClick={() => setSelectedReview(rev)}
                  className="w-full text-left py-3.5 px-2.5 -mx-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group block"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-medium text-xs text-slate-900 dark:text-white truncate">
                        {rev.author || 'Anonymous'}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {rev.appName.split('-')[0].trim()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <StarRating rating={rev.rating} size="xs" />
                      <Badge variant={rev.sentiment} size="xs" dot>
                        {rev.sentiment}
                      </Badge>
                    </div>
                  </div>

                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {rev.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                    {rev.content}
                  </p>

                  <div className="flex items-center justify-between mt-2 text-[11px] font-mono text-slate-400">
                    <span>{rev.version} · {rev.category}</span>
                    <span>{formatDate(rev.date)}</span>
                  </div>
                </button>
              ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <span className="text-xs text-slate-400">
              Triage inbox supports bulk actions &amp; reply drafts
            </span>
            <Button variant="primary" size="sm" icon={ArrowRight} onClick={() => navigate('/reviews')}>
              Open Explorer
            </Button>
          </div>
        </div>

        {/* Top Recurring Issues */}
        <div className="saas-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-semibold text-base text-slate-900 dark:text-white">
                  Top Issue Clusters
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">High-friction recurring bugs</p>
              </div>
              <Link
                to="/analysis"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Analysis &rarr;
              </Link>
            </div>

            <div className="space-y-2.5">
              {topIssues.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-400">
                  No complaint clusters detected yet.
                </p>
              ) : (
                topIssues.map((issue) => (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => navigate(`/reviews?category=${issue.category}`)}
                  className="w-full text-left p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:bg-white dark:hover:bg-slate-800 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <Badge variant={issue.severity} size="xs" dot>
                      {issue.severity}
                    </Badge>
                    <span className="font-mono text-[11px] font-medium text-rose-600 dark:text-rose-400">
                      {issue.trend}
                    </span>
                  </div>

                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-2">
                    {issue.title}
                  </h4>

                  <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{issue.frequency} reports</span>
                    <span className="font-medium text-indigo-600 dark:text-indigo-400">
                      Inspect &rarr;
                    </span>
                  </div>
                </button>
              ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => navigate('/analysis')}
            >
              <span>Explore All Clusters</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Tracked Applications Grid */}
      <div className="saas-card p-5">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-semibold text-base text-slate-900 dark:text-white">
              Tracked Applications
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active apps monitored in your workspace
            </p>
          </div>
          <Link
            to="/apps"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            <span>Manage Portfolio ({apps.length})</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        {apps.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
              Your MongoDB workspace has no tracked applications yet.
            </p>
            <Button variant="primary" size="sm" onClick={() => navigate('/apps')}>
              Register Your First App
            </Button>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {apps.map((app) => {
            const appReviews = reviews.filter((r) => r.appId === app.id);
            const appMetrics = calculateMetrics(appReviews);

            return (
              <div
                key={app.id}
                className="p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm text-slate-900 shadow-saas-xs"
                      style={{ backgroundColor: app.color || '#E0E7FF' }}
                    >
                      {app.initials}
                    </div>
                    <Badge variant={app.store === 'Google Play' ? 'play' : 'apple'} size="xs">
                      {app.store}
                    </Badge>
                  </div>

                  <h4 className="font-semibold text-sm text-slate-900 dark:text-white mt-3 line-clamp-1">
                    {app.name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {app.category} · {app.currentVersion}
                  </p>

                  {/* Mini sentiment bar */}
                  <div className="mt-3">
                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 flex overflow-hidden">
                      <div className="bg-emerald-500 h-full" style={{ width: `${appMetrics.positivePercent}%` }} />
                      <div className="bg-amber-400 h-full" style={{ width: `${appMetrics.neutralPercent}%` }} />
                      <div className="bg-rose-500 h-full" style={{ width: `${appMetrics.negativePercent}%` }} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/60">
                    <div>
                      <span className="block text-[11px] text-slate-400">Avg Rating</span>
                      <div className="flex items-center gap-1 font-mono font-semibold text-sm text-slate-900 dark:text-white tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{appMetrics.averageRating}</span>
                      </div>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-400">Total Reviews</span>
                      <span className="font-mono font-semibold text-sm text-slate-900 dark:text-white tabular-nums">
                        {appMetrics.totalReviews}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    onClick={() => navigate(`/apps?appId=${app.id}`)}
                  >
                    View App Analytics
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>

      {/* Review Details & Quick Triage Modal */}
      {selectedReview && (
        <Dialog
          isOpen={!!selectedReview}
          onClose={() => setSelectedReview(null)}
          title={selectedReview.title}
          subtitle={`${selectedReview.appName} · ${selectedReview.id}`}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
              <div className="flex items-center gap-3">
                <StarRating rating={selectedReview.rating} showScore={true} size="md" />
                <Badge variant={selectedReview.sentiment} dot>{selectedReview.sentiment}</Badge>
              </div>
              <Badge variant={selectedReview.store === 'Google Play' ? 'play' : 'apple'}>
                {selectedReview.store}
              </Badge>
            </div>

            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block mb-1.5">
                Review Content
              </span>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                "{selectedReview.content}"
              </div>
            </div>

            {/* Quick Triage Status */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Triage Status</span>
              <div className="flex flex-wrap gap-1.5">
                {['new', 'triaged', 'in_progress', 'resolved'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(selectedReview.id, st)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                      (selectedReview.status || 'new') === st
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {st.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block text-[11px]">Author</span>
                <span className="font-medium truncate block text-slate-900 dark:text-white">{selectedReview.author || 'Anonymous'}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block text-[11px]">Category</span>
                <span className="font-medium truncate block capitalize text-slate-900 dark:text-white">{selectedReview.category}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block text-[11px]">Version</span>
                <span className="font-mono font-medium text-slate-900 dark:text-white">{selectedReview.version}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block text-[11px]">Date</span>
                <span className="font-medium text-slate-900 dark:text-white">{formatDate(selectedReview.date)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant={copied ? 'success' : 'secondary'}
                size="sm"
                icon={copied ? Check : Copy}
                onClick={() => handleCopy(selectedReview.content)}
              >
                {copied ? 'Copied' : 'Copy Review'}
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const id = selectedReview.id;
                    setSelectedReview(null);
                    navigate(`/reviews?search=${encodeURIComponent(id)}`);
                  }}
                >
                  Open in Explorer
                </Button>
                <Button variant="primary" size="sm" onClick={() => setSelectedReview(null)}>
                  Done
                </Button>
              </div>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
