import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  DownloadCloud,
  Play,
  Sparkles,
  ArrowRight,
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  ExternalLink,
  Plus
} from 'lucide-react';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useWorkspace } from '../hooks/useWorkspace';
import { classifyReviewText } from '../utils/classifier';

export default function CollectionPage() {
  const navigate = useNavigate();
  const { showToast } = useOutletContext() || { showToast: () => {} };
  const { apps, collections, addCollectionJob, scrapeCollection } = useWorkspace();
  const [activeTab, setActiveTab] = useState('scrape'); // 'scrape' | 'import'

  // Live Scraper Form
  const [selectedAppId, setSelectedAppId] = useState(apps[0]?.id || '');
  const [collectionMode, setCollectionMode] = useState('target_count'); // 'target_count' | 'last_n_days' | 'all_retrievable'
  const [countPreset, setCountPreset] = useState(100); // 100 | 250 | 500 | 1000 | 'custom'
  const [customCount, setCustomCount] = useState(150);
  const [lastNDays, setLastNDays] = useState(30);
  const [ratingFilter, setRatingFilter] = useState('all');

  // Job Progress State
  const [activeJob, setActiveJob] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [jobProgress, setJobProgress] = useState(0);
  const [jobStage, setJobStage] = useState('');
  const [processedCount, setProcessedCount] = useState(0);
  const [matchedCount, setMatchedCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [hasError, setHasError] = useState(false);
  const pulseRef = useRef(null);

  // CSV / JSON Import State
  const [importAppId, setImportAppId] = useState(apps[0]?.id || '');
  const [importRawText, setImportRawText] = useState(
    'title,content,rating,author,version\n"Great offline support","Works reliably on flights and dark mode is super crisp.",5,"Taylor R.","v4.2.1"\n"Export button freezes","Clicking export CSV freezes the screen on Pixel 8.",2,"Chris W.","v4.2.1"'
  );
  const [importError, setImportError] = useState('');

  useEffect(() => {
    return () => {
      if (pulseRef.current) clearInterval(pulseRef.current);
    };
  }, []);

  const selectedApp = apps.find((a) => a.id === selectedAppId) || apps[0];

  const resolvedTargetCount =
    collectionMode === 'all_retrievable'
      ? 1000
      : countPreset === 'custom'
      ? Math.max(1, Math.min(2000, Number(customCount) || 100))
      : Number(countPreset);

  const resolvedWindowLabel =
    collectionMode === 'last_n_days'
      ? `Last ${Math.max(1, Number(lastNDays) || 30)} days`
      : collectionMode === 'all_retrievable'
      ? 'All Retrievable'
      : 'Target Cap';

  const handleStartScrape = async (e) => {
    e.preventDefault();
    if (!selectedApp) {
      showToast('Please register an application URL in App Portfolio first.', 'warning');
      navigate('/apps');
      return;
    }

    if (pulseRef.current) clearInterval(pulseRef.current);

    const totalTarget = resolvedTargetCount;
    setActiveJob({
      id: 'scraping...',
      appName: selectedApp.name,
      store: selectedApp.store,
      storeUrl: selectedApp.storeUrl,
      collectionMode,
      targetCount: totalTarget,
      dateRange: resolvedWindowLabel,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    setIsRunning(true);
    setIsCompleted(false);
    setHasError(false);
    setJobProgress(15);
    setJobStage(`Connecting to ${selectedApp.store} and scraping live reviews...`);
    setProcessedCount(0);
    setMatchedCount(0);
    setSkippedCount(0);

    pulseRef.current = setInterval(() => {
      setJobProgress((prev) => (prev < 88 ? prev + 7 : prev));
    }, 500);

    try {
      const result = await scrapeCollection({
        appId: selectedApp.id,
        collectionMode,
        targetCount: totalTarget,
        lastNDays: Number(lastNDays) || 30,
        ratingFilter
      });

      if (pulseRef.current) {
        clearInterval(pulseRef.current);
        pulseRef.current = null;
      }

      setActiveJob((prev) => ({ ...prev, id: result.job?.id || prev.id }));
      setJobProgress(100);
      setProcessedCount(result.totalScanned);
      setMatchedCount(result.insertedCount);
      setSkippedCount(result.skippedCount);
      setIsRunning(false);
      setIsCompleted(true);
      const alertNote =
        result.newAlertsCount > 0 ? ` · ${result.newAlertsCount} new critical alert(s) raised` : '';
      setJobStage(`Scraped ${result.fetchedCount} live reviews and evaluated Alerts & Rules${alertNote}.`);
      showToast(
        `Collected ${result.insertedCount} new reviews (${result.skippedCount} duplicates skipped)${alertNote}.`
      );
    } catch (err) {
      if (pulseRef.current) {
        clearInterval(pulseRef.current);
        pulseRef.current = null;
      }
      setIsRunning(false);
      setHasError(true);
      setJobStage(err.message || 'Store scraper encountered an error.');
      showToast(err.message || 'Failed to scrape store reviews', 'error');
    }
  };

  const splitCsvLine = (line) => {
    const out = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        out.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    out.push(current.trim());
    return out;
  };

  const parseImportPayload = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return [];

    if (trimmed.startsWith('[')) {
      const parsed = JSON.parse(trimmed);
      if (!Array.isArray(parsed)) throw new Error('JSON must be an array of review objects.');
      return parsed;
    }

    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) throw new Error('CSV must include a header row and at least one review row.');
    const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());

    return lines.slice(1).map((line) => {
      const cols = splitCsvLine(line);
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] ?? '';
      });
      return obj;
    });
  };

  const previewRows = (() => {
    try {
      return parseImportPayload(importRawText).slice(0, 4);
    } catch {
      return [];
    }
  })();

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImportRawText(String(ev.target?.result || ''));
      setImportError('');
    };
    reader.readAsText(file);
  };

  const handleImportSubmit = async (e) => {
    e.preventDefault();
    setImportError('');
    const targetApp = apps.find((a) => a.id === importAppId) || apps[0];
    if (!targetApp) {
      setImportError('Please register an application in App Portfolio first.');
      return;
    }

    try {
      const parsed = parseImportPayload(importRawText);
      if (!parsed.length) {
        setImportError('No valid review records found.');
        return;
      }

      const today = new Date().toISOString().split('T')[0];
      const formatted = parsed.map((row, idx) => {
        const title = row.title || row.subject || 'Imported Review';
        const content = row.content || row.body || row.text || row.review || '';
        const rating = Math.max(1, Math.min(5, Number(row.rating || 4)));
        const { category, sentiment } = classifyReviewText(`${title} ${content}`, rating);

        return {
          id: `rev-imp-${Date.now()}-${idx}`,
          appId: targetApp.id,
          appName: targetApp.name,
          store: targetApp.store,
          author: row.author || row.user || 'Imported User',
          rating,
          sentiment: row.sentiment || sentiment,
          category: row.category || category,
          version: row.version || targetApp.currentVersion || 'v1.0.0',
          date: row.date || today,
          title,
          content,
          status: 'new',
          tags: ['csv-import']
        };
      });

      const job = {
        id: `imp-${Math.floor(1000 + Math.random() * 9000)}`,
        appName: targetApp.name,
        store: 'CSV / JSON Import',
        collectionMode: 'target_count',
        targetCount: formatted.length,
        processedCount: formatted.length,
        dateRange: 'Custom Upload',
        status: 'COMPLETED',
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
      };

      const res = await addCollectionJob(job, formatted);
      showToast(
        `Imported ${res.insertedCount} unique reviews (${res.skippedCount} duplicates skipped).`
      );
    } catch (err) {
      setImportError(err.message || 'Could not parse or save CSV/JSON input.');
    }
  };

  const countPresets = [
    { label: '100 reviews', value: 100 },
    { label: '250 reviews', value: 250 },
    { label: '500 reviews', value: 500 },
    { label: '1,000 reviews', value: 1000 },
    { label: 'Custom', value: 'custom' }
  ];

  const modes = [
    { id: 'target_count', label: 'Target Maximum Count', desc: 'Scrape up to a specific review cap' },
    { id: 'last_n_days', label: 'Reviews From Last N Days', desc: 'Scrape reviews posted within the past N days' },
    { id: 'all_retrievable', label: 'All Retrievable Reviews', desc: 'Retrieve all available store feed pages' }
  ];

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="saas-card p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Badge variant="brand" size="xs" className="mb-1.5">Live Store Scraper</Badge>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Scrape Real Store Reviews
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Fetch live customer reviews directly from Google Play Store and Apple App Store listing URLs, classify topics, and store unique records in MongoDB.
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('scrape')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'scrape'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-saas-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <DownloadCloud className="w-3.5 h-3.5" />
              <span>Store Scraper</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('import')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'import'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-saas-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>CSV / JSON Import</span>
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'scrape' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Form */}
          <div className="lg:col-span-5 saas-card p-6 flex flex-col justify-between">
            <div>
              <div className="pb-4 mb-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-base text-slate-900 dark:text-white">Scraper Configuration</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Targets your app&apos;s Play Store or App Store URL
                  </p>
                </div>
                <Button variant="secondary" size="xs" icon={Plus} onClick={() => navigate('/apps')}>
                  Add App URL
                </Button>
              </div>

              <form onSubmit={handleStartScrape} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Target Application
                  </label>
                  <select
                    value={selectedApp?.id || ''}
                    onChange={(e) => setSelectedAppId(e.target.value)}
                    className="saas-input"
                    disabled={apps.length === 0 || isRunning}
                  >
                    {apps.length === 0 ? (
                      <option value="">No apps registered — add one in App Portfolio</option>
                    ) : (
                      apps.map((app) => (
                        <option key={app.id} value={app.id}>
                          {app.name} ({app.store})
                        </option>
                      ))
                    )}
                  </select>
                  {selectedApp && (
                    <a
                      href={selectedApp.storeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-indigo-600 dark:text-indigo-400 hover:underline mt-1.5 truncate max-w-full"
                    >
                      <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{selectedApp.storeUrl}</span>
                    </a>
                  )}
                </div>

                {/* Collection Mode */}
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Collection Mode
                  </label>
                  <div className="space-y-2">
                    {modes.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        disabled={isRunning}
                        onClick={() => setCollectionMode(m.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                          collectionMode === m.id
                            ? 'bg-indigo-50/80 dark:bg-indigo-500/15 border-indigo-500 text-indigo-950 dark:text-indigo-100'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="text-xs font-semibold">{m.label}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{m.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {collectionMode === 'last_n_days' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Number of Days (N)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={lastNDays}
                      onChange={(e) => setLastNDays(e.target.value)}
                      className="saas-input font-mono"
                      disabled={isRunning}
                      required
                    />
                  </div>
                )}

                {collectionMode !== 'all_retrievable' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Target Review Count
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {countPresets.map((preset) => (
                        <button
                          key={preset.value}
                          type="button"
                          disabled={isRunning}
                          onClick={() => setCountPreset(preset.value)}
                          className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                            countPreset === preset.value
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-saas-xs'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    {countPreset === 'custom' && (
                      <div className="mt-2.5">
                        <input
                          type="number"
                          min={1}
                          max={2000}
                          value={customCount}
                          onChange={(e) => setCustomCount(e.target.value)}
                          placeholder="Enter custom review count (1 – 2000)"
                          className="saas-input font-mono text-xs"
                          disabled={isRunning}
                          required
                        />
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Sentiment / Rating Focus
                  </label>
                  <select
                    value={ratingFilter}
                    onChange={(e) => setRatingFilter(e.target.value)}
                    className="saas-input"
                    disabled={isRunning}
                  >
                    <option value="all">All Ratings (1 – 5 Stars)</option>
                    <option value="negative">Critical Only (1 – 2 Stars)</option>
                    <option value="neutral">Neutral (3 Stars)</option>
                    <option value="positive">Satisfied (4 – 5 Stars)</option>
                  </select>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  type="submit"
                  icon={Play}
                  className="w-full mt-2"
                  disabled={isRunning}
                >
                  {isRunning
                    ? 'Scraping Live Store Reviews...'
                    : collectionMode === 'all_retrievable'
                    ? 'Scrape All Retrievable Reviews'
                    : `Scrape Real Reviews (${resolvedTargetCount.toLocaleString()} max)`}
                </Button>
              </form>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500">
              <Sparkles className="w-4 h-4 text-indigo-500 flex-shrink-0" />
              <span>Fetches real reviews from Google Play &amp; Apple App Store with MongoDB deduplication.</span>
            </div>
          </div>

          {/* Right Live Monitor & History */}
          <div className="lg:col-span-7 space-y-5">
            <div className="saas-card p-6">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="font-semibold text-base text-slate-900 dark:text-white">Live Scraper Monitor</h3>
                  <p className="text-xs font-mono text-slate-400">
                    {activeJob ? `Job ID: ${activeJob.id}` : 'Idle — select an app to scrape real reviews'}
                  </p>
                </div>
                {activeJob && (
                  <Badge variant={isCompleted ? 'positive' : hasError ? 'critical' : 'brand'} dot>
                    {isCompleted ? 'Completed' : hasError ? 'Failed' : 'Scraping'}
                  </Badge>
                )}
              </div>

              {activeJob ? (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-slate-400 block text-[11px]">App</span>
                      <span className="font-semibold truncate block text-slate-900 dark:text-white">{activeJob.appName}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-slate-400 block text-[11px]">Store</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{activeJob.store}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-slate-400 block text-[11px]">Window</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{activeJob.dateRange}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-slate-400 block text-[11px]">Started</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-white">{activeJob.createdAt}</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs mb-2">
                      <span className="text-slate-600 dark:text-slate-300 font-medium">{jobStage}</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">{jobProgress}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCompleted ? 'bg-emerald-500' : hasError ? 'bg-rose-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${jobProgress}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-[11px] text-slate-400 block">Scanned</span>
                      <span className="font-mono font-semibold text-lg text-slate-900 dark:text-white tabular-nums">{processedCount}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10">
                      <span className="text-[11px] text-emerald-700 dark:text-emerald-300 block">Saved to DB</span>
                      <span className="font-mono font-semibold text-lg text-emerald-600 dark:text-emerald-400 tabular-nums">{matchedCount}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-[11px] text-slate-400 block">Duplicates Skipped</span>
                      <span className="font-mono font-semibold text-lg text-slate-500 tabular-nums">{skippedCount}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <span className="text-xs text-slate-500">
                      {isRunning
                        ? 'Fetching live reviews from store endpoint...'
                        : isCompleted
                        ? 'Real user reviews persisted in MongoDB.'
                        : 'Check the store URL and try again.'}
                    </span>

                    {isCompleted && (
                      <Button variant="primary" size="sm" icon={ArrowRight} onClick={() => navigate('/reviews')}>
                        Inspect in Explorer
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-10 text-center flex flex-col items-center">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                    <DownloadCloud className="w-6 h-6" />
                  </div>
                  <h4 className="font-semibold text-sm text-slate-900 dark:text-white">Ready to scrape live reviews</h4>
                  <p className="text-xs text-slate-500 max-w-sm mt-1">
                    Select a registered Google Play or Apple App Store app on the left, choose your Collection Mode, and start scraping real user feedback.
                  </p>
                </div>
              )}
            </div>

            {/* History Table */}
            <div className="saas-card overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Scraping &amp; Import History</h3>
                <span className="font-mono text-xs text-slate-400">{collections.length} runs</span>
              </div>
              <div tabindex="0" role="region" aria-label="Ingestion history" className="saas-table-wrap">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="p-3 font-semibold">Job ID</th>
                      <th className="p-3 font-semibold">Application</th>
                      <th className="p-3 font-semibold">Mode / Window</th>
                      <th className="p-3 font-semibold">Saved</th>
                      <th className="p-3 font-semibold">Skipped</th>
                      <th className="p-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {collections.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-slate-400">
                          No scraping or import runs yet.
                        </td>
                      </tr>
                    ) : (
                      collections.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                          <td className="p-3 font-mono font-medium text-slate-900 dark:text-white">{item.id}</td>
                          <td className="p-3 font-medium truncate max-w-[140px]">{item.appName}</td>
                          <td className="p-3 text-slate-500">{item.dateRange}</td>
                          <td className="p-3 font-mono tabular-nums text-emerald-600 dark:text-emerald-400">{item.matchedCount ?? item.processedCount}</td>
                          <td className="p-3 font-mono tabular-nums text-slate-400">{item.skippedCount ?? 0}</td>
                          <td className="p-3">
                            <Badge variant={item.status === 'COMPLETED' ? 'positive' : 'critical'} size="xs" dot>
                              {item.status.toLowerCase()}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* CSV / JSON Import Tab */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleImportSubmit} className="lg:col-span-7 saas-card p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-semibold text-base text-slate-900 dark:text-white">
                  Bulk CSV or JSON Review Importer
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Duplicates are automatically skipped before storing in MongoDB
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer">
                <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-500" />
                <span>Upload File</span>
                <input type="file" accept=".csv,.json,.txt" onChange={handleFileUpload} className="sr-only" />
              </label>
            </div>

            {importError && (
              <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs">
                {importError}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Assign Imported Reviews To
              </label>
              <select
                value={(apps.find((a) => a.id === importAppId) || apps[0])?.id || ''}
                onChange={(e) => setImportAppId(e.target.value)}
                className="saas-input"
                disabled={apps.length === 0}
              >
                {apps.length === 0 ? (
                  <option value="">No apps registered — add one in App Portfolio</option>
                ) : (
                  apps.map((a) => (
                    <option key={a.id} value={a.id}>{a.name} ({a.store})</option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                CSV or JSON Payload
              </label>
              <textarea
                rows={8}
                value={importRawText}
                onChange={(e) => setImportRawText(e.target.value)}
                className="saas-input font-mono text-xs leading-relaxed"
                placeholder="title,content,rating,author,version"
              />
            </div>

            <div className="flex justify-end gap-2.5">
              <Button variant="primary" type="submit" icon={Upload} disabled={apps.length === 0}>
                Import &amp; Auto-Classify
              </Button>
            </div>
          </form>

          <div className="lg:col-span-5 saas-card p-6 space-y-4">
            <h3 className="font-semibold text-base text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              Live Auto-Classification Preview
            </h3>
            {previewRows.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                Enter valid CSV (with headers) or JSON array to preview classification.
              </p>
            ) : (
              <div className="space-y-3">
                {previewRows.map((row, idx) => {
                  const title = row.title || row.subject || 'Imported Review';
                  const content = row.content || row.body || row.text || '';
                  const rating = Number(row.rating || 4);
                  const { category, sentiment } = classifyReviewText(`${title} ${content}`, rating);

                  return (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-semibold text-xs text-slate-900 dark:text-white truncate">{title}</span>
                        <div className="flex items-center gap-1.5">
                          <Badge variant={sentiment} size="xs" dot>{sentiment}</Badge>
                          <Badge variant="brand" size="xs">{category}</Badge>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{content}</p>
                    </div>
                  );
                })}
                <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 pt-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Duplicates automatically rejected by MongoDB unique index</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
