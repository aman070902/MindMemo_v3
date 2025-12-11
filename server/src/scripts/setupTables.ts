import { DynamoDBClient, CreateTableCommand, ListTablesCommand } from '@aws-sdk/client-dynamodb';
import { config } from '../config/env';

const client = new DynamoDBClient({
  region: config.aws.region,
  endpoint: config.aws.dynamoEndpoint,
  credentials: config.aws.dynamoEndpoint
    ? {
        accessKeyId: 'local',
        secretAccessKey: 'local',
      }
    : undefined,
});

async function createTableIfNotExists(tableName: string, command: CreateTableCommand) {
  try {
    // Check if table exists
    const tables = await client.send(new ListTablesCommand({}));
    if (tables.TableNames?.includes(tableName)) {
      console.log(`✓ Table "${tableName}" already exists`);
      return;
    }

    // Create table
    await client.send(command);
    console.log(`✓ Created table "${tableName}"`);
  } catch (error: any) {
    if (error.name === 'ResourceInUseException') {
      console.log(`✓ Table "${tableName}" already exists`);
    } else {
      console.error(`✗ Error creating table "${tableName}":`, error.message);
      throw error;
    }
  }
}

async function setupTables() {
  console.log('Setting up DynamoDB tables...\n');

  // 1. Users Table
  await createTableIfNotExists(
    config.tables.users,
    new CreateTableCommand({
      TableName: config.tables.users,
      KeySchema: [
        { AttributeName: 'userId', KeyType: 'HASH' }, // Partition key
      ],
      AttributeDefinitions: [
        { AttributeName: 'userId', AttributeType: 'S' },
        { AttributeName: 'email', AttributeType: 'S' },
      ],
      BillingMode: 'PAY_PER_REQUEST', // On-demand pricing
      GlobalSecondaryIndexes: [
        {
          IndexName: 'email-index',
          KeySchema: [
            { AttributeName: 'email', KeyType: 'HASH' },
          ],
          Projection: {
            ProjectionType: 'ALL', // Project all attributes
          },
        },
      ],
    })
  );

  // 2. Posts Table
  await createTableIfNotExists(
    config.tables.posts,
    new CreateTableCommand({
      TableName: config.tables.posts,
      KeySchema: [
        { AttributeName: 'postId', KeyType: 'HASH' }, // Partition key
      ],
      AttributeDefinitions: [
        { AttributeName: 'postId', AttributeType: 'S' },
        { AttributeName: 'userId', AttributeType: 'S' },
        { AttributeName: 'createdAt', AttributeType: 'S' }, // ISO string
      ],
      BillingMode: 'PAY_PER_REQUEST',
      GlobalSecondaryIndexes: [
        {
          IndexName: 'userId-createdAt-index',
          KeySchema: [
            { AttributeName: 'userId', KeyType: 'HASH' },
            { AttributeName: 'createdAt', KeyType: 'RANGE' }, // Sort key
          ],
          Projection: {
            ProjectionType: 'ALL',
          },
        },
      ],
    })
  );

  // 3. ChatRooms Table
  await createTableIfNotExists(
    config.tables.chatRooms,
    new CreateTableCommand({
      TableName: config.tables.chatRooms,
      KeySchema: [
        { AttributeName: 'roomId', KeyType: 'HASH' }, // Partition key
      ],
      AttributeDefinitions: [
        { AttributeName: 'roomId', AttributeType: 'S' },
      ],
      BillingMode: 'PAY_PER_REQUEST',
    })
  );

  // 4. Messages Table
  await createTableIfNotExists(
    config.tables.messages,
    new CreateTableCommand({
      TableName: config.tables.messages,
      KeySchema: [
        { AttributeName: 'roomId', KeyType: 'HASH' }, // Partition key
        { AttributeName: 'timestamp', KeyType: 'RANGE' }, // Sort key (ISO string)
      ],
      AttributeDefinitions: [
        { AttributeName: 'roomId', AttributeType: 'S' },
        { AttributeName: 'timestamp', AttributeType: 'S' },
      ],
      BillingMode: 'PAY_PER_REQUEST',
    })
  );

  // 5. Comments Table
  await createTableIfNotExists(
    config.tables.comments,
    new CreateTableCommand({
      TableName: config.tables.comments,
      KeySchema: [
        { AttributeName: 'commentId', KeyType: 'HASH' }, // Partition key
      ],
      AttributeDefinitions: [
        { AttributeName: 'commentId', AttributeType: 'S' },
        { AttributeName: 'postId', AttributeType: 'S' },
      ],
      BillingMode: 'PAY_PER_REQUEST',
      GlobalSecondaryIndexes: [
        {
          IndexName: 'postId-createdAt-index',
          KeySchema: [
            { AttributeName: 'postId', KeyType: 'HASH' },
          ],
          Projection: {
            ProjectionType: 'ALL',
          },
        },
      ],
    })
  );

  console.log('\n✅ All tables set up successfully!');
}

// Run setup
setupTables()
  .then(() => {
    console.log('\nSetup complete. You can now use the DynamoDB tables.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Setup failed:', error);
    process.exit(1);
  });

