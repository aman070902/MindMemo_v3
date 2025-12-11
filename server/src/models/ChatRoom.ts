// ChatRoom model interface for DynamoDB
export interface IChatRoom {
  roomId: string; // Partition key
  name: string;
  description?: string;
  createdAt: string; // ISO date string
}


