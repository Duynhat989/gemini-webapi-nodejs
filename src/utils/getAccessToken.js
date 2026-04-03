const axios = require('axios');
const { CookieJar } = require('tough-cookie');
const { wrapper } = require('axios-cookiejar-support');

const { ENDPOINTS, HEADERS } = require('../constants');

/**
 * @typedef {Object} AccessTokenResult
 * @property {string} accessToken
 * @property {string} buildLabel
 * @property {string} sessionId
 * @property {string} language
 * @property {string} pushId
 * @property {any} session
 */

/**
 * Get access token and initialize session
 * @param {Record<string, string>} baseCookies
 * @param {string} [proxy]
 * @param {boolean} [verbose=false]
 * @returns {Promise<AccessTokenResult>}
 */
async function getAccessToken(baseCookies, proxy, verbose = false) {
  const jar = new CookieJar();

  // Set initial cookies
  Object.entries(baseCookies).forEach(([name, value]) => {
    jar.setCookieSync(`${name}=${value}`, ENDPOINTS.BASE);
  });

  const session = wrapper(axios.create({
    jar,
    timeout: 30000,
    headers: HEADERS,
    proxy: proxy ? {
      host: proxy.split(':')[0],
      port: parseInt(proxy.split(':')[1]),
    } : undefined,
  }));

  try {
    // First request to get SNlM0e token
    const response = await session.get(`${ENDPOINTS.BASE}/app`, {
      headers: {
        ...HEADERS,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });

    const html = response.data;
    const snlM0eMatch = html.match(/SNlM0e":"([^"]+)"/);
    if (!snlM0eMatch) {
      throw new Error('Could not find SNlM0e token');
    }

    const accessToken = snlM0eMatch[1];

    // Extract other metadata from HTML
    const buildLabel = extractBuildLabel(html);
    const sessionId = extractSessionId(html);
    const language = 'en'; // Default
    const pushId = generatePushId();

    if (verbose) {
      console.log('Access token obtained successfully');
    }

    return {
      accessToken,
      buildLabel,
      sessionId,
      language,
      pushId,
      session,
    };
  } catch (error) {
    throw new Error(`Failed to get access token: ${error.message}`);
  }
}

function extractBuildLabel(html) {
  const match = html.match(/buildLabel["\s]*:\s*["\s]*([^"\s]+)/);
  return match ? match[1] : '';
}

function extractSessionId(html) {
  const match = html.match(/sessionId["\s]*:\s*["\s]*([^"\s]+)/);
  return match ? match[1] : '';
}

function generatePushId() {
  return `feeds/mcudyrk2a4khkz${Math.random().toString(36).substring(2, 15)}`;
}

module.exports = {
  getAccessToken,
};