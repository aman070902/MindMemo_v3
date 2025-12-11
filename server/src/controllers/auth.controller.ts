import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { generateToken } from '../utils/jwt';
import {
  createUser,
  findByEmailOrUsername,
  verifyPassword,
  findById,
} from '../repositories/userRepo';

// Validation rules
export const registerValidation = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

export const loginValidation = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const register = async (req: Request, res: Response) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, email, password } = req.body;

    // Check if user already exists
    const existingUser = await findByEmailOrUsername(email, username);
    if (existingUser) {
      return res.status(400).json({
        message: 'User with this username or email already exists',
      });
    }

    // Create new user
    const user = await createUser({
      username,
      email,
      password,
    });

    // Generate token
    const token = generateToken(user);

    // Return user data (without password)
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.userId,
        username: user.username,
        email: user.email,
        tokens: user.tokens,
        xp: user.xp,
        level: user.level,
        badge: user.badge,
      },
    });
  } catch (error: any) {
    console.error('Register error:', error);
    res.status(500).json({
      message: error.message || 'Error registering user',
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;

    // Find user by username or email
    const user = await findByEmailOrUsername(username, username);
    if (!user) {
      return res.status(401).json({
        message: 'Invalid username or password',
      });
    }

    // Check password
    const isPasswordValid = await verifyPassword(user, password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid username or password',
      });
    }

    // Generate token
    const token = generateToken(user);

    // Return user data (without password)
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.userId,
        username: user.username,
        email: user.email,
        tokens: user.tokens,
        xp: user.xp,
        level: user.level,
        badge: user.badge,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({
      message: error.message || 'Error logging in',
    });
  }
};

export const logout = async (req: Request, res: Response) => {
  // Since we're using JWT, logout is handled on the client side
  // by removing the token. This endpoint is here for completeness.
  res.json({
    message: 'Logout successful',
  });
};

export const getMe = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const user = await findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      user: {
        id: user.userId,
        username: user.username,
        email: user.email,
        tokens: user.tokens,
        xp: user.xp,
        level: user.level,
        badge: user.badge,
        createdAt: user.createdAt,
      },
    });
  } catch (error: any) {
    console.error('Get me error:', error);
    res.status(500).json({
      message: error.message || 'Error fetching user data',
    });
  }
};
