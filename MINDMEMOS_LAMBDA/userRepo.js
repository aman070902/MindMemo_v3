"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserByEmail = getUserByEmail;
exports.getUserById = getUserById;
exports.createUser = createUser;
exports.verifyPassword = verifyPassword;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamoClient_1 = require("./dynamoClient");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
const USERS_TABLE = process.env.USERS_TABLE || 'MindMemosUsers';
const EMAIL_INDEX = 'email-index';
async function getUserByEmail(email) {
    const command = new lib_dynamodb_1.QueryCommand({
        TableName: USERS_TABLE,
        IndexName: EMAIL_INDEX,
        KeyConditionExpression: 'email = :email',
        ExpressionAttributeValues: {
            ':email': email.toLowerCase(),
        },
        Limit: 1,
    });
    const { Items } = await dynamoClient_1.docClient.send(command);
    return Items?.[0] || null;
}
async function getUserById(userId) {
    const command = new lib_dynamodb_1.GetCommand({
        TableName: USERS_TABLE,
        Key: { userId },
    });
    const { Item } = await dynamoClient_1.docClient.send(command);
    return Item || null;
}
async function createUser(params) {
    const now = new Date().toISOString();
    const passwordHash = await bcryptjs_1.default.hash(params.password, 10);
    const item = {
        userId: crypto_1.default.randomUUID(),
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
    const command = new lib_dynamodb_1.PutCommand({
        TableName: USERS_TABLE,
        Item: item,
        ConditionExpression: 'attribute_not_exists(userId)',
    });
    await dynamoClient_1.docClient.send(command);
    return item;
}
async function verifyPassword(user, password) {
    return bcryptjs_1.default.compare(password, user.passwordHash);
}
