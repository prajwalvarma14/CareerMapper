/**
 * Shared Groq API helper with automatic key rotation.
 * 
 * Add as many API keys as you want to the GROQ_API_KEYS array below.
 * If a request fails with a rate limit (429) or auth error (401/403),
 * it automatically retries with the next key in the list.
 */

const GROQ_API_KEYS = [
  process.env.GROQ_API_KEY,
  process.env.VITE_GROQ_API_KEY,
].filter(Boolean);

if (GROQ_API_KEYS.length === 0) {
  console.warn('[Career Compass] No GROQ_API_KEY found in environment variables. AI features will not work.');
}

// Track which key to try first (rotates on failure)
let currentKeyIndex = 0;

/**
 * Call the Groq API with automatic key fallback.
 * 
 * @param {Object} options
 * @param {Array} options.messages - Chat messages array [{role, content}]
 * @param {string} [options.model] - Model name (default: llama-3.3-70b-versatile)
 * @param {number} [options.temperature] - Temperature (default: 0.7)
 * @param {number} [options.max_tokens] - Max tokens (default: 1500)
 * @returns {Promise<string>} The raw content string from the AI response
 */
export async function callGroq({
  messages,
  model = 'llama-3.3-70b-versatile',
  temperature = 0.7,
  max_tokens = 1500,
}) {
  if (GROQ_API_KEYS.length === 0) {
    throw new Error('No Groq API keys configured. Set GROQ_API_KEY in your environment.');
  }

  const totalKeys = GROQ_API_KEYS.length;
  let lastError = null;

  for (let attempt = 0; attempt < totalKeys; attempt++) {
    const keyIndex = (currentKeyIndex + attempt) % totalKeys;
    const apiKey = GROQ_API_KEYS[keyIndex];

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature,
          max_tokens,
          response_format: { type: 'json_object' },
        }),
      });

      // Rate limited or auth failed — try the next key
      if (response.status === 429 || response.status === 401 || response.status === 403) {
        const errorText = await response.text();
        console.warn(`Groq key #${keyIndex + 1} failed (${response.status}): ${errorText.substring(0, 200)}`);
        lastError = new Error(`Key #${keyIndex + 1}: ${response.status} - ${errorText.substring(0, 200)}`);

        // Move to the next key for future requests
        currentKeyIndex = (keyIndex + 1) % totalKeys;
        continue;
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Groq API error (${response.status}): ${errorText}`);
      }

      // Success — remember this key works
      currentKeyIndex = keyIndex;

      const data = await response.json();
      return data.choices[0]?.message?.content || '';
    } catch (error) {
      // Network errors — try next key
      if (error.message?.includes('Groq API error')) {
        throw error; // Non-rate-limit API errors should not retry
      }
      console.warn(`Groq key #${keyIndex + 1} network error:`, error.message);
      lastError = error;
      currentKeyIndex = (keyIndex + 1) % totalKeys;
    }
  }

  throw lastError || new Error('All Groq API keys exhausted');
}

/**
 * Parse JSON from AI response content (handles markdown code blocks too).
 */
export function parseJsonResponse(content) {
  if (!content || typeof content !== 'string') {
    return { raw: content || '' };
  }
  try {
    // First, try direct parse (most common with json_object mode)
    return JSON.parse(content);
  } catch {
    // Fallback: extract JSON from markdown code blocks or surrounding text
    try {
      // Remove markdown code fences if present
      const cleaned = content.replace(/```(?:json)?\s*/g, '').replace(/```\s*/g, '');
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch {
      // Final fallback
    }
    return { raw: content };
  }
}
