import { COMPLAINT_CATEGORIES, KEYWORD_DICTIONARY } from '../data/complaints';

export function calculateMetrics(reviews = []) {
  const total = reviews.length;
  if (total === 0) {
    return {
      totalReviews: 0,
      averageRating: '0.0',
      positiveCount: 0,
      positivePercent: 0,
      neutralCount: 0,
      neutralPercent: 0,
      negativeCount: 0,
      negativePercent: 0,
      detectedIssues: 0,
      resolvedCount: 0,
      resolutionRate: 0,
      ratingCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    };
  }

  let ratingSum = 0;
  let pos = 0;
  let neu = 0;
  let neg = 0;
  let resolved = 0;
  const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  reviews.forEach((r) => {
    const star = Math.max(1, Math.min(5, Math.round(r.rating || 5)));
    ratingCounts[star] = (ratingCounts[star] || 0) + 1;
    ratingSum += star;

    if (r.sentiment === 'positive') pos++;
    else if (r.sentiment === 'neutral') neu++;
    else if (r.sentiment === 'negative') neg++;

    if (r.status === 'resolved') resolved++;
  });

  const avg = (ratingSum / total).toFixed(1);
  const issues = reviews.filter(
    (r) => r.sentiment === 'negative' || r.category === 'crashes' || r.category === 'billing'
  ).length;

  return {
    totalReviews: total,
    averageRating: avg,
    positiveCount: pos,
    positivePercent: Math.round((pos / total) * 100),
    neutralCount: neu,
    neutralPercent: Math.round((neu / total) * 100),
    negativeCount: neg,
    negativePercent: Math.round((neg / total) * 100),
    detectedIssues: issues,
    resolvedCount: resolved,
    resolutionRate: issues > 0 ? Math.round((resolved / issues) * 100) : 100,
    ratingCounts
  };
}

export function getSentimentChartData(metrics) {
  return [
    { name: 'Positive', count: metrics.positiveCount, percentage: metrics.positivePercent, color: '#10B981' },
    { name: 'Neutral', count: metrics.neutralCount, percentage: metrics.neutralPercent, color: '#F59E0B' },
    { name: 'Negative', count: metrics.negativeCount, percentage: metrics.negativePercent, color: '#F43F5E' }
  ];
}

export function getRatingDistributionChartData(ratingCounts) {
  return [
    { star: '5★', count: ratingCounts[5] || 0, fill: '#10B981' },
    { star: '4★', count: ratingCounts[4] || 0, fill: '#38BDF8' },
    { star: '3★', count: ratingCounts[3] || 0, fill: '#F59E0B' },
    { star: '2★', count: ratingCounts[2] || 0, fill: '#FB923C' },
    { star: '1★', count: ratingCounts[1] || 0, fill: '#F43F5E' }
  ];
}

export function getActivityTimelineData(reviews = []) {
  if (!reviews.length) return [];

  const map = {};
  reviews.forEach((r) => {
    const d = r.date || new Date().toISOString().split('T')[0];
    if (!map[d]) {
      map[d] = { date: d, total: 0, positive: 0, neutral: 0, negative: 0 };
    }
    map[d].total += 1;
    if (r.sentiment === 'positive') map[d].positive += 1;
    else if (r.sentiment === 'neutral') map[d].neutral += 1;
    else if (r.sentiment === 'negative') map[d].negative += 1;
  });

  return Object.values(map).sort((a, b) => new Date(a.date) - new Date(b.date));
}

export function getComplaintCategoriesData(reviews = []) {
  const catMap = {};
  COMPLAINT_CATEGORIES.forEach((c) => {
    catMap[c.id] = {
      id: c.id,
      name: c.name,
      description: c.description,
      severity: c.severity,
      count: 0,
      negativeCount: 0
    };
  });

  reviews.forEach((r) => {
    const cat = r.category || 'ui';
    if (catMap[cat]) {
      catMap[cat].count += 1;
      if (r.sentiment === 'negative') {
        catMap[cat].negativeCount += 1;
      }
    }
  });

  return Object.values(catMap).sort((a, b) => b.count - a.count);
}

export function getDynamicClusters(reviews = []) {
  if (!reviews.length) return [];

  const catMeta = Object.fromEntries(COMPLAINT_CATEGORIES.map((c) => [c.id, c]));
  const groups = {};

  reviews
    .filter((r) => r.sentiment === 'negative' || (r.category && r.category !== 'ui' && r.category !== 'feature_request'))
    .forEach((r) => {
      const cat = r.category || 'ui';
      if (!groups[cat]) {
        const meta = catMeta[cat] || { name: cat, severity: 'medium' };
        groups[cat] = {
          id: `cluster-${cat}`,
          category: cat,
          title: `${meta.name} reports`,
          frequency: 0,
          severity: meta.severity,
          trend: `${r.version || 'Latest build'}`,
          affectedAppId: r.appId,
          sampleExcerpt: r.content || r.title
        };
      }
      groups[cat].frequency += 1;
    });

  return Object.values(groups)
    .sort((a, b) => b.frequency - a.frequency)
    .map((g) => ({
      ...g,
      trend: `${g.frequency} active reports`
    }));
}

export function extractKeywordFrequencies(reviews = []) {
  const counts = KEYWORD_DICTIONARY.map((item) => {
    const escaped = item.keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    let matched = 0;
    reviews.forEach((r) => {
      if (regex.test(r.content || '') || regex.test(r.title || '')) {
        matched++;
      }
    });
    return {
      keyword: item.keyword,
      count: matched,
      sentiment: item.sentiment,
      category: item.category
    };
  });

  return counts.filter((k) => k.count > 0).sort((a, b) => b.count - a.count);
}

export function getVersionHealthData(reviews = []) {
  const map = {};
  reviews.forEach((r) => {
    const ver = r.version || 'v1.0.0';
    if (!map[ver]) {
      map[ver] = { version: ver, count: 0, ratingSum: 0, negativeCount: 0, crashCount: 0 };
    }
    map[ver].count += 1;
    map[ver].ratingSum += Number(r.rating || 5);
    if (r.sentiment === 'negative') map[ver].negativeCount += 1;
    if (r.category === 'crashes') map[ver].crashCount += 1;
  });

  return Object.values(map)
    .map((v) => ({
      version: v.version,
      count: v.count,
      avgRating: Number((v.ratingSum / v.count).toFixed(2)),
      negativePercent: Math.round((v.negativeCount / v.count) * 100),
      crashCount: v.crashCount
    }))
    .sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }));
}

export function evaluateAlertRules(rules = [], reviews = [], apps = []) {
  const appMap = Object.fromEntries(apps.map((a) => [a.id, a]));

  return rules.map((rule) => {
    const scoped = rule.appId === 'all' ? reviews : reviews.filter((r) => r.appId === rule.appId);
    const total = scoped.length;
    const metrics = calculateMetrics(scoped);

    let currentValue = 0;
    let triggered = false;
    let summary = '';

    if (rule.metric === 'negative_pct') {
      currentValue = metrics.negativePercent;
      triggered = total > 0 && currentValue >= Number(rule.threshold);
      summary = `${currentValue}% negative sentiment (threshold ≥ ${rule.threshold}%)`;
    } else if (rule.metric === 'avg_rating_below') {
      currentValue = parseFloat(metrics.averageRating);
      triggered = total > 0 && currentValue <= Number(rule.threshold);
      summary = `Avg rating ${currentValue}★ (threshold ≤ ${rule.threshold}★)`;
    } else if (rule.metric === 'crash_count') {
      currentValue = scoped.filter((r) => r.category === 'crashes').length;
      triggered = currentValue >= Number(rule.threshold);
      summary = `${currentValue} crash reports detected (threshold ≥ ${rule.threshold})`;
    } else if (rule.metric === 'billing_count') {
      currentValue = scoped.filter((r) => r.category === 'billing').length;
      triggered = currentValue >= Number(rule.threshold);
      summary = `${currentValue} billing complaints detected (threshold ≥ ${rule.threshold})`;
    } else if (rule.metric === 'critical_surge') {
      const negCount = scoped.filter((r) => r.sentiment === 'negative' || Number(r.rating) <= 2).length;
      const oneStarCount = scoped.filter((r) => Number(r.rating) === 1).length;
      currentValue = negCount;
      triggered = total > 0 && (oneStarCount >= 3 || metrics.negativePercent >= Number(rule.threshold || 35) || parseFloat(metrics.averageRating) <= 3.0);
      summary = `${oneStarCount} 1-star & ${metrics.negativePercent}% negative reviews (avg ${metrics.averageRating}★)`;
    } else if (rule.metric === 'function_hotspot') {
      const area = rule.focusArea || 'crashes';
      currentValue = scoped.filter(
        (r) => r.category === area && (r.sentiment === 'negative' || Number(r.rating) <= 2 || area === 'crashes')
      ).length;
      triggered = currentValue >= Number(rule.threshold || 2);
      summary = `${currentValue} urgent reports affecting "${area.replace('_', ' ')}" module`;
    }

    return {
      ...rule,
      appName: rule.appId === 'all' ? 'All Applications' : appMap[rule.appId]?.name || 'Tracked App',
      scopedCount: total,
      currentValue,
      triggered: rule.enabled ? triggered : false,
      summary
    };
  });
}
