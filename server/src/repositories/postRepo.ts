import { GetCommand, PutCommand, QueryCommand, ScanCommand, UpdateCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { docClient } from '../config/dynamo';
import { config } from '../config/env';
import { IPost } from '../models/Post';
import { v4 as uuidv4 } from 'uuid';

const TABLE_NAME = config.tables.posts;

/**
 * Create a new post
 */
export async function createPost(data: {
  userId: string;
  authorName: string;
  title: string;
  content: string;
  tags?: string[];
  isPublic?: boolean;
  imageUrl?: string;
}): Promise<IPost> {
  const postId = uuidv4();
  const now = new Date().toISOString();

  const post: IPost = {
    postId,
    userId: data.userId,
    authorName: data.authorName.trim(),
    title: data.title.trim(),
    content: data.content.trim(),
    tags: data.tags || [],
    isPublic: data.isPublic !== undefined ? data.isPublic : true,
    imageUrl: data.imageUrl,
    upvotes: 0,
    upvotedBy: [],
    createdAt: now,
    updatedAt: now,
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: post,
    })
  );

  return post;
}

/**
 * Get post by ID
 */
export async function findById(postId: string): Promise<IPost | null> {
  try {
    const result = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { postId },
      })
    );

    return (result.Item as IPost) || null;
  } catch (error) {
    console.error('Error finding post by ID:', error);
    return null;
  }
}

/**
 * List all public posts (for feed) - uses Scan
 * For CSE330 scale, this is acceptable
 */
export async function listPublicPosts(
  limit: number = 10,
  lastEvaluatedKey?: any
): Promise<{ posts: IPost[]; lastEvaluatedKey?: any }> {
  try {
    const params: any = {
      TableName: TABLE_NAME,
      FilterExpression: 'isPublic = :isPublic',
      ExpressionAttributeValues: {
        ':isPublic': true,
      },
      Limit: limit,
    };

    if (lastEvaluatedKey) {
      params.ExclusiveStartKey = lastEvaluatedKey;
    }

    const result = await docClient.send(new ScanCommand(params));

    // Sort by createdAt descending (newest first)
    const posts = (result.Items as IPost[]) || [];
    posts.sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return {
      posts,
      lastEvaluatedKey: result.LastEvaluatedKey,
    };
  } catch (error) {
    console.error('Error listing public posts:', error);
    return { posts: [] };
  }
}

/**
 * Get posts by user ID (using GSI)
 */
export async function findByUserId(
  userId: string,
  limit: number = 10,
  lastEvaluatedKey?: any
): Promise<{ posts: IPost[]; lastEvaluatedKey?: any }> {
  try {
    const params: any = {
      TableName: TABLE_NAME,
      IndexName: 'userId-createdAt-index',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
      ScanIndexForward: false, // Sort descending (newest first)
      Limit: limit,
    };

    if (lastEvaluatedKey) {
      params.ExclusiveStartKey = lastEvaluatedKey;
    }

    const result = await docClient.send(new QueryCommand(params));

    return {
      posts: (result.Items as IPost[]) || [],
      lastEvaluatedKey: result.LastEvaluatedKey,
    };
  } catch (error) {
    console.error('Error finding posts by user ID:', error);
    return { posts: [] };
  }
}

/**
 * Update post
 */
export async function updatePost(
  postId: string,
  userId: string,
  updates: {
    title?: string;
    content?: string;
    tags?: string[];
    isPublic?: boolean;
    imageUrl?: string;
  }
): Promise<IPost | null> {
  try {
    // First verify the post exists and user owns it
    const post = await findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }
    if (post.userId !== userId) {
      throw new Error('Unauthorized: You can only edit your own posts');
    }

    // Build update expression
    const updateExpressions: string[] = [];
    const expressionAttributeValues: any = {
      ':updatedAt': new Date().toISOString(),
    };
    const expressionAttributeNames: any = {};

    if (updates.title !== undefined) {
      updateExpressions.push('#title = :title');
      expressionAttributeNames['#title'] = 'title';
      expressionAttributeValues[':title'] = updates.title.trim();
    }

    if (updates.content !== undefined) {
      updateExpressions.push('#content = :content');
      expressionAttributeNames['#content'] = 'content';
      expressionAttributeValues[':content'] = updates.content.trim();
    }

    if (updates.tags !== undefined) {
      updateExpressions.push('tags = :tags');
      expressionAttributeValues[':tags'] = updates.tags;
    }

    if (updates.isPublic !== undefined) {
      updateExpressions.push('isPublic = :isPublic');
      expressionAttributeValues[':isPublic'] = updates.isPublic;
    }

    if (updates.imageUrl !== undefined) {
      updateExpressions.push('imageUrl = :imageUrl');
      expressionAttributeValues[':imageUrl'] = updates.imageUrl || null;
    }

    updateExpressions.push('updatedAt = :updatedAt');

    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { postId },
        UpdateExpression: `SET ${updateExpressions.join(', ')}`,
        ExpressionAttributeNames: Object.keys(expressionAttributeNames).length > 0 ? expressionAttributeNames : undefined,
        ExpressionAttributeValues: expressionAttributeValues,
      })
    );

    return await findById(postId);
  } catch (error) {
    console.error('Error updating post:', error);
    throw error;
  }
}

/**
 * Delete post
 */
export async function deletePost(postId: string, userId: string): Promise<boolean> {
  try {
    // Verify post exists and user owns it
    const post = await findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }
    if (post.userId !== userId) {
      throw new Error('Unauthorized: You can only delete your own posts');
    }

    await docClient.send(
      new DeleteCommand({
        TableName: TABLE_NAME,
        Key: { postId },
      })
    );

    return true;
  } catch (error) {
    console.error('Error deleting post:', error);
    throw error;
  }
}

/**
 * Upvote a post
 */
export async function upvotePost(postId: string, userId: string): Promise<IPost | null> {
  try {
    const post = await findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    // Check if user already upvoted
    if (post.upvotedBy.includes(userId)) {
      throw new Error('You have already upvoted this post');
    }

    // Update post: increment upvotes and add userId to upvotedBy
    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { postId },
        UpdateExpression: 'ADD upvotes :one SET upvotedBy = list_append(upvotedBy, :userIdList), updatedAt = :updatedAt',
        ExpressionAttributeValues: {
          ':one': 1,
          ':userIdList': [userId],
          ':updatedAt': new Date().toISOString(),
        },
      })
    );

    // Return updated post
    return await findById(postId);
  } catch (error) {
    console.error('Error upvoting post:', error);
    throw error;
  }
}

/**
 * Remove upvote from a post
 */
export async function removeUpvote(postId: string, userId: string): Promise<IPost | null> {
  try {
    const post = await findById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    // Check if user has upvoted
    if (!post.upvotedBy.includes(userId)) {
      throw new Error('You have not upvoted this post');
    }

    // Remove userId from upvotedBy array and decrement upvotes
    const updatedUpvotedBy = post.upvotedBy.filter((id) => id !== userId);

    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { postId },
        UpdateExpression: 'SET upvotes = :upvotes, upvotedBy = :upvotedBy, updatedAt = :updatedAt',
        ExpressionAttributeValues: {
          ':upvotes': Math.max(0, post.upvotes - 1),
          ':upvotedBy': updatedUpvotedBy,
          ':updatedAt': new Date().toISOString(),
        },
      })
    );

    return await findById(postId);
  } catch (error) {
    console.error('Error removing upvote:', error);
    throw error;
  }
}

/**
 * Search posts by keyword/tag (uses Scan with filter)
 * For CSE330 scale, this is acceptable
 */
export async function searchPosts(
  query: string,
  limit: number = 20
): Promise<IPost[]> {
  try {
    const searchTerm = query.toLowerCase().trim();

    const result = await docClient.send(
      new ScanCommand({
        TableName: TABLE_NAME,
        FilterExpression: 'isPublic = :isPublic AND (contains(#title, :search) OR contains(#content, :search) OR contains(tags, :search))',
        ExpressionAttributeNames: {
          '#title': 'title',
          '#content': 'content',
        },
        ExpressionAttributeValues: {
          ':isPublic': true,
          ':search': searchTerm,
        },
        Limit: limit,
      })
    );

    const posts = (result.Items as IPost[]) || [];

    // Sort by relevance (simple: posts with search term in title first, then by date)
    posts.sort((a, b) => {
      const aTitleMatch = a.title.toLowerCase().includes(searchTerm);
      const bTitleMatch = b.title.toLowerCase().includes(searchTerm);
      if (aTitleMatch && !bTitleMatch) return -1;
      if (!aTitleMatch && bTitleMatch) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return posts;
  } catch (error) {
    console.error('Error searching posts:', error);
    return [];
  }
}


