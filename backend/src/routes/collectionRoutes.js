import { Router } from 'express';
import { getCollections, createCollectionJob, scrapeAndSaveReviews } from '../controllers/collectionController.js';

const router = Router();
router.get('/', getCollections);
router.post('/', createCollectionJob);
router.post('/scrape', scrapeAndSaveReviews);

export default router;
