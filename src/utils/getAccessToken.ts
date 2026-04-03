import axios, { AxiosInstance } from 'axios';
import { CookieJar } from 'tough-cookie';
import { wrapper } from 'axios-cookiejar-support';

import { ENDPOINTS, HEADERS } from '../constants';

export interface AccessTokenResult {
  accessToken: string;
  buildLabel: string;
  sessionId: string;
  language: string;
  pushId: string;
  session: AxiosInstance;
}

export async function getAccessToken(
  baseCookies: Record<string, string>,
  proxy?: string,
  verbose: boolean = false
): Promise<AccessTokenResult> {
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
    const err = error as Error;
    throw new Error(`Failed to get access token: ${err.message}`);
  }
}

function extractBuildLabel(html: string): string {
  const match = html.match(/buildLabel["\s]*:\s*["\s]*([^"\s]+)/);
  return match ? match[1] : '';
}

function extractSessionId(html: string): string {
  const match = html.match(/sessionId["\s]*:\s*["\s]*([^"\s]+)/);
  return match ? match[1] : '';
}

function generatePushId(): string {
  return `feeds/mcudyrk2a4khkz${Math.random().toString(36).substring(2, 15)}`;
}