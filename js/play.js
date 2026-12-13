// ═══════════════════════════════════════════════════════
// Lecciones dinámicas, cofres, práctica y "Parejas locas".
// Los ejercicios se arman solos a partir de los versículos de cada lección.
// (usa globals de app.js, exercises.js, extras.js y fx.js)
// ═══════════════════════════════════════════════════════
const EX=['check','fill','ref','tf','order','intruder','letters','write','match'];

// parejas para relacionar: [es, es, en, en]
const PAIRS=[
  ['Noé','Arca','Noah','Ark'],['David','Goliat','David','Goliath'],['Moisés','Mar Rojo','Moses','Red Sea'],['Jonás','Gran pez','Jonah','Great fish'],
  ['Daniel','Leones','Daniel','Lions'],['Adán','Edén','Adam','Eden'],['Abraham','Isaac','Abraham','Isaac'],['José','Túnica de colores','Joseph','Colorful coat'],
  ['Sansón','Cabello largo','Samson','Long hair'],['María','Nazaret','Mary','Nazareth'],['Jesús','Belén','Jesus','Bethlehem'],['Zaqueo','Árbol','Zacchaeus','Tree'],
  ['Pedro','Pescador','Peter','Fisherman'],['Pablo','Damasco','Paul','Damascus'],['Ester','Reina','Esther','Queen'],['Rut','Noemí','Ruth','Naomi'],
  ['Salomón','Sabiduría','Solomon','Wisdom'],['Josué','Jericó','Joshua','Jericho'],['Elías','Carro de fuego','Elijah','Chariot of fire'],['Juan el Bautista','Río Jordán','John the Baptist','Jordan River'],
  ['Mateo','Cobrador de impuestos','Matthew','Tax collector'],['Judas','30 monedas','Judas','30 coins'],['Tomás','Dudó','Thomas','Doubted'],['Lázaro','Volvió a la vida','Lazarus','Raised to life'],
];
const pairsFor=(n,lang=state.lang)=>shuffle(PAIRS).slice(0,n).map(p=>lang==='en'?[p[2],p[3]]:[p[0],p[1]]);
const bare=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');

// ── Generadores ──
const bigWords=(words,lang)=>words.map((w,i)=>({i,c:clean(w)})).filter(x=>x.i>0&&x.c.length>=4&&x.c.length<=10&&!STOP[lang==='en'?'en':'es'].has(x.c.toLowerCase()));
function makeOrder(step){
  const words=step.text.split(/\s+/); if(words.length<5||words.length>26) return null;
  const size=Math.ceil(words.length/7), chunks=[]; for(let i=0;i<words.length;i+=size) chunks.push(words.slice(i,i+size).join(' '));
  return chunks.length<3?null:{ type:'order', chunks, ref:step.ref };
}
function makeTF(step,lang,slug){
  const truth=Math.random()<.5, other=shuffle(refPool(lang,slug).filter(r=>r!==step.ref))[0]; if(!other) return null;
  return { type:'tf', text:step.text, ref:truth?step.ref:other, real:step.ref, answer:truth };
}
function makeIntruder(step,lang){
  const words=step.text.split(/\s+/); if(words.length<6||words.length>24) return null;
  const c=bigWords(words,lang); if(!c.length) return null;
  const at=c[Math.floor(Math.random()*c.length)], used=new Set(words.map(w=>clean(w).toLowerCase()));
  const fake=shuffle(wordPool(lang).filter(w=>!used.has(w)&&Math.abs(w.length-at.c.length)<=2))[0]; if(!fake) return null;
  const cap=at.c[0]!==at.c[0].toLowerCase(), put=cap?fake[0].toUpperCase()+fake.slice(1):fake;
  const shown=words.slice(); shown[at.i]=words[at.i].replace(at.c,put);
  return { type:'intruder', words:shown, bad:at.i, good:at.c, ref:step.ref };
}
function makeGap(step,lang,type){
  const words=step.text.split(/\s+/), c=bigWords(words,lang).filter(x=>x.c.length<=8); if(!c.length) return null;
  const at=c[Math.floor(Math.random()*c.length)], raw=words[at.i], p=raw.indexOf(at.c);
  return { type, word:at.c, before:words.slice(0,at.i).join(' '), head:raw.slice(0,p), tail:raw.slice(p+at.c.length), after:words.slice(at.i+1).join(' '), ref:step.ref };
}
function makeMatch(lang){ return { type:'match', pairs:pairsFor(4,lang) }; }
// ejercicios variados para un versículo, sin repetir tipo dentro de la misma tanda
function variants(step,lang,slug,used,n){
  const kid=isKid(), makers={ fill:()=>makeFill(step,lang), order:()=>makeOrder(step), intruder:()=>makeIntruder(step,lang), letters:()=>makeGap(step,lang,'letters'), write:()=>kid?null:makeGap(step,lang,'write'), tf:()=>makeTF(step,lang,slug), ref:()=>makeRef(step,lang,slug) };
  const out=[];
  for(const k of [...shuffle(Object.keys(makers).filter(k=>!used.has(k))),...shuffle(Object.keys(makers))]){
    if(out.length>=n) break;
    if(out.some(x=>x.type===k)) continue;
    const ex=makers[k](); if(ex){ out.push(ex); used.add(k); }
  }
  return out;
}
// lección: texto + ejercicios intercalados + un "relaciona" al final
function buildSteps(l,lang){
  const base=(lang==='en'?l.steps_en:l.steps_es)||[], out=[], used=new Set();
  const verses=base.filter(s=>s.type==='verse').length, per=verses>2?1:verses===2?2:3;
  base.forEach(s=>{ out.push(s); if(s.type==='verse') out.push(...variants(s,lang,l.slug,used,per)); });
  if(out.length) out.push(makeMatch(lang));
  return out;
}

// ── Visor ──
let LS=null;
async function openLesson(slug){
  const l=state.lessons.find(x=>x.slug===slug); if(!l) return;
  if(!canOpen(l)){ tab('plans'); toast(L('Esta lección es Premium ⭐','This lesson is Premium ⭐')); return; }
  if(!isKid()&&!isPremium()&&!state.progress[l.slug]?.completed){ if(state.hearts.n<=0) await loadHearts(); if(state.hearts.n<=0){ heartsModal(false); return; } }
  startRun(buildSteps(l,state.lang),{ l });
}
// kind: lección (l) o práctica (practice:true, sin vidas)
function startRun(steps,o){
  if(!steps.length) return;
  LS={ steps:steps.map(s=>({...s})), i:0, miss:0, combo:0, ans:{}, ...o }; drawLesson();
}
function closeLesson(){ $('lesson')?.remove(); LS=null; if(state.user) renderApp(); }
const heartsHTML=()=>isKid()||LS.practice?'':`<span class="hearts">❤️ ${state.hearts.unl?'∞':state.hearts.n}</span>`;
const TITLES=()=>({ fill:L('Completa el versículo','Complete the verse'), ref:L('¿De qué pasaje es?','Which passage is it?'), tf:L('¿Verdadero o falso?','True or false?'), order:L('Arma el versículo','Build the verse'), intruder:L('Caza la palabra intrusa','Spot the wrong word'), letters:L('Forma la palabra','Spell the word'), write:L('Escribe la palabra que falta','Type the missing word'), match:L('Une las parejas','Match the pairs') });
const gapHTML=(s,mid)=>`<div class="fill">“${esc(s.before)} ${esc(s.head)}${mid}${esc(s.tail)} ${esc(s.after)}”<small class="ex-ref">— ${esc(s.ref)}</small></div>`;

function exBody(s,i){
  const a=LS.ans[i], done=a?.done, tag=`<span class="tag purple ex-tag">${TITLES()[s.type]||L('Pregunta','Question')}</span>`;
  const choice=()=>`<div id="opts">${s.options.map((o,k)=>`<button class="opt ${done?(k===s.answer?'ok':k===a.pick?'bad':''):''}" ${done?'disabled':''} onclick="exPick(${k})">${esc(o)}</button>`).join('')}</div>`;
  if(s.type==='check') return `<h2 class="step-title">${esc(s.question)}</h2>${choice()}`;
  if(s.type==='fill') return `${tag}${gapHTML({...s,before:s.before},done?`<span class="blank ok">${esc(s.options[s.answer])}</span>`:'<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;</span>')}<div style="margin-top:22px">${choice()}</div>`;
  if(s.type==='ref') return `${tag}<div class="step-verse verse" style="margin-bottom:18px">“${esc(s.text)}”</div>${choice()}`;
  if(s.type==='tf') return `${tag}<div class="step-verse verse">“${esc(s.text)}”<b>¿${esc(s.ref)}?</b></div><div class="tf">${[[true,'👍',L('Verdadero','True')],[false,'👎',L('Falso','False')]].map(([v,e,n])=>`<button class="opt ${done?(v===s.answer?'ok':v===a.pick?'bad':''):''}" ${done?'disabled':''} onclick="exPick(${v})"><span>${e}</span>${n}</button>`).join('')}</div>`;
  if(s.type==='order'){
    s.mix=s.mix||shuffle(s.chunks.map((_,k)=>k)); s.put=s.put||[];
    return `${tag}<p class="muted ex-sub">${esc(s.ref)}</p><div class="wline">${s.put.map((k,p)=>`<button class="wchip" ${done?'disabled':''} onclick="exUndo(${p})">${esc(s.chunks[k])}</button>`).join('')}</div><div class="wchips">${s.mix.map(k=>`<button class="wchip ${s.put.includes(k)?'used':''}" ${done||s.put.includes(k)?'disabled':''} onclick="exPut(${k})">${esc(s.chunks[k])}</button>`).join('')}</div>`;
  }
  if(s.type==='intruder') return `${tag}<p class="muted ex-sub">${L('Una palabra no va. ¡Tócala!','One word does not belong. Tap it!')}</p><div class="intr">${s.words.map((w,k)=>`<button class="${done?(k===s.bad?'ok':k===a.pick?'bad':''):''}" ${done?'disabled':''} onclick="exPick(${k})">${esc(done&&k===s.bad?w.replace(clean(w),s.good):w)}</button>`).join(' ')}</div><small class="ex-ref center">— ${esc(s.ref)}</small>`;
  if(s.type==='letters'){
    s.mix=s.mix||(()=>{ const ix=[...s.word].map((_,k)=>k); let m=shuffle(ix); if(m.map(k=>s.word[k]).join('')===s.word) m=m.reverse(); return m; })(); s.put=s.put||[];
    const typed=s.put.map(k=>s.word[k]).join('');
    return `${tag}${gapHTML(s,done?`<span class="blank ok">${esc(s.word)}</span>`:`<span class="blank">${esc(typed)||'&nbsp;&nbsp;&nbsp;&nbsp;'}</span>`)}<div class="wchips" style="margin-top:22px">${s.mix.map(k=>`<button class="wchip letter ${s.put.includes(k)?'used':''}" ${done||s.put.includes(k)?'disabled':''} onclick="exPut(${k})">${esc(s.word[k])}</button>`).join('')}<button class="wchip" ${done||!s.put.length?'disabled':''} onclick="exUndo(${s.put.length-1})">⌫</button></div>`;
  }
  if(s.type==='write') return `${tag}${gapHTML(s,done?`<span class="blank ok">${esc(s.word)}</span>`:`<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;</span>`)}<p class="muted ex-sub" style="margin-top:14px">${L('Pista: empieza con','Hint: it starts with')} <b>${esc(s.word[0])}</b> · ${s.word.length} ${L('letras','letters')}</p><input class="input" id="ex-in" autocomplete="off" autocapitalize="off" spellcheck="false" ${done?'disabled':''} value="${esc(a?.pick||s.typed||'')}" placeholder="${L('Tu respuesta','Your answer')}" oninput="LS.steps[LS.i].typed=this.value;$('ex-check').disabled=!this.value.trim()" onkeydown="if(event.key==='Enter'&&this.value.trim())exWrite()">${done?'':`<button class="btn btn-primary btn-block" id="ex-check" style="margin-top:12px" ${s.typed?'':'disabled'} onclick="exWrite()">${L('Comprobar','Check')}</button>`}`;
  if(s.type==='match'){
    s.left=s.left||shuffle(s.pairs.map((_,k)=>k)); s.right=s.right||shuffle(s.pairs.map((_,k)=>k)); s.got=s.got||[];
    const col=(list,side)=>`<div>${list.map(k=>`<button class="opt mbtn ${s.got.includes(k)?'ok':''} ${s.sel&&s.sel[0]===side&&s.sel[1]===k?'sel':''}" data-m="${side}${k}" ${done||s.got.includes(k)?'disabled':''} onclick="exMatch('${side}',${k})">${esc(s.pairs[k][side==='l'?0:1])}</button>`).join('')}</div>`;
    return `${tag}<div class="match">${col(s.left,'l')}${col(s.right,'r')}</div>`;
  }
  return '';
}
function drawLesson(){
  const {steps,i}=LS, s=steps[i], last=i===steps.length-1, isEx=EX.includes(s.type), a=LS.ans[i];
  let body;
  if(isEx) body=(s.again?`<div class="again">🔁 ${L('Una que fallaste: inténtalo otra vez','One you missed: try again')}</div>`:'')+exBody(s,i);
  else if(s.type==='verse') body=`<div class="step-verse verse">“${esc(s.text)}”<b>— ${esc(s.ref)}</b></div>`;
  else body=`<div class="buddy-say">${lucerito(64,'happy')}<h2 class="step-title">${esc(s.title||'')}</h2></div><div class="step-body">${nl2(s.body||'')}</div>${s.question?`<div class="step-q">🤔 ${esc(s.question)}</div>`:''}`;
  let el=$('lesson'); if(!el){ el=document.createElement('div'); el.id='lesson'; el.className='ov'; document.body.appendChild(el); }
  const fb=a?.done?`<div class="fb ${a.ok?'good':'miss'}"><b>${a.ok?a.cheer:L('Casi. ','Almost. ')}</b><span>${esc(a.why||'')}</span></div>`:'';
  const scroll=el.dataset.i===String(i)?el.querySelector('.ov-body')?.scrollTop:0;
  el.dataset.i=i;
  el.innerHTML=`<div class="ov-top"><button class="x" onclick="closeLesson()">✕</button><div class="bar"><i style="width:${Math.round((i+(a?.done?1:0))/steps.length*100)}%"></i></div>${LS.combo>=2?`<span class="combo">🔥 ${LS.combo}</span>`:''}${heartsHTML()}</div>
  <div class="ov-body">${body}${repLink('reportStep()')}</div>
  <div class="ov-foot ${a?.done?(a.ok?'good':'miss'):''}">${fb}<div class="ov-foot-in">${i>0&&!isEx?`<button class="btn btn-white" onclick="lessonStep(-1)">←</button>`:''}<button class="btn btn-green btn-block" ${isEx&&!a?.done?'disabled':''} onclick="lessonStep(1)">${last?L('Terminar','Finish'):L('Continuar','Continue')}</button></div></div>`;
  el.querySelector('.ov-body').scrollTop=scroll||0;
}
// califica el ejercicio actual
function exResolve(ok,pick,why){
  const i=LS.i, s=LS.steps[i]; if(LS.ans[i]?.done) return;
  LS.ans[i]={ done:true, ok, pick, why, cheer:shuffle([L('¡Correcto!','Correct!'),L('¡Muy bien!','Nicely done!'),L('¡Eso es!','That\'s it!'),L('¡Genial!','Great!')])[0] };
  if(ok){ LS.combo++; Sfx.play(LS.combo>=3&&LS.combo%3===0?'combo':'ok'); }
  else{
    LS.combo=0; LS.miss++; Sfx.play('bad'); navigator.vibrate?.(120);
    if(LS.l) weakAdd(LS.l.slug);
    // los que fallas vuelven al final (una sola vez)
    if(!s.again){ const {mix,put,typed,sel,got,left,right,...fresh}=s; LS.steps.push({...fresh,again:true}); }
    if(!LS.practice) loseHeart();
  }
  drawLesson();
}
function exPick(k){
  const s=LS.steps[LS.i];
  if(s.type==='tf') return exResolve(k===s.answer,k,s.answer?s.real:L(`Es ${s.real}`,`It is ${s.real}`));
  if(s.type==='intruder') return exResolve(k===s.bad,k,L(`Era «${s.good}»`,`It was “${s.good}”`));
  exResolve(k===s.answer,k,s.type==='check'?s.explain:(k!==s.answer?s.options[s.answer]:''));
}
function exPut(k){
  const s=LS.steps[LS.i]; if(LS.ans[LS.i]?.done||s.put.includes(k)) return;
  s.put.push(k); Sfx.play('tap');
  if(s.type==='order'&&s.put.length===s.chunks.length){ const got=s.put.map(x=>s.chunks[x]).join(' '), want=s.chunks.join(' '); return exResolve(got===want,null,got===want?s.ref:want); }
  if(s.type==='letters'&&s.put.length===s.word.length){ const got=s.put.map(x=>s.word[x]).join(''); return exResolve(got===s.word,null,got===s.word?'':s.word); }
  drawLesson();
}
function exUndo(p){ const s=LS.steps[LS.i]; if(LS.ans[LS.i]?.done||p<0) return; s.put.splice(p,1); drawLesson(); }
function exWrite(){ const s=LS.steps[LS.i], v=$('ex-in').value.trim(); if(!v) return; const ok=bare(v)===bare(s.word); exResolve(ok,v,ok?'':s.word); }
function exMatch(side,k){
  const s=LS.steps[LS.i]; if(LS.ans[LS.i]?.done||s.got.includes(k)) return;
  if(!s.sel||s.sel[0]===side){ s.sel=[side,k]; Sfx.play('tap'); return drawLesson(); }
  const other=s.sel[1];
  if(other===k){ s.got.push(k); s.sel=null; if(s.got.length===s.pairs.length) return exResolve(!s.fails,null,''); Sfx.play('ok'); return drawLesson(); }
  s.fails=(s.fails||0)+1; s.sel=null; Sfx.play('bad'); drawLesson();
  document.querySelectorAll(`[data-m="${side}${k}"],[data-m="${side==='l'?'r':'l'}${other}"]`).forEach(b=>b.classList.add('shake'));
}
async function loseHeart(){
  if(isKid()||isPremium()) return;
  const { data } = await db.rpc('lose_heart'); const r=data?.[0]; if(!r) return;
  state.hearts={ n:r.o_hearts, next:r.o_next_in, unl:r.o_unlimited, at:Date.now() }; updateChips();
  if(LS&&$('lesson')){ const hh=$('lesson').querySelector('.hearts'); if(hh) hh.textContent='❤️ '+(state.hearts.unl?'∞':state.hearts.n); }
  if(r.o_hearts<=0&&LS&&!LS.practice) heartsModal(true);
}
function lessonStep(d){
  if(d>0 && LS.i===LS.steps.length-1) return LS.done?null:finishRun();
  LS.i=Math.max(0,LS.i+d); drawLesson();
}

// ── Final: resumen + cofre ──
async function finishRun(){
  const run=LS; run.done=true;
  const {l,practice}=run, en=state.lang==='en', perfect=run.miss===0;
  let xp, first=false;
  if(practice){ xp=perfect?15:10; }
  else{
    const prev=state.progress[l.slug]; first=!prev?.completed; xp=(first?15:5)+(perfect?5:0);
    const payload={ user_id:state.user.id, lesson_id:l.slug, progress:100, completed:true, updated_at:new Date().toISOString(), completed_at:new Date().toISOString() };
    const q = prev ? db.from('lesson_progress').update(payload).eq('user_id',state.user.id).eq('lesson_id',l.slug) : db.from('lesson_progress').insert(payload);
    const { error } = await q; if(error) console.warn('lesson_progress',error.message);
    state.progress[l.slug]={...prev,...payload,created_at:prev?.created_at||payload.updated_at};
    if(perfect) weakClear(l.slug);
  }
  const res=await award(xp,practice?0:1), gt=goalTarget(), lt=lessonsToday();
  const heart=practice?await earnHeart():false;
  if(!$('lesson')) return;
  const title=practice?L('¡Práctica terminada!','Practice complete!'):perfect?L('¡Lección perfecta!','Perfect lesson!'):L('¡Lección completada!','Lesson complete!');
  $('lesson').innerHTML=`<div class="ov-body"><div class="win"><div class="fx-pop">${lucerito(130,'wow')}</div><h2>${title}</h2>${l?`<p class="muted" style="font-weight:700">${esc(en?l.title_en:l.title_es)}</p>`:''}<div class="win-chips"><span class="chip">⭐ +${xp} XP</span>${res?.gained?`<span class="chip">✨ +${res.gained}</span>`:''}${perfect?`<span class="chip">🎯 ${L('Sin errores','No mistakes')}</span>`:''}${heart?`<span class="chip">❤️ +1</span>`:''}</div><button class="chest" id="chest" onclick="openChest(${first||perfect?1:0})"><span class="chest-ico">🎁</span><b>${L('Toca para abrir tu cofre','Tap to open your chest')}</b></button><p class="muted" style="font-weight:700">${lt>=gt?L('¡Meta diaria cumplida! 🔥','Daily goal reached! 🔥'):L('Meta de hoy','Today\'s goal')+': '+lt+'/'+gt}</p></div></div><div class="ov-foot"><div class="ov-foot-in">${l&&!isKid()?`<button class="btn btn-white" onclick="shareCard('lesson')">↗ ${L('Compartir','Share')}</button>`:''}<button class="btn btn-green btn-block" onclick="closeLesson()">${L('Seguir','Continue')}</button></div></div>`;
  if(l) fxDone={ title:en?l.title_en:l.title_es, perfect };
  Sfx.play('win'); fxConfetti(perfect?220:140);
}
async function openChest(big){
  const b=$('chest'); if(!b||b.disabled) return; b.disabled=true;
  const prize=shuffle(big?[10,10,15,20]:[5,5,10])[0];
  Sfx.play('chest'); b.classList.add('opening');
  await new Promise(r=>setTimeout(r,500));
  const res=await award(prize);
  b.classList.remove('opening'); b.classList.add('opened');
  b.innerHTML=res?`<span class="chest-ico">🌟</span><b>+${prize} XP${res.gained?` · ✨ +${res.gained}`:''}</b>`:`<span class="chest-ico">📦</span><b>${L('No pude abrirlo ahora','Could not open it now')}</b>`;
  fxConfetti(90);
}
// practicar regala una vida (el servidor pone el límite diario)
async function earnHeart(){
  if(isKid()||isPremium()||state.hearts.n>=5) return false;
  const before=state.hearts.n, { error } = await db.rpc('earn_heart'); if(error){ console.warn('earn_heart',error.message); return false; }
  await loadHearts(); updateChips(); return state.hearts.n>before;
}

// ══════════════ PRÁCTICA ══════════════
const weak=()=>{ try{ return JSON.parse(localStorage.getItem('mf-weak-'+state.user.id))||{}; }catch{ return {}; } };
const weakSave=w=>localStorage.setItem('mf-weak-'+state.user.id,JSON.stringify(w));
function weakAdd(slug){ const w=weak(); w[slug]=Math.min(5,(w[slug]||0)+1); weakSave(w); }
function weakClear(slug){ const w=weak(); delete w[slug]; weakSave(w); }
const doneLessons=()=>state.lessons.filter(l=>!!l.is_kids===isKid()&&state.progress[l.slug]?.completed);
// mezcla: primero lo que más fallaste, luego lo que hace más que no ves
function practiceSteps(only){
  const w=weak(), lang=state.lang, key=lang==='en'?'steps_en':'steps_es';
  const list=only?[only]:doneLessons().map(l=>({l,score:(w[l.slug]||0)*3+Math.random()*3+Math.min(3,(Date.now()-new Date(state.progress[l.slug].created_at||Date.now()))/6048e5)})).sort((a,b)=>b.score-a.score).slice(0,5).map(x=>x.l);
  const used=new Set(), pool=[];
  list.forEach(l=>{
    const base=l[key]||[], verses=shuffle(base.filter(s=>s.type==='verse'));
    verses.slice(0,only?verses.length:2).forEach(v=>pool.push(...variants(v,lang,l.slug,used,only?3:2)));
    pool.push(...shuffle(base.filter(s=>s.type==='check')).slice(0,1));
  });
  const out=shuffle(pool).slice(0,9); if(out.length) out.push(makeMatch(lang));
  return out;
}
async function startPractice(slug){
  const only=slug&&state.lessons.find(l=>l.slug===slug), steps=practiceSteps(only);
  if(!only){ const extra=await camPractice(); if(extra.length){ const end=steps.pop()||makeMatch(state.lang); steps.push(...extra,end); } }
  if(!steps.length) return toast(L('Primero completa una lección 😉','Finish a lesson first 😉'));
  startRun(steps,{ practice:true });
}
function vPractice(){
  const done=doneLessons(), w=weak(), en=state.lang==='en', hurt=!isKid()&&!isPremium()&&state.hearts.n<5;
  return `<h1 class="h1">💪 ${L('Práctica','Practice')}</h1><p class="h-sub">${L('Refuerza lo que ya aprendiste. Practicar no quita vidas y cuenta para tu racha.','Strengthen what you learned. Practice never costs hearts and counts for your streak.')}</p>
  ${hurt?`<div class="note">❤️ ${L('Termina una práctica y recuperas una vida.','Finish a practice and get one heart back.')}</div>`:''}
  <div class="grid2"><div class="card click p-hero c-blue" onclick="startPractice()"><span class="e">🧠</span><h3>${L('Repaso inteligente','Smart review')}</h3><p>${done.length||camCount()?L('Una mezcla de tus lecciones, empezando por lo que más te costó.','A mix from your lessons, starting with what was hardest.'):L('Se activa al terminar tu primera lección.','Unlocks after your first lesson.')}</p></div>
  <div class="card click p-hero c-sun" onclick="startMadness()"><span class="e">⚡</span><h3>${L('Parejas locas','Match madness')}</h3><p>${L('Une todas las parejas que puedas en 60 segundos.','Match as many pairs as you can in 60 seconds.')}</p></div>
  <div class="card click p-hero c-leaf" onclick="startCards()"><span class="e">🃏</span><h3>${L('Tarjetas','Flashcards')}</h3><p>${L('Aprende las palabras de la fe: gracia, pacto, adviento y más.','Learn the words of faith: grace, covenant, advent and more.')}</p></div></div>
  ${done.length?`<div class="shop-sec">${L('Repetir una lección','Review a lesson')}</div><div class="card">${done.slice().sort((a,b)=>(w[b.slug]||0)-(w[a.slug]||0)).map(l=>`<div class="row"><span>${l.emoji||'📖'} <b>${esc(en?l.title_en:l.title_es)}</b>${w[l.slug]?` <span class="tag sun">${L('repásala','review it')}</span>`:''}</span><button class="btn btn-white btn-sm" onclick="startPractice('${l.slug}')">${L('Practicar','Practice')}</button></div>`).join('')}</div>`:''}`;
}

// ══════════════ TARJETAS (palabras de la fe) ══════════════
const VOCAB=[
 ['Gracia','Grace','Un regalo de Dios que no se gana: se recibe.','A gift from God that is not earned: it is received.'],
 ['Fe','Faith','Confiar en Dios aunque todavía no veas el resultado.','Trusting God even before you see the result.'],
 ['Evangelio','Gospel','Significa «buena noticia»: lo que Dios hizo por nosotros en Jesús.','It means "good news": what God did for us in Jesus.'],
 ['Parábola','Parable','Historia sencilla que Jesús usaba para enseñar algo profundo.','A simple story Jesus used to teach something deep.'],
 ['Salmo','Psalm','Canto u oración poética. Hay 150 en la Biblia.','A song or poetic prayer. There are 150 in the Bible.'],
 ['Apóstol','Apostle','Significa «enviado»: alguien mandado a llevar el mensaje.','It means "one who is sent" to carry the message.'],
 ['Discípulo','Disciple','Alguien que aprende siguiendo a su maestro.','Someone who learns by following a teacher.'],
 ['Profeta','Prophet','Persona que hablaba al pueblo de parte de Dios.','Someone who spoke to the people on behalf of God.'],
 ['Pacto','Covenant','Un compromiso solemne entre Dios y su pueblo.','A solemn commitment between God and his people.'],
 ['Arrepentimiento','Repentance','Cambiar de rumbo: reconocer el error y volver a Dios.','Changing direction: owning the wrong and turning to God.'],
 ['Redención','Redemption','Rescatar a alguien pagando el precio.','Rescuing someone by paying the price.'],
 ['Misericordia','Mercy','Compasión que perdona en lugar de castigar.','Compassion that forgives instead of punishing.'],
 ['Adviento','Advent','Las semanas de espera antes de Navidad.','The weeks of waiting before Christmas.'],
 ['Emanuel','Immanuel','Nombre que significa «Dios con nosotros».','A name meaning "God with us".'],
 ['Mesías','Messiah','Significa «ungido»: el salvador prometido. En griego, Cristo.','It means "anointed one": the promised savior. In Greek, Christ.'],
 ['Amén','Amen','«Así sea» o «es verdad».','"So be it" or "it is true".'],
 ['Aleluya','Hallelujah','«Alaben al Señor».','"Praise the Lord".'],
 ['Hosanna','Hosanna','Grito de «¡sálvanos!» que se volvió alabanza.','A cry of "save us!" that became praise.'],
 ['Bienaventurado','Blessed','Dichoso, feliz de verdad.','Truly happy and fortunate.'],
 ['Epístola','Epistle','Una carta. Muchas del Nuevo Testamento son de Pablo.','A letter. Many in the New Testament are from Paul.'],
 ['Génesis','Genesis','Significa «origen» o «principio».','It means "origin" or "beginning".'],
 ['Éxodo','Exodus','Significa «salida»: Israel deja Egipto.','It means "going out": Israel leaves Egypt.'],
 ['Santificar','Sanctify','Apartar algo o a alguien para Dios.','To set something or someone apart for God.'],
 ['Diezmo','Tithe','La décima parte que se apartaba como ofrenda.','A tenth set aside as an offering.'],
];
let FC=null;
function startCards(){ FC={ list:shuffle(VOCAB).slice(0,10), i:0, back:false, again:[], rounds:0 }; gameShell(L('🃏 Tarjetas','🃏 Flashcards'),'<div id="gm"></div><div id="game-end"></div>'); fcDraw(); }
function fcDraw(){
  const c=FC.list[FC.i], en=state.lang==='en';
  $('gm').innerHTML=`<p class="muted center" style="font-weight:800">${FC.i+1} / ${FC.list.length}</p><button class="fc ${FC.back?'back':''}" onclick="fcFlip()"><b>${esc(c[en?1:0])}</b><p>${FC.back?esc(c[en?3:2]):L('Toca para ver qué significa','Tap to see what it means')}</p></button>
  ${FC.back?`<div class="grid2"><button class="btn btn-white btn-block" onclick="fcNext(false)">🔁 ${L('Verla otra vez','See it again')}</button><button class="btn btn-green btn-block" onclick="fcNext(true)">✓ ${L('Ya la sé','I know it')}</button></div>`:''}`;
}
function fcFlip(){ FC.back=!FC.back; Sfx.play('tap'); fcDraw(); }
function fcNext(known){
  if(!known) FC.again.push(FC.list[FC.i]);
  FC.i++; FC.back=false;
  if(FC.i<FC.list.length) return fcDraw();
  if(FC.again.length){ FC.list=FC.again; FC.again=[]; FC.i=0; return fcDraw(); }
  $('gm').innerHTML=''; Sfx.play('win');
  const key='mf-fc-'+localDate(), first=!localStorage.getItem(key); localStorage.setItem(key,'1');
  if(first) gameEnd(10,L('¡Te sabes las 10!','You know all 10!'));
  else $('game-end').innerHTML=`<div class="win" style="padding:18px 0"><div class="fx-pop">${lucerito(110,'wow')}</div><h2>${L('¡Te sabes las 10!','You know all 10!')}</h2><button class="btn btn-primary" style="margin-top:12px" onclick="tab('practice')">${L('Seguir practicando','Keep practicing')}</button></div>`;
}

// ══════════════ PAREJAS LOCAS ══════════════
let MM=null;
function startMadness(){
  if(!gameGate()) return;
  clearInterval(MM?.t);
  MM={ time:60, score:0, sel:null, queue:shuffle(PAIRS), slots:[], right:[] };
  gameShell(L('⚡ Parejas locas','⚡ Match madness'),`<div class="mm-top"><span class="chip" id="mm-time">⏱ 60</span><span class="chip" id="mm-score">✅ 0</span></div><div id="gm"></div><div id="game-end"></div>`);
  mmFill(); mmDraw();
  MM.t=setInterval(()=>{
    if(!$('mm-time')) return clearInterval(MM.t);
    $('mm-time').textContent='⏱ '+(--MM.time);
    if(MM.time<=0){ clearInterval(MM.t); $('gm').innerHTML=''; gameEnd(Math.min(30,MM.score),L(`${MM.score} parejas`,`${MM.score} pairs`)); Sfx.play('win'); }
  },1000);
}
const mmPair=()=>{ if(!MM.queue.length) MM.queue=shuffle(PAIRS); const i=MM.queue.findIndex(p=>!MM.slots.some(s=>s&&(s[0]===p[0]||s[1]===p[1]))); return MM.queue.splice(Math.max(0,i),1)[0]; };
function mmFill(){ while(MM.slots.length<5) MM.slots.push(mmPair()); MM.right=shuffle(MM.slots.map((_,i)=>i)); }
function mmDraw(){
  if(!$('gm')) return;
  const en=state.lang==='en', btn=(i,side)=>`<button class="opt mbtn ${MM.sel&&MM.sel[0]===side&&MM.sel[1]===i?'sel':''}" data-m="${side}${i}" onclick="mmTap('${side}',${i})">${esc(MM.slots[i][(en?2:0)+(side==='l'?0:1)])}</button>`;
  $('gm').innerHTML=`<div class="match"><div>${MM.slots.map((_,i)=>btn(i,'l')).join('')}</div><div>${MM.right.map(i=>btn(i,'r')).join('')}</div></div>`;
}
function mmTap(side,i){
  if(!MM||MM.time<=0) return;
  if(!MM.sel||MM.sel[0]===side){ MM.sel=[side,i]; Sfx.play('tap'); return mmDraw(); }
  const other=MM.sel[1]; MM.sel=null;
  if(other===i){
    MM.score++; Sfx.play('ok'); $('mm-score').textContent='✅ '+MM.score;
    // la pareja nueva entra en el mismo lugar
    MM.slots[i]=null; MM.slots[i]=mmPair();
    const spot=MM.right.indexOf(i), j=Math.floor(Math.random()*MM.right.length); [MM.right[spot],MM.right[j]]=[MM.right[j],MM.right[spot]];
    return mmDraw();
  }
  Sfx.play('bad'); mmDraw();
  document.querySelectorAll(`[data-m="${side}${i}"],[data-m="${side==='l'?'r':'l'}${other}"]`).forEach(b=>b.classList.add('shake'));
}
