const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

/**
 * Extract medicine details from an image buffer using Groq's Llama 3.2 Vision model.
 * @param {Buffer} imageBuffer - The image data.
 * @param {string} mimeType - The mime type of the image.
 * @returns {Promise<object>} - Extracted details: medicineName, genericName, manufacturer, batchNumber, expiryDate, manufacturingDate.
 */
async function extractMedicineFromImage(imageBuffer, mimeType = 'image/jpeg') {
  try {
    console.log('[Groq] Starting extraction...', { mimeType, bufferLength: imageBuffer.length });
    
    const base64Image = imageBuffer.toString('base64');

    const prompt = `
      Analyze this medicine strip image and extract the following details in JSON format:
      {
        "medicineName": "string",
        "genericName": "string",
        "manufacturer": "string",
        "batchNumber": "string",
        "expiryDate": "string (eg. 12/2026 or Dec 2026)",
        "manufacturingDate": "string"
      }
      Only return the RAW JSON. No preamble, no markdown code blocks. If a field is not found, leave it as null.
    `;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`
              }
            }
          ]
        }
      ],
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      response_format: { type: 'json_object' }
    });



    const responseText = chatCompletion.choices[0]?.message?.content || '{}';
    console.log('[Groq] Raw Response:', responseText);

    return JSON.parse(responseText);
  } catch (error) {
    console.error('[Groq] Extraction Error:', error);
    throw new Error('Failed to extract medicine details from image using Groq: ' + error.message);
  }
}

module.exports = { extractMedicineFromImage };
