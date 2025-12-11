import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { config } from './env';

// Create DynamoDB client
const client = new DynamoDBClient({
  region: config.aws.region,
  endpoint: config.aws.dynamoEndpoint, // For DynamoDB Local, set to http://localhost:8000
  credentials: config.aws.dynamoEndpoint
    ? {
        // For local development with DynamoDB Local
        accessKeyId: 'local',
        secretAccessKey: 'local',
      }
    : config.aws.accessKeyId && config.aws.secretAccessKey
    ? {
        // For explicit credentials (not recommended for production - use IAM roles)
        accessKeyId: config.aws.accessKeyId,
        secretAccessKey: config.aws.secretAccessKey,
      }
    : undefined, // Use IAM role credentials (recommended for production)
});

// Create DynamoDB Document Client for easier operations
export const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
});

export default docClient;


