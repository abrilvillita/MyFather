// ═══════════════════════════════════════════════════════
// Sonidos hechos con WebAudio (sin archivos). Se apagan en Mi cuenta.
// ═══════════════════════════════════════════════════════
const Sfx=(()=>{
  let ctx=null;
  const on=()=>localStorage.getItem('mf-sound')!=='0';
  // [frecuencia, inicio (s), duración (s)]
  const TUNES={
    tap:  {wave:'sine',    vol:.06, notes:[[520,0,.05]]},
    ok:   {wave:'triangle',vol:.16, notes:[[660,0,.11],[990,.09,.2]]},
    bad:  {wave:'sawtooth',vol:.07, notes:[[220,0,.16],[165,.13,.24]]},
    combo:{wave:'triangle',vol:.14, notes:[[660,0,.08],[830,.07,.08],[990,.14,.08],[1320,.21,.22]]},
    win:  {wave:'triangle',vol:.16, notes:[[523,0,.14],[659,.13,.14],[784,.26,.14],[1047,.39,.45]]},
    chest:{wave:'square',  vol:.06, notes:[[392,0,.09],[523,.08,.09],[659,.16,.09],[784,.24,.09],[1047,.32,.09],[1319,.4,.35]]},
  };
  function play(name){
    const t=TUNES[name]; if(!t||!on()) return;
    try{
      ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
      if(ctx.state==='suspended') ctx.resume();
      t.notes.forEach(([f,at,dur])=>{
        const o=ctx.createOscillator(), g=ctx.createGain(), s=ctx.currentTime+at;
        o.type=t.wave; o.frequency.value=f;
        g.gain.setValueAtTime(0,s); g.gain.linearRampToValueAtTime(t.vol,s+.012); g.gain.exponentialRampToValueAtTime(.0001,s+dur);
        o.connect(g).connect(ctx.destination); o.start(s); o.stop(s+dur+.02);
      });
    }catch{ /* sin audio en este navegador */ }
  }
  const toggle=()=>{ localStorage.setItem('mf-sound',on()?'0':'1'); play('ok'); return on(); };
  // toque suave en botones grandes
  addEventListener('click',e=>{ if(e.target.closest?.('.btn-primary,.btn-green,.tabbar button')) play('tap'); },true);
  return { play, toggle, on };
})();
