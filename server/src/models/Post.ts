// Post model interface for DynamoDB
export interface IPost {
  postId: string;       // Partition key
  userId: string;       // For GSI: userId-createdAt-index
  authorName: string;
  title: string;
  content: string;
  tags: string[];
  isPublic: boolean;
  imageUrl?: string;
  upvotes: number;
  upvotedBy: string[];
  createdAt: string;
  updatedAt: string;
}
