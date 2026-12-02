import { isWithinDateRange, getDateDaysAgo, getLatestReviewDate } from './dates';

export function filterReviews(reviews = [], filters = {}) {
  const {
    search = '',
    appId = 'all',
    store = 'all',
    rating = 'all',
    sentiment = 'all',
    category = 'all',
    version = 'all',
    status = 'all',
    dateRange = 'all',
    customStartDate = '',
    customEndDate = '',
    sortBy = 'date-desc'
  } = filters;

  const searchLower = search.trim().toLowerCase();

  // Anchor relative presets ('10d', '30d', '90d') to the latest review date in the dataset
  // so time-window presets always produce meaningful slices regardless of system clock year.
  let startDate = customStartDate;
  let endDate = customEndDate;
  const anchorDate = getLatestReviewDate(reviews);

  if (dateRange === '10d') {
    startDate = getDateDaysAgo(10, anchorDate);
  } else if (dateRange === '30d') {
    startDate = getDateDaysAgo(30, anchorDate);
  } else if (dateRange === '90d') {
    startDate = getDateDaysAgo(90, anchorDate);
  }

  const filtered = reviews.filter((rev) => {
    if (searchLower) {
      const matchSearch =
        (rev.title && rev.title.toLowerCase().includes(searchLower)) ||
        (rev.content && rev.content.toLowerCase().includes(searchLower)) ||
        (rev.author && rev.author.toLowerCase().includes(searchLower)) ||
        (rev.appName && rev.appName.toLowerCase().includes(searchLower)) ||
        (rev.version && rev.version.toLowerCase().includes(searchLower)) ||
        (Array.isArray(rev.tags) && rev.tags.some((t) => t.toLowerCase().includes(searchLower)));
      if (!matchSearch) return false;
    }

    if (appId !== 'all' && rev.appId !== appId) return false;
    if (store !== 'all' && rev.store !== store) return false;
    if (rating !== 'all' && Number(rev.rating) !== Number(rating)) return false;
    if (sentiment !== 'all' && rev.sentiment !== sentiment) return false;
    if (category !== 'all' && rev.category !== category) return false;
    if (version !== 'all' && rev.version !== version) return false;

    const revStatus = rev.status || 'new';
    if (status !== 'all' && revStatus !== status) return false;

    if (startDate || endDate) {
      if (!isWithinDateRange(rev.date, startDate, endDate)) {
        return false;
      }
    }

    return true;
  });

  return filtered.sort((a, b) => {
    if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
    if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
    if (sortBy === 'rating-desc') return (b.rating || 0) - (a.rating || 0);
    if (sortBy === 'rating-asc') return (a.rating || 0) - (b.rating || 0);
    return 0;
  });
}
