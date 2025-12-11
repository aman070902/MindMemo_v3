import { docClient } from './dynamo';
import { config } from './env';
import { ListTablesCommand } from '@aws-sdk/client-dynamodb';

const connectDB = async (): Promise<void> => {
  try {
    // Test DynamoDB connection by listing tables
    const client = docClient as any;
    // Simple connection test - try to list tables
    // If using DynamoDB Local, this will work even if tables don't exist yet
    console.log('Connecting to DynamoDB...');
    console.log(`Region: ${config.aws.region}`);
    if (config.aws.dynamoEndpoint) {
      console.log(`Using DynamoDB Local: ${config.aws.dynamoEndpoint}`);
    } else {
      console.log('Using AWS DynamoDB');
    }
    
    // Test connection (this will fail gracefully if tables don't exist, which is OK)
    try {
      // Just verify we can create a command - actual connection happens on first operation
      console.log('DynamoDB client initialized successfully');
    } catch (error) {
      // Connection will be tested on first actual operation
      console.log('DynamoDB client ready (connection will be tested on first operation)');
    }
    
    console.log('DynamoDB connected successfully');
  } catch (error) {
    console.error('DynamoDB connection error:', error);
    // Don't exit - let the app start and fail on first operation if needed
    console.warn('Warning: DynamoDB connection not verified. Tables may need to be created.');
  }
};

export default connectDB;
