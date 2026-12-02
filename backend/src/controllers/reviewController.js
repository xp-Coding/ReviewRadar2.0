import Review from '../models/Review.js';
import AlertRule from '../models/AlertRule.js';
import { classifyReviewText } from '../utils/classifier.js';
import { generateAlertsForApps } from '../services/alertGeneratorService.js';

export function buildReviewDedupKey({ appId, title = '', content = '' }) {
  const norm = (v) => String(v).trim().toLowerCase().replace(/\s+/g, ' ');
  return `${appId}::${norm(title)}::${norm(content)}`;
}

export async function insertUniqueReviews(items = []) {
  if (!Array.isArray(items) || items.length === 0) {
    return { inserted: [], skippedCount: 0 };
  }

  // Deduplicate within the incoming batch first
  const seenInBatch = new Set();
  const candidates = [];
  items.forEach((item, idx) => {
    const dedupKey = buildReviewDedupKey(item);
    if (seenInBatch.has(dedupKey)) return;
    seenInBatch.add(dedupKey);

    const auto = classifyReviewText(`${item.title || ''} ${item.content || ''}`, item.rating || 4);
    candidates.push({
      id: item.id || `rev-${Date.now()}-${idx}`,
      dedupKey,
      appId: item.appId,
      appName: item.appName || 'Tracked App',
      store: item.store || 'Google Play',
      author: item.author || 'Imported User',
      rating: Math.max(1, Math.min(5, Number(item.rating || 4))),
      sentiment: item.sentiment || auto.sentiment,
      category: item.category || auto.category,
      version: item.version || 'v1.0.0',
      date: item.date || new Date().toISOString().split('T')[0],
      title: item.title || 'Review',
      content: item.content || '',
      status: item.status || 'new',
      tags: Array.isArray(item.tags) ? item.tags : []
    });
  });

  const existing = await Review.find(
    { dedupKey: { $in: candidates.map((c) => c.dedupKey) } },
    { dedupKey: 1 }
  ).lean();
  const existingKeys = new Set(existing.map((e) => e.dedupKey));

  const uniqueDocs = candidates.filter((c) => !existingKeys.has(c.dedupKey));
  const inserted = uniqueDocs.length > 0 ? await Review.insertMany(uniqueDocs, { ordered: false }) : [];

  return {
    inserted,
    skippedCount: items.length - inserted.length
  };
}

export async function getReviews(req, res, next) {
  try {
    const { appId, sentiment, category, status } = req.query;
    const query = {};
    if (appId && appId !== 'all') query.appId = appId;
    if (sentiment && sentiment !== 'all') query.sentiment = sentiment;
    if (category && category !== 'all') query.category = category;
    if (status && status !== 'all') query.status = status;

    const reviews = await Review.find(query).sort({ date: -1, createdAt: -1 }).lean();
    res.json(reviews);
  } catch (err) {
    next(err);
  }
}

export async function createReview(req, res, next) {
  try {
    const { appId, appName, store, author, rating = 4, title, content, version, date, tags } = req.body;
    if (!appId || !title || !content) {
      return res.status(400).json({ message: 'appId, title, and content are required.' });
    }

    const dedupKey = buildReviewDedupKey({ appId, title, content });
    const duplicate = await Review.findOne({ dedupKey }).lean();
    if (duplicate) {
      return res.status(409).json({ message: 'Duplicate review already exists in database.' });
    }

    const auto = classifyReviewText(`${title} ${content}`, rating);
    const created = await Review.create({
      id: req.body.id || `rev-${Date.now()}`,
      dedupKey,
      appId,
      appName: appName || 'Tracked App',
      store: store || 'Google Play',
      author: author || 'Anonymous',
      rating: Number(rating),
      sentiment: req.body.sentiment || auto.sentiment,
      category: req.body.category || auto.category,
      version: version || 'v1.0.0',
      date: date || new Date().toISOString().split('T')[0],
      title,
      content,
      status: req.body.status || 'new',
      tags: Array.isArray(tags) ? tags : []
    });

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

export async function bulkCreateReviews(req, res, next) {
  try {
    const items = Array.isArray(req.body.reviews) ? req.body.reviews : [];
    if (!items.length) {
      return res.status(400).json({ message: 'reviews array is required.' });
    }

    const { inserted, skippedCount } = await insertUniqueReviews(items);
    const affectedAppIds = [...new Set(items.map((r) => r.appId).filter(Boolean))];
    const { createdCount: newAlertsCount } = await generateAlertsForApps(affectedAppIds);
    const alerts = await AlertRule.find().sort({ createdAt: -1 }).lean();

    res.status(201).json({
      inserted,
      insertedCount: inserted.length,
      skippedCount,
      alerts,
      newAlertsCount
    });
  } catch (err) {
    next(err);
  }
}

export async function updateReview(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await Review.findOneAndUpdate({ id }, req.body, { new: true }).lean();
    if (!updated) return res.status(404).json({ message: 'Review not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function bulkUpdateReviews(req, res, next) {
  try {
    const { ids = [], patch = {} } = req.body;
    if (!Array.isArray(ids) || !ids.length) {
      return res.status(400).json({ message: 'ids array is required.' });
    }
    await Review.updateMany({ id: { $in: ids } }, { $set: patch });
    res.json({ updatedCount: ids.length, patch });
  } catch (err) {
    next(err);
  }
}
