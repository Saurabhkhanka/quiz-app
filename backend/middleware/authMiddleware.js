import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import crypto from 'crypto';

export const protect = async (req, res, next) => {
  try {
    const isProd = process.env.NODE_ENV === 'production';
    const cookieName = isProd ? '__Secure-auth' : 'auth_token';

    let token = null;
    if (req.cookies && req.cookies[cookieName]) {
      token = req.cookies[cookieName];
    }

    if (!token) {
      return res.status(401).json({ error: 'Not authorized, login required' });
    }

    // Verify token
    let decoded;
    try {
      const secret = process.env.JWT_SECRET;
      decoded = jwt.verify(token, secret);
    } catch (err) {
      return res.status(401).json({ error: 'Session expired or invalid, please login again' });
    }

    // Get user from database (excluding password hash)
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ error: 'User not found in system' });
    }

    // Attach user payload to request
    req.user = user;
    next();
  } catch (error) {
    console.error('Error in auth middleware:', error);
    return res.status(401).json({ error: 'Authentication failed' });
  }
};
