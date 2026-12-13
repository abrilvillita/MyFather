// ═══════════════════════════════════════════════════════
// Perfil, ligas semanales, amigos y novedades.
// Es opcional (hay que activarlo), no existe para cuentas de niño y no hay
// mensajes libres entre personas: solo usuario, avatar, avances y versículos.
// ═══════════════════════════════════════════════════════
const DIVS=[['Semilla','Seed','🌱'],['Brote','Sprout','🌿'],['Olivo','Olive','🫒'],['Vid','Vine','🍇'],['Cedro','Cedar','🌲'],['Lámpara','Lamp','🪔'],['Arpa','Harp','🎵'],['Paloma','Dove','🕊️'],['Corona','Crown','👑'],['Estrella de Belén','Star of Bethlehem','🌟']];
const divName=n=>L(DIVS[n-1][0],DIVS[n-1][1]), divIco=n=>DIVS[n-1][2];
state.viewUser=null; state.socialTab='feed';

async function loadPlayer(){
  const { data } = await db.from('player').select('*').eq('user_id',state.user.id).maybeSingle();
  state.player=data||null;
}
const socialOn=()=>!isKid()&&!!state.player?.social;
async function rpc(name,args){
  const { data, error } = await db.rpc(name,args);
  if(error){ console.warn(name,error.message); return { error }; }
  return { data };
}
const failBox=()=>`<div class="note">${L('No pude cargar esto. Revisa tu conexión e intenta de nuevo.','Could not load this. Check your connection and try again.')}</div>`;

// ── Activar ──
function socialIntro(){
  return `<div class="card center"><div style="font-size:60px">🏆</div><h2 style="font-weight:900;font-size:24px;margin:6px 0">${L('Ligas y amigos','Leagues and friends')}</h2><p class="muted" style="font-weight:600;margin-bottom:14px">${L('Compite cada semana, sigue a tus amigos y junten rachas.','Compete every week, follow your friends and build streaks together.')}</p><button class="btn btn-primary btn-lg" onclick="joinModal()">${L('Activar','Turn on')}</button></div>`;
}
function joinModal(){
  const sug=(state.player?.username)||(state.user.name||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').split(' ')[0].replace(/[^a-z0-9]/g,'').slice(0,14)+Math.floor(10+Math.random()*89);
  openModal('jmodal',`<h3 style="font-size:23px;font-weight:900;margin-bottom:6px">${L('Elige tu usuario','Pick your username')}</h3><div class="field"><input class="input" id="j-user" value="${esc(sug)}" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false"><small class="muted" style="font-weight:700">${L('De 3 a 20: letras, números, punto o guion bajo. No uses tu nombre completo.','3 to 20: letters, numbers, dot or underscore. Do not use your full name.')}</small></div>
  <div class="note">👀 ${L('Las demás personas de MyFather podrán ver: tu usuario, avatar, XP, racha, liga, medallas y los versículos que compartas. Esto muestra que usas una app cristiana. Nunca se ve tu nombre, correo ni tus notas. Puedes apagarlo cuando quieras.','Other people on MyFather will see: your username, avatar, XP, streak, league, medals and the verses you share. This shows that you use a Christian app. Your name, email and notes are never shown. You can turn it off any time.')}</div>
  <label class="check"><input type="checkbox" id="j-ok"><span>${L('Sí, quiero que se muestre.','Yes, I want this to be visible.')}</span></label>
  <button class="btn btn-green btn-block" id="j-go" onclick="joinGo()">${L('Activar','Turn on')}</button><button class="btn btn-link btn-block" onclick="closeModal('jmodal')">${L('Ahora no','Not now')}</button>`,{wide:true});
}
async function joinGo(){
  const u=$('j-user').value.trim().toLowerCase().replace(/^@/,'');
  if(!/^[a-z0-9_.]{3,20}$/.test(u)) return toast(L('Ese usuario no es válido','That username is not valid'));
  if(!$('j-ok').checked) return toast(L('Marca la casilla para continuar','Check the box to continue'));
  $('j-go').disabled=true;
  const error=await playerSave({ username:u, social:true });
  if(error){ $('j-go').disabled=false; return toast(error.code==='23505'?L('Ese usuario ya está ocupado','That username is taken'):/bad_username/.test(error.message)?L('Elige otro usuario','Pick another username'):L('No se pudo activar. Intenta de nuevo.','Could not turn it on. Please try again.')); }
  closeModal('jmodal'); Sfx.play('win'); fxConfetti(120); renderApp(); handleInvite();
}
async function socialOff(){
  if(!confirm(L('¿Apagar ligas y amigos? Dejarás de aparecer para los demás.','Turn off leagues and friends? Others will stop seeing you.'))) return;
  const error=await playerSave({ social:false }); if(error) return toast(L('No se pudo guardar','Could not save'));
  toast('✓'); renderApp();
}

// ── Liga semanal ──
function vLeague(){
  if(isKid()) return vPractice();
  return `<h1 class="h1">🏆 ${L('Ligas','Leagues')}</h1>${socialOn()?'<div id="lg"><div class="empty">…</div></div>':socialIntro()}`;
}
async function leagueInit(){
  if(!socialOn()) return;
  const { data, error } = await rpc('league_board'); const box=$('lg'); if(!box) return;
  if(error) return void(box.innerHTML=failBox());
  const d=data.division, left=Math.max(1,Math.ceil((new Date(data.week_end+'T00:00:00')-Date.now())/864e5));
  const row=m=>`<button class="lg-row ${m.me?'me':''} ${m.pos<=11?'up':'down'}" ${m.bot||m.me?(m.me?`onclick="tab('profile')"`:'disabled'):`onclick="openProfile('${esc(m.name)}')"`}><b class="pos">${m.pos<=3?['🥇','🥈','🥉'][m.pos-1]:m.pos}</b>${m.bot?`<span class="avatar" style="--s:40px">🤖</span>`:avatarHTML({avatar:m.avatar,emoji:m.emoji},40)}<span class="lg-who">${m.bot?esc(m.name):'@'+esc(m.name)}${m.bot?`<small>${L('compañero de práctica','practice buddy')}</small>`:''}</span><b class="xp">${m.xp} XP</b></button>`;
  const zone=(txt,cls)=>`<div class="lg-zone ${cls}">${txt}</div>`;
  box.innerHTML=`<div class="card lg-head"><div class="lg-ladder">${DIVS.map((x,i)=>`<span class="${i+1===d?'on':i+1<d?'past':''}" title="${esc(divName(i+1))}">${x[2]}</span>`).join('')}</div><h2>${divIco(d)} ${L('Liga','League')} ${divName(d)}</h2><p class="muted">${L(`Termina en ${left} día${left===1?'':'s'}`,`Ends in ${left} day${left===1?'':'s'}`)} · ${d===10?L('los primeros 11 se quedan en la cima','the top 11 stay at the top'):d===1?L('los primeros 11 suben','the top 11 move up'):L('suben los primeros 11; del 12 al 15 bajan','top 11 move up; 12 to 15 move down')}</p></div>
  <div class="card lg-list">${data.members.map((m,i)=>(i===0?zone('⬆ '+L('Zona de ascenso','Promotion zone'),'up'):m.pos===12?zone('⬇ '+(d===1?L('Fuera del ascenso','Below promotion'):L('Zona de descenso','Demotion zone')),'down'):'')+row(m)).join('')}</div>
  <p class="muted center" style="font-weight:700;font-size:13px">🤖 ${L('Los compañeros de práctica son automáticos y completan el grupo mientras llega más gente.','Practice buddies are automated and fill the group until more people join.')}</p>`;
  const last=data.last, key='mf-league-seen-'+state.user.id;
  if(last&&localStorage.getItem(key)!==last.week){
    localStorage.setItem(key,last.week);
    const now=last.division+last.moved, up=last.moved>0;
    openModal('lgmodal',`<div class="center"><div style="font-size:66px">${up?'🎉':last.moved<0?'💪':'🏅'}</div><h3 style="font-size:24px;font-weight:900;margin:6px 0">${up?L('¡Subiste de liga!','You moved up!'):last.moved<0?L('Bajaste de liga','You moved down'):L('Te mantienes','You stay')}</h3><p class="muted" style="font-weight:700">${L(`La semana pasada quedaste en el lugar ${last.rank}.`,`Last week you finished in place ${last.rank}.`)} ${divIco(now)} ${divName(now)}</p><button class="btn btn-primary btn-block" style="margin-top:14px" onclick="closeModal('lgmodal')">${L('¡Vamos!','Let\'s go!')}</button></div>`);
    if(up){ Sfx.play('win'); fxConfetti(160); }
  }
}

// ── Perfil ──
const followBtn=p=>p.me?'':`<button class="btn btn-sm ${p.following?'btn-white':'btn-primary'}" onclick="event.stopPropagation();follow('${esc(p.username)}',${!p.following},this)">${p.following?L('Siguiendo ✓','Following ✓'):p.follows_me?L('Seguir también','Follow back'):L('Seguir','Follow')}</button>`;
const personRow=(p,extra='')=>`<div class="row person" onclick="openProfile('${esc(p.username)}')">${avatarHTML(p,48)}<div style="flex:1;min-width:0"><b>@${esc(p.username)}</b><small class="muted">${divIco(p.division)} ${p.xp||0} XP · 🔥 ${p.streak||0}${extra}</small></div>${followBtn(p)}</div>`;
function openProfile(u){ closeModal('lgmodal'); state.viewUser=u&&u===state.player?.username?null:u; state.tab='profile'; renderApp(); window.scrollTo(0,0); }
const statsHTML=s=>`<div class="pf-stats">${s.map(([e,v,n])=>`<div><span>${e}</span><b>${v}</b><small>${n}</small></div>`).join('')}</div>`;
const sinceText=d=>d?new Date(d+(d.length===10?'T12:00:00':'')).toLocaleDateString(state.lang==='en'?'en-US':'es-MX',{month:'long',year:'numeric'}):'';
const medalsBlock=keys=>keys.length?`<div class="medals">${keys.map(k=>`<div class="center">${medalHTML(k,false,64)}<small class="muted medal-n">${esc(medalName(k))}</small></div>`).join('')}</div>`:`<p class="muted" style="font-weight:600">${L(`Junta ${MONTH_XP} XP en un mes para ganar su medalla.`,`Earn ${MONTH_XP} XP in a month to win its medal.`)}</p>`;
function vProfile(){
  if(state.viewUser) return '<div id="pf"><div class="empty">…</div></div>';
  const u=state.user, p=state.player, pins=state.store.filter(s=>s.kind==='medal'&&(u.owned||[]).includes(s.id));
  return `<div class="card pf-head">${myAvatar(120,'openAvatarEditor()')}<h1>${esc(u.name)}</h1><p class="muted">${p?.username?'@'+esc(p.username)+' · ':''}${L('desde','since')} ${sinceText((u.created_at||'').slice(0,10))}</p>${pins.length?`<div class="pins">${pins.map(x=>`<span title="${esc(nameOf(x))}">${x.value}</span>`).join('')}</div>`:''}
  <div class="pf-acts"><button class="btn btn-primary btn-sm" onclick="openAvatarEditor()">✏️ ${L('Editar avatar','Edit avatar')}</button><button class="btn btn-white btn-sm" onclick="tab('account')">⚙️ ${L('Ajustes','Settings')}</button>${socialOn()?`<button class="btn btn-white btn-sm" onclick="shareInvite()">🔗 ${L('Invitar','Invite')}</button>`:''}</div></div>
  <div id="pf-social"></div>
  ${statsHTML([['🔥',liveStreak(),L('días de racha','day streak')],['⭐',u.xp||0,'XP'],['📚',doneCount(),L('lecciones','lessons')],['✨',u.coins||0,L('Luces','Lights')]])}
  ${!isKid()&&!socialOn()?socialIntro():''}
  ${monthCard()}
  <div class="shop-sec">${L('Medallas mensuales','Monthly medals')}</div><div class="card">${medalsBlock(myMedals())}</div>
  <div class="shop-sec">${L('Logros','Achievements')} · ${badgesEarned().length}/${BADGES.length}</div>${badgesHTML()}
  <div style="text-align:center;margin-top:20px"><button class="btn btn-white btn-sm" onclick="tab('store')">🛍️ ${L('Conseguir ropa y medallas','Get clothes and medals')}</button></div>`;
}
async function profileInit(){
  if(!socialOn()){ if(state.viewUser&&$('pf')) $('pf').innerHTML=socialIntro(); return; }
  const name=state.viewUser||state.player.username, { data:p, error }=await rpc('social_profile',{uname:name});
  if(!state.viewUser){
    const box=$('pf-social'); if(!box||error||!p) return;
    box.innerHTML=`<div class="pf-follow"><button onclick="friendsOpen('friends')"><b>${p.following_n}</b> ${L('siguiendo','following')}</button><button onclick="friendsOpen('friends')"><b>${p.followers}</b> ${L('seguidores','followers')}</button><button onclick="tab('league')"><b>${divIco(p.division)}</b> ${divName(p.division)}</button></div>`;
    return;
  }
  const box=$('pf'); if(!box) return;
  const back=`<div class="b-head"><button class="btn btn-white btn-sm" onclick="tab('league')">←</button><h1 class="h1">@${esc(name)}</h1></div>`;
  if(error) return void(box.innerHTML=back+failBox());
  if(!p) return void(box.innerHTML=back+`<div class="empty">${L('Este perfil no está disponible.','This profile is not available.')}</div>`);
  box.innerHTML=`${back}<div class="card pf-head">${avatarHTML(p,120)}<p class="muted">${L('desde','since')} ${sinceText(p.joined)}${p.follows_me?' · '+L('te sigue','follows you'):''}</p><div class="pf-acts">${followBtn(p)}</div></div>
  <div class="pf-follow"><span><b>${p.following_n}</b> ${L('siguiendo','following')}</span><span><b>${p.followers}</b> ${L('seguidores','followers')}</span><span><b>${divIco(p.division)}</b> ${divName(p.division)}</span></div>
  ${p.friend_streak!==null&&p.friend_streak!==undefined?`<div class="card fstreak"><span>🤝</span><div><b>${L(`Racha juntos: ${p.friend_streak} día${p.friend_streak===1?'':'s'}`,`Streak together: ${p.friend_streak} day${p.friend_streak===1?'':'s'}`)}</b><small>${p.friend_streak?L('Practiquen los dos hoy para que siga creciendo.','Both practice today to keep it going.'):L('Practiquen el mismo día para empezarla.','Practice on the same day to start it.')}</small></div></div>`:''}
  <div class="shop-sec">${L('Mándale ánimos','Cheer them on')}</div>${cheerRow(p.username)}
  ${statsHTML([['🔥',p.streak,L('días de racha','day streak')],['⭐',p.xp||0,'XP'],['📚',p.lessons,L('lecciones','lessons')]])}
  <div class="shop-sec">${L('Medallas mensuales','Monthly medals')}</div><div class="card">${p.medals.length?medalsBlock(p.medals):`<p class="muted" style="font-weight:600">${L('Todavía no tiene medallas.','No medals yet.')}</p>`}</div>
  <div class="pf-acts" style="margin-top:20px"><button class="btn btn-link" onclick="reportUser('${esc(p.username)}')">🚩 ${L('Reportar','Report')}</button><button class="btn btn-link" style="color:var(--red)" onclick="blockUser('${esc(p.username)}')">🚫 ${L('Bloquear','Block')}</button></div>`;
}
async function follow(u,yes,btn){
  if(btn) btn.disabled=true;
  const { error }=await rpc('social_follow',{uname:u,yes});
  if(error){ if(btn) btn.disabled=false; return toast(L('No se pudo. Intenta de nuevo.','Could not do it. Please try again.')); }
  Sfx.play(yes?'ok':'tap'); if(yes) toast(L(`Ahora sigues a @${u}`,`You now follow @${u}`)); renderApp();
}
async function blockUser(u){
  if(!confirm(L(`¿Bloquear a @${u}? No podrán verse ni seguirse.`,`Block @${u}? You will not see or follow each other.`))) return;
  const { error }=await rpc('social_block',{uname:u}); if(error) return toast(L('No se pudo bloquear','Could not block'));
  toast(L('Bloqueado','Blocked')); tab('league');
}
function reportUser(u){ supportModal(); const t=$('c-msg'); if(t) t.value=L(`Quiero reportar al usuario @${u} porque: `,`I want to report the user @${u} because: `); }
function shareInvite(){
  const url=`https://myfather.app/?seguir=${state.player.username}`, text=L('Aprende la Biblia conmigo en MyFather','Learn the Bible with me on MyFather');
  if(navigator.share) return navigator.share({ title:'MyFather', text, url }).catch(()=>{});
  navigator.clipboard?.writeText(url).then(()=>toast(L('Enlace copiado 🔗','Link copied 🔗')));
}
// alguien abrió un enlace de invitación
function handleInvite(){
  const u=sessionStorage.getItem('mf-follow'); if(!u||!state.user||isKid()) return;
  if(!socialOn()) return void toast(L('Activa Ligas y amigos para seguir a tu invitación 🔗','Turn on Leagues and friends to follow your invite 🔗'));
  sessionStorage.removeItem('mf-follow'); openProfile(u);
}

// ── Novedades y amigos ──
function friendsOpen(t){ state.socialTab=t; state.tab='friends'; renderApp(); window.scrollTo(0,0); }
function vFriends(){
  if(isKid()) return vPractice();
  if(!socialOn()) return `<h1 class="h1">👥 ${L('Amigos','Friends')}</h1>${socialIntro()}`;
  return `<h1 class="h1">👥 ${L('Amigos','Friends')}</h1><div class="tracks">${[['feed','📰',L('Novedades','News')],['friends','🤝',L('Mis amigos','My friends')],['find','🔎',L('Buscar','Find')]].map(([k,e,n])=>`<button class="pill ${state.socialTab===k?'on':''}" onclick="friendsOpen('${k}')">${e} ${n}</button>`).join('')}<button class="pill" onclick="tab('groups')">🤝 ${L('Grupos','Groups')}</button></div>
  ${state.socialTab==='find'?`<form class="b-search" onsubmit="event.preventDefault();findPeople($('fr-q').value)"><input class="input" id="fr-q" placeholder="${L('Busca por usuario','Search by username')}" autocapitalize="off" enterkeyhint="search"><button class="btn btn-primary">🔎</button></form><div id="fr-res"></div><button class="btn btn-white btn-block" style="margin-bottom:16px" onclick="shareInvite()">🔗 ${L('Compartir mi enlace para que me sigan','Share my link so people can follow me')}</button>`:''}
  <div id="fr"><div class="empty">…</div></div>`;
}
async function friendsInit(){
  if(!socialOn()) return;
  const t=state.socialTab, { data, error }=await rpc(t==='feed'?'social_feed':t==='friends'?'social_friends':'social_suggest'), box=$('fr');
  if(!box||state.socialTab!==t) return;
  if(error) return void(box.innerHTML=failBox());
  const empty=(e,txt,btn)=>`<div class="card center"><div style="font-size:50px">${e}</div><p class="muted" style="font-weight:700;margin:8px 0 14px">${txt}</p>${btn?`<button class="btn btn-primary" onclick="friendsOpen('find')">${L('Buscar amigos','Find friends')}</button>`:''}</div>`;
  if(t==='friends'){
    const f=data.following, extra=p=>p.friend_streak>0?` · 🤝 ${p.friend_streak}`:'';
    box.innerHTML=(f.length?`<div class="shop-sec">${L('Sigues','Following')} · ${f.length}</div><div class="card">${f.map(p=>personRow(p,extra(p))).join('')}</div>`:empty('🤝',L('Todavía no sigues a nadie.','You are not following anyone yet.'),true))+(data.followers.length?`<div class="shop-sec">${L('Te siguen','Followers')} · ${data.followers.length}</div><div class="card">${data.followers.map(p=>personRow(p)).join('')}</div>`:'');
  }else if(t==='find'){
    box.innerHTML=data.length?`<div class="shop-sec">${L('Van a tu ritmo','Moving at your pace')}</div><div class="card">${data.map(p=>personRow(p,` · ${p.week_xp} XP ${L('esta semana','this week')}`)).join('')}</div>`:'';
  }else{
    if(!data.length) return void(box.innerHTML=empty('📰',L('Cuando sigas a alguien, aquí verás sus rachas, avances y versículos.','When you follow someone, you will see their streaks, progress and verses here.'),true));
    box.innerHTML=data.map(feedCard).join('');
    data.forEach(async(e,i)=>{ if(e.kind!=='verse') return; const book=await bibBook(e.d.b).catch(()=>null), el=$('fv-'+i); if(el&&book) el.textContent='“'+(book[e.d.c-1]?.[e.d.v-1]||'')+'”'; });
  }
}
// ánimos: mensajes ya escritos (no hay texto libre entre personas)
const CHEERS=[['🙏','Amén','Amen'],['💪','¡Ánimo!','Keep going!'],['🎉','¡Felicidades!','Congrats!'],['🕊️','Oro por ti','Praying for you'],['✨','Bendiciones','Blessings']];
const cheerText=k=>{ const c=CHEERS[k-1]||CHEERS[0]; return `${c[0]} ${L(c[1],c[2])}`; };
const cheerRow=(u,kinds=[1,2,3,4,5])=>`<div class="cheers">${kinds.map(k=>`<button class="pill" onclick="sendCheer('${esc(u)}',${k},this)">${cheerText(k)}</button>`).join('')}</div>`;
async function sendCheer(u,k,btn){
  btn.disabled=true;
  const { error }=await rpc('social_cheer',{uname:u,k});
  if(error){ btn.disabled=false; return toast(/too_many/.test(error.message)?L('Ya mandaste muchos hoy. ¡Mañana más!','You sent many today. More tomorrow!'):L('No se pudo enviar','Could not send')); }
  btn.classList.add('on'); Sfx.play('ok'); toast(L(`Enviado a @${u}`,`Sent to @${u}`));
}
function feedText(e,me){
  const d=e.d;
  if(e.kind==='cheer') return L(`te mandó: ${cheerText(d.k)}`,`sent you: ${cheerText(d.k)}`);
  if(e.kind==='verse') return me?L('compartiste un versículo','shared a verse'):L('compartió un versículo','shared a verse');
  if(e.kind==='active') return L(`está practicando hoy · 🔥 ${d.streak}`,`is practicing today · 🔥 ${d.streak}`);
  if(e.kind==='avatar') return L('cambió su avatar ✨','changed their avatar ✨');
  if(e.kind==='fstreak') return L(`y tú llevan ${d.n} días de racha juntos 🤝`,`and you have a ${d.n}-day streak together 🤝`);
  if(e.kind==='follower') return L('empezó a seguirte','started following you');
  if(e.kind==='league'){
    const n=Math.max(1,Math.min(10,d.division||1)), up=d.moved>0;
    return up?L(`${me?'subiste':'subió'} a la liga ${divName(n)} ${divIco(n)}`,`moved up to the ${divName(n)} league ${divIco(n)}`):L(`${me?'pasaste':'pasó'} a la liga ${divName(n)}`,`moved to the ${divName(n)} league`);
  }
  return '';
}
function feedCard(e,i){
  const w=e.who, me=w.me, name=me?L('Tú','You'):'@'+esc(w.username), d=e.d, text=feedText(e,me);
  return `<div class="card feed"><div class="feed-top" ${me?'':`onclick="openProfile('${esc(w.username)}')"`}>${avatarHTML(w,44)}<div style="flex:1"><b>${name}</b> ${text}</div></div>${!me&&e.kind!=='follower'?cheerRow(w.username,e.kind==='cheer'?[1,4,5]:[1,2,3]):''}${e.kind==='verse'?`<div class="feed-verse" onclick="bibOpen(${+d.b},${+d.c},${+d.v})"><p class="verse" id="fv-${i}">…</p><b>${esc(bibRef(d.b,d.c,[d.v]))}</b></div>`:''}${e.kind==='follower'&&!w.following?`<div style="margin-top:10px">${followBtn(w)}</div>`:''}</div>`;
}
async function findPeople(q){
  q=q.trim().replace(/^@/,''); const out=$('fr-res'); if(!out) return;
  if(q.length<2) return void(out.innerHTML=`<div class="note">${L('Escribe al menos 2 letras.','Type at least 2 letters.')}</div>`);
  const { data, error }=await rpc('social_search',{q});
  out.innerHTML=error?failBox():data.length?`<div class="card" style="margin-bottom:16px">${data.map(p=>personRow(p)).join('')}</div>`:`<div class="note">${L('No encontré a nadie con ese usuario.','No one found with that username.')}</div>`;
}
// compartir un versículo con quienes te siguen
async function postVerse(b,c,v){
  if(!socialOn()) return joinModal();
  const { error }=await rpc('social_post',{b,c,v});
  toast(error?(/too_many/.test(error.message)?L('Ya compartiste 5 hoy. ¡Mañana más!','You already shared 5 today. More tomorrow!'):L('No se pudo compartir','Could not share')):L('Compartido en Novedades 📰','Shared to News 📰'));
}
function postDaily(){ const v=state.verse, r=v&&bibParseRef(state.lang==='en'?v.ref_en:v.ref_es); if(r&&r.v) postVerse(r.b,r.c,r.v); else toast(L('No se pudo compartir','Could not share')); }

const _socialTab=tab; tab=function(t){ if(t==='profile') state.viewUser=null; if(t==='friends') state.socialTab='feed'; _socialTab(t); };
const _socialEnter=enterApp; enterApp=function(){ _socialEnter(); handleInvite(); };
{ const q=new URLSearchParams(location.search).get('seguir'); if(q&&/^[a-z0-9_.]{3,20}$/.test(q)){ sessionStorage.setItem('mf-follow',q); history.replaceState(null,'',location.pathname); } }
