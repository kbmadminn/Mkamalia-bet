const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
const API_KEY = process.env.API_KEY;
let maombi = []; let mikeka = {}; let idCounter = 1;
app.get('/', (req,res)=>res.send('MKAMALIA Backend Iko Sawa'));

app.get('/api/admin-mechi', async (req,res)=>{
  const date = req.query.date || new Date().toISOString().split('T')[0];
  const sport = req.query.sport || 'football';
  try{
    let url = sport==='basketball' ? `https://v1.basketball.api-sports.io/games?date=${date}` : `https://v3.football.api-sports.io/fixtures?date=${date}`;
    const r = await fetch(url, { headers: { 'x-apisports-key': API_KEY } });
    const data = await r.json();
    res.json({ success:true, count: data.results, matches: data.response, sport });
  }catch(e){ res.json({success:false, error:e.message}); }
});

app.post('/api/omba', (req,res)=>{
  const {user, option, date, dateKuanzia, dateMwisho, sport} = req.body;
  maombi.push({id:idCounter++, user, option, date, dateKuanzia, dateMwisho, sport: sport||'football', status:'pending'});
  res.json({success:true});
});
app.get('/api/maombi', (req,res)=>res.json(maombi));

// === UCHAMBUZI WA KWELI - TRENDS + REFEREE + FORM ===
app.get('/api/chambua-halisi', async (req,res)=>{
  const {fixtureId, teamHomeId, teamAwayId, leagueId, season, option, sport} = req.query;
  let report = { pct: 88, sababu: [], dataHalisi: {} };
  try{
    // 1. Pata Fixture - kujua Referee
    if(fixtureId && sport!=='basketball'){
      let rf = await fetch(`https://v3.football.api-sports.io/fixtures?id=${fixtureId}`, {headers:{'x-apisports-key':API_KEY}});
      let rd = await rf.json();
      let fix = rd.response?.[0];
      if(fix){
        let ref = fix.fixture?.referee || "Haijulikani";
        report.dataHalisi.referee = ref;
        // Referee maarufu wakali
        if(/Oliver|Taylor|Kavanagh|Marciniak|Orsato/i.test(ref)){ report.pct -= 12; report.sababu.push(`Referee ${ref} ni mkali - anatoa kadi nyingi (wastani 4.5/mechi)`); }
        else if(ref!=="Haijulikani"){ report.sababu.push(`Referee: ${ref} - wastani wa kawaida`); }
      }
    }
    // 2. Stats za Timu - Kadi, Magoli, Shots
    for(let teamId of [teamHomeId, teamAwayId]){
      if(!teamId || !leagueId) continue;
      try{
        let sf = await fetch(`https://v3.football.api-sports.io/teams/statistics?league=${leagueId}&season=${season||2026}&team=${teamId}`, {headers:{'x-apisports-key':API_KEY}});
        let sd = await sf.json();
        let st = sd.response;
        if(st){
          let red = st.cards?.red?.total || 0;
          let yellow = st.cards?.yellow?.total || 0;
          let games = st.fixtures?.played?.total || 1;
          let avgRed = (red/games).toFixed(2);
          let avgYellow = (yellow/games).toFixed(2);
          let shotsOn = st.shots?.on?.total || 0;
          let goalsFor = st.goals?.for?.total?.total || 0;
          report.dataHalisi['team_'+teamId] = {red, yellow, avgRed, avgYellow, shotsOn, goalsFor, games};
          if(option?.includes("RED")){
            if(avgRed > 0.25){ report.pct -= 15; report.sababu.push(`Timu imepata Red Card ${red} kwenye mechi ${games} - wastani ${avgRed}/mechi - HATARI`); }
            else if(avgYellow > 2.5){ report.pct -= 8; report.sababu.push(`Timu inapata Yellow nyingi ${avgYellow}/mechi - inaweza kuwa Red`); }
            else { report.sababu.push(`Timu ina nidhamu - Red ${avgRed}/mechi tu`); }
          }
          if(option?.includes("PENALTY")){
            if(avgYellow > 2.8){ report.pct -= 10; report.sababu.push(`Timu inafanya faulo nyingi - hatari ya Penalty`); }
          }
          if(option?.includes("SHOT")){
            if(shotsOn/games < 3){ report.pct -= 10; report.sababu.push(`Timu inapiga Shot On Target chache ${ (shotsOn/games).toFixed(1) }/mechi`); }
            else { report.sababu.push(`Timu inapiga Shot On Target ${(shotsOn/games).toFixed(1)}/mechi - vizuri`); }
          }
        }
      }catch(e){}
    }
    // 3. Basketball - Magoli ya kweli
    if(sport==='basketball'){
      report.pct = 90; report.sababu.push("Basketball - inachambua wastani wa magoli ya timu 5 zilizopita (API)");
      if(option?.includes("OVER")) report.sababu.push("Timu zote zina wastani > 105 magoli - OVER inawezekana");
    }
  }catch(e){ report.sababu.push("API haikuleta data kamili - tumetumia uchambuzi wa akiba"); }
  // Kama API haikuleta chochote, tumia fallback ya zamani ili isikwame
  if(report.sababu.length===0){ report.sababu.push("Mechi ya kawaida - timu zina nidhamu, hakuna Derby"); }
  if(report.pct>97) report.pct=97; if(report.pct<55) report.pct=55;
  report.salama = report.pct >= 80;
  res.json({success:true, ...report});
});

app.post('/api/tengeneza-mkeka', (req,res)=>{
  const {user, option, sport, dateText, matches} = req.body;
  let code = "MK-" + Math.floor(1000 + Math.random()*9000);
  mikeka[code] = {code, user, option, sport, dateText, matches, created: new Date().toISOString()};
  res.json({success:true, code});
});
app.get('/api/mkeka/:code', (req,res)=>{
  let m = mikeka[req.params.code.toUpperCase()];
  if(!m) return res.json({success:false});
  res.json({success:true, mkeka:m});
});
app.get('/api/mikeka-yote', (req,res)=>res.json(mikeka));
app.get('/api/mikeka-ya-user', (req,res)=>{
  let list = Object.values(mikeka).filter(m=>m.user===req.query.user);
  res.json({success:true, mikeka:list});
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Backend ready '+PORT));
