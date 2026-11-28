const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const BIN_ID = process.env.JSONBIN_ID;
const BIN_KEY = process.env.JSONBIN_KEY;
const API_KEY = process.env.API_KEY || 'admin123';

let cache = { maombi: [], mikeka: {}, idCounter: 1 };
let lastSave = 0;

async function loadFromBin() {
  if (!BIN_ID || !BIN_KEY) {
    console.log('JSONBIN haikupangwa, natumia kumbukumbu ya muda');
    return;
  }
  try {
    const res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}/latest`, {
      headers: { 'X-Master-Key': BIN_KEY }
    });
    const data = await res.json();
    if (data.record) {
      cache = { maombi: data.record.maombi || [], mikeka: data.record.mikeka || {}, idCounter: data.record.idCounter || 1 };
      console.log('Imepakiwa kutoka JSONBIN:', cache.maombi.length, 'maombi');
    }
  } catch (e) {
    console.log('Imeshindwa kupakia JSONBIN:', e.message);
  }
}

async function saveToBin() {
  if (!BIN_ID || !BIN_KEY) return;
  const now = Date.now();
  if (now - lastSave < 2000) return;
  lastSave = now;
  try {
    await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Master-Key': BIN_KEY },
      body: JSON.stringify(cache)
    });
    console.log('Imehifadhiwa JSONBIN');
  } catch (e) {
    console.log('Imeshindwa kuhifadhi:', e.message);
  }
}

// Admin check
function checkAdmin(req, res, next) {
  const key = req.headers['x-api-key'] || req.query.key;
  if (key !== API_KEY) return res.status(401).json({ error: 'Huna ruhusa' });
  next();
}

// Maombi - mteja anatuma
app.post('/api/maombi', async (req, res) => {
  const { jina, simu, timu, kiasi } = req.body;
  const ombi = { id: cache.idCounter++, jina, simu, timu, kiasi, tarehe: new Date().toISOString(), status: 'pending' };
  cache.maombi.push(ombi);
  await saveToBin();
  res.json({ ok: true, ombi });
});

// Admin - ona maombi yote
app.get('/api/maombi', checkAdmin, (req, res) => {
  res.json(cache.maombi);
});

// Admin - tengeneza mkeka
app.post('/api/mikeka', checkAdmin, async (req, res) => {
  const { id, mechi, odds } = req.body;
  const code = 'MK' + Math.floor(1000 + Math.random() * 9000);
  cache.mikeka[code] = { id: id || code, code, mechi, odds, tarehe: new Date().toISOString() };
  await saveToBin();
  res.json({ ok: true, code, mkeka: cache.mikeka[code] });
});

// Mteja - angalia mkeka kwa code
app.get('/api/mikeka/:code', (req, res) => {
  const m = cache.mikeka[req.params.code.toUpperCase()];
  if (!m) return res.status(404).json({ error: 'Mkeka haukupatikana' });
  res.json(m);
});

// Admin - futa ombi
app.delete('/api/maombi/:id', checkAdmin, async (req, res) => {
  cache.maombi = cache.maombi.filter(m => String(m.id) !== String(req.params.id));
  await saveToBin();
  res.json({ ok: true });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

loadFromBin().then(() => {
  app.listen(PORT, () => console.log('Server inasikiliza port ' + PORT));
});
