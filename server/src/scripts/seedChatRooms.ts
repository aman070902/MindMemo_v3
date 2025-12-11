import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { docClient } from '../config/dynamo';
import { config } from '../config/env';

const chatRooms = [
  {
    roomId: 'anxiety',
    name: 'Anxiety Support',
    description: 'Share experiences and coping strategies for anxiety',
    createdAt: new Date().toISOString(),
  },
  {
    roomId: 'depression',
    name: 'Depression Support',
    description: 'A safe space to discuss depression and find support',
    createdAt: new Date().toISOString(),
  },
  {
    roomId: 'exam-stress',
    name: 'Exam Stress',
    description: 'Tips and support for managing exam-related stress',
    createdAt: new Date().toISOString(),
  },
  {
    roomId: 'panic-attacks',
    name: 'Panic Attacks',
    description: 'Understanding and managing panic attacks',
    createdAt: new Date().toISOString(),
  },
  {
    roomId: 'general',
    name: 'General Support',
    description: 'General mental health discussions and peer support',
    createdAt: new Date().toISOString(),
  },
];

async function seedChatRooms() {
  console.log('Seeding chat rooms...\n');

  for (const room of chatRooms) {
    try {
      await docClient.send(
        new PutCommand({
          TableName: config.tables.chatRooms,
          Item: room,
        })
      );
      console.log(`✓ Seeded room: ${room.name} (${room.roomId})`);
    } catch (error: any) {
      console.error(`✗ Error seeding room ${room.roomId}:`, error.message);
    }
  }

  console.log('\n✅ Chat rooms seeded successfully!');
}

seedChatRooms()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  });
