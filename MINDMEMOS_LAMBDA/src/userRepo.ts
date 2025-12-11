import { GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { docClient } from './dynamoClient';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const USERS_TABLE = process.env.USERS_TABLE || 'MindMemosUsers';
const EMAIL_INDEX = 'email-index';

export interface UserItem {
  userId: string;
  email: string;
  username: string;
  passwordHash: string;
  tokens: number;
  createdAt: string;
}

export async function getUserByEmail(email: string): Promise<UserItem | null> {
  const command = new QueryCommand({
    TableName: USERS_TABLE,
    IndexName: EMAIL_INDEX,
    KeyConditionExpression: 'email = :email',
    ExpressionAttributeValues: {
      ':email': email.toLowerCase(),
    },
    Limit: 1,
  });
  const { Items } = await docClient.send(command);
  return (Items?.[0] as UserItem) || null;
}

export async function getUserById(userId: string): Promise<UserItem | null> {
  const command = new GetCommand({
    TableName: USERS_TABLE,
    Key: { userId },
  });
  const { Item } = await docClient.send(command);
  return (Item as UserItem) || null;
}

export async function createUser(params: {
  email: string;
  username: string;
  password: string;
}): Promise<UserItem> {
  const now = new Date().toISOString();
  const passwordHash = await bcrypt.hash(params.password, 10);
  const item: UserItem = {
    userId: crypto.randomUUID(),
    email: params.email.toLowerCase(),
    username: params.username,
    passwordHash,
    tokens: 0,
    createdAt: now,
  };

  // Ensure uniqueness by email using GSI
  const existing = await getUserByEmail(item.email);
  if (existing) {
    throw new Error('User already exists');
  }

  const command = new PutCommand({
    TableName: USERS_TABLE,
    Item: item,
    ConditionExpression: 'attribute_not_exists(userId)',
  });
  await docClient.send(command);
  return item;
}

export async function verifyPassword(user: UserItem, password: string): Promise<boolean> {
  return bcrypt.compare(password, user.passwordHash);
}

