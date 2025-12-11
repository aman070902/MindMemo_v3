import { Router } from 'express';
import { searchPosts } from '../controllers/post.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Search routes require authentication
router.use(authMiddleware);

// Search posts by keyword/tag
router.get('/posts', searchPosts);

export default router;
