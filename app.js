let totalWager = 10000;
let done = Number(localStorage.getItem('mk_done')||0);
let bets = JSON.parse(localStorage.getItem('mk_bets')||'[]');

function save(){ localStorage.setItem('mk_done',done); localStorage.setItem('mk_bets',JSON.stringify(bets)); render(); }

function render(){
  let left = Math.max(0, totalWager - done);
  document.getElementById('leftText').innerText = left.toLocaleString()+' TZS';
  let p = Math.min(100, Math.round(done/totalWager*100));
  document.getElementById('fill').style.width = p+'%';
  document.getElementById('pct').innerText = p+'% imekamilika - ' + (left===0 ? '🎉 Sasa unaweza kutoa pesa!' : 'Bado '+left.toLocaleString());
  document.getElementById('list').innerHTML = bets.length ? bets.map(b=>`<div class="bet"><b>${b.match}</b><br><span class="small">${b.pick} @ ${b.odds} - ${b.stake} TZS</span></div>`).join('') : '<p class="small">Hakuna bet bado.</p>';
}

function addBet(){
  let m=document.getElementById('match').value, p=document.getElementById('pick').value;
  let o=parseFloat(document.getElementById('odds').value), s=parseFloat(document.getElementById('stake').value);
  if(!m||!o||!s){ alert('Jaza mechi, odds na dau'); return; }
  bets.unshift({match:m,pick:p,odds:o,stake:s}); done += s; save();
  document.getElementById('match').value=''; document.getElementById('pick').value='';
}
function resetAll(){ if(confirm('Anza upya?')){ done=0; bets=[]; save(); } }

// Analyzer
function loadSelects(){
  document.getElementById('matchSelect').innerHTML = MATCHES.map(m=>`<option value="${m.id}">${m.name}</option>`).join('');
  document.getElementById('playerSelect').innerHTML = PLAYERS.map(p=>`<option value="${p.id}">${p.name}</option>`).join('');
}
function analyzeMatch(){
  let m = MATCHES.find(x=>x.id===document.getElementById('matchSelect').value);
  document.getElementById('matchResult').innerHTML = `<div class="safeBox"><b style="color:${m.color}">${m.verdict}</b><br><br>No Red Card: <b>${m.redPct}%</b><br>No Penalty: <b>${m.penPct}%</b><br>Hatari ya Red: ${m.redRisk}<br><br>${m.reason}</div>`;
}
function analyzePlayer(){
  let p = PLAYERS.find(x=>x.id===document.getElementById('playerSelect').value);
  document.getElementById('playerResult').innerHTML = `<div class="safeBox"><b style="color:${p.color}">${p.verdict}</b><br><br>Hit Rate SOT: <b>${p.hitRate}%</b><br>Ameanza: ${p.starts} mechi | Dakika: ${p.mins} | SOT: ${p.sot}<br><br>${p.reason}</div>`;
}
loadSelects(); analyzeMatch(); analyzePlayer(); render();
