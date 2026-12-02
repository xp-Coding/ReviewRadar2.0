import FeatureRequest from '../models/FeatureRequest.js';

export async function getFeatures(req, res, next) {
  try {
    const features = await FeatureRequest.find().sort({ requestedCount: -1 }).lean();
    res.json(features);
  } catch (err) {
    next(err);
  }
}

export async function createFeature(req, res, next) {
  try {
    const { title, sampleReview, appId, category, priority } = req.body;
    if (!title || !appId) {
      return res.status(400).json({ message: 'title and appId are required.' });
    }
    const created = await FeatureRequest.create({
      id: req.body.id || `feat-${Date.now()}`,
      title: title.trim(),
      requestedCount: Number(req.body.requestedCount || 1),
      category: category || 'Product Roadmap',
      priority: priority || 'Medium Priority',
      sampleReview: sampleReview || 'Added directly by product team during review triage.',
      appId,
      status: req.body.status || 'under_review',
      userUpvoted: req.body.userUpvoted !== undefined ? req.body.userUpvoted : true
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

export async function updateFeature(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await FeatureRequest.findOneAndUpdate({ id }, req.body, { new: true }).lean();
    if (!updated) return res.status(404).json({ message: 'Feature request not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}
