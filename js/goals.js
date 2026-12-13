// ═══════════════════════════════════════════════════════
// Reto y medalla de cada mes, y logros con estampas.
// Todo se calcula con tu actividad real; no hay nada que "reclamar".
// ═══════════════════════════════════════════════════════
const MONTH_XP=300;
// [es, en, emoji, color] por mes (enero = 0)
const MEDALS=[
  ['Nuevo comienzo','New beginning','🌅','#FF7A29'],['Corazón','Heart','💗','#F0525A'],['Olivo','Olive branch','🌿','#1E9B60'],['Resurrección','Resurrection','🌄','#D98F00'],
  ['Lirios','Lilies','🌷','#8B5CF6'],['Fuego','Flame','🔥','#FF7A29'],['Pescador','Fisherman','🎣','#2F6BFF'],['Cosecha','Harvest','🌾','#D98F00'],
  ['Arpa','Harp','🎵','#8B5CF6'],['Cedro','Cedar','🌲','#1E9B60'],['Gratitud','Gratitude','🙏','#B7791F'],['Estrella de Belén','Star of Bethlehem','🌟','#2F6BFF'],
];
const monthKey=(d=new Date())=>d.toLocaleDateString('en-CA').slice(0,7);
const medalName=k=>MEDALS[+k.slice(5,7)-1][state.lang==='en'?1:0]+' '+k.slice(0,4);
const medalHTML=(k,locked,size=76)=>{ const m=MEDALS[+k.slice(5,7)-1]; return `<div class="medal ${locked?'off':''}" style="--mc:${m[3]};--ms:${size}px" title="${esc(medalName(k))}"><span>${m[2]}</span></div>`; };

async function loadGoals(){
  const { data } = await db.from('activity_days').select('day,xp,lessons').order('day',{ascending:false}).limit(1000);
  const months={}; (data||[]).forEach(r=>{ const k=r.day.slice(0,7); months[k]=(months[k]||0)+r.xp; });
  state.months=months; return months;
}
const monthXp=()=>Object.entries(state.days).filter(([d])=>d.startsWith(monthKey())).reduce((s,[,v])=>s+(v.xp||0),0);
const myMedals=()=>Object.entries(state.months||{}).filter(([,xp])=>xp>=MONTH_XP).map(([k])=>k).sort().reverse();

// tarjeta del reto del mes (inicio y perfil)
function monthCard(){
  const k=monthKey(), xp=Math.min(MONTH_XP,monthXp()), now=new Date(), left=new Date(now.getFullYear(),now.getMonth()+1,0).getDate()-now.getDate();
  return `<div class="card month-card">${medalHTML(k,xp<MONTH_XP,70)}<div style="flex:1;min-width:0"><span class="tag sun">${L('Reto del mes','Monthly challenge')}</span><b>${esc(medalName(k))}</b><div class="bar"><i style="width:${xp/MONTH_XP*100}%"></i></div><small class="muted">${xp>=MONTH_XP?L('¡Medalla ganada! 🎉','Medal earned! 🎉'):`${xp} / ${MONTH_XP} XP · ${L(`quedan ${left} días`,`${left} days left`)}`}</small></div></div>`;
}

// logros: [id, emoji, es, en, meta, cómo medir]
const BADGES=[
  ['first','🌱','Primer paso','First step',1,()=>doneCount()],['l10','📚','10 lecciones','10 lessons',10,()=>doneCount()],['l20','🎓','20 lecciones','20 lessons',20,()=>doneCount()],['l50','🏅','50 lecciones','50 lessons',50,()=>doneCount()],
  ['x100','⭐','100 XP','100 XP',100,()=>state.user.xp||0],['x300','🌟','300 XP','300 XP',300,()=>state.user.xp||0],['x1000','💫','1,000 XP','1,000 XP',1000,()=>state.user.xp||0],['x5000','🌠','5,000 XP','5,000 XP',5000,()=>state.user.xp||0],
  ['s3','🔥','Racha de 3','3-day streak',3,()=>liveStreak()],['s7','🗓️','Una semana','One week',7,()=>liveStreak()],['s30','🏆','Un mes','One month',30,()=>liveStreak()],['s100','👑','100 días','100 days',100,()=>liveStreak()],
];
const doneCount=()=>Object.values(state.progress).filter(p=>p.completed).length;
const badgesEarned=()=>BADGES.filter(b=>b[5]()>=b[4]);
function badgesHTML(){
  return `<div class="badges">${BADGES.map(([id,e,es,en,goal,get])=>{ const v=Math.min(goal,get()), ok=v>=goal; return `<div class="stamp ${ok?'on':''}"><div>${e}</div><b>${L(es,en)}</b><small>${ok?'✓':v+' / '+goal}</small></div>`; }).join('')}</div>`;
}
