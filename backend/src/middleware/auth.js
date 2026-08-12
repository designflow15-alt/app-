const { getFirebaseApp } = require('../config/firebase');
const { ApiError } = require('./errorHandler');

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new ApiError(401, 'Missing or malformed Authorization header');
    }

    const app = getFirebaseApp();
    if (!app) {
      // Firebase not configured (e.g. local dev without credentials) - allow through with a stub user.
      req.user = { uid: 'local-dev-user' };
      return next();
    }

    const decoded = await app.auth().verifyIdToken(token);
    req.user = { uid: decoded.uid, email: decoded.email };
    next();
  } catch (err) {
    if (err instanceof ApiError) return next(err);
    next(new ApiError(401, 'Invalid or expired authentication token'));
  }
}

module.exports = { requireAuth };
