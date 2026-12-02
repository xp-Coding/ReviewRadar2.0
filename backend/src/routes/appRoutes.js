import { Router } from 'express';
import { getApps, lookupAppMetadata, createApp, updateApp, deleteApp } from '../controllers/appController.js';

const router = Router();
router.get('/', getApps);
router.post('/lookup', lookupAppMetadata);
router.post('/', createApp);
router.patch('/:id', updateApp);
router.delete('/:id', deleteApp);

export default router;
