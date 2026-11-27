const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.API_KEY;
let maombi = [];
let idCounter = 1;

app.get('/', (req,res)=>res.send('MKAMALIA Backend Iko Sawa'));

app.get('/api/admin-mechi', async (req,res)=>{
  const date = req.query.date || new Date().toISOString().split('T')[0];
  const sport = req.query.sport || 'football';
  try{
    let url = "";
    if(sport === 'basketball'){
      url = `https://v1.basketball.api-sports.io/games?date=${date}`;
    } else {
      url = `https://v3.football.api-sports.io/fixtures?date=${date}`;
    }
    const response = await fetch(url, { headers: { 'x-apisports-key': API_KEY } });
    const data = await response.json();
    res.json({ success:true, count: data.results, matches: data.response, sport });
  }catch(e){ res.json({success:false, error:e.message}); }
});

app.post('/api/omba', (req,res)=>{
  const {user, option, date, sport} = req.body;
  maombi.push({id:idCounter++, user, option, date, sport: sport||'football', status:'pending'});
  res.json({success:true});
});

app.get('/api/maombi', (req,res)=>res.json(maombi));

app.post('/api/ruhusu', (req,res)=>{
  const {id} = req.body;
  let m = maombi.find(x=>x.id==id);
  if(m) m.status='approved';
  res.json({success:true});
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Backend ready '+PORT));
