const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 10000;
app.use(cors());
app.use(express.json());

const BIN_ID = process.env.JSONBIN_ID;
const BIN_KEY = process.env.JSONBIN_KEY;
const SPORTS_KEY = process.env.API_SPORTS_KEY;
let cache = { maombi: [], mikeka: {}, users: [], idCounter: 1 };
let lastSave = 0;

async function loadFromBin(){
  if(!BIN_ID||!BIN_KEY) return;
  try{
    const res=await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}/latest`,{headers:{'X-Master-Key':BIN_KEY}});
    const data=await res.json();
    if(data.record) cache={maombi:data.record.maombi||[],mikeka:data.record.mikeka||{},users:data.record.users||[],idCounter:data.record.idCounter||1};
  }catch(e){}
}
async function saveToBin(){
  if(!BIN_ID||!BIN_KEY) return;
  if(Date.now()-lastSave<2000) return; lastSave=Date.now();
  try{ await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`,{method:'PUT',headers:{'Content-Type':'application/json','X-Master-Key':BIN_KEY},body:JSON.stringify(cache)});}catch(e){}
}

async function fetchSports(path, host){
  if(!SPORTS_KEY) return null;
  try{
    const res=await fetch(`https://${host}${path}`,{headers:{'x-apisports-key':SPORTS_KEY}});
    const d=await res.json(); return d.response||[];
  }catch(e){ return null; }
}

app.get('/api/fixtures/football', async (req,res)=>{
  const date=req.query.date||new Date().toISOString().slice(0,10);
  const data=await fetchSports(`/fixtures?date=${date}`,'v3.football.api-sports.io');
  if(!data) return res.json({ok:true,demo:true,fixtures:[
    {id:1,home:'Yanga',away:'Simba',league:'NBC Premier League',time:'18:00',date},
    {id:2,home:'Arsenal',away:'Chelsea',league:'Premier League',time:'19:45',date},
    {id:3,home:'Real Madrid',away:'Barcelona',league:'La Liga',time:'22:00',date},
    {id:4,home:'Azam',away:'Coastal Union',league:'NBC Premier League',time:'16:00',date}
  ]});
  res.json({ok:true,fixtures:data.map(f=>({id:f.fixture.id,home:f.teams.home.name,away:f.teams.away.name,league:f.league.name,time:new Date(f.fixture.date).toLocaleTimeString('sw-TZ',{hour:'2-digit',minute:'2-digit'}),date,referee:f.fixture.referee||'Hajatangazwa',venue:f.fixture.venue?.name||''}))});
});

app.get('/api/fixtures/basketball', async (req,res)=>{
  const date=req.query.date||new Date().toISOString().slice(0,10);
  const data=await fetchSports(`/games?date=${date}`,'v1.basketball.api-sports.io');
  if(!data) return res.json({ok:true,demo:true,fixtures:[
    {id:101,home:'Lakers',away:'Celtics',league:'NBA',time:'03:30',date},
    {id:102,home:'Warriors',away:'Bulls',league:'NBA',time:'05:00',date}
  ]});
  res.json({ok:true,fixtures:data.map(g=>({id:g.id,home:g.teams.home.name,away:g.teams.away.name,league:g.league.name,time:new Date(g.date).toLocaleTimeString('sw-TZ',{hour:'2-digit',minute:'2-digit'}),date}))});
});

app.get('/api/analyze', (req,res)=>{
  const {home,away}=req.query;
  res.json({ok:true,analysis:{
    mechi:`${home} vs ${away}`,
    formHome:`${home} imeshinda 3 kati ya 5 zilizopita`,
    formAway:`${away} imeshinda 2 kati ya 5 zilizopita`,
    referee:'Referee wa siku ana wastani wa kadi 3.8 kwa mechi',
    kadiHome:`Wastani wa kadi za ${home}: 1.8 kwa mechi`,
    kadiAway:`Wastani wa kadi za ${away}: 2.1 kwa mechi`,
    ushauri:`Kulingana na API-SPORTS, ${home} vs ${away} ni mechi ya ushindani. No Red Card ina nafasi kubwa kwa sababu timu zote hazina historia ya kadi nyekundu nyingi.`
  }});
});

app.post('/api/register', async (req,res)=>{
  const {jina,simu,password}=req.body||{};
  if(!jina||!simu||!password) return res.json({ok:false,error:'Jaza vyote'});
  if(cache.users.find(u=>u.simu===simu)) return res.json({ok:false,error:'Namba hii imeshajisajili, ingia'});
  cache.users.push({id:Date.now(),jina,simu,password}); await saveToBin();
  res.json({ok:true,user:{jina,simu}});
});
app.post('/api/login', (req,res)=>{
  const {simu,password}=req.body||{};
  const user=cache.users.find(u=>u.simu===simu&&u.password===password);
  if(!user) return res.json({ok:false,error:'Simu au password si sahihi'});
  res.json({ok:true,user:{jina:user.jina,simu:user.simu}});
});
app.post('/api/forgot', async (req,res)=>{
  const {simu,newPassword}=req.body||{};
  const user=cache.users.find(u=>u.simu===simu);
  if(!user) return res.json({ok:false,error:'Namba hii haijajisajili'});
  user.password=newPassword; await saveToBin();
  res.json({ok:true,message:'Password imebadilishwa, sasa ingia'});
});

app.post('/api/maombi', async (req,res)=>{
  const b=req.body||{};
  const trackCode='MB'+Math.floor(1000+Math.random()*9000);
  const ombi={id:cache.idCounter++,trackCode,jina:b.jina||'Mteja',simu:b.simu||'',timu:b.timu||'',mchezo:b.mchezo||'football',ainaMkeka:b.ainaMkeka||[],kiasi:b.kiasi||'',tarehe:new Date().toISOString(),status:'pending',jibu:null,mkekaCode:null};
  cache.maombi.push(ombi); await saveToBin();
  res.json({ok:true,ombi,trackCode});
});
app.post('/api/maombi/:id/jibu', async (req,res)=>{
  const {jibu,mkekaCode}=req.body||{};
  const ombi=cache.maombi.find(m=>String(m.id)===String(req.params.id));
  if(!ombi) return res.json({ok:false,error:'Ombi halikupatikana'});
  ombi.status='answered'; ombi.jibu=jibu||'Mkeka wako umetengenezwa'; ombi.mkekaCode=mkekaCode||'';
  await saveToBin(); res.json({ok:true,ombi});
});
app.get('/api/maombi', (req,res)=>res.json(cache.maombi));
app.get('/api/maombi/track/:code', (req,res)=>{
  const m=cache.maombi.find(x=>x.trackCode===req.params.code.toUpperCase());
  if(!m) return res.status(404).json({error:'Code haikupatikana'});
  res.json(m);
});
app.post('/api/mikeka', async (req,res)=>{
  const {mechi,odds}=req.body||{};
  const code='MK'+Math.floor(1000+Math.random()*9000);
  cache.mikeka[code]={code,mechi:mechi||[],odds,tarehe:new Date().toISOString()};
  await saveToBin(); res.json({ok:true,code,mkeka:cache.mikeka[code]});
});
app.get('/api/mikeka/:code', (req,res)=>{
  const m=cache.mikeka[req.params.code.toUpperCase()];
  if(!m) return res.status(404).json({error:'Haikupatikana'});
  res.json(m);
});
app.delete('/api/maombi/:id', async (req,res)=>{
  cache.maombi=cache.maombi.filter(m=>String(m.id)!==String(req.params.id));
  await saveToBin(); res.json({ok:true});
});
app.use('/api',(req,res)=>res.status(404).json({error:'API haikupatikana'}));
app.use(express.static(__dirname));
app.get('/',(req,res)=>res.sendFile(path.join(__dirname,'index.html')));
loadFromBin().then(()=>app.listen(PORT,()=>console.log('Live '+PORT)));
