const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

// HAPA NDIPO KEY YAKO INAKAA - SIO KWENYE APP YA USER
const API_KEY = process.env.API_KEY;

let adminMatches = []; // Mechi zilizopo kwa Admin
let requests = []; // Maombi ya user

// 1. ADMIN AKIINGIA - Mfumo unaomba mechi zenyewe
app.get('/api/admin-mechi', async (req, res) => {
  let date = req.query.date || new Date().toISOString().split('T')[0];
  try {
    let r = await fetch('https://v3.football.api-sports.io/fixtures?date=' + date, {
      headers: { 'x-apisports-key': API_KEY }
    });
    let data = await r.json();
    adminMatches = data.response || [];
    res.json({ success: true, count: adminMatches.length, matches: adminMatches });
  } catch(e){ res.json({ success: false, error: e.message }); }
});

// 2. USER ANAOMBA MKEKA
app.post('/api/omba', (req, res) => {
  let { user, option, date } = req.body;
  let id = Date.now();
  requests.push({ id, user, option, date, status: 'pending' });
  res.json({ success: true, id });
});

// 3. ADMIN ANAONA MAOMBI
app.get('/api/maombi', (req, res) => res.json(requests));

// 4. ADMIN ANARUHUSU
app.post('/api/ruhusu', (req, res) => {
  let r = requests.find(x => x.id == req.body.id);
  if(r) r.status = 'approved';
  res.json({ success: true });
});

app.get('/', (req,res)=>res.send('MKAMALIA Backend Iko Sawa'));
app.listen(3000, ()=>console.log('Backend ready'));
