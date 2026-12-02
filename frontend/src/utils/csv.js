/**
 * Escapes a cell value for CSV RFC 4180 standard
 */
function escapeCsvValue(val) {
  if (val === null || val === undefined) return '""';
  const str = String(val);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
}

function triggerDownload(content, mimeType, filename) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 100);
}

export function exportReviewsToCsv(reviews = [], filename = 'reviewradar-reviews.csv') {
  if (!reviews.length) return false;

  const headers = [
    'Review ID', 'Application', 'Store', 'Rating', 'Sentiment',
    'Category', 'Status', 'Version', 'Date', 'Author', 'Title', 'Review Content'
  ];
  const rows = reviews.map((r) => [
    escapeCsvValue(r.id),
    escapeCsvValue(r.appName),
    escapeCsvValue(r.store),
    escapeCsvValue(r.rating),
    escapeCsvValue(r.sentiment),
    escapeCsvValue(r.category),
    escapeCsvValue(r.status || 'new'),
    escapeCsvValue(r.version),
    escapeCsvValue(r.date),
    escapeCsvValue(r.author),
    escapeCsvValue(r.title),
    escapeCsvValue(r.content)
  ]);

  const csvString = [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');
  triggerDownload(csvString, 'text/csv;charset=utf-8;', filename);
  return true;
}

export function exportSummaryToCsv(metrics, appName = 'All Applications', filename = 'reviewradar-summary.csv') {
  const headers = ['Metric', 'Value'];
  const rows = [
    [escapeCsvValue('Application Scope'), escapeCsvValue(appName)],
    [escapeCsvValue('Total Reviews Analyzed'), escapeCsvValue(metrics.totalReviews)],
    [escapeCsvValue('Average Rating'), escapeCsvValue(metrics.averageRating)],
    [escapeCsvValue('Positive Reviews Count'), escapeCsvValue(metrics.positiveCount)],
    [escapeCsvValue('Positive Sentiment %'), escapeCsvValue(`${metrics.positivePercent}%`)],
    [escapeCsvValue('Neutral Reviews Count'), escapeCsvValue(metrics.neutralCount)],
    [escapeCsvValue('Neutral Sentiment %'), escapeCsvValue(`${metrics.neutralPercent}%`)],
    [escapeCsvValue('Negative Reviews Count'), escapeCsvValue(metrics.negativeCount)],
    [escapeCsvValue('Negative Sentiment %'), escapeCsvValue(`${metrics.negativePercent}%`)],
    [escapeCsvValue('Critical Issues Detected'), escapeCsvValue(metrics.detectedIssues)],
    [escapeCsvValue('Resolved Issues Count'), escapeCsvValue(metrics.resolvedCount || 0)],
    [escapeCsvValue('5 Star Reviews'), escapeCsvValue(metrics.ratingCounts[5] || 0)],
    [escapeCsvValue('4 Star Reviews'), escapeCsvValue(metrics.ratingCounts[4] || 0)],
    [escapeCsvValue('3 Star Reviews'), escapeCsvValue(metrics.ratingCounts[3] || 0)],
    [escapeCsvValue('2 Star Reviews'), escapeCsvValue(metrics.ratingCounts[2] || 0)],
    [escapeCsvValue('1 Star Reviews'), escapeCsvValue(metrics.ratingCounts[1] || 0)],
    [escapeCsvValue('Export Timestamp'), escapeCsvValue(new Date().toISOString())],
    [escapeCsvValue('Mode'), escapeCsvValue('ReviewRadar Product Intelligence SaaS')]
  ];

  const csvString = [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');
  triggerDownload(csvString, 'text/csv;charset=utf-8;', filename);
  return true;
}

export function exportReviewsToJson(reviews = [], filename = 'reviewradar-reviews.json') {
  if (!reviews.length) return false;
  triggerDownload(JSON.stringify(reviews, null, 2), 'application/json;charset=utf-8;', filename);
  return true;
}

export function buildMarkdownBrief({ metrics, appName, dateRange, clusters = [], complaintData = [] }) {
  const topComplaints = complaintData.slice(0, 4).map(
    (c) => `- **${c.name}** (${c.count} reviews, ${c.severity})`
  ).join('\n');

  const topClusters = clusters.slice(0, 5).map(
    (cl) => `- [${cl.severity.toUpperCase()}] **${cl.title}** — ${cl.frequency} occurrences (${cl.trend})`
  ).join('\n');

  return `# ReviewRadar Executive Product Brief
**Scope:** ${appName}  
**Time Window:** ${dateRange}  
**Generated:** ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}

## Key Metrics
- **Total Reviews:** ${metrics.totalReviews}
- **Average Rating:** ${metrics.averageRating} / 5.0
- **Sentiment Split:** ${metrics.positivePercent}% Positive · ${metrics.neutralPercent}% Neutral · ${metrics.negativePercent}% Negative
- **Flagged Issues:** ${metrics.detectedIssues} (${metrics.resolvedCount || 0} resolved)

## Top Friction Categories
${topComplaints || '- No friction categories recorded.'}

## Priority Issue Clusters
${topClusters || '- No active issue clusters.'}
`;
}
