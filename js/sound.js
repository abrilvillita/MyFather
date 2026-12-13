// ═══════════════════════════════════════════════════════
// Sonidos hechos con WebAudio (sin archivos). Se apagan en Mi cuenta.
// ═══════════════════════════════════════════════════════
const Sfx=(()=>{
  let ctx=null;
  const on=()=>localStorage.getItem('mf-sound')!=='0';
  // [frecuencia, inicio (s), duración (s)]
  const TUNES={
    tap:  {wave:'triangle',vol:.22, notes:[[700,0,.06]]},
    ok:   {wave:'triangle',vol:.55, notes:[[660,0,.12],[990,.09,.24]]},
    bad:  {wave:'sawtooth',vol:.25, notes:[[330,0,.18],[247,.14,.28]]},
    combo:{wave:'triangle',vol:.5,  notes:[[660,0,.09],[830,.07,.09],[990,.14,.09],[1320,.21,.26]]},
    win:  {wave:'triangle',vol:.55, notes:[[523,0,.16],[659,.13,.16],[784,.26,.16],[1047,.39,.5]]},
    chest:{wave:'square',  vol:.2,  notes:[[392,0,.1],[523,.08,.1],[659,.16,.1],[784,.24,.1],[1047,.32,.1],[1319,.4,.4]]},
  };
  let out=null;
  // los celulares solo dejan sonar después de un toque: aquí se despierta el audio
  function wake(){
    ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
    if(!out){ out=ctx.createDynamicsCompressor(); out.connect(ctx.destination); }   // evita que sature al subir el volumen
    if(ctx.state!=='running') ctx.resume();
  }
  ['pointerdown','touchend','keydown'].forEach(ev=>addEventListener(ev,()=>{ if(on()) try{ wake(); }catch{ /* sin audio */ } },{capture:true,passive:true}));
  function play(name){
    const t=TUNES[name]; if(!t||!on()) return;
    try{
      wake();
      t.notes.forEach(([f,at,dur])=>{
        const o=ctx.createOscillator(), g=ctx.createGain(), s=ctx.currentTime+.01+at;
        o.type=t.wave; o.frequency.value=f;
        g.gain.setValueAtTime(0,s); g.gain.linearRampToValueAtTime(t.vol,s+.012); g.gain.exponentialRampToValueAtTime(.0001,s+dur);
        o.connect(g).connect(out); o.start(s); o.stop(s+dur+.02);
      });
    }catch{ /* sin audio en este navegador */ }
  }
  const toggle=()=>{ localStorage.setItem('mf-sound',on()?'0':'1'); play('ok'); return on(); };
  // toque suave en botones grandes
  addEventListener('click',e=>{ if(e.target.closest?.('.btn-primary,.btn-green,.tabbar button')) play('tap'); },true);
  return { play, toggle, on };
})();
