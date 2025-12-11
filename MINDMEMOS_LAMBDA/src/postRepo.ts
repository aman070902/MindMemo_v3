import { PutCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { docClient } from './dynamoClient';
import crypto from 'crypto';

const POSTS_TABLE = process.env.POSTS_TABLE || 'MindMemosPosts';

export interface PostItem {
  postId: string;
  userId: string;
  content: string;
  tags: string[];
  upvotes: number;
  upvotedBy: string[];
  createdAt: string;
}

export async function createPost(params: {
  userId: string;
  content: string;
  tags?: string[];
}): Promise<PostItem> {
  const now = new Date().toISOString();
  const item: PostItem = {
    postId: crypto.randomUUID(),
    userId: params.userId,
    content: params.content,
    tags: params.tags || [],
    upvotes: 0,
    upvotedBy: [],
    createdAt: now,
  };

  const command = new PutCommand({
    TableName: POSTS_TABLE,
    Item: item,
    ConditionExpression: 'attribute_not_exists(postId)',
  });
  await docClient.send(command);
  return item;
}

export async function listPosts(limit = 50): Promise<PostItem[]> {
  const command = new ScanCommand({
    TableName: POSTS_TABLE,
    Limit: limit,
  });
  const { Items } = await docClient.send(command);
  const posts = (Items as PostItem[] | undefined) || [];
  // Sort newest first
  return posts.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

