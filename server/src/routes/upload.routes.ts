import { Router } from 'express';
import multer from 'multer';
import { uploadPostImage } from '../controllers/upload.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// File filter to accept only images
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'));
  }
};

// Configure multer to use memory storage (for S3 upload)
const upload = multer({
  storage: multer.memoryStorage(), // Store in memory before uploading to S3
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  },
});

// POST /api/uploads/post-image
router.post('/post-image', authMiddleware, upload.single('image'), uploadPostImage);

export default router;

