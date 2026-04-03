const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const { lookup } = require('mime-types');
const { v4: uuidv4 } = require('uuid');

const { ENDPOINTS, HEADERS } = require('../constants');

/**
 * @typedef {Object} UploadResult
 * @property {string} fileId
 * @property {string} fileName
 * @property {string} mimeType
 * @property {number} size
 */

/**
 * Upload a file to Google's server
 * @param {string|Buffer} file - File path or buffer
 * @param {any} session - Axios session
 * @param {string} pushId - Push ID header
 * @param {string} [filename] - Optional filename
 * @returns {Promise<UploadResult>}
 */
async function uploadFile(file, session, pushId, filename) {
  let fileBuffer;
  let fileName;
  let mimeType;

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
    const fileId = extractFileId(responseData);

    return {
      fileId,
      fileName,
      mimeType,
      size: fileBuffer.length,
    };
  } catch (error) {
    throw new Error(`File upload failed: ${error.message}`);
  }
}

function extractFileId(responseData) {
  // Simplified - actual implementation would parse the response structure
  // This would typically be something like "/contrib_service/ttl_1d/1709764705i7wdlyx3mdzndme3a767pluckv4flj"
  if (typeof responseData === 'string' && responseData.includes('contrib_service')) {
    const match = responseData.match(/\/contrib_service[^"]+/);
    return match ? match[0] : '';
  }
  return '';
}

module.exports = {
  uploadFile,
};