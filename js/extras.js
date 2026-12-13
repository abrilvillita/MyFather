// ═══════════════════════════════════════════════════════
// MyFather — módulos v5: modales, metas, racha, tienda, perfil, cuaderno, juegos, soporte
// (usa globals de app.js: state, db, L, $, esc, nl2, toast, award, tab, renderApp…)
// ═══════════════════════════════════════════════════════
function openModal(id,html,o={}){
  $(id)?.remove();
  const m=document.createElement('div'); m.className='modal'; m.id=id;
  m.innerHTML=`<div class="card ${o.wide?'wide':''}">${html}</div>`;
  if(!o.sticky) m.addEventListener('mousedown',e=>{ if(e.target===m) m.remove(); });
  document.body.appendChild(m); return m;
}
const closeModal=id=>$(id)?.remove();
const monthName=(y,m)=>{ const s=new Date(y,m,1).toLocaleDateString(state.lang==='en'?'en-US':'es-MX',{month:'long',year:'numeric'}); return s[0].toUpperCase()+s.slice(1); };

// ───────── Compartir / atajos ─────────
function shareVerse(){ shareCard('verse'); }
function askAbout(t){ state.prefill=t; tab('chat'); }
function verseToNote(){ const v=state.verse, en=state.lang==='en'; if(!v) return; const ref=en?v.ref_en:v.ref_es; tab('notebook'); nbEdit(null,{kind:'study',title:ref,verse_ref:ref,body:`“${en?v.verse_en:v.verse_es}”\n\n`+nbTemplate('study')}); }
function devoToNote(){ const d=state.devo, en=state.lang==='en'; if(!d) return; tab('notebook'); nbEdit(null,{kind:'study',title:en?d.title_en:d.title_es,verse_ref:en?d.ref_en:d.ref_es,body:`📖 ${en?d.verse_en:d.verse_es}\n\n`+nbTemplate('study')}); }
function devoBrowse(){
  const en=state.lang==='en', list=state.devos.filter(x=>x.week_num<=state.week).reverse();
  openModal('dbmodal',`<h3 style="font-size:22px;font-weight:900;margin-bottom:12px">📚 ${L('Devocionales anteriores','Past devotionals')}</h3>${list.map(x=>`<div class="row" style="cursor:pointer" onclick="loadDevo(${x.week_num})"><span><small class="muted">${L('Semana','Week')} ${x.week_num}</small><br><b>${esc(en?x.title_en:x.title_es)}</b></span><span>›</span></div>`).join('')||`<div class="empty">—</div>`}`,{wide:true});
}
async function loadDevo(w){ const { data } = await db.from('devotionals').select('*').eq('week_num',w).maybeSingle(); if(data){ state.devo=data; closeModal('dbmodal'); renderApp(); window.scrollTo(0,0); } }

// ───────── Racha: calendario ─────────
async function streakModal(y,m){
  const now=new Date(); y=y??now.getFullYear(); m=m??now.getMonth();
  const f=d=>d.toLocaleDateString('en-CA'), first=new Date(y,m,1), last=new Date(y,m+1,0);
  const { data } = await db.from('activity_days').select('day,xp,lessons').gte('day',f(first)).lte('day',f(last));
  (data||[]).forEach(r=>state.days[r.day]={xp:r.xp,lessons:r.lessons});
  const lead=(first.getDay()+6)%7, names=state.lang==='en'?['M','T','W','T','F','S','S']:['L','M','M','J','V','S','D'];
  let cells=Array(lead).fill('<div class="d none"></div>').join(''), act=0, les=0;
  for(let d=1;d<=last.getDate();d++){ const k=f(new Date(y,m,d)), a=state.days[k], on=(a?.xp||0)>0; if(on){ act++; les+=a.lessons||0; } cells+=`<div class="d ${on?'on':''} ${k===localDate()?'today':''}">${on?'🔥':d}</div>`; }
  const py=m===0?y-1:y, pm=m===0?11:m-1, ny=m===11?y+1:y, nm=m===11?0:m+1, future=new Date(ny,nm,1)>now;
  openModal('smodal',`<div class="center"><div style="font-size:54px">🔥</div><h3 style="font-size:28px;font-weight:900">${liveStreak()} ${L(liveStreak()===1?'día de racha':'días de racha','day streak')}</h3><p class="muted" style="font-weight:600">🛡️ ${state.user.shields||0} ${L('escudos: salvan tu racha si fallas un día','shields: they save your streak if you miss a day')}</p>${!isKid()&&liveStreak()>0?`<button class="btn btn-sun btn-sm" style="margin-top:10px" onclick="shareCard('streak')">↗ ${L('Presumir mi racha','Share my streak')}</button>`:''}</div>
  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:18px"><button class="btn btn-white btn-sm" onclick="streakModal(${py},${pm})">‹</button><b>${monthName(y,m)}</b><button class="btn btn-white btn-sm" ${future?'disabled':''} onclick="streakModal(${ny},${nm})">›</button></div>
  <div class="cal">${names.map(n=>`<div class="h">${n}</div>`).join('')}${cells}</div>
  <p class="center muted" style="font-weight:700;margin-top:14px">${act} ${L(act===1?'día activo':'días activos',act===1?'active day':'active days')} · ${les} ${L(les===1?'lección':'lecciones',les===1?'lesson':'lessons')} ${L('este mes','this month')}</p>
  <div style="display:flex;gap:10px;margin-top:16px"><button class="btn btn-white" onclick="closeModal('smodal');tab('store')">🛡️ ${L('Conseguir escudos','Get shields')}</button><button class="btn btn-primary btn-block" onclick="closeModal('smodal')">${L('Cerrar','Close')}</button></div>`,{wide:true});
}

// ───────── Metas ─────────
function goalModal(first){
  localStorage.setItem('mf-goal-seen','1');
  const cur=state.user.goal||1, em=['','🌱','🌿','🌳','🔥'];
  openModal('gomodal',`<h3 style="font-size:24px;font-weight:900;margin-bottom:4px">${first?L('¡Elige tu meta diaria!','Pick your daily goal!'):L('Tu meta diaria','Your daily goal')}</h3><p class="muted" style="font-weight:600;margin-bottom:16px">${L('¿Cuánto quieres aprender cada día? Puedes cambiarla cuando quieras.','How much do you want to learn each day? You can change it any time.')}</p>
  <div class="goals">${[1,2,3,4].map(i=>`<button class="opt ${i===cur?'sel':''}" onclick="setGoal(${i})"><span><b>${GOAL[i][state.lang]}</b><br><small class="muted">${GOAL[i].n} ${L(GOAL[i].n===1?'lección al día':'lecciones al día',GOAL[i].n===1?'lesson a day':'lessons a day')} · ≈ ${GOAL[i].n*7} ${L('por semana','a week')} · ≈ ${GOAL[i].n*30} ${L('al mes','a month')}</small></span><span style="font-size:30px">${em[i]}</span></button>`).join('')}</div>
  <button class="btn btn-link btn-block" onclick="closeModal('gomodal')">${first?L('Ahora no','Not now'):L('Cancelar','Cancel')}</button>`,{wide:true});
}
async function setGoal(i){
  const { error } = await db.rpc('set_goal',{p_goal:i}); if(error) return toast(L('No se pudo guardar','Could not save'));
  state.user.goal=i; closeModal('gomodal'); toast('🎯 '+GOAL[i][state.lang]); if(['home','account'].includes(state.tab)) renderApp();
}

// ───────── Vidas ─────────
async function heartsModal(inLesson){
  if(isKid()) return;
  if(!inLesson) await loadHearts();
  const h=state.hearts, mins=Math.ceil((h.next||0)/60);
  if(h.unl) return openModal('hmodal',`<div class="center"><div style="font-size:54px">♾️</div><h3 style="font-size:24px;font-weight:900;margin:6px 0">${L('Vidas ilimitadas','Unlimited hearts')}</h3><p class="muted" style="font-weight:600">${L('Con Premium nunca te quedas sin vidas.','With Premium you never run out of hearts.')}</p><button class="btn btn-primary btn-block" style="margin-top:14px" onclick="closeModal('hmodal')">OK</button></div>`);
  const dead=h.n<=0, can=(state.user.coins||0)>=30;
  openModal('hmodal',`<div class="center"><div style="font-size:54px">${dead?'💔':'❤️'}</div><h3 style="font-size:24px;font-weight:900;margin:6px 0">${dead?L('¡Te quedaste sin vidas!','You ran out of hearts!'):`${h.n} / 5 ${L('vidas','hearts')}`}</h3><p class="muted" style="font-weight:600">${L('Pierdes una vida al equivocarte en un ejercicio. Se recarga una cada 30 minutos.','You lose a heart when you get an exercise wrong. One refills every 30 minutes.')}${h.n<5?` ${L('Próxima en','Next in')} ≈ ${mins} min.`:''}</p></div>
  <div style="display:flex;flex-direction:column;gap:10px;margin-top:16px">${h.n<5?`<button class="btn btn-sun btn-block" ${can?'':'disabled'} onclick="refillHearts(${inLesson?1:0})">❤️ ${L('Recargar todas','Refill all')} · ✨ 30${can?'':' ('+L('te faltan Luces','not enough Lights')+')'}</button>`:''}
  ${h.n<5?`<button class="btn btn-green btn-block" onclick="closeModal('hmodal');${inLesson?'closeLesson();':''}tab('practice')">💪 ${L('Practicar y ganar una vida','Practice and earn a heart')}</button>`:''}
  <button class="btn btn-primary btn-block" onclick="closeModal('hmodal');${inLesson?'closeLesson();':''}tab('plans')">♾️ ${L('Vidas ilimitadas con Premium','Unlimited hearts with Premium')}</button>
  <button class="btn btn-white btn-block" onclick="closeModal('hmodal');${inLesson&&dead?'closeLesson()':''}">${dead?L('Esperar y volver luego','Wait and come back'):L('Cerrar','Close')}</button></div>`,{sticky:inLesson&&dead});
}
async function refillHearts(inLesson){
  if(await buyItem('refill',true)){ closeModal('hmodal'); if(inLesson&&LS) drawLesson(); }
}

// ───────── Tienda ─────────
function vStore(){
  const u=state.user, kid=isKid(), items=state.store, boost=u.boost_until&&new Date(u.boost_until)>new Date()?Math.ceil((new Date(u.boost_until)-new Date())/60000):0, pr=isPremium();
  const desc={shield:L('Protege tu racha si fallas un día.','Protects your streak if you miss a day.'),refill:L('Recupera tus 5 vidas al instante.','Refill your 5 hearts instantly.'),boost:L('Doble XP y Luces por 30 minutos.','Double XP and Lights for 30 minutes.')};
  const useCards=items.filter(i=>i.kind==='use'&&!(kid&&i.id==='refill')).map(i=>`<div class="card item"><div class="ic">${i.value}</div><b>${esc(nameOf(i))}</b><small>${desc[i.id]||''}</small><button class="btn btn-sun btn-sm" onclick="buyItem('${i.id}')">✨ ${i.price}</button></div>`).join('');
  const act=(i,eq)=>{ const own=owns(i.id), on=eq===i.value;
    if(on) return `<button class="btn btn-green btn-sm" disabled>✓ ${L('En uso','In use')}</button>`;
    if(own) return `<button class="btn btn-white btn-sm" onclick="equip('${i.id}')">${L('Usar','Use')}</button>`;
    if(i.premium_only&&!pr) return `<button class="btn btn-white btn-sm" onclick="tab('plans')">👑 Premium</button>`;
    return `<button class="btn btn-sun btn-sm" onclick="buyItem('${i.id}')">✨ ${i.price}</button>`; };
  const av=items.filter(i=>i.kind==='avatar').map(i=>`<div class="card item ${(u.avatar||'🕊️')===i.value?'sel':''}"><div class="ic">${i.value}</div><b>${esc(nameOf(i))}</b>${act(i,u.avatar||'🕊️')}</div>`).join('');
  const fr=items.filter(i=>i.kind==='frame').map(i=>`<div class="card item ${(u.frame||'none')===i.value?'sel':''}"><span class="avatar frame-demo fr-${i.value}" style="--s:54px">${esc(u.avatar||'🕊️')}</span><b>${esc(nameOf(i))}</b>${act(i,u.frame||'none')}</div>`).join('');
  const packs=[['coins_100',100,29],['coins_300',300,69],['coins_800',800,149]].map(([id,n,p])=>`<div class="card pack"><div><span class="coin" style="font-size:20px">✨ ${n}</span><div class="muted" style="font-weight:700;font-size:13px">${L('Luces de Fe','Faith Lights')}${n>100?` · ${L('mejor precio','better price')}`:''}</div></div><button class="btn btn-primary btn-sm" ${state.v5?'':'disabled'} onclick="checkout('${id}')">${mxn(p)} MXN</button></div>`).join('');
  return `<h1 class="h1">🛍️ ${L('Tienda','Store')}</h1><p class="h-sub">${L('Gasta tus Luces de Fe ✨ en escudos, vidas, potenciadores y personajes.','Spend your Faith Lights ✨ on shields, hearts, boosters and characters.')}</p>
  <div class="card" style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-bottom:6px"><div style="flex:1;min-width:180px"><div class="muted" style="font-weight:800;font-size:13px;text-transform:uppercase;letter-spacing:.08em">${L('Tus Luces de Fe','Your Faith Lights')}</div><div style="font-size:38px;font-weight:900">✨ ${u.coins||0}</div><div class="muted" style="font-weight:600;font-size:14px">${L('Las ganas completando lecciones, juegos y retos.','You earn them by completing lessons, games and challenges.')} ${pr?L('Premium gana el doble.','Premium earns double.'):''}</div></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><span class="chip">🛡️ ${u.shields||0}/5</span>${kid?'':`<span class="chip">❤️ ${state.hearts.unl?'∞':state.hearts.n}/5</span>`}${boost?`<span class="chip">⚡ ${boost} min</span>`:''}</div></div>
  <div class="shop-sec">${L('Para tu aventura','For your journey')}</div><div class="shop-grid">${useCards}</div>
  <div class="shop-sec">${L('Personajes','Characters')}</div><div class="shop-grid">${av}</div>
  <div class="shop-sec">${L('Marcos de perfil','Profile frames')}</div><div class="shop-grid">${fr}</div>
  <div class="shop-sec">${L('Medallas para tu perfil','Medals for your profile')}</div><div class="shop-grid">${items.filter(i=>i.kind==='medal').map(i=>`<div class="card item"><div class="ic">${i.value}</div><b>${esc(nameOf(i))}</b>${(u.owned||[]).includes(i.id)?`<button class="btn btn-green btn-sm" disabled>✓ ${L('En tu perfil','On your profile')}</button>`:`<button class="btn btn-sun btn-sm" onclick="this.disabled=true;buyItem('${i.id}')">✨ ${i.price}</button>`}</div>`).join('')}</div>
  <div class="shop-sec">${L('Ropa y disfraces','Clothes and costumes')}</div><div class="card center">${myAvatar(96)}<p class="muted" style="font-weight:700;margin:8px 0 12px">${L('Pastorcito, ángel, rey mago, Noé, David y más.','Shepherd, angel, wise king, Noah, David and more.')}</p><button class="btn btn-primary" onclick="openAvatarEditor()">✨ ${L('Vestir mi avatar','Dress my avatar')}</button></div>
  <div class="shop-sec">${L('Conseguir más Luces','Get more Lights')}</div>${state.v5?'':`<p class="muted" style="font-weight:600;margin-bottom:10px">${L('Muy pronto.','Coming soon.')}</p>`}<div class="shop-grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${packs}</div>
  <p class="muted" style="font-size:13px;font-weight:600;margin-top:14px">${L('Pago seguro con Mercado Pago. Las Luces se acreditan en unos segundos.','Secure payment with Mercado Pago. Lights are credited within seconds.')}</p>`;
}
async function buyItem(id,silent){
  const it=state.store.find(i=>i.id===id); if(!it) return false;
  if(id==='refill'&&state.hearts.n>=5&&!state.hearts.unl){ toast(L('Ya tienes todas tus vidas ❤️','You already have all your hearts ❤️')); return false; }
  const { data, error } = await db.rpc('buy_item',{p_item:id});
  if(error){ const m=error.message||''; toast(/not_enough_coins/.test(m)?L('No te alcanzan las Luces ✨. ¡Completa lecciones para ganar más!','Not enough Lights ✨. Complete lessons to earn more!'):/premium_only/.test(m)?L('Este artículo es solo para Premium 👑','This item is Premium only 👑'):/max_shields/.test(m)?L('Ya tienes el máximo de escudos (5)','You already have the maximum of shields (5)'):/already_owned/.test(m)?L('Ya lo tienes','You already own it'):L('No se pudo completar la compra','Could not complete the purchase')); return false; }
  Object.assign(state.user,{ coins:data.coins, shields:data.shields, hearts:data.hearts, boost_until:data.boost_until, owned:data.owned });
  if(id==='refill') state.hearts={ n:5, next:0, unl:state.hearts.unl, at:Date.now() };
  updateChips(); if(!silent){ toast('✅ '+nameOf(it)); } if(state.tab==='store') renderApp();
  if($('pmodal')) profileModal();
  return true;
}
async function equip(id){
  const it=state.store.find(i=>i.id===id); if(!it) return;
  const { error } = await db.rpc('equip_item',{p_item:id}); if(error) return toast(L('No se pudo equipar','Could not equip'));
  if(it.kind==='avatar') state.user.avatar=it.value; else state.user.frame=it.value;
  updateChips(); if(['store','account'].includes(state.tab)) renderApp(); if($('pmodal')) profileModal();
}

// ───────── Perfil ─────────
function profileModal(){
  const u=state.user, pr=isPremium();
  const sel=(i,cur)=>{ const own=owns(i.id)||(i.premium_only&&false); return `<button class="avatar ${i.kind==='frame'?'fr-'+i.value:''}" style="--s:54px;position:relative;${cur===i.value?'outline:4px solid var(--green);outline-offset:2px;':''}${own?'':'opacity:.45;'}cursor:pointer" title="${esc(nameOf(i))}${own?'':' · ✨ '+i.price}" onclick="${own?`equip('${i.id}')`:`closeModal('pmodal');tab('store')`}">${i.kind==='frame'?esc(u.avatar||'🕊️'):i.value}${own?'':'<span style="position:absolute;font-size:14px;transform:translate(16px,16px)">🔒</span>'}</button>`; };
  const avs=state.store.filter(i=>i.kind==='avatar'), frs=state.store.filter(i=>i.kind==='frame');
  openModal('pmodal',`<div class="center"><span class="avatar fr-${esc(u.frame||'none')}" style="--s:92px">${esc(u.avatar||'🕊️')}</span></div>
  <div class="field" style="margin-top:18px"><label>${L('Tu nombre','Your name')}</label><div style="display:flex;gap:8px"><input class="input" id="pf-name" value="${esc(u.name)}" maxlength="60"><button class="btn btn-primary btn-sm" onclick="saveName()">${L('Guardar','Save')}</button></div></div>
  <b style="font-size:13px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em">${L('Personaje','Character')}</b><div style="display:flex;flex-wrap:wrap;gap:14px;margin:10px 0 18px">${avs.map(i=>sel(i,u.avatar||'🕊️')).join('')}</div>
  <b style="font-size:13px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em">${L('Marco','Frame')}</b><div style="display:flex;flex-wrap:wrap;gap:16px;margin:10px 0 18px">${frs.map(i=>sel(i,u.frame||'none')).join('')}</div>
  <p class="muted" style="font-size:13px;font-weight:600">${L('Los personajes y marcos con 🔒 se desbloquean en la Tienda.','Characters and frames with 🔒 unlock in the Store.')}</p>
  <button class="btn btn-white btn-block" style="margin-top:12px" onclick="closeModal('pmodal')">${L('Cerrar','Close')}</button>`,{wide:true});
}
async function saveName(){
  const n=$('pf-name').value.trim().slice(0,60); if(n.length<2) return toast(L('Escribe tu nombre','Enter your name'));
  const { error } = await db.from('profiles').update({full_name:n}).eq('id',state.user.id); if(error) return toast(L('No se pudo guardar','Could not save'));
  state.user.name=n; state.user.full_name=n; toast('✓'); if(state.tab==='home'||state.tab==='account') renderApp();
}

// ───────── Cuaderno ─────────
const nbKinds=()=>[['study','📖',L('Estudio bíblico','Bible study')],['church','⛪',L('Congregación / sermón','Church / sermon')],['prayer','🙏',L('Oración','Prayer')],['gratitude','💛',L('Gratitud','Gratitude')],['free','✍️',L('Libre','Free')]].filter(k=>!isKid()||['prayer','gratitude','free'].includes(k[0]));
function nbTemplate(kind){
  return ({ study:`📖 ${L('Pasaje','Passage')}:\n\n👀 ${L('Observo','I observe')}:\n\n💡 ${L('Interpreto','I interpret')}:\n\n✅ ${L('Aplico','I apply')}:\n`,
    church:`🎤 ${L('Predicador / tema','Speaker / topic')}:\n\n📖 ${L('Pasaje','Passage')}:\n\n📝 ${L('Puntos principales','Main points')}:\n1.\n2.\n3.\n\n✅ ${L('Lo que haré esta semana','What I will do this week')}:\n`,
    prayer:`🙏 ${L('Hoy oro por','Today I pray for')}:\n\n`, gratitude:`💛 ${L('Hoy agradezco','Today I am thankful for')}:\n1.\n2.\n3.\n`, free:'' })[kind]||'';
}
function vNotebook(){
  return `<h1 class="h1">📓 ${isKid()?L('Mi diario','My journal'):L('Mi cuaderno','My notebook')}</h1><p class="h-sub">${isKid()?L('Escribe tus oraciones y lo que agradeces.','Write your prayers and what you are thankful for.'):L('Anota lo que aprendes en la congregación, tus reflexiones y tu estudio bíblico.','Write what you learn at church, your reflections and your Bible study.')}</p>
  <div class="toolbar"><button class="btn btn-primary" onclick="nbEdit()">+ ${L('Nueva nota','New note')}</button><select class="select" id="nb-filter" onchange="state.nbFilter=this.value;nbRender()"><option value="all">${L('Todas','All')}</option>${nbKinds().map(k=>`<option value="${k[0]}" ${state.nbFilter===k[0]?'selected':''}>${k[1]} ${k[2]}</option>`).join('')}</select></div><div id="nb-list"><div class="empty">…</div></div>`;
}
async function nbInit(){
  const { data, error } = await db.from('notes').select('*').order('updated_at',{ascending:false}).limit(300);
  if(error) console.warn('notes',error.message); state.notes=data||[]; nbRender();
}
function nbRender(){
  const el=$('nb-list'); if(!el) return; const f=state.nbFilter||'all', icon=Object.fromEntries(nbKinds().map(k=>[k[0],k[1]]));
  const list=(state.notes||[]).filter(n=>f==='all'||n.kind===f);
  if(!list.length){ el.innerHTML=`<div class="card center"><div style="font-size:52px">📓</div><h3 style="font-weight:900;margin:6px 0">${L('Tu cuaderno está vacío','Your notebook is empty')}</h3><p class="muted" style="font-weight:600;max-width:460px;margin:0 auto 14px">${isKid()?L('Escribe una oración o algo por lo que estás agradecido.','Write a prayer or something you are thankful for.'):L('Prueba una plantilla de estudio (Observo · Interpreto · Aplico) o de sermón para tus notas en la iglesia.','Try a study template (Observe · Interpret · Apply) or a sermon template for your notes at church.')}</p><button class="btn btn-primary" onclick="nbEdit()">+ ${L('Crear mi primera nota','Create my first note')}</button></div>`; return; }
  el.innerHTML=list.map(n=>`<div class="card note-card click" onclick="nbEdit('${n.id}')"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><span class="tag">${icon[n.kind]||'✍️'} ${esc((nbKinds().find(k=>k[0]===n.kind)||[0,0,''])[2])}</span><small class="muted" style="font-weight:700">${new Date(n.updated_at||n.created_at).toLocaleDateString(state.lang==='en'?'en-US':'es-MX',{day:'numeric',month:'short'})}${n.image_path?' · 📷':''}${n.answered?' · ✅':''}</small></div><h3>${esc(n.title||L('Sin título','Untitled'))}</h3>${n.verse_ref?`<small style="color:#9a6a00;font-weight:800">${esc(n.verse_ref)}</small>`:''}<p>${esc((n.body||'').replace(/\n+/g,' '))}</p></div>`).join('');
}
let NB=null;
function nbEdit(id,preset){
  const n=id?state.notes.find(x=>x.id===id):null;
  NB=n?{...n}:{ id:crypto.randomUUID(), isNew:true, kind:preset?.kind||(isKid()?'prayer':'study'), title:preset?.title||'', body:preset?.body??'', verse_ref:preset?.verse_ref||'', layout:'lines', answered:false, image_path:null };
  if(NB.isNew&&!NB.body) NB.body=nbTemplate(NB.kind);
  nbDraw();
}
function nbSync(){ if(!NB||!$('nb-body')) return; NB.title=$('nb-title').value; NB.body=$('nb-body').value; NB.verse_ref=$('nb-ref').value; NB.layout=$('nb-layout').value; const a=$('nb-ans'); if(a) NB.answered=a.checked; }
const nbSize=()=>+localStorage.getItem('mf-nb-size')||18;
function nbDraw(){
  const pr=isPremium(); let el=$('nbed'); if(!el){ el=document.createElement('div'); el.id='nbed'; el.className='ov'; document.body.appendChild(el); }
  const tools=[['📖',L('Versículo','Verse')],['👀',L('Observo','I observe')],['💡',L('Aplicación','Application')],['🙏',L('Oración','Prayer')],['❓',L('Pregunta','Question')],['✅',L('Acción','Action')]];
  el.innerHTML=`<div class="ov-top"><button class="x" onclick="nbClose()">✕</button><b style="flex:1;font-size:18px">${NB.isNew?L('Nueva nota','New note'):L('Editar nota','Edit note')}</b>${NB.isNew?'':`<button class="btn btn-link" style="color:var(--red)" onclick="nbDelete()">🗑</button>`}</div>
  <div class="ov-body"><div class="grid2" style="margin-bottom:0"><div class="field"><label>${L('Tipo','Type')}</label><select class="select" id="nb-kind" onchange="nbKind(this.value)">${nbKinds().map(k=>`<option value="${k[0]}" ${NB.kind===k[0]?'selected':''}>${k[1]} ${k[2]}</option>`).join('')}</select></div><div class="field"><label>${L('Versículo o pasaje (opcional)','Verse or passage (optional)')}</label><input class="input" id="nb-ref" value="${esc(NB.verse_ref||'')}" maxlength="80"></div></div>
  <div class="field"><label>${L('Título','Title')}</label><input class="input" id="nb-title" value="${esc(NB.title)}" maxlength="200"></div>
  <div class="toolbar" style="margin-bottom:6px"><div class="field" style="margin:0"><select class="select" id="nb-layout" onchange="nbSync();nbStyle()"><option value="lines" ${NB.layout==='lines'?'selected':''}>${L('Renglones','Lined')}</option><option value="grid" ${NB.layout==='grid'?'selected':''}>${L('Cuadrícula','Grid')}</option><option value="plain" ${NB.layout==='plain'?'selected':''}>${L('Hoja lisa','Plain')}</option></select></div><button class="pill" onclick="nbFont(-2)">A−</button><button class="pill" onclick="nbFont(2)">A+</button></div>
  <div class="nb-tools">${tools.map(t=>`<button class="pill" onclick="nbInsert('${t[0]} ${t[1]}: ')">${t[0]} ${t[1]}</button>`).join('')}</div>
  <textarea class="nb-body ${NB.layout}" id="nb-body" style="font-size:${nbSize()}px;line-height:${nbSize()<18?30:nbSize()>20?36:32}px">${esc(NB.body)}</textarea>
  <div style="margin-top:14px">${NB.image_path?`<img id="nb-img" class="nb-img" alt=""><button class="btn btn-white btn-sm" onclick="nbRemovePhoto()">${L('Quitar foto','Remove photo')}</button>`:''}
  ${pr?`<label class="btn btn-white btn-sm" style="cursor:pointer">📷 ${NB.image_path?L('Cambiar foto','Change photo'):L('Agregar foto (pantalla, pizarrón…)','Add photo (screen, board…)')}<input type="file" accept="image/*" id="nb-file" style="display:none" onchange="nbPhoto(this)"></label>`:`<button class="btn btn-white btn-sm" onclick="nbClose();tab('plans')">📷 ${L('Agregar foto','Add photo')} · 👑 Premium</button>`}</div>
  ${NB.kind==='prayer'?`<label class="check" style="margin-top:14px"><input type="checkbox" id="nb-ans" ${NB.answered?'checked':''}><span>✅ ${L('Oración respondida','Answered prayer')}</span></label>`:''}</div>
  <div class="ov-foot"><div class="ov-foot-in"><button class="btn btn-green btn-block" onclick="nbSave()">${L('Guardar','Save')}</button></div></div>`;
  if(NB.image_path) db.storage.from('notebook').createSignedUrl(NB.image_path,3600).then(({data})=>{ const im=$('nb-img'); if(im&&data) im.src=data.signedUrl; });
}
function nbStyle(){ const b=$('nb-body'); if(b) b.className='nb-body '+NB.layout; }
function nbFont(d){ nbSync(); localStorage.setItem('mf-nb-size',Math.max(14,Math.min(26,nbSize()+d))); nbDraw(); }
function nbInsert(t){ const b=$('nb-body'); b.value=(b.value&&!b.value.endsWith('\n')?b.value+'\n':b.value)+'\n'+t; b.focus(); b.scrollTop=b.scrollHeight; }
function nbKind(k){ nbSync(); const old=nbTemplate(NB.kind); if(!NB.body.trim()||NB.body===old) NB.body=nbTemplate(k); NB.kind=k; nbDraw(); }
function nbClose(){ $('nbed')?.remove(); NB=null; }
function resizeImg(file,max=1400){ return new Promise((res,rej)=>{ const img=new Image(); img.onload=()=>{ const r=Math.min(1,max/Math.max(img.width,img.height)), c=document.createElement('canvas'); c.width=Math.round(img.width*r); c.height=Math.round(img.height*r); c.getContext('2d').drawImage(img,0,0,c.width,c.height); c.toBlob(b=>b?res(b):rej(new Error('blob')),'image/jpeg',.82); URL.revokeObjectURL(img.src); }; img.onerror=rej; img.src=URL.createObjectURL(file); }); }
async function nbPhoto(inp){
  const f=inp.files?.[0]; if(!f) return; nbSync(); toast(L('Subiendo foto…','Uploading photo…'));
  try{ const blob=await resizeImg(f), path=`${state.user.id}/${NB.id}.jpg`, { error } = await db.storage.from('notebook').upload(path,blob,{contentType:'image/jpeg',upsert:true}); if(error) throw error; NB.image_path=path; nbDraw(); toast('📷 ✓'); }
  catch(e){ console.warn(e); toast(L('No se pudo subir la foto. Revisa que seas Premium.','Could not upload the photo. Check that you are Premium.')); }
}
async function nbRemovePhoto(){ nbSync(); if(NB.image_path) await db.storage.from('notebook').remove([NB.image_path]); NB.image_path=null; nbDraw(); }
async function nbSave(){
  nbSync(); if(!NB.title.trim()&&!NB.body.trim()) return toast(L('Escribe algo primero','Write something first'));
  const row={ id:NB.id, user_id:state.user.id, kind:NB.kind, title:NB.title.trim().slice(0,200), body:NB.body.slice(0,20000), verse_ref:NB.verse_ref?NB.verse_ref.trim().slice(0,80):null, layout:NB.layout, answered:!!NB.answered, image_path:NB.image_path||null, updated_at:new Date().toISOString() };
  const { error } = await db.from('notes').upsert(row); if(error){ console.warn(error); return toast(L('No se pudo guardar. Intenta de nuevo.','Could not save. Please try again.')); }
  nbClose(); toast('✓ '+L('Guardado','Saved'));
  const k='mf-nbxp-'+localDate(); if(!localStorage.getItem(k)){ localStorage.setItem(k,'1'); award(3).then(()=>toast('✓ '+L('Guardado','Saved')+' · ⭐ +3 XP')); }
  if(state.tab==='notebook') nbInit();
}
async function nbDelete(){
  if(!confirm(L('¿Borrar esta nota? No se puede deshacer.','Delete this note? This cannot be undone.'))) return;
  if(NB.image_path) await db.storage.from('notebook').remove([NB.image_path]);
  const { error } = await db.from('notes').delete().eq('id',NB.id); if(error) return toast(L('No se pudo borrar','Could not delete'));
  nbClose(); if(state.tab==='notebook') nbInit();
}

// ───────── Juegos ─────────
const WS_WORDS={ es:{ kids:['FE','LUZ','PAZ','AMOR','VIDA','JESUS','BIBLIA','CRUZ','ESTRELLA','BELEN','MARIA','JOSE'], adult:['FE','LUZ','PAZ','AMOR','VIDA','JESUS','BIBLIA','CRUZ','GRACIA','ORACION','PERDON','ESPERANZA','SALVADOR','PASTOR','IGLESIA','EVANGELIO','MISIONERO','ADVIENTO'] },
  en:{ kids:['FAITH','LIGHT','PEACE','LOVE','LIFE','JESUS','BIBLE','CROSS','STAR','MARY','JOSEPH'], adult:['FAITH','LIGHT','PEACE','LOVE','LIFE','JESUS','BIBLE','CROSS','GRACE','PRAYER','FORGIVE','HOPE','SAVIOR','PASTOR','CHURCH','GOSPEL','MISSION','ADVENT'] } };
function gamesLeft(){ if(isPremium()) return Infinity; return Math.max(0,3-(+localStorage.getItem('mf-g-'+localDate())||0)); }
function gameGate(){
  if(gamesLeft()>0){ if(!isPremium()) localStorage.setItem('mf-g-'+localDate(),(+localStorage.getItem('mf-g-'+localDate())||0)+1); return true; }
  openModal('gmodal',`<div class="center"><div style="font-size:50px">🧩</div><h3 style="font-size:22px;font-weight:900;margin:6px 0">${L('Ya jugaste tus 3 juegos de hoy','You played your 3 games today')}</h3><p class="muted" style="font-weight:600">${L('Vuelve mañana o hazte Premium para jugar sin límite.','Come back tomorrow or go Premium for unlimited play.')}</p><button class="btn btn-primary btn-block" style="margin-top:14px" onclick="closeModal('gmodal');tab('plans')">⭐ ${L('Ver Premium','See Premium')}</button><button class="btn btn-link" onclick="closeModal('gmodal')">${L('Cerrar','Close')}</button></div>`);
  return false;
}
// las actividades abiertas desde Práctica regresan a Práctica
const gameHome = () => state.tab==='practice'?'practice':'games';
function gameShell(title,inner){ $('main').innerHTML=`<div style="display:flex;align-items:center;gap:12px;margin-bottom:18px"><button class="btn btn-white btn-sm" onclick="tab('${gameHome()}')">←</button><h1 class="h1" style="margin:0">${title}</h1></div>${inner}`; window.scrollTo(0,0); }
function gameEnd(xp,msg){
  award(xp).then(()=>{});
  $('game-end').innerHTML=`<div class="win" style="padding:18px 0"><div class="fx-pop">${lucerito(110,'wow')}</div><h2>${msg}</h2><div style="margin:12px 0"><span class="chip">⭐ +${xp} XP</span></div><button class="btn btn-primary" onclick="tab('${gameHome()}')">${gameHome()==='practice'?L('Seguir practicando','Keep practicing'):L('Más juegos','More games')}</button></div>`; fxConfetti();
}
function vGames(){
  const left=gamesLeft(), en=state.lang==='en';
  const g=[['🎯','Quiz',L('7 preguntas rápidas de la Biblia.','7 quick Bible questions.'),"tab('quiz')",false],['🔎',L('Sopa de letras','Word search'),L('Encuentra las palabras escondidas.','Find the hidden words.'),'startWS()',true],['🃏',L('Memoria','Memory'),L('Une las parejas de tarjetas.','Match the pairs of cards.'),'startMem()',true],['📜',L('Ordena el versículo','Order the verse'),L('Pon las palabras en su lugar.','Put the words in place.'),'startOrder()',true],['📚',L('Ordena los libros','Order the books'),L('¿Qué libro va primero en la Biblia?','Which book comes first in the Bible?'),'startBooks()',true],['🕵️',L('¿Quién soy?','Who am I?'),L('Adivina el personaje con pistas.','Guess the character from clues.'),'startWho()',true],['⚖️',L('¿Antiguo o Nuevo?','Old or New?'),L('¿En qué Testamento está cada libro?','Which Testament is each book in?'),'startOT()',true]];
  return `<h1 class="h1">🧩 ${L('Juegos','Games')}</h1><p class="h-sub">${L('Aprende jugando. Cada juego suma XP y Luces ✨.','Learn by playing. Every game earns XP and Lights ✨.')} ${isPremium()?'':`<b>${left}/3 ${L('juegos gratis hoy','free games today')}</b>`}</p><div class="games">${g.map(x=>`<div class="card click center" onclick="${x[3]}"><div style="font-size:48px">${x[0]}</div><h3 style="font-size:20px;font-weight:900;margin:6px 0">${x[1]}</h3><p class="muted" style="font-weight:600">${x[2]}</p>${x[4]&&!isPremium()?`<small class="muted" style="font-weight:700">${L('Cuenta para tus 3 diarios','Counts toward your 3 daily')}</small>`:''}</div>`).join('')}</div>`;
}
// — Sopa de letras —
let WS=null;
function startWS(){
  if(!gameGate()) return; const kid=isKid(), N=kid?8:9, bank=WS_WORDS[state.lang][kid?'kids':'adult'].filter(w=>w.length<=N);
  const words=shuffle(bank).slice(0,kid?4:6), dirs=kid?[[0,1],[1,0]]:[[0,1],[1,0],[1,1],[0,-1],[-1,0]];
  const g=Array.from({length:N},()=>Array(N).fill('')), placed=[];
  words.forEach(w=>{ for(let t=0;t<300;t++){ const [dr,dc]=dirs[Math.floor(Math.random()*dirs.length)], r0=Math.floor(Math.random()*N), c0=Math.floor(Math.random()*N), r1=r0+dr*(w.length-1), c1=c0+dc*(w.length-1);
    if(r1<0||r1>=N||c1<0||c1>=N) continue; let ok=true; for(let i=0;i<w.length;i++){ const ch=g[r0+dr*i][c0+dc*i]; if(ch&&ch!==w[i]){ ok=false; break; } } if(!ok) continue;
    for(let i=0;i<w.length;i++) g[r0+dr*i][c0+dc*i]=w[i]; placed.push(w); break; } });
  const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ'; for(let r=0;r<N;r++) for(let c=0;c<N;c++) if(!g[r][c]) g[r][c]=abc[Math.floor(Math.random()*26)];
  WS={g,N,words:placed,found:new Set(),cells:new Set(),start:null};
  gameShell(L('Sopa de letras','Word search'),`<p class="muted" style="font-weight:600;text-align:center">${L('Toca la primera letra y luego la última de cada palabra.','Tap the first letter, then the last letter of each word.')}</p><div class="words" id="ws-words"></div><div class="ws" id="ws" style="grid-template-columns:repeat(${N},1fr)"></div><div id="game-end"></div>`);
  wsDraw();
}
function wsDraw(){
  const {g,N,words,found,cells,start}=WS;
  $('ws-words').innerHTML=words.map(w=>`<span class="${found.has(w)?'f':''}">${w}</span>`).join('');
  $('ws').innerHTML=g.map((row,r)=>row.map((ch,c)=>`<div class="c ${cells.has(r+','+c)?'found':''} ${start&&start[0]===r&&start[1]===c?'sel':''}" onclick="wsClick(${r},${c})">${ch}</div>`).join('')).join('');
}
function wsClick(r,c){
  if(!WS.start){ WS.start=[r,c]; return wsDraw(); }
  const [r0,c0]=WS.start; WS.start=null; const dr=r-r0, dc=c-c0;
  if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))||(dr===0&&dc===0)) return wsDraw();
  const len=Math.max(Math.abs(dr),Math.abs(dc))+1, sr=Math.sign(dr), sc=Math.sign(dc); let s='', pos=[];
  for(let i=0;i<len;i++){ s+=WS.g[r0+sr*i][c0+sc*i]; pos.push((r0+sr*i)+','+(c0+sc*i)); }
  const rev=[...s].reverse().join(''), w=WS.words.find(x=>(x===s||x===rev)&&!WS.found.has(x));
  if(w){ WS.found.add(w); pos.forEach(p=>WS.cells.add(p)); wsDraw(); if(WS.found.size===WS.words.length) gameEnd(8,L('¡Encontraste todas!','You found them all!')); }
  else { wsDraw(); $('ws').classList.add('shake'); setTimeout(()=>$('ws')?.classList.remove('shake'),300); }
}
// — Memoria —
let MEM=null;
function startMem(){
  if(!gameGate()) return; const e=['🕊️','🐑','🦁','🐟','⭐','⛵','🌿','🔥']; MEM={cards:shuffle([...e,...e]),up:[],done:new Set(),moves:0,lock:false};
  gameShell(L('Memoria','Memory'),`<p class="center muted" style="font-weight:800" id="mem-moves"></p><div class="mem" id="mem"></div><div id="game-end"></div>`); memDraw();
}
function memDraw(){
  $('mem-moves').textContent=`${L('Movimientos','Moves')}: ${MEM.moves}`;
  $('mem').innerHTML=MEM.cards.map((c,i)=>{ const done=MEM.done.has(i), up=MEM.up.includes(i); return `<button class="${done?'done':up?'up':''}" onclick="memFlip(${i})">${done||up?c:'✝'}</button>`; }).join('');
}
function memFlip(i){
  if(MEM.lock||MEM.up.includes(i)||MEM.done.has(i)) return; MEM.up.push(i); memDraw();
  if(MEM.up.length===2){ MEM.moves++; const [a,b]=MEM.up;
    if(MEM.cards[a]===MEM.cards[b]){ MEM.done.add(a); MEM.done.add(b); MEM.up=[]; memDraw(); if(MEM.done.size===16) gameEnd(MEM.moves<=12?10:6,`${L('¡Lo lograste en','You did it in')} ${MEM.moves} ${L('movimientos!','moves!')}`); }
    else{ MEM.lock=true; setTimeout(()=>{ MEM.up=[]; MEM.lock=false; if($('mem')) memDraw(); },850); } }
}
// — Ordena el versículo —
let ORD=null;
function startOrder(){
  if(!gameGate()) return; const key=state.lang==='en'?'steps_en':'steps_es', max=isKid()?12:16, pool=[];
  state.lessons.filter(l=>!!l.is_kids===isKid()).forEach(l=>(l[key]||[]).forEach(s=>{ if(s.type==='verse'){ const w=s.text.split(/\s+/); if(w.length>=5&&w.length<=max) pool.push({words:w,ref:s.ref}); } }));
  if(!pool.length) return toast(L('Aún no hay versículos disponibles','No verses available yet'));
  const v=pool[Math.floor(Math.random()*pool.length)];
  ORD={words:v.words,ref:v.ref,chips:shuffle(v.words.map((w,i)=>({w,i,used:false}))),next:0,miss:0};
  gameShell(L('Ordena el versículo','Order the verse'),`<p class="muted center" style="font-weight:600">${L('Toca las palabras en el orden correcto.','Tap the words in the right order.')} · <b>${esc(ORD.ref)}</b></p><div class="wline" id="wline"></div><div class="wchips" id="wchips"></div><div id="game-end"></div>`); ordDraw();
}
function ordDraw(){
  $('wline').innerHTML=ORD.words.slice(0,ORD.next).map(w=>`<span class="wchip" style="box-shadow:none;border-color:var(--green)">${esc(w)}</span>`).join('');
  $('wchips').innerHTML=ORD.chips.map((c,k)=>`<button class="wchip ${c.used?'used':''}" onclick="ordTap(${k})">${esc(c.w)}</button>`).join('');
}
function ordTap(k){
  const c=ORD.chips[k]; if(c.used) return;
  if(c.w===ORD.words[ORD.next]){ c.used=true; ORD.next++; ordDraw(); if(ORD.next===ORD.words.length) gameEnd(Math.max(4,10-Math.floor(ORD.miss/2)),`“${ORD.words.join(' ')}” — ${ORD.ref}`); }
  else { ORD.miss++; const l=$('wline'); l.classList.add('shake'); setTimeout(()=>l.classList.remove('shake'),300); }
}

// ───────── Soporte ─────────
const supportTypes=()=>[['bug',L('Algo no funciona o se trabó','Something is broken or stuck')],['payment',L('Pago o Premium','Payment or Premium')],['account',L('Mi cuenta o acceso','My account or sign-in')],['content',L('Contenido o lección','Content or lesson')],['idea',L('Idea o sugerencia','Idea or suggestion')],['other',L('Otro','Other')]];
function supportModal(pre){
  openModal('cmodal',`<h3 style="font-size:23px;font-weight:900;margin-bottom:4px">🛟 ${L('Ayuda y soporte','Help & support')}</h3><p class="muted" style="font-weight:600;margin-bottom:14px">${L('Cuéntanos qué pasó y te respondemos a','Tell us what happened and we will reply to')} <b>${esc(state.user.email)}</b>.</p>
  <div class="field"><label>${L('¿Cuál es el motivo?','What is this about?')}</label><select class="select" id="c-type">${supportTypes().map(t=>`<option value="${t[0]}" ${pre===t[0]?'selected':''}>${t[1]}</option>`).join('')}</select></div>
  <div class="field"><label>${L('Cuéntanos con detalle','Tell us the details')}</label><textarea class="textarea" id="c-msg" rows="5" maxlength="3000" placeholder="${L('Qué estabas haciendo, qué esperabas que pasara y qué pasó…','What you were doing, what you expected and what happened…')}"></textarea></div>
  <div style="display:flex;gap:10px"><button class="btn btn-white" onclick="closeModal('cmodal')">${L('Cancelar','Cancel')}</button><button class="btn btn-primary btn-block" id="c-send" onclick="sendSupport()">${L('Enviar reporte','Send report')}</button></div>
  <p class="muted" style="font-size:12px;font-weight:600;margin-top:12px">${L('Enviamos tu nombre, correo y plan para poder ayudarte.','We send your name, email and plan so we can help.')}</p>`,{wide:true});
}
async function sendSupport(){
  const type=$('c-type').value, msg=$('c-msg').value.trim(); if(msg.length<10) return toast(L('Cuéntanos un poco más (mínimo 10 letras)','Tell us a bit more (at least 10 characters)'));
  $('c-send').disabled=true;
  const post=body=>authHeaders().then(h=>fetch(`${CF}/contact`,{method:'POST',headers:h,body:JSON.stringify(body)}));
  const base={name:state.user.name,email:state.user.email,type,msg,lang:state.lang,page:state.tab};
  try{
    let r=await post(base);
    if(r.status===400){ // Worker anterior: no conoce los tipos nuevos → mandamos todo en el mensaje
      const label=(supportTypes().find(t=>t[0]===type)||[0,type])[1], when=new Date().toLocaleString('es-MX',{timeZone:'America/Mexico_City'});
      r=await post({...base,type:'support',msg:`[${label}] ${isPremium()?'Premium':'Free'} · ${when} (CDMX)\n\n${msg}`});
    }
    if(!r.ok) throw new Error(r.status);
    closeModal('cmodal'); toast('✅ '+L('¡Reporte enviado! Te respondemos a tu correo.','Report sent! We will reply to your email.'));
  }catch(e){ $('c-send').disabled=false; toast(L('No se pudo enviar. Intenta de nuevo o escribe a texthumanapp@gmail.com','Could not send. Try again or write to texthumanapp@gmail.com')); }
}
