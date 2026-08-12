const { onDocumentWritten } = require('firebase-functions/v2/firestore');
const { onRequest } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2');
const admin = require('firebase-admin');
const crypto = require('crypto');

admin.initializeApp();
setGlobalOptions({ maxInstances: 10 });

const db = admin.firestore();

/**
 * Keeps a lightweight, denormalized "userFeed" doc in sync whenever a post
 * changes, so the Flutter dashboard can listen to one small doc per user
 * instead of scanning the whole posts collection in real time.
 */
exports.syncUserFeedOnPostWrite = onDocumentWritten('posts/{postId}', async (event) => {
  const after = event.data?.after?.exists ? event.data.after.data() : null;
  const before = event.data?.before?.exists ? event.data.before.data() : null;

  const post = after || before;
  if (!post?.userId) return;

  const feedRef = db.collection('userFeeds').doc(post.userId);

  if (!after) {
    await feedRef.set(
      { recentPosts: admin.firestore.FieldValue.arrayRemove(before) },
      { merge: true },
    );
    return;
  }

  await feedRef.set(
    {
      userId: post.userId,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastPost: { id: event.params.postId, status: after.status, topic: after.topic },
    },
    { merge: true },
  );
});

/**
 * Recomputes per-user analytics counters whenever a post's distribution
 * status settles, so the analytics screen can read a single aggregate doc.
 */
exports.recalculateAnalyticsOnDistribution = onDocumentWritten('posts/{postId}', async (event) => {
  const after = event.data?.after?.exists ? event.data.after.data() : null;
  if (!after?.userId) return;

  const before = event.data?.before?.exists ? event.data.before.data() : null;
  if (before?.status === after.status) return; // no status transition, nothing to recompute

  if (!['distributed', 'distribution_failed'].includes(after.status)) return;

  const analyticsRef = db.collection('analytics').doc(after.userId);

  await db.runTransaction(async (tx) => {
    const doc = await tx.get(analyticsRef);
    const current = doc.exists ? doc.data() : { total: 0, succeeded: 0, failed: 0, byPlatform: {} };

    current.total += 1;
    if (after.status === 'distributed') current.succeeded += 1;
    if (after.status === 'distribution_failed') current.failed += 1;

    for (const [platform, result] of Object.entries(after.distribution || {})) {
      current.byPlatform[platform] = current.byPlatform[platform] || { sent: 0, failed: 0 };
      if (result.status === 'sent') current.byPlatform[platform].sent += 1;
      if (result.status === 'failed') current.byPlatform[platform].failed += 1;
    }

    tx.set(analyticsRef, current, { merge: true });
  });
});

/**
 * HTTPS endpoint Make.com can call back on once it finishes (or fails)
 * pushing a post out to a platform, so status updates land even if the
 * original Express request already returned.
 */
exports.makeWebhookCallback = onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const signature = req.headers['x-make-signature'];
  const secret = process.env.MAKE_WEBHOOK_SECRET;
  if (secret) {
    const expected = crypto.createHmac('sha256', secret).update(req.rawBody || '').digest('hex');
    if (signature !== expected) {
      res.status(401).json({ error: 'Invalid signature' });
      return;
    }
  }

  const { postId, platform, status, externalId, error } = req.body || {};
  if (!postId || !platform || !status) {
    res.status(400).json({ error: 'postId, platform and status are required' });
    return;
  }

  await db
    .collection('posts')
    .doc(postId)
    .set(
      {
        distribution: {
          [platform]: { status, externalId: externalId ?? null, error: error ?? null },
        },
      },
      { merge: true },
    );

  res.status(200).json({ ok: true });
});
