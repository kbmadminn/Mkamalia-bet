const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
const API_KEY = process.env.API_KEY;
let maombi = [];
let mikeka = {}; // Code -> Mkeka
let idCounter = 1;

app.get('/', (req,res)=>res.send('MKAMALIA Backend Iko Sawa'));

app.get('/api/admin-mechi', async (req,res)=>{
  const date = req.query.date || new Date().toISOString().split('T')[0];
  const sport = req.query.sport || 'football';
  try{
    let url = sport==='basketball' ? `https://v1.basketball.api-sports.io/games?date=${date}` : `https://v3.football.api-sports.io/fixtures?date=${date}`;
    const response = await fetch(url, { headers: { 'x-apisports-key': API_KEY } });
    const data = await response.json();
    res.json({ success:true, count: data.results, matches: data.response, sport });
  }catch(e){ res.json({success:false, error:e.message}); }
});

app.post('/api/omba', (req,res)=>{
  const {user, option, date, dateKuanzia, dateMwisho, sport} = req.body;
  maombi.push({id:idCounter++, user, option, date, dateKuanzia, dateMwisho, sport: sport||'football', status:'pending'});
  res.json({success:true});
});
app.get('/api/maombi', (req,res)=>res.json(maombi));
app.post('/api/ruhusu', (req,res)=>{
  const {id} = req.body;
  let m = maombi.find(x=>x.id==id);
  if(m) m.status='approved';
  res.json({success:true});
});

// TENGENEZA MKEKA NA CODE
app.post('/api/tengeneza-mkeka', (req,res)=>{
  const {user, option, sport, dateText, matches} = req.body;
  let code = "MK-" + Math.floor(1000 + Math.random()*9000);
  mikeka[code] = {code, user, option, sport, dateText, matches, created: new Date().toISOString()};
  res.json({success:true, code});
});
// USER ANAINGIZA CODE
app.get('/api/mkeka/:code', (req,res)=>{
  let m = mikeka[req.params.code.toUpperCase()];
  if(!m) return res.json({success:false, msg:"Code haipo"});
  res.json({success:true, mkeka:m});
});
app.get('/api/mikeka-yote', (req,res)=>res.json(mikeka));

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Backend ready '+PORT));
