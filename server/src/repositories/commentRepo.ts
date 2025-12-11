import { QueryCommand, PutCommand, DeleteCommand, GetCommand } from '@aws-sdk/lib-dynamodb';
import { docClient } from '../config/dynamo';
import { config } from '../config/env';
import { IComment } from '../models/Comment';
import { v4 as uuidv4 } from 'uuid';

const TABLE_NAME = config.tables.comments;

/**
 * Create a new comment
 */
export async function createComment(data: {
  postId: string;
  userId: string;
  authorName: string;
  content: string;
}): Promise<IComment> {
  const commentId = uuidv4();
  const now = new Date().toISOString();

  const comment: IComment = {
    commentId,
    postId: data.postId,
    userId: data.userId,
    authorName: data.authorName.trim(),
    content: data.content.trim(),
    createdAt: now,
    updatedAt: now,
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: comment,
    })
  );

  return comment;
}

/**
 * Get comments for a post (using GSI)
 */
export async function findByPostId(postId: string): Promise<IComment[]> {
  try {
    const result = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        IndexName: 'postId-createdAt-index',
        KeyConditionExpression: 'postId = :postId',
        ExpressionAttributeValues: {
          ':postId': postId,
        },
        ScanIndexForward: true, // Sort ascending (oldest first)
      })
    );

    const comments = (result.Items as IComment[]) || [];
    return comments;
  } catch (error) {
    console.error('Error finding comments by post ID:', error);
    return [];
  }
}

/**
 * Delete a comment
 */
export async function deleteComment(commentId: string, userId: string): Promise<boolean> {
  try {
    // First get the comment to verify ownership
    const result = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { commentId },
      })
    );

    const comment = result.Item as IComment;
    if (!comment) {
      throw new Error('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new Error('Unauthorized: You can only delete your own comments');
    }

    await docClient.send(
      new DeleteCommand({
        TableName: TABLE_NAME,
        Key: { commentId },
      })
    );

    return true;
  } catch (error) {
    console.error('Error deleting comment:', error);
    throw error;
  }
}

/**
 * Count comments for a post
 */
export async function countByPostId(postId: string): Promise<number> {
  try {
    const comments = await findByPostId(postId);
    return comments.length;
  } catch (error) {
    console.error('Error counting comments:', error);
    return 0;
  }
}

