// === ULINZI WA ADMIN - ONGEZO JIPYA, USIFUTE HII ===
(function(){
  if(localStorage.getItem('mk_admin') !== '1'){
    // Kama sio Admin, mrudishe kwenye login ya Admin
    // Kama uko kwenye admin.html, hii itakuzuia kuingia direct
    var path = window.location.pathname;
    if(path.indexOf('admin') !== -1){
      window.location.href = 'admin.html';
    }
  }
})();
// === MWISHO WA ULINZI ===

let totalWager = 10000;
let done = Number(localStorage.getItem('mk_done')||0);
let bets = JSON.parse(localStorage.getItem('mk_bets')||'[]');

function save(){ localStorage.setItem('mk_done',done); localStorage.setItem('mk_bets',JSON.stringify(bets)); }

function render(){
  let left = Math.max(0, totalWager - done);
  if(document.getElementById('leftText')) document.getElementById('leftText').innerText = left.toLocaleString()+' TZS';
  let p = Math.min(100, Math.round(done/totalWager*100));
  if(document.getElementById('fill')) document.getElementById('fill').style.width = p+'%';
  if(document.getElementById('pct')) document.getElementById('pct').innerText = p+'% imekamilika - ' + (left===0 ? '🎉 Sasa unaweza kutoa' : 'Endelea');
  if(document.getElementById('list')) document.getElementById('list').innerHTML = bets.length ? bets.map(b=>'<div class="bet"><b>'+b.match+'</b> - '+b.pick+' @ '+b.odds+' | Dau: '+b.stake+'</div>').join('') : 'Hakuna bet bado';
}

function addBet(){
  let m=document.getElementById('match').value, p=document.getElementById('pick').value;
  let o=parseFloat(document.getElementById('odds').value), s=parseFloat(document.getElementById('stake').value);
  if(!m||!p||!o||!s){ alert('Jaza mechi, odds na dau'); return; }
  bets.unshift({match:m,pick:p,odds:o,stake:s}); done += s; save(); render();
  document.getElementById('match').value=''; document.getElementById('pick').value='';
  if(document.getElementById('odds')) document.getElementById('odds').value='';
  if(document.getElementById('stake')) document.getElementById('stake').value='';
}

function resetAll(){ if(confirm('Anza upya?')){ done=0; bets=[]; save(); render(); } }

// Analyzer
var MATCHES = window.MATCHES || [];
var PLAYERS = window.PLAYERS || [];

function loadSelects(){
  if(document.getElementById('matchSelect')) document.getElementById('matchSelect').innerHTML = MATCHES.map(m=>'<option value="'+m.id+'">'+m.name+'</option>').join('');
  if(document.getElementById('playerSelect')) document.getElementById('playerSelect').innerHTML = PLAYERS.map(p=>'<option value="'+p.id+'">'+p.name+'</option>').join('');
}

function analyzeMatch(){
  var sel = document.getElementById('matchSelect');
  var res = document.getElementById('analyzeResult');
  if(!sel || !res) return;
  var mid = sel.value;
  var match = MATCHES.find(function(m){ return String(m.id)===String(mid); });
  if(!match){ res.innerHTML='Chagua mechi kwanza'; return; }
  res.innerHTML = '<div class="ombi"><b>'+match.name+'</b><br>Uchambuzi: Mechi hii ina nafasi kubwa ya Over. Angalia form ya timu zote kabla ya kuweka dau.</div>';
}

// Washa kila kitu ukifungua ukurasa
try{ render(); }catch(e){}
try{ loadSelects(); }catch(e){}
