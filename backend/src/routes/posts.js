const express = require('express');
const { randomUUID } = require('crypto');
const { optimizePost } = require('../services/claudeService');
const { distributeToMake } = require('../services/makeWebhookService');
const { getFirestore } = require('../config/firebase');
const { ApiError } = require('../middleware/errorHandler');

const router = express.Router();

function postsCollection() {
  const db = getFirestore();
  return db ? db.collection('posts') : null;
}

// POST /api/posts/create - store a draft post
router.post('/create', async (req, res, next) => {
  try {
    const { topic, tone, platforms } = req.body;

    if (!topic || !Array.isArray(platforms) || platforms.length === 0) {
      throw new ApiError(400, 'topic and a non-empty platforms array are required');
    }

    const post = {
      id: randomUUID(),
      userId: req.user?.uid ?? null,
      topic,
      tone: tone || 'friendly',
      platforms,
      status: 'draft',
      createdAt: new Date().toISOString(),
    };

    const collection = postsCollection();
    if (collection) {
      await collection.doc(post.id).set(post);
    }

    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
});

// POST /api/posts/optimize - run the draft through Claude to generate per-platform copy
router.post('/optimize', async (req, res, next) => {
  try {
    const { postId, topic, tone, platforms } = req.body;

    if (!topic || !Array.isArray(platforms) || platforms.length === 0) {
      throw new ApiError(400, 'topic and a non-empty platforms array are required');
    }

    const optimized = await optimizePost({ topic, tone, platforms });

    const collection = postsCollection();
    if (collection && postId) {
      await collection.doc(postId).set(
        { optimized, status: 'optimized', optimizedAt: new Date().toISOString() },
        { merge: true },
      );
    }

    res.json({ postId: postId ?? null, optimized });
  } catch (err) {
    next(err);
  }
});

// POST /api/posts/distribute - send optimized content out via Make.com
router.post('/distribute', async (req, res, next) => {
  try {
    const { postId, platforms } = req.body;

    if (!postId || !platforms || typeof platforms !== 'object') {
      throw new ApiError(400, 'postId and a platforms map ({ platform: { content, hashtags } }) are required');
    }

    const distribution = await distributeToMake({ postId, platforms });

    const collection = postsCollection();
    if (collection) {
      await collection.doc(postId).set(
        {
          distribution: distribution.results,
          status: distribution.status === 'success' ? 'distributed' : 'distribution_failed',
          distributedAt: new Date().toISOString(),
        },
        { merge: true },
      );
    }

    const statusCode = distribution.status === 'success' ? 200 : 502;
    res.status(statusCode).json({ postId, ...distribution });
  } catch (err) {
    next(err);
  }
});

// GET /api/posts/:id
router.get('/:id', async (req, res, next) => {
  try {
    const collection = postsCollection();
    if (!collection) {
      throw new ApiError(404, 'Post storage not configured');
    }

    const doc = await collection.doc(req.params.id).get();
    if (!doc.exists) {
      throw new ApiError(404, `Post ${req.params.id} not found`);
    }

    res.json({ post: doc.data() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
