import AlertRule from '../models/AlertRule.js';
import AppModel from '../models/AppModel.js';
import Review from '../models/Review.js';

const FUNCTION_PROFILES = {
  crashes: {
    label: 'App Stability, Crashes & Freezes',
    quickFix: 'Prioritize crash stack traces, freeze recovery, and failing screen/export flows.',
    criticalMin: 3
  },
  auth: {
    label: 'Login, Auth & Account Access',
    quickFix: 'Inspect sign-in, OTP/2FA, password reset, and biometric session failures immediately.',
    criticalMin: 3
  },
  billing: {
    label: 'Payments, Subscriptions & Billing',
    quickFix: 'Verify checkout webhooks, purchase restoration, and subscription cancellation handling.',
    criticalMin: 3
  },
  performance: {
    label: 'Speed, Lag & Battery Consumption',
    quickFix: 'Profile slow startup, UI frame drops, high CPU loops, and background battery drain.',
    criticalMin: 4
  },
  sync: {
    label: 'Cloud Sync, Offline & Connectivity',
    quickFix: 'Harden background sync retries, offline cache state, and device pairing stability.',
    criticalMin: 4
  },
  ui: {
    label: 'Core UI Navigation & Usability',
    quickFix: 'Fix broken/confusing user journeys reported repeatedly in negative reviews.',
    criticalMin: 5
  },
  ads: {
    label: 'Ad Frequency & Interstitial UX',
    quickFix: 'Reduce blocking ad placements interrupting core app actions.',
    criticalMin: 6
  }
};

async function upsertAutoAlert(candidate) {
  const existing = await AlertRule.findOne({ dedupKey: candidate.dedupKey });
  if (existing) {
    existing.name = candidate.name;
    existing.severity = candidate.severity;
    existing.threshold = candidate.threshold;
    existing.fixAction = candidate.fixAction;
    existing.evidenceCount = candidate.evidenceCount;
    existing.sampleIssue = candidate.sampleIssue;
    existing.focusArea = candidate.focusArea;
    await existing.save();
    return { alert: existing.toObject(), isNew: false };
  }

  try {
    const created = await AlertRule.create({
      id: `auto-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      ...candidate,
      source: 'auto',
      enabled: true,
      acknowledged: false,
      channel: 'Auto-Triage Watchlist'
    });
    return { alert: created.toObject(), isNew: true };
  } catch (err) {
    if (err?.code === 11000) {
      const dupe = await AlertRule.findOne({ dedupKey: candidate.dedupKey }).lean();
      return dupe ? { alert: dupe, isNew: false } : null;
    }
    throw err;
  }
}

/**
 * Analyze collected reviews for an app and automatically create or refresh
 * non-duplicate alerts for critical health drops or urgent functional hotspots.
 */
export async function generateAlertsForApps(appIds = []) {
  const uniqueAppIds = [...new Set(appIds.filter(Boolean))];
  if (uniqueAppIds.length === 0) return { alerts: [], createdCount: 0 };

  const results = [];
  let createdCount = 0;

  for (const appId of uniqueAppIds) {
    const [app, reviews] = await Promise.all([
      AppModel.findOne({ id: appId }).lean(),
      Review.find({ appId }).lean()
    ]);

    if (!reviews.length) continue;

    const appName = app?.name || reviews[0]?.appName || 'Tracked App';
    const total = reviews.length;
    const negReviews = reviews.filter((r) => r.sentiment === 'negative' || Number(r.rating) <= 2);
    const oneStar = reviews.filter((r) => Number(r.rating) === 1);
    const avgRating = reviews.reduce((sum, r) => sum + Number(r.rating || 3), 0) / total;
    const negPct = Math.round((negReviews.length / total) * 100);

    // 1. Critical-level alert when negative spike / severe 1-star reports are detected
    if (oneStar.length >= 3 || (total >= 5 && (negPct >= 35 || avgRating <= 3.0))) {
      const sample = oneStar[0] || negReviews[0];
      const outcome = await upsertAutoAlert({
        dedupKey: `auto::critical::${appId}`,
        name: `Critical Health Spike: ${appName}`,
        appId,
        metric: 'critical_surge',
        threshold: 35,
        severity: 'critical',
        focusArea: 'critical_rating',
        evidenceCount: negReviews.length,
        fixAction: `${oneStar.length} 1-star reviews & ${negPct}% negative sentiment (${avgRating.toFixed(1)}★ avg). Immediate release triage recommended.`,
        sampleIssue: sample ? `"${sample.title}"` : ''
      });
      if (outcome) {
        results.push(outcome.alert);
        if (outcome.isNew) createdCount += 1;
      }
    }

    // 2. Functional hotspot alerts identifying which specific app module needs fixing fast
    const byFunction = {};
    for (const r of reviews) {
      const cat = r.category || 'ui';
      if (!FUNCTION_PROFILES[cat]) continue;
      const isUrgentReport = r.sentiment === 'negative' || Number(r.rating) <= 2 || cat === 'crashes';
      if (!isUrgentReport) continue;
      if (!byFunction[cat]) byFunction[cat] = [];
      byFunction[cat].push(r);
    }

    const hotspots = Object.entries(byFunction)
      .filter(([, list]) => list.length >= 2)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 3);

    for (const [cat, bucket] of hotspots) {
      const profile = FUNCTION_PROFILES[cat];
      const isCritical =
        bucket.length >= profile.criticalMin ||
        (['crashes', 'auth', 'billing'].includes(cat) && bucket.filter((r) => Number(r.rating) === 1).length >= 2);
      const severity = isCritical ? 'critical' : bucket.length >= 2 ? 'high' : 'medium';
      const sample = bucket.sort((a, b) => Number(a.rating) - Number(b.rating))[0];

      const outcome = await upsertAutoAlert({
        dedupKey: `auto::func::${appId}::${cat}`,
        name: `Quick Fix Needed (${appName}): ${profile.label}`,
        appId,
        metric: 'function_hotspot',
        threshold: 2,
        severity,
        focusArea: cat,
        evidenceCount: bucket.length,
        fixAction: `${bucket.length} user complaints in ${profile.label}. ${profile.quickFix}`,
        sampleIssue: sample ? `"${sample.title}"` : ''
      });
      if (outcome) {
        results.push(outcome.alert);
        if (outcome.isNew) createdCount += 1;
      }
    }
  }

  return { alerts: results, createdCount };
}
