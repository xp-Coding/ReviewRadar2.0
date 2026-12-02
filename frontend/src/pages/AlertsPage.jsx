import React, { useState, useMemo } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  BellRing,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  ShieldCheck,
  Activity,
  ArrowRight
} from 'lucide-react';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Dialog from '../components/common/Dialog';
import MetricCard from '../components/dashboard/MetricCard';
import { useWorkspace } from '../hooks/useWorkspace';
import { evaluateAlertRules } from '../utils/analytics';

export default function AlertsPage() {
  const navigate = useNavigate();
  const { showToast } = useOutletContext() || { showToast: () => {} };
  const { apps, reviews, alerts: rules, addAlert, updateAlert, removeAlert } = useWorkspace();

  // Add Rule Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState('');
  const [appId, setAppId] = useState('all');
  const [metric, setMetric] = useState('crash_count');
  const [threshold, setThreshold] = useState(5);
  const [severity, setSeverity] = useState('high');
  const [channel, setChannel] = useState('In-App & Slack Digest');

  const evaluated = useMemo(() => evaluateAlertRules(rules, reviews, apps), [rules, reviews, apps]);
  const triggeredCount = evaluated.filter((r) => r.triggered).length;
  const unackCount = evaluated.filter((r) => r.triggered && !r.acknowledged).length;
  const healthyCount = evaluated.filter((r) => r.enabled && !r.triggered).length;

  const handleToggleEnabled = (id) => {
    const target = rules.find((r) => r.id === id);
    if (!target) return;
    updateAlert(id, { enabled: !target.enabled });
    showToast('Watchlist rule updated');
  };

  const handleAcknowledge = (id) => {
    const target = rules.find((r) => r.id === id);
    if (!target) return;
    updateAlert(id, { acknowledged: !target.acknowledged });
    showToast('Alert acknowledgement updated');
  };

  const handleDeleteRule = (id) => {
    removeAlert(id);
    showToast('Alert rule removed', 'info');
  };

  const handleCreateRule = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newRule = {
      id: `rule-${Date.now()}`,
      name: name.trim(),
      appId,
      metric,
      threshold: Number(threshold),
      severity,
      enabled: true,
      acknowledged: false,
      channel
    };

    addAlert(newRule);
    setDialogOpen(false);
    setName('');
    setThreshold(5);
    showToast(`Alert rule "${newRule.name}" created and evaluated!`);
  };

  const metricLabels = {
    crash_count: 'Crash reports ≥',
    billing_count: 'Billing complaints ≥',
    negative_pct: 'Negative sentiment % ≥',
    avg_rating_below: 'Average rating ≤',
    critical_surge: 'Critical surge ≥',
    function_hotspot: 'Broken function reports ≥'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="saas-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="brand" size="xs" className="mb-1.5">Real-Time Watchlist</Badge>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Alerts &amp; Threshold Rules
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Automated guards evaluated live against your review dataset to catch crashes, billing spikes, and rating drops.
          </p>
        </div>

        <Button variant="primary" icon={Plus} onClick={() => setDialogOpen(true)}>
          New Alert Rule
        </Button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Configured Rules"
          value={rules.length}
          subtitle={`${rules.filter((r) => r.enabled).length} currently active`}
          icon={Activity}
          accentColor="indigo"
        />
        <MetricCard
          title="Triggered Alerts"
          value={triggeredCount}
          subtitle="Breaching configured threshold"
          icon={AlertTriangle}
          trend={triggeredCount > 0 ? 'Action needed' : 'All clear'}
          trendPositive={triggeredCount === 0}
          accentColor="coral"
        />
        <MetricCard
          title="Unacknowledged"
          value={unackCount}
          subtitle="Pending team triage"
          icon={BellRing}
          accentColor="yellow"
        />
        <MetricCard
          title="Healthy Monitors"
          value={healthyCount}
          subtitle="Within normal parameters"
          icon={ShieldCheck}
          accentColor="mint"
        />
      </div>

      {/* Rules List */}
      <div className="saas-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-base text-slate-900 dark:text-white">
              Evaluated Watchlist Monitors
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Rules automatically re-evaluate whenever reviews are collected, imported, or updated
            </p>
          </div>
          <span className="font-mono text-xs text-slate-400">{evaluated.length} monitors</span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {evaluated.map((rule) => (
            <div
              key={rule.id}
              className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={!rule.enabled ? 'default' : rule.triggered ? 'critical' : 'positive'}
                    size="xs"
                    dot
                  >
                    {!rule.enabled ? 'Paused' : rule.triggered ? 'Triggered' : 'Healthy'}
                  </Badge>
                  <Badge variant={rule.severity} size="xs">{rule.severity}</Badge>
                  {rule.source === 'auto' && (
                    <Badge variant="brand" size="xs">Auto-Detected</Badge>
                  )}
                  {rule.triggered && rule.acknowledged && (
                    <Badge variant="resolved" size="xs">Acknowledged</Badge>
                  )}
                  <span className="text-xs text-slate-400 font-mono">
                    {metricLabels[rule.metric] || rule.metric} {rule.threshold}
                  </span>
                </div>

                <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                  {rule.name}
                </h4>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{rule.appName}</span> · {rule.summary} · Channel: {rule.channel}
                </p>

                {rule.fixAction && (
                  <p className="text-xs text-indigo-700 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/20 rounded-lg px-2.5 py-1.5">
                    <span className="font-semibold">Action Needed:</span> {rule.fixAction}
                    {rule.sampleIssue ? ` · Example: ${rule.sampleIssue}` : ''}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                {rule.triggered && (
                  <Button
                    variant={rule.acknowledged ? 'secondary' : 'success'}
                    size="xs"
                    icon={CheckCircle2}
                    onClick={() => handleAcknowledge(rule.id)}
                  >
                    {rule.acknowledged ? 'Unacknowledge' : 'Acknowledge'}
                  </Button>
                )}

                <Button
                  variant="secondary"
                  size="xs"
                  icon={ArrowRight}
                  onClick={() =>
                    navigate(
                      rule.appId === 'all'
                        ? '/reviews?sentiment=negative'
                        : `/reviews?appId=${rule.appId}`
                    )
                  }
                >
                  Inspect Reviews
                </Button>

                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => handleToggleEnabled(rule.id)}
                >
                  {rule.enabled ? 'Pause' : 'Enable'}
                </Button>

                <button
                  type="button"
                  onClick={() => handleDeleteRule(rule.id)}
                  aria-label={`Delete ${rule.name}`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Rule Dialog */}
      <Dialog
        isOpen={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Create Watchlist Alert Rule"
        subtitle="Evaluated live against local review metrics"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreateRule} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Rule Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Play Store 1-Star Surge Guard"
              className="saas-input"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Target Scope
              </label>
              <select value={appId} onChange={(e) => setAppId(e.target.value)} className="saas-input">
                <option value="all">All Applications</option>
                {apps.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Severity
              </label>
              <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="saas-input">
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Condition Metric
              </label>
              <select value={metric} onChange={(e) => setMetric(e.target.value)} className="saas-input">
                <option value="crash_count">Crash Reports Count (≥)</option>
                <option value="billing_count">Billing Complaints Count (≥)</option>
                <option value="negative_pct">Negative Sentiment % (≥)</option>
                <option value="avg_rating_below">Average Rating Drops (≤)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Threshold Value
              </label>
              <input
                type="number"
                step="0.1"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="saas-input font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Notification Channel
            </label>
            <select value={channel} onChange={(e) => setChannel(e.target.value)} className="saas-input">
              <option value="In-App & Slack Digest">In-App &amp; Slack Digest</option>
              <option value="Product Team Email">Product Team Email</option>
              <option value="PagerDuty On-Call">PagerDuty On-Call</option>
              <option value="Weekly Release Radar">Weekly Release Radar</option>
            </select>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Create Alert Rule
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
