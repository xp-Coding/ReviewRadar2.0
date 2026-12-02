import { Router } from 'express';
import mongoose from 'mongoose';
import { getWorkspace, resetWorkspace } from '../controllers/workspaceController.js';
import authRoutes from './authRoutes.js';
import appRoutes from './appRoutes.js';
import reviewRoutes from './reviewRoutes.js';
import collectionRoutes from './collectionRoutes.js';
import alertRoutes from './alertRoutes.js';
import featureRoutes from './featureRoutes.js';
import settingsRoutes from './settingsRoutes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    ok: true,
    service: 'reviewradar-backend',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

router.use('/auth', authRoutes);
router.get('/workspace', getWorkspace);
router.post('/workspace/reset', resetWorkspace);

router.use('/apps', appRoutes);
router.use('/reviews', reviewRoutes);
router.use('/collections', collectionRoutes);
router.use('/alerts', alertRoutes);
router.use('/features', featureRoutes);
router.use('/settings', settingsRoutes);

export default router;
