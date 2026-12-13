// ═══════════════════════════════════════════════════════
// "Descubre": guías para aprender a leer la Biblia, temas de fe e historia,
// versículos para empezar y juegos nuevos.
// Cada tema: [id, emoji, paraNiños, {es:[título,resumen,secciones], en:[…]}]
// En el texto, [[libro capítulo:versículo|texto]] abre la Biblia (libro = 1..66).
// ═══════════════════════════════════════════════════════
const ART=[
['read','🧭',true,{
es:['Cómo leer la Biblia','Por dónde empezar y cómo entender lo que lees.',[
['No empieces por la primera página','La Biblia no es un solo libro: es una biblioteca de 66. Muchas personas empiezan en Génesis y se pierden al llegar a las leyes. Empieza por un Evangelio, como [[41 1|Marcos]] (corto y con mucha acción) o [[43 1|Juan]].'],
['Cómo encontrar una cita','«Juan 3:16» significa: libro de Juan, capítulo 3, versículo 16. Los capítulos y versículos se agregaron siglos después para ubicar las cosas fácilmente. Pruébalo: [[43 3:16|abre Juan 3:16]].'],
['Tres preguntas que ayudan','1. ¿Qué dice? (quién habla, a quién, qué pasa). 2. ¿Qué quería decir para quienes lo escucharon primero? 3. ¿Qué puedo aprender o hacer hoy?'],
['Lee un poco, pero seguido','Un capítulo al día basta. Subraya lo que te llame la atención y escribe tus dudas en una notita.'],
['Ojo con los versículos sueltos','Lee los versículos de antes y de después. Una frase sacada de su contexto puede entenderse al revés.']]],
en:['How to read the Bible','Where to start and how to understand what you read.',[
['Do not start on page one','The Bible is not one book: it is a library of 66. Many people start in Genesis and get lost in the laws. Start with a Gospel, like [[41 1|Mark]] (short and full of action) or [[43 1|John]].'],
['How to find a reference','“John 3:16” means: the book of John, chapter 3, verse 16. Chapters and verses were added centuries later to make things easy to find. Try it: [[43 3:16|open John 3:16]].'],
['Three questions that help','1. What does it say? (who is speaking, to whom, what happens). 2. What did it mean to its first listeners? 3. What can I learn or do today?'],
['Read a little, but often','One chapter a day is enough. Highlight what stands out and write your questions in a note.'],
['Watch out for single verses','Read the verses before and after. A sentence taken out of context can be understood backwards.']]]}],
['inside','📚',true,{
es:['Qué hay en la Biblia','El mapa de sus libros en dos minutos.',[
['Dos grandes partes','El Antiguo Testamento cuenta la historia de Dios con el pueblo de Israel antes de Jesús. El Nuevo Testamento habla de Jesús y de los primeros cristianos.'],
['Antiguo Testamento (39 libros)','La Ley ([[1 1|Génesis]] a Deuteronomio), Historia (Josué a Ester), Poesía y sabiduría ([[19 23|Salmos]], [[20 3|Proverbios]]…) y los Profetas.'],
['Nuevo Testamento (27 libros)','Los cuatro Evangelios, [[44 2|Hechos]], las cartas (como [[45 8|Romanos]]) y [[66 21|Apocalipsis]].'],
['¿Por qué algunas Biblias tienen más libros?','Las Biblias católicas tienen 73 libros y las ortodoxas algunos más, porque incluyen textos como Tobías, Judit o Macabeos. La Biblia de esta app tiene los 66 que comparten las ediciones protestantes.']]],
en:['What is in the Bible','A two-minute map of its books.',[
['Two big parts','The Old Testament tells the story of God and the people of Israel before Jesus. The New Testament is about Jesus and the first Christians.'],
['Old Testament (39 books)','The Law ([[1 1|Genesis]] to Deuteronomy), History (Joshua to Esther), Poetry and wisdom ([[19 23|Psalms]], [[20 3|Proverbs]]…) and the Prophets.'],
['New Testament (27 books)','The four Gospels, [[44 2|Acts]], the letters (like [[45 8|Romans]]) and [[66 21|Revelation]].'],
['Why do some Bibles have more books?','Catholic Bibles have 73 books and Orthodox ones a few more, because they include writings such as Tobit, Judith or Maccabees. The Bible in this app has the 66 shared by Protestant editions.']]]}],
['jesus','✝️',true,{
es:['¿Quién es Jesús?','El centro de la fe cristiana.',[
['Nació en Belén','Los Evangelios cuentan que nació de María en [[42 2:1-20|Belén]] y creció en Nazaret. Los historiadores sitúan su nacimiento unos años antes del año 1 de nuestro calendario.'],
['Enseñó y sanó','Anunció el reino de Dios, contó parábolas como la del [[42 15:11-32|hijo que regresa]] y resumió la ley en [[40 22:37-39|amar a Dios y al prójimo]].'],
['Murió y resucitó','Fue crucificado en Jerusalén cuando Poncio Pilato gobernaba. Los cristianos creen que [[42 24:1-12|resucitó]] al tercer día: es el corazón de su fe.'],
['Para los cristianos','Jesús es el Hijo de Dios y el Salvador. [[43 3:16-17|Juan 3:16-17]] lo resume en pocas palabras.']]],
en:['Who is Jesus?','The center of the Christian faith.',[
['Born in Bethlehem','The Gospels tell that Mary gave birth to him in [[42 2:1-20|Bethlehem]] and that he grew up in Nazareth. Historians place his birth a few years before year 1 of our calendar.'],
['He taught and healed','He announced the kingdom of God, told parables like the [[42 15:11-32|son who came home]] and summed up the law as [[40 22:37-39|loving God and your neighbor]].'],
['He died and rose','He was crucified in Jerusalem under Pontius Pilate. Christians believe he [[42 24:1-12|rose again]] on the third day: it is the heart of their faith.'],
['For Christians','Jesus is the Son of God and the Savior. [[43 3:16-17|John 3:16-17]] sums it up in a few words.']]]}],
['trinity','🔺',false,{
es:['¿Qué es la Trinidad?','Un solo Dios en tres personas.',[
['La idea central','La mayoría de las iglesias cristianas (católicas, ortodoxas y protestantes) enseñan que hay un solo Dios que existe como Padre, Hijo y Espíritu Santo. No son tres dioses, ni un actor con tres disfraces.'],
['¿Aparece la palabra en la Biblia?','No. La palabra «Trinidad» se usó después para resumir lo que los textos dicen: que [[5 6:4|Dios es uno]], que [[43 1:1-14|el Hijo es Dios]] y que el [[44 5:3-4|Espíritu Santo es Dios]].'],
['Pasajes donde aparecen juntos','El [[40 3:16-17|bautismo de Jesús]], el encargo de [[40 28:19|bautizar en el nombre del Padre, del Hijo y del Espíritu Santo]] y el saludo de [[47 13:14|2 Corintios 13]].'],
['Las comparaciones se quedan cortas','El agua (hielo, líquido, vapor) o el trébol ayudan un poco, pero ninguna explica todo. Es algo que los cristianos consideran un misterio.'],
['Bueno saberlo','Algunos grupos que se basan en la Biblia no aceptan esta doctrina. Si tienes dudas, coméntalas con tu pastor, sacerdote o líder.']]],
en:['What is the Trinity?','One God in three persons.',[
['The main idea','Most Christian churches (Catholic, Orthodox and Protestant) teach that there is one God who exists as Father, Son and Holy Spirit. Not three gods, and not one actor wearing three costumes.'],
['Is the word in the Bible?','No. The word “Trinity” came later to sum up what the texts say: that [[5 6:4|God is one]], that [[43 1:1-14|the Son is God]] and that the [[44 5:3-4|Holy Spirit is God]].'],
['Passages where they appear together','The [[40 3:16-17|baptism of Jesus]], the charge to [[40 28:19|baptize in the name of the Father, the Son and the Holy Spirit]] and the blessing in [[47 13:14|2 Corinthians 13]].'],
['Comparisons fall short','Water (ice, liquid, steam) or a clover help a little, but none explains it all. Christians consider it a mystery.'],
['Good to know','Some Bible-based groups do not accept this teaching. If you have questions, talk with your pastor, priest or leader.']]]}],
['birth','🕊️',false,{
es:['Cómo nació el cristianismo','De un grupo pequeño en Jerusalén al mundo.',[
['Hacia el año 30','Tras la muerte de Jesús, sus seguidores anunciaron que había resucitado. En [[44 2|Pentecostés]] miles se unieron: así comenzó la iglesia.'],
['Pablo y los viajes','Pablo de Tarso, que antes perseguía a los cristianos, [[44 9|cambió de vida]] y llevó el mensaje por Asia Menor, Grecia y Roma.'],
['Para todos los pueblos','Hacia el año 49, en [[44 15|Jerusalén]], decidieron que no hacía falta ser judío para ser cristiano.'],
['Persecución','Durante casi tres siglos hubo persecuciones en el Imperio romano, como la de Nerón en el año 64.'],
['De perseguidos a religión del imperio','En 313 el Edicto de Milán permitió la fe; en 325 el Concilio de Nicea definió creencias clave; en 380 fue declarada religión oficial.'],
['Las grandes ramas','En 1054 se separaron las iglesias de Oriente (ortodoxas) y Occidente (católica). A partir de 1517, la Reforma dio origen a las iglesias protestantes.']]],
en:['How Christianity began','From a small group in Jerusalem to the world.',[
['Around AD 30','After the death of Jesus, his followers announced that he had risen. At [[44 2|Pentecost]] thousands joined: that is how the church began.'],
['Paul and his journeys','Paul of Tarsus, who used to persecute Christians, [[44 9|changed his life]] and took the message across Asia Minor, Greece and Rome.'],
['For every people','Around AD 49, in [[44 15|Jerusalem]], they decided no one needed to be Jewish to be a Christian.'],
['Persecution','For almost three centuries there were persecutions in the Roman Empire, such as Nero\'s in AD 64.'],
['From persecuted to official','In 313 the Edict of Milan allowed the faith; in 325 the Council of Nicaea defined key beliefs; in 380 it became the official religion.'],
['The great branches','In 1054 the Eastern (Orthodox) and Western (Catholic) churches split. From 1517 the Reformation gave rise to Protestant churches.']]]}],
['formed','📜',false,{
es:['Cómo llegó la Biblia hasta ti','De rollos copiados a mano a tu celular.',[
['Idiomas originales','El Antiguo Testamento se escribió sobre todo en hebreo (con partes en arameo) y el Nuevo en griego, por muchos autores a lo largo de siglos.'],
['Copias a mano','Durante siglos se copió letra por letra. Los rollos del mar Muerto, hallados desde 1947, mostraron copias con más de dos mil años.'],
['La lista de libros','En el año 367, Atanasio de Alejandría escribió una lista con los mismos 27 libros del Nuevo Testamento que hoy conocemos.'],
['Traducciones','Hacia el año 400 Jerónimo terminó la Vulgata en latín. En español, Casiodoro de Reina publicó la Biblia completa en 1569 y Cipriano de Valera la revisó en 1602: de ahí viene la «Reina-Valera».']]],
en:['How the Bible reached you','From hand-copied scrolls to your phone.',[
['Original languages','The Old Testament was written mostly in Hebrew (with parts in Aramaic) and the New in Greek, by many authors over centuries.'],
['Copied by hand','For centuries it was copied letter by letter. The Dead Sea Scrolls, found from 1947 on, revealed copies more than two thousand years old.'],
['The list of books','In AD 367 Athanasius of Alexandria wrote a list with the same 27 New Testament books we know today.'],
['Translations','Around AD 400 Jerome finished the Latin Vulgate. The first complete English translations from the original languages came in the 1500s, and the King James Version in 1611.']]]}],
['pray','🙏',true,{
es:['Cómo orar','Hablar con Dios, sin palabras complicadas.',[
['Es una conversación','No necesitas frases perfectas. Cuéntale lo que sientes, como a alguien que te quiere.'],
['El ejemplo de Jesús','Sus discípulos le pidieron que les enseñara y él les dio el [[40 6:9-13|Padre Nuestro]].'],
['Una guía fácil','Gracias (algo bueno de hoy), perdón (algo que quieras mejorar), ayuda (lo que necesitas) y los demás (alguien que lo necesite).'],
['Cuando no sabes qué decir','Los [[19 23|Salmos]] son oraciones escritas. Léelos en voz alta.']]],
en:['How to pray','Talking with God, without complicated words.',[
['It is a conversation','You do not need perfect sentences. Tell God how you feel, as you would to someone who loves you.'],
['The example of Jesus','His disciples asked him to teach them, and he gave them the [[40 6:9-13|Lord\'s Prayer]].'],
['An easy guide','Thanks (something good today), sorry (something to improve), help (what you need) and others (someone who needs it).'],
['When you have no words','The [[19 23|Psalms]] are written prayers. Read them out loud.']]]}],
['start','🌱',true,{
es:['Versículos para empezar','Según cómo te sientas hoy.',[
['Si tienes miedo','[[23 41:10|Isaías 41:10]] · [[6 1:9|Josué 1:9]] · [[19 23:4|Salmo 23:4]]'],
['Si tienes preocupaciones','[[50 4:6-7|Filipenses 4:6-7]] · [[40 11:28|Mateo 11:28]] · [[60 5:7|1 Pedro 5:7]]'],
['Si estás triste','[[19 34:18|Salmo 34:18]] · [[40 5:4|Mateo 5:4]] · [[66 21:4|Apocalipsis 21:4]]'],
['Si buscas amor','[[43 3:16|Juan 3:16]] · [[45 5:8|Romanos 5:8]] · [[46 13:4-7|1 Corintios 13:4-7]]'],
['Si necesitas perdón','[[62 1:9|1 Juan 1:9]] · [[19 103:12|Salmo 103:12]]'],
['Si tienes que decidir algo','[[20 3:5-6|Proverbios 3:5-6]] · [[59 1:5|Santiago 1:5]]'],
['Primeras lecturas','[[43 1|Juan]] para conocer a Jesús, [[19 1|Salmos]] para orar, [[20 1|Proverbios]] para el día a día y [[1 1|Génesis]] para los comienzos.']]],
en:['Verses to start with','Depending on how you feel today.',[
['If you are afraid','[[23 41:10|Isaiah 41:10]] · [[6 1:9|Joshua 1:9]] · [[19 23:4|Psalm 23:4]]'],
['If you are worried','[[50 4:6-7|Philippians 4:6-7]] · [[40 11:28|Matthew 11:28]] · [[60 5:7|1 Peter 5:7]]'],
['If you are sad','[[19 34:18|Psalm 34:18]] · [[40 5:4|Matthew 5:4]] · [[66 21:4|Revelation 21:4]]'],
['If you are looking for love','[[43 3:16|John 3:16]] · [[45 5:8|Romans 5:8]] · [[46 13:4-7|1 Corinthians 13:4-7]]'],
['If you need forgiveness','[[62 1:9|1 John 1:9]] · [[19 103:12|Psalm 103:12]]'],
['If you have a decision to make','[[20 3:5-6|Proverbs 3:5-6]] · [[59 1:5|James 1:5]]'],
['First readings','[[43 1|John]] to get to know Jesus, [[19 1|Psalms]] to pray, [[20 1|Proverbs]] for daily life and [[1 1|Genesis]] for the beginnings.']]]}],
];
state.art=null;
const artLinks = s => esc(s).replace(/\[\[(\d+) (\d+)(?::(\d+)(?:-\d+)?)?\|([^\]]+)\]\]/g,(_,b,c,v,t)=>`<a class="vref" onclick="bibOpen(${b},${c},${v||0})">${t}</a>`);
function artOpen(id){ state.art=id; renderApp(); window.scrollTo(0,0); }
function vSchool(){
  const list=ART.filter(a=>!isKid()||a[2]), a=list.find(x=>x[0]===state.art), en=state.lang==='en';
  if(a){
    const [title,sum,secs]=a[3][en?'en':'es'];
    return `<div class="b-head"><button class="btn btn-white btn-sm" onclick="artOpen(null)">←</button><h1 class="h1">${a[1]} ${title}</h1></div><p class="h-sub">${sum}</p>
    ${secs.map(([h,t])=>`<div class="card art"><h3>${h}</h3><p>${artLinks(t)}</p></div>`).join('')}
    <div class="art-acts">${isKid()?'':`<button class="btn btn-white" onclick="state.skipCanned=true;askAbout(L('Quiero saber más sobre: ','I want to know more about: ')+'${title.replace(/['¿?]/g,'')}')">💬 ${L('Preguntar más al Tutor','Ask the Tutor more')}</button>`}<button class="btn btn-green" onclick="artDone('${a[0]}')">✓ ${L('Ya lo leí','Done reading')}</button></div>`;
  }
  const read=JSON.parse(localStorage.getItem('mf-art')||'[]');
  return `<h1 class="h1">🧭 ${L('Descubre','Discover')}</h1><p class="h-sub">${L('Aprende a leer la Biblia y conoce la historia de la fe.','Learn to read the Bible and get to know the story of the faith.')}</p>
  <div class="arts">${list.map((x,i)=>`<div class="card click art-card c${i%4}" onclick="artOpen('${x[0]}')"><span class="e">${x[1]}</span><h3>${x[3][en?'en':'es'][0]}${read.includes(x[0])?' ✅':''}</h3><p>${x[3][en?'en':'es'][1]}</p></div>`).join('')}</div>
  <div class="quick" style="margin-top:20px"><div class="card click" onclick="tab('bible')"><span class="e">📖</span>${L('Abrir mi Biblia','Open my Bible')}</div><div class="card click" onclick="tab('games')"><span class="e">🧩</span>${L('Juegos','Games')}</div></div>`;
}
async function artDone(id){
  const read=JSON.parse(localStorage.getItem('mf-art')||'[]'), first=!read.includes(id);
  if(first){ read.push(id); localStorage.setItem('mf-art',JSON.stringify(read)); await award(5); fxConfetti(70); toast('⭐ +5 XP'); }
  artOpen(null);
}

// ═══════════ Juegos nuevos ═══════════
let GM=null;
const gmHead=()=>`<div class="bar" style="margin-bottom:18px"><i style="width:${GM.i/GM.n*100}%"></i></div>`;
function gmEnd(){ gameEnd(GM.score*2,L(`${GM.score} de ${GM.n}`,`${GM.score} of ${GM.n}`)); }
function gmAnswer(btn,ok,good){
  if(GM.lock) return; GM.lock=true; if(ok) GM.score++;
  document.querySelectorAll('#gm-opts .opt').forEach(b=>{ b.disabled=true; if(b.dataset.k===good) b.classList.add('ok'); });
  if(!ok) btn.classList.add('bad');
  setTimeout(()=>{ GM.i++; GM.lock=false; if($('gm')) GM.draw(); },ok?700:1600);
}
// — ¿Antiguo o Nuevo Testamento? —
function startOT(){
  if(!gameGate()) return;
  GM={i:0,n:10,score:0,list:shuffle(Array.from({length:66},(_,i)=>i+1)).slice(0,10),draw(){
    if(GM.i>=GM.n){ $('gm').innerHTML=''; return gmEnd(); }
    const b=GM.list[GM.i], good=b<40?'old':'new';
    $('gm').innerHTML=`${gmHead()}<div class="card center"><p class="muted" style="font-weight:700">${L('¿En qué Testamento está?','Which Testament is it in?')}</p><h2 style="font-size:32px;font-weight:900;margin:8px 0">${bibName(b)}</h2></div><div id="gm-opts" style="margin-top:14px"><button class="opt" data-k="old" onclick="gmAnswer(this,${good==='old'},'${good}')">📜 ${L('Antiguo Testamento','Old Testament')}</button><button class="opt" data-k="new" onclick="gmAnswer(this,${good==='new'},'${good}')">✝️ ${L('Nuevo Testamento','New Testament')}</button></div>`;
  }};
  gameShell(L('¿Antiguo o Nuevo?','Old or New?'),`<div id="gm"></div><div id="game-end"></div>`); GM.draw();
}
// — ¿Quién soy? —
const WHO=[
  [['Noé','Noah'],['Construí algo enorme','Subí animales de dos en dos','Vi un arcoíris'],['I built something huge','I brought animals two by two','I saw a rainbow']],
  [['Moisés','Moses'],['De bebé floté en una canasta','Vi una zarza que ardía','Guié a mi pueblo por el desierto'],['As a baby I floated in a basket','I saw a burning bush','I led my people through the desert']],
  [['David','David'],['Cuidaba ovejas','Tocaba el arpa','Vencí a un gigante'],['I looked after sheep','I played the harp','I defeated a giant']],
  [['Jonás','Jonah'],['Quise huir en un barco','Me tiraron al mar','Pasé tres días dentro de un gran pez'],['I tried to run away on a ship','I was thrown into the sea','I spent three days inside a great fish']],
  [['Daniel','Daniel'],['Viví lejos de mi tierra','No dejé de orar','Me echaron a un foso de leones'],['I lived far from home','I did not stop praying','I was thrown into a lions\' den']],
  [['Ester','Esther'],['Fui reina','Guardé un secreto sobre mi pueblo','Arriesgué mi vida para salvarlo'],['I was a queen','I kept a secret about my people','I risked my life to save them']],
  [['María','Mary'],['Vivía en Nazaret','Un ángel me visitó','Fui la madre de Jesús'],['I lived in Nazareth','An angel visited me','I was the mother of Jesus']],
  [['Pedro','Peter'],['Era pescador','Caminé un momento sobre el agua','Negué tres veces a mi maestro'],['I was a fisherman','I walked on water for a moment','I denied my teacher three times']],
  [['Pablo','Paul'],['Perseguía cristianos','Una luz me detuvo en el camino','Escribí muchas cartas'],['I persecuted Christians','A light stopped me on the road','I wrote many letters']],
  [['José','Joseph'],['Tuve sueños','Recibí una túnica especial','Perdoné a mis hermanos en Egipto'],['I had dreams','I got a special robe','I forgave my brothers in Egypt']],
  [['Zaqueo','Zacchaeus'],['Cobraba impuestos','Era bajo de estatura','Me subí a un árbol para ver a Jesús'],['I collected taxes','I was short','I climbed a tree to see Jesus']],
  [['Rut','Ruth'],['No quise dejar sola a mi suegra','Recogí espigas en el campo','Fui bisabuela de un rey'],['I would not leave my mother-in-law','I gathered grain in the fields','I became a king\'s great-grandmother']],
];
function startWho(){
  if(!gameGate()) return; const en=state.lang==='en';
  GM={i:0,n:6,score:0,list:shuffle(WHO.map((_,i)=>i)).slice(0,6),clues:1,draw(){
    if(GM.i>=GM.n){ $('gm').innerHTML=''; return gmEnd(); }
    const w=WHO[GM.list[GM.i]], good=w[0][en?1:0];
    const opts=shuffle([good,...shuffle(WHO.filter(x=>x!==w).map(x=>x[0][en?1:0])).slice(0,3)]);
    $('gm').innerHTML=`${gmHead()}<div class="card center"><div style="font-size:46px">🕵️</div><h3 style="font-weight:900;margin-bottom:8px">${L('¿Quién soy?','Who am I?')}</h3><div id="clues"><p class="clue">${w[en?2:1][0]}</p></div><button class="btn btn-link" id="more-clue">💡 ${L('Otra pista','Another clue')}</button></div><div id="gm-opts" style="margin-top:14px">${opts.map(o=>`<button class="opt" data-k="${o}" onclick="gmAnswer(this,${o===good},'${good}')">${o}</button>`).join('')}</div>`;
    let n=1; $('more-clue').onclick=()=>{ $('clues').insertAdjacentHTML('beforeend',`<p class="clue">${w[en?2:1][n++]}</p>`); if(n>=3) $('more-clue').remove(); };
  }};
  gameShell(L('¿Quién soy?','Who am I?'),`<div id="gm"></div><div id="game-end"></div>`); GM.draw();
}
// — Ordena los libros —
function startBooks(){
  if(!gameGate()) return;
  GM={i:0,n:4,score:0,draw(){
    if(GM.i>=GM.n){ $('gm').innerHTML=''; return gmEnd(); }
    const kid=isKid(), pick=shuffle(kid?[1,2,19,20,27,32,40,41,42,43,44,66]:Array.from({length:66},(_,i)=>i+1)).slice(0,kid?4:5), sorted=[...pick].sort((a,b)=>a-b);
    let at=0, fails=0;
    $('gm').innerHTML=`${gmHead()}<p class="muted center" style="font-weight:700">${L('Toca los libros en el orden en que aparecen en la Biblia.','Tap the books in the order they appear in the Bible.')}</p><div class="wline" id="gm-line"></div><div class="wchips">${pick.map(b=>`<button class="wchip" data-b="${b}">${bibName(b)}</button>`).join('')}</div>`;
    $('gm').querySelectorAll('.wchip').forEach(el=>el.onclick=()=>{
      if(+el.dataset.b!==sorted[at]){ fails++; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); return; }
      el.classList.add('used'); $('gm-line').insertAdjacentHTML('beforeend',`<span class="chip">${bibName(sorted[at])}</span>`); at++;
      if(at===sorted.length){ if(!fails) GM.score++; setTimeout(()=>{ GM.i++; if($('gm')) GM.draw(); },900); }
    });
  }};
  gameShell(L('Ordena los libros','Order the books'),`<div id="gm"></div><div id="game-end"></div>`); GM.draw();
}
