/**
 * ai/ocr.js
 * Naive OCR medicine name extractor
 */

/**
 * Try to find capitalized word sequences that look like a drug name
 * @param {string} text
 * @returns {string} extracted name
 */
const extractMedicineName = (text) => {
  const match = text.match(/\b([A-Z][a-z]+(?: [A-Z][a-z]+)*)\b/);
  return match ? match[1] : text.trim().split('\n')[0];
};

module.exports = { extractMedicineName };
