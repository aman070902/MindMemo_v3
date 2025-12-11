"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
// Lambda HTTP API for MindMemos (Function URL, payload v2.0)
require("./dynamoClient");
const userRepo_1 = require("./userRepo");
const auth_1 = require("./auth");
const postRepo_1 = require("./postRepo");
const defaultHeaders = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'OPTIONS,GET,POST,PUT,DELETE',
};
function jsonResponse(statusCode, data) {
    return {
        statusCode,
        headers: defaultHeaders,
        body: JSON.stringify(data),
    };
}
function parseBody(body) {
    if (!body)
        return {};
    try {
        return JSON.parse(body);
    }
    catch {
        return {};
    }
}
const handler = async (event) => {
    console.log('=== LAMBDA HANDLER CALLED ===');
    console.log('Event:', JSON.stringify(event, null, 2));
    const path = event.rawPath || '/';
    const method = (event.requestContext?.http?.method || 'GET').toUpperCase();
    const headers = event.headers || {};
    console.log(`Processing: ${method} ${path}`);
    // CORS preflight
    if (method === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: defaultHeaders,
            body: '',
        };
    }
    try {
        // Health
        const isHealth = method === 'GET' &&
            (path === '/health' || path === '/api/health' || path.endsWith('/health'));
        if (isHealth) {
            return jsonResponse(200, { ok: true, service: 'MindMemos Lambda', region: process.env.AWS_REGION || 'us-east-1' });
        }
        // Auth: Register
        if (method === 'POST' && path === '/auth/register') {
            const body = parseBody(event.body);
            const { email, username, password } = body;
            if (!email || !username || !password) {
                return jsonResponse(400, { message: 'email, username, password are required' });
            }
            const user = await (0, userRepo_1.createUser)({ email, username, password });
            const token = (0, auth_1.signToken)(user);
            return jsonResponse(201, {
                token,
                user: {
                    userId: user.userId,
                    email: user.email,
                    username: user.username,
                },
            });
        }
        // Auth: Login
        if (method === 'POST' && path === '/auth/login') {
            const body = parseBody(event.body);
            const { email, password } = body;
            if (!email || !password) {
                return jsonResponse(400, { message: 'email and password are required' });
            }
            const user = await (0, userRepo_1.getUserByEmail)(email);
            if (!user) {
                return jsonResponse(401, { message: 'Invalid credentials' });
            }
            const valid = await (0, userRepo_1.verifyPassword)(user, password);
            if (!valid) {
                return jsonResponse(401, { message: 'Invalid credentials' });
            }
            const token = (0, auth_1.signToken)(user);
            return jsonResponse(200, {
                token,
                user: {
                    userId: user.userId,
                    email: user.email,
                    username: user.username,
                },
            });
        }
        // Auth: Me
        if (method === 'GET' && path === '/auth/me') {
            try {
                const payload = (0, auth_1.getUserFromAuthHeader)(headers['authorization'] || headers['Authorization']);
                const user = await (0, userRepo_1.getUserById)(payload.userId);
                if (!user)
                    return jsonResponse(404, { message: 'User not found' });
                return jsonResponse(200, {
                    user: {
                        userId: user.userId,
                        email: user.email,
                        username: user.username,
                    },
                });
            }
            catch (err) {
                return jsonResponse(401, { message: 'Unauthorized' });
            }
        }
        // Posts: Create (auth required)
        if (method === 'POST' && path === '/posts') {
            let payload;
            try {
                payload = (0, auth_1.getUserFromAuthHeader)(headers['authorization'] || headers['Authorization']);
            }
            catch {
                return jsonResponse(401, { message: 'Unauthorized' });
            }
            const body = parseBody(event.body);
            const { content, tags } = body;
            if (!content) {
                return jsonResponse(400, { message: 'content is required' });
            }
            const post = await (0, postRepo_1.createPost)({
                userId: payload.userId,
                content,
                tags: Array.isArray(tags) ? tags : [],
            });
            return jsonResponse(201, { post });
        }
        // Posts: List (public)
        if (method === 'GET' && path === '/posts') {
            const posts = await (0, postRepo_1.listPosts)();
            return jsonResponse(200, { posts });
        }
        // Not found
        return jsonResponse(404, { message: 'Not found' });
    }
    catch (error) {
        console.error('Unhandled error', error);
        return jsonResponse(500, { message: 'Internal server error' });
    }
};
exports.handler = handler;
