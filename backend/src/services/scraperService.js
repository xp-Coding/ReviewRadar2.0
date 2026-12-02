import gplayModule from 'google-play-scraper';

const gplay = gplayModule.default || gplayModule;

export function parseStoreInfo(store, storeUrl = '') {
  const trimmed = String(storeUrl).trim();
  if (!trimmed) {
    throw new Error('Store listing URL is required.');
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(trimmed);
  } catch {
    throw new Error('Invalid store listing URL format.');
  }

  const host = parsedUrl.hostname.toLowerCase();
  const isPlay = store === 'Google Play' || host.includes('play.google.com');
  const isApple = store === 'Apple App Store' || host.includes('apps.apple.com') || host.includes('itunes.apple.com');

  if (isPlay) {
    const packageId = parsedUrl.searchParams.get('id');
    if (!packageId) {
      throw new Error('Google Play URL must include ?id=com.example.app');
    }
    const country = parsedUrl.searchParams.get('gl') || 'us';
    return { store: 'Google Play', externalId: packageId, country };
  }

  if (isApple) {
    const idMatch = parsedUrl.pathname.match(/id(\d+)/i);
    if (!idMatch) {
      throw new Error('Apple App Store URL must include numeric app ID (e.g. /id123456789).');
    }
    const pathParts = parsedUrl.pathname.split('/').filter(Boolean);
    const country = pathParts[0] && pathParts[0].length === 2 ? pathParts[0].toLowerCase() : 'us';
    return { store: 'Apple App Store', externalId: idMatch[1], country };
  }

  throw new Error('Unsupported store URL. Use a Google Play or Apple App Store listing URL.');
}

function normalizeVersionString(rawVersion) {
  const v = String(rawVersion || '').trim();
  if (!v || /^vary$/i.test(v) || /varies with device/i.test(v)) return '';
  return v.startsWith('v') ? v : `v${v}`;
}

export async function fetchAppMetadata(store, storeUrl) {
  const info = parseStoreInfo(store, storeUrl);

  if (info.store === 'Google Play') {
    const details = await gplay.app({
      appId: info.externalId,
      lang: 'en',
      country: info.country
    });

    let version = normalizeVersionString(details.version);
    if (!version) {
      try {
        const recent = await gplay.reviews({
          appId: info.externalId,
          lang: 'en',
          country: info.country,
          sort: gplay.sort.NEWEST,
          num: 5
        });
        const items = Array.isArray(recent?.data) ? recent.data : Array.isArray(recent) ? recent : [];
        const foundVer = items.find((item) => item?.version)?.version;
        version = normalizeVersionString(foundVer) || 'Latest';
      } catch {
        version = 'Latest';
      }
    }

    return {
      name: String(details.title || info.externalId).trim(),
      store: 'Google Play',
      storeUrl: String(storeUrl).trim(),
      category: String(details.genre || 'Productivity').trim(),
      currentVersion: version,
      developer: String(details.developer || 'Google Play Developer').trim(),
      description: String(details.summary || details.description || '').slice(0, 220).trim()
    };
  }

  // Apple App Store via official public iTunes Lookup API
  let item = null;
  for (const cc of [info.country, 'us']) {
    const lookupRes = await fetch(`https://itunes.apple.com/lookup?id=${info.externalId}&country=${cc}`);
    if (!lookupRes.ok) continue;
    const json = await lookupRes.json();
    if (Array.isArray(json?.results) && json.results.length > 0) {
      item = json.results[0];
      break;
    }
  }

  if (!item) {
    throw new Error('Could not find App Store metadata for that URL. Verify the Apple app ID.');
  }

  return {
    name: String(item.trackName || `App ${info.externalId}`).trim(),
    store: 'Apple App Store',
    storeUrl: String(storeUrl).trim(),
    category: String(item.primaryGenreName || 'Productivity').trim(),
    currentVersion: normalizeVersionString(item.version) || 'v1.0.0',
    developer: String(item.artistName || 'App Store Developer').trim(),
    description: String(item.description || '').slice(0, 220).trim()
  };
}

function makeShortTitle(title, content) {
  if (title && String(title).trim()) return String(title).trim();
  const clean = String(content || '').trim();
  if (!clean) return 'User Review';
  const firstSentence = clean.split(/[.!?\n]/)[0].trim();
  if (firstSentence.length > 4 && firstSentence.length <= 72) return firstSentence;
  return clean.length > 68 ? `${clean.slice(0, 65).trim()}...` : clean;
}

function matchesRatingFilter(rating, ratingFilter) {
  const r = Number(rating);
  if (ratingFilter === 'negative') return r <= 2;
  if (ratingFilter === 'neutral') return r === 3;
  if (ratingFilter === 'positive') return r >= 4;
  return true;
}

function toIsoDate(rawDate) {
  const d = new Date(rawDate);
  if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
  return d.toISOString().split('T')[0];
}

async function scrapeGooglePlay({ app, externalId, country, collectionMode, targetCount, lastNDays, ratingFilter }) {
  const maxCap = collectionMode === 'all_retrievable' ? 1500 : Math.max(1, Math.min(2000, Number(targetCount) || 100));
  const cutoffMs =
    collectionMode === 'last_n_days'
      ? Date.now() - Math.max(1, Number(lastNDays) || 30) * 86400000
      : 0;

  const collected = [];
  let nextToken;
  let totalScanned = 0;

  while (collected.length < maxCap) {
    const batchSize = Math.min(150, Math.max(50, maxCap - collected.length));
    const response = await gplay.reviews({
      appId: externalId,
      lang: 'en',
      country,
      sort: gplay.sort.NEWEST,
      num: batchSize,
      paginate: true,
      nextPaginationToken: nextToken
    });

    const items = Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : [];
    if (items.length === 0) break;

    let hitCutoff = false;
    for (const r of items) {
      totalScanned += 1;
      const reviewMs = new Date(r.date).getTime();
      if (cutoffMs > 0 && !isNaN(reviewMs) && reviewMs < cutoffMs) {
        hitCutoff = true;
        break;
      }

      if (!matchesRatingFilter(r.score, ratingFilter)) continue;

      const content = String(r.text || '').trim();
      if (!content) continue;

      collected.push({
        id: `gp-${r.id || `${Date.now()}-${totalScanned}`}`,
        appId: app.id,
        appName: app.name,
        store: 'Google Play',
        author: r.userName || 'Google Play User',
        rating: Math.max(1, Math.min(5, Number(r.score || 3))),
        version: r.version || app.currentVersion || 'Unknown',
        date: toIsoDate(r.date),
        title: makeShortTitle(r.title, content),
        content,
        status: 'new',
        tags: ['google-play-live']
      });

      if (collected.length >= maxCap) break;
    }

    nextToken = response?.nextPaginationToken;
    if (hitCutoff || !nextToken || totalScanned >= 3000) break;
  }

  return { reviews: collected, totalScanned };
}

function extractReviewsFromAppleHtml(html, out = [], seen = new Set()) {
  const match = html.match(/<script[^>]*id="serialized-server-data"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) return out;

  let root;
  try {
    root = JSON.parse(match[1]);
  } catch {
    return out;
  }

  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    if (
      typeof node.reviewerName === 'string' &&
      (typeof node.contents === 'string' || typeof node.title === 'string') &&
      node.rating != null
    ) {
      const key = `${node.id || ''}::${node.reviewerName}::${node.title || ''}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push(node);
      }
    }
    for (const val of Object.values(node)) {
      if (val && typeof val === 'object') walk(val);
    }
  };

  walk(root);
  return out;
}

async function scrapeAppleAppStore({ app, externalId, country, collectionMode, targetCount, lastNDays, ratingFilter }) {
  const maxCap = collectionMode === 'all_retrievable' ? 500 : Math.max(1, Math.min(500, Number(targetCount) || 100));
  const cutoffMs =
    collectionMode === 'last_n_days'
      ? Date.now() - Math.max(1, Number(lastNDays) || 30) * 86400000
      : 0;

  const collected = [];
  const seenIds = new Set();
  let totalScanned = 0;

  // Apple public RSS customer reviews feed supports pages 1..10 (up to 500 reviews).
  // Apple's CDN intermittently returns empty feeds for individual pages (including page 1),
  // so continue checking subsequent pages rather than breaking on the first empty response.
  for (let page = 1; page <= 10 && collected.length < maxCap; page++) {
    const url =
      page === 1
        ? `https://itunes.apple.com/${country}/rss/customerreviews/id=${externalId}/sortby=mostrecent/json`
        : `https://itunes.apple.com/${country}/rss/customerreviews/page=${page}/id=${externalId}/sortby=mostrecent/json`;

    const res = await fetch(url);
    if (!res.ok) continue;

    const json = await res.json();
    const rawEntries = json?.feed?.entry;
    const entries = Array.isArray(rawEntries) ? rawEntries : rawEntries ? [rawEntries] : [];
    const reviewEntries = entries.filter((e) => e && e['im:rating']);

    if (reviewEntries.length === 0) continue;

    let hitCutoff = false;
    for (const entry of reviewEntries) {
      totalScanned += 1;
      const updated = entry.updated?.label;
      const reviewMs = new Date(updated).getTime();
      if (cutoffMs > 0 && !isNaN(reviewMs) && reviewMs < cutoffMs) {
        hitCutoff = true;
        break;
      }

      const rating = Number(entry['im:rating']?.label || 3);
      if (!matchesRatingFilter(rating, ratingFilter)) continue;

      const content = String(entry.content?.label || '').trim();
      if (!content) continue;

      const rid = `ios-${entry.id?.label || `${Date.now()}-${totalScanned}`}`;
      if (seenIds.has(rid)) continue;
      seenIds.add(rid);

      collected.push({
        id: rid,
        appId: app.id,
        appName: app.name,
        store: 'Apple App Store',
        author: entry.author?.name?.label || 'App Store User',
        rating: Math.max(1, Math.min(5, rating)),
        version: entry['im:version']?.label || app.currentVersion || 'Unknown',
        date: toIsoDate(updated),
        title: makeShortTitle(entry.title?.label, content),
        content,
        status: 'new',
        tags: ['app-store-live']
      });

      if (collected.length >= maxCap) break;
    }

    if (hitCutoff) break;
  }

  // Fallback / supplement from the public App Store web page (serialized-server-data)
  if (collected.length < maxCap) {
    try {
      const pageRes = await fetch(`https://apps.apple.com/${country}/app/id${externalId}?see-all=reviews`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36'
        }
      });
      if (pageRes.ok) {
        const html = await pageRes.text();
        const webReviews = extractReviewsFromAppleHtml(html);
        for (const item of webReviews) {
          if (collected.length >= maxCap) break;
          totalScanned += 1;

          const reviewMs = new Date(item.date).getTime();
          if (cutoffMs > 0 && !isNaN(reviewMs) && reviewMs < cutoffMs) continue;

          const rating = Number(item.rating || 3);
          if (!matchesRatingFilter(rating, ratingFilter)) continue;

          const content = String(item.contents || '').trim();
          if (!content) continue;

          const rid = `ios-${item.id || `${Date.now()}-${totalScanned}`}`;
          if (seenIds.has(rid)) continue;
          seenIds.add(rid);

          collected.push({
            id: rid,
            appId: app.id,
            appName: app.name,
            store: 'Apple App Store',
            author: item.reviewerName || 'App Store User',
            rating: Math.max(1, Math.min(5, rating)),
            version: app.currentVersion || 'Unknown',
            date: toIsoDate(item.date),
            title: makeShortTitle(item.title, content),
            content,
            status: 'new',
            tags: ['app-store-live']
          });
        }
      }
    } catch {
      // Keep any RSS reviews already collected
    }
  }

  return { reviews: collected, totalScanned };
}

export async function scrapeStoreReviews({
  app,
  collectionMode = 'target_count',
  targetCount = 100,
  lastNDays = 30,
  ratingFilter = 'all'
}) {
  const { store, externalId, country } = parseStoreInfo(app.store, app.storeUrl);

  if (store === 'Google Play') {
    return scrapeGooglePlay({
      app,
      externalId,
      country,
      collectionMode,
      targetCount,
      lastNDays,
      ratingFilter
    });
  }

  return scrapeAppleAppStore({
    app,
    externalId,
    country,
    collectionMode,
    targetCount,
    lastNDays,
    ratingFilter
  });
}
