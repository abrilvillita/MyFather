// ═══════════════════════════════════════════════════════
// Grupos privados con código (iglesia, familia, amigos): muro con peticiones de
// oración y mensajes, "Amén", reto semanal. No existen para cuentas de niño.
// Sin enlaces ni teléfonos: el servidor los rechaza.
// ═══════════════════════════════════════════════════════
state.group=null;
let GR=null, grKind='msg', grReply=null;
const GOAL_EACH=100;                       // meta semanal: 100 XP por integrante
const grFail=e=>{
  const m=e.message||'';
  return /bad_code/.test(m)?L('Ese código no existe','That code does not exist')
    :/too_many/.test(m)?L('Llegaste al límite. Intenta más tarde.','You reached the limit. Try again later.')
    :/full/.test(m)?L('El grupo está lleno','The group is full')
    :/bad_name/.test(m)?L('Elige otro nombre (3 a 40 letras)','Pick another name (3 to 40 characters)')
    :/no_links/.test(m)?L('No se permiten enlaces en los grupos','Links are not allowed in groups')
    :/no_numbers/.test(m)?L('No se permiten teléfonos ni números de cuenta','Phone or account numbers are not allowed')
    :/bad_words/.test(m)?L('Cuida las palabras 🙏','Please watch your words 🙏')
    :/not_member/.test(m)?L('Ya no estás en ese grupo','You are no longer in that group')
    :L('No se pudo. Intenta de nuevo.','Could not do it. Please try again.');
};
async function grCall(name,args){ const r=await rpc(name,args); if(r.error) toast(grFail(r.error)); return r; }
const grRules=()=>`<div class="note">🤝 ${L('Trata a los demás con respeto. No pidas ni mandes dinero a nadie de un grupo. Si algo te incomoda, repórtalo o salte.','Treat others with respect. Never ask for or send money to anyone in a group. If something makes you uncomfortable, report it or leave.')}</div>`;
const openGroup=id=>{ state.group=id; grReply=null; state.tab='groups'; renderApp(); window.scrollTo(0,0); };

function vGroups(){
  if(isKid()) return vPractice();
  if(!socialOn()) return `<h1 class="h1">🤝 ${L('Grupos','Groups')}</h1><p class="h-sub">${L('Junta a tu iglesia, familia o amigos con un código.','Bring your church, family or friends together with a code.')}</p>${socialIntro()}`;
  if(state.group) return '<div id="gr"><div class="empty">…</div></div>';
  const code=sessionStorage.getItem('mf-group')||'';
  return `<h1 class="h1">🤝 ${L('Grupos','Groups')}</h1><p class="h-sub">${L('Tu iglesia, tu familia o tus amigos: oren unos por otros y avancen juntos.','Your church, family or friends: pray for each other and grow together.')}</p>
  <div id="gr"><div class="empty">…</div></div>
  <div class="card gr-form"><b>${L('Unirme con un código','Join with a code')}</b><div><input class="input" id="gr-code" maxlength="6" value="${esc(code)}" placeholder="ABC123" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="btn btn-primary" onclick="groupJoin()">${L('Entrar','Join')}</button></div></div>
  <div class="card gr-form"><b>${L('Crear un grupo','Create a group')}</b><div><input class="input" id="gr-name" maxlength="40" placeholder="${L('Jóvenes de mi iglesia','My church youth')}"><button class="btn btn-green" onclick="groupCreate()">${L('Crear','Create')}</button></div></div>
  ${grRules()}`;
}
async function groupJoin(){
  const code=$('gr-code').value.trim(); if(code.length<6) return toast(L('El código tiene 6 letras o números','The code has 6 letters or numbers'));
  const { data, error }=await grCall('group_join',{gcode:code}); if(error) return;
  sessionStorage.removeItem('mf-group'); Sfx.play('win'); openGroup(data);
}
async function groupCreate(){
  const { data, error }=await grCall('group_create',{gname:$('gr-name').value}); if(error) return;
  Sfx.play('win'); fxConfetti(100); openGroup(data);
}

const grName=w=>w?.username?'@'+esc(w.username):L('Alguien','Someone');
const grWhen=d=>new Date(d).toLocaleDateString(state.lang==='en'?'en-US':'es-MX',{day:'numeric',month:'short'});
function grPostHTML(p){
  const own=GR.role==='owner';
  const act=(x)=>x.mine||own?`<button class="btn btn-link" onclick="groupDelete(${+x.id})">${L('Borrar','Delete')}</button>`:'';
  const report=x=>x.mine?'':`<button class="btn btn-link" onclick="groupReport(${+x.id})">🚩 ${L('Reportar','Report')}</button>`;
  return `<div class="card gr-post ${p.kind}"><div class="gr-top">${avatarHTML(p.who,40)}<div><b>${p.mine?L('Tú','You'):grName(p.who)}</b><small class="muted">${p.kind==='prayer'?'🙏 '+L('Petición de oración','Prayer request')+' · ':''}${grWhen(p.at)}</small></div></div>
  <p>${nl2(p.body)}</p>
  <div class="gr-acts"><button class="pill ${p.amen?'on':''}" onclick="groupAmen(${+p.id})">🙏 ${p.kind==='prayer'?L('Oro por ti','Praying'):L('Amén','Amen')}${p.amens?' · '+p.amens:''}</button><button class="pill" onclick="groupReply(${+p.id})">💬 ${L('Responder','Reply')}${p.replies.length?' · '+p.replies.length:''}</button>${report(p)}${act(p)}</div>
  ${p.replies.map(c=>`<div class="gr-reply"><b>${c.mine?L('Tú','You'):grName(c.who)}</b> ${nl2(c.body)}<div>${report(c)}${act(c)}</div></div>`).join('')}
  ${grReply===p.id?`<div class="gr-answer"><input class="input" id="gr-r" maxlength="400" placeholder="${L('Tu respuesta','Your reply')}" onkeydown="if(event.key==='Enter')groupSend(${+p.id})"><button class="btn btn-primary btn-sm" onclick="groupSend(${+p.id})">➤</button></div>`:''}</div>`;
}
function grDraw(){
  const g=GR, box=$('gr'); if(!box||!g) return;
  const week=g.members.reduce((a,m)=>a+m.week_xp,0), goal=g.members.length*GOAL_EACH, today=g.members.filter(m=>m.today).length, own=g.role==='owner';
  const draft=$('gr-text')?.value||'';
  box.innerHTML=`<div class="b-head"><button class="btn btn-white btn-sm" onclick="openGroup(null)">←</button><h1 class="h1">${esc(g.name)}</h1></div>
  <div class="card center gr-code"><small class="muted">${L('Código para unirse','Code to join')}</small><b>${esc(g.code)}</b><div class="pf-acts"><button class="btn btn-primary btn-sm" onclick="groupShare()">🔗 ${L('Invitar','Invite')}</button>${own?`<button class="btn btn-white btn-sm" onclick="groupNewCode()">${L('Cambiar código','New code')}</button>`:''}</div></div>
  <div class="card cam-sum"><b>🎯 ${L('Reto de la semana','Weekly challenge')}: ${Math.min(week,goal)} / ${goal} XP</b><div class="bar"><i style="width:${Math.min(100,Math.round(week/goal*100))}%"></i></div><p class="muted" style="margin-top:8px;font-weight:700">${week>=goal?L('¡Lo lograron! 🎉','You did it! 🎉'):L(`Hoy han practicado ${today} de ${g.members.length}`,`${today} of ${g.members.length} practiced today`)}</p></div>
  <details class="card gr-members"><summary>👥 ${L('Integrantes','Members')} · ${g.members.length}</summary>${g.members.map((m,i)=>`<div class="row"><span class="gr-m">${avatarHTML(m,34)}<b>${m.me?L('Tú','You'):grName(m)}</b>${m.role==='owner'?' ⭐':''}${m.today?' 🔥':''}</span><span class="muted">${m.week_xp} XP${own&&!m.me&&m.username?` <button class="btn btn-link" style="color:var(--red)" onclick="groupKick('${esc(m.username)}')">✕</button>`:''}</span></div>`).join('')}</details>
  <div class="card gr-compose"><div class="tracks"><button class="pill ${grKind==='msg'?'on':''}" onclick="groupKind('msg')">💬 ${L('Mensaje','Message')}</button><button class="pill ${grKind==='prayer'?'on':''}" onclick="groupKind('prayer')">🙏 ${L('Pedir oración','Ask for prayer')}</button></div>
  <textarea class="textarea" id="gr-text" rows="3" maxlength="400" placeholder="${grKind==='prayer'?L('¿Por qué quieres que oren?','What should they pray for?'):L('Escribe algo al grupo…','Write something to the group…')}"></textarea><button class="btn btn-green btn-block" id="gr-send" onclick="groupSend()">${L('Publicar','Post')}</button></div>
  ${g.posts.length?g.posts.map(grPostHTML).join(''):`<div class="empty">${L('Todavía no hay mensajes. ¡Escribe el primero!','No messages yet. Write the first one!')}</div>`}
  <div class="center"><button class="btn btn-link" style="color:var(--red)" onclick="groupLeave()">${L('Salir del grupo','Leave group')}</button></div>`;
  $('gr-text').value=draft;
}
async function groupsInit(){
  if(!socialOn()) return;
  const id=state.group;
  if(id){
    const { data, error }=await rpc('group_view',{gid:id}); if(state.tab!=='groups'||state.group!==id) return;
    if(error){ if(/not_member/.test(error.message)){ toast(grFail(error)); return openGroup(null); } if($('gr')) $('gr').innerHTML=failBox(); return; }
    GR=data; return grDraw();
  }
  const { data, error }=await rpc('group_list'), box=$('gr'); if(!box||state.group) return;
  box.innerHTML=error?failBox():data.map(g=>`<div class="card click gr-item" onclick="openGroup(${+g.id})"><span>🤝</span><div><b>${esc(g.name)}</b><small class="muted">${g.members} ${L('integrantes','members')} · ${g.week_xp} XP ${L('esta semana','this week')}</small></div></div>`).join('');
}
function groupKind(k){ grKind=k; grDraw(); }
function groupReply(id){ grReply=grReply===id?null:id; grDraw(); $('gr-r')?.focus(); }
async function groupSend(parent){
  const input=$(parent?'gr-r':'gr-text'), txt=input.value.trim(); if(!txt) return;
  const { error }=await grCall('group_post',{gid:GR.id,pkind:parent?'msg':grKind,txt,reply_to:parent||null}); if(error) return;
  input.value=''; grReply=null; Sfx.play('ok'); await groupsInit();
  // si alguien escribe algo de riesgo, le mostramos a dónde acudir
  const risk=riskReply(txt,state.lang,false);
  if(risk) openModal('riskm',`<p style="font-weight:600">${nl2(risk)}</p><button class="btn btn-primary btn-block" style="margin-top:14px" onclick="closeModal('riskm')">${L('Entendido','Got it')}</button>`,{wide:true});
}
async function groupAmen(id){ const { error }=await grCall('group_amen',{pid:id}); if(!error){ Sfx.play('tap'); groupsInit(); } }
async function groupDelete(id){ if(!confirm(L('¿Borrar este mensaje?','Delete this message?'))) return; const { error }=await grCall('group_delete_post',{pid:id}); if(!error) groupsInit(); }
// oculta (con 2 reportes o si lo reporta quien administra) y además nos avisa
function groupReport(id){
  const p=GR.posts.flatMap(x=>[x,...x.replies]).find(x=>x.id===id); if(!p) return;
  if(!confirm(L('¿Reportar este mensaje? Lo vamos a revisar.','Report this message? We will review it.'))) return;
  grCall('group_flag',{pid:id}).then(({error})=>{ if(!error) groupsInit(); });
  authHeaders().then(h=>fetch(`${CF}/contact`,{method:'POST',headers:h,body:JSON.stringify({name:state.user.name,email:state.user.email,type:'content',lang:state.lang,page:`grupo ${GR.id}`,msg:`Mensaje de grupo reportado\nGrupo: ${GR.name} (${GR.id})\nMensaje ${id} de ${p.who?.username||'?'}: ${p.body}`})})).catch(()=>{});
  toast(L('Gracias, lo vamos a revisar 🙏','Thank you, we will review it 🙏'));
}
async function groupLeave(){ if(!confirm(L('¿Salir del grupo? Tus mensajes se borran.','Leave the group? Your messages will be deleted.'))) return; const { error }=await grCall('group_leave',{gid:GR.id}); if(!error) openGroup(null); }
async function groupKick(u){ if(!confirm(L(`¿Sacar a @${u}? No podrá volver a entrar.`,`Remove @${u}? They will not be able to rejoin.`))) return; const { error }=await grCall('group_kick',{gid:GR.id,uname:u}); if(!error) groupsInit(); }
async function groupNewCode(){ if(!confirm(L('¿Cambiar el código? El anterior dejará de servir.','Change the code? The old one will stop working.'))) return; const { error }=await grCall('group_new_code',{gid:GR.id}); if(!error) groupsInit(); }
function groupShare(){
  const url=`https://myfather.app/?grupo=${GR.code}`, text=L(`Únete a mi grupo "${GR.name}" en MyFather. Código: ${GR.code}`,`Join my group "${GR.name}" on MyFather. Code: ${GR.code}`);
  if(navigator.share) return navigator.share({ title:'MyFather', text, url }).catch(()=>{});
  navigator.clipboard?.writeText(`${text} ${url}`).then(()=>toast(L('Invitación copiada 🔗','Invite copied 🔗'))).catch(()=>toast(url));
}

const _grTab=tab; tab=function(t){ if(t==='groups') state.group=null; _grTab(t); };
const _grEnter=enterApp; enterApp=function(){ _grEnter(); if(sessionStorage.getItem('mf-group')&&!isKid()) tab('groups'); };
{ const q=(new URLSearchParams(location.search).get('grupo')||'').toUpperCase(); if(/^[A-Z0-9]{6}$/.test(q)){ sessionStorage.setItem('mf-group',q); history.replaceState(null,'',location.pathname); } }
