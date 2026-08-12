const express = require('express');
const { getFirestore } = require('../config/firebase');
const { ApiError } = require('../middleware/errorHandler');

const router = express.Router();

// GET /api/analytics?from=ISO&to=ISO&platform=twitter
router.get('/', async (req, res, next) => {
  try {
    const db = getFirestore();
    if (!db) {
      throw new ApiError(404, 'Analytics storage not configured');
    }

    const { from, to, platform } = req.query;
    let query = db.collection('posts').where('status', 'in', ['distributed', 'distribution_failed']);

    if (from) query = query.where('distributedAt', '>=', from);
    if (to) query = query.where('distributedAt', '<=', to);

    const snapshot = await query.get();

    const posts = snapshot.docs
      .map((doc) => doc.data())
      .filter((post) => !platform || (post.distribution && post.distribution[platform]));

    const summary = posts.reduce(
      (acc, post) => {
        acc.total += 1;
        if (post.status === 'distributed') acc.succeeded += 1;
        if (post.status === 'distribution_failed') acc.failed += 1;
        return acc;
      },
      { total: 0, succeeded: 0, failed: 0 },
    );

    res.json({ summary, posts });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
