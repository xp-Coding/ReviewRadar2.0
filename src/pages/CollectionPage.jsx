import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  DownloadCloud,
  Play,
  XCircle,
  Sparkles,
  ArrowRight,
  Upload,
  FileSpreadsheet,
  CheckCircle2
} from 'lucide-react';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import {
  getStoredApps,
  getStoredCollections,
  saveCollectionJob,
  appendReviews
} from '../utils/storage';
import { classifyReviewText, generateSimulatedReviews } from '../utils/classifier';

export default function CollectionPage() {
  const navigate = useNavigate();
  const { showToast } = useOutletContext() || { showToast: () => {} };
  const apps = getStoredApps();
  const [collections, setCollections] = useState(() => getStoredCollections());
  const [activeTab, setActiveTab] = useState('simulate'); // 'simulate' | 'import'

  // Simulated Pipeline Form
  const [selectedAppId, setSelectedAppId] = useState(apps[0]?.id || '');
  const [targetCount, setTargetCount] = useState(25);
  const [dateRange, setDateRange] = useState('Last 30 days');
  const [ratingFilter, setRatingFilter] = useState('all');

  // Job Progress State
  const [activeJob, setActiveJob] = useState(null);
  const [jobProgress, setJobProgress] = useState(0);
  const [jobStage, setJobStage] = useState('');
  const [processedCount, setProcessedCount] = useState(0);
  const [matchedCount, setMatchedCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);
  const timerRef = useRef(null);

  // CSV / JSON Import State
  const [importAppId, setImportAppId] = useState(apps[0]?.id || '');
  const [importRawText, setImportRawText] = useState(
    'title,content,rating,author,version\n"Great offline support","Works reliably on flights and dark mode is super crisp.",5,"Taylor R.","v4.2.1"\n"Export button freezes","Clicking export CSV freezes the screen on Pixel 8.",2,"Chris W.","v4.2.1"'
  );
  const [importError, setImportError] = useState('');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const selectedApp = apps.find((a) => a.id === selectedAppId) || apps[0];

  const handleStartCollection = (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    if (timerRef.current) clearInterval(timerRef.current);

    const jobId = `job-${Math.floor(1000 + Math.random() * 9000)}`;
    setActiveJob({
      id: jobId,
      appName: selectedApp.name,
      store: selectedApp.store,
      targetCount: Number(targetCount),
      dateRange,
      ratingFilter,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    setJobProgress(0);
    setJobStage('Initializing simulated ingestion pipeline...');
    setProcessedCount(0);
    setMatchedCount(0);
    setSkippedCount(0);
    setIsCompleted(false);
    setIsCancelled(false);

    let progress = 0;
    const totalTarget = Number(targetCount);

    timerRef.current = setInterval(() => {
      progress += Math.floor(Math.random() * 18) + 12;
      if (progress > 100) progress = 100;

      const currentProcessed = Math.min(totalTarget, Math.round((progress / 100) * totalTarget));
      const currentMatched = Math.max(1, Math.round(currentProcessed * 0.9));
      const currentSkipped = currentProcessed - currentMatched;

      setJobProgress(progress);
      setProcessedCount(currentProcessed);
      setMatchedCount(currentMatched);
      setSkippedCount(currentSkipped);

      if (progress < 30) {
        setJobStage('Connecting to simulated store review feed...');
      } else if (progress < 65) {
        setJobStage('Running on-device sentiment & topic classification...');
      } else if (progress < 95) {
        setJobStage('Indexing new review records into local workspace...');
      } else {
        setJobStage('Finalizing dataset & evaluating watchlist alerts...');
      }

      if (progress >= 100) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setIsCompleted(true);

        // Actually generate & persist new classified reviews into localStorage
        const generated = generateSimulatedReviews({
          app: selectedApp,
          count: currentMatched,
          ratingFilter
        });
        appendReviews(generated);

        const completedJob = {
          id: jobId,
          appName: selectedApp.name,
          store: selectedApp.store,
          targetCount: totalTarget,
          processedCount: totalTarget,
          matchedCount: currentMatched,
          skippedCount: currentSkipped,
          dateRange,
          status: 'COMPLETED',
          createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
        };
        const updated = saveCollectionJob(completedJob);
        setCollections(updated);
        showToast(`Ingested ${generated.length} new reviews for ${selectedApp.name.split('-')[0].trim()}!`);
      }
    }, 320);
  };

  const handleCancelJob = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsCancelled(true);
    setJobStage('Collection cancelled by user.');

    if (activeJob) {
      const cancelledJob = {
        id: activeJob.id,
        appName: activeJob.appName,
        store: activeJob.store,
        targetCount: activeJob.targetCount,
        processedCount,
        matchedCount,
        skippedCount,
        dateRange: activeJob.dateRange,
        status: 'CANCELLED',
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
      };
      const updated = saveCollectionJob(cancelledJob);
      setCollections(updated);
    }
  };

  // Parse simple CSV line handling quoted values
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

  const handleImportSubmit = (e) => {
    e.preventDefault();
    setImportError('');
    const targetApp = apps.find((a) => a.id === importAppId) || apps[0];
    if (!targetApp) {
      setImportError('Please register an application first.');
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

      appendReviews(formatted);
      const job = {
        id: `imp-${Math.floor(1000 + Math.random() * 9000)}`,
        appName: targetApp.name,
        store: 'CSV / JSON Import',
        targetCount: formatted.length,
        processedCount: formatted.length,
        matchedCount: formatted.length,
        skippedCount: 0,
        dateRange: 'Custom Upload',
        status: 'COMPLETED',
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
      };
      setCollections(saveCollectionJob(job));
      showToast(`Imported & auto-classified ${formatted.length} reviews into ${targetApp.name.split('-')[0].trim()}!`);
    } catch (err) {
      setImportError(err.message || 'Could not parse CSV or JSON input.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="saas-card p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Badge variant="brand" size="xs" className="mb-1.5">Ingestion &amp; Classification</Badge>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Collect or Import App Reviews
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Run simulated review ingestion or upload custom CSV/JSON feedback with automatic on-device classification.
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('simulate')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'simulate'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-saas-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <DownloadCloud className="w-3.5 h-3.5" />
              <span>Simulate Pipeline</span>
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

      {activeTab === 'simulate' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Form */}
          <div className="lg:col-span-5 saas-card p-6 flex flex-col justify-between">
            <div>
              <div className="pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-semibold text-base text-slate-900 dark:text-white">Pipeline Configuration</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Generates classified reviews directly into your workspace
                </p>
              </div>

              <form onSubmit={handleStartCollection} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Target Application
                  </label>
                  <select
                    value={selectedAppId}
                    onChange={(e) => setSelectedAppId(e.target.value)}
                    className="saas-input"
                    disabled={activeJob && !isCompleted && !isCancelled}
                  >
                    {apps.map((app) => (
                      <option key={app.id} value={app.id}>
                        {app.name} ({app.store})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Batch Size (New Reviews Added)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[10, 25, 50].map((count) => (
                      <button
                        key={count}
                        type="button"
                        disabled={activeJob && !isCompleted && !isCancelled}
                        onClick={() => setTargetCount(count)}
                        className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                          targetCount === count
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-saas-xs'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        +{count} reviews
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Historical Window
                  </label>
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    className="saas-input"
                    disabled={activeJob && !isCompleted && !isCancelled}
                  >
                    <option value="Last 10 days">Last 10 days</option>
                    <option value="Last 30 days">Last 30 days</option>
                    <option value="Last 90 days">Last 90 days</option>
                    <option value="All Time Available">All Time Available</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Sentiment / Rating Focus
                  </label>
                  <select
                    value={ratingFilter}
                    onChange={(e) => setRatingFilter(e.target.value)}
                    className="saas-input"
                    disabled={activeJob && !isCompleted && !isCancelled}
                  >
                    <option value="all">Balanced Mix (1 – 5 Stars)</option>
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
                  disabled={activeJob && !isCompleted && !isCancelled}
                >
                  Run Simulated Ingestion
                </Button>
              </form>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500">
              <Sparkles className="w-4 h-4 text-indigo-500 flex-shrink-0" />
              <span>Demo simulation runs locally and updates Dashboard, Explorer &amp; Alerts immediately.</span>
            </div>
          </div>

          {/* Right Live Monitor & History */}
          <div className="lg:col-span-7 space-y-5">
            <div className="saas-card p-6">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="font-semibold text-base text-slate-900 dark:text-white">Live Job Monitor</h3>
                  <p className="text-xs font-mono text-slate-400">
                    {activeJob ? `Job ID: ${activeJob.id}` : 'Idle — waiting for configuration'}
                  </p>
                </div>
                {activeJob && (
                  <Badge variant={isCompleted ? 'positive' : isCancelled ? 'critical' : 'brand'} dot>
                    {isCompleted ? 'Completed' : isCancelled ? 'Cancelled' : 'Running'}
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
                      <span className="text-slate-400 block text-[11px]">Batch</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-white">{activeJob.targetCount}</span>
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
                          isCompleted ? 'bg-emerald-500' : isCancelled ? 'bg-rose-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${jobProgress}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-[11px] text-slate-400 block">Processed</span>
                      <span className="font-mono font-semibold text-lg text-slate-900 dark:text-white tabular-nums">{processedCount}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10">
                      <span className="text-[11px] text-emerald-700 dark:text-emerald-300 block">Added to DB</span>
                      <span className="font-mono font-semibold text-lg text-emerald-600 dark:text-emerald-400 tabular-nums">{matchedCount}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-[11px] text-slate-400 block">Deduplicated</span>
                      <span className="font-mono font-semibold text-lg text-slate-500 tabular-nums">{skippedCount}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    {!isCompleted && !isCancelled ? (
                      <Button variant="danger" size="sm" icon={XCircle} onClick={handleCancelJob}>
                        Cancel Run
                      </Button>
                    ) : (
                      <span className="text-xs text-slate-500">
                        {isCompleted ? 'New reviews persisted locally.' : 'Job stopped early.'}
                      </span>
                    )}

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
                  <h4 className="font-semibold text-sm text-slate-900 dark:text-white">Ready to ingest reviews</h4>
                  <p className="text-xs text-slate-500 max-w-sm mt-1">
                    Configure target app and batch size on the left, then launch the pipeline to generate classified reviews.
                  </p>
                </div>
              )}
            </div>

            {/* History Table */}
            <div className="saas-card overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Ingestion History</h3>
                <span className="font-mono text-xs text-slate-400">{collections.length} runs</span>
              </div>
              <div tabindex="0" role="region" aria-label="Ingestion history" className="saas-table-wrap">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="p-3 font-semibold">Job ID</th>
                      <th className="p-3 font-semibold">Application</th>
                      <th className="p-3 font-semibold">Source</th>
                      <th className="p-3 font-semibold">Added</th>
                      <th className="p-3 font-semibold">Status</th>
                      <th className="p-3 font-semibold">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {collections.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                        <td className="p-3 font-mono font-medium text-slate-900 dark:text-white">{item.id}</td>
                        <td className="p-3 font-medium truncate max-w-[140px]">{item.appName}</td>
                        <td className="p-3 text-slate-500">{item.store}</td>
                        <td className="p-3 font-mono tabular-nums">{item.matchedCount || item.processedCount}</td>
                        <td className="p-3">
                          <Badge variant={item.status === 'COMPLETED' ? 'positive' : 'critical'} size="xs" dot>
                            {item.status.toLowerCase()}
                          </Badge>
                        </td>
                        <td className="p-3 font-mono text-slate-400">{item.createdAt}</td>
                      </tr>
                    ))}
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
                  Sentiment and complaint categories are auto-detected on device during import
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
              <select value={importAppId} onChange={(e) => setImportAppId(e.target.value)} className="saas-input">
                {apps.map((a) => (
                  <option key={a.id} value={a.id}>{a.name} ({a.store})</option>
                ))}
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
                placeholder='title,content,rating,author,version'
              />
            </div>

            <div className="flex justify-end gap-2.5">
              <Button variant="primary" type="submit" icon={Upload}>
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
                  <span>Ready to classify and append into local dataset</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
