import { INITIAL_APPS } from '../data/apps';
import { INITIAL_REVIEWS } from '../data/reviews';
import { TOP_FEATURE_REQUESTS } from '../data/complaints';

const STORAGE_KEYS = {
  APPS: 'reviewradar_apps_v1',
  REVIEWS: 'reviewradar_reviews_v1',
  COLLECTIONS: 'reviewradar_collections_v1',
  SETTINGS: 'reviewradar_settings_v1',
  THEME: 'reviewradar_theme_v1',
  FEATURE_REQUESTS: 'reviewradar_features_v1',
  ALERT_RULES: 'reviewradar_alerts_v1'
};

const DEFAULT_SETTINGS = {
  displayName: 'Alex Chen',
  email: 'alex.chen@productpulse.io',
  initials: 'AC',
  defaultDateRange: '90d',
  defaultAppId: 'all',
  pageSize: 10,
  theme: 'system'
};

const DEFAULT_ALERT_RULES = [
  {
    id: 'rule-1',
    name: 'CSV Export Crash Spike',
    appId: 'app-1',
    metric: 'crash_count',
    threshold: 5,
    severity: 'critical',
    enabled: true,
    acknowledged: false,
    channel: 'In-App & Slack Digest'
  },
  {
    id: 'rule-2',
    name: 'Negative Sentiment Surge',
    appId: 'all',
    metric: 'negative_pct',
    threshold: 30,
    severity: 'high',
    enabled: true,
    acknowledged: false,
    channel: 'Product Team Email'
  },
  {
    id: 'rule-3',
    name: 'CashFlow Billing Complaints',
    appId: 'app-2',
    metric: 'billing_count',
    threshold: 3,
    severity: 'critical',
    enabled: true,
    acknowledged: false,
    channel: 'Finance & Support Ops'
  },
  {
    id: 'rule-4',
    name: 'App Store Rating Drop Guard',
    appId: 'app-3',
    metric: 'avg_rating_below',
    threshold: 3.6,
    severity: 'medium',
    enabled: true,
    acknowledged: true,
    channel: 'Weekly Release Radar'
  }
];

export function getStoredApps() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.APPS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.APPS, JSON.stringify(INITIAL_APPS));
      return INITIAL_APPS;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed reading apps from storage', e);
    return INITIAL_APPS;
  }
}

export function saveApp(newApp) {
  const apps = getStoredApps();
  const updated = [newApp, ...apps];
  localStorage.setItem(STORAGE_KEYS.APPS, JSON.stringify(updated));
  return updated;
}

export function updateApp(updatedApp) {
  const apps = getStoredApps();
  const updated = apps.map((a) => (a.id === updatedApp.id ? { ...a, ...updatedApp } : a));
  localStorage.setItem(STORAGE_KEYS.APPS, JSON.stringify(updated));
  return updated;
}

export function deleteApp(appId) {
  const apps = getStoredApps().filter((a) => a.id !== appId);
  localStorage.setItem(STORAGE_KEYS.APPS, JSON.stringify(apps));
  return apps;
}

export function getStoredReviews() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REVIEWS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(INITIAL_REVIEWS));
      return INITIAL_REVIEWS;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed reading reviews from storage', e);
    return INITIAL_REVIEWS;
  }
}

export function appendReviews(newReviews) {
  const current = getStoredReviews();
  const updated = [...newReviews, ...current];
  localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(updated));
  return updated;
}

export function updateReviewRecord(reviewId, patch) {
  const current = getStoredReviews();
  const updated = current.map((r) => (r.id === reviewId ? { ...r, ...patch } : r));
  localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(updated));
  return updated;
}

export function bulkUpdateReviews(reviewIds = [], patch = {}) {
  const idSet = new Set(reviewIds);
  const current = getStoredReviews();
  const updated = current.map((r) => (idSet.has(r.id) ? { ...r, ...patch } : r));
  localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(updated));
  return updated;
}

export function getStoredCollections() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COLLECTIONS);
    if (!raw) {
      const initialCollections = [
        {
          id: 'job-9841',
          appName: 'FitPulse - Workout & Gym Tracker',
          store: 'Google Play',
          targetCount: 500,
          processedCount: 500,
          matchedCount: 48,
          skippedCount: 12,
          dateRange: 'Last 90 days',
          status: 'COMPLETED',
          createdAt: '2024-04-18 10:14'
        },
        {
          id: 'job-9782',
          appName: 'CashFlow - Smart Expense & Budget',
          store: 'Apple App Store',
          targetCount: 100,
          processedCount: 100,
          matchedCount: 35,
          skippedCount: 4,
          dateRange: 'Last 30 days',
          status: 'COMPLETED',
          createdAt: '2024-04-15 14:22'
        }
      ];
      localStorage.setItem(STORAGE_KEYS.COLLECTIONS, JSON.stringify(initialCollections));
      return initialCollections;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveCollectionJob(job) {
  const current = getStoredCollections();
  const updated = [job, ...current];
  localStorage.setItem(STORAGE_KEYS.COLLECTIONS, JSON.stringify(updated));
  return updated;
}

export function getStoredFeatureRequests() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FEATURE_REQUESTS);
    if (!raw) {
      const seeded = TOP_FEATURE_REQUESTS.map((f, idx) => ({
        ...f,
        status: idx === 0 ? 'in_progress' : idx < 3 ? 'planned' : 'under_review',
        userUpvoted: false
      }));
      localStorage.setItem(STORAGE_KEYS.FEATURE_REQUESTS, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw);
  } catch {
    return TOP_FEATURE_REQUESTS;
  }
}

export function saveFeatureRequests(items) {
  localStorage.setItem(STORAGE_KEYS.FEATURE_REQUESTS, JSON.stringify(items));
  return items;
}

export function getStoredAlertRules() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ALERT_RULES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ALERT_RULES, JSON.stringify(DEFAULT_ALERT_RULES));
      return DEFAULT_ALERT_RULES;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_ALERT_RULES;
  }
}

export function saveAlertRules(rules) {
  localStorage.setItem(STORAGE_KEYS.ALERT_RULES, JSON.stringify(rules));
  return rules;
}

export function getStoredSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  try {
    const current = getStoredSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Failed saving settings', e);
    return DEFAULT_SETTINGS;
  }
}

export function resetAllDemoData() {
  try {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(STORAGE_KEYS.APPS, JSON.stringify(INITIAL_APPS));
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(INITIAL_REVIEWS));
    return true;
  } catch (e) {
    console.error('Failed resetting demo data', e);
    return false;
  }
}
