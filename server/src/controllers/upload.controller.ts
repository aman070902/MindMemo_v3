import { Request, Response } from 'express';
import { uploadImageToS3 } from '../services/s3Service';

export const uploadPostImage = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided' });
    }

    // Upload to S3
    const imageUrl = await uploadImageToS3(req.file, req.user.userId);

    return res.json({
      success: true,
      imageUrl,
      message: 'Image uploaded successfully',
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload image',
    });
  }
};
