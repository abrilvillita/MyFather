// ═══════════════════════════════════════════════════════
// Avatar dibujado por capas (SVG) y su editor. Lo gratis está en el editor;
// la ropa especial y los disfraces se compran con Luces y el servidor lo valida.
// ═══════════════════════════════════════════════════════
const AV_SKIN=['#FFE0C2','#F5CBA0','#E0A878','#C68653','#9A5F38','#6B3F26'];
const AV_HAIR=['#1F1B1B','#4A2E1F','#8A5A33','#D9A441','#B5472B','#9B9BA5','#5B6FD6'];
const AV_EYE=['#3B2414','#1F1F24','#2F6BFF','#1E9B60','#B7791F'];
const AV_CLOTH=['#2F6BFF','#F0525A','#2DBF7A','#FFB400','#8B5CF6','#2A2540','#FFFFFF','#FF7A29'];
const AV_BG=['#FFE9A6','#CFE3FF','#C8F2D8','#FFD6E7','#EEE7FF','#FFE0C7','#3D3766'];
const AV_DEF={v:1,body:'a',skin:1,hair:'short',hairColor:1,eyes:'round',eyeColor:0,mouth:'smile',glasses:'none',glassesColor:5,beard:'none',beardColor:1,hat:'none',hatColor:0,top:'tee',topColor:0,bg:1,costume:'none'};

function avatarSVG(cfg){
  const c={...AV_DEF,...cfg}, skin=AV_SKIN[c.skin]||AV_SKIN[1], hc=AV_HAIR[c.hairColor]||AV_HAIR[1], bc=AV_HAIR[c.beardColor]||hc, ink='#2A2540';
  // el disfraz reemplaza ropa y sombrero
  const COS={ c_shepherd:{top:'w_top_robe',col:'#A9754B',hat:'w_hat_shepherd'}, c_noah:{top:'w_top_robe',col:'#4F7C8A',hat:'none',beard:'full',bc:'#C9C9D1'}, c_david:{top:'w_top_robe',col:'#B8433F',hat:'w_hat_crown'}, c_angel:{top:'w_top_choir',col:'#FFFFFF',hat:'w_hat_halo'}, c_king:{top:'w_top_choir',col:'#6D3FB4',hat:'w_hat_crown'} }[c.costume];
  const top=COS?COS.top:c.top, tc=COS?COS.col:(AV_CLOTH[c.topColor]||AV_CLOTH[0]), hat=COS?COS.hat:c.hat, hatc=AV_CLOTH[c.hatColor]||AV_CLOTH[0];
  const beard=COS?.beard||c.beard, beardC=COS?.bc||bc;
  let s=`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="120" height="120" fill="${AV_BG[c.bg]||AV_BG[1]}"/>`;
  // detrás de la cabeza
  if(c.costume==='c_angel') s+=`<g fill="#fff" stroke="#D9D3F0" stroke-width="2"><path d="M34 92C4 88 0 58 12 48c2 12 10 14 16 16-8 4-6 14 8 14z"/><path d="M86 92c30-4 34-34 22-44-2 12-10 14-16 16 8 4 6 14-8 14z"/></g>`;
  if(hat==='w_hat_veil') s+=`<path d="M30 46C28 8 92 8 90 46l10 66H20z" fill="#fff" stroke="#E6DFF5" stroke-width="2"/>`;
  if(hat==='w_hat_shepherd') s+=`<path d="M30 46C28 10 92 10 90 46l8 54H22z" fill="#E9DCC3"/>`;
  if(c.hair==='long') s+=`<path d="M32 52C28 18 92 18 88 52l6 48c-14 8-54 8-68 0z" fill="${hc}"/>`;
  if(c.hair==='curly') s+=`<g fill="${hc}">${[[33,52],[31,66],[36,78],[87,52],[89,66],[84,78]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</g>`;
  if(c.hair==='ponytail') s+=`<path d="M80 36c26 6 26 46 8 60 4-22-2-30-10-36z" fill="${hc}"/>`;
  if(c.hair==='braids') s+=`<g fill="${hc}">${[64,75,86,96].map((y,i)=>`<circle cx="${33-i}" cy="${y}" r="${7-i*.6}"/><circle cx="${87+i}" cy="${y}" r="${7-i*.6}"/>`).join('')}</g>`;
  if(c.hair==='bun') s+=`<circle cx="60" cy="20" r="12" fill="${hc}"/>`;
  // cuello y ropa
  s+=`<rect x="51" y="72" width="18" height="22" rx="8" fill="${skin}"/>`;
  const body=c.body==='b'?'M12 122C14 94 34 85 60 85s46 9 48 37z':'M22 122C24 97 40 87 60 87s36 10 38 35z';
  s+=`<path d="${body}" fill="${tc}" stroke="rgba(0,0,0,.12)" stroke-width="1.5"/>`;
  if(top==='tee') s+=`<path d="M49 87q11 10 22 0" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="3"/>`;
  if(top==='hoodie') s+=`<path d="M44 88q16 18 32 0" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="6" stroke-linecap="round"/><path d="M55 100v10M65 100v10" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`;
  if(top==='collar') s+=`<path d="M48 86l12 12-12 5zM72 86L60 98l12 5z" fill="#fff" stroke="#ddd"/><circle cx="60" cy="108" r="2" fill="#fff"/>`;
  if(top==='w_top_robe') s+=`<path d="M46 88l30 34h-13L40 93z" fill="#F3D9A4"/><path d="M49 87q11 12 22 0" fill="none" stroke="#F3D9A4" stroke-width="4"/>`;
  if(top==='w_top_choir') s+=`<path d="M46 87c2 14 8 26 8 35h-12c0-14-4-26-4-32zM74 87c-2 14-8 26-8 35h12c0-14 4-26 4-32z" fill="${c.costume==='c_angel'?'#FFD76A':'#FFF1CC'}"/>`;
  if(top==='w_top_fish') s+=`<path d="M47 108q13-12 26 4M47 108q13 12 26-4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
  // cabeza
  s+=`<circle cx="35" cy="56" r="5.5" fill="${skin}"/><circle cx="85" cy="56" r="5.5" fill="${skin}"/><ellipse cx="60" cy="53" rx="25" ry="28" fill="${skin}"/>`;
  // barba (debajo de la boca)
  if(beard==='full'||beard==='stubble') s+=`<path d="M36 58c0 26 12 30 24 30s24-4 24-30c-4 10-12 7-24 7s-20 3-24-7z" fill="${beardC}" opacity="${beard==='stubble'?.28:1}"/>${beard==='full'?`<ellipse cx="60" cy="71" rx="11" ry="6.5" fill="${skin}"/>`:''}`;
  // ojos
  const eye=(x,kind)=>{
    if(kind==='happy') return `<path d="M${x-5} 55q5-7 10 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
    const r=kind==='big'?7:5.5, col=AV_EYE[c.eyeColor]||AV_EYE[0];
    return `<ellipse cx="${x}" cy="53" rx="${r}" ry="${r+.5}" fill="#fff"/><circle cx="${x}" cy="54" r="${r*.64}" fill="${col}"/><circle cx="${x}" cy="54" r="${r*.3}" fill="#111"/><circle cx="${x+1.6}" cy="52" r="1.3" fill="#fff"/>${kind==='sleepy'?`<path d="M${x-6} 47h12v6h-12z" fill="${skin}"/><path d="M${x-6} 53h12" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`:''}`;
  };
  s+=eye(49,c.eyes==='wink'?'round':c.eyes)+eye(71,c.eyes==='wink'?'happy':c.eyes);
  if(c.body==='b'||c.body==='a') s+=`<path d="M43 45q6-4 12-1M65 44q6-3 12 1" fill="none" stroke="${c.hair==='none'?'#6b5a4a':hc}" stroke-width="2.6" stroke-linecap="round"/>`;
  if(c.lashes) s+=`<path d="M43 51l-4-3M77 51l4-3" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`;
  s+=`<circle cx="43" cy="64" r="4" fill="#FF8FA3" opacity=".45"/><circle cx="77" cy="64" r="4" fill="#FF8FA3" opacity=".45"/><path d="M60 58q-3 5 1 6" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2" stroke-linecap="round"/>`;
  // boca
  if(c.mouth==='grin') s+=`<path d="M50 68q10 14 20 0z" fill="#7A2E3A"/><path d="M52 69h16v2.5H52z" fill="#fff"/>`;
  else if(c.mouth==='wow') s+=`<ellipse cx="60" cy="72" rx="4" ry="5" fill="#7A2E3A"/>`;
  else if(c.mouth==='calm') s+=`<path d="M53 71h14" stroke="#7A2E3A" stroke-width="3" stroke-linecap="round"/>`;
  else s+=`<path d="M51 69q9 8 18 0" fill="none" stroke="#7A2E3A" stroke-width="3" stroke-linecap="round"/>`;
  if(beard==='mustache'||beard==='full') s+=`<path d="M48 67q6-6 12-2 6-4 12 2-6 3-12 0-6 3-12 0z" fill="${beardC}"/>`;
  // pelo de enfrente
  const covered=['w_hat_veil','w_hat_shepherd'].includes(hat);
  if(c.hair==='buzz') s+=`<path d="M36 46c2-18 14-21 24-21s23 5 24 21c-10-12-38-12-48 0z" fill="${hc}" opacity=".75"/>`;
  else if(c.hair==='long'||c.hair==='braids') s+=`<path d="M35 55c-2-24 12-31 25-31s27 7 25 31c-6-14-18-18-27-21-5 9-14 13-23 21z" fill="${hc}"/>`;
  else if(c.hair==='curly') s+=`<g fill="${hc}">${[[38,40],[46,30],[58,26],[70,28],[80,35],[85,44],[35,48]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9.5"/>`).join('')}</g>`;
  else if(c.hair!=='none') s+=`<path d="M35 51c-3-23 11-29 25-29 17 0 29 8 25 30-5-12-13-16-25-14-10 2-19 3-25 13z" fill="${hc}"/>`;
  // lentes
  if(c.glasses!=='none'){ const g=AV_CLOTH[c.glassesColor]||ink, lens=x=>c.glasses==='round'?`<circle cx="${x}" cy="54" r="9"/>`:`<rect x="${x-10}" y="46" width="20" height="15" rx="3"/>`; s+=`<g fill="rgba(255,255,255,.22)" stroke="${g}" stroke-width="2.6">${lens(49)}${lens(71)}<path d="M58 52h4" fill="none"/></g>`; }
  // gorro o accesorio de cabeza
  if(hat==='cap') s+=`<path d="M34 39c2-27 50-27 52 0z" fill="${hatc}"/><path d="M58 36h36q1 7-8 7H58z" fill="${hatc}" stroke="rgba(0,0,0,.15)"/>`;
  if(hat==='beanie') s+=`<path d="M34 40c0-32 52-32 52 0z" fill="${hatc}"/><rect x="33" y="35" width="54" height="9" rx="4" fill="rgba(0,0,0,.18)"/>`;
  if(hat==='w_hat_santa') s+=`<path d="M34 38C38 8 76 4 96 36c-14-6-20-4-12 2z" fill="#D7263D"/><rect x="32" y="33" width="56" height="10" rx="5" fill="#fff"/><circle cx="96" cy="37" r="7" fill="#fff"/>`;
  if(hat==='w_hat_flower') s+=[[36,38],[44,29],[55,24],[66,24],[77,29],[84,38]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="7" fill="${['#FF8FB1','#FFD76A','#B9A3FF'][i%3]}"/><circle cx="${x}" cy="${y}" r="2.5" fill="#fff"/>`).join('');
  if(hat==='w_hat_veil') s+=`<path d="M34 42c6-26 46-26 52 0-14-12-38-12-52 0z" fill="#fff"/><path d="M35 39c10-13 40-13 50 0" fill="none" stroke="#FFD76A" stroke-width="3"/>`;
  if(hat==='w_hat_shepherd') s+=`<path d="M33 44c0-34 54-34 54 0-16-14-38-14-54 0z" fill="#E9DCC3"/><path d="M34 38c14-10 38-10 52 0" fill="none" stroke="#8A5A33" stroke-width="5"/>`;
  if(hat==='w_hat_halo') s+=`<ellipse cx="60" cy="13" rx="23" ry="6.5" fill="none" stroke="#FFC400" stroke-width="5"/>`;
  if(hat==='w_hat_crown') s+=`<path d="M40 30l-3-20 13 11 10-15 10 15 13-11-3 20z" fill="#FFC400" stroke="#D98F00" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="23" r="3" fill="#F0525A"/><circle cx="48" cy="25" r="2" fill="#2F6BFF"/><circle cx="72" cy="25" r="2" fill="#2F6BFF"/>`;
  if(!covered&&false) s+='';
  // lo que carga el disfraz
  if(c.costume==='c_shepherd') s+=`<path d="M100 118V56c0-14 16-12 14 0" fill="none" stroke="#8A5A33" stroke-width="5" stroke-linecap="round"/>`;
  if(c.costume==='c_noah') s+=`<path d="M90 92q8-12 20-8-4 3-4 6 6 0 8 4-10 8-24-2z" fill="#fff" stroke="#C9C9D1"/><path d="M110 86l8-4" stroke="#2DBF7A" stroke-width="3" stroke-linecap="round"/>`;
  if(c.costume==='c_david') s+=`<g fill="none" stroke="#D98F00" stroke-width="4" stroke-linecap="round"><path d="M90 116V82q18-4 24 8l-24 26"/><path d="M97 85v24M104 87v15" stroke-width="1.6"/></g>`;
  if(c.costume==='c_king') s+=`<g><rect x="90" y="96" width="22" height="18" rx="2" fill="#FFC400"/><path d="M101 96v18M90 104h22" stroke="#D7263D" stroke-width="3"/></g>`;
  return s+'</svg>';
}
// avatar de cualquier persona: el dibujado si ya lo creó; si no, su emoji
function avatarHTML(p,size=46,click=''){
  const fr=esc(p?.frame||'none'), on=click?` onclick="${click}" style="--s:${size}px;cursor:pointer"`:` style="--s:${size}px"`;
  return p?.avatar?.v?`<span class="avatar av fr-${fr}"${on}>${avatarSVG(p.avatar)}</span>`:`<span class="avatar fr-${fr}"${on}>${esc(p?.emoji||'🕊️')}</span>`;
}
const myAvatar=(size,click)=>avatarHTML({avatar:state.player?.avatar,emoji:state.user.avatar,frame:state.user.frame},size,click);

// ── Editor ──
let AVE=null;
const AV_TABS=()=>[['face','🙂',L('Cara','Face')],['hair','💇',L('Pelo','Hair')],['eyes','👀',L('Ojos','Eyes')],['mouth','👄',L('Boca','Mouth')],['glasses','👓',L('Lentes','Glasses')],['beard','🧔',L('Barba','Beard')],['hat','🧢',L('Cabeza','Head')],['top','👕',L('Ropa','Clothes')],['bg','🎨',L('Fondo','Background')],['costume','✨',L('Disfraces','Costumes')]];
function openAvatarEditor(){ AVE={cfg:{...AV_DEF,...(state.player?.avatar||{})},tab:'face'}; state.tab='avatar'; renderApp(); window.scrollTo(0,0); }
const avItem=id=>state.store.find(s=>s.id===id);
const avOwned=id=>{ const it=avItem(id); return !it||it.price===0||(state.user.owned||[]).includes(id); };
function avOpt(key,value,label){
  const on=AVE.cfg[key]===value, it=avItem(value), locked=!avOwned(value);
  return `<button class="av-opt ${on?'on':''}" onclick="avPick('${key}','${value}')">${avatarSVG({...AVE.cfg,costume:key==='costume'?value:'none',[key]:value})}<small>${locked?(it.premium_only&&!isPremium()?'👑 Premium':'✨ '+it.price):esc(label||(it?nameOf(it):''))}</small></button>`;
}
const avSwatches=(key,colors)=>`<div class="av-colors">${colors.map((col,i)=>`<button class="swatch ${AVE.cfg[key]===i?'on':''}" style="background:${col}" onclick="avColor('${key}',${i})" aria-label="${key} ${i+1}"></button>`).join('')}</div>`;
function avGrid(){
  const t=AVE.tab, opts=(key,list)=>`<div class="av-grid">${list.map(([v,n])=>avOpt(key,v,n)).join('')}</div>`, c=AVE.cfg;
  const paid=prefix=>state.store.filter(s=>s.id.startsWith(prefix)).sort((a,b)=>a.price-b.price).map(s=>[s.id,null]);
  if(t==='face') return avSwatches('skin',AV_SKIN)+opts('body',[['a',L('Cuerpo 1','Body 1')],['b',L('Cuerpo 2','Body 2')]])+`<button class="pill ${c.lashes?'on':''}" onclick="avLashes()">✨ ${L('Pestañas','Lashes')}</button>`;
  if(t==='hair') return avSwatches('hairColor',AV_HAIR)+opts('hair',[['short',L('Corto','Short')],['buzz',L('Rapado','Buzz')],['long',L('Largo','Long')],['curly',L('Rizado','Curly')],['bun',L('Chongo','Bun')],['ponytail',L('Coleta','Ponytail')],['braids',L('Trenzas','Braids')],['none',L('Sin pelo','Bald')]]);
  if(t==='eyes') return avSwatches('eyeColor',AV_EYE)+opts('eyes',[['round',L('Redondos','Round')],['big',L('Grandes','Big')],['happy',L('Felices','Happy')],['wink',L('Guiño','Wink')],['sleepy',L('Tranquilos','Relaxed')]]);
  if(t==='mouth') return opts('mouth',[['smile',L('Sonrisa','Smile')],['grin',L('Risa','Grin')],['calm',L('Serena','Calm')],['wow',L('Asombro','Wow')]]);
  if(t==='glasses') return avSwatches('glassesColor',AV_CLOTH)+opts('glasses',[['none',L('Sin lentes','None')],['round',L('Redondos','Round')],['square',L('Cuadrados','Square')]]);
  if(t==='beard') return avSwatches('beardColor',AV_HAIR)+opts('beard',[['none',L('Sin barba','None')],['stubble',L('De días','Stubble')],['mustache',L('Bigote','Mustache')],['full',L('Barba','Full')]]);
  if(t==='hat') return avSwatches('hatColor',AV_CLOTH)+opts('hat',[['none',L('Nada','None')],['cap',L('Gorra','Cap')],['beanie',L('Gorrito','Beanie')],...paid('w_hat_')]);
  if(t==='top') return avSwatches('topColor',AV_CLOTH)+opts('top',[['tee',L('Playera','T-shirt')],['hoodie',L('Sudadera','Hoodie')],['collar',L('Camisa','Shirt')],...paid('w_top_')]);
  if(t==='bg') return avSwatches('bg',AV_BG);
  return `<p class="muted" style="font-weight:700;margin-bottom:10px">${L('Un disfraz cambia tu ropa y lo que llevas en la cabeza.','A costume replaces your clothes and headwear.')}</p>`+opts('costume',[['none',L('Sin disfraz','No costume')],...paid('c_')]);
}
function vAvatar(){
  if(!AVE) AVE={cfg:{...AV_DEF,...(state.player?.avatar||{})},tab:'face'};
  return `<div class="b-head"><button class="btn btn-white btn-sm" onclick="tab('profile')">←</button><h1 class="h1">${L('Mi avatar','My avatar')}</h1></div>
  <div class="av-stage"><span class="avatar av" style="--s:170px">${avatarSVG(AVE.cfg)}</span><div class="chip">✨ ${state.user.coins||0}</div><button class="btn btn-green" id="av-save" onclick="avSave()">${L('Guardar','Save')}</button></div>
  <div class="av-tabs">${AV_TABS().map(([k,e,n])=>`<button class="pill ${AVE.tab===k?'on':''}" onclick="avTab('${k}')">${e} ${n}</button>`).join('')}</div>
  <div class="card">${avGrid()}</div>`;
}
const avRedraw=()=>{ const y=window.scrollY; renderApp(); window.scrollTo(0,y); };
function avTab(t){ AVE.tab=t; avRedraw(); }
function avColor(key,i){ AVE.cfg[key]=i; avRedraw(); }
function avLashes(){ AVE.cfg.lashes=!AVE.cfg.lashes; avRedraw(); }
function avPick(key,value){
  if(!avOwned(value)){
    const it=avItem(value);
    if(it.premium_only&&!isPremium()) return tab('plans');
    const can=(state.user.coins||0)>=it.price;
    openModal('avbuy',`<div class="center"><span class="avatar av" style="--s:130px">${avatarSVG({...AVE.cfg,costume:'none',[key]:value})}</span><h3 style="font-size:22px;font-weight:900;margin:10px 0">${esc(nameOf(it))}</h3><button class="btn btn-sun btn-block" id="av-buy" ${can?'':'disabled'} onclick="avBuy('${key}','${value}')">${L('Conseguir','Get it')} · ✨ ${it.price}</button>${can?'':`<p class="muted" style="font-weight:700;margin-top:8px">${L('Te faltan Luces. ¡Completa lecciones!','You need more Lights. Finish lessons!')}</p>`}<button class="btn btn-link" onclick="closeModal('avbuy')">${L('Ahora no','Not now')}</button></div>`);
    return;
  }
  AVE.cfg[key]=value; if(key==='hat'||key==='top') AVE.cfg.costume='none';
  Sfx.play('tap'); avRedraw();
}
async function avBuy(key,value){
  $('av-buy').disabled=true;
  if(!await buyItem(value,true)) return closeModal('avbuy');
  closeModal('avbuy'); Sfx.play('chest'); fxConfetti(80); avPick(key,value);
}
// guarda el dibujo (crea tu ficha de juego si no existe)
async function playerSave(patch){
  const q = state.player ? db.from('player').update(patch).eq('user_id',state.user.id) : db.from('player').insert({ user_id:state.user.id, ...patch });
  const { error } = await q;
  if(!error) await loadPlayer();
  return error;
}
async function avSave(){
  $('av-save').disabled=true;
  const error=await playerSave({ avatar:AVE.cfg });
  if(error){ console.warn('player',error.message); $('av-save').disabled=false; return toast(L('No se pudo guardar. Intenta de nuevo.','Could not save. Please try again.')); }
  Sfx.play('ok'); toast(L('¡Te ves genial! ✨','Looking great! ✨')); tab('profile');
}
