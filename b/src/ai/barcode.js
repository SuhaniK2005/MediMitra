const https = require('https');

/**
 * ai/barcode.js
 * OpenFDA lookups by barcode or name
 */

// ── OpenFDA barcode (NDC) lookup ──────────────────────────────────────────────
const lookupByBarcode = (barcode) => {
  return new Promise((resolve) => {
    const apiKey = process.env.OPENFDA_API_KEY ? `&api_key=${process.env.OPENFDA_API_KEY}` : '';
    const url = `https://api.fda.gov/drug/ndc.json?search=product_ndc:"${encodeURIComponent(barcode)}"&limit=1${apiKey}`;

    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.results && json.results.length > 0) {
            const r = json.results[0];
            resolve({
              medicineName: r.brand_name || r.generic_name || 'Unknown',
              manufacturer: r.labeler_name || '',
              barcode,
              source: 'openFDA',
            });
          } else {
            resolve(null);
          }
        } catch {
          resolve(null);
        }
      });
    }).on('error', () => resolve(null));
  });
};

// ── OpenFDA name search ──────────────────────────────────────────────────────
const lookupByName = (name) => {
  return new Promise((resolve) => {
    const apiKey = process.env.OPENFDA_API_KEY ? `&api_key=${process.env.OPENFDA_API_KEY}` : '';
    const url = `https://api.fda.gov/drug/ndc.json?search=brand_name:"${encodeURIComponent(name)}"&limit=1${apiKey}`;

    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.results && json.results.length > 0) {
            const r = json.results[0];
            resolve({
              medicineName: r.brand_name || r.generic_name || name,
              manufacturer: r.labeler_name || '',
              source: 'openFDA',
            });
          } else {
            // fallback
            resolve({ medicineName: name, source: 'manual' });
          }
        } catch {
          resolve(null);
        }
      });
    }).on('error', () => resolve(null));
  });
};

module.exports = { lookupByBarcode, lookupByName };
