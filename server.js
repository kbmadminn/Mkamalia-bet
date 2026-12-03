const express = require('express');
const cors = require('cors');
const fs = require('fs');
const app = express();
app.use(cors());
app.use(express.json());

// Soma kumbukumbu iliyopo, usianze upya kila Render ikiamka
function somaFaili(jina, def){
  try{ if(fs.existsSync(jina)) return JSON.parse(fs.readFileSync(jina,'utf8')); }catch(e){}
  return def;
}
function andikaFaili(jina, data){ try{ fs.writeFileSync(jina, JSON.stringify(data)); }catch(e){} }

let users = somaFaili('users.json', []);
let maombi = somaFaili('maombi.json', []);
let majibu = somaFaili('majibu.json', {});

app.get('/', (req,res)=>res.send('MKAMALIA BET Server Iko Sawa'));

// USER ANAJISAJILI - HIFADHI KUDUMU
app.post('/api/register', (req,res)=>{
  const {jina, simu} = req.body;
  if(!jina || !simu) return res.json({ok:false, error:'Jaza jina na simu'});
  let u = users.find(x=>x.simu===simu);
  if(!u){
    u = {jina, simu, tarehe: new Date().toISOString()};
    users.push(u); andikaFaili('users.json', users);
  }
  res.json({ok:true, user:u});
});

// USER ANATUMA OMBI
app.post('/api/omba', (req,res)=>{
  const {jina, simu, mchezo, ainaMkeka} = req.body;
  const trackCode = 'MK' + Math.floor(1000 + Math.random()*9000);
  const m = {jina, simu, mchezo, ainaMkeka, trackCode, status:'pending', tarehe: new Date().toISOString()};
  maombi.push(m); andikaFaili('maombi.json', maombi);
  res.json({ok:true, trackCode});
});

// ADMIN ANAONA MAOMBI
app.get('/api/admin/maombi', (req,res)=>res.json({maombi}));

// ADMIN ANATUMA JIBU
app.post('/api/admin/jibu', (req,res)=>{
  const {trackCode, jibu, mkekaCode} = req.body;
  const t = String(trackCode||'').toUpperCase();
  majibu[t] = {trackCode:t, jibu, mkekaCode, time: new Date().toISOString()};
  andikaFaili('majibu.json', majibu);
  let m = maombi.find(x=>x.trackCode===t);
  if(m){ m.status='answered'; m.jibu=jibu; m.mkekaCode=mkekaCode; andikaFaili('maombi.json', maombi); }
  res.json({ok:true});
});

// USER ANAANGALIA JIBU
app.get('/api/check', (req,res)=>{
  const t = String(req.query.trackCode||'').toUpperCase();
  const j = majibu[t];
  if(j) return res.json({ok:true, ...j});
  res.json({ok:false, error:'Bado hajajibiwa'});
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Server on '+PORT));
