// ChatRating model interface for DynamoDB
export interface IChatRating {
  ratingId: string; // Partition key
  conversationId: string;
  raterId: string;
  ratedUserId: string;
  rating: 'helpful' | 'not_helpful';
  createdAt: string; // ISO date string
}
