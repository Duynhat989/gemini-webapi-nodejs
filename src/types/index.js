/**
 * @typedef {Object} AvailableModel
 * @property {string} name
 * @property {string} displayName
 * @property {string} [description]
 */

/**
 * @typedef {Object} Candidate
 * @property {string} text
 * @property {string} [finishReason]
 */

/**
 * @typedef {Object} ChatHistory
 * @property {'user'|'model'} role
 * @property {Array<{text: string}>} parts
 */

/**
 * @typedef {Object} ChatInfo
 * @property {string} id
 * @property {string} title
 * @property {Date} created
 */

/**
 * @typedef {Object} ModelOutput
 * @property {string} text
 * @property {Candidate[]} candidates
 * @property {string[]} [images]
 * @property {Object} [usageInfo]
 * @property {number} [usageInfo.promptTokenCount]
 * @property {number} [usageInfo.candidatesTokenCount]
 * @property {number} [usageInfo.totalTokenCount]
 */

/**
 * @typedef {Object} GeneratedImage
 * @property {string} url
 * @property {string} alt
 */

/**
 * @typedef {Object} WebImage
 * @property {string} url
 * @property {string} alt
 */

/**
 * @typedef {Object} RPCData
 * @property {any} [key]
 */

/**
 * @typedef {Object} ChatTurn
 * @property {string} user
 * @property {string} model
 */

/**
 * @typedef {Object} DeepResearchPlan
 * @property {string} query
 * @property {string[]} steps
 * @property {string[]} sources
 */

/**
 * @typedef {Object} Gem
 * @property {string} id
 * @property {string} name
 * @property {string} [description]
 */

module.exports = {};