import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate, useOutletContext } from 'react-router-dom';
import {
  Plus,
  Search,
  Grid,
  List,
  Star,
  ExternalLink,
  Filter,
  Smartphone,
  ArrowLeft,
  MessageSquare,
  AlertOctagon,
  Sparkles,
  GitCompare,
  Pencil,
  Trash2,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Dialog from '../components/common/Dialog';
import StarRating from '../components/common/StarRating';
import EmptyState from '../components/common/EmptyState';
import MetricCard from '../components/dashboard/MetricCard';
import { workspaceApi } from '../api/workspaceApi';
import { useWorkspace } from '../hooks/useWorkspace';
import {
  calculateMetrics,
  getSentimentChartData,
  getVersionHealthData
} from '../utils/analytics';
import { formatDate } from '../utils/dates';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts';

export default function AppsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useOutletContext() || { showToast: () => {} };

  const { apps, reviews, addApp, editApp, removeApp } = useWorkspace();

  const [searchQuery, setSearchQuery] = useState('');
  const [storeFilter, setStoreFilter] = useState('all');
  const [sortBy, setSortBy] = useState('rating-desc');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list' | 'compare'
  const [compareIds, setCompareIds] = useState(() => apps.slice(0, 3).map((a) => a.id));

  // Add / Edit App Dialog state
  const [appDialogOpen, setAppDialogOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [formName, setFormName] = useState('');
  const [formStore, setFormStore] = useState('Google Play');
  const [formUrl, setFormUrl] = useState('');
  const [formCategory, setFormCategory] = useState('Productivity');
  const [formVersion, setFormVersion] = useState('v1.0.0');
  const [formDeveloper, setFormDeveloper] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupReady, setLookupReady] = useState(false);
  const [submittingApp, setSubmittingApp] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete confirmation dialog
  const [deleteTarget, setDeleteTarget] = useState(null);

  const detailAppId = searchParams.get('appId');
  const selectedApp = useMemo(() => {
    return apps.find((a) => a.id === detailAppId) || null;
  }, [apps, detailAppId]);

  const appReviews = useMemo(() => {
    if (!selectedApp) return [];
    return reviews.filter((r) => r.appId === selectedApp.id);
  }, [reviews, selectedApp]);

  const appMetrics = useMemo(() => calculateMetrics(appReviews), [appReviews]);
  const sentimentData = useMemo(() => getSentimentChartData(appMetrics), [appMetrics]);
  const versionHealth = useMemo(() => getVersionHealthData(appReviews), [appReviews]);

  const filteredApps = useMemo(() => {
    return apps
      .filter((app) => {
        if (storeFilter !== 'all' && app.store !== storeFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            app.name.toLowerCase().includes(q) ||
            app.category.toLowerCase().includes(q) ||
            app.store.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const revsA = reviews.filter((r) => r.appId === a.id);
        const revsB = reviews.filter((r) => r.appId === b.id);
        const metA = calculateMetrics(revsA);
        const metB = calculateMetrics(revsB);

        if (sortBy === 'rating-desc') return parseFloat(metB.averageRating) - parseFloat(metA.averageRating);
        if (sortBy === 'rating-asc') return parseFloat(metA.averageRating) - parseFloat(metB.averageRating);
        if (sortBy === 'reviews-desc') return revsB.length - revsA.length;
        if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
        return 0;
      });
  }, [apps, reviews, storeFilter, searchQuery, sortBy]);

  const compareChartData = useMemo(() => {
    return apps
      .filter((a) => compareIds.includes(a.id))
      .map((a) => {
        const m = calculateMetrics(reviews.filter((r) => r.appId === a.id));
        return {
          name: a.name.split('-')[0].trim(),
          Positive: m.positivePercent,
          Neutral: m.neutralPercent,
          Negative: m.negativePercent,
          avgRating: parseFloat(m.averageRating),
          totalReviews: m.totalReviews,
          detectedIssues: m.detectedIssues
        };
      });
  }, [apps, reviews, compareIds]);

  const openAddDialog = () => {
    setEditingApp(null);
    setFormName('');
    setFormStore('Google Play');
    setFormUrl('');
    setFormCategory('');
    setFormVersion('');
    setFormDeveloper('');
    setFormDescription('');
    setLookupReady(false);
    setLookupLoading(false);
    setFormError('');
    setAppDialogOpen(true);
  };

  const openEditDialog = (app) => {
    setEditingApp(app);
    setFormName(app.name);
    setFormStore(app.store);
    setFormUrl(app.storeUrl);
    setFormCategory(app.category);
    setFormVersion(app.currentVersion || 'v1.0.0');
    setFormDeveloper(app.developer || '');
    setFormDescription(app.description || '');
    setLookupReady(true);
    setLookupLoading(false);
    setFormError('');
    setAppDialogOpen(true);
  };

  // Auto-fetch application name, version & category when entering a store URL
  useEffect(() => {
    if (!appDialogOpen || editingApp) return;
    const trimmed = formUrl.trim();
    const lower = trimmed.toLowerCase();
    const looksValid =
      (formStore === 'Google Play' && lower.includes('play.google.com') && lower.includes('id=')) ||
      (formStore === 'Apple App Store' && (lower.includes('apps.apple.com') || lower.includes('itunes.apple.com')) && /id\d+/i.test(lower));

    if (!looksValid) {
      setLookupReady(false);
      setFormName('');
      setFormCategory('');
      setFormVersion('');
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLookupLoading(true);
      setFormError('');
      try {
        const meta = await workspaceApi.lookupApp({ store: formStore, storeUrl: trimmed });
        if (cancelled) return;
        setFormName(meta.name || '');
        setFormCategory(meta.category || 'Productivity');
        setFormVersion(meta.currentVersion || 'v1.0.0');
        setFormDeveloper(meta.developer || '');
        setFormDescription(meta.description || '');
        setLookupReady(true);
      } catch (err) {
        if (!cancelled) {
          setLookupReady(false);
          setFormError(err.message || 'Could not auto-fetch details from that store URL.');
        }
      } finally {
        if (!cancelled) setLookupLoading(false);
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [appDialogOpen, editingApp, formStore, formUrl]);

  const handleSaveAppSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formUrl.trim()) {
      setFormError('Store listing URL is required.');
      return;
    }

    const urlLower = formUrl.trim().toLowerCase();
    if (formStore === 'Google Play' && !urlLower.includes('play.google.com')) {
      setFormError('Enter a valid Google Play URL (e.g. https://play.google.com/store/apps/details?id=com.example.app)');
      return;
    }
    if (formStore === 'Apple App Store' && !urlLower.includes('apps.apple.com') && !urlLower.includes('itunes.apple.com')) {
      setFormError('Enter a valid Apple App Store URL (e.g. https://apps.apple.com/us/app/app-name/id123456789)');
      return;
    }

    if (editingApp && !formName.trim()) {
      setFormError('Application name is required.');
      return;
    }

    const isDuplicate = apps.some(
      (a) => a.id !== editingApp?.id && a.storeUrl && a.storeUrl.toLowerCase() === urlLower
    );
    if (isDuplicate) {
      setFormError('An application with this store URL is already registered.');
      return;
    }

    setSubmittingApp(true);
    try {
      if (editingApp) {
        const words = formName.trim().split(/\s+/).filter(Boolean);
        const initials =
          words.length > 1
            ? (words[0][0] + words[1][0]).toUpperCase()
            : formName.trim().slice(0, 2).toUpperCase();

        await editApp({
          id: editingApp.id,
          name: formName.trim(),
          store: formStore,
          storeUrl: formUrl.trim(),
          category: formCategory || 'Productivity',
          currentVersion: formVersion.trim() || 'v1.0.0',
          initials
        });
        setAppDialogOpen(false);
        showToast(`Updated "${formName.trim()}"`);
        return;
      }

      const colors = ['#E0E7FF', '#D1FAE5', '#FEF3C7', '#FCE7F3', '#E0F2FE'];
      const payload = {
        id: `app-${Date.now()}`,
        store: formStore,
        storeUrl: formUrl.trim(),
        ...(formName.trim() ? { name: formName.trim() } : {}),
        ...(formCategory.trim() ? { category: formCategory.trim() } : {}),
        ...(formVersion.trim() ? { currentVersion: formVersion.trim() } : {}),
        ...(formDeveloper.trim() ? { developer: formDeveloper.trim() } : {}),
        ...(formDescription.trim() ? { description: formDescription.trim() } : {}),
        color: colors[Math.floor(Math.random() * colors.length)],
        createdAt: new Date().toISOString().split('T')[0]
      };

      const saved = await addApp(payload);
      setAppDialogOpen(false);
      showToast(`Registered "${saved.name}" (${saved.currentVersion} · ${saved.category})`);
    } catch (err) {
      setFormError(err.message || 'Could not save application.');
    } finally {
      setSubmittingApp(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeApp(deleteTarget.id);
      if (detailAppId === deleteTarget.id) setSearchParams({});
      showToast(`Removed "${deleteTarget.name}" from portfolio`, 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete application', 'error');
    }
  };

  const toggleCompareId = (id) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(-4)
    );
  };

  return (
    <div className="space-y-6">
      {selectedApp ? (
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to App Portfolio</span>
          </button>

          {/* App Header */}
          <div className="saas-card p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl text-slate-900 shadow-saas-sm flex-shrink-0"
                  style={{ backgroundColor: selectedApp.color || '#E0E7FF' }}
                >
                  {selectedApp.initials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={selectedApp.store === 'Google Play' ? 'play' : 'apple'} size="xs">
                      {selectedApp.store}
                    </Badge>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {selectedApp.category} · {selectedApp.currentVersion}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
                    {selectedApp.name}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    {selectedApp.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" icon={Pencil} onClick={() => openEditDialog(selectedApp)}>
                  Edit
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={MessageSquare}
                  onClick={() => navigate(`/reviews?appId=${selectedApp.id}`)}
                >
                  Explore Reviews ({appReviews.length})
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  icon={ExternalLink}
                  onClick={() => window.open(selectedApp.storeUrl, '_blank', 'noopener,noreferrer')}
                >
                  Store
                </Button>
              </div>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard title="Tracked Reviews" value={appMetrics.totalReviews} subtitle="Scoped to app" icon={MessageSquare} accentColor="indigo" />
            <MetricCard title="Average Rating" value={appMetrics.averageRating} subtitle={`${appMetrics.ratingCounts[5] || 0} five-star`} icon={Star} accentColor="mint" />
            <MetricCard title="Negative Sentiment" value={`${appMetrics.negativePercent}%`} subtitle={`${appMetrics.negativeCount} critical reviews`} icon={AlertOctagon} accentColor="coral" />
            <MetricCard title="Critical Issues" value={appMetrics.detectedIssues} subtitle={`${appMetrics.resolvedCount} resolved`} icon={Sparkles} accentColor="yellow" />
          </div>

          {/* Charts + Version Health */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="saas-card p-5">
              <h3 className="font-semibold text-base text-slate-900 dark:text-white mb-2">
                App Sentiment Breakdown
              </h3>
              <div className="h-56 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip />
                    <Pie
                      data={sentimentData}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {sentimentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
                {sentimentData.map((s) => (
                  <div key={s.name} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <span className="text-[11px] text-slate-500 block">{s.name}</span>
                    <span className="font-mono font-semibold text-sm text-slate-900 dark:text-white">{s.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="saas-card p-5">
              <h3 className="font-semibold text-base text-slate-900 dark:text-white mb-3">
                Release Version Health
              </h3>
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {versionHealth.length === 0 ? (
                  <p className="text-xs text-slate-500 py-8 text-center">No version telemetry yet.</p>
                ) : (
                  versionHealth.map((v) => (
                    <div
                      key={v.version}
                      className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-xs text-slate-900 dark:text-white">{v.version}</span>
                          <span className="text-xs text-slate-400">{v.count} reviews</span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {v.negativePercent}% negative · {v.crashCount} crash reports
                        </span>
                      </div>
                      <div className="flex items-center gap-1 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{v.avgRating}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Latest Reviews */}
          <div className="saas-card p-5">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-semibold text-base text-slate-900 dark:text-white">
                Latest Reviews for {selectedApp.name}
              </h3>
              <Button variant="primary" size="xs" onClick={() => navigate(`/reviews?appId=${selectedApp.id}`)}>
                Open in Explorer
              </Button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {appReviews.slice(0, 5).map((rev) => (
                <div key={rev.id} className="py-3">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-medium text-xs text-slate-900 dark:text-white">{rev.author || 'Anonymous'}</span>
                    <div className="flex items-center gap-2">
                      <StarRating rating={rev.rating} size="xs" />
                      <Badge variant={rev.sentiment} size="xs" dot>{rev.sentiment}</Badge>
                    </div>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{rev.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{rev.content}</p>
                  <div className="flex justify-between items-center text-[11px] font-mono text-slate-400 mt-1.5">
                    <span>{rev.version}</span>
                    <span>{formatDate(rev.date)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header & Filters */}
          <div className="saas-card p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <Badge variant="positive" size="xs" className="mb-1.5">Portfolio</Badge>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  App Portfolio &amp; Benchmarking
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Manage tracked applications, inspect release health, or compare apps side by side.
                </p>
              </div>
              <Button variant="primary" icon={Plus} onClick={openAddDialog}>
                Add Application
              </Button>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 flex-1">
                <div className="relative min-w-[200px] flex-1 max-w-xs">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search apps or category..."
                    className="saas-input pl-9 py-1.5 text-xs"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                </div>

                <div className="flex items-center gap-1.5 saas-select px-3 py-1.5">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    aria-label="Filter by store"
                    value={storeFilter}
                    onChange={(e) => setStoreFilter(e.target.value)}
                    className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="all" className="dark:bg-slate-900">All Stores</option>
                    <option value="Google Play" className="dark:bg-slate-900">Google Play</option>
                    <option value="Apple App Store" className="dark:bg-slate-900">Apple App Store</option>
                  </select>
                </div>

                <select
                  aria-label="Sort applications"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="saas-select py-1.5"
                >
                  <option value="rating-desc">Highest Rating</option>
                  <option value="rating-asc">Lowest Rating</option>
                  <option value="reviews-desc">Most Reviews</option>
                  <option value="name-asc">Name (A-Z)</option>
                </select>
              </div>

              {/* View Mode Toggle */}
              <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-saas-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-saas-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Table</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('compare')}
                  aria-label="Compare apps"
                  className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'compare'
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-saas-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Compare</span>
                </button>
              </div>
            </div>
          </div>

          {viewMode === 'compare' ? (
            <div className="space-y-5">
              <div className="saas-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-semibold text-base text-slate-900 dark:text-white">
                      Head-to-Head App Comparison
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Select applications below to benchmark sentiment share and issue density
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {apps.map((a) => {
                      const active = compareIds.includes(a.id);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => toggleCompareId(a.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {a.name.split('-')[0].trim()}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {compareChartData.length === 0 ? (
                  <p className="text-sm text-slate-500 py-8 text-center">Select at least one app to compare.</p>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={compareChartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                          <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="Positive" fill="#10B981" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="Neutral" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="Negative" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-2.5">
                      {compareChartData.map((row) => (
                        <div
                          key={row.name}
                          className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between"
                        >
                          <div>
                            <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{row.name}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {row.totalReviews} reviews · {row.detectedIssues} flagged issues
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-semibold text-base text-slate-900 dark:text-white flex items-center gap-1 justify-end">
                              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                              {row.avgRating}
                            </span>
                            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                              {row.Positive}% positive
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : filteredApps.length === 0 ? (
            <EmptyState
              icon={Smartphone}
              title="No applications found"
              description="No mobile apps match your search or store filter."
              actionLabel="Clear Filters"
              onAction={() => {
                setSearchQuery('');
                setStoreFilter('all');
              }}
            />
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredApps.map((app) => {
                const appRev = reviews.filter((r) => r.appId === app.id);
                const met = calculateMetrics(appRev);
                const latestDate = appRev.length ? appRev[0].date : app.createdAt;

                return (
                  <div key={app.id} className="saas-card-interactive p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-base text-slate-900 shadow-saas-xs"
                          style={{ backgroundColor: app.color || '#E0E7FF' }}
                        >
                          {app.initials}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Badge variant={app.store === 'Google Play' ? 'play' : 'apple'} size="xs">
                            {app.store}
                          </Badge>
                          <button
                            type="button"
                            onClick={() => openEditDialog(app)}
                            aria-label={`Edit ${app.name}`}
                            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(app)}
                            aria-label={`Delete ${app.name}`}
                            className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <h3 className="font-semibold text-base text-slate-900 dark:text-white mt-3 line-clamp-1">
                        {app.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {app.category} · {app.currentVersion}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-2 leading-relaxed">
                        {app.description}
                      </p>

                      <div className="grid grid-cols-2 gap-2.5 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                          <span className="block text-[11px] text-slate-400">Avg Rating</span>
                          <div className="flex items-center gap-1 font-mono font-semibold text-sm text-slate-900 dark:text-white mt-0.5 tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>{met.averageRating}</span>
                          </div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                          <span className="block text-[11px] text-slate-400">Reviews</span>
                          <span className="font-mono font-semibold text-sm text-slate-900 dark:text-white mt-0.5 block tabular-nums">
                            {met.totalReviews}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Latest feedback</span>
                        <span className="font-medium text-slate-600 dark:text-slate-300">{formatDate(latestDate)}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        className="flex-1"
                        onClick={() => setSearchParams({ appId: app.id })}
                      >
                        Open Analytics
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={MessageSquare}
                        onClick={() => navigate(`/reviews?appId=${app.id}`)}
                        aria-label={`View reviews for ${app.name}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="saas-card overflow-hidden">
              <div tabindex="0" role="region" aria-label="Tracked applications table" className="saas-table-wrap">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
                      <th className="p-3.5 font-semibold">Application</th>
                      <th className="p-3.5 font-semibold">Store</th>
                      <th className="p-3.5 font-semibold">Category</th>
                      <th className="p-3.5 font-semibold">Avg Rating</th>
                      <th className="p-3.5 font-semibold">Reviews</th>
                      <th className="p-3.5 font-semibold">Version</th>
                      <th className="p-3.5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredApps.map((app) => {
                      const appRev = reviews.filter((r) => r.appId === app.id);
                      const met = calculateMetrics(appRev);
                      return (
                        <tr key={app.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="p-3.5 font-medium flex items-center gap-3">
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-slate-900"
                              style={{ backgroundColor: app.color || '#E0E7FF' }}
                            >
                              {app.initials}
                            </div>
                            <span className="text-slate-900 dark:text-white">{app.name}</span>
                          </td>
                          <td className="p-3.5">
                            <Badge variant={app.store === 'Google Play' ? 'play' : 'apple'} size="xs">{app.store}</Badge>
                          </td>
                          <td className="p-3.5 text-slate-500 dark:text-slate-400">{app.category}</td>
                          <td className="p-3.5 font-mono font-semibold tabular-nums">
                            <div className="flex items-center gap-1">
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              <span>{met.averageRating}</span>
                            </div>
                          </td>
                          <td className="p-3.5 font-mono font-semibold tabular-nums">{met.totalReviews}</td>
                          <td className="p-3.5 font-mono text-slate-500">{app.currentVersion}</td>
                          <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                            <Button variant="secondary" size="xs" onClick={() => setSearchParams({ appId: app.id })}>
                              Analytics
                            </Button>
                            <Button variant="outline" size="xs" onClick={() => openEditDialog(app)}>
                              Edit
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit App Dialog */}
      <Dialog
        isOpen={appDialogOpen}
        onClose={() => setAppDialogOpen(false)}
        title={editingApp ? 'Edit Application' : 'Register Application'}
        subtitle={
          editingApp
            ? 'Update tracked store listing metadata'
            : 'Select the store and paste the app URL — name, version, and category are fetched automatically'
        }
      >
        <form onSubmit={handleSaveAppSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-500/10 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              App Store Platform *
            </label>
            <select value={formStore} onChange={(e) => setFormStore(e.target.value)} className="saas-input">
              <option value="Google Play">Google Play</option>
              <option value="Apple App Store">Apple App Store</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Store Listing URL *
            </label>
            <input
              type="url"
              value={formUrl}
              onChange={(e) => setFormUrl(e.target.value)}
              placeholder={
                formStore === 'Google Play'
                  ? 'https://play.google.com/store/apps/details?id=com.example.app'
                  : 'https://apps.apple.com/us/app/app-name/id123456789'
              }
              className="saas-input"
              required
            />
          </div>

          {!editingApp ? (
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/40 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>Auto-Detected Store Metadata</span>
                {lookupLoading && (
                  <span className="inline-flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Fetching...
                  </span>
                )}
                {!lookupLoading && lookupReady && (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Detected
                  </span>
                )}
              </div>

              {lookupReady && formName ? (
                <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                  <div>
                    <p className="text-slate-400 text-[11px]">App Name</p>
                    <p className="font-semibold text-slate-900 dark:text-white truncate" title={formName}>{formName}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-[11px]">Current Version</p>
                    <p className="font-mono font-semibold text-slate-900 dark:text-white">{formVersion}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-[11px]">Category</p>
                    <p className="font-semibold text-slate-900 dark:text-white truncate">{formCategory}</p>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">
                  Paste a Google Play or App Store URL above to automatically retrieve the app name, current version, and category.
                </p>
              )}
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Application Name *
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="saas-input"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="saas-input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Current Version
                  </label>
                  <input
                    type="text"
                    value={formVersion}
                    onChange={(e) => setFormVersion(e.target.value)}
                    placeholder="v1.0.0"
                    className="saas-input font-mono"
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setAppDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" disabled={submittingApp || lookupLoading}>
              {submittingApp ? 'Fetching & Saving...' : editingApp ? 'Save Changes' : 'Register App'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Remove Application"
        subtitle={deleteTarget?.name}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Are you sure you want to remove <strong>{deleteTarget?.name}</strong> from your tracked portfolio? Existing historical reviews will remain in MongoDB until reset.
          </p>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmDelete}>
              Remove App
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
