const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

let users = [];
let maombi = [];

app.post('/api/register', (req, res) => {
  const { jina, simu, password } = req.body;
  if (!jina || !simu || !password) return res.json({ ok: false, error: 'Jaza vyote' });
  if (users.find(u => u.simu === simu)) return res.json({ ok: false, error: 'Namba imeshajisajiliwa' });
  users.push({ jina, simu, password });
  res.json({ ok: true });
});

app.post('/api/login', (req, res) => {
  const { simu, password } = req.body;
  const u = users.find(x => x.simu === simu && x.password === password);
  if (!u) return res.json({ ok: false, error: 'Simu au password si sahihi' });
  res.json({ ok: true, user: { jina: u.jina, simu: u.simu } });
});

app.post('/api/forgot', (req, res) => {
  const { simu, newPassword } = req.body;
  const u = users.find(x => x.simu === simu);
  if (!u) return res.json({ ok: false, error: 'Namba haikupatikana' });
  u.password = newPassword;
  res.json({ ok: true, message: 'Password imebadilishwa' });
});

app.post('/api/maombi', (req, res) => {
  const { jina, simu, mchezo, ainaMkeka } = req.body;
  const trackCode = 'MK' + Math.floor(1000 + Math.random() * 9000);
  maombi.push({ jina, simu, mchezo, ainaMkeka, trackCode, status: 'pending', jibu: '', mkekaCode: '' });
  res.json({ ok: true, trackCode });
});

app.get('/api/maombi/track/:code', (req, res) => {
  const m = maombi.find(x => x.trackCode === req.params.code);
  if (!m) return res.json({ error: 'Haikupatikana' });
  res.json(m);
});

app.get('/api/admin/maombi', (req, res) => {
  res.json({ ok: true, maombi });
});

app.post('/api/admin/jibu', (req, res) => {
  const { trackCode, jibu, mkekaCode } = req.body;
  const m = maombi.find(x => x.trackCode === trackCode);
  if (!m) return res.json({ ok: false, error: 'Ombi halikupatikana' });
  m.jibu = jibu;
  m.mkekaCode = mkekaCode;
  m.status = 'answered';
  res.json({ ok: true });
});

app.get('/', (req, res) => res.send('MKAMALIA BET Server Inafanya Kazi'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server on ' + PORT));
