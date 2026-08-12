const Anthropic = require('@anthropic-ai/sdk');
const { ApiError } = require('../middleware/errorHandler');

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5';

const PLATFORM_GUIDANCE = {
  twitter: 'Max 280 characters. Punchy, conversational, 1-2 relevant hashtags.',
  instagram: 'Engaging caption, up to 3 short paragraphs, 3-5 relevant hashtags at the end.',
  linkedin: 'Professional tone, 2-4 short paragraphs, no hashtag spam (0-3 hashtags).',
  facebook: 'Friendly and conversational, up to 2 paragraphs, minimal hashtags.',
  tiktok: 'Short, high-energy hook in the first line, casual tone, 3-5 trending-style hashtags.',
};

let client = null;
function getClient() {
  if (client) return client;
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new ApiError(500, 'ANTHROPIC_API_KEY is not configured');
  }
  client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

function buildPrompt({ topic, tone, platforms }) {
  const platformList = platforms
    .map((p) => `- ${p}: ${PLATFORM_GUIDANCE[p] || 'Use general social media best practices.'}`)
    .join('\n');

  return `You are a social media copywriter. Write a post about the following topic, tailored to each platform listed below, in a "${tone}" tone.

Topic: ${topic}

Platforms and their constraints:
${platformList}

Respond with ONLY a JSON object (no markdown fences, no commentary) shaped like:
{
  "platform_key": { "content": "the post copy", "hashtags": ["tag1", "tag2"] },
  ...
}
Include one key per platform listed above, using the exact platform key given.`;
}

function parseModelJson(rawText) {
  const trimmed = rawText.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  const jsonText = jsonMatch ? jsonMatch[0] : trimmed;

  try {
    return JSON.parse(jsonText);
  } catch (err) {
    throw new ApiError(502, 'Claude returned a response that could not be parsed as JSON', {
      raw: rawText,
    });
  }
}

/**
 * Generate/optimize post copy for one or more platforms via Claude.
 * @param {{topic: string, tone: string, platforms: string[]}} params
 * @returns {Promise<Object>} map of platform -> { content, hashtags }
 */
async function optimizePost({ topic, tone = 'friendly', platforms }) {
  if (!topic || !Array.isArray(platforms) || platforms.length === 0) {
    throw new ApiError(400, 'topic and a non-empty platforms array are required');
  }

  const anthropic = getClient();

  let response;
  try {
    response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1500,
      messages: [{ role: 'user', content: buildPrompt({ topic, tone, platforms }) }],
    });
  } catch (err) {
    throw new ApiError(502, `Claude API request failed: ${err.message}`);
  }

  const textBlock = response.content.find((block) => block.type === 'text');
  if (!textBlock) {
    throw new ApiError(502, 'Claude returned no text content');
  }

  return parseModelJson(textBlock.text);
}

module.exports = { optimizePost, PLATFORM_GUIDANCE };
