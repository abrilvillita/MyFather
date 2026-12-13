// ═══════════════════════════════════════════════════════
// Ajustes de cuenta: nombre, usuario, correo, contraseña, tus datos y borrar.
// ═══════════════════════════════════════════════════════
function accountSettingsHTML(){
  const u=state.user, p=state.player, item=(label,value,fn,action)=>`<div class="row"><span><small class="muted">${label}</small><br><b>${value}</b></span><button class="btn btn-white btn-sm" onclick="${fn}">${action||L('Cambiar','Change')}</button></div>`;
  return `<div class="shop-sec">${L('Ajustes','Settings')}</div><div class="card" style="margin-bottom:18px">
  ${item(L('Nombre','Name'),esc(u.name),'nameModal()')}
  ${isKid()?'':item(L('Usuario','Username'),p?.username?'@'+esc(p.username):'—',socialOn()?'userModal()':'joinModal()',socialOn()?'':L('Crear','Create'))}
  ${item(L('Correo','Email'),esc(u.email),'emailModal()')}
  ${item(L('Contraseña','Password'),'••••••••','passModal()')}
  ${isKid()?'':item(L('Ligas y amigos','Leagues and friends'),socialOn()?L('Activado','On'):L('Apagado','Off'),socialOn()?'socialOff()':'joinModal()',socialOn()?L('Apagar','Turn off'):L('Activar','Turn on'))}
  ${item(L('Tus datos','Your data'),L('Descargar una copia','Download a copy'),'exportData(this)',L('Descargar','Download'))}
  </div>
  ${isKid()?'':`<button class="btn btn-link" style="color:var(--red);padding-left:0" onclick="deleteModal()">🗑 ${L('Eliminar mi cuenta','Delete my account')}</button>`}`;
}
const askModal=(id,title,body,fn,ok)=>openModal(id,`<h3 style="font-size:22px;font-weight:900;margin-bottom:12px">${title}</h3>${body}<button class="btn btn-green btn-block" id="${id}-ok" onclick="${fn}">${ok||L('Guardar','Save')}</button><button class="btn btn-link btn-block" onclick="closeModal('${id}')">${L('Cancelar','Cancel')}</button>`,{wide:true});
const field=(id,label,type='text',value='',auto='off')=>`<div class="field"><label>${label}</label><input class="input" id="${id}" type="${type}" value="${esc(value)}" autocomplete="${auto}"></div>`;

function nameModal(){ askModal('nmodal',L('Tu nombre','Your name'),field('pf-name',L('Nombre','Name'),'text',state.user.name,'name'),"saveName().then(()=>closeModal('nmodal'))"); }
function userModal(){ askModal('umodal',L('Tu usuario','Your username'),field('us-new',L('3 a 20: letras, números, punto o guion bajo','3 to 20: letters, numbers, dot or underscore'),'text',state.player.username),'userSave()'); }
async function userSave(){
  const u=$('us-new').value.trim().toLowerCase().replace(/^@/,'');
  if(!/^[a-z0-9_.]{3,20}$/.test(u)) return toast(L('Ese usuario no es válido','That username is not valid'));
  const error=await playerSave({ username:u });
  if(error) return toast(error.code==='23505'?L('Ese usuario ya está ocupado','That username is taken'):L('Elige otro usuario','Pick another username'));
  closeModal('umodal'); toast('✓'); renderApp();
}
function emailModal(){ askModal('emodal',L('Cambiar correo','Change email'),field('em-new',L('Correo nuevo','New email'),'email','','email')+`<p class="muted" style="font-weight:600;font-size:13px;margin-bottom:12px">${L('Te mandamos un enlace para confirmar. El cambio se hace hasta que lo abras.','We send you a link to confirm. Nothing changes until you open it.')}</p>`,'emailSave()',L('Enviar enlace','Send link')); }
async function emailSave(){
  const email=$('em-new').value.trim(); if(!/^\S+@\S+\.\S+$/.test(email)) return toast(L('Escribe un correo válido.','Enter a valid email.'));
  $('emodal-ok').disabled=true;
  const { error }=await db.auth.updateUser({ email },{ emailRedirectTo:location.origin });
  if(error){ $('emodal-ok').disabled=false; return toast(niceErr(error)); }
  closeModal('emodal'); toast(L('Revisa tu correo para confirmar 📬','Check your email to confirm 📬'));
}
function passModal(){ askModal('pwmodal',L('Cambiar contraseña','Change password'),field('pw-old',L('Contraseña actual','Current password'),'password','','current-password')+field('pw-new',L('Contraseña nueva (mínimo 6)','New password (at least 6)'),'password','','new-password'),'passSave()'); }
async function passSave(){
  const old=$('pw-old').value, neu=$('pw-new').value;
  if(neu.length<6) return toast(L('La contraseña debe tener al menos 6 caracteres.','Password must be at least 6 characters.'));
  $('pwmodal-ok').disabled=true;
  let { error }=await db.auth.signInWithPassword({ email:state.user.email, password:old });
  if(!error) ({ error }=await db.auth.updateUser({ password:neu }));
  if(error){ $('pwmodal-ok').disabled=false; return toast(niceErr(error)); }
  closeModal('pwmodal'); toast(L('Contraseña actualizada ✓','Password updated ✓'));
}
// copia de todo lo tuyo en un archivo
async function exportData(btn){
  btn.disabled=true; toast(L('Preparando tu archivo…','Preparing your file…'));
  const out={ exported_at:new Date().toISOString(), account:{ email:state.user.email } };
  const get=async t=>{ const { data, error }=await db.from(t).select('*'); out[t]=error?L('no disponible','not available'):data; };
  await Promise.all(['player','lesson_progress','activity_days','notes','bible_marks','chat_sessions','ai_usage'].map(get));
  if(socialOn()){ const { data }=await db.rpc('group_mine'); if(data) out.group_messages=data; }
  const { data:prof }=await db.from('profiles').select('*').eq('id',state.user.id).maybeSingle(); out.profile=prof;
  if(socialOn()){ const { data }=await db.rpc('social_friends'); if(data) out.friends={ following:data.following.map(x=>x.username), followers:data.followers.map(x=>x.username) }; }
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'})); a.download='myfather-mis-datos.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  btn.disabled=false;
}
function deleteModal(){
  const word=L('ELIMINAR','DELETE');
  askModal('dmodal','🗑 '+L('Eliminar mi cuenta','Delete my account'),`<div class="note" style="background:var(--red-l);color:#a3232b">${L('Se borran para siempre tu avance, racha, notas, subrayados, Luces y tu plan Premium si tienes uno. No se puede deshacer ni hay reembolso automático.','Your progress, streak, notes, highlights, Lights and any Premium plan are erased forever. This cannot be undone and there is no automatic refund.')}</div>`+field('del-pass',L('Tu contraseña','Your password'),'password','','current-password')+field('del-word',L(`Escribe ${word} para confirmar`,`Type ${word} to confirm`)),'deleteAccount()',L('Eliminar para siempre','Delete forever'));
  $('dmodal-ok').className='btn btn-block btn-danger';
}
async function deleteAccount(){
  if($('del-word').value.trim().toUpperCase()!==L('ELIMINAR','DELETE')) return toast(L('Escribe la palabra para confirmar','Type the word to confirm'));
  $('dmodal-ok').disabled=true;
  const fail=m=>{ $('dmodal-ok').disabled=false; toast(m); };
  // vuelve a pedir la contraseña: el servidor solo borra con un inicio de sesión reciente
  const { error }=await db.auth.signInWithPassword({ email:state.user.email, password:$('del-pass').value });
  if(error) return fail(niceErr(error));
  const { data:notes }=await db.from('notes').select('image_path');
  const files=(notes||[]).map(n=>n.image_path).filter(Boolean); if(files.length) await db.storage.from('notebook').remove(files);
  const res=await db.rpc('delete_my_account');
  if(res.error) return fail(/admin_account/.test(res.error.message)?L('La cuenta de administración no se puede borrar desde aquí.','The admin account cannot be deleted from here.'):L('No se pudo eliminar. Escríbenos desde Ayuda.','Could not delete it. Contact us from Help.'));
  closeModal('dmodal'); Object.keys(localStorage).filter(k=>k.startsWith('mf-')&&k!=='mf-lang').forEach(k=>localStorage.removeItem(k));
  await db.auth.signOut({ scope:'local' }); state.user=null; state.player=null; document.body.classList.remove('kids'); show('landing'); toast(L('Tu cuenta fue eliminada. Que Dios te bendiga 🕊️','Your account was deleted. God bless you 🕊️'));
}
