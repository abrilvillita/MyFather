// ═══════════════════════════════════════════════════════
// Botón "atrás" del celular: cierra ventanas y regresa de pantalla en pantalla
// en vez de sacarte de la app. (se carga después de app.js y envuelve sus funciones)
// ═══════════════════════════════════════════════════════
const Nav=(()=>{
  const stack=[]; let cur=null, depth=0, restoring=false, nbOrig='';
  const same=(a,b)=>a&&b&&a.page===b.page&&a.tab===b.tab&&a.sub===b.sub;
  const isRoot=v=>(v.page==='landing'&&!state.user)||(v.page==='app'&&v.tab==='home'&&!v.sub);
  const overlays=()=>document.querySelectorAll('.modal,.ov,.sheet');
  // dentro de Biblia y Descubre también hay "pantallas"
  const appView=()=>({page:'app',tab:state.tab,sub:state.tab==='bible'?state.bib.view:state.tab==='school'?state.art:state.tab==='profile'?state.viewUser:state.tab==='friends'?state.socialTab:state.tab==='groups'?state.group:undefined,bib:{...state.bib}});
  // cuántos "atrás" tiene sentido atrapar ahora mismo
  const logical=()=>stack.length+overlays().length+($('lesson')&&LS?LS.i:0);
  function sync(){ while(depth<logical()) history.pushState({mf:++depth},''); }
  const later=()=>setTimeout(sync,0);

  function view(v){
    if(!restoring && cur && !same(cur,v)) stack.push(cur);
    if(isRoot(v)) stack.length=0;
    cur=v; later();
  }
  function closeTop(){
    const all=overlays(); if(!all.length) return false;
    const el=all[all.length-1];
    if(el.id==='bsheet') bibClearSel();
    else if(el.id==='lesson'){ if(LS&&LS.i>0&&!el.querySelector('.win')){ LS.i--; drawLesson(); } else closeLesson(); }
    else if(el.id==='nbed'){
      const now=$('nb-title').value+'\u0000'+$('nb-body').value;
      if(now===nbOrig || confirm(L('¿Salir sin guardar tu nota?','Leave without saving your note?'))) nbClose();
    }
    else { el.remove(); if(el.id==='advmodal') renderApp(); if(el.id==='hmodal'&&LS&&state.hearts.n<=0) closeLesson(); }
    return true;
  }
  function restore(v){
    restoring=true;
    if(v.page==='app'&&state.user){ state.tab=v.tab; if(v.tab==='bible') state.bib={...v.bib,v:0}; if(v.tab==='school') state.art=v.sub; if(v.tab==='profile') state.viewUser=v.sub; if(v.tab==='friends') state.socialTab=v.sub; if(v.tab==='groups') state.group=v.sub; renderApp(); }
    else if(v.page!=='app') show(v.page);
    else show('landing');
    cur=v; restoring=false; window.scrollTo(0,0);
  }
  function back(){
    if(closeTop()) return true;
    if(stack.length){ restore(stack.pop()); return true; }
    return false;
  }

  // si app.js ya pintó la primera pantalla antes de cargar este archivo
  const first=document.querySelector('.page.active')?.id.slice(5); if(first) cur=first==='app'?appView():{page:first,tab:null};

  const _show=show; show=function(id){ _show(id); view(id==='app'?appView():{page:id,tab:null}); };
  const _shell=gameShell; gameShell=function(t,inner){ _shell(t,inner); view({page:'app',tab:'games',sub:'game'}); };
  const _nb=nbEdit; nbEdit=function(id,preset){ _nb(id,preset); nbOrig=$('nb-title').value+'\u0000'+$('nb-body').value; };

  addEventListener('popstate',e=>{ depth=e.state?.mf||0; if(back()) later(); else history.back(); });
  addEventListener('click',later,true);
  new MutationObserver(later).observe(document.body,{childList:true});
  return { view, back };
})();
