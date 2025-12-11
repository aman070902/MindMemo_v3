import jwt from 'jsonwebtoken';
import { UserItem } from './userRepo';

const JWT_SECRET = process.env.JWT_SECRET || 'change-me';

export interface JwtPayload {
  userId: string;
  email: string;
  username: string;
}

export function signToken(user: UserItem): string {
  const payload: JwtPayload = {
    userId: user.userId,
    email: user.email,
    username: user.username,
  };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}

export function getUserFromAuthHeader(authorization?: string): JwtPayload {
  if (!authorization) {
    throw new Error('Missing Authorization header');
  }
  const parts = authorization.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    throw new Error('Invalid Authorization header');
  }
  const token = parts[1];
  return verifyToken(token);
}

