import { Server, Socket } from 'socket.io';
import { verifyToken } from '../utils/jwt';
// TODO: Import repositories when created in Phase 2/5
// import { conversationRepo } from '../repositories/conversationRepo';
// import { directMessageRepo } from '../repositories/directMessageRepo';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  username?: string;
}

// TODO: This will be fully implemented in Phase 5 with DynamoDB repositories
export const setupDMSocket = (io: Server) => {
  io.on('connection', async (socket: AuthenticatedSocket) => {
    try {
      // Extract and verify JWT token
      const token = socket.handshake.auth.token || socket.handshake.query.token;

      if (!token) {
        console.log('Socket connection rejected: No token');
        socket.disconnect();
        return;
      }

      // Verify token
      const decoded = verifyToken(token as string);
      socket.userId = decoded.userId;
      socket.username = decoded.username;

      // Join user's personal room
      socket.join(`user:${socket.userId}`);
      console.log(`User ${socket.username} connected to DM socket`);

      // Handle sending direct messages
      socket.on('dm:send', async (data: { conversationId: string; receiverId: string; content: string }) => {
        try {
          if (!socket.userId) {
            socket.emit('dm:error', { message: 'Unauthorized' });
            return;
          }

          const { conversationId, receiverId, content } = data;

          if (!content || !content.trim()) {
            socket.emit('dm:error', { message: 'Message content is required' });
            return;
          }

          // TODO: Replace with DynamoDB repository calls
          // 1. Verify conversation exists and user is participant
          // 2. Create message in DynamoDB
          // 3. Update conversation lastMessage
          // 4. Emit to both participants
          
          console.log('TODO: DM send functionality - will be implemented in Phase 5 with DynamoDB');
          socket.emit('dm:error', { message: 'DM functionality not yet implemented with DynamoDB' });
        } catch (error: any) {
          console.error('DM send error:', error);
          socket.emit('dm:error', { message: error.message || 'Failed to send message' });
        }
      });

      // Handle marking messages as read
      socket.on('dm:mark-read', async (data: { conversationId: string }) => {
        try {
          if (!socket.userId) return;

          const { conversationId } = data;

          // TODO: Replace with DynamoDB repository call
          // await directMessageRepo.markAsRead(conversationId, socket.userId);
          
          console.log('TODO: Mark read functionality - will be implemented in Phase 5');
          socket.emit('dm:marked-read', { conversationId });
        } catch (error: any) {
          console.error('Mark read error:', error);
        }
      });

      socket.on('disconnect', () => {
        console.log(`User ${socket.username} disconnected from DM socket`);
      });
    } catch (error: any) {
      console.error('Socket authentication error:', error);
      socket.disconnect();
    }
  });
};
