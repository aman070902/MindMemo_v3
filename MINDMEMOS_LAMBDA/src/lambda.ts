// Lambda HTTP API for MindMemos (Function URL, payload v2.0)
import './dynamoClient';
import { createUser, getUserByEmail, getUserById, verifyPassword } from './userRepo';
import { signToken, getUserFromAuthHeader } from './auth';
import { createPost, listPosts } from './postRepo';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS';

interface LambdaEventV2 {
  rawPath?: string;
  body?: string | null;
  headers?: Record<string, string | undefined>;
  requestContext?: {
    http?: {
      method?: HttpMethod;
    };
  };
}

interface LambdaResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

const defaultHeaders: Record<string, string> = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': 'OPTIONS,GET,POST,PUT,DELETE',
};

function jsonResponse(statusCode: number, data: unknown): LambdaResponse {
  return {
    statusCode,
    headers: defaultHeaders,
    body: JSON.stringify(data),
  };
}

function parseBody(body?: string | null): any {
  if (!body) return {};
  try {
    return JSON.parse(body);
  } catch (err) {
    console.warn('Failed to parse JSON body:', err);
    return {};
  }
}

export const handler = async (event: LambdaEventV2): Promise<LambdaResponse> => {
  console.log('=== LAMBDA HANDLER CALLED ===');
  console.log('Event:', JSON.stringify(event, null, 2));

  const path = event.rawPath || '/';
  const method = (event.requestContext?.http?.method || 'GET').toUpperCase() as HttpMethod;
  const headers = event.headers || {};

  console.log(`Processing: ${method} ${path}`);

  console.log('Env snapshot:', {
    region: process.env.AWS_REGION,
    POSTS_TABLE: process.env.POSTS_TABLE,
    USERS_TABLE: process.env.USERS_TABLE,
    JWT_SECRET: process.env.JWT_SECRET ? 'set' : 'missing',
  });

  // CORS preflight
  if (method === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: defaultHeaders,
      body: '',
    };
  }

  try {
    // ===== HEALTH =====
    const isHealth =
      method === 'GET' &&
      (path === '/health' || path === '/api/health' || path.endsWith('/health'));

    if (isHealth) {
      console.log('Health check hit');
      return jsonResponse(200, {
        ok: true,
        service: 'MindMemos Lambda',
        region: process.env.AWS_REGION,
        env: {
          POSTS_TABLE: process.env.POSTS_TABLE ?? null,
          USERS_TABLE: process.env.USERS_TABLE ?? null,
          JWT_SECRET: process.env.JWT_SECRET ? 'set' : 'missing',
        },
      });
    }

    // ===== AUTH: REGISTER =====
    if (method === 'POST' && path === '/auth/register') {
      const body = parseBody(event.body);
      const { email, username, password } = body;
      if (!email || !username || !password) {
        return jsonResponse(400, { message: 'email, username, password are required' });
      }

      const user = await createUser({ email, username, password });
      const token = signToken(user);

      return jsonResponse(201, {
        token,
        user: {
          userId: user.userId,
          email: user.email,
          username: user.username,
        },
      });
    }

    // ===== AUTH: LOGIN =====
    if (method === 'POST' && path === '/auth/login') {
      const body = parseBody(event.body);
      const { email, password } = body;
      if (!email || !password) {
        return jsonResponse(400, { message: 'email and password are required' });
      }

      const user = await getUserByEmail(email);
      if (!user) {
        return jsonResponse(401, { message: 'Invalid credentials' });
      }

      const valid = await verifyPassword(user, password);
      if (!valid) {
        return jsonResponse(401, { message: 'Invalid credentials' });
      }

      const token = signToken(user);

      return jsonResponse(200, {
        token,
        user: {
          userId: user.userId,
          email: user.email,
          username: user.username,
        },
      });
    }

    // ===== AUTH: ME =====
    if (method === 'GET' && path === '/auth/me') {
      try {
        const authHeader = headers['authorization'] || headers['Authorization'];
        const payload = getUserFromAuthHeader(authHeader);
        const user = await getUserById(payload.userId);
        if (!user) return jsonResponse(404, { message: 'User not found' });

        return jsonResponse(200, {
          user: {
            userId: user.userId,
            email: user.email,
            username: user.username,
          },
        });
      } catch (err) {
        console.warn('/auth/me unauthorized:', err);
        return jsonResponse(401, { message: 'Unauthorized' });
      }
    }

    // ===== POSTS: CREATE (AUTH REQUIRED) =====
    if (method === 'POST' && path === '/posts') {
      let payload: any;
      try {
        const authHeader = headers['authorization'] || headers['Authorization'];
        payload = getUserFromAuthHeader(authHeader);
      } catch (err) {
        console.warn('Create /posts unauthorized:', err);
        return jsonResponse(401, { message: 'Unauthorized' });
      }

      const body = parseBody(event.body);
      const { content, tags } = body;
      if (!content) {
        return jsonResponse(400, { message: 'content is required' });
      }

      const post = await createPost({
        userId: payload.userId,
        content,
        tags: Array.isArray(tags) ? tags : [],
      });

      return jsonResponse(201, { post });
    }

    // ===== POSTS: LIST (PUBLIC) =====
    if (method === 'GET' && path === '/posts') {
      console.log('GET /posts using table:', process.env.POSTS_TABLE);
      try {
        const posts = await listPosts();
        return jsonResponse(200, { posts });
      } catch (err: any) {
        console.error('Error in listPosts:', err);
        const msg = err?.message ?? String(err);
        return jsonResponse(500, {
          message: 'Internal server error in /posts',
          error: msg,
          env: {
            region: process.env.AWS_REGION,
            POSTS_TABLE: process.env.POSTS_TABLE ?? null,
          },
        });
      }
    }

    // ===== NOT FOUND =====
    console.warn('No route matched for', method, path);
    return jsonResponse(404, { message: 'Not found' });
  } catch (error: any) {
    console.error('Unhandled error', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error('Error details:', { errorMessage, errorStack });

    // While debugging, always include error message
    return jsonResponse(500, {
      message: 'Internal server error',
      error: errorMessage,
    });
  }
};