// ═══════════════════════════════════════════════════════
// "Reportar un error": llega al correo de soporte (y al panel) con la pantalla
// exacta donde estabas. Las cuentas de niño solo eligen el motivo, sin escribir.
// ═══════════════════════════════════════════════════════
const REP_REASONS=[
  ['answer','La respuesta que marca la app está mal','The answer the app marks is wrong'],
  ['verse','El versículo o la cita están mal','The verse or reference is wrong'],
  ['typo','Hay un error de escritura','There is a typo'],
  ['false','El dato es falso o ya no es actual','The information is false or outdated'],
  ['offensive','Es ofensivo o inapropiado','It is offensive or inappropriate'],
  ['other','Otra cosa','Something else'],
];
let REP=null;
const repLink=fn=>`<button class="rep" onclick="${fn}">🚩 ${L('Reportar un error','Report a mistake')}</button>`;
function reportModal(where,lines){
  REP={ where, lines:lines.filter(Boolean).map(x=>String(x).slice(0,500)) };
  openModal('repmodal',`<h3 style="font-size:22px;font-weight:900;margin-bottom:12px">🚩 ${L('¿Qué está mal?','What is wrong?')}</h3>
  <div class="rep-list">${REP_REASONS.map(([k,es,en])=>`<label class="check"><input type="radio" name="rep" value="${k}"><span>${L(es,en)}</span></label>`).join('')}</div>
  ${isKid()?'':`<textarea class="textarea" id="rep-msg" rows="3" maxlength="600" placeholder="${L('Cuéntanos más (opcional)','Tell us more (optional)')}"></textarea>`}
  <button class="btn btn-green btn-block" id="rep-send" style="margin-top:12px" onclick="sendContentReport()">${L('Enviar reporte','Send report')}</button>
  <button class="btn btn-link btn-block" onclick="closeModal('repmodal')">${L('Cancelar','Cancel')}</button>`,{wide:true});
}
async function sendContentReport(){
  const pick=document.querySelector('input[name=rep]:checked')?.value; if(!pick) return toast(L('Elige un motivo','Pick a reason'));
  const day='mf-rep-'+localDate(), n=+localStorage.getItem(day)||0; if(n>=10) return toast(L('Ya enviaste muchos reportes hoy. ¡Gracias!','You sent many reports today. Thank you!'));
  $('rep-send').disabled=true;
  const msg=[`Motivo: ${REP_REASONS.find(r=>r[0]===pick)[1]}`,`Dónde: ${REP.where}`,`Idioma: ${state.lang}`,...REP.lines,($('rep-msg')?.value.trim()?`\nComentario: ${$('rep-msg').value.trim()}`:'')].join('\n');
  try{
    const r=await fetch(`${CF}/contact`,{method:'POST',headers:await authHeaders(),body:JSON.stringify({name:state.user.name,email:state.user.email,type:'content',msg,lang:state.lang,page:REP.where})});
    if(!r.ok) throw new Error(r.status);
    localStorage.setItem(day,n+1); closeModal('repmodal'); toast(L('¡Gracias! Lo vamos a revisar 🙏','Thank you! We will check it 🙏'));
  }catch(e){ console.warn('report',e.message); $('rep-send').disabled=false; toast(L('No se pudo enviar. Intenta de nuevo.','Could not send. Please try again.')); }
}
// el paso de la lección o práctica que estás viendo
function reportStep(){
  const s=LS.steps[LS.i], a=s.options?s.options[s.answer]:s.word||(s.type==='tf'?s.real:'')||(s.type==='intruder'?s.good:'')||(s.chunks?s.chunks.join(' '):'');
  reportModal(LS.l?`lección ${LS.l.slug}, paso ${LS.i+1}`:`práctica, paso ${LS.i+1}`,[
    `Tipo: ${s.type}`, s.title&&`Título: ${s.title}`, s.question&&`Pregunta: ${s.question}`, s.body&&`Texto: ${s.body}`,
    s.text&&`Versículo: ${s.text}`, s.ref&&`Cita: ${s.ref}`, s.before!==undefined&&`Frase: ${s.before} ___ ${s.after}`,
    s.options&&`Opciones: ${s.options.join(' | ')}`, s.pairs&&`Parejas: ${s.pairs.map(p=>p.join('=')).join(', ')}`, a&&`La app marca: ${a}`,
  ]);
}
// una respuesta del Tutor IA
const reportTutor=i=>reportModal('Tutor IA',[`Pregunta: ${state.chat[i]?.content||''}`,`Respuesta: ${state.chat[i+1]?.content||''}`]);
