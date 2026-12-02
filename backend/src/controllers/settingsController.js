import Settings from '../models/Settings.js';

export async function getSettings(req, res, next) {
  try {
    let settings = await Settings.findOne({ key: 'default' }).lean();
    if (!settings) {
      settings = await Settings.create({ key: 'default' });
    }
    res.json(settings);
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const updated = await Settings.findOneAndUpdate(
      { key: 'default' },
      { $set: req.body },
      { new: true, upsert: true }
    ).lean();
    res.json(updated);
  } catch (err) {
    next(err);
  }
}
