export function formatDate(dateString) {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return dateString;
  }
}

export function getDateDaysAgo(days, anchorDate = new Date()) {
  const d = new Date(anchorDate);
  if (isNaN(d.getTime())) {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() - days);
    return fallback.toISOString().split('T')[0];
  }
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

export function getLatestReviewDate(reviews = []) {
  if (!reviews || reviews.length === 0) return new Date();
  let maxTime = 0;
  for (const r of reviews) {
    if (!r.date) continue;
    const t = new Date(r.date).getTime();
    if (!isNaN(t) && t > maxTime) maxTime = t;
  }
  return maxTime > 0 ? new Date(maxTime) : new Date();
}

export function isWithinDateRange(dateString, startDate, endDate) {
  if (!dateString) return false;
  const d = new Date(dateString).getTime();
  if (isNaN(d)) return false;
  if (startDate) {
    const s = new Date(startDate).getTime();
    if (d < s) return false;
  }
  if (endDate) {
    const e = new Date(endDate).getTime();
    if (d > e + 86400000) return false;
  }
  return true;
}

export const DATE_PRESETS = [
  { label: 'Last 10 Days', value: '10d', days: 10 },
  { label: 'Last 30 Days', value: '30d', days: 30 },
  { label: 'Last 90 Days', value: '90d', days: 90 },
  { label: 'All Time', value: 'all', days: 9999 }
];
