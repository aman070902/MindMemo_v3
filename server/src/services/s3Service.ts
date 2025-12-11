import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { config } from '../config/env';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Initialize S3 client
const s3Client = new S3Client({
  region: config.aws.region,
  credentials: config.aws.accessKeyId && config.aws.secretAccessKey
    ? {
        accessKeyId: config.aws.accessKeyId,
        secretAccessKey: config.aws.secretAccessKey,
      }
    : undefined, // Use IAM role credentials if not provided
});

const BUCKET_NAME = config.aws.s3Bucket || 'mindmemos-uploads-dev';
const FOLDER_PREFIX = 'feed-images/'; // Store images in feed-images folder

/**
 * Upload image to S3
 */
export async function uploadImageToS3(
  file: Express.Multer.File,
  userId: string
): Promise<string> {
  try {
    // Generate unique filename
    const timestamp = Date.now();
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileExtension = sanitizedName.split('.').pop() || 'jpg';
    const filename = `${timestamp}-${userId.substring(0, 8)}-${sanitizedName}`;
    const key = `${FOLDER_PREFIX}${filename}`;

    // Upload to S3
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      // Note: ACL is deprecated, use Bucket policy for public access instead
      // ACL: 'public-read', // Make images publicly accessible
    });

    await s3Client.send(command);

    // Return the S3 URL
    const imageUrl = `https://${BUCKET_NAME}.s3.${config.aws.region}.amazonaws.com/${key}`;
    return imageUrl;
  } catch (error) {
    console.error('S3 upload error:', error);
    throw new Error('Failed to upload image to S3');
  }
}

/**
 * Get signed URL for private objects (if needed in future)
 */
export async function getSignedImageUrl(key: string, expiresIn: number = 3600): Promise<string> {
  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn });
    return url;
  } catch (error) {
    console.error('S3 signed URL error:', error);
    throw new Error('Failed to generate signed URL');
  }
}

