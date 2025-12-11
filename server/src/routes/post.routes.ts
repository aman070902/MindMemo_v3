import { Router } from 'express';
import {
  getPosts,
  getMyPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
} from '../controllers/post.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Public feed of posts
router.get('/', getPosts);

// Authenticated routes
router.use(authMiddleware);

router.get('/mine', getMyPosts);
router.get('/:id', getPostById);
router.post('/', createPost);
router.put('/:id', updatePost);
router.delete('/:id', deletePost);
router.post('/:id/upvote', likePost); // Upvote endpoint
router.post('/:id/like', likePost); // Alias for backward compatibility
router.post('/:id/unlike', unlikePost);

export default router;
