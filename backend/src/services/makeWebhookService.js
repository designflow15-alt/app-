const axios = require('axios');
const { ApiError } = require('../middleware/errorHandler');

const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 500;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Send optimized post content to the configured Make.com scenario webhook,
 * which fans it out to the actual social platforms.
 * @param {{postId: string, platforms: Object}} params platforms: map of platform -> {content, hashtags}
 * @returns {Promise<{status: string, results: Object}>}
 */
async function distributeToMake({ postId, platforms }) {
  const webhookUrl = process.env.MAKE_WEBHOOK_URL;
  if (!webhookUrl) {
    throw new ApiError(500, 'MAKE_WEBHOOK_URL is not configured');
  }

  const results = {};
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await axios.post(
        webhookUrl,
        { postId, platforms },
        { timeout: 10000 },
      );

      for (const platform of Object.keys(platforms)) {
        results[platform] = { status: 'sent', response: response.data?.[platform] ?? null };
      }

      return { status: 'success', results };
    } catch (err) {
      lastError = err;
      if (attempt < MAX_ATTEMPTS) {
        await sleep(RETRY_DELAY_MS * attempt);
      }
    }
  }

  for (const platform of Object.keys(platforms)) {
    results[platform] = { status: 'failed', error: lastError.message };
  }

  return { status: 'failed', results, error: lastError.message };
}

module.exports = { distributeToMake };
