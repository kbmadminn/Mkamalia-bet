const MATCHES = [
  {id:"leeds_cov", name:"Leeds vs Coventry - Kesho 6PM", redRisk:"CHINI SANA", redPct:85, penPct:80, reason:"Leeds 0 Red Card msimu huu. Mwamuzi Paul Tierney anatoa kadi 3.4 tu kwa mechi. Mechi inatabiriwa 1-0 / 2-0 tulivu.", verdict:"✅ SAFE - Mechi safi zaidi", color:"#22c55e"},
  {id:"palace_hull", name:"Crystal Palace vs Hull - Jumapili", redRisk:"CHINI", redPct:72, penPct:68, reason:"Hull 0 Red Card msimu huu. Palace 2 tu. Mechi ya wastani.", verdict:"🟡 WASTANI - Inawezekana", color:"#facc15"},
  {id:"everton_liv", name:"Everton vs Liverpool - Derby", redRisk:"JUU SANA", redPct:25, penPct:30, reason:"Merseyside Derby! Fujo, foul nyingi, kadi nyingi, penalty rahisi kutokea. USIWEKE No Red hapa.", verdict:"❌ HATARI - Usiguse", color:"#f87171"},
  {id:"arsenal_city", name:"Arsenal vs Man City - Kubwa", redRisk:"JUU", redPct:40, penPct:45, reason:"Mechi kubwa ya ubingwa, presha kubwa. Arsenal 0 Red lakini City wanakimbiza mechi.", verdict:"⚠️ HATARI - Epuka", color:"#f87171"},
];

const PLAYERS = [
  {id:"dcl", name:"Dominic Calvert-Lewin - Leeds - 1.17", hitRate:85, starts:11, mins:953, sot:16, verdict:"✅ SAFE - Anza nae", color:"#22c55e", reason:"Ameanza 11/11, SOT kwenye 85% ya mechi. Straika wa kwanza."},
  {id:"nmecha", name:"Lukas Nmecha - Leeds - 1.10", hitRate:22, starts:1, mins:205, sot:1, verdict:"⚠️ MTEGO - Usimweke", color:"#f87171", reason:"Odds ndogo inakudanganya! Ameanza mechi 1 tu kati ya 9. Anaweza kukaa benchi."},
  {id:"okafor", name:"Noah Okafor - Leeds - 1.26", hitRate:40, starts:7, mins:555, sot:4, verdict:"🟡 WASTANI", color:"#facc15", reason:"Ameanza 7/10. SOT 4 tu msimu huu."},
  {id:"james", name:"Daniel James - Leeds - 1.34", hitRate:0, starts:1, mins:119, sot:0, verdict:"❌ HATARI", color:"#f87171", reason:"Ameanza mechi 1 tu, SOT 0 msimu huu."},
  {id:"rudoni", name:"Jack Rudoni - Coventry - 1.45", hitRate:64, starts:11, mins:990, sot:7, verdict:"✅ SAFE wa Coventry", color:"#22c55e", reason:"Kiungo bora wa Coventry, anaanza kila mechi."},
];
