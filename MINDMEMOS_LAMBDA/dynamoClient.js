"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.docClient = void 0;
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const REGION = process.env.AWS_REGION || 'us-east-1';
// Base DynamoDB client
const baseClient = new client_dynamodb_1.DynamoDBClient({
    region: REGION,
});
// Document client with sensible defaults for Lambda
exports.docClient = lib_dynamodb_1.DynamoDBDocumentClient.from(baseClient, {
    marshallOptions: {
        convertEmptyValues: true,
        removeUndefinedValues: true,
    },
});
exports.default = exports.docClient;
