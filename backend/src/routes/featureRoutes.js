import { Router } from 'express';
import { getFeatures, createFeature, updateFeature } from '../controllers/featureController.js';

const router = Router();
router.get('/', getFeatures);
router.post('/', createFeature);
router.patch('/:id', updateFeature);

export default router;
