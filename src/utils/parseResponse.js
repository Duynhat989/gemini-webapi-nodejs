/**
 * Parse Gemini API response
 * @param {any} responseData
 * @returns {Object}
 */
function parseResponse(responseData) {
  try {
    // Gemini response structure parsing
    // This is simplified - actual implementation would handle the complex response format

    let text = '';
    const candidates = [];

    if (Array.isArray(responseData)) {
      // Handle array response format
      for (const item of responseData) {
        if (item && typeof item === 'object') {
          if (item.text) {
            text += item.text;
          }
          if (item.candidates) {
            candidates.push(...item.candidates);
          }
        }
      }
    } else if (typeof responseData === 'object') {
      // Handle object response format
      if (responseData.text) {
        text = responseData.text;
      }
      if (responseData.candidates) {
        candidates.push(...responseData.candidates);
      }
    }

    // Extract images if present
    const images = extractImages(responseData);

    return {
      text: text || 'No response text',
      candidates,
      images,
    };
  } catch (error) {
    throw new Error(`Failed to parse response: ${error.message}`);
  }
}

function extractImages(responseData) {
  const images = [];

  try {
    // Look for image URLs in the response
    if (responseData && typeof responseData === 'object') {
      const extractFromObject = (obj) => {
        if (Array.isArray(obj)) {
          obj.forEach(item => extractFromObject(item));
        } else if (typeof obj === 'object' && obj !== null) {
          if (obj.url && typeof obj.url === 'string' && obj.url.includes('image')) {
            images.push(obj.url);
          }
          Object.values(obj).forEach(value => extractFromObject(value));
        }
      };

      extractFromObject(responseData);
    }
  } catch (error) {
    // Silently ignore image extraction errors
  }

  return images;
}

/**
 * Parse streaming response chunk
 * @param {string} chunk
 * @returns {Object|null}
 */
function parseStreamChunk(chunk) {
  try {
    // Parse streaming response chunks
    if (!chunk || chunk.trim() === '') {
      return null;
    }

    // Gemini streaming format parsing
    // This would handle incremental text updates

    if (chunk.includes('text')) {
      return { text: chunk };
    }

    return null;
  } catch (error) {
    return null;
  }
}

module.exports = {
  parseResponse,
  parseStreamChunk,
};