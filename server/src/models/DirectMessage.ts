// DirectMessage model interface for DynamoDB
export interface IDirectMessage {
  messageId: string; // Partition key (or can use composite key with conversationId)
  conversationId: string; // For querying messages by conversation
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: string; // ISO date string
}
