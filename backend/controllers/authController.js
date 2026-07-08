import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// Generate JWT token and set in HttpOnly cookie
const sendTokenCookie = (res, userId) => {
  const secret = process.env.JWT_SECRET;
  const token = jwt.sign({ id: userId }, secret, {
    expiresIn: '1d'
  });

  const isProd = process.env.NODE_ENV === 'production';
  const cookieName = isProd ? '__Secure-auth' : 'auth_token';

  res.cookie(cookieName, token, {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: 24 * 60 * 60 * 1000 // 1 day
  });
};

/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Input Validation
    if (!username || typeof username !== 'string' || username.trim().length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 characters long' });
    }
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Email is required' });
    }
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }
    if (!password || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ username: cleanUsername }, { email: cleanEmail }] 
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Username or Email is already registered' });
    }

    // Create and save new user (pre-save middleware hashes password automatically)
    const newUser = new User({
      username: cleanUsername,
      email: cleanEmail,
      password
    });
    await newUser.save();

    // Issue session cookie
    sendTokenCookie(res, newUser._id);

    return res.status(201).json({
      success: true,
      user: {
        _id: newUser._id,
        username: newUser.username,
        email: newUser.email
      }
    });

  } catch (error) {
    console.error('Error in register:', error);
    return res.status(500).json({ error: 'Failed to create user account. Please try again.' });
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
export const login = async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body;

    // Validate request inputs
    if (!emailOrUsername || typeof emailOrUsername !== 'string') {
      return res.status(400).json({ error: 'Username or Email is required' });
    }
    if (!password || typeof password !== 'string') {
      return res.status(400).json({ error: 'Password is required' });
    }

    const cleanIdentity = emailOrUsername.trim();

    // Find user by either username or email
    const user = await User.findOne({
      $or: [
        { email: cleanIdentity.toLowerCase() },
        { username: cleanIdentity }
      ]
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    // Verify hashed password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    // Issue session cookie
    sendTokenCookie(res, user._id);

    return res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Error in login:', error);
    return res.status(500).json({ error: 'Failed to log in. Please try again.' });
  }
};

/**
 * Logout user (clears auth cookie)
 * POST /api/auth/logout
 */
export const logout = async (req, res) => {
  try {
    const isProd = process.env.NODE_ENV === 'production';
    const cookieName = isProd ? '__Secure-auth' : 'auth_token';

    res.clearCookie(cookieName, {
      httpOnly: true,
      sameSite: isProd ? 'none' : 'lax',
      secure: isProd
    });

    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Error in logout:', error);
    return res.status(500).json({ error: 'Failed to log out.' });
  }
};

/**
 * Verify session check
 * GET /api/auth/me
 */
export const getMe = async (req, res) => {
  try {
    // If authMiddleware successfully verified the user and attached to req.user
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized session' });
    }

    return res.status(200).json({
      success: true,
      user: {
        _id: req.user._id,
        username: req.user.username,
        email: req.user.email
      }
    });
  } catch (error) {
    console.error('Error in getMe:', error);
    return res.status(500).json({ error: 'Failed to retrieve profile.' });
  }
};
