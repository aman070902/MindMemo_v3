import { Router } from 'express';
import { aiChat } from '../controllers/ai.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// All AI routes require authentication
router.use(authMiddleware);

router.post('/chat', aiChat);

export default router;

