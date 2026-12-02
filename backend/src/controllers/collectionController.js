import AppModel from '../models/AppModel.js';
import CollectionJob from '../models/CollectionJob.js';
import AlertRule from '../models/AlertRule.js';
import { insertUniqueReviews } from './reviewController.js';
import { scrapeStoreReviews } from '../services/scraperService.js';
import { generateAlertsForApps } from '../services/alertGeneratorService.js';

export async function getCollections(req, res, next) {
  try {
    const jobs = await CollectionJob.find().sort({ createdAt: -1 }).lean();
    res.json(jobs);
  } catch (err) {
    next(err);
  }
}

export async function createCollectionJob(req, res, next) {
  try {
    const { job, reviews = [] } = req.body;
    const payload = job || req.body;

    if (!payload.appName || !payload.targetCount) {
      return res.status(400).json({ message: 'appName and targetCount are required.' });
    }

    const { inserted, skippedCount } = await insertUniqueReviews(reviews);
    const affectedAppIds = [...new Set(reviews.map((r) => r.appId).filter(Boolean))];
    const { createdCount: newAlertsCount } = await generateAlertsForApps(affectedAppIds);
    const allAlerts = await AlertRule.find().sort({ createdAt: -1 }).lean();

    const savedJob = await CollectionJob.create({
      id: payload.id || `job-${Math.floor(1000 + Math.random() * 9000)}`,
      appName: payload.appName,
      store: payload.store || 'Google Play',
      collectionMode: payload.collectionMode || 'target_count',
      targetCount: Number(payload.targetCount),
      processedCount: Number(payload.processedCount || reviews.length || 0),
      matchedCount: inserted.length,
      skippedCount: skippedCount + Number(payload.skippedCount || 0),
      dateRange: payload.dateRange || 'Custom Upload',
      status: payload.status || 'COMPLETED',
      createdAt: payload.createdAt || new Date().toISOString().replace('T', ' ').slice(0, 16)
    });

    res.status(201).json({
      job: savedJob,
      insertedReviews: inserted,
      insertedCount: inserted.length,
      skippedCount,
      alerts: allAlerts,
      newAlertsCount
    });
  } catch (err) {
    next(err);
  }
}

export async function scrapeAndSaveReviews(req, res, next) {
  try {
    const {
      appId,
      collectionMode = 'target_count',
      targetCount = 100,
      lastNDays = 30,
      ratingFilter = 'all'
    } = req.body;

    if (!appId) {
      return res.status(400).json({ message: 'appId is required to scrape reviews.' });
    }

    const app = await AppModel.findOne({ id: appId }).lean();
    if (!app) {
      return res.status(404).json({ message: 'Registered application not found.' });
    }

    const { reviews: scraped, totalScanned } = await scrapeStoreReviews({
      app,
      collectionMode,
      targetCount: Number(targetCount) || 100,
      lastNDays: Number(lastNDays) || 30,
      ratingFilter
    });

    const { inserted, skippedCount } = await insertUniqueReviews(scraped);
    const { createdCount: newAlertsCount } = await generateAlertsForApps([app.id]);
    const allAlerts = await AlertRule.find().sort({ createdAt: -1 }).lean();

    const dateRangeLabel =
      collectionMode === 'last_n_days'
        ? `Last ${Number(lastNDays) || 30} days`
        : collectionMode === 'all_retrievable'
        ? 'All Retrievable'
        : 'Target Cap';

    const savedJob = await CollectionJob.create({
      id: `job-${Math.floor(1000 + Math.random() * 9000)}`,
      appName: app.name,
      store: app.store,
      collectionMode,
      targetCount: collectionMode === 'all_retrievable' ? scraped.length || Number(targetCount) : Number(targetCount),
      processedCount: totalScanned,
      matchedCount: inserted.length,
      skippedCount,
      dateRange: dateRangeLabel,
      status: 'COMPLETED',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    });

    res.status(201).json({
      job: savedJob,
      insertedReviews: inserted,
      insertedCount: inserted.length,
      skippedCount,
      fetchedCount: scraped.length,
      totalScanned,
      alerts: allAlerts,
      newAlertsCount
    });
  } catch (err) {
    next(err);
  }
}
