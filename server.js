const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 10000;
app.use(cors());
app.use(express.json());

const BIN_ID = process.env.JSONBIN_ID;
const BIN_KEY = process.env.JSONBIN_KEY;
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

// ===== USERS - REGISTER / LOGIN / FORGOT =====
app.post('/api/register', async (req,res)=>{
  const {jina, simu, password} = req.body||{};
  if(!jina||!simu||!password) return res.json({ok:false, error:'Jaza vyote'});
  const exists = cache.users.find(u=>u.simu===simu);
  if(exists) return res.json({ok:false, error:'Namba hii imeshajisajili, ingia badala yake'});
  const user = {id:Date.now(), jina, simu, password};
  cache.users.push(user); await saveToBin();
  res.json({ok:true, user:{jina, simu}});
});

app.post('/api/login', (req,res)=>{
  const {simu, password} = req.body||{};
  const user = cache.users.find(u=>u.simu===simu && u.password===password);
  if(!user) return res.json({ok:false, error:'Simu au password si sahihi'});
  res.json({ok:true, user:{jina:user.jina, simu:user.simu}});
});

app.post('/api/forgot', async (req,res)=>{
  const {simu, newPassword} = req.body||{};
  const user = cache.users.find(u=>u.simu===simu);
  if(!user) return res.json({ok:false, error:'Namba hii haijajisajili'});
  user.password = newPassword; await saveToBin();
  res.json({ok:true, message:'Password imebadilishwa, sasa ingia'});
});

// ===== MAOMBI =====
app.post('/api/maombi', async (req,res)=>{
  const b=req.body||{};
  const trackCode='MB'+Math.floor(1000+Math.random()*9000);
  const ombi={id:cache.idCounter++, trackCode, jina:b.jina||'Mteja', simu:b.simu||'', timu:b.timu||'', mchezo:b.mchezo||'football', ainaMkeka:b.ainaMkeka||[], chaguo:b.chaguo||[], kiasi:b.kiasi||'', tarehe:new Date().toISOString(), status:'pending', jibu:null, mkekaCode:null};
  cache.maombi.push(ombi); await saveToBin();
  res.json({ok:true, ombi, trackCode});
});

// Admin anajibu ombi + anampa mkeka code
app.post('/api/maombi/:id/jibu', async (req,res)=>{
  const {jibu, mkekaCode} = req.body||{};
  const ombi = cache.maombi.find(m=>String(m.id)===String(req.params.id));
  if(!ombi) return res.json({ok:false, error:'Ombi halikupatikana'});
  ombi.status='answered'; ombi.jibu=jibu||'Mkeka wako umetengenezwa'; ombi.mkekaCode=mkekaCode||'';
  await saveToBin(); res.json({ok:true, ombi});
});

app.get('/api/maombi', (req,res)=> res.json(cache.maombi));
app.get('/api/maombi/track/:code', (req,res)=>{
  const m=cache.maombi.find(x=>x.trackCode===req.params.code.toUpperCase());
  if(!m) return res.status(404).json({error:'Code haikupatikana'});
  res.json(m);
});
app.post('/api/mikeka', async (req,res)=>{
  const {mechi, odds} = req.body||{};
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
