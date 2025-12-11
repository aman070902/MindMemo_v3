import { updateUserXp } from '../repositories/userRepo';

export function computeLevelAndBadge(xp: number): { 
  level: number; 
  badge: 'none' | 'silver' | 'gold' | 'diamond' 
} {
  const level = Math.floor(xp / 100);

  let badge: 'none' | 'silver' | 'gold' | 'diamond' = 'none';
  if (level >= 3) {
    badge = 'diamond';
  } else if (level === 2) {
    badge = 'gold';
  } else if (level === 1) {
    badge = 'silver';
  }

  return { level, badge };
}

export async function addXpToUser(userId: string, amount: number): Promise<void> {
  try {
    const updatedUser = await updateUserXp(userId, amount);
    if (updatedUser) {
      console.log(
        `Added ${amount} XP to ${updatedUser.username}. Now: Level ${updatedUser.level}, ${updatedUser.xp} XP, ${updatedUser.badge} badge`
      );
    } else {
      console.error('Failed to update user XP: User not found');
    }
  } catch (error: any) {
    console.error('Error adding XP to user:', error);
  }
}
