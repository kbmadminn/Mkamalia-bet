const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const BIN_ID = process.env.JSONBIN_ID;
const BIN_KEY = process.env.JSONBIN_KEY;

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

// 1. Mteja anatuma ombi - inakubali majina yoyote ya field
app.post('/api/maombi', async (req, res) => {
  console.log('Ombi jipya limefika:', req.body);
  const b = req.body || {};
  const ombi = {
    id: cache.idCounter++,
    jina: b.jina || b.name || b.username || 'Mteja',
    simu: b.simu || b.phone || b.namba || '',
    timu: b.timu || b.mechi || b.mchezo || b.bet || '',
    kiasi: b.kiasi || b.amount || b.pesa || '',
    ujumbe: b.ujumbe || b.message || b.maelezo || '',
    tarehe: new Date().toISOString(),
    status: 'pending',
    raw: b
  };
  cache.maombi.push(ombi);
  await saveToBin();
  res.json({ ok: true, success: true, ombi });
});

// 2. Admin anaona maombi yote - HAKUNA kuzuiwa tena
app.get('/api/maombi', (req, res) => {
  res.json(cache.maombi);
});

// 3. Admin anatengeneza mkeka
app.post('/api/mikeka', async (req, res) => {
  const { id, mechi, odds, michezo } = req.body || {};
  const code = 'MK' + Math.floor(1000 + Math.random() * 9000);
  cache.mikeka[code] = { id: id || code, code, mechi: mechi || michezo || [], odds, tarehe: new Date().toISOString() };
  await saveToBin();
  res.json({ ok: true, success: true, code, mkeka: cache.mikeka[code] });
});

// 4. Mteja anaangalia mkeka kwa code
app.get('/api/mikeka/:code', (req, res) => {
  const m = cache.mikeka[req.params.code.toUpperCase()];
  if (!m) return res.status(404).json({ error: 'Mkeka haukupatikana' });
  res.json(m);
});

// 5. Admin anafuta ombi
app.delete('/api/maombi/:id', async (req, res) => {
  cache.maombi = cache.maombi.filter(m => String(m.id) !== String(req.params.id));
  await saveToBin();
  res.json({ ok: true });
});

// 6. Tovuti kuu
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

loadFromBin().then(() => {
  app.listen(PORT, () => console.log('Server inasikiliza port ' + PORT));
});
