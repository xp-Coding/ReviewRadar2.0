import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useOutletContext } from 'react-router-dom';
import {
  Search,
  RotateCcw,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileSearch,
  Plus,
  Sparkles,
  Download,
  Tag,
  MessageSquarePlus
} from 'lucide-react';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Dialog from '../components/common/Dialog';
import StarRating from '../components/common/StarRating';
import EmptyState from '../components/common/EmptyState';
import { useWorkspace } from '../hooks/useWorkspace';
import { filterReviews } from '../utils/filters';
import { formatDate } from '../utils/dates';
import { exportReviewsToCsv } from '../utils/csv';
import { classifyReviewText, generateReplyDraft } from '../utils/classifier';
import { COMPLAINT_CATEGORIES } from '../data/complaints';

export default function ReviewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useOutletContext() || { showToast: () => {} };
  const {
    apps,
    reviews: allReviews,
    settings,
    updateReview,
    bulkUpdate,
    addReviews
  } = useWorkspace();

  // Filter states
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [appId, setAppId] = useState(() => searchParams.get('appId') || 'all');
  const [store, setStore] = useState('all');
  const [rating, setRating] = useState('all');
  const [sentiment, setSentiment] = useState(() => searchParams.get('sentiment') || 'all');
  const [category, setCategory] = useState(() => searchParams.get('category') || 'all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [version, setVersion] = useState('all');
  const [dateRange, setDateRange] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  // Pagination & Selection
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(settings.pageSize || 10);
  const [selectedIds, setSelectedIds] = useState([]);

  // Review Detail & Reply Draft Modal
  const [selectedReview, setSelectedReview] = useState(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [teamNote, setTeamNote] = useState('');
  const [newTag, setNewTag] = useState('');
  const [copied, setCopied] = useState(false);

  // Add Manual Review Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [manAppId, setManAppId] = useState(apps[0]?.id || '');
  const [manRating, setManRating] = useState(5);
  const [manAuthor, setManAuthor] = useState('');
  const [manTitle, setManTitle] = useState('');
  const [manContent, setManContent] = useState('');

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearchQuery(q);
    const a = searchParams.get('appId');
    if (a !== null) setAppId(a);
    const c = searchParams.get('category');
    if (c !== null) setCategory(c);
    const s = searchParams.get('sentiment');
    if (s !== null) setSentiment(s);
  }, [searchParams]);

  const availableVersions = useMemo(() => {
    const vSet = new Set(allReviews.map((r) => r.version).filter(Boolean));
    return Array.from(vSet).sort();
  }, [allReviews]);

  const filtered = useMemo(() => {
    return filterReviews(allReviews, {
      search: searchQuery,
      appId,
      store,
      rating,
      sentiment,
      category,
      status: statusFilter,
      version,
      dateRange,
      sortBy
    });
  }, [allReviews, searchQuery, appId, store, rating, sentiment, category, statusFilter, version, dateRange, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, appId, store, rating, sentiment, category, statusFilter, version, dateRange, sortBy]);

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginatedReviews = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const openInspect = (rev) => {
    setSelectedReview(rev);
    setReplyDraft(rev.replyDraft || '');
    setTeamNote(rev.teamNote || '');
    setNewTag('');
    setCopied(false);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setAppId('all');
    setStore('all');
    setRating('all');
    setSentiment('all');
    setCategory('all');
    setStatusFilter('all');
    setVersion('all');
    setDateRange('all');
    setSortBy('date-desc');
    setSearchParams({});
  };

  const handleToggleSelectAll = () => {
    const pageIds = paginatedReviews.map((r) => r.id);
    const allSelected = pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleBulkStatus = (nextStatus) => {
    if (!selectedIds.length) return;
    bulkUpdate(selectedIds, { status: nextStatus });
    showToast(`Updated ${selectedIds.length} reviews to "${nextStatus.replace('_', ' ')}"`);
    setSelectedIds([]);
  };

  const handleBulkExport = () => {
    const rows = allReviews.filter((r) => selectedIds.includes(r.id));
    if (exportReviewsToCsv(rows, 'reviewradar-selected-reviews.csv')) {
      showToast(`Exported ${rows.length} selected reviews to CSV`);
    }
  };

  const handleUpdateSingle = (patch) => {
    if (!selectedReview) return;
    updateReview(selectedReview.id, patch);
    setSelectedReview((prev) => ({ ...prev, ...patch }));
  };

  const handleGenerateDraft = () => {
    if (!selectedReview) return;
    const draft = generateReplyDraft(selectedReview, selectedReview.appName);
    setReplyDraft(draft);
    handleUpdateSingle({ replyDraft: draft });
    showToast('Smart reply draft generated');
  };

  const handleSaveNotesAndReply = () => {
    handleUpdateSingle({ replyDraft, teamNote });
    showToast('Notes and reply saved to review');
  };

  const handleAddTag = (e) => {
    e.preventDefault();
    const cleaned = newTag.trim().toLowerCase();
    if (!cleaned || !selectedReview) return;
    const existing = Array.isArray(selectedReview.tags) ? selectedReview.tags : [];
    if (!existing.includes(cleaned)) {
      handleUpdateSingle({ tags: [...existing, cleaned] });
    }
    setNewTag('');
  };

  const handleCopyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      showToast('Copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Could not access clipboard', 'error');
    }
  };

  const handleAddManualReview = async (e) => {
    e.preventDefault();
    const app = apps.find((a) => a.id === manAppId) || apps[0];
    if (!app || !manTitle.trim() || !manContent.trim()) {
      showToast('Please register an application in App Portfolio first.', 'warning');
      return;
    }

    const { category: autoCat, sentiment: autoSent } = classifyReviewText(
      `${manTitle} ${manContent}`,
      manRating
    );

    const newRev = {
      id: `rev-man-${Date.now()}`,
      appId: app.id,
      appName: app.name,
      store: app.store,
      author: manAuthor.trim() || 'Beta Tester',
      rating: Number(manRating),
      sentiment: autoSent,
      category: autoCat,
      version: app.currentVersion || 'v1.0.0',
      date: new Date().toISOString().split('T')[0],
      title: manTitle.trim(),
      content: manContent.trim(),
      status: 'new',
      tags: ['manual-entry']
    };

    try {
      const res = await addReviews([newRev]);
      if (res.insertedCount === 0) {
        showToast('Duplicate review rejected — an identical review already exists in MongoDB.', 'warning');
        return;
      }
      setAddModalOpen(false);
      setManAuthor('');
      setManTitle('');
      setManContent('');
      showToast(`Logged & classified review under "${autoCat}"`);
    } catch (err) {
      showToast(err.message || 'Could not save review', 'error');
    }
  };

  const statusLabels = {
    new: 'New',
    triaged: 'Triaged',
    in_progress: 'In Progress',
    resolved: 'Resolved'
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Matrix */}
      <div className="saas-card p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Badge variant="brand" size="xs" className="mb-1.5">Triage Inbox</Badge>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Review Explorer &amp; Support Triage
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Search, filter, update workflow status, and generate customer support replies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 tabular-nums">
              {filtered.length} / {allReviews.length} reviews
            </span>
            <Button variant="secondary" size="sm" icon={RotateCcw} onClick={handleClearFilters}>
              Reset
            </Button>
            <Button variant="primary" size="sm" icon={Plus} onClick={() => setAddModalOpen(true)}>
              Log Review
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search text, author, tags..."
                className="saas-input pl-9 text-xs"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            </div>

            <select value={appId} onChange={(e) => setAppId(e.target.value)} className="saas-select">
              <option value="all">All Applications</option>
              {apps.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>

            <select value={store} onChange={(e) => setStore(e.target.value)} className="saas-select">
              <option value="all">All Stores</option>
              <option value="Google Play">Google Play</option>
              <option value="Apple App Store">Apple App Store</option>
            </select>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="saas-select">
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="rating-desc">Highest Rating</option>
              <option value="rating-asc">Lowest Rating</option>
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <select value={sentiment} onChange={(e) => setSentiment(e.target.value)} className="saas-select">
              <option value="all">Any Sentiment</option>
              <option value="positive">Positive</option>
              <option value="neutral">Neutral</option>
              <option value="negative">Negative</option>
            </select>

            <select value={rating} onChange={(e) => setRating(e.target.value)} className="saas-select">
              <option value="all">Any Rating</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>

            <select value={category} onChange={(e) => setCategory(e.target.value)} className="saas-select">
              <option value="all">All Topics</option>
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="saas-select">
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="triaged">Triaged</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>

            <select value={version} onChange={(e) => setVersion(e.target.value)} className="saas-select">
              <option value="all">All Versions</option>
              {availableVersions.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>

            <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="saas-select">
              <option value="all">All Time</option>
              <option value="10d">Last 10 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/80 dark:bg-indigo-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-indigo-900 dark:text-indigo-200">
            {selectedIds.length} {selectedIds.length === 1 ? 'review' : 'reviews'} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="xs" onClick={() => handleBulkStatus('triaged')}>
              Mark Triaged
            </Button>
            <Button variant="secondary" size="xs" onClick={() => handleBulkStatus('in_progress')}>
              Mark In Progress
            </Button>
            <Button variant="success" size="xs" onClick={() => handleBulkStatus('resolved')}>
              Mark Resolved
            </Button>
            <Button variant="primary" size="xs" icon={Download} onClick={handleBulkExport}>
              Export Selected
            </Button>
            <Button variant="ghost" size="xs" onClick={() => setSelectedIds([])}>
              Clear
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={FileSearch}
          title="No reviews match your filters"
          description="Try clearing some filter facets or broadening the search query."
          actionLabel="Reset All Filters"
          onAction={handleClearFilters}
        />
      ) : (
        <div className="saas-card overflow-hidden">
          <div tabindex="0" role="region" aria-label="Reviews explorer table" className="saas-table-wrap">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
                  <th className="p-3.5 w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all reviews on page"
                      checked={
                        paginatedReviews.length > 0 &&
                        paginatedReviews.every((r) => selectedIds.includes(r.id))
                      }
                      onChange={handleToggleSelectAll}
                      className="rounded border-slate-300 cursor-pointer"
                    />
                  </th>
                  <th className="p-3.5 font-semibold">Review &amp; Feedback</th>
                  <th className="p-3.5 font-semibold">App</th>
                  <th className="p-3.5 font-semibold">Rating</th>
                  <th className="p-3.5 font-semibold">Sentiment</th>
                  <th className="p-3.5 font-semibold">Status</th>
                  <th className="p-3.5 font-semibold">Date</th>
                  <th className="p-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paginatedReviews.map((rev) => {
                  const st = rev.status || 'new';
                  return (
                    <tr
                      key={rev.id}
                      onClick={() => openInspect(rev)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="p-3.5" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Select review ${rev.title}`}
                          checked={selectedIds.includes(rev.id)}
                          onChange={() => handleToggleRow(rev.id)}
                          className="rounded border-slate-300 cursor-pointer"
                        />
                      </td>

                      <td className="p-3.5 max-w-xs sm:max-w-md">
                        <div className="font-semibold text-slate-900 dark:text-white line-clamp-1">
                          {rev.title}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                          {rev.content}
                        </p>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                          <span>{rev.author || 'Anonymous'}</span>
                          <span>·</span>
                          <span className="font-mono">{rev.version}</span>
                          {Array.isArray(rev.tags) && rev.tags.length > 0 && (
                            <span className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono text-[10px]">
                              #{rev.tags[0]}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-3.5">
                        <div className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[120px]">
                          {rev.appName.split('-')[0].trim()}
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {rev.store === 'Google Play' ? 'Play Store' : 'App Store'}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <StarRating rating={rev.rating} size="xs" showScore={true} />
                      </td>

                      <td className="p-3.5">
                        <Badge variant={rev.sentiment} size="xs" dot>{rev.sentiment}</Badge>
                      </td>

                      <td className="p-3.5">
                        <Badge variant={st} size="xs">{statusLabels[st] || st}</Badge>
                      </td>

                      <td className="p-3.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {formatDate(rev.date)}
                      </td>

                      <td className="p-3.5 text-right whitespace-nowrap">
                        <Button
                          variant="secondary"
                          size="xs"
                          icon={Eye}
                          onClick={(e) => {
                            e.stopPropagation();
                            openInspect(rev);
                          }}
                        >
                          Triage
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                aria-label="Rows per page"
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="saas-select py-1 px-2"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
              <span className="ml-2 tabular-nums">
                {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} of {filtered.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="xs"
                icon={ChevronLeft}
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </Button>
              <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 tabular-nums">
                {currentPage} / {totalPages}
              </span>
              <Button
                variant="secondary"
                size="xs"
                icon={ChevronRight}
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Triage & Reply Modal */}
      {selectedReview && (
        <Dialog
          isOpen={!!selectedReview}
          onClose={() => setSelectedReview(null)}
          title={selectedReview.title}
          subtitle={`${selectedReview.id} · ${selectedReview.appName}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60">
              <div className="flex items-center gap-3">
                <StarRating rating={selectedReview.rating} showScore={true} size="md" />
                <Badge variant={selectedReview.sentiment} dot>{selectedReview.sentiment}</Badge>
                <Badge variant="brand">{selectedReview.category}</Badge>
              </div>
              <Badge variant={selectedReview.store === 'Google Play' ? 'play' : 'apple'}>
                {selectedReview.store}
              </Badge>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              "{selectedReview.content}"
            </div>

            {/* Workflow Status */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Triage Status</span>
              <div className="flex flex-wrap gap-1.5">
                {['new', 'triaged', 'in_progress', 'resolved'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      handleUpdateSingle({ status: st });
                      showToast(`Status updated to ${statusLabels[st]}`);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      (selectedReview.status || 'new') === st
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {statusLabels[st]}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">Tags</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {(selectedReview.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono text-slate-600 dark:text-slate-300"
                  >
                    <Tag className="w-3 h-3 text-slate-400" />
                    {tag}
                  </span>
                ))}
                <form onSubmit={handleAddTag} className="inline-flex items-center gap-1">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="+ Add tag"
                    className="px-2.5 py-0.5 text-xs rounded-full border border-dashed border-slate-300 dark:border-slate-700 bg-transparent focus:outline-none focus:border-indigo-500 w-28"
                  />
                </form>
              </div>
            </div>

            {/* Smart Support Reply Drafter */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <MessageSquarePlus className="w-3.5 h-3.5 text-indigo-500" />
                  Support Reply Draft
                </span>
                <Button variant="secondary" size="xs" icon={Sparkles} onClick={handleGenerateDraft}>
                  Generate Draft
                </Button>
              </div>
              <textarea
                rows={4}
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                placeholder="Click 'Generate Draft' for an instant tailored response or write your own..."
                className="saas-input text-xs leading-relaxed"
              />
            </div>

            {/* Internal Team Notes */}
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1">
                Internal Engineering / QA Note
              </label>
              <input
                type="text"
                value={teamNote}
                onChange={(e) => setTeamNote(e.target.value)}
                placeholder="e.g. Linked to Jira MOBILE-412, targeting v4.2.1 hotfix"
                className="saas-input text-xs"
              />
            </div>

            <div className="flex flex-wrap justify-between items-center gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant={copied ? 'success' : 'secondary'}
                size="sm"
                icon={copied ? Check : Copy}
                onClick={() => handleCopyText(replyDraft || selectedReview.content)}
              >
                {copied ? 'Copied!' : replyDraft ? 'Copy Reply Draft' : 'Copy Review Text'}
              </Button>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={handleSaveNotesAndReply}>
                  Save Notes
                </Button>
                <Button variant="primary" size="sm" onClick={() => setSelectedReview(null)}>
                  Done
                </Button>
              </div>
            </div>
          </div>
        </Dialog>
      )}

      {/* Manual Review Entry Dialog */}
      <Dialog
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Log User Feedback"
        subtitle="Auto-classified by sentiment and topic on device"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleAddManualReview} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Application
              </label>
              <select value={manAppId} onChange={(e) => setManAppId(e.target.value)} className="saas-input">
                {apps.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Star Rating
              </label>
              <select value={manRating} onChange={(e) => setManRating(Number(e.target.value))} className="saas-input">
                <option value={5}>5 Stars</option>
                <option value={4}>4 Stars</option>
                <option value={3}>3 Stars</option>
                <option value={2}>2 Stars</option>
                <option value={1}>1 Star</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Author / User Name
            </label>
            <input
              type="text"
              value={manAuthor}
              onChange={(e) => setManAuthor(e.target.value)}
              placeholder="e.g. Jordan Lee"
              className="saas-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Review Headline *
            </label>
            <input
              type="text"
              value={manTitle}
              onChange={(e) => setManTitle(e.target.value)}
              placeholder="e.g. Crash when syncing Apple Watch"
              className="saas-input"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Feedback Details *
            </label>
            <textarea
              rows={4}
              value={manContent}
              onChange={(e) => setManContent(e.target.value)}
              placeholder="Describe the user experience or bug report..."
              className="saas-input"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setAddModalOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" type="submit">Log &amp; Classify</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
