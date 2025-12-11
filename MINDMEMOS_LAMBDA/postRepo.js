"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPost = createPost;
exports.listPosts = listPosts;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamoClient_1 = require("./dynamoClient");
const crypto_1 = __importDefault(require("crypto"));
const POSTS_TABLE = process.env.POSTS_TABLE || 'MindMemosPosts';
async function createPost(params) {
    const now = new Date().toISOString();
    const item = {
        postId: crypto_1.default.randomUUID(),
        userId: params.userId,
        content: params.content,
        tags: params.tags || [],
        upvotes: 0,
        upvotedBy: [],
        createdAt: now,
    };
    const command = new lib_dynamodb_1.PutCommand({
        TableName: POSTS_TABLE,
        Item: item,
        ConditionExpression: 'attribute_not_exists(postId)',
    });
    await dynamoClient_1.docClient.send(command);
    return item;
}
async function listPosts(limit = 50) {
    const command = new lib_dynamodb_1.ScanCommand({
        TableName: POSTS_TABLE,
        Limit: limit,
    });
    const { Items } = await dynamoClient_1.docClient.send(command);
    const posts = Items || [];
    // Sort newest first
    return posts.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}
