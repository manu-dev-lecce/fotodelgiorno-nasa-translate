

const express = require('express');
const cors = require('cors');
const axios = require('axios');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: 'http://localhost:4200', // Consentire solo richieste da questo dominio
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

const deepLTranslateUrl = 'https://api-free.deepl.com/v2/translate';
const myMemoryTranslateUrl = 'https://api.mymemory.translated.net/get';
const deepLAuthKey = process.env.DEEPL_AUTH_KEY;
const nasaApiKey = process.env.NASA_API_KEY || 'DEMO_KEY';

function splitTextIntoChunks(text, maxLength = 450) {
  const chunks = [];
  let remaining = text.trim();

  while (remaining.length > maxLength) {
    let splitIndex = remaining.lastIndexOf('. ', maxLength);
    if (splitIndex === -1) {
      splitIndex = remaining.lastIndexOf(' ', maxLength);
    }
    if (splitIndex === -1) {
      splitIndex = maxLength;
    } else {
      splitIndex += 1;
    }
    chunks.push(remaining.slice(0, splitIndex).trim());
    remaining = remaining.slice(splitIndex).trim();
  }

  if (remaining.length > 0) {
    chunks.push(remaining);
  }

  return chunks;
}

async function translateWithMyMemory(text, targetLang) {
  const chunks = splitTextIntoChunks(text);
  const translatedChunks = [];

  for (const chunk of chunks) {
    const response = await axios.get(myMemoryTranslateUrl, {
      params: {
        q: chunk,
        langpair: `en|${targetLang.toLowerCase()}`
      }
    });
    const translatedPart = response.data?.responseData?.translatedText || chunk;
    translatedChunks.push(translatedPart);
  }

  return {
    translations: [{ text: translatedChunks.join(' ') }]
  };
}

app.post('/translate', async (req, res) => {
  const { text, target_lang } = req.body;

  if (!text || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Il campo "text" è obbligatorio.' });
  }

  if (!target_lang || typeof target_lang !== 'string' || !target_lang.trim()) {
    return res.status(400).json({ error: 'Il campo "target_lang" è obbligatorio.' });
  }

  try {
    if (deepLAuthKey) {
      const payload = {
        text: [text],
        target_lang: target_lang.toUpperCase()
      };

      const headers = {
        'Authorization': `DeepL-Auth-Key ${deepLAuthKey}`,
        'Content-Type': 'application/json'
      };

      const response = await axios.post(deepLTranslateUrl, payload, { headers });
      return res.json(response.data);
    }

    const fallbackData = await translateWithMyMemory(text, target_lang);
    res.json(fallbackData);
  } catch (error) {
    console.error('Errore durante la traduzione:', error);
    res.status(500).json({ error: 'Errore interno del server' });
  }
});


const fallbackNasaData = {
  title: 'The Pillars of Creation (Fallback NASA APOD)',
  date: '2022-10-20',
  media_type: 'image',
  url: 'https://assets.science.nasa.gov/dynamicimage/assets/science/cds/apod/apod/2022/october/stsci-pillarsofcreation.png?w=1155&h=2000&fit=clip',
  explanation: 'A famous picture from the Hubble Space Telescope featured these star-forming pillars of cold gas and dust light-years long inside M16, the Eagle Nebula. Now the James Webb Space Telescope has captured this new view of the Pillars of Creation in near-infrared light, revealing newly formed stars and glowing clouds of cosmic dust.',
  copyright: 'NASA, ESA, CSA, STScI'
};

app.get('/nasa-image', async (req, res) => {
  try {
    const response = await axios.get('https://api.nasa.gov/planetary/apod', {
      params: { api_key: nasaApiKey },
      timeout: 5000
    });
    res.json(response.data);
  } catch (error) {
    console.error('NASA APOD non raggiungibile, uso fallback locale:', error.message);
    res.json(fallbackNasaData);
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


