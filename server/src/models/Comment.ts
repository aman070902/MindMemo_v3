// Comment model interface for DynamoDB
export interface IComment {
  commentId: string; // Partition key
  postId: string; // For querying comments by post
  userId: string;
  authorName: string;
  content: string;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}
