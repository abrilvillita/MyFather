// ═══════════════════════════════════════════════════════
// MyFather — app (v3). Cuenta por correo + contraseña. El modo niño/adulto
// se decide UNA vez al registrarse (por fecha de nacimiento) y no se puede cambiar.
// ═══════════════════════════════════════════════════════
const SUPABASE_URL = 'https://eumxuuvtixkojkjuzyyo.supabase.co';
const SUPABASE_ANON = 'sb_publishable_oJ3vw1YnAbrio787fBDyGg_7PEg3jkO';
const CF = 'https://myfather-api.mirandavilla341.workers.dev';
const db = window.__mfDb || (window.__mfDb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON, { auth:{ storageKey:'mf-auth' } }));

// ── Reglas de negocio (los límites reales los aplica el servidor; esto es solo para mostrar) ──
const AI_LIMIT = { free:15, premium:400 };
const FREE_BY_TRACK = { biblia:6, iglesia:3, vida:3, valores:4 };   // lecciones gratis por ruta (Premium: todas)
const PRICES = { premium:159, premium_year:1390 };                  // MXN, pago único (el servidor valida el monto real)
const GOAL = [null,{n:1,es:'Casual',en:'Casual'},{n:2,es:'Regular',en:'Regular'},{n:3,es:'En serio',en:'Serious'},{n:5,es:'Intenso',en:'Intense'}];

const _l0 = localStorage.getItem('mf-lang') || ((navigator.language||'es').toLowerCase().startsWith('en')?'en':'es');
const state = { user:null, lang:_l0, tab:'home', v5:false, track:'biblia',
  lessons:[], progress:{}, verse:null, devo:null, devos:[], store:[], days:{}, hearts:{n:5,next:0,unl:false},
  aiUsed:0, quiz:null, chat:[], busy:false };

const L = (es,en)=> state.lang==='en' ? en : es;
const $ = id => document.getElementById(id);
const esc = s => String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nl2 = s => esc(s).replace(/\n/g,'<br>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>');
const localDate = () => new Date().toLocaleDateString('en-CA');
const ageOf = bd => { if(!bd) return null; const b=new Date(bd), n=new Date(); let a=n.getFullYear()-b.getFullYear(); if(n<new Date(n.getFullYear(),b.getMonth(),b.getDate())) a--; return a; };

async function authHeaders(){ const { data:{ session } } = await db.auth.getSession(); return { 'Content-Type':'application/json', 'Authorization':'Bearer '+(session?.access_token||'') }; }
function toast(m){ const t=$('toast'); t.textContent=m; t.className='toast show'; clearTimeout(toast._t); toast._t=setTimeout(()=>t.className='toast',3200); }

// ── Estado derivado del usuario ──
const isKid = () => state.user?.account_type==='kids';
const isTeen = () => { const a=ageOf(state.user?.birthdate); return a!==null && a>=13 && a<18; };
const isPremium = () => state.user?.plan==='premium' && (!state.user.plan_expires_at || new Date(state.user.plan_expires_at)>new Date());
const aiLeft = () => Math.max(0,(isPremium()?AI_LIMIT.premium:AI_LIMIT.free)+(state.user?.extra_msgs||0)-state.aiUsed);
function liveStreak(){ const u=state.user; if(!u||!u.streak) return 0; if(!u.last_active) return 0;
  const days=Math.round((new Date(localDate())-new Date(u.last_active))/864e5); return (days<=1||(days===2&&(u.shields||0)>0))?u.streak:0; }
const doneToday = () => state.user?.last_active===localDate();
const goalTarget = () => GOAL[state.user?.goal||1].n;
const lessonsToday = () => state.days[localDate()]?.lessons||0;
const nameOf = it => state.lang==='en'?it.name_en:it.name_es;
const owns = id => { const it=state.store.find(s=>s.id===id); return !!it && (it.price===0 || (state.user?.owned||[]).includes(id)); };
function shiftDate(n){ const d=new Date(); d.setDate(d.getDate()+n); return d.toLocaleDateString('en-CA'); }

// ══════════════ Datos ══════════════
async function loadContent(){
  const now=new Date(), day=Math.floor((now-new Date(now.getFullYear(),0,0))/864e5), week=Math.min(52,Math.ceil(day/7));
  const [v,d,l,s,dv] = await Promise.all([
    db.from('daily_verses').select('*').eq('day_of_year',day).maybeSingle(),
    db.from('devotionals').select('*').eq('week_num',week).maybeSingle(),
    db.from('lessons_content').select('*').order('order_num'),
    db.from('store_items').select('*').order('sort'),
    db.from('devotionals').select('week_num,title_es,title_en').order('week_num'),
  ]);
  state.verse=v.data; state.devo=d.data; state.lessons=l.data||[]; state.store=s.data||[]; state.devos=dv.data||[]; state.week=week;
}
async function loadHearts(){
  if(!state.user || isKid()) { state.hearts={n:5,next:0,unl:true}; return; }
  const { data } = await db.rpc('hearts_state'); const r=data?.[0];
  if(r) state.hearts={ n:r.o_hearts, next:r.o_next_in, unl:r.o_unlimited, at:Date.now() };
}
async function loadUserData(){
  const u=state.user; if(!u) return;
  const [p,a,ad] = await Promise.all([
    db.from('lesson_progress').select('lesson_id,progress,completed,created_at').eq('user_id',u.id),
    db.from('ai_usage').select('msgs_used').eq('user_id',u.id).eq('period_start',new Date(new Date().getFullYear(),new Date().getMonth(),1).toLocaleDateString('en-CA')).maybeSingle(),
    db.from('activity_days').select('day,xp,lessons').gte('day',shiftDate(-62)),
  ]);
  state.progress={}; (p.data||[]).forEach(r=>state.progress[r.lesson_id]=r);
  state.aiUsed=a.data?.msgs_used||0;
  state.days={}; (ad.data||[]).forEach(r=>state.days[r.day]={xp:r.xp,lessons:r.lessons});
  await loadHearts();
}
async function hydrate(session){
  let prof=null;
  for(let i=0;i<4 && !prof;i++){ const r=await db.from('profiles').select('*').eq('id',session.user.id).maybeSingle(); prof=r.data; if(!prof) await new Promise(r=>setTimeout(r,500)); }
  if(!prof){ toast(L('No pudimos cargar tu perfil. Intenta de nuevo.','Could not load your profile. Please try again.')); await db.auth.signOut(); return false; }
  state.user={ ...prof, email:session.user.email, name:prof.full_name };
  if(prof.lang && prof.lang!==state.lang){ state.lang=prof.lang; localStorage.setItem('mf-lang',prof.lang); }
  document.body.classList.toggle('kids',isKid());
  document.documentElement.lang=state.lang;
  await Promise.all([loadContent(),loadUserData()]);
  return true;
}

// ══════════════ Navegación ══════════════
function show(id){ document.querySelectorAll('.page').forEach(p=>p.classList.remove('active')); $('page-'+id)?.classList.add('active'); window.scrollTo(0,0); }
function inAdventSeason(){ const n=new Date(), m=n.getMonth(), d=n.getDate(); return (m===10&&d>=28)||m===11||(m===0&&d<=7); }
function adventYear(){ const n=new Date(); return n.getMonth()===0?n.getFullYear()-1:n.getFullYear(); }

function menu(){
  const k=isKid(), m=[['home','🏠',L('Inicio','Home')],['learn','📖',L('Aprender','Learn')]];
  if(inAdventSeason()) m.push(['advent','🎄',L('Adviento','Advent')]);
  m.push(['today','☀️',L('Devocional','Devotional')],['chat','💬',L('Tutor IA','AI Tutor')],['notebook','📓',k?L('Mi diario','My journal'):L('Cuaderno','Notebook')],['games','🧩',L('Juegos','Games')],['store','🛍️',L('Tienda','Store')]);
  if(!k) m.push(['haven','🕊️',L('Un espacio para ti','A place for you')],['churches','⛪',L('Iglesias','Churches')]);
  m.push(['plans','⭐',L('Planes','Plans')],['account','👤',L('Mi cuenta','My account')]);
  return m;
}
const MAIN_TABS=['home','learn','chat','notebook'];
function tab(t){ if(!state.user){ show('login'); return; } state.tab=t; renderApp(); window.scrollTo(0,0); }
function renderApp(){
  const m=menu(), on=k=>state.tab===k||(k==='games'&&state.tab==='quiz');
  const bar=[...m.filter(x=>MAIN_TABS.includes(x[0])),['more','☰',L('Más','More')]];
  $('side').innerHTML=m.map(([k,e,n])=>`<button class="${on(k)?'on':''}" onclick="tab('${k}')"><span class="e">${e}</span>${n}</button>`).join('');
  $('tabbar').innerHTML=bar.map(([k,e,n])=>`<button class="${state.tab===k||(k==='more'&&!MAIN_TABS.includes(state.tab))?'on':''}" onclick="tab('${k}')"><span class="e">${e}</span>${n}</button>`).join('');
  const v={home:vHome,learn:vLearn,advent:vAdvent,chat:vChat,quiz:vQuiz,today:vToday,notebook:vNotebook,games:vGames,store:vStore,haven:vHaven,churches:vChurches,plans:vPlans,account:vAccount,more:vMore}[state.tab]||vHome;
  $('main').innerHTML=v();
  if(state.tab==='chat') chatInit();
  if(state.tab==='churches') churchesInit();
  if(state.tab==='notebook') nbInit();
  updateChips(); show('app');
}
function updateChips(){
  const u=state.user; if(!u||!$('chips')) return;
  const boost=u.boost_until&&new Date(u.boost_until)>new Date()?`<span class="chip" title="x2">⚡ ${Math.ceil((new Date(u.boost_until)-new Date())/60000)}m</span>`:'';
  const hearts=isKid()?'':`<span class="chip btn-like" onclick="heartsModal(false)" title="${L('Vidas','Hearts')}">❤️ ${state.hearts.unl?'∞':state.hearts.n}</span>`;
  $('chips').innerHTML=`<span class="chip btn-like" onclick="streakModal()" title="${L('Racha','Streak')}">🔥 ${liveStreak()}</span>${hearts}<span class="chip btn-like" onclick="tab('store')" title="${L('Luces de Fe','Faith Lights')}">✨ ${u.coins||0}</span>${boost}<span class="chip hide-m" title="XP">⭐ ${u.xp||0}</span><span class="chip btn-like hide-m" onclick="toggleLang()">🌐 ${state.lang==='es'?'EN':'ES'}</span><span class="avatar fr-${esc(u.frame||'none')}" style="--s:38px;cursor:pointer" onclick="profileModal()">${esc(u.avatar||'🕊️')}</span>`;
}

function vMore(){ return `<h1 class="h1">${L('Más','More')}</h1><div class="quick" style="margin-top:14px">${menu().filter(x=>!MAIN_TABS.includes(x[0])).map(([k,e,n])=>`<div class="card click" onclick="tab('${k}')"><span class="e">${e}</span>${n}</div>`).join('')}<div class="card click" onclick="signOut()"><span class="e">🚪</span>${L('Cerrar sesión','Sign out')}</div></div>`; }

// ══════════════ Actividad (racha + XP + Luces, lo valida el servidor) ══════════════
async function award(xp,lessons=0){
  if(!state.user) return null;
  const { data, error } = await db.rpc('record_activity',{ p_xp:xp, p_day:localDate(), p_lessons:lessons });
  if(error){ console.warn('record_activity',error.message); return null; }
  const r=data?.[0]; if(!r) return null;
  const before=state.user.coins||0, gx=Math.max(0,r.o_xp-(state.user.xp||0));
  Object.assign(state.user,{ streak:r.o_streak, xp:r.o_xp, coins:r.o_coins, last_active:localDate() });
  if(r.o_shield_used){ state.user.shields=Math.max(0,(state.user.shields||0)-1); toast(L('🛡️ ¡Tu escudo salvó tu racha!','🛡️ Your shield saved your streak!')); }
  const t=localDate(), d=state.days[t]||(state.days[t]={xp:0,lessons:0}); d.xp+=gx; d.lessons+=lessons;
  updateChips(); return { gained:Math.max(0,r.o_coins-before) };
}

// ══════════════ INICIO ══════════════
const xmasKey=()=>'mf-xmas-'+adventYear();
function xmasBanner(){
  if(!inAdventSeason()||localStorage.getItem(xmasKey())) return '';
  return `<div class="card xmas"><button class="xx" onclick="closeXmas()" aria-label="${L('Cerrar','Close')}">✕</button><h3>🎄 ${L('¡Feliz Navidad!','Merry Christmas!')}</h3><p>${L('Estos días celebramos el nacimiento de Jesús: Dios que se hizo hombre para vivir entre nosotros. Qué bueno que lo celebras aquí con nosotros.','These days we celebrate the birth of Jesus: God who became human to live among us. We are glad you celebrate it here with us.')}</p><div class="verse">“${L('Os ha nacido hoy, en la ciudad de David, un Salvador, que es Cristo el Señor.','Today in the town of David a Savior has been born to you; he is the Messiah, the Lord.')}” <b style="font-style:normal">— ${L('Lucas 2:11','Luke 2:11')}</b></div><button class="btn btn-sun btn-sm" onclick="closeXmas();tab('advent')">${L('Abrir mi calendario de Adviento','Open my Advent calendar')}</button></div>`;
}
function closeXmas(){ localStorage.setItem(xmasKey(),'1'); if(state.tab==='home') renderApp(); }
function weekDots(){
  const dow=(new Date().getDay()+6)%7, names=state.lang==='en'?['M','T','W','T','F','S','S']:['L','M','M','J','V','S','D'];
  return `<div class="week">${names.map((n,i)=>{ const on=(state.days[shiftDate(i-dow)]?.xp||0)>0; return `<div class="wd ${on?'on':''} ${i===dow?'today':''}">${n}<i>${on?'🔥':''}</i></div>`; }).join('')}</div>`;
}
function vHome(){
  const u=state.user, h=new Date().getHours(), en=state.lang==='en';
  const g=h<12?L('Buenos días','Good morning'):h<19?L('Buenas tardes','Good afternoon'):L('Buenas noches','Good evening');
  const v=state.verse, vt=v?(en?v.verse_en:v.verse_es):'“Jehová es mi pastor; nada me faltará.”', vr=v?(en?v.ref_en:v.ref_es):'Salmo 23:1';
  const nxt=nextLesson(), gt=goalTarget(), lt=lessonsToday(), pct=Math.min(100,Math.round(lt/gt*100)), done=lt>=gt, advN=adventTodayIndex(), d=state.devo;
  const dtitle=d?(en?d.title_en:d.title_es):'', dtxt=d?String((en?d.body_en:d.body_es)||'').replace(/[*_#]/g,'').slice(0,190)+'…':'';
  const read=localStorage.getItem('mf-read-'+localDate());
  return `${xmasBanner()}<h1 class="h1">${g}, ${esc((u.name||'').split(' ')[0])} 👋</h1>
  <p class="h-sub">${isKid()?L('¡Hoy vamos a aprender algo increíble de la Biblia!','Today we learn something amazing from the Bible!'):L('Un paso pequeño cada día hace una gran diferencia.','One small step a day makes a big difference.')}</p>
  <div class="card" style="margin-bottom:18px"><div class="goal" style="margin-bottom:0"><div class="ring" style="--p:${pct}"><span>${done?'✅':'🎯'}</span></div>
    <div style="flex:1"><b style="font-size:18px">${done?L('¡Meta de hoy cumplida!','Today\'s goal done!'):L('Meta de hoy','Today\'s goal')} · ${Math.min(lt,gt)}/${gt} ${L(gt===1?'lección':'lecciones',gt===1?'lesson':'lessons')}</b>
    <div class="muted" style="font-weight:600">${done?L('Tu racha está a salvo. ¡Sigue así!','Your streak is safe. Keep going!'):L('Completa lecciones para mantener tu racha 🔥','Finish lessons to keep your streak 🔥')}</div>
    <a class="btn-link" style="cursor:pointer;font-weight:800;font-size:14px;padding:0" onclick="goalModal()">${GOAL[u.goal||1][state.lang]} · ${L('Cambiar meta','Change goal')}</a></div></div>${weekDots()}</div>
  ${advN!==null?`<div class="card advent-mini" onclick="tab('advent')"><div class="big">🎄</div><div style="flex:1"><b style="font-size:18px">${L('Calendario de Adviento','Advent Calendar')}</b><div style="opacity:.85;font-weight:600">${L('Ya puedes abrir la puerta de hoy','Today\'s door is ready to open')}</div></div><span class="btn btn-sun btn-sm">${L('Abrir','Open')}</span></div>`:''}
  ${nxt?`<div class="card click" style="margin-bottom:18px;display:flex;gap:16px;align-items:center" onclick="openLesson('${nxt.slug}')"><div class="node" style="width:64px;height:64px;font-size:28px;box-shadow:0 5px 0 var(--blue-d);flex-shrink:0">${nxt.emoji||'📖'}</div><div style="flex:1"><span class="tag">${L('Continuar aprendiendo','Keep learning')}</span><div style="font-weight:900;font-size:19px;margin-top:4px">${esc(en?nxt.title_en:nxt.title_es)}</div><div class="muted" style="font-weight:600">⏱ ${nxt.duration_min||5} min</div></div><span class="btn btn-primary btn-sm hide-m">${L('Empezar','Start')}</span></div>`:''}
  <div class="grid2" style="margin-bottom:0"><div class="card verse-card" style="margin-bottom:0!important"><span class="tag sun">${L('Versículo del día','Verse of the day')}</span><div class="verse">${esc(vt)}</div><b style="color:#9a6a00">${esc(vr)}</b><div style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn btn-white btn-sm" onclick="shareVerse()">↗ ${L('Compartir','Share')}</button><button class="btn btn-white btn-sm" onclick="verseToNote()">📓 ${L('Guardar','Save')}</button><button class="btn btn-white btn-sm" onclick="askAbout('${L('Explícame','Explain')} ${esc(vr)}')">💬</button></div></div>
  <div class="card" style="display:flex;flex-direction:column;gap:8px"><span class="tag">${L('Devocional de la semana','This week\'s devotional')}</span>${d?`<h3 style="font-size:21px;font-weight:900">${esc(dtitle)}</h3><p class="muted" style="font-weight:600;line-height:1.65;flex:1">${esc(dtxt)}</p><div style="display:flex;gap:10px;align-items:center"><button class="btn btn-primary btn-sm" onclick="tab('today')">${L('Leer devocional','Read devotional')}</button>${read?`<span class="chip">✅ ${L('Leído hoy','Read today')}</span>`:''}</div>`:`<p class="muted" style="font-weight:600">${L('Pronto habrá un devocional aquí.','A devotional will be here soon.')}</p>`}</div></div>
  <div class="quick" style="margin-top:22px">
    <div class="card click" onclick="tab('games')"><span class="e">🧩</span>${L('Juegos y Quiz','Games & Quiz')}</div>
    <div class="card click" onclick="tab('notebook')"><span class="e">📓</span>${isKid()?L('Mi diario','My journal'):L('Cuaderno','Notebook')}</div>
    <div class="card click" onclick="tab('store')"><span class="e">🛍️</span>${L('Tienda','Store')}</div>
    <div class="card click" onclick="tab('chat')"><span class="e">💬</span>${L('Tutor IA','AI Tutor')}</div>
  </div>
  ${!isPremium()&&aiLeft()<=3?`<div class="note" style="margin-top:18px">${L('Te quedan','You have')} ${aiLeft()} ${L('mensajes de IA este mes.','AI messages left this month.')} <a onclick="tab('plans')" style="cursor:pointer;font-weight:900">${L('Ver Premium →','See Premium →')}</a></div>`:''}`;
}

// ══════════════ APRENDER (rutas + camino) ══════════════
const LEVEL = { basic:['Básico','Basic'], intermediate:['Intermedio','Intermediate'], advanced:['Avanzado','Advanced'] };
const trackOf = l => l.track||'biblia';
function tracksFor(){ return isKid()
  ? [['biblia','📖',L('Biblia','Bible'),L('Historias y enseñanzas de la Biblia','Bible stories and teachings')],['valores','💛',L('Valores','Values'),L('Cómo vivir lo que Jesús enseña','How to live what Jesus teaches')]]
  : [['biblia','📖',L('Biblia','Bible'),L('Los grandes relatos y enseñanzas de la Biblia','The great stories and teachings of the Bible')],['iglesia','⛪',L('La Iglesia','The Church'),L('Congregación, misioneros, diezmo, Evangelios y más','Congregation, missionaries, giving, the Gospels and more')],['vida','🌱',L('Fe y vida','Faith & Life'),L('Fe en el mundo de hoy: redes, dinero, trabajo, dudas','Faith in today\'s world: social media, money, work, doubts')]]; }
const myLessons = t => state.lessons.filter(l=>!!l.is_kids===isKid() && (!t||trackOf(l)===t)).sort((a,b)=>a.order_num-b.order_num);
const freeN = l => FREE_BY_TRACK[trackOf(l)]||5;
function canOpen(l){ return isPremium() || l.order_num<=freeN(l) || !!state.progress[l.slug]; }
function nextLesson(){ for(const [t] of tracksFor()){ const x=myLessons(t).find(l=>!state.progress[l.slug]?.completed && canOpen(l)); if(x) return x; } return null; }
function setTrack(t){ state.track=t; renderApp(); }
function vLearn(){
  const tr=tracksFor(); if(!tr.some(x=>x[0]===state.track)) state.track=tr[0][0];
  const cur=tr.find(x=>x[0]===state.track), ls=myLessons(state.track);
  const head=`<h1 class="h1">${L('Aprender','Learn')}</h1><div class="tracks">${tr.map(([k,e,n])=>`<button class="pill ${k===state.track?'on':''}" onclick="setTrack('${k}')">${e} ${n} <small>${myLessons(k).filter(l=>state.progress[l.slug]?.completed).length}/${myLessons(k).length}</small></button>`).join('')}</div>`;
  if(!ls.length) return head+`<div class="empty">${L('Cargando lecciones…','Loading lessons…')}</div>`;
  const doneN=ls.filter(l=>state.progress[l.slug]?.completed).length;
  let html=head+`<p class="h-sub">${cur[3]} · ${doneN} / ${ls.length} ${L('completadas','completed')}</p><div class="path">`;
  const offs=['off2','off1','off2','off3']; let curMarked=false;
  ls.forEach((l,i)=>{
    if(i%4===0) html+=`<div class="unit">${L('Unidad','Unit')} ${i/4+1}<small>${esc((LEVEL[l.level]||[l.level,l.level])[state.lang==='en'?1:0])}</small></div>`;
    const done=state.progress[l.slug]?.completed, open=canOpen(l), cu=!done&&open&&!curMarked; if(cu) curMarked=true;
    html+=`<div class="node-row ${offs[i%4]}"><button class="node ${done?'done':!open?'lock':cu?'cur':''}" onclick="openLesson('${l.slug}')">${!open?'🔒':done?'⭐':(l.emoji||'📖')}</button><div class="node-label">${esc(state.lang==='en'?l.title_en:l.title_es)}</div></div>`;
  });
  html+=`</div>`;
  const locked=ls.filter(l=>!canOpen(l)).length;
  if(!isPremium()&&locked) html+=`<div class="card center"><b>${L('Desbloquea toda la ruta','Unlock the whole path')}</b><p class="muted" style="font-weight:600;margin:4px 0 12px">${locked} ${L('lecciones más con Premium, y nuevas cada mes.','more lessons with Premium, and new ones every month.')}</p><button class="btn btn-primary" onclick="tab('plans')">${L('Ver Premium','See Premium')}</button></div>`;
  return html;
}

// ── Visor de lección (texto + ejercicios interactivos) ──
let LS=null;
async function openLesson(slug){
  const l=state.lessons.find(x=>x.slug===slug); if(!l) return;
  if(!canOpen(l)){ tab('plans'); toast(L('Esta lección es Premium ⭐','This lesson is Premium ⭐')); return; }
  if(!isKid()&&!isPremium()&&!state.progress[l.slug]?.completed){ if(state.hearts.n<=0) await loadHearts(); if(state.hearts.n<=0){ heartsModal(false); return; } }
  const steps=buildSteps(l,state.lang); if(!steps.length) return;
  LS={l,steps,i:0,miss:0,ans:{}}; drawLesson();
}
function closeLesson(){ $('lesson')?.remove(); LS=null; if(state.user) renderApp(); }
const EX=['check','fill','ref'];
function exBody(s,i){
  const a=LS.ans[i], answered=a!==undefined, ok=a===s.answer;
  const opts=`<div id="opts">${s.options.map((o,k)=>`<button class="opt ${answered?(k===s.answer?'ok':k===a?'bad':''):''}" ${answered?'disabled':''} onclick="lessonAnswer(${k})">${esc(o)}</button>`).join('')}</div>`;
  const fb=answered?`<div class="note" style="margin-top:12px;background:${ok?'var(--green-l)':'var(--sun-l)'}">${ok?'🎉 '+L('¡Correcto!','Correct!'):'💡 '+L('Casi.','Almost.')} ${s.type==='check'?esc(s.explain||''):(!ok?esc(s.options[s.answer]):'')}</div>`:'';
  if(s.type==='fill'){
    const blank=answered?`<span class="blank ok">${esc(s.options[s.answer])}</span>`:`<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;</span>`;
    return `<span class="tag purple ex-tag">${L('Completa el versículo','Complete the verse')}</span><div class="fill">“${esc(s.before)} ${esc(s.head)}${blank}${esc(s.tail)} ${esc(s.after)}”<div style="font-family:var(--f-ui);font-size:14px;font-weight:800;font-style:normal;color:var(--muted);margin-top:6px">— ${esc(s.ref)}</div></div><div style="margin-top:22px">${opts}</div>${fb}`;
  }
  if(s.type==='ref') return `<span class="tag purple ex-tag">${L('¿De qué pasaje es?','Which passage is it?')}</span><div class="step-verse verse" style="margin-bottom:18px">“${esc(s.text)}”</div>${opts}${fb}`;
  return `<h2 class="step-title">${esc(s.question)}</h2>${opts}${fb}`;
}
function drawLesson(){
  const {steps,i}=LS, s=steps[i], last=i===steps.length-1, isEx=EX.includes(s.type), answered=LS.ans[i]!==undefined;
  let body;
  if(isEx) body=exBody(s,i);
  else if(s.type==='verse') body=`<div class="step-verse verse">“${esc(s.text)}”<b>— ${esc(s.ref)}</b></div>`;
  else body=`<h2 class="step-title">${esc(s.title||'')}</h2><div class="step-body">${nl2(s.body||'')}</div>${s.question?`<div class="step-q">🤔 ${esc(s.question)}</div>`:''}`;
  let el=$('lesson'); if(!el){ el=document.createElement('div'); el.id='lesson'; el.className='ov'; document.body.appendChild(el); }
  const hearts=isKid()?'':`<span class="hearts">❤️ ${state.hearts.unl?'∞':state.hearts.n}</span>`;
  el.innerHTML=`<div class="ov-top"><button class="x" onclick="closeLesson()">✕</button><div class="bar"><i style="width:${Math.round(i/steps.length*100)}%"></i></div>${hearts}</div>
  <div class="ov-body">${body}</div>
  <div class="ov-foot"><div class="ov-foot-in">${i>0&&!isEx?`<button class="btn btn-white" onclick="lessonStep(-1)">←</button>`:''}<button class="btn btn-green btn-block" ${isEx&&!answered?'disabled':''} onclick="lessonStep(1)">${last?L('Terminar','Finish'):L('Continuar','Continue')}</button></div></div>`;
  el.querySelector('.ov-body').scrollTop=0;
}
function lessonAnswer(k){
  if(LS.ans[LS.i]!==undefined) return; LS.ans[LS.i]=k;
  if(k!==LS.steps[LS.i].answer){ LS.miss++; loseHeart(); }
  drawLesson();
}
async function loseHeart(){
  if(isKid()||isPremium()) return;
  const { data } = await db.rpc('lose_heart'); const r=data?.[0]; if(!r) return;
  state.hearts={ n:r.o_hearts, next:r.o_next_in, unl:r.o_unlimited, at:Date.now() }; updateChips();
  if(LS&&$('lesson')){ const hh=$('lesson').querySelector('.hearts'); if(hh) hh.textContent='❤️ '+(state.hearts.unl?'∞':state.hearts.n); }
  if(r.o_hearts<=0&&LS) heartsModal(true);
}
function lessonStep(d){
  if(d>0 && LS.i===LS.steps.length-1) return finishLesson();
  LS.i=Math.max(0,LS.i+d); drawLesson();
}
async function finishLesson(){
  const {l}=LS, prev=state.progress[l.slug], first=!prev?.completed, perfect=LS.miss===0, xp=(first?15:5)+(perfect?5:0), en=state.lang==='en';
  const payload={ user_id:state.user.id, lesson_id:l.slug, progress:100, completed:true, updated_at:new Date().toISOString(), completed_at:new Date().toISOString() };
  const q = prev ? db.from('lesson_progress').update(payload).eq('user_id',state.user.id).eq('lesson_id',l.slug) : db.from('lesson_progress').insert(payload);
  const { error } = await q; if(error) console.warn('lesson_progress',error.message);
  state.progress[l.slug]={...prev,...payload,created_at:prev?.created_at||payload.updated_at};
  const res=await award(xp,1), gt=goalTarget(), lt=lessonsToday();
  $('lesson').innerHTML=`<div class="ov-body"><div class="win"><div class="big">${perfect?'🏆':'🎉'}</div><h2>${perfect?L('¡Lección perfecta!','Perfect lesson!'):L('¡Lección completada!','Lesson complete!')}</h2><p class="muted" style="font-weight:700">${esc(en?l.title_en:l.title_es)}</p><div style="margin:18px 0;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><span class="chip">⭐ +${xp} XP</span>${res?.gained?`<span class="chip">✨ +${res.gained}</span>`:''}${perfect?`<span class="chip">🎯 ${L('Sin errores','No mistakes')}</span>`:''}</div><p class="muted" style="font-weight:700">${lt>=gt?L('¡Meta diaria cumplida! 🔥','Daily goal reached! 🔥'):L('Meta de hoy','Today\'s goal')+': '+lt+'/'+gt}</p></div></div><div class="ov-foot"><div class="ov-foot-in"><button class="btn btn-green btn-block" onclick="closeLesson()">${L('Seguir','Continue')}</button></div></div>`;
}

// ══════════════ ADVIENTO ══════════════
function adventTodayIndex(){
  if(!inAdventSeason()) return null;
  const y=adventYear(), now=new Date(), t=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  if(t<new Date(y,11,1)) return null;
  if(t<=new Date(y,11,24)) return t.getDate()-1;
  if(t.getTime()===new Date(y,11,25).getTime()) return 24;
  if(t>=new Date(y+1,0,6)) return 25;
  return 24;
}
const advOpened = () => JSON.parse(localStorage.getItem('mf-adv-'+adventYear())||'[]');
function vAdvent(){
  const y=adventYear(), t0=new Date(), today=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()), opened=advOpened(), cur=adventTodayIndex();
  const days=ADVENT[state.lang]; let doors='';
  days.forEach((d,n)=>{
    const unlock=adventUnlockDate(n,y), open=today>=unlock, was=opened.includes(n);
    const special=n>=24, cls=['door',was?'open':'',!open?'lock':'',n===cur&&!was?'today':'',(n%2&&!was&&open)?'alt':'',special?'special':''].join(' ');
    const label=n===24?`🎅 ${L('Navidad','Christmas')}`:n===25?`👑 ${L('Reyes','Epiphany')}`:(n+1);
    doors+=`<button class="${cls}" onclick="openDoor(${n})">${!open?'🔒':label}<small>${!open?unlock.toLocaleDateString(state.lang==='en'?'en-US':'es-MX',{day:'numeric',month:'short'}):was?'✓':''}</small></button>`;
  });
  return `<div class="adv-hero"><h1>🎄 ${L('Calendario de Adviento','Advent Calendar')}</h1><p style="opacity:.9;font-weight:600;margin-top:4px">${L('Una puerta nueva cada día hasta Navidad: un versículo, una reflexión y un pequeño reto.','A new door each day until Christmas: a verse, a reflection and a small challenge.')}</p><div style="margin-top:12px"><span class="chip" style="color:var(--ink)">🎁 ${opened.length} / ${days.length} ${L('puertas abiertas','doors opened')}</span></div></div><div class="doors">${doors}</div>`;
}
async function openDoor(n){
  const y=adventYear(), t0=new Date(), today=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate());
  if(today<adventUnlockDate(n,y)){ toast(L('¡Todavía no! Esta puerta se abre en su fecha 🎁','Not yet! This door opens on its day 🎁')); return; }
  const d=ADVENT[state.lang][n], kid=isKid(), opened=advOpened(), first=!opened.includes(n);
  if(first){ opened.push(n); localStorage.setItem('mf-adv-'+y,JSON.stringify(opened)); award(10); }
  const m=document.createElement('div'); m.className='modal'; m.id='advmodal';
  m.innerHTML=`<div class="card" style="max-width:520px;text-align:left"><div class="center"><span class="tag purple">${n===24?'🎅':n===25?'👑':L('Puerta','Door')+' '+(n+1)}</span><h2 style="font-size:26px;font-weight:900;margin:10px 0">${esc(d.t)}</h2></div>
  <div class="step-verse verse" style="font-size:18px;padding:16px">“${esc(d.v)}”<b>— ${esc(d.r)}</b></div>
  <p style="font-weight:600;font-size:17px;margin:14px 0">${esc(kid?d.k:d.x)}</p>
  <div class="step-q">🎯 <b>${L('Reto de hoy','Today\'s challenge')}:</b> ${esc(d.a)}</div>
  ${first?`<p class="center" style="margin-top:10px;font-weight:800;color:var(--green-d)">⭐ +10 XP</p>`:''}
  <button class="btn btn-primary btn-block" style="margin-top:14px" onclick="$('advmodal').remove();renderApp()">${L('¡Amén!','Amen!')}</button></div>`;
  document.body.appendChild(m); m.addEventListener('click',e=>{ if(e.target===m){ m.remove(); renderApp(); } });
}

// ══════════════ TUTOR IA (3 capas) ══════════════
function getCapa1(txt){ const pool=PREP[state.lang==='en'?'en':'es']||PREP.es; for(const e of pool) if(e.p.test(txt.toLowerCase())) return e.r(state.user?.name?.split(' ')[0]||''); return null; }
const DEEP_KW=['teodicea','predestinación','predestination','libre albedrío','free will','why does god allow','encarnación','escatología','expiación','atonement','hermenéutica','apologética','diferencia entre','compare','contradicción','qué dice la biblia sobre','what does the bible say about','explica','explain','profundamente','analiza'];
const needsDeep = t => t.length>90 || DEEP_KW.some(k=>t.toLowerCase().includes(k));
function vChat(){
  return `<h1 class="h1">${L('Tutor IA','AI Tutor')}</h1><p class="h-sub">${isKid()?L('Pregúntame lo que quieras de la Biblia 🌟','Ask me anything about the Bible 🌟'):L('Pregunta sobre la Biblia, la fe o lo que traigas en el corazón.','Ask about the Bible, faith, or whatever is on your heart.')} ${isKid()||isPremium()?'':` · <b>${aiLeft()} ${L('mensajes IA restantes','AI messages left')}</b>`}</p>
  <div class="chat"><div class="msgs" id="msgs"></div><div class="chat-in"><textarea class="textarea" id="chat-inp" rows="1" placeholder="${isKid()?L('Escribe tu pregunta…','Type your question…'):L('Escribe tu pregunta…','Type your question…')}"></textarea><button class="btn btn-primary" id="chat-send">➤</button></div></div>`;
}
function bubble(role,html){ const m=$('msgs'); m.insertAdjacentHTML('beforeend',`<div class="m ${role==='me'?'me':''}"><div class="av">${role==='me'?'🙂':'✝️'}</div><div class="bub">${html}</div></div>`); m.scrollTop=m.scrollHeight; return m.lastElementChild; }
function chatInit(){
  state.chat=[]; bubble('ai',isKid()?L('¡Hola! 🌟 Soy tu guía bíblico. ¿Qué quieres aprender hoy?','Hi! 🌟 I am your Bible guide. What do you want to learn today?'):L('¡Hola! 🙏 Soy tu Tutor Bíblico. Puedo explicarte un pasaje, responder dudas o simplemente acompañarte. ¿De qué quieres hablar?','Hello! 🙏 I am your Bible Tutor. I can explain a passage, answer questions or just keep you company. What would you like to talk about?'));
  $('chat-send').onclick=sendChat; if(state.prefill){ $('chat-inp').value=state.prefill; state.prefill=null; } $('chat-inp').addEventListener('keydown',e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendChat(); } });
}
function renderReply(reply){
  const vm=reply.match(/["“]([^"”]{10,})["”]\s*[—–-]\s*([^\n]{2,60})/); let main=nl2(reply), v='';
  if(vm){ v=`<div class="vq">“${esc(vm[1])}” — ${esc(vm[2])}</div>`; main=nl2(reply.replace(vm[0],'').trim()); }
  return main+v;
}
async function sendChat(){
  if(state.busy) return; const inp=$('chat-inp'), txt=inp.value.trim(); if(!txt) return; inp.value='';
  bubble('me',esc(txt));
  const risk=riskReply(txt,state.lang,isKid());
  if(risk){ bubble('ai',nl2(risk)); return; } // primero la seguridad
  const c1=getCapa1(txt);
  if(c1 && !needsDeep(txt)){ bubble('ai',renderReply(c1)); state.chat.push({role:'user',content:txt},{role:'assistant',content:c1}); return; } // Capa 1: gratis
  if(isKid()){ bubble('ai',L('¡Buena pregunta! 🌟 Para esto es mejor preguntarle a mamá, papá o tu maestro. Mientras tanto, ¡explora las lecciones y el quiz!','Great question! 🌟 For this one it is best to ask mom, dad or your teacher. Meanwhile, explore the lessons and the quiz!')); return; }
  if(aiLeft()<=0){ bubble('ai',`${L('Usaste todos tus mensajes de IA de este mes. Con Premium tienes muchos más cada mes.','You have used all your AI messages this month. Premium gives you many more each month.')}<div style="margin-top:8px"><button class="btn btn-primary btn-sm" onclick="tab('plans')">${L('Ver Premium','See Premium')}</button></div>`); return; }
  const wait=bubble('ai','<div class="dots"><span></span><span></span><span></span></div>'); state.busy=true;
  const deep = needsDeep(txt) && isPremium() && !isTeen();           // Capa 3 solo Premium adulto (el servidor aplica además la cuota mensual)
  try{
    const r=await fetch(`${CF}/ai/chat`,{method:'POST',headers:await authHeaders(),body:JSON.stringify({ai_mode:deep?'deep':'light',lang:state.lang,layer:deep?3:2,messages:[...state.chat.slice(-6),{role:'user',content:txt}],max_tokens:deep?500:180,user_id:state.user.id,profile_type:'adult'})});
    wait.remove();
    if(r.status===429){ bubble('ai',L('Alcanzaste tu límite de mensajes IA de este mes.','You reached your AI message limit for this month.')); state.aiUsed=99999; }
    else if(!r.ok) throw new Error(r.status);
    else{ const d=await r.json(); const reply=d.content?.[0]?.text||L('No pude responder. Intenta de nuevo.','I could not answer. Please try again.'); state.chat.push({role:'user',content:txt},{role:'assistant',content:reply}); state.aiUsed++; bubble('ai',renderReply(reply)); }
  }catch(e){ wait.remove(); bubble('ai',L('Hubo un problema de conexión. Intenta de nuevo.','Connection problem. Please try again.')); }
  state.busy=false;
}

// ══════════════ QUIZ ══════════════
async function startQuiz(){
  $('main').innerHTML=`<div class="empty">…</div>`;
  const { data } = await db.from('quiz_questions').select('*').eq('is_kids',isKid()).limit(60);
  const qs=(data||[]).sort(()=>Math.random()-.5).slice(0,7);
  if(!qs.length){ $('main').innerHTML=`<div class="empty">${L('Aún no hay preguntas.','No questions yet.')}</div>`; return; }
  state.quiz={qs,i:0,score:0,done:false}; drawQuiz();
}
function vQuiz(){ return `<h1 class="h1">Quiz</h1><p class="h-sub">${L('7 preguntas rápidas. ¡Cada acierto suma XP!','7 quick questions. Every right answer earns XP!')}</p><div class="card center"><div style="font-size:64px">🎯</div><h2 style="margin:6px 0 14px">${L('¿Cuánto sabes de la Biblia?','How much do you know about the Bible?')}</h2><button class="btn btn-primary btn-lg" onclick="startQuiz()">${L('Empezar','Start')}</button></div>`; }
function drawQuiz(){
  const Q=state.quiz;
  if(Q.i>=Q.qs.length){ const xp=Q.score*3; award(xp); $('main').innerHTML=`<div class="win"><div class="big">${Q.score>=5?'🏆':'👏'}</div><h2>${Q.score} / ${Q.qs.length}</h2><p class="muted" style="font-weight:700">${Q.score>=5?L('¡Excelente!','Excellent!'):L('¡Buen intento! Sigue aprendiendo.','Good try! Keep learning.')}</p><div style="margin:16px 0"><span class="chip">⭐ +${xp} XP</span></div><button class="btn btn-primary" onclick="startQuiz()">${L('Jugar otra vez','Play again')}</button></div>`; return; }
  const q=Q.qs[Q.i], opts=(state.lang==='en'?q.opts_en:q.opts_es)||[];
  $('main').innerHTML=`<div class="bar" style="margin-bottom:20px"><i style="width:${Q.i/Q.qs.length*100}%"></i></div><h2 style="font-size:24px;font-weight:900;margin-bottom:18px">${esc(state.lang==='en'?q.q_en:q.q_es)}</h2><div id="opts">${opts.map((o,i)=>`<button class="opt" onclick="answerQuiz(${i})">${esc(o)}</button>`).join('')}</div><div id="qfb"></div>`;
}
function answerQuiz(i){
  const Q=state.quiz, q=Q.qs[Q.i], ok=i===q.correct_idx; if(ok) Q.score++;
  document.querySelectorAll('#opts .opt').forEach((b,k)=>{ b.disabled=true; if(k===q.correct_idx) b.classList.add('ok'); else if(k===i) b.classList.add('bad'); });
  $('qfb').innerHTML=`<div class="note" style="margin-top:12px;background:${ok?'var(--green-l)':'var(--red-l)'};color:${ok?'#14683f':'#a3232b'}">${ok?'🎉 '+L('¡Correcto!','Correct!'):'💡 '+L('Casi. Era la opción marcada en verde.','Close. It was the green option.')} ${q.verse&&q.verse!=='—'?`<br><small>${esc(q.verse)}</small>`:''}</div><button class="btn btn-green btn-block" style="margin-top:12px" onclick="state.quiz.i++;drawQuiz()">${L('Continuar','Continue')}</button>`;
}

// ══════════════ HOY (versículo + devocional) ══════════════
const REFLECT=[['¿Qué me dice Dios con este texto?','What is God telling me through this text?'],['¿Qué cambio concreto puedo hacer hoy?','What concrete change can I make today?'],['¿Por quién puedo orar con lo que aprendí?','Who can I pray for with what I learned?']];
function vToday(){
  const v=state.verse, d=state.devo, en=state.lang==='en', r=REFLECT[new Date().getDate()%3];
  const date=new Date().toLocaleDateString(en?'en-US':'es-MX',{weekday:'long',day:'numeric',month:'long'});
  const read=localStorage.getItem('mf-read-'+localDate());
  return `<h1 class="h1">☀️ ${L('Devocional','Devotional')}</h1><p class="h-sub">${date}</p>
  ${v?`<div class="card verse-card" style="margin-bottom:22px"><span class="tag sun">${L('Versículo del día','Verse of the day')}</span><div class="verse">${esc(en?v.verse_en:v.verse_es)}</div><b style="color:#9a6a00">${esc(en?v.ref_en:v.ref_es)}</b><div style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn btn-white btn-sm" onclick="shareVerse()">↗ ${L('Compartir','Share')}</button><button class="btn btn-white btn-sm" onclick="verseToNote()">📓 ${L('Guardar en mi cuaderno','Save to my notebook')}</button></div></div>`:''}
  ${d?`<div class="card"><span class="tag">${L('Devocional · semana','Devotional · week')} ${d.week_num||state.week}</span><h2 style="font-size:26px;font-weight:900;margin:10px 0">${esc(en?d.title_en:d.title_es)}</h2><div class="verse" style="margin-bottom:16px;font-size:18px">${esc(en?d.verse_en:d.verse_es)} <b style="font-style:normal">— ${esc(en?d.ref_en:d.ref_es)}</b></div><div style="font-weight:600;font-size:18px;line-height:1.85">${nl2(en?d.body_en:d.body_es)}</div>
    <div class="step-q" style="margin-top:22px">🤔 <b>${L('Para reflexionar','To reflect')}:</b> ${r[en?1:0]}</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px">${read?`<span class="chip">✅ ${L('Leído hoy','Read today')}</span>`:`<button class="btn btn-green" onclick="markRead()">✓ ${L('Marcar como leído (+5 XP)','Mark as read (+5 XP)')}</button>`}<button class="btn btn-white" onclick="devoToNote()">📓 ${L('Escribir mi reflexión','Write my reflection')}</button><button class="btn btn-white" onclick="askAbout('${L('Ayúdame a entender este devocional','Help me understand this devotional')}: ${esc((en?d.title_en:d.title_es).replace(/'/g,''))}')">💬 ${L('Preguntar al Tutor','Ask the Tutor')}</button></div></div>
    <div class="center" style="margin-top:18px"><button class="btn btn-link" onclick="devoBrowse()">📚 ${L('Ver devocionales anteriores','See past devotionals')}</button></div>`:`<div class="empty">${L('Pronto habrá un devocional aquí.','A devotional will be here soon.')}</div>`}`;
}
async function markRead(){ localStorage.setItem('mf-read-'+localDate(),'1'); await award(5); toast('⭐ +5 XP'); renderApp(); }

// ══════════════ UN ESPACIO PARA TI ══════════════
function vHaven(){
  const f=HAVEN_FEELINGS[state.lang]||HAVEN_FEELINGS.es;
  return `<h1 class="h1">🕊️ ${L('Un espacio para ti','A place for you')}</h1><p class="h-sub">${L('Si estás pasando por dudas o un momento difícil, aquí no se juzga. Elige lo que sientes.','If you are going through doubts or a hard time, nobody judges here. Pick what you feel.')}</p>
  <div class="pills">${f.map((x,i)=>`<button class="pill" onclick="feel(${i},this)">${esc(x)}</button>`).join('')}</div><div id="feel-out"></div>
  <p class="muted center" style="font-weight:600;margin-top:24px;font-size:14px">${L('Si lo que vives es muy pesado, habla con alguien de confianza o con un profesional. No tienes que cargarlo solo/a.','If what you are going through feels too heavy, talk to someone you trust or a professional. You do not have to carry it alone.')}</p>`;
}
function feel(i,b){
  document.querySelectorAll('.pill').forEach(x=>x.classList.remove('on')); b.classList.add('on');
  const r=(HAVEN_R[state.lang]||HAVEN_R.es)[i]; if(!r) return;
  $('feel-out').innerHTML=`<div class="card"><h2 style="font-size:23px;font-weight:900;margin-bottom:8px">${esc(r.title)}</h2><p style="font-weight:600;font-size:17px;line-height:1.7">${esc(r.body)}</p><div class="step-verse verse" style="margin:14px 0;font-size:18px;padding:16px">${esc(r.story)}</div><b>${L('Para dar un paso','A step to take')}</b><ul class="steps">${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ul><div style="margin-top:16px"><button class="btn btn-primary btn-sm" onclick="tab('chat')">💬 ${L('Hablarlo con el Tutor','Talk to the Tutor')}</button></div></div>`;
  $('feel-out').scrollIntoView({behavior:'smooth',block:'nearest'});
}

// ══════════════ IGLESIAS ══════════════
function vChurches(){
  return `<h1 class="h1">⛪ ${L('Iglesias','Churches')}</h1><p class="h-sub">${L('Encuentra una comunidad cerca de ti.','Find a community near you.')}</p>
  <div class="card" style="margin-bottom:18px"><button class="btn btn-primary" onclick="findChurches()">📍 ${L('Buscar iglesias cerca de mí','Find churches near me')}</button><div id="ch-list" style="margin-top:14px"></div></div>
  <div class="card"><b style="font-size:18px">${L('¿Eres pastor o líder?','Are you a pastor or leader?')}</b><p class="muted" style="font-weight:600;margin:4px 0 14px">${L('Registra tu iglesia para aparecer aquí. La revisamos antes de publicarla.','Register your church to be listed here. We review it before publishing.')}</p>
  <div class="field"><label>${L('Nombre de la iglesia','Church name')}</label><input class="input" id="ch-name"></div>
  <div class="grid2" style="margin:0"><div class="field"><label>${L('Ciudad','City')}</label><input class="input" id="ch-city"></div><div class="field"><label>${L('País','Country')}</label><input class="input" id="ch-country" value="${L('México','Mexico')}"></div></div>
  <div class="field"><label>${L('Denominación (opcional)','Denomination (optional)')}</label><input class="input" id="ch-denom"></div>
  <div class="field"><label>${L('Dirección (opcional)','Address (optional)')}</label><input class="input" id="ch-addr"></div>
  <button class="btn btn-green" id="ch-btn" onclick="registerChurch()">${L('Enviar','Send')}</button></div>`;
}
async function churchesInit(){
  const { data } = await db.from('church_registrations').select('name,city,country,address,denomination,phone').eq('status','approved').limit(30);
  if(data?.length) $('ch-list').innerHTML=data.map(c=>`<div class="row"><div><b>${esc(c.name)}</b><div class="muted" style="font-size:14px;font-weight:600">${esc([c.address,c.city,c.country].filter(Boolean).join(', '))}</div></div><a class="btn btn-white btn-sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/${encodeURIComponent(c.name+' '+(c.city||''))}">${L('Mapa','Map')}</a></div>`).join('');
}
function findChurches(){
  const go=(q)=>window.open('https://www.google.com/maps/search/'+q,'_blank','noopener');
  if(!navigator.geolocation) return go('iglesias+cristianas');
  navigator.geolocation.getCurrentPosition(p=>go(`iglesias+cristianas/@${p.coords.latitude},${p.coords.longitude},14z`),()=>go('iglesias+cristianas+cerca+de+mi'),{timeout:6000});
}
async function registerChurch(){
  const g=id=>$(id).value.trim(), name=g('ch-name'), city=g('ch-city'), country=g('ch-country');
  if(!name||!city||!country) return toast(L('Nombre, ciudad y país son obligatorios','Name, city and country are required'));
  $('ch-btn').disabled=true;
  try{ const r=await fetch(`${CF}/church-register`,{method:'POST',headers:await authHeaders(),body:JSON.stringify({name,city,country,address:g('ch-addr'),denomination:g('ch-denom')})}); if(!r.ok) throw 0; toast(L('¡Enviada! La revisaremos pronto.','Sent! We will review it soon.')); $('ch-btn').textContent='✓'; }
  catch{ $('ch-btn').disabled=false; toast(L('No se pudo enviar. Intenta de nuevo.','Could not send. Please try again.')); }
}

// ══════════════ PLANES Y PAGOS ══════════════
const mxn = n => '$'+Number(n).toLocaleString(state.lang==='en'?'en-US':'es-MX');
const PNAME = { premium:['Premium · 30 días','Premium · 30 days'], premium_year:['Premium · 1 año','Premium · 1 year'], coins_100:['100 Luces de Fe','100 Faith Lights'], coins_300:['300 Luces de Fe','300 Faith Lights'], coins_800:['800 Luces de Fe','800 Faith Lights'] };
function plansHTML(){
  const li=a=>a.map(x=>`<li>${x}</li>`).join('');
  const free=[L('Primeras lecciones de cada ruta','First lessons of every path'),L('5 vidas que se recargan solas','5 hearts that refill on their own'),L('15 mensajes de IA al mes','15 AI messages a month'),L('Adviento, devocional, quiz y cuaderno','Advent, devotional, quiz and notebook'),L('3 juegos al día','3 games a day')];
  const prem=[L('Todas las lecciones y rutas, más nuevas cada mes','Every lesson and path, plus new ones each month'),L('Vidas ilimitadas ❤️','Unlimited hearts ❤️'),L('400 mensajes de IA y respuestas profundas','400 AI messages and deep answers'),L('Doble de Luces ✨ en cada actividad','Double Lights ✨ on every activity'),L('Fotos en tu cuaderno 📷','Photos in your notebook 📷'),L('Juegos ilimitados y avatares exclusivos 👑','Unlimited games and exclusive avatars 👑')];
  const go=p=>state.user?`checkout('${p}')`:`show('signup')`;
  const freeCard=`<div class="card plan"><div class="pname">${L('Gratis','Free')}</div><div class="price">$0</div><ul>${li(free)}</ul><button class="btn btn-white btn-block" onclick="${state.user?`tab('home')`:`show('signup')`}">${state.user?L('Tu plan actual','Your plan'):L('Empezar gratis','Start free')}</button></div>`;
  if(!state.v5) return `<div class="plans">${freeCard}<div class="card plan best"><div class="badge">${L('Recomendado','Recommended')}</div><div class="pname">Premium</div><div class="price">$6<small> USD/${L('mes','mo')}</small></div><div class="muted" style="font-weight:700;font-size:13px">${L('Se cobra en pesos mexicanos (MXN) al tipo de cambio del día','Charged in Mexican pesos (MXN) at the daily exchange rate')}</div><ul>${li(prem)}</ul><button class="btn btn-primary btn-block" onclick="${go('premium')}">${L('Elegir Premium','Choose Premium')}</button></div></div>`;
  const save=PRICES.premium*12-PRICES.premium_year, pct=Math.round(save/(PRICES.premium*12)*100), perMo=Math.round(PRICES.premium_year/12), pr=isPremium();
  return `<div class="plans" style="max-width:1020px">${freeCard}
  <div class="card plan"><div class="pname">Premium · ${L('Mensual','Monthly')}</div><div class="price">${mxn(PRICES.premium)}<small> MXN/${L('mes','mo')}</small></div><div class="muted" style="font-weight:700;font-size:13px">${L('Pago único por 30 días. Sin cobros automáticos.','One-time payment for 30 days. No automatic charges.')}</div><ul>${li(prem)}</ul><button class="btn btn-white btn-block" onclick="${go('premium')}">${pr?L('Renovar 30 días','Renew 30 days'):L('Elegir mensual','Choose monthly')}</button></div>
  <div class="card plan best"><div class="badge">${L('Mejor valor','Best value')} · ${L('ahorras','save')} ${pct}%</div><div class="pname">Premium · ${L('Anual','Yearly')}</div><div class="price">${mxn(PRICES.premium_year)}<small> MXN/${L('año','yr')}</small></div><div class="muted" style="font-weight:700;font-size:13px">≈ ${mxn(perMo)} ${L('al mes','a month')} · ${L('ahorras','you save')} ${mxn(save)}</div><ul>${li(prem)}</ul><button class="btn btn-primary btn-block" onclick="${go('premium_year')}">${pr?L('Renovar 1 año','Renew 1 year'):L('Elegir anual','Choose yearly')}</button></div></div>`;
}
function vPlans(){ return `<h1 class="h1">⭐ ${L('Planes','Plans')}</h1><p class="h-sub">${isPremium()?L('Eres Premium 🎉 Gracias por apoyar MyFather.','You are Premium 🎉 Thank you for supporting MyFather.'):L('Empieza gratis y mejora cuando quieras.','Start free and upgrade whenever you like.')}</p>${plansHTML()}<p class="muted center" style="font-size:13px;font-weight:600;margin-top:22px">${L('Pago seguro con Mercado Pago. Pago único, sin cobros automáticos: si renuevas antes de que venza, se suman los días.','Secure payment with Mercado Pago. One-time payment, no automatic charges: if you renew early, the days add up.')}</p>`; }
async function checkout(plan){
  if(!state.user){ show('signup'); return; }
  toast(L('Preparando tu pago…','Preparing your payment…'));
  try{
    const r=await fetch(`${CF}/mp/create-pref`,{method:'POST',headers:await authHeaders(),body:JSON.stringify({plan,user_id:state.user.id,lang:state.lang})});
    const d=await r.json(); if(!d.init_point) throw new Error(d.error||'x');
    const u=new URL(d.init_point); if(u.protocol!=='https:'||!(u.hostname==='mercadopago.com.mx'||u.hostname.endsWith('.mercadopago.com.mx'))) throw new Error('bad host');
    const nm=(PNAME[plan]||['Premium','Premium'])[state.lang==='en'?1:0], legacy=d.reference_usd!==undefined&&d.reference_usd!==null;
    const m=document.createElement('div'); m.className='modal'; m.id='qmodal';
    m.innerHTML=`<div class="card"><div style="font-size:44px">${plan.startsWith('coins')?'✨':'⭐'}</div><h3 style="font-size:22px;font-weight:900;margin:6px 0">${L('Confirma tu pago','Confirm your payment')}</h3><p style="font-weight:700;margin-bottom:6px">${esc(nm)}</p><div class="price" style="font-size:38px;font-weight:900">$${Number(d.amount_mxn).toFixed(2)} <small style="font-size:16px">MXN</small></div><p class="muted" style="font-weight:600;font-size:13px;margin:8px 0 16px">${legacy?`${L('Referencia','Reference')}: ${Number(d.reference_usd).toFixed(2)} USD · ${L('tipo de cambio','rate')} ${Number(d.fx_rate).toFixed(2)} MXN/USD (${esc(d.fx_date)}). `:''}${L('Pago único, sin cobros automáticos. Pagas de forma segura en Mercado Pago; tu banco puede aplicar comisiones.','One-time payment, no automatic charges. You pay securely on Mercado Pago; your bank may apply fees.')}</p><a class="btn btn-primary btn-block" href="${esc(u.href)}">${L('Continuar a Mercado Pago','Continue to Mercado Pago')}</a><button class="btn btn-link" onclick="$('qmodal').remove()">${L('Cancelar','Cancel')}</button></div>`;
    document.body.appendChild(m);
  }catch(e){ toast(L('No pudimos preparar el pago. Intenta de nuevo.','Could not prepare the payment. Please try again.')); }
}

// ══════════════ MI CUENTA ══════════════
function vAccount(){
  const u=state.user, a=ageOf(u.birthdate), en=state.lang==='en';
  const exp=u.plan_expires_at?new Date(u.plan_expires_at).toLocaleDateString(en?'en-US':'es-MX',{day:'numeric',month:'long',year:'numeric'}):null;
  return `<h1 class="h1">${L('Mi cuenta','My account')}</h1>
  <div class="card" style="margin:18px 0;display:flex;gap:22px;align-items:center;flex-wrap:wrap"><span class="avatar fr-${esc(u.frame||'none')}" style="--s:84px">${esc(u.avatar||'🕊️')}</span><div style="flex:1;min-width:160px"><div style="font-size:24px;font-weight:900">${esc(u.name)}</div><div class="muted" style="font-weight:600">${esc(u.email)}</div></div><button class="btn btn-white btn-sm" onclick="profileModal()">✏️ ${L('Editar perfil','Edit profile')}</button></div>
  <div class="card" style="margin-bottom:18px">
  <div class="row"><span class="muted">${L('Tipo de cuenta','Account type')}</span><b>${isKid()?L('Niño/a 🌟','Kid 🌟'):isTeen()?L('Adolescente','Teen'):L('Adulto','Adult')}${a!==null?` · ${a} ${L('años','yrs')}`:''}</b></div>
  <div class="row"><span class="muted">Plan</span><b>${isPremium()?'Premium ⭐':L('Gratis','Free')}${isPremium()&&exp?` · ${L('hasta','until')} ${exp}`:''}</b></div>
  <div class="row"><span class="muted">${L('Luces de Fe','Faith Lights')}</span><b>✨ ${u.coins||0}</b></div>
  <div class="row"><span class="muted">${L('Escudos de racha','Streak shields')}</span><b>🛡️ ${u.shields||0}</b></div>
  <div class="row"><span class="muted">${L('Meta diaria','Daily goal')}</span><b>${GOAL[u.goal||1][state.lang]} · ${goalTarget()} ${L(goalTarget()===1?'lección':'lecciones',goalTarget()===1?'lesson':'lessons')} <a class="btn-link" style="cursor:pointer;padding:0 0 0 6px" onclick="goalModal()">${L('Cambiar','Change')}</a></b></div>
  <div class="row"><span class="muted">${L('Mensajes IA este mes','AI messages this month')}</span><b>${state.aiUsed} / ${(isPremium()?AI_LIMIT.premium:AI_LIMIT.free)+(u.extra_msgs||0)}</b></div></div>
  <p class="muted" style="font-size:13px;font-weight:600;margin-bottom:18px">${isKid()?L('Las cuentas de niño se mantienen en modo niños para protegerlos. Si necesitas ayuda, escríbenos.','Kid accounts stay in kids mode to keep them safe. If you need help, write to us.'):''}</p>
  <div style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn btn-white" onclick="toggleLang()">🌐 ${en?'Español':'English'}</button><button class="btn btn-white" onclick="tab('plans')">⭐ ${L('Planes','Plans')}</button><button class="btn btn-white" onclick="supportModal()">🛟 ${L('Ayuda y soporte','Help & support')}</button><button class="btn btn-white" onclick="signOut()">🚪 ${L('Cerrar sesión','Sign out')}</button></div>
  <p class="muted" style="font-size:13px;font-weight:600;margin-top:22px"><a href="terms.html" target="_blank">${L('Términos','Terms')}</a> · <a href="privacy.html" target="_blank">${L('Privacidad','Privacy')}</a></p>`;
}

// ══════════════ AUTENTICACIÓN ══════════════
function authErr(page,msg){ const e=$('err-'+page); e.textContent=msg; e.style.display='block'; }
function niceErr(e){
  const m=(e?.message||'')+'';
  if(/already registered|already been registered|User already/i.test(m)) return L('Ese correo ya tiene cuenta. Prueba iniciar sesión.','That email already has an account. Try signing in.');
  if(/Invalid login|invalid_credentials/i.test(m)) return L('Correo o contraseña incorrectos.','Wrong email or password.');
  if(/Email not confirmed/i.test(m)) return L('Confirma tu correo antes de entrar (revisa tu bandeja).','Please confirm your email first (check your inbox).');
  if(/Password should be|at least/i.test(m)) return L('La contraseña debe tener al menos 6 caracteres.','Password must be at least 6 characters.');
  if(/valid email|invalid.*email/i.test(m)) return L('Escribe un correo válido.','Enter a valid email.');
  if(/rate limit|too many/i.test(m)) return L('Demasiados intentos. Espera unos minutos.','Too many attempts. Please wait a few minutes.');
  return L('Algo salió mal. Intenta de nuevo.','Something went wrong. Please try again.');
}
async function doLogin(){
  const email=$('li-email').value.trim(), pass=$('li-pass').value; if(!email||!pass) return authErr('login',L('Completa los campos.','Fill in all fields.'));
  const b=$('li-btn'); b.disabled=true;
  const { data, error } = await db.auth.signInWithPassword({email,password:pass});
  b.disabled=false; if(error) return authErr('login',niceErr(error));
  if(await hydrate(data.session)) enterApp();
}
function onBirth(){
  const a=ageOf($('su-bd').value); const kid=a!==null&&a<13, teen=a!==null&&a>=13&&a<18;
  $('su-kid').style.display=kid?'block':'none'; $('su-note').style.display=(kid||teen)?'block':'none';
  $('su-note').textContent=kid?L('🌟 Se creará una cuenta infantil: lecciones y tutor pensados para niños. Esta cuenta se queda en modo niños.','🌟 A kids account will be created: lessons and tutor made for children. This account stays in kids mode.'):teen?L('Cuenta para adolescentes: el Tutor IA usa respuestas cortas y adecuadas a tu edad.','Teen account: the AI Tutor gives short, age-appropriate answers.'):'';
}
async function doSignup(){
  const name=$('su-name').value.trim(), bd=$('su-bd').value, email=$('su-email').value.trim(), pass=$('su-pass').value, a=ageOf(bd);
  if(!name||!bd||!email||!pass) return authErr('signup',L('Completa todos los campos.','Fill in all fields.'));
  if(a===null||a<4||a>110||new Date(bd)>new Date()) return authErr('signup',L('Revisa tu fecha de nacimiento.','Check your date of birth.'));
  if(a<13 && !$('su-consent').checked) return authErr('signup',L('Un adulto debe autorizar la cuenta de un menor de 13 años.','An adult must authorize an account for a child under 13.'));
  if(!$('su-terms').checked) return authErr('signup',L('Acepta los términos y la política de privacidad.','Please accept the terms and privacy policy.'));
  if(pass.length<6) return authErr('signup',L('La contraseña debe tener al menos 6 caracteres.','Password must be at least 6 characters.'));
  const b=$('su-btn'); b.disabled=true;
  const { data, error } = await db.auth.signUp({email,password:pass,options:{data:{full_name:name,birthdate:bd,lang:state.lang}}});
  b.disabled=false; if(error) return authErr('signup',niceErr(error));
  if(!data.session){ $('err-signup').style.display='none'; $('su-form').innerHTML=`<div class="center"><div style="font-size:56px">📬</div><h2 style="font-weight:900;margin:8px 0">${L('Revisa tu correo','Check your email')}</h2><p class="muted" style="font-weight:600">${L('Te enviamos un enlace para confirmar tu cuenta.','We sent you a link to confirm your account.')}</p></div>`; return; }
  if(await hydrate(data.session)){ enterApp(); toast(L('¡Bienvenido a MyFather! 🎉','Welcome to MyFather! 🎉')); }
}
async function doForgot(){
  const email=$('fg-email').value.trim(); if(!email) return authErr('forgot',L('Escribe tu correo.','Enter your email.'));
  const { error } = await db.auth.resetPasswordForEmail(email,{redirectTo:location.origin});
  if(error) return authErr('forgot',niceErr(error));
  $('err-forgot').style.display='none'; toast(L('Si el correo existe, te enviamos un enlace.','If that email exists, we sent you a link.'));
}
function recoveryModal(){
  const m=document.createElement('div'); m.className='modal'; m.id='rmodal';
  m.innerHTML=`<div class="card" style="text-align:left"><h3 style="font-size:22px;font-weight:900;margin-bottom:12px">🔑 ${L('Nueva contraseña','New password')}</h3><div class="field"><input class="input" id="rc-pass" type="password" placeholder="${L('Mínimo 6 caracteres','At least 6 characters')}"></div><button class="btn btn-primary btn-block" onclick="saveNewPass()">${L('Guardar','Save')}</button></div>`;
  document.body.appendChild(m);
}
async function saveNewPass(){ const p=$('rc-pass').value; if(p.length<6) return toast(L('Mínimo 6 caracteres','At least 6 characters')); const {error}=await db.auth.updateUser({password:p}); if(error) return toast(niceErr(error)); $('rmodal').remove(); toast(L('Contraseña actualizada ✓','Password updated ✓')); }
async function signOut(){ await db.auth.signOut(); state.user=null; document.body.classList.remove('kids'); show('landing'); }
function enterApp(){ state.tab='home'; renderApp(); const q=new URLSearchParams(location.search); if(q.get('payment')){ history.replaceState(null,'',location.pathname); if(q.get('payment')==='success'){ toast(L('¡Gracias! Tu plan se activa en unos instantes ⭐','Thank you! Your plan activates in a moment ⭐')); [4000,12000].forEach(ms=>setTimeout(async()=>{ const s=(await db.auth.getSession()).data.session; if(s){ await hydrate(s); renderApp(); } },ms)); } } if(!localStorage.getItem('mf-goal-seen')) setTimeout(()=>{ if(state.user) goalModal(true); },1200); }
function toggleLang(){ state.lang=state.lang==='es'?'en':'es'; localStorage.setItem('mf-lang',state.lang); document.documentElement.lang=state.lang; buildPublic(); if(state.user){ renderApp(); } else { const a=document.querySelector('.page.active'); if(a) show(a.id.replace('page-','')); } }

// ══════════════ PÁGINAS PÚBLICAS ══════════════
function buildPublic(){
  const adv=inAdventSeason();
  $('page-landing').innerHTML=`<div class="wrap"><div class="nav"><div class="logo"><img src="logo.svg?v=7" alt="">MyFather</div><div class="nav-r"><button class="btn btn-link" onclick="toggleLang()">🌐 ${state.lang==='es'?'EN':'ES'}</button><button class="btn btn-white btn-sm" onclick="show('login')">${L('Entrar','Sign in')}</button><button class="btn btn-primary btn-sm" onclick="show('signup')">${L('Crear cuenta','Sign up')}</button></div></div>
  <section class="hero"><div><span class="tag">${L('Para toda la familia','For the whole family')}</span><h1 style="margin-top:12px">${L('Aprende la Biblia',' Learn the Bible')} <em>${L('como un juego','like a game')}</em></h1><p class="lead">${L('Lecciones cortas, racha diaria, quiz y un tutor con IA que responde tus dudas. Hecho para adultos y para niños.','Short lessons, a daily streak, quizzes and an AI tutor that answers your questions. Made for adults and kids.')}</p><div class="hero-cta"><button class="btn btn-primary btn-lg" onclick="show('signup')">${L('Empezar gratis','Start free')}</button><button class="btn btn-white btn-lg" onclick="show('login')">${L('Ya tengo cuenta','I have an account')}</button></div></div>
  <div class="hero-art"><div class="float a"><span class="tag sun">${L('Versículo del día','Verse of the day')}</span><div class="verse" style="font-weight:500;margin-top:6px">“Todo lo puedo en Cristo que me fortalece.”</div><small class="muted">Filipenses 4:13</small></div><div class="float b"><div class="big">🔥 7</div><div class="muted">${L('días de racha','day streak')}</div></div><div class="float c"><div>⭐ +15 XP</div><div class="muted" style="font-weight:700">${L('¡Lección completada!','Lesson complete!')}</div><div class="bar" style="margin-top:8px"><i style="width:80%"></i></div></div></div></section>
  ${adv?`<div class="advent-banner"><div><h3>🎄 ${L('Calendario de Adviento','Advent Calendar')}</h3><div style="opacity:.9;font-weight:600">${L('Una puerta nueva cada día hasta Navidad. Gratis para todos.','A new door every day until Christmas. Free for everyone.')}</div></div><button class="btn btn-sun" onclick="show('signup')">${L('Abrir mi calendario','Open my calendar')}</button></div>`:''}
  <div class="feat-grid">${[['🛤️',L('Lecciones tipo juego','Game-style lessons'),L('Un camino de lecciones cortas, para adultos y para niños.','A path of short lessons, for adults and kids.')],['🔥',L('Racha y XP','Streak and XP'),L('Practica un poco cada día y mira cómo creces.','Practice a little each day and watch yourself grow.')],['💬',L('Tutor con IA','AI tutor'),L('Pregunta lo que quieras; responde con versículos.','Ask anything; it answers with Scripture.')],['🎯','Quiz',L('Pon a prueba lo aprendido.','Test what you have learned.')]].map(f=>`<div class="card feat"><div class="ico">${f[0]}</div><h3>${f[1]}</h3><p class="muted" style="font-weight:600">${f[2]}</p></div>`).join('')}</div>
  <h2 class="sec-title">${L('Planes simples','Simple plans')}</h2><p class="sec-sub">${L('Empieza gratis. Mejora cuando quieras.','Start free. Upgrade whenever you like.')}</p>${plansHTML()}
  <footer class="foot">© MyFather · <a href="terms.html">${L('Términos','Terms')}</a> · <a href="privacy.html">${L('Privacidad','Privacy')}</a> · <a href="support.html">${L('Ayuda','Help')}</a></footer></div>`;

  const authShell=(id,title,sub,form,links)=>`<div class="auth"><div class="card auth-card"><div class="logo" style="justify-content:center;margin-bottom:10px" onclick="show('landing')"><img src="logo.svg?v=7" alt="">MyFather</div><h1>${title}</h1><p class="sub">${sub}</p><div class="err" id="err-${id}"></div>${form}<div class="auth-links">${links}</div></div></div>`;
  $('page-login').innerHTML=authShell('login',L('¡Qué bueno verte!','Good to see you!'),L('Entra para seguir con tu racha.','Sign in to keep your streak going.'),
    `<div class="field"><label>${L('Correo','Email')}</label><input class="input" id="li-email" type="email" autocomplete="email"></div><div class="field"><label>${L('Contraseña','Password')}</label><input class="input" id="li-pass" type="password" autocomplete="current-password" onkeydown="if(event.key==='Enter')doLogin()"></div><button class="btn btn-primary btn-block" id="li-btn" onclick="doLogin()">${L('Entrar','Sign in')}</button>`,
    `<button class="btn btn-link" onclick="show('forgot')">${L('Olvidé mi contraseña','Forgot my password')}</button><button class="btn btn-link" onclick="show('signup')">${L('Crear una cuenta','Create an account')}</button>`);
  $('page-signup').innerHTML=authShell('signup',L('Crea tu cuenta','Create your account'),L('Gratis, en menos de un minuto.','Free, in under a minute.'),
    `<div id="su-form"><div class="field"><label>${L('Nombre','Name')}</label><input class="input" id="su-name" autocomplete="name"></div><div class="field"><label>${L('Fecha de nacimiento','Date of birth')}</label><input class="input" id="su-bd" type="date" onchange="onBirth()"></div><div class="note" id="su-note" style="display:none"></div><label class="check" id="su-kid" style="display:none"><input type="checkbox" id="su-consent"><span>${L('Soy el papá, mamá o tutor y autorizo esta cuenta para un menor de 13 años.','I am the parent or guardian and I authorize this account for a child under 13.')}</span></label><div class="field"><label>${L('Correo (de un adulto si es cuenta infantil)','Email (an adult\'s if it is a kids account)')}</label><input class="input" id="su-email" type="email" autocomplete="email"></div><div class="field"><label>${L('Contraseña','Password')}</label><input class="input" id="su-pass" type="password" autocomplete="new-password"></div><label class="check"><input type="checkbox" id="su-terms"><span>${L('Acepto los','I accept the')} <a href="terms.html" target="_blank">${L('Términos','Terms')}</a> ${L('y la','and the')} <a href="privacy.html" target="_blank">${L('Política de privacidad','Privacy Policy')}</a>.</span></label><button class="btn btn-primary btn-block" id="su-btn" onclick="doSignup()">${L('Crear cuenta','Create account')}</button></div>`,
    `<button class="btn btn-link" onclick="show('login')">${L('Ya tengo cuenta','I already have an account')}</button>`);
  $('page-forgot').innerHTML=authShell('forgot',L('Recupera tu acceso','Recover your access'),L('Te enviaremos un enlace para crear una contraseña nueva.','We will email you a link to create a new password.'),
    `<div class="field"><label>${L('Correo','Email')}</label><input class="input" id="fg-email" type="email"></div><button class="btn btn-primary btn-block" onclick="doForgot()">${L('Enviar enlace','Send link')}</button>`,
    `<button class="btn btn-link" onclick="show('login')">← ${L('Volver','Back')}</button>`);
  $('page-app').innerHTML=`<div class="topbar"><div class="topbar-in"><div class="logo" onclick="tab('home')"><img src="logo.svg?v=7" alt="">MyFather</div><div class="stats" id="chips"></div></div></div><div class="app"><nav class="side" id="side"></nav><main class="main" id="main"></main></div><nav class="tabbar" id="tabbar"></nav>`;
}

// ══════════════ ARRANQUE ══════════════
db.auth.onAuthStateChange((ev)=>{ if(ev==='PASSWORD_RECOVERY') setTimeout(recoveryModal,300); if(ev==='SIGNED_OUT'&&state.user){ state.user=null; show('landing'); } });
(async function boot(){
  document.body.insertAdjacentHTML('beforeend','<div class="toast" id="toast"></div>');
  buildPublic();
  fetch(`${CF}/health`).then(r=>r.json()).then(j=>{ if(parseFloat(String(j.v||j.version||'0'))>=5){ state.v5=true; buildPublic(); if(state.user&&['plans','store'].includes(state.tab)) renderApp(); } }).catch(()=>{});
  const { data:{session} } = await db.auth.getSession();
  if(session && await hydrate(session)) enterApp(); else show('landing');
})();
