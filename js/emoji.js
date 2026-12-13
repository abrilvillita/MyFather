// ═══════════════════════════════════════════════════════
// Mismos emojis en todos los celulares: cambia cada emoji por su imagen 3D.
// Imágenes: Microsoft Fluent Emoji (licencia MIT, ver img/emoji/LICENSE.txt).
// ═══════════════════════════════════════════════════════
(()=>{
  const HAVE=new Set("1f0cf 1f304 1f305 1f308 1f30a 1f30c 1f30d 1f30e 1f310 1f319 1f31f 1f320 1f324 1f327 1f32c 1f331 1f332 1f333 1f337 1f338 1f33e 1f33f 1f347 1f34e 1f35e 1f381 1f384 1f385 1f389 1f393 1f3a3 1f3a4 1f3a8 1f3af 1f3b5 1f3b6 1f3ba 1f3c3 1f3c3-200d-2642 1f3c5 1f3c6 1f3d4 1f3d7 1f3d9 1f3e0 1f3e1 1f3f0 1f40b 1f411 1f418 1f41f 1f426 1f42a 1f437 1f440 1f442 1f444 1f44b 1f44d 1f44e 1f451 1f453 1f455 1f465 1f470 1f473 1f476 1f47c 1f487 1f48c 1f494 1f496 1f497 1f49a 1f49b 1f49e 1f4a1 1f4a4 1f4a5 1f4a7 1f4a8 1f4aa 1f4ab 1f4ac 1f4b0 1f4b8 1f4bc 1f4cb 1f4cd 1f4d3 1f4d6 1f4da 1f4dc 1f4dd 1f4e3 1f4e6 1f4ec 1f4f0 1f4f1 1f4f7 1f501 1f507 1f50a 1f50e 1f511 1f512 1f517 1f525 1f528 1f53a 1f54a 1f56f 1f575 1f58d 1f5bc 1f5d1 1f5d3 1f5e3 1f5fa 1f604 1f607 1f609 1f60a 1f60c 1f614 1f61f 1f622 1f628 1f62c 1f62e 1f631 1f632 1f642 1f645-200d-2642 1f64c 1f64f 1f697 1f6a2 1f6a8 1f6a9 1f6aa 1f6ab 1f6b6-200d-2642 1f6cc 1f6cd 1f6df 1f6e0 1f6e1 1f6e4 1f90d 1f914 1f916 1f917 1f91d 1f932 1f947 1f948 1f949 1f97b 1f981 1f985 1f989 1f98b 1f992 1f9d2 1f9d4 1f9e0 1f9e2 1f9e5 1f9e9 1f9ed 1f9fa 1fa79 1fa94 1fa9e 1faa8 1fad2 1faf6 23f1 2600 267e 2694 2696 2699 26a1 26c8 26ea 26f0 26f5 2705 2708 270d 270f 271d 2728 2753 2764 27a1 2b06 2b07 2b50".split(" "));
  const RE=/\p{Extended_Pictographic}(\uFE0F|[\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic}\uFE0F?[\u{1F3FB}-\u{1F3FF}]?)*/gu;
  const code=e=>[...e.replace(/[\uFE0F\u{1F3FB}-\u{1F3FF}]/gu,"")].map(c=>c.codePointAt(0).toString(16)).join("-");
  const SKIP=new Set(["SCRIPT","STYLE","TEXTAREA","OPTION","SELECT","TITLE","EMO-T"]);
  function swap(node){
    const p=node.parentNode, t=node.nodeValue;
    if(!p||SKIP.has(p.nodeName)||p.namespaceURI!=="http://www.w3.org/1999/xhtml"||p.isContentEditable) return;
    let box=null, last=0;
    for(const m of t.matchAll(RE)){
      const c=code(m[0]); if(!HAVE.has(c)) continue;
      // un solo envoltorio: así no cambia el acomodo de botones y filas
      box=box||document.createElement("emo-t");
      if(m.index>last) box.append(t.slice(last,m.index));
      const img=document.createElement("img"); img.className="emo"; img.alt=m[0]; img.draggable=false; img.src="img/emoji/"+c+".png";
      img.onerror=()=>img.replaceWith(img.alt);
      box.append(img); last=m.index+m[0].length;
    }
    if(!box) return;
    if(last<t.length) box.append(t.slice(last));
    p.replaceChild(box,node);
  }
  function walk(root){
    if(root.nodeType===3) return swap(root);
    if(root.nodeType!==1||SKIP.has(root.nodeName)) return;
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT), list=[];
    while(w.nextNode()) list.push(w.currentNode);
    list.forEach(swap);
  }
  new MutationObserver(ms=>ms.forEach(m=>m.type==="characterData"?swap(m.target):m.addedNodes.forEach(walk)))
    .observe(document.body,{childList:true,subtree:true,characterData:true});
  walk(document.body);
})();
