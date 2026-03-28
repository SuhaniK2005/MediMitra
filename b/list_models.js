const Groq = require('groq-sdk');
require('dotenv').config({ path: 'c:/Users/HP/Desktop/it/MediMitra/b/.env' });

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function main() {
  try {
    const models = await groq.models.list();
    console.log(JSON.stringify(models.data.map(m => m.id), null, 2));
  } catch (err) {
    console.error(err.message);
  }
}

main();
