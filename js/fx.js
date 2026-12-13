// ═══════════════════════════════════════════════════════
// MyFather — lo vistoso: mascota "Lucerito", confeti, nieve navideña,
// portada animada y tarjetas para compartir.
// (usa globals de app.js en tiempo de ejecución: state, L, $, inAdventSeason…)
// ═══════════════════════════════════════════════════════
const fxStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Mascota: Lucerito, una estrellita ──
const FX_STAR = 'M60 14L74.7 43.8 107.6 48.5 83.8 71.7 89.4 104.5 60 89 30.6 104.5 36.2 71.7 12.4 48.5 45.3 43.8Z';
function lucerito(size=110, mood='happy'){
  const mouth = mood==='wow'
    ? '<path d="M50 69h20q-1 14-10 14t-10-14z" fill="#2A2540"/><path d="M55 79q5-5 10 0q-5 5-10 0z" fill="#F0525A"/>'
    : '<path d="M51 70q9 10 18 0" fill="none" stroke="#2A2540" stroke-width="3.5" stroke-linecap="round"/>';
  return `<svg class="lucerito" width="${size}" height="${size}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<path d="${FX_STAR}" transform="translate(0 4)" fill="#D98F00" stroke="#D98F00" stroke-width="12" stroke-linejoin="round"/>
<path d="${FX_STAR}" fill="#FFC93C" stroke="#FFC93C" stroke-width="12" stroke-linejoin="round"/>
<path d="M57 24l-7 17" stroke="#FFF1CC" stroke-width="5" stroke-linecap="round"/>
<g class="eyes"><ellipse cx="49" cy="60" rx="4.5" ry="6" fill="#2A2540"/><ellipse cx="71" cy="60" rx="4.5" ry="6" fill="#2A2540"/><circle cx="50.6" cy="57.6" r="1.7" fill="#fff"/><circle cx="72.6" cy="57.6" r="1.7" fill="#fff"/></g>
<ellipse cx="40" cy="70" rx="5.5" ry="3.5" fill="#FF8A8A" opacity=".75"/><ellipse cx="80" cy="70" rx="5.5" ry="3.5" fill="#FF8A8A" opacity=".75"/>${mouth}</svg>`;
}

// Saludo de Lucerito en el inicio
function fxBuddy(){
  const s=liveStreak(), msg = doneToday() ? L('¡Lo lograste hoy! 🎉','You did it today! 🎉')
    : s>0 ? L(`¡Cuida tu racha de ${s} ${s===1?'día':'días'}! 🔥`,`Keep your ${s}-day streak! 🔥`)
    : L('¿Aprendemos algo nuevo? ✨','Shall we learn something new? ✨');
  return `<div class="buddy"><div class="say">${msg}</div>${lucerito(84, doneToday()?'wow':'happy')}</div>`;
}

// ── Confeti ──
function fxConfetti(n=150){
  if(fxStill()) return;
  const c=document.createElement('canvas'), x=c.getContext('2d'), W=c.width=innerWidth, H=c.height=innerHeight;
  c.className='fx-layer'; c.style.zIndex=600; document.body.appendChild(c);
  const col=['#2F6BFF','#FFB400','#2DBF7A','#F0525A','#8B5CF6','#FF7A29'];
  const p=Array.from({length:n},()=>({x:W/2+(Math.random()-.5)*W*.35,y:H*.38,vx:(Math.random()-.5)*15,vy:-Math.random()*15-3,w:6+Math.random()*7,a:Math.random()*6,va:(Math.random()-.5)*.35,c:col[Math.random()*col.length|0]}));
  const t0=performance.now();
  (function step(t){
    x.clearRect(0,0,W,H);
    p.forEach(q=>{ q.vy+=.38; q.vx*=.985; q.x+=q.vx; q.y+=q.vy; q.a+=q.va; x.save(); x.translate(q.x,q.y); x.rotate(q.a); x.fillStyle=q.c; x.fillRect(-q.w/2,-q.w/4,q.w,q.w/2); x.restore(); });
    if(t-t0<2400) requestAnimationFrame(step); else c.remove();
  })(t0);
}

// ── Nieve suave de temporada (solo portada e inicio) ──
function fxSnow(){
  if(fxStill() || !inAdventSeason() || $('fx-snow')) return;
  const c=document.createElement('canvas'); c.id='fx-snow'; c.className='fx-layer'; c.style.zIndex=40; document.body.appendChild(c);
  const x=c.getContext('2d'); let W,H; const size=()=>{ W=c.width=innerWidth; H=c.height=innerHeight; }; size(); addEventListener('resize',size);
  const f=Array.from({length:innerWidth<700?26:48},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:1.4+Math.random()*2.6,v:.25+Math.random()*.6,p:Math.random()*6,g:Math.random()<.3}));
  (function step(t){
    x.clearRect(0,0,W,H);
    const on=document.querySelector('#page-landing.active') || (document.querySelector('#page-app.active') && state.tab==='home');
    if(on) f.forEach(q=>{ q.y+=q.v; q.x+=Math.sin(t/1400+q.p)*.35; if(q.y>H+5){ q.y=-5; q.x=Math.random()*W; } x.beginPath(); x.arc(q.x,q.y,q.r,0,7); x.fillStyle=q.g?'rgba(255,180,0,.6)':'rgba(120,160,255,.45)'; x.fill(); });
    requestAnimationFrame(step);
  })(0);
}

// ── Portada ──
function fxPhone(){
  return `<div class="phone" aria-hidden="true"><div class="screen">
  <div class="p-top"><span>🔥 7</span><span>✨ 120</span><span>❤️ 5</span></div>
  <div class="slide s1"><div class="p-unit">${L('Unidad 1 · Los comienzos','Unit 1 · Beginnings')}</div><div class="p-node done" style="--x:0">⭐</div><div class="p-node done" style="--x:-44px">⭐</div><div class="p-node cur" style="--x:0">🌊</div><div class="p-node lock" style="--x:44px">🔒</div></div>
  <div class="slide s2"><div class="p-q">${L('¿Quién construyó el arca?','Who built the ark?')}</div><div class="p-opt">${L('Moisés','Moses')}</div><div class="p-opt ok">${L('Noé','Noah')} ✓</div><div class="p-opt">David</div><div class="p-good">🎉 ${L('¡Correcto!','Correct!')}</div></div>
  <div class="slide s3"><div class="p-win">${lucerito(120,'wow')}<b>${L('¡Lección perfecta!','Perfect lesson!')}</b><div><span>⭐ +20 XP</span><span>✨ +10</span></div></div></div>
  </div></div>`;
}
function fxHero(){
  const xmas=inAdventSeason();
  return `<section class="hero-x ${xmas?'xm':''}"><div class="sky"></div>
  <div class="hx-text"><span class="hx-tag">${xmas?'🎄 '+L('Esta Navidad, en familia','This Christmas, as a family'):'⭐ '+L('Para toda la familia','For the whole family')}</span>
  <h1>${L('Aprende la Biblia','Learn the Bible')} <em>${L('como un juego','like a game')}</em></h1>
  <p>${L('Lecciones cortas, racha diaria, quiz y un tutor con IA que responde tus dudas. Hecho para adultos y para niños.','Short lessons, a daily streak, quizzes and an AI tutor that answers your questions. Made for adults and kids.')}</p>
  <div class="hero-cta"><button class="btn btn-sun btn-lg" onclick="show('signup')">${L('Empezar gratis','Start free')}</button><button class="btn btn-ghost btn-lg" onclick="show('login')">${L('Ya tengo cuenta','I have an account')}</button></div></div>
  <div class="hx-art">${fxPhone()}<div class="hx-buddy">${lucerito(118)}</div></div></section>`;
}
function fxSections(){
  const step=(n,t,d)=>`<div class="card step reveal"><span class="n">${n}</span><h3>${t}</h3><p>${d}</p></div>`;
  const li=a=>a.map(x=>`<li>${x}</li>`).join('');
  return `<h2 class="sec-title reveal">${L('Cinco minutos al día','Five minutes a day')}</h2><p class="sec-sub">${L('Así de fácil es empezar.','That is how easy it is to start.')}</p>
  <div class="steps3">${step(1,L('Haz una lección','Take a lesson'),L('Historias y enseñanzas cortas, con ejercicios para que se te queden.','Short stories and teachings, with exercises so they stick.'))}${step(2,L('Cuida tu racha 🔥','Keep your streak 🔥'),L('Vuelve cada día, gana XP y Luces, y personaliza tu perfil.','Come back daily, earn XP and Lights, and personalize your profile.'))}${step(3,L('Comparte la luz ✨','Share the light ✨'),L('Convierte el versículo del día en una imagen para tus historias.','Turn the verse of the day into an image for your stories.'))}</div>
  <div class="who"><div class="card w-adult reveal">${'<div class="w-ico">📖</div>'}<h3>${L('Para grandes','For grown-ups')}</h3><ul>${li([L('Rutas de Biblia, Iglesia y Fe y vida','Bible, Church and Faith & Life paths'),L('Tutor con IA para tus dudas','AI tutor for your questions'),L('Cuaderno para tus reflexiones','Notebook for your reflections')])}</ul></div>
  <div class="card w-kid reveal"><div class="w-ico">${lucerito(64)}</div><h3>${L('Para peques','For kids')}</h3><ul>${li([L('Historias bíblicas y valores','Bible stories and values'),L('Juegos y sin vidas que perder','Games and no hearts to lose'),L('Sus preguntas no se envían a la IA','Their questions are not sent to the AI')])}</ul></div></div>`;
}
function fxCta(){
  return `<div class="cta-band reveal">${lucerito(96,'wow')}<div><h3>${L('¿Empezamos hoy?','Shall we start today?')}</h3><p>${L('Es gratis y toma menos de un minuto.','It is free and takes less than a minute.')}</p></div><button class="btn btn-sun btn-lg" onclick="show('signup')">${L('Crear mi cuenta','Create my account')}</button></div>`;
}
function fxReveal(){
  if(fxStill() || !('IntersectionObserver' in window)) return;
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.remove('pre'); io.unobserve(e.target); } }),{threshold:.12});
  document.querySelectorAll('#page-landing .reveal').forEach(el=>{ el.classList.add('pre'); io.observe(el); });
}

// ── Tarjetas para compartir (1080×1920, formato historia) ──
let fxDone=null;   // última lección terminada
let fxPassage=null; // versículos elegidos en la Biblia
const fxImg=src=>new Promise(res=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>res(null); i.src=src; });
function fxWrap(x,text,max){ const out=[]; let line=''; String(text).split(/\s+/).forEach(w=>{ const t=line?line+' '+w:w; if(x.measureText(t).width>max && line){ out.push(line); line=w; } else line=t; }); if(line) out.push(line); return out; }
function fxBox(x,l,t,w,h,r,fill){ x.beginPath(); x.moveTo(l+r,t); x.arcTo(l+w,t,l+w,t+h,r); x.arcTo(l+w,t+h,l,t+h,r); x.arcTo(l,t+h,l,t,r); x.arcTo(l,t,l+w,t,r); x.closePath(); x.fillStyle=fill; x.fill(); }
async function fxCard(kind){
  const en=state.lang==='en', c=document.createElement('canvas'), x=c.getContext('2d'); c.width=1080; c.height=1920;
  await Promise.all(['italic 500 60px Lora','900 60px Nunito','700 40px Nunito'].map(f=>document.fonts.load(f).catch(()=>{})));
  const xmas=inAdventSeason(), g=x.createLinearGradient(0,0,500,1920);
  (xmas?['#101a4d','#33206f','#6d2c8c']:['#1f4fd1','#4b56e8','#8b5cf6']).forEach((col,i)=>g.addColorStop(i/2,col)); x.fillStyle=g; x.fillRect(0,0,1080,1920);
  for(let i=0;i<150;i++){ const a=(i*997)%1080, b=(i*613)%1920; x.globalAlpha=.2+(i%5)/8; x.fillStyle=i%7?'#fff':'#FFD76A'; x.beginPath(); x.arc(a,b,1.5+i%3,0,7); x.fill(); } x.globalAlpha=1;
  const star=await fxImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(lucerito(300,kind==='verse'?'happy':'wow')));
  if(star) x.drawImage(star,390,130,300,300);
  let tag, big, sub;
  if(kind==='passage'){ tag=L('DE MI BIBLIA','FROM MY BIBLE'); big='“'+fxPassage.text+'”'; sub=fxPassage.ref; }
  else if(kind==='verse'){ const v=state.verse; tag=L('VERSÍCULO DEL DÍA','VERSE OF THE DAY'); big='“'+String(en?v.verse_en:v.verse_es).replace(/^["“”\s]+|["“”\s]+$/g,'')+'”'; sub=en?v.ref_en:v.ref_es; }
  else if(kind==='streak'){ const n=liveStreak(); tag=L('MI RACHA','MY STREAK'); big='🔥 '+n; sub=L(n===1?'día aprendiendo la Biblia':'días aprendiendo la Biblia',n===1?'day learning the Bible':'days learning the Bible'); }
  else { tag=L('LECCIÓN COMPLETADA','LESSON COMPLETE'); big=fxDone?.title||''; sub=fxDone?.perfect?L('¡Sin ningún error! 🏆','Not a single mistake! 🏆'):L('¡Un paso más! 🎉','One more step! 🎉'); }
  let size=kind==='streak'?230:kind==='lesson'?80:66, lines, lh;
  const quote=kind==='verse'||kind==='passage';
  const font=()=>quote?`italic 500 ${size}px Lora, Georgia, serif`:`900 ${size}px Nunito, sans-serif`;
  do{ x.font=font(); lines=fxWrap(x,big,790); lh=size*1.34; if(lines.length*lh<=680) break; size-=4; }while(size>30);
  x.font='700 46px Nunito, sans-serif'; const subs=fxWrap(x,sub,790);
  const y0=170+lh/2, h=170+lines.length*lh+60+subs.length*62+40, top=Math.max(490,(1920-h)/2+60);
  fxBox(x,70,top,940,h,56,'#FFF9EF');
  x.textAlign='center'; x.font='900 34px Nunito, sans-serif'; const tw=x.measureText(tag).width+70; fxBox(x,540-tw/2,top+54,tw,74,37,'#FFF1CC'); x.fillStyle='#9a6a00'; x.textBaseline='middle'; x.fillText(tag,540,top+92);
  x.font=font(); x.fillStyle=kind==='streak'?'#FF7A29':'#2A2540'; lines.forEach((l,i)=>x.fillText(l,540,top+y0+i*lh));
  x.font='700 46px Nunito, sans-serif'; x.fillStyle='#2F6BFF'; subs.forEach((l,i)=>x.fillText(l,540,top+170+lines.length*lh+50+i*62));
  const logo=await fxImg('logo.svg?v=7'); if(logo) x.drawImage(logo,315,1644,104,104);
  x.textAlign='left'; x.fillStyle='#fff'; x.font='900 74px Nunito, sans-serif'; x.fillText('MyFather',442,1698);
  x.textAlign='center'; x.font='700 40px Nunito, sans-serif'; x.fillStyle='#FFD76A'; x.fillText(L('Aprende la Biblia como un juego · myfather.app','Learn the Bible like a game · myfather.app'),540,1822);
  return c;
}
async function shareCard(kind='verse'){
  if(kind==='verse' && !state.verse) return;
  toast(L('Creando tu imagen…','Creating your image…'));
  const c=await fxCard(kind), blob=await new Promise(r=>c.toBlob(r,'image/png')), file=new File([blob],'myfather.png',{type:'image/png'});
  const can=!!navigator.canShare?.({files:[file]}), url=c.toDataURL('image/png');
  openModal('cardmodal',`<img src="${url}" alt="" class="card-prev"><div style="display:flex;flex-direction:column;gap:10px;margin-top:14px">${can?`<button class="btn btn-primary btn-block" id="card-share">↗ ${L('Compartir imagen','Share image')}</button>`:''}<a class="btn ${can?'btn-white':'btn-primary'} btn-block" href="${url}" download="myfather.png">⬇ ${L('Descargar','Download')}</a><button class="btn btn-link" onclick="closeModal('cardmodal')">${L('Cerrar','Close')}</button></div>`);
  $('toast').className='toast';
  if(can) $('card-share').onclick=()=>navigator.share({files:[file],text:'myfather.app'}).catch(()=>{});
}
