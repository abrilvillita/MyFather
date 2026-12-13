// ═══════════════════════════════════════════════════════
// El Camino: 50 unidades × 6 niveles (5 versículos + 1 repaso) = 300 niveles.
// Solo guardamos las citas; el texto sale de data/bible y los ejercicios se arman solos.
// Para alargarlo, agrega unidades AL FINAL (el avance se guarda por posición).
// ═══════════════════════════════════════════════════════
const CAMINO=[
 ['El principio','The beginning','🌍','1.1.1 1.1.3 1.1.27 1.1.31 1.2.7'],
 ['Dios te ama','God loves you','❤️','43.3.16 45.5.8 62.4.8 62.4.19 24.31.3'],
 ['No tengas miedo','Do not be afraid','🛡️','23.41.10 6.1.9 19.56.3 55.1.7 43.14.27'],
 ['El buen pastor','The good shepherd','🐑','19.23.1 19.23.2 19.23.4 43.10.11 19.23.6'],
 ['Confiar','Trust','🤝','20.3.5 20.3.6 19.37.5 24.17.7 23.26.4'],
 ['Paz','Peace','🕊️','50.4.7 43.16.33 23.26.3 45.15.13 19.4.8'],
 ['La oración','Prayer','🙏','40.6.9 40.7.7 52.5.17 50.4.6 24.33.3'],
 ['Gracia','Grace','✨','49.2.8 49.2.9 47.12.9 58.4.16 56.3.5'],
 ['Perdón','Forgiveness','🤍','62.1.9 49.4.32 19.103.12 23.1.18 51.3.13'],
 ['Jesús es…','Jesus is…','👑','43.6.35 43.8.12 43.14.6 43.11.25 43.15.5'],
 ['Amar a otros','Loving others','🫶','43.13.34 40.22.39 62.3.18 45.12.10 60.4.8'],
 ['El amor verdadero','True love','💞','46.13.4 46.13.5 46.13.7 46.13.13 43.15.13'],
 ['Fortaleza','Strength','💪','50.4.13 23.40.31 19.46.1 49.6.10 16.8.10'],
 ['Esperanza','Hope','🌅','24.29.11 45.8.28 25.3.22 25.3.23 66.21.4'],
 ['Fe','Faith','🔥','58.11.1 58.11.6 45.10.17 47.5.7 41.9.23'],
 ['La Palabra','The Word','📜','19.119.105 55.3.16 58.4.12 40.4.4 19.119.11'],
 ['Sabiduría','Wisdom','🦉','59.1.5 20.9.10 20.1.7 20.16.9 19.90.12'],
 ['Las palabras','Our words','💬','20.15.1 49.4.29 59.1.19 20.18.21 19.19.14'],
 ['El corazón','The heart','💗','20.4.23 9.16.7 19.51.10 26.36.26 40.5.8'],
 ['Humildad','Humility','🌾','59.4.10 50.2.3 33.6.8 60.5.6 20.11.2'],
 ['Bienaventuranzas','The Beatitudes','⛰️','40.5.3 40.5.4 40.5.6 40.5.7 40.5.9'],
 ['Luz del mundo','Light of the world','🕯️','40.5.14 40.5.16 19.27.1 49.5.8 43.1.5'],
 ['Sin afán','Do not worry','🌸','40.6.33 40.6.34 60.5.7 19.55.22 40.6.26'],
 ['Descanso','Rest','😌','40.11.28 40.11.29 2.20.8 19.62.1 19.46.10'],
 ['Gratitud','Gratitude','🎶','52.5.18 19.100.4 19.118.24 51.3.15 19.107.1'],
 ['Alegría','Joy','😄','50.4.4 19.16.11 43.15.11 20.17.22 19.30.5'],
 ['Dar','Giving','🎁','47.9.7 44.20.35 42.6.38 20.19.17 39.3.10'],
 ['Servir','Serving','🧺','41.10.45 60.4.10 48.5.13 6.24.15 51.3.23'],
 ['El Espíritu','The Spirit','🌬️','48.5.22 48.5.23 44.1.8 45.8.26 46.6.19'],
 ['Nueva vida','New life','🦋','47.5.17 48.2.20 45.6.23 43.3.3 45.12.2'],
 ['Salvación','Salvation','⛵','45.10.9 44.4.12 44.16.31 45.3.23 42.19.10'],
 ['La cruz','The cross','✝️','23.53.5 23.53.6 60.2.24 42.23.34 43.19.30'],
 ['Resurrección','Resurrection','🌄','40.28.6 46.15.20 45.6.9 60.1.3 43.20.29'],
 ['Navidad','Christmas','🎄','23.7.14 23.9.6 33.5.2 42.2.11 42.2.14'],
 ['Los mandamientos','The commandments','📋','2.20.3 2.20.12 5.6.5 40.22.37 40.7.12'],
 ['Promesas','Promises','🌈','1.9.13 1.12.2 5.31.8 23.43.2 40.28.20'],
 ['En la dificultad','In hard times','⛈️','59.1.2 59.1.3 45.5.3 19.34.18 47.4.17'],
 ['Protección','Protection','🏰','19.91.1 19.91.11 19.121.2 19.121.8 20.18.10'],
 ['Alabanza','Praise','🎺','19.150.6 19.95.1 19.103.1 19.34.1 19.8.1'],
 ['Cielos y creación','Heavens and creation','⭐','19.19.1 19.139.14 19.8.3 45.1.20 51.1.16'],
 ['La iglesia','The church','⛪','40.18.20 58.10.24 58.10.25 46.12.27 19.133.1'],
 ['La amistad','Friendship','👫','20.17.17 20.27.17 21.4.9 43.15.15 20.13.20'],
 ['El trabajo','Work','🛠️','20.16.3 20.6.6 21.9.10 46.10.31 48.6.9'],
 ['Juventud','Youth','🌱','54.4.12 19.119.9 21.12.1 25.3.27 46.15.33'],
 ['Vencer la tentación','Resisting temptation','🚪','46.10.13 59.4.7 19.141.3 40.26.41 49.6.11'],
 ['Justicia y compasión','Justice and compassion','⚖️','30.5.24 23.1.17 38.7.9 59.1.27 40.25.40'],
 ['Buscar a Dios','Seeking God','🔎','24.29.13 19.42.1 14.7.14 59.4.8 44.17.27'],
 ['Ir y contar','Go and tell','📣','40.28.19 41.16.15 45.1.16 60.3.15 23.52.7'],
 ['La carrera de la fe','The race of faith','🏃','58.12.1 58.12.2 50.3.14 55.4.7 46.9.24'],
 ['Lo que viene','What is coming','🏙️','43.14.2 43.14.3 66.3.20 66.22.13 66.21.5'],
];
const PER=6, CAMINO_N=CAMINO.length*PER;
const camSlug=i=>`c-${Math.floor(i/PER)+1}-${i%PER+1}`;
const camDone=i=>!!state.progress[camSlug(i)]?.completed;
const camCount=()=>{ let n=0; for(let i=0;i<CAMINO_N;i++) if(camDone(i)) n++; return n; };
const camNext=()=>{ for(let i=0;i<CAMINO_N;i++) if(!camDone(i)) return i; return CAMINO_N-1; };
const camRefs=u=>CAMINO[u][3].split(' ').map(r=>r.split('.').map(Number));
const camUnitName=u=>CAMINO[u][state.lang==='en'?1:0];
// quita encabezados de salmo ("Salmo de David.", "NUN.") y corchetes para que no salgan en los ejercicios
function camClean(t,b,c,v,lang){
  if(b===19&&v===1){
    if(lang==='en') while(/^(A Psalm|A Song|A contemplation|For the Chief|By |According|To Jeduthun)[^.]*\.\s*/.test(t)) t=t.replace(/^[^.]*\.\s*/,'');
    else if(/^(Salmo|Al Músico|Cántico|Masquil)/.test(t)){ const m=t.match(/[¿¡]?[A-ZÁÉÍÓÚÑ]{2,}/); if(m) t=t.slice(m.index); }
  }
  if(b===19&&c===119&&lang!=='en') t=t.replace(/^[A-Z]+\.?\s+(?=[¿¡]?[A-ZÁÉÍÓÚÑ])/,'');
  // la primera palabra del capítulo viene en mayúsculas
  return t.replace(/[\[\]]/g,'').replace(/^([¿¡(]?)([A-ZÁÉÍÓÚÑ])([A-ZÁÉÍÓÚÑ]+)/,(_,p,a,z)=>p+a+z.toLowerCase());
}
async function camVerse([b,c,v]){ const lang=state.lang, book=await bibBook(b,lang); return { type:'verse', text:camClean(book[c-1][v-1],b,c,v,lang), ref:bibRef(b,c,[v]) }; }

async function openCamino(i){
  if(i>0&&!camDone(i)&&!camDone(i-1)) return toast(L('Primero termina el nivel anterior 🔒','Finish the previous level first 🔒'));
  if(!isKid()&&!isPremium()&&!camDone(i)){ if(state.hearts.n<=0) await loadHearts(); if(state.hearts.n<=0){ heartsModal(false); return; } }
  const u=Math.floor(i/PER), n=i%PER, lang=state.lang, slug=camSlug(i), used=new Set();
  let verses;
  try{ verses=await Promise.all(camRefs(u).map(camVerse)); }
  catch{ return toast(L('No pude cargar el texto. Revisa tu internet.','Could not load the text. Check your connection.')); }
  const steps=[];
  if(n<PER-1){
    steps.push(verses[n],...variants(verses[n],lang,slug,used,3));
    if(n>0) steps.push(...variants(verses[n-1],lang,slug,used,1));   // repasa el anterior
  }else verses.forEach(v=>steps.push(...variants(v,lang,slug,used,1)));
  steps.push(makeMatch(lang));
  const name=m=>n===PER-1?`${m?'Review':'Repaso'}: ${CAMINO[u][m]}`:`${CAMINO[u][m]} · ${n+1}`;
  startRun(steps,{ l:{ slug, title_es:name(0), title_en:name(1), emoji:CAMINO[u][2] } });
}
// versículos ya aprendidos, para el repaso de Práctica
async function camPractice(max=3){
  const learned=[];
  for(let i=0;i<CAMINO_N;i++) if(i%PER<PER-1&&camDone(i)) learned.push(camRefs(Math.floor(i/PER))[i%PER]);
  const used=new Set(), out=[];
  for(const r of shuffle(learned).slice(0,max)){ const v=await camVerse(r).catch(()=>null); if(v) out.push(...variants(v,state.lang,'practica',used,2)); }
  return out;
}

// ── Pantalla ──
state.camOpen=null;
function camUnitHTML(u,cur){
  const offs=['off2','off1','off2','off3','off2','off1'];
  return `<div class="unit">${CAMINO[u][2]} ${L('Unidad','Unit')} ${u+1}<small>${esc(camUnitName(u))}</small></div>`+Array.from({length:PER},(_,n)=>{
    const i=u*PER+n, done=camDone(i), open=done||i===0||camDone(i-1), ref=n<PER-1?bibRef(...((r)=>[r[0],r[1],[r[2]]])(camRefs(u)[n])):L('Repaso y cofre','Review and chest');
    return `<div class="node-row ${offs[n]}"><button class="node ${done?'done':!open?'lock':i===cur?'cur':''}" onclick="openCamino(${i})">${!open?'🔒':done?'⭐':n===PER-1?'🏆':CAMINO[u][2]}</button><div class="node-label">${esc(ref)}</div></div>`;
  }).join('');
}
function vCamino(){
  const cur=camNext(), cu=Math.floor(cur/PER), done=camCount(), show=state.camOpen??cu;
  const row=u=>{ const n=Array.from({length:PER},(_,k)=>camDone(u*PER+k)).filter(Boolean).length, open=u<=cu||n>0;
    return `<button class="cam-row ${u===show?'on':''}" ${open?`onclick="camShow(${u})"`:'disabled'}><span>${open?CAMINO[u][2]:'🔒'}</span><b>${u+1}. ${esc(camUnitName(u))}</b><small>${n}/${PER}</small></button>`; };
  return `<div class="card cam-sum"><b>${L('Nivel','Level')} ${Math.min(done+1,CAMINO_N)} ${L('de','of')} ${CAMINO_N}</b><div class="bar"><i style="width:${Math.round(done/CAMINO_N*100)}%"></i></div></div>
  <div class="path">${camUnitHTML(show,cur)}</div>
  <div class="shop-sec">${L('Todas las unidades','All units')}</div><div class="card cam-list">${CAMINO.map((x,u)=>row(u)).join('')}</div>`;
}
function camShow(u){ state.camOpen=u; renderApp(); window.scrollTo(0,0); }
