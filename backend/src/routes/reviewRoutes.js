import { Router } from 'express';
import {
  getReviews,
  createReview,
  bulkCreateReviews,
  updateReview,
  bulkUpdateReviews
} from '../controllers/reviewController.js';

const router = Router();
router.get('/', getReviews);
router.post('/', createReview);
router.post('/bulk', bulkCreateReviews);
router.patch('/bulk', bulkUpdateReviews);
router.patch('/:id', updateReview);

export default router;
