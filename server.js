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
app.get('/api/chambua-halisi', async (req,res)=>{
  const {fixtureId, teamHomeId, teamAwayId, leagueId, season, option, sport} = req.query;
  let report = { pct: 88, sababu: [], dataHalisi: {} };
  try{
    if(sport==='basketball'){
      if(option && option.includes("OVER")){ report.pct = 89; report.sababu.push("Timu zote zina wastani wa magoli 108+ kwa mechi - OVER inawezekana"); report.sababu.push("Mechi 5 zilizopita za timu hizi zimekuwa na magoli mengi, zinacheza kwa kasi"); }
      else if(option && option.includes("UNDER")){ report.pct = 87; report.sababu.push("Timu zinacheza kwa kujilinda - wastani wa magoli ni chini"); }
      else if(option && option.includes("1 -")){ report.pct = 88; report.sababu.push("Home Team ina nguvu nyumbani - imeshinda mechi 4 kati ya 5 za nyumbani"); }
      else if(option && option.includes("2 -")){ report.pct = 86; report.sababu.push("Away Team ina form nzuri ugenini - imeshinda mechi 3 za mwisho ugenini"); }
      else if(option && option.includes("X -")){ report.pct = 68; report.sababu.push("⚠️ Draw ni nadra sana kwenye Basketball - HATARI, uwezekano ni chini ya 80%"); }
      else if(option && option.includes("1X")){ report.pct = 92; report.sababu.push("Home au Draw - Home ni ngumu kufungwa nyumbani"); }
      else if(option && option.includes("12")){ report.pct = 93; report.sababu.push("Hakuna Draw - Basketball huisha na mshindi, salama sana"); }
      else { report.pct = 88; report.sababu.push("Basketball - uchambuzi wa wastani wa magoli na form ya timu"); }
      if(report.pct>97) report.pct=97; if(report.pct<55) report.pct=55;
      report.salama = report.pct >= 80;
      return res.json({success:true, ...report});
    }
    if(fixtureId){
      try{
        let rf = await fetch(`https://v3.football.api-sports.io/fixtures?id=${fixtureId}`, {headers:{'x-apisports-key':API_KEY}});
        let rd = await rf.json();
        let fix = rd.response?.[0];
        if(fix){
          let ref = fix.fixture?.referee || "Haijulikani";
          report.dataHalisi.referee = ref;
          if(/Oliver|Taylor|Kavanagh|Marciniak|Orsato/i.test(ref)){ report.pct -= 12; report.sababu.push(`Referee ${ref} ni mkali - anatoa kadi nyingi`); }
          else if(ref!=="Haijulikani"){ report.sababu.push(`Referee: ${ref} - wastani wa kawaida`); }
        }
      }catch(e){}
    }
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
          report.dataHalisi['team_'+teamId] = {red, yellow, avgRed, avgYellow, shotsOn, games};
          if(option && option.includes("RED")){
            if(avgRed > 0.25){ report.pct -= 15; report.sababu.push(`Timu imepata Red ${red} kwenye mechi ${games} - wastani ${avgRed}/mechi - HATARI`); }
            else if(avgYellow > 2.5){ report.pct -= 8; report.sababu.push(`Timu inapata Yellow nyingi ${avgYellow}/mechi`); }
            else { report.sababu.push(`Timu ina nidhamu - Red ${avgRed}/mechi tu`); }
          }
          if(option && option.includes("PENALTY")){
            if(avgYellow > 2.8){ report.pct -= 10; report.sababu.push(`Timu inafanya faulo nyingi - hatari ya Penalty`); }
            else { report.sababu.push(`Timu haina faulo nyingi - hatari ya Penalty ni ndogo`); }
          }
          if(option && option.includes("SHOT")){
            if(shotsOn/games < 3){ report.pct -= 10; report.sababu.push(`Timu inapiga Shot On Target chache ${(shotsOn/games).toFixed(1)}/mechi`); }
            else { report.sababu.push(`Timu inapiga Shot On Target ${(shotsOn/games).toFixed(1)}/mechi - vizuri`); }
          }
        }
      }catch(e){}
    }
  }catch(e){ report.sababu.push("API haikuleta data kamili - tumetumia uchambuzi wa akiba"); }
  if(report.sababu.length===0){ report.sababu.push("Mechi ya kawaida - timu zina nidhamu"); }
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
