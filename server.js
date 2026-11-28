const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// HIFADHI YA MUDA - WATUMIAJI NA MAOMBI
let users = [];
let maombi = [];
let mikeka = [];
let nextId = 1;

function makeCode(prefix){
  return prefix + '-' + Math.floor(1000 + Math.random() * 9000);
}

// 1. JISAJILI USER
app.post('/api/register', (req, res) => {
  const { jina, simu, password } = req.body;
  if(!jina || !simu || !password) return res.json({ ok:false, error:'Jaza vyote kwanza' });
  const zipo = users.find(u => u.simu === simu);
  if(zipo) return res.json({ ok:false, error:'Namba hii tayari imejisajili, ingia badala yake' });
  const user = { id: nextId++, jina, simu, password };
  users.push(user);
  return res.json({ ok:true, user:{ jina:user.jina, simu:user.simu } });
});

// 2. INGIA USER NA ADMIN
app.post('/api/login', (req, res) => {
  const { simu, password } = req.body;
  const user = users.find(u => u.simu === simu && u.password === password);
  if(!user) return res.json({ ok:false, error:'Simu au password sio sahihi' });
  return res.json({ ok:true, user:{ jina:user.jina, simu:user.simu } });
});

// 3. SAHAU PASSWORD
app.post('/api/forgot', (req, res) => {
  const { simu, newPassword } = req.body;
  const user = users.find(u => u.simu === simu);
  if(!user) return res.json({ ok:false, error:'Namba hii haikupatikana, jisajili kwanza' });
  user.password = newPassword;
  return res.json({ ok:true, message:'Password imebadilishwa! Sasa ingia.' });
});

// 4. USER TUMA OMBI
app.post('/api/maombi', (req, res) => {
  const { jina, simu, mchezo, ainaMkeka, kiasi } = req.body;
  const trackCode = makeCode('MB');
  const ombi = { id: nextId++, jina, simu, mchezo, ainaMkeka: ainaMkeka || [], kiasi, trackCode, status:'pending', jibu:'', mkekaCode:'' };
  maombi.push(ombi);
  return res.json({ ok:true, trackCode });
});

// 5. ONYESHA MAOMBI YOTE - ADMIN
app.get('/api/maombi', (req, res) => {
  return res.json(maombi);
});

// 6. FUATILIA OMBI KWA CODE
app.get('/api/maombi/track/:code', (req, res) => {
  const code = req.params.code.toUpperCase();
  const m = maombi.find(x => x.trackCode === code);
  if(!m) return res.json({ error:'Haikupatikana' });
  return res.json(m);
});

// 7. ADMIN JIBU OMBI
app.post('/api/maombi/:id/jibu', (req, res) => {
  const id = parseInt(req.params.id);
  const { jibu, mkekaCode } = req.body;
  const m = maombi.find(x => x.id === id);
  if(!m) return res.json({ ok:false, error:'Ombi halikupatikana' });
  m.status = 'answered';
  m.jibu = jibu || 'Mkeka wako umetengenezwa';
  m.mkekaCode = (mkekaCode || '').toUpperCase();
  // Hifadhi mkeka ili User aweze kuangalia
  mikeka.push({ code: m.mkekaCode, mechi: m.jibu, jina: m.jina });
  return res.json({ ok:true });
});

// 8. ANGALIA MKEKA KWA CODE
app.get('/api/mikeka/:code', (req, res) => {
  const code = req.params.code.toUpperCase();
  const mk = mikeka.find(x => x.code === code);
  if(!mk) return res.json({ error:'Mkeka haukupatikana' });
  return res.json(mk);
});

// 9. MECHI ZA LEO - ADMIN
app.get('/api/fixtures/:mchezo', (req, res) => {
  const mchezo = req.params.mchezo;
  if(mchezo === 'basketball'){
    return res.json({ fixtures:[
      { home:'Lakers', away:'Celtics', league:'NBA' },
      { home:'Warriors', away:'Bulls', league:'NBA' },
      { home:'Heat', away:'Nets', league:'NBA' }
    ]});
  }
  return res.json({ fixtures:[
    { home:'Simba', away:'Yanga', league:'NBC Premier League' },
    { home:'Arsenal', away:'Chelsea', league:'Premier League' },
    { home:'Real Madrid', away:'Barcelona', league:'La Liga' },
    { home:'Man City', away:'Liverpool', league:'Premier League' },
    { home:'Azam', away:'Singida', league:'NBC Premier League' }
  ]});
});

// 10. CHAMBUA MECHI - AI
app.get('/api/analyze', (req, res) => {
  const { home, away } = req.query;
  return res.json({ analysis:{
    formHome: home + ' - Fomu nzuri nyumbani, ushindi 3 kati ya 5',
    formAway: away + ' - Fomu ya kawaida ugenini',
    ushauri: 'Ushauri: Angalia Over 1.5 na Home Win'
  }});
});

// Fungua index.html kama ukurasa mkuu
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server inafanya kazi kwenye port ' + PORT));
