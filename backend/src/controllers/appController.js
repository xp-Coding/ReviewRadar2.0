import AppModel from '../models/AppModel.js';
import { fetchAppMetadata } from '../services/scraperService.js';

export async function getApps(req, res, next) {
  try {
    const apps = await AppModel.find().sort({ createdAt: -1 }).lean();
    res.json(apps);
  } catch (err) {
    next(err);
  }
}

export async function lookupAppMetadata(req, res, next) {
  try {
    const { store, storeUrl } = req.body;
    if (!storeUrl) {
      return res.status(400).json({ message: 'Store URL is required to fetch application metadata.' });
    }

    const metadata = await fetchAppMetadata(store, storeUrl);
    res.json(metadata);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Could not fetch application details from store URL.' });
  }
}

export async function createApp(req, res, next) {
  try {
    const { store, storeUrl, color, initials } = req.body;
    let { name, category, currentVersion, developer, description } = req.body;

    if (!store || !storeUrl) {
      return res.status(400).json({ message: 'Store and storeUrl are required.' });
    }

    const cleanUrl = storeUrl.trim();
    const existing = await AppModel.findOne({
      storeUrl: new RegExp(`^${cleanUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
    });
    if (existing) {
      return res.status(409).json({ message: 'An application with this store URL already exists.' });
    }

    // Automatically fetch name, category, and current version from the store when omitted
    if (!name?.trim() || !category?.trim() || !currentVersion?.trim()) {
      try {
        const fetched = await fetchAppMetadata(store, cleanUrl);
        name = name?.trim() || fetched.name;
        category = category?.trim() || fetched.category;
        currentVersion = currentVersion?.trim() || fetched.currentVersion;
        developer = developer?.trim() || fetched.developer;
        description = description?.trim() || fetched.description;
      } catch (lookupErr) {
        return res.status(400).json({
          message: lookupErr.message || 'Failed to automatically fetch app name, version, and category from store URL.'
        });
      }
    }

    const finalName = name.trim();
    const words = finalName.split(/\s+/).filter(Boolean);
    const derivedInitials =
      initials ||
      (words.length > 1 ? `${words[0][0]}${words[1][0]}`.toUpperCase() : finalName.slice(0, 2).toUpperCase());

    const doc = await AppModel.create({
      id: req.body.id || `app-${Date.now()}`,
      name: finalName,
      store,
      storeUrl: cleanUrl,
      category: category || 'Productivity',
      currentVersion: currentVersion || 'v1.0.0',
      developer: developer || 'Workspace Team',
      color: color || '#E0E7FF',
      initials: derivedInitials,
      createdAt: req.body.createdAt || new Date().toISOString().split('T')[0],
      description: description || `Tracked ${category || 'mobile'} app on ${store}.`
    });

    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

export async function updateApp(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await AppModel.findOneAndUpdate({ id }, req.body, { new: true, runValidators: true }).lean();
    if (!updated) return res.status(404).json({ message: 'Application not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function deleteApp(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await AppModel.findOneAndDelete({ id }).lean();
    if (!deleted) return res.status(404).json({ message: 'Application not found.' });
    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
}
