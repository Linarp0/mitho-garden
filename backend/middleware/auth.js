import jwt from 'jsonwebtoken';
import config from '../config/config.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const decoded = jwt.verify(token, config.jwtSecret);
    req.userId = decoded.id;
    req.userEmail = decoded.email;
    req.userRole = decoded.role;

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid token',
      error: error.message
    });
  }
};

// Like `authenticate`, but never rejects the request — it just attaches
// req.userId when a valid token is present. Used for endpoints (like
// recommendations) that should work for guests AND give logged-in users
// a personalized result.
export const optionalAuthenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return next();

    const decoded = jwt.verify(token, config.jwtSecret);
    req.userId = decoded.id;
    req.userEmail = decoded.email;
    req.userRole = decoded.role;
  } catch (error) {
    // Invalid/expired token on an optional route: proceed as a guest
    // rather than blocking the request.
  }
  next();
};

export const authorize = (allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        message: `Only ${allowedRoles.join(', ')} can access this resource`
      });
    }
    next();
  };
};
