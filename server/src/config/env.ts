import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:4200',
  aws: {
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    dynamoEndpoint: process.env.DYNAMODB_ENDPOINT, // For DynamoDB Local
    s3Bucket: process.env.AWS_S3_BUCKET_NAME || 'mindmemos-uploads-dev',
  },
  tables: {
    users: 'MindMemosUsers',
    posts: 'MindMemosPosts',
    comments: 'MindMemosComments',
    chatRooms: 'MindMemosChatRooms',
    messages: 'MindMemosMessages',
  },
};

