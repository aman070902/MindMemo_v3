import bcrypt from 'bcrypt';

export interface IUser {
  userId: string;                           // Partition key
  email: string;                            // Indexed via GSI
  username: string;
  passwordHash: string;
  tokens: number;
  xp: number;
  level: number;
  badge: 'none' | 'silver' | 'gold' | 'diamond';
  createdAt: string;                        // ISO date string
  updatedAt: string;                        // ISO date string
}

const SALT_ROUNDS = 10;

// Hash a plain-text password for storage in DynamoDB
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

// Compare a stored hash with a plain-text password
export async function comparePassword(
  passwordHash: string,
  candidatePassword: string
): Promise<boolean> {
  // bcrypt.compare(plain, hash)
  return bcrypt.compare(candidatePassword, passwordHash);
}

// Convenience helper if you want it in repos/services
export async function verifyUserPassword(
  user: Pick<IUser, 'passwordHash'>,
  candidatePassword: string
): Promise<boolean> {
  return comparePassword(user.passwordHash, candidatePassword);
}
