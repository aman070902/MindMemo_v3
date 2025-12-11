// Message model interface for DynamoDB (for chat rooms)
export interface IMessage {
  roomId: string; // Partition key
  timestamp: string; // Sort key (ISO date string)
  messageId: string;
  senderId: string; // userId
  senderName: string;
  text: string;
}


