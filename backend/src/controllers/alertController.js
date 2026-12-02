import AlertRule from '../models/AlertRule.js';

export async function getAlerts(req, res, next) {
  try {
    const alerts = await AlertRule.find().sort({ createdAt: -1 }).lean();
    res.json(alerts);
  } catch (err) {
    next(err);
  }
}

export async function createAlert(req, res, next) {
  try {
    const { name, appId = 'all', metric, threshold, severity, channel } = req.body;
    if (!name || !metric || threshold === undefined) {
      return res.status(400).json({ message: 'name, metric, and threshold are required.' });
    }

    const dedupKey = `manual::${appId}::${metric}::${Number(threshold)}`;
    const existing = await AlertRule.findOne({
      $or: [
        { dedupKey },
        {
          appId,
          name: new RegExp(`^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
        }
      ]
    }).lean();

    if (existing) {
      return res.status(409).json({ message: 'An alert rule with the same target and condition already exists.' });
    }

    const created = await AlertRule.create({
      id: req.body.id || `rule-${Date.now()}`,
      dedupKey,
      name: name.trim(),
      appId,
      metric,
      threshold: Number(threshold),
      severity: severity || 'high',
      source: 'manual',
      enabled: req.body.enabled !== undefined ? req.body.enabled : true,
      acknowledged: false,
      channel: channel || 'In-App & Slack Digest'
    });
    res.status(201).json(created);
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ message: 'Duplicate alert rule is not allowed.' });
    }
    next(err);
  }
}

export async function updateAlert(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await AlertRule.findOneAndUpdate({ id }, req.body, { new: true }).lean();
    if (!updated) return res.status(404).json({ message: 'Alert rule not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteAlert(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await AlertRule.findOneAndDelete({ id }).lean();
    if (!deleted) return res.status(404).json({ message: 'Alert rule not found.' });
    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
}
