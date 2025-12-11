// Local development server entry point (with Socket.IO support)
import { createServer } from 'http';
import { Server } from 'socket.io';
import { config } from './config/env';
import app from './app';

// Only start HTTP server and Socket.IO in local development (not in Lambda)
if (!process.env.AWS_LAMBDA_FUNCTION_NAME) {
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: config.frontendUrl,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Socket.IO setup will be added in Phase 5
  // setupChatSocket(io);

  // Start server
  httpServer.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
    console.log(`Frontend URL: ${config.frontendUrl}`);
    console.log(`Database: AWS DynamoDB (Region: ${config.aws.region})`);
  });
}

export default app;
