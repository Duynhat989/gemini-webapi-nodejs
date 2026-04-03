import axios from 'axios';
import FormData from 'form-data';
import * as fs from 'fs';
import * as path from 'path';
import { lookup } from 'mime-types';
import { v4 as uuidv4 } from 'uuid';

import { ENDPOINTS, HEADERS } from '../constants';

export interface UploadResult {
  fileId: string;
  fileName: string;
  mimeType: string;
  size: number;
}

export async function uploadFile(
  file: string | Buffer,
  session: any,
  pushId: string,
  filename?: string
): Promise<UploadResult> {
  let fileBuffer: Buffer;
  let fileName: string;
  let mimeType: string;

  if (typeof file === 'string') {
    // File path
    if (!fs.existsSync(file)) {
      throw new Error(`File not found: ${file}`);
    }
    fileBuffer = fs.readFileSync(file);
    fileName = filename || path.basename(file);
    mimeType = lookup(fileName) || 'application/octet-stream';
  } else {
    // Buffer
    fileBuffer = file;
    fileName = filename || `upload_${uuidv4()}`;
    mimeType = lookup(fileName) || 'application/octet-stream';
  }

  const form = new FormData();
  form.append('file', fileBuffer, {
    filename: fileName,
    contentType: mimeType,
  });

  const uploadUrl = `${ENDPOINTS.UPLOAD}upload/chrome-signin/_/js/k=gemini_app.office.js/clen=1/ct=multipart/form-data/rand=0/p?authuser=0`;

  try {
    const response = await session.post(uploadUrl, form, {
      headers: {
        ...HEADERS,
        ...form.getHeaders(),
        'Push-Id': pushId,
      },
      timeout: 30000,
    });

    if (response.status !== 200) {
      throw new Error(`Upload failed with status ${response.status}`);
    }

    // Parse response to extract file ID
    const responseData = response.data;
    // This is a simplified parsing - actual implementation would need to parse the response
    const fileId = extractFileId(responseData);

    return {
      fileId,
      fileName,
      mimeType,
      size: fileBuffer.length,
    };
  } catch (error) {
    const err = error as Error;
    throw new Error(`File upload failed: ${err.message}`);
  }
}

function extractFileId(responseData: any): string {
  // Simplified - actual implementation would parse the response structure
  // This would typically be something like "/contrib_service/ttl_1d/1709764705i7wdlyx3mdzndme3a767pluckv4flj"
  if (typeof responseData === 'string' && responseData.includes('contrib_service')) {
    const match = responseData.match(/\/contrib_service[^"]+/);
    return match ? match[0] : '';
  }
  return '';
}