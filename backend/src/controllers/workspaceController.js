import AppModel from '../models/AppModel.js';
import Review from '../models/Review.js';
import CollectionJob from '../models/CollectionJob.js';
import AlertRule from '../models/AlertRule.js';
import FeatureRequest from '../models/FeatureRequest.js';
import Settings from '../models/Settings.js';

const DEFAULT_SETTINGS = {
  key: 'default',
  displayName: 'Alex Chen',
  email: 'alex.chen@productpulse.io',
  initials: 'AC',
  defaultDateRange: '90d',
  defaultAppId: 'all',
  pageSize: 10,
  theme: 'system'
};

export async function getWorkspace(req, res, next) {
  try {
    const [apps, reviews, collections, alerts, features, settingsDoc] = await Promise.all([
      AppModel.find().sort({ createdAt: -1 }).lean(),
      Review.find().sort({ date: -1, createdAt: -1 }).lean(),
      CollectionJob.find().sort({ createdAt: -1 }).lean(),
      AlertRule.find().sort({ createdAt: -1 }).lean(),
      FeatureRequest.find().sort({ requestedCount: -1 }).lean(),
      Settings.findOne({ key: 'default' }).lean()
    ]);

    res.json({
      apps,
      reviews,
      collections,
      alerts,
      features,
      settings: settingsDoc || DEFAULT_SETTINGS
    });
  } catch (err) {
    next(err);
  }
}

export async function resetWorkspace(req, res, next) {
  try {
    await Promise.all([
      AppModel.deleteMany({}),
      Review.deleteMany({}),
      CollectionJob.deleteMany({}),
      AlertRule.deleteMany({}),
      FeatureRequest.deleteMany({}),
      Settings.deleteMany({})
    ]);

    const freshSettings = await Settings.create(DEFAULT_SETTINGS);

    res.json({
      apps: [],
      reviews: [],
      collections: [],
      alerts: [],
      features: [],
      settings: freshSettings
    });
  } catch (err) {
    next(err);
  }
}
