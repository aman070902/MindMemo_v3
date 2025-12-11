// Express app setup (without server startup) - for Lambda compatibility
import express from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config/env';
import connectDB from './config/database';
import authRoutes from './routes/auth.routes';
import postRoutes from './routes/post.routes';
import searchRoutes from './routes/search.routes';
import userRoutes from './routes/user.routes';
import uploadRoutes from './routes/upload.routes';

const app = express();

// Middleware
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve old local uploads for backward compatibility (until all images are migrated to S3)
// Note: In Lambda, this won't work, but it's harmless
const uploadsDir = path.join(__dirname, '..', 'uploads');
app.use('/uploads', express.static(uploadsDir));

// Connect to DynamoDB
connectDB();

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'MindMemos API is running',
    database: 'AWS DynamoDB',
    environment: process.env.AWS_LAMBDA_FUNCTION_NAME ? 'Lambda' : 'Local'
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/users', userRoutes);
app.use('/api/uploads', uploadRoutes);

export default app;


