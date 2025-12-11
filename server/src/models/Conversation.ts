// Conversation model interface for DynamoDB
export interface IConversation {
  conversationId: string; // Partition key
  participants: string[]; // Array of userIds (must be exactly 2)
  lastMessage?: string;
  lastMessageAt?: string; // ISO date string
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}
