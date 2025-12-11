// AWS Lambda handler for Express app
import serverless from 'serverless-http';
import app from './app';

// Wrap Express app with serverless-http for Lambda compatibility
export const handler = serverless(app, {
  binary: ['image/*', 'application/octet-stream'], // Support binary responses (images)
});


