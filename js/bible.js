// ═══════════════════════════════════════════════════════
// Mi Biblia: lector completo con subrayados, notitas, búsqueda, imagen y
// "preguntar al Tutor". Textos de dominio público: Reina-Valera 1909 (es) y
// World English Bible (en), tomados de eBible.org.
// (usa globals de app.js en tiempo de ejecución)
// ═══════════════════════════════════════════════════════
const BIB_ES='Génesis,Éxodo,Levítico,Números,Deuteronomio,Josué,Jueces,Rut,1 Samuel,2 Samuel,1 Reyes,2 Reyes,1 Crónicas,2 Crónicas,Esdras,Nehemías,Ester,Job,Salmos,Proverbios,Eclesiastés,Cantares,Isaías,Jeremías,Lamentaciones,Ezequiel,Daniel,Oseas,Joel,Amós,Abdías,Jonás,Miqueas,Nahúm,Habacuc,Sofonías,Hageo,Zacarías,Malaquías,Mateo,Marcos,Lucas,Juan,Hechos,Romanos,1 Corintios,2 Corintios,Gálatas,Efesios,Filipenses,Colosenses,1 Tesalonicenses,2 Tesalonicenses,1 Timoteo,2 Timoteo,Tito,Filemón,Hebreos,Santiago,1 Pedro,2 Pedro,1 Juan,2 Juan,3 Juan,Judas,Apocalipsis'.split(',');
const BIB_EN='Genesis,Exodus,Leviticus,Numbers,Deuteronomy,Joshua,Judges,Ruth,1 Samuel,2 Samuel,1 Kings,2 Kings,1 Chronicles,2 Chronicles,Ezra,Nehemiah,Esther,Job,Psalms,Proverbs,Ecclesiastes,Song of Songs,Isaiah,Jeremiah,Lamentations,Ezekiel,Daniel,Hosea,Joel,Amos,Obadiah,Jonah,Micah,Nahum,Habakkuk,Zephaniah,Haggai,Zechariah,Malachi,Matthew,Mark,Luke,John,Acts,Romans,1 Corinthians,2 Corinthians,Galatians,Ephesians,Philippians,Colossians,1 Thessalonians,2 Thessalonians,1 Timothy,2 Timothy,Titus,Philemon,Hebrews,James,1 Peter,2 Peter,1 John,2 John,3 John,Jude,Revelation'.split(',');
const BIB_CH=[50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22];
// [primer libro, último, es, en, color]
const BIB_GROUPS=[[1,5,'La Ley','The Law','#2F6BFF'],[6,17,'Historia','History','#FF7A29'],[18,22,'Poesía y sabiduría','Poetry & wisdom','#8B5CF6'],[23,27,'Profetas mayores','Major prophets','#2DBF7A'],[28,39,'Profetas menores','Minor prophets','#1E9B60'],
  [40,43,'Evangelios','Gospels','#F0525A'],[44,44,'Historia de la Iglesia','Church history','#FF7A29'],[45,57,'Cartas de Pablo','Paul\'s letters','#2F6BFF'],[58,65,'Otras cartas','General letters','#8B5CF6'],[66,66,'Profecía','Prophecy','#D98F00']];
const BIB_COLORS=['yellow','green','blue','pink'];

const bibName = b => (state.lang==='en'?BIB_EN:BIB_ES)[b-1];
const bibRef = (b,c,vs) => { let s=`${bibName(b)} ${c}`; if(vs?.length){ const g=[]; [...vs].sort((x,y)=>x-y).forEach(v=>{ const l=g[g.length-1]; if(l&&v===l[1]+1) l[1]=v; else g.push([v,v]); }); s+=':'+g.map(([a,z])=>a===z?a:a+'-'+z).join(','); } return s; };
const bibPos = () => { try{ return JSON.parse(localStorage.getItem('mf-bible-pos'))||null; }catch{ return null; } };
const bibSize = () => +localStorage.getItem('mf-bible-size')||19;
state.bib={view:'books',b:43,c:1};
let bibSel=new Set(), bibMarks={}, bibText=[], bibGen=0;
const bibCache=new Map();

function bibBook(b,lang=state.lang){
  const k=lang+b;
  if(!bibCache.has(k)) bibCache.set(k,fetch(`data/bible/${lang}/${b}.json?v=1`).then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).catch(e=>{ bibCache.delete(k); throw e; }));
  return bibCache.get(k);
}
function bibClearSel(){ bibSel=new Set(); $('bsheet')?.remove(); document.querySelectorAll('.bv.sel').forEach(x=>x.classList.remove('sel')); }
function bibOpen(b,c,v){ bibClearSel(); state.bib={view:'read',b,c,v:v||0}; if(state.tab!=='bible') tab('bible'); else { renderApp(); window.scrollTo(0,0); } }
function bibView(view){ bibClearSel(); state.bib={...state.bib,view,v:0}; renderApp(); window.scrollTo(0,0); }

// ── Portada de la Biblia ──
function vBible(){
  const v=state.bib.view;
  if(v==='read') return `<div id="bib-read"><div class="empty">${L('Abriendo tu Biblia…','Opening your Bible…')}</div></div>`;
  if(v==='marks') return `<div class="b-head"><button class="btn btn-white btn-sm" onclick="bibView('books')">←</button><h1 class="h1">${L('Mis subrayados y notas','My highlights & notes')}</h1></div><div id="bib-marks"><div class="empty">…</div></div>`;
  const p=bibPos(), group=(a,z,es,en,col)=>`<div class="shop-sec">${L(es,en)}</div><div class="books">${Array.from({length:z-a+1},(_,i)=>a+i).map(b=>`<button class="book" style="--bk:${col}" onclick="bibChapters(${b})">${bibName(b)}<small>${BIB_CH[b-1]}</small></button>`).join('')}</div>`;
  return `<h1 class="h1">📖 ${L('Mi Biblia','My Bible')}</h1><p class="h-sub">${L('Completa, gratis y tuya: subraya, anota y pregunta.','Complete, free and yours: highlight, take notes and ask.')} <small>· ${L('Reina-Valera 1909','World English Bible')}</small></p>
  ${isKid()?`<div class="note">🧒 ${L('Algunas partes de la Biblia son difíciles. Léelas junto a un adulto.','Some parts of the Bible are hard. Read them with a grown-up.')}</div>`:''}
  <form class="b-search" onsubmit="event.preventDefault();bibSearch($('bib-q').value)"><input class="input" id="bib-q" placeholder="${L('Busca «amor», «paz» o «Juan 3:16»','Search “love”, “peace” or “John 3:16”')}" enterkeyhint="search"><button class="btn btn-primary">🔎</button></form>
  <div id="bib-results"></div>
  <div class="grid2"><div class="card click b-cont" onclick="bibOpen(${p?p.b:43},${p?p.c:1})"><span class="tag">${p?L('Continuar leyendo','Keep reading'):L('Empieza aquí','Start here')}</span><h3>${bibRef(p?p.b:43,p?p.c:1)}</h3></div>
  <div class="card click b-cont" onclick="bibView('marks')"><span class="tag sun">${L('Tu Biblia','Your Bible')}</span><h3>🖍️ ${L('Subrayados y notas','Highlights & notes')}</h3></div></div>
  <div class="quick" style="margin-bottom:8px"><div class="card click" onclick="tab('school')"><span class="e">🧭</span>${L('Aprende a leerla','Learn to read it')}</div><div class="card click" onclick="state.art='start';tab('school')"><span class="e">🌱</span>${L('Versículos para empezar','Verses to start with')}</div></div>
  <h2 class="b-test">${L('Antiguo Testamento','Old Testament')}</h2>${BIB_GROUPS.slice(0,5).map(g=>group(...g)).join('')}
  <h2 class="b-test">${L('Nuevo Testamento','New Testament')}</h2>${BIB_GROUPS.slice(5).map(g=>group(...g)).join('')}`;
}
function bibChapters(b){
  if(BIB_CH[b-1]===1) return bibOpen(b,1);
  openModal('chmodal',`<h3 style="font-size:22px;font-weight:900;margin-bottom:12px">${bibName(b)}</h3><div class="chs">${Array.from({length:BIB_CH[b-1]},(_,i)=>`<button class="ch ${state.bib.view==='read'&&state.bib.b===b&&state.bib.c===i+1?'on':''}" onclick="closeModal('chmodal');bibOpen(${b},${i+1})">${i+1}</button>`).join('')}</div>`,{wide:true});
}

// ── Lector ──
async function bibInit(){
  const s=state.bib;
  if(s.view==='marks') return bibMarksList();
  if(s.view!=='read') return;
  const gen=++bibGen, {b,c}=s;
  let book;
  try{ book=await bibBook(b); }catch{ if($('bib-read')) $('bib-read').innerHTML=`<div class="empty">${L('No pude abrir el texto. Revisa tu conexión.','Could not open the text. Check your connection.')}<br><button class="btn btn-primary btn-sm" style="margin-top:12px" onclick="renderApp()">${L('Reintentar','Retry')}</button></div>`; return; }
  const { data } = await db.from('bible_marks').select('verse,color,note').eq('book',b).eq('chapter',c);
  if(gen!==bibGen||!$('bib-read')) return;
  bibText=book[c-1]||[]; bibMarks={}; (data||[]).forEach(r=>bibMarks[r.verse]=r);
  localStorage.setItem('mf-bible-pos',JSON.stringify({b,c}));
  const prev=c>1?[b,c-1]:b>1?[b-1,BIB_CH[b-2]]:null, next=c<BIB_CH[b-1]?[b,c+1]:b<66?[b+1,1]:null;
  const nav=(x,lbl)=>x?`<button class="btn btn-white btn-sm" onclick="bibOpen(${x[0]},${x[1]})">${lbl}</button>`:'<span></span>';
  $('bib-read').innerHTML=`<div class="b-bar"><button class="btn btn-white btn-sm" onclick="bibView('books')" aria-label="${L('Libros','Books')}">☰</button><button class="b-title" onclick="bibChapters(${b})">${bibName(b)} ${c} ▾</button><button class="pill" onclick="bibFont(-1)">A−</button><button class="pill" onclick="bibFont(1)">A+</button></div>
  <p class="muted b-hint">${L('Toca un versículo para subrayarlo, anotarlo o preguntar.','Tap a verse to highlight it, add a note or ask.')}</p>
  <div class="b-page" style="font-size:${bibSize()}px">${bibText.map((t,i)=>t?bibVerseHTML(i+1,t):'').join('')}</div>
  <div class="center" style="margin:22px 0"><button class="btn btn-green" id="bib-done" onclick="bibDone()">✓ ${L('Terminé este capítulo','I finished this chapter')}</button></div>
  <div class="b-nav">${nav(prev,'← '+(prev?bibRef(...prev):''))}${nav(next,(next?bibRef(...next):'')+' →')}</div>`;
  if(s.v){ const el=document.querySelector(`.bv[data-v="${s.v}"]`); if(el){ el.scrollIntoView({block:'center'}); el.classList.add('flash'); } }
}
function bibVerseHTML(v,t){
  const m=bibMarks[v];
  return `<p class="bv ${m?.color?'hl-'+m.color:''}" data-v="${v}" onclick="bibTap(${v})"><sup>${v}</sup>${esc(t)}${m?.note?`<button class="dot" onclick="event.stopPropagation();bibNote(${v})" aria-label="${L('Ver nota','See note')}"></button>`:''}</p>`;
}
function bibPaint(v){ const el=document.querySelector(`.bv[data-v="${v}"]`); if(el) el.outerHTML=bibVerseHTML(v,bibText[v-1]); }
function bibFont(d){ const n=Math.max(15,Math.min(30,bibSize()+d*2)); localStorage.setItem('mf-bible-size',n); const p=document.querySelector('.b-page'); if(p) p.style.fontSize=n+'px'; }
function bibTap(v){
  const el=document.querySelector(`.bv[data-v="${v}"]`);
  if(bibSel.has(v)){ bibSel.delete(v); el.classList.remove('sel'); } else { bibSel.add(v); el.classList.add('sel'); }
  if(!bibSel.size) return bibClearSel();
  let s=$('bsheet'); if(!s){ s=document.createElement('div'); s.id='bsheet'; s.className='sheet'; document.body.appendChild(s); }
  const {b,c}=state.bib;
  s.innerHTML=`<div class="sh-top"><b>${bibRef(b,c,[...bibSel])}</b><button class="x" onclick="bibClearSel()">✕</button></div>
  <div class="sh-colors">${BIB_COLORS.map(k=>`<button class="swatch hl-${k}" onclick="bibColor('${k}')" aria-label="${k}"></button>`).join('')}<button class="swatch none" onclick="bibColor(null)" aria-label="${L('Quitar subrayado','Remove highlight')}">⌫</button></div>
  <div class="sh-acts"><button onclick="bibNote(${Math.min(...bibSel)})"><span>📝</span>${L('Nota','Note')}</button>${isKid()?'':`<button onclick="bibAsk()"><span>💬</span>${L('Preguntar','Ask')}</button>`}<button onclick="bibShare()"><span>🖼️</span>${L('Imagen','Image')}</button><button onclick="bibCopy()"><span>📋</span>${L('Copiar','Copy')}</button>${socialOn()?`<button onclick="bibPost()"><span>📰</span>${L('Publicar','Post')}</button>`:''}</div>`;
  // que la barra no tape el versículo recién tocado
  if(bibSel.has(v)){
    const r=el.getBoundingClientRect(), tope=innerHeight-parseFloat(getComputedStyle(s).bottom)-s.offsetHeight-8;
    if(r.bottom>tope) window.scrollBy({top:Math.min(r.bottom-tope,r.top-130),behavior:'smooth'});
  }
}
function bibPost(){ const {b,c}=state.bib, v=Math.min(...bibSel); bibClearSel(); postVerse(b,c,v); }
const bibSelText = () => [...bibSel].sort((x,y)=>x-y).map(v=>bibText[v-1]).join(' ');
function bibCopy(){ const {b,c}=state.bib; navigator.clipboard?.writeText(`“${bibSelText()}” — ${bibRef(b,c,[...bibSel])}`).then(()=>toast(L('Copiado 📋','Copied 📋'))); bibClearSel(); }
function bibShare(){
  const {b,c}=state.bib, text=bibSelText();
  if(text.length>600) return toast(L('Elige menos versículos para la imagen.','Pick fewer verses for the image.'));
  fxPassage={text,ref:bibRef(b,c,[...bibSel])}; bibClearSel(); shareCard('passage');
}
// guarda color y/o nota de un versículo; si queda vacío, lo borra
async function bibSave(v,patch,b=state.bib.b,c=state.bib.c){
  const old=(b===state.bib.b&&c===state.bib.c&&bibMarks[v])||{}, m={color:old.color||null,note:old.note||null,...patch};
  const q = (!m.color&&!m.note)
    ? db.from('bible_marks').delete().eq('user_id',state.user.id).eq('book',b).eq('chapter',c).eq('verse',v)
    : db.from('bible_marks').upsert({user_id:state.user.id,book:b,chapter:c,verse:v,color:m.color,note:m.note,updated_at:new Date().toISOString()},{onConflict:'user_id,book,chapter,verse'});
  const { error } = await q;
  if(error){ console.warn('bible_marks',error.message); toast(L('No se pudo guardar. Intenta de nuevo.','Could not save. Please try again.')); return false; }
  bibMarks[v]={verse:v,...m}; bibPaint(v); return true;
}
async function bibColor(color){
  const vs=[...bibSel]; bibClearSel();
  for(const v of vs) if(!await bibSave(v,{color})) break;
}
function bibNote(v){
  const {b,c}=state.bib, m=bibMarks[v]||{};
  bibClearSel();
  openModal('bnmodal',`<span class="tag sun">${bibRef(b,c,[v])}</span><div class="step-verse verse" style="font-size:17px;padding:14px;margin:10px 0">“${esc(bibText[v-1])}”</div>
  <textarea class="textarea" id="bn-text" rows="5" maxlength="4000" placeholder="${L('¿Qué te hace pensar este versículo?','What does this verse make you think?')}">${esc(m.note||'')}</textarea>
  <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap"><button class="btn btn-green" style="flex:1" onclick="bibNoteSave(${v})">${L('Guardar','Save')}</button>${isKid()?'':`<button class="btn btn-white" onclick="closeModal('bnmodal');bibSel=new Set([${v}]);bibAsk()">💬</button>`}${m.note?`<button class="btn btn-white" style="color:var(--red)" onclick="bibNoteSave(${v},true)">🗑</button>`:''}</div>`,{wide:true});
}
async function bibNoteSave(v,del){
  const note=del?null:($('bn-text').value.trim()||null);
  if(del&&!confirm(L('¿Borrar esta nota?','Delete this note?'))) return;
  if(await bibSave(v,{note})){ closeModal('bnmodal'); toast(del?L('Nota borrada','Note deleted'):L('Nota guardada ●','Note saved ●')); }
}
function bibAsk(){
  if(isKid()) return;
  const {b,c}=state.bib, ref=bibRef(b,c,[...bibSel]); bibClearSel();
  const qs=[L(`Explícame ${ref} en palabras sencillas`,`Explain ${ref} in simple words`),L(`¿Cuál es el contexto histórico de ${ref}?`,`What is the historical context of ${ref}?`),L(`¿Cómo puedo aplicar ${ref} a mi vida hoy?`,`How can I apply ${ref} to my life today?`),L(`¿Qué otros versículos hablan de lo mismo que ${ref}?`,`Which other verses speak about the same as ${ref}?`)];
  openModal('askmodal',`<h3 style="font-size:21px;font-weight:900;margin-bottom:12px">💬 ${L('Preguntar sobre','Ask about')} ${ref}</h3>${qs.map((q,i)=>`<button class="opt" data-i="${i}">${q}</button>`).join('')}<button class="opt" data-i="x">✏️ ${L('Escribir mi propia pregunta','Write my own question')}</button>`,{wide:true});
  $('askmodal').querySelectorAll('.opt').forEach(el=>el.onclick=()=>{ const i=el.dataset.i; closeModal('askmodal'); state.skipCanned=true; askAbout(i==='x'?L(`Sobre ${ref}: `,`About ${ref}: `):qs[+i]); });
}
async function bibDone(){
  const {b,c}=state.bib, k='mf-read-ch-'+localDate(), done=JSON.parse(localStorage.getItem(k)||'[]'), id=b+':'+c;
  $('bib-done').disabled=true;
  if(done.includes(id)) return toast(L('Ya contaste este capítulo hoy ✅','You already counted this chapter today ✅'));
  if(done.length>=5) return toast(L('¡Gran lectura! Hoy ya sumaste el máximo.','Great reading! You reached today\'s maximum.'));
  done.push(id); localStorage.setItem(k,JSON.stringify(done));
  await award(5); fxConfetti(70); toast('📖 ⭐ +5 XP');
}

// ── Mis subrayados y notas ──
async function bibMarksList(){
  const gen=++bibGen;
  const { data, error } = await db.from('bible_marks').select('book,chapter,verse,color,note,updated_at').order('updated_at',{ascending:false}).limit(200);
  if(gen!==bibGen||!$('bib-marks')) return;
  if(error) return void($('bib-marks').innerHTML=`<div class="empty">${L('No pude cargar tus marcas.','Could not load your marks.')}</div>`);
  if(!data.length) return void($('bib-marks').innerHTML=`<div class="card center"><div style="font-size:52px">🖍️</div><h3 style="font-weight:900;margin:6px 0">${L('Todavía no hay nada aquí','Nothing here yet')}</h3><p class="muted" style="font-weight:600;margin-bottom:14px">${L('Toca un versículo mientras lees para subrayarlo o anotarlo.','Tap a verse while reading to highlight it or add a note.')}</p><button class="btn btn-primary" onclick="bibView('books')">${L('Ir a leer','Go read')}</button></div>`);
  const books=await Promise.all([...new Set(data.map(r=>r.book))].map(async b=>[b,await bibBook(b).catch(()=>[])])), byId=Object.fromEntries(books);
  if(gen!==bibGen||!$('bib-marks')) return;
  $('bib-marks').innerHTML=data.map(r=>`<div class="card click bmark ${r.color?'hl-'+r.color:''}" onclick="bibOpen(${r.book},${r.chapter},${r.verse})"><b>${bibRef(r.book,r.chapter,[r.verse])}</b><p class="verse">“${esc(byId[r.book]?.[r.chapter-1]?.[r.verse-1]||'')}”</p>${r.note?`<div class="bnote">📝 ${esc(r.note)}</div>`:''}</div>`).join('');
}

// ── Búsqueda ──
const bibPlain = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function bibParseRef(q){
  const m=bibPlain(q.trim()).match(/^([1-3]?\s*[a-z ]+?)\.?\s*(\d+)?(?:\s*[:.]\s*(\d+))?$/); if(!m) return null;
  const want=m[1].replace(/\s+/g,''), names=[...BIB_ES,...BIB_EN].map(n=>bibPlain(n).replace(/\s+/g,''));
  let i=names.indexOf(want); if(i<0&&want.length>=3&&m[2]) i=names.findIndex(n=>n.startsWith(want));
  if(i<0) return null;
  const b=(i%66)+1, c=Math.min(+m[2]||1,BIB_CH[b-1]);
  return {b,c,v:+m[3]||0};
}
async function bibSearch(q){
  q=q.trim(); const out=$('bib-results'); if(!out) return;
  const r=bibParseRef(q); if(r) return bibOpen(r.b,r.c,r.v);
  if(q.length<3){ out.innerHTML=`<div class="note">${L('Escribe al menos 3 letras.','Type at least 3 letters.')}</div>`; return; }
  out.innerHTML=`<div class="empty">${L('Buscando en toda la Biblia…','Searching the whole Bible…')}</div>`;
  // primero la frase exacta; después, versículos que tengan todas las palabras
  const gen=++bibGen, want=bibPlain(q), words=want.split(/\s+/), exact=[], loose=[]; let total=0;
  try{
    for(let s=1;s<=66;s+=11){
      const books=await Promise.all(Array.from({length:11},(_,i)=>bibBook(s+i)));
      if(gen!==bibGen) return;
      books.forEach((bk,i)=>bk.forEach((ch,c)=>ch.forEach((t,v)=>{ const p=bibPlain(t); if(!words.every(w=>p.includes(w))) return; total++; const list=p.includes(want)?exact:loose; if(list.length<60) list.push({b:s+i,c:c+1,v:v+1,t}); })));
    }
  }catch{ out.innerHTML=`<div class="note">${L('No pude buscar. Revisa tu conexión.','Could not search. Check your connection.')}</div>`; return; }
  const hits=[...exact,...loose].slice(0,60);
  out.innerHTML=`<p class="muted" style="font-weight:800;margin-bottom:10px">${total} ${L('versículos con','verses with')} «${esc(q)}»${total>60?' · '+L('mostrando 60','showing 60'):''}</p>${hits.map(h=>`<div class="card click bmark" onclick="bibOpen(${h.b},${h.c},${h.v})"><b>${bibRef(h.b,h.c,[h.v])}</b><p class="verse">${esc(h.t)}</p></div>`).join('')}`;
}
// al cambiar de pestaña se quita la barra de selección
const _bibTab=tab; tab=function(t){
  bibClearSel();
  if(t==='bible'&&state.tab==='bible') state.bib={...state.bib,view:'books'};
  if(t==='school'&&state.tab==='school') state.art=null;
  if(t!=='chat') state.skipCanned=false;
  _bibTab(t);
};
