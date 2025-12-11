import { GetCommand, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { docClient } from '../config/dynamo';
import { config } from '../config/env';
import { IUser, hashPassword, comparePassword } from '../models/User';
import { v4 as uuidv4 } from 'uuid';

const TABLE_NAME = config.tables.users;

/**
 * Create a new user
 */
export async function createUser(data: {
  username: string;
  email: string;
  password: string;
}): Promise<IUser> {
  const userId = uuidv4();
  const now = new Date().toISOString();
  
  // Hash password
  const passwordHash = await hashPassword(data.password);

  const user: IUser = {
    userId,
    username: data.username.trim(),
    email: data.email.trim().toLowerCase(),
    passwordHash,
    tokens: 0,
    xp: 0,
    level: 0,
    badge: 'none',
    createdAt: now,
    updatedAt: now,
  };

  // Check if username or email already exists
  const existingUser = await findByEmailOrUsername(data.email, data.username);
  if (existingUser) {
    throw new Error('User with this username or email already exists');
  }

  // Put user in DynamoDB
  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: user,
      ConditionExpression: 'attribute_not_exists(userId)',
    })
  );

  return user;
}

/**
 * Find user by userId
 */
export async function findById(userId: string): Promise<IUser | null> {
  try {
    const result = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { userId },
      })
    );

    return (result.Item as IUser) || null;
  } catch (error) {
    console.error('Error finding user by ID:', error);
    return null;
  }
}

/**
 * Find user by email (using GSI)
 */
export async function findByEmail(email: string): Promise<IUser | null> {
  try {
    const result = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        IndexName: 'email-index',
        KeyConditionExpression: 'email = :email',
        ExpressionAttributeValues: {
          ':email': email.trim().toLowerCase(),
        },
        Limit: 1,
      })
    );

    return (result.Items && result.Items.length > 0) ? (result.Items[0] as IUser) : null;
  } catch (error) {
    console.error('Error finding user by email:', error);
    return null;
  }
}

/**
 * Find user by username (scan - acceptable for CSE330 scale)
 */
export async function findByUsername(username: string): Promise<IUser | null> {
  try {
    // For CSE330, we'll use a scan with filter
    // In production, you'd want a GSI on username
    const { ScanCommand } = await import('@aws-sdk/lib-dynamodb');
    const result = await docClient.send(
      new ScanCommand({
        TableName: TABLE_NAME,
        FilterExpression: 'username = :username',
        ExpressionAttributeValues: {
          ':username': username.trim(),
        },
        Limit: 1,
      })
    );

    return (result.Items && result.Items.length > 0) ? (result.Items[0] as IUser) : null;
  } catch (error) {
    console.error('Error finding user by username:', error);
    return null;
  }
}

/**
 * Find user by email or username
 */
export async function findByEmailOrUsername(
  email?: string,
  username?: string
): Promise<IUser | null> {
  if (email) {
    const userByEmail = await findByEmail(email);
    if (userByEmail) return userByEmail;
  }

  if (username) {
    const userByUsername = await findByUsername(username);
    if (userByUsername) return userByUsername;
  }

  return null;
}

/**
 * Verify password for a user
 */
export async function verifyPassword(
  user: IUser,
  candidatePassword: string
): Promise<boolean> {
  return comparePassword(user.passwordHash, candidatePassword);
}

/**
 * Update user XP and recalculate level/badge
 */
export async function updateUserXp(
  userId: string,
  xpAmount: number
): Promise<IUser | null> {
  try {
    // Get current user
    const user = await findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Calculate new values
    const newXp = user.xp + xpAmount;
    const newLevel = Math.floor(newXp / 100);
    
    let newBadge: 'none' | 'silver' | 'gold' | 'diamond' = 'none';
    if (newLevel >= 3) {
      newBadge = 'diamond';
    } else if (newLevel === 2) {
      newBadge = 'gold';
    } else if (newLevel === 1) {
      newBadge = 'silver';
    }

    // Update user
    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { userId },
        UpdateExpression: 'SET xp = :xp, #level = :level, badge = :badge, updatedAt = :updatedAt',
        ExpressionAttributeNames: {
          '#level': 'level', // 'level' is a reserved word in DynamoDB
        },
        ExpressionAttributeValues: {
          ':xp': newXp,
          ':level': newLevel,
          ':badge': newBadge,
          ':updatedAt': new Date().toISOString(),
        },
      })
    );

    // Return updated user
    return await findById(userId);
  } catch (error) {
    console.error('Error updating user XP:', error);
    return null;
  }
}

/**
 * Update user tokens
 */
export async function updateUserTokens(
  userId: string,
  tokenAmount: number
): Promise<IUser | null> {
  try {
    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { userId },
        UpdateExpression: 'ADD tokens :tokens SET updatedAt = :updatedAt',
        ExpressionAttributeValues: {
          ':tokens': tokenAmount,
          ':updatedAt': new Date().toISOString(),
        },
      })
    );

    return await findById(userId);
  } catch (error) {
    console.error('Error updating user tokens:', error);
    return null;
  }
}


