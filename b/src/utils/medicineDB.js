const { lookupByBarcode, lookupByName } = require('../ai/barcode');
const { extractMedicineName } = require('../ai/ocr');

/**
 * Lookup a medicine by barcode (NDC) or OCR text via OpenFDA.
 * Falls back to local JSON stub if OpenFDA fails or key missing.
 *
 * @param {string} rawData  - barcode string or OCR text
 * @param {string} scanType - 'barcode' | 'ocr' | 'manual' | 'voice'
 * @returns {Promise<object|null>}
 */
const lookupMedicine = async (rawData, scanType) => {
  if (!rawData) return null;

  try {
    if (scanType === 'barcode') {
      return await lookupByBarcode(rawData);
    }
    // For OCR / voice: try to extract medicine name from text and search
    const namePart = extractMedicineName(rawData);
    if (namePart) return await lookupByName(namePart);
  } catch (err) {
    console.warn('[MedicineDB] Lookup failed:', err.message);
  }
  return null;
};

module.exports = { lookupMedicine };
