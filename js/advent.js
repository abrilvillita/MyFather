// Calendario de Adviento MyFather — 26 puertas: 1–24 dic, Navidad (25 dic) y Día de Reyes (6 ene).
// Cada fila: [título_es, versículo_es, ref_es, reflexión_es, niños_es, reto_es, título_en, versículo_en, ref_en, reflexión_en, kids_en, challenge_en]
// Versículos: Reina-Valera 1960 y King James (dominio público).
const ADV_ROWS = [
// 1
[`La luz llega`,`El pueblo que andaba en tinieblas vio gran luz; los que moraban en tierra de sombra de muerte, luz resplandeció sobre ellos.`,`Isaías 9:2`,
 `Adviento empieza con una promesa: la oscuridad no tiene la última palabra. Dios no espera a que todo esté bien para encender una luz.`,
 `¡La luz de Dios es más grande que cualquier oscuridad!`,`Enciende una vela o una lamparita y piensa: ¿qué le pides a Dios esta Navidad?`,
 `The light arrives`,`The people that walked in darkness have seen a great light: they that dwell in the land of the shadow of death, upon them hath the light shined.`,`Isaiah 9:2`,
 `Advent begins with a promise: darkness does not get the last word. God does not wait for everything to be fine before He lights a lamp.`,
 `God's light is bigger than any darkness!`,`Light a candle or a small lamp and think: what are you asking God for this Christmas?`],
// 2
[`Preparen el camino`,`Voz que clama en el desierto: Preparad camino a Jehová; enderezad calzada en la soledad a nuestro Dios.`,`Isaías 40:3`,
 `Preparar es hacer espacio. ¿Qué estorba hoy en tu corazón: prisa, enojo, cansancio? Adviento es limpiar la entrada para recibir a Jesús.`,
 `Antes de una visita especial ordenamos la casa. ¡Hoy ordenamos el corazón!`,`Ordena un rincón de tu cuarto y ofrécelo en oración como “espacio para Jesús”.`,
 `Prepare the way`,`The voice of him that crieth in the wilderness, Prepare ye the way of the LORD, make straight in the desert a highway for our God.`,`Isaiah 40:3`,
 `To prepare is to make room. What is crowding your heart today: hurry, anger, tiredness? Advent is clearing the entrance to welcome Jesus.`,
 `Before a special visitor we tidy the house. Today we tidy our hearts!`,`Tidy one corner of your room and offer it in prayer as “room for Jesus”.`],
// 3
[`Belén, el lugar pequeño`,`Pero tú, Belén Efrata, pequeña para estar entre las familias de Judá, de ti me saldrá el que será Señor en Israel.`,`Miqueas 5:2`,
 `Dios eligió un pueblito, no una capital. Lo grande de Dios suele nacer en lugares que nadie voltea a ver; quizá también en tu vida pequeña de hoy.`,
 `¡Jesús nació en un pueblito pequeño! Dios ama las cosas pequeñas.`,`Haz algo pequeño y bonito por alguien: un dibujo, un abrazo, una nota.`,
 `Bethlehem, the little place`,`But thou, Bethlehem Ephratah, though thou be little among the thousands of Judah, yet out of thee shall he come forth unto me that is to be ruler in Israel.`,`Micah 5:2`,
 `God chose a small town, not a capital. What is great in God's hands is often born where nobody looks, maybe even in your small day today.`,
 `Jesus was born in a tiny town! God loves small things.`,`Do one small, kind thing for someone: a drawing, a hug, a note.`],
// 4
[`Dios con nosotros`,`Por tanto, el Señor mismo os dará señal: He aquí que la virgen concebirá, y dará a luz un hijo, y llamará su nombre Emanuel.`,`Isaías 7:14`,
 `Emanuel significa “Dios con nosotros”. La Navidad no es que Dios mande un mensaje desde lejos: es que decide quedarse a tu lado.`,
 `¡Dios no está lejos! Jesús vino para estar con nosotros.`,`Hoy, cada vez que veas una luz navideña, di en voz baja: “Dios está conmigo”.`,
 `God with us`,`Therefore the Lord himself shall give you a sign; Behold, a virgin shall conceive, and bear a son, and shall call his name Immanuel.`,`Isaiah 7:14`,
 `Immanuel means “God with us.” Christmas is not God sending a message from far away: it is God choosing to stay beside you.`,
 `God is not far away! Jesus came to be with us.`,`Each time you see a Christmas light today, whisper: “God is with me.”`],
// 5
[`Luz y fortaleza`,`Jehová es mi luz y mi salvación; ¿de quién temeré? Jehová es la fortaleza de mi vida; ¿de quién he de atemorizarme?`,`Salmo 27:1`,
 `El miedo también llega en diciembre: cuentas, ausencias, cansancio. Este versículo no niega el miedo; te recuerda quién te sostiene mientras lo atraviesas.`,
 `Cuando tengas miedo, Dios es tu luz y tu fuerza.`,`Escribe un miedo en un papel y ora por él. Luego guárdalo en un cajón: ya se lo diste a Dios.`,
 `Light and strength`,`The LORD is my light and my salvation; whom shall I fear? the LORD is the strength of my life; of whom shall I be afraid?`,`Psalm 27:1`,
 `Fear shows up in December too: bills, absences, exhaustion. This verse does not deny fear; it reminds you who holds you through it.`,
 `When you feel afraid, God is your light and your strength.`,`Write one worry on paper and pray over it. Put it in a drawer: you handed it to God.`],
// 6
[`No temas, María`,`Mas el ángel le dijo: María, no temas, porque has hallado gracia delante de Dios.`,`Lucas 1:30`,
 `María recibió la noticia más grande de la historia con preguntas, no con certezas. Dios no se ofende por tus preguntas; te responde con gracia.`,
 `El ángel le dijo a María: “No tengas miedo”. ¡Dios la cuidaba!`,`Pregúntale a alguien de tu familia: “¿Qué te da miedo y cómo puedo ayudarte?”`,
 `Do not fear, Mary`,`And the angel said unto her, Fear not, Mary: for thou hast found favour with God.`,`Luke 1:30`,
 `Mary received the biggest news in history with questions, not certainty. God is not offended by your questions; He answers with grace.`,
 `The angel told Mary: “Do not be afraid.” God was looking after her!`,`Ask someone in your family: “What worries you, and how can I help?”`],
// 7
[`Hágase`,`Entonces María dijo: He aquí la sierva del Señor; hágase conmigo conforme a tu palabra.`,`Lucas 1:38`,
 `La fe de María no fue entenderlo todo, fue decir “sí” y caminar. ¿A qué “sí” pequeño te está invitando Dios esta semana?`,
 `María dijo “sí” a Dios. ¡Qué valiente!`,`Di “sí” hoy a algo bueno que normalmente evitas: recoger, ayudar, perdonar.`,
 `Let it be`,`And Mary said, Behold the handmaid of the Lord; be it unto me according to thy word.`,`Luke 1:38`,
 `Mary's faith was not understanding everything; it was saying “yes” and walking. What small “yes” is God inviting you to this week?`,
 `Mary said “yes” to God. So brave!`,`Say “yes” today to something good you usually avoid: tidying, helping, forgiving.`],
// 8
[`El canto de María`,`Engrandece mi alma al Señor; y mi espíritu se regocija en Dios mi Salvador.`,`Lucas 1:46-47`,
 `Antes de ver el pesebre, María canta. La gratitud no espera a que todo se resuelva; se adelanta y canta por lo que Dios ya está haciendo.`,
 `¡María cantó de alegría! Cantar es una forma de orar.`,`Pon tu villancico favorito y cántalo como oración, aunque desafines.`,
 `Mary's song`,`My soul doth magnify the Lord, and my spirit hath rejoiced in God my Saviour.`,`Luke 1:46-47`,
 `Before she sees the manger, Mary sings. Gratitude does not wait for everything to be solved; it sings ahead for what God is already doing.`,
 `Mary sang for joy! Singing is a way of praying.`,`Play your favorite carol and sing it as a prayer, even off-key.`],
// 9
[`José y el miedo`,`José, hijo de David, no temas recibir a María tu mujer, porque lo que en ella es engendrado, del Espíritu Santo es.`,`Mateo 1:20`,
 `José tenía todas las razones para irse, y eligió quedarse. A veces la fe se ve como una decisión silenciosa de cuidar a otros cuando nadie aplaude.`,
 `José cuidó a María y a Jesús. ¡Cuidar a la familia es un regalo!`,`Haz hoy un favor en casa sin que nadie te lo pida ni se entere.`,
 `Joseph and fear`,`Joseph, thou son of David, fear not to take unto thee Mary thy wife: for that which is conceived in her is of the Holy Ghost.`,`Matthew 1:20`,
 `Joseph had every reason to leave, and chose to stay. Sometimes faith looks like a quiet decision to care for others when nobody applauds.`,
 `Joseph took care of Mary and Jesus. Caring for family is a gift!`,`Do a favor at home today without being asked and without telling anyone.`],
// 10
[`Un niño nos es dado`,`Porque un niño nos es nacido, hijo nos es dado, y el principado sobre su hombro; y se llamará su nombre Admirable, Consejero, Dios fuerte, Padre eterno, Príncipe de paz.`,`Isaías 9:6`,
 `Cuatro nombres para una sola promesa. Si hoy necesitas un consejero, un protector o simplemente paz, ya sabes a quién pedírselo.`,
 `Jesús tiene muchos nombres bonitos: Admirable, Príncipe de paz…`,`Elige el nombre de Jesús que más necesitas hoy y úsalo en tu oración.`,
 `A child is given`,`For unto us a child is born, unto us a son is given: and the government shall be upon his shoulder: and his name shall be called Wonderful, Counsellor, The mighty God, The everlasting Father, The Prince of Peace.`,`Isaiah 9:6`,
 `Four names for one promise. If today you need a counselor, a protector, or simply peace, you know whom to ask.`,
 `Jesus has many lovely names: Wonderful, Prince of Peace…`,`Choose the name of Jesus you need most today and use it in your prayer.`],
// 11
[`Esperanza que desborda`,`Y el Dios de esperanza os llene de todo gozo y paz en el creer, para que abundéis en esperanza por el poder del Espíritu Santo.`,`Romanos 15:13`,
 `La esperanza cristiana no es optimismo; es confianza en alguien. Por eso puede convivir con lágrimas y aun así “abundar”.`,
 `¡La esperanza es saber que Dios cumple lo que promete!`,`Dile a alguien: “Estoy contento de que estés en mi vida”. Regala esperanza con palabras.`,
 `Hope that overflows`,`Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope, through the power of the Holy Ghost.`,`Romans 15:13`,
 `Christian hope is not optimism; it is trust in Someone. That is why it can live alongside tears and still “abound.”`,
 `Hope means knowing God keeps His promises!`,`Tell someone: “I'm glad you're in my life.” Give hope away with words.`],
// 12
[`Alégrense`,`Regocijaos en el Señor siempre. Otra vez digo: ¡Regocijaos! Vuestra gentileza sea conocida de todos los hombres. El Señor está cerca.`,`Filipenses 4:4-5`,
 `Pablo escribe esto desde una cárcel. La alegría cristiana no depende de que todo salga bien: depende de que el Señor está cerca. Hoy, busca una razón pequeña para agradecer.`,
 `¡Hoy toca alegrarnos! Jesús está cerca.`,`Anota 3 cosas por las que estás agradecido hoy y compártelas en la cena.`,
 `Rejoice`,`Rejoice in the Lord alway: and again I say, Rejoice. Let your moderation be known unto all men. The Lord is at hand.`,`Philippians 4:4-5`,
 `Paul writes this from a prison. Christian joy does not depend on things going well; it depends on the Lord being near. Today, find one small thing to be thankful for.`,
 `Today we get to be joyful! Jesus is near.`,`Write down 3 things you are thankful for today and share them at dinner.`],
// 13
[`Esperar con ganas`,`Esperé yo a Jehová, esperó mi alma; en su palabra he esperado.`,`Salmo 130:5`,
 `Vivimos con prisa, pero Adviento es el arte de esperar. Esperar con Dios no es perder tiempo: es dejar que el corazón madure.`,
 `Esperar es difícil, pero Dios siempre llega a tiempo.`,`Hoy practica esperar tu turno con una sonrisa: en la fila, en la mesa, en el juego.`,
 `Waiting well`,`I wait for the LORD, my soul doth wait, and in his word do I hope.`,`Psalm 130:5`,
 `We live in a hurry, but Advent is the art of waiting. Waiting with God is not wasted time: it lets the heart ripen.`,
 `Waiting is hard, but God is always on time.`,`Practice waiting your turn with a smile today: in line, at the table, in a game.`],
// 14
[`Alas de águila`,`Pero los que esperan a Jehová tendrán nuevas fuerzas; levantarán alas como las águilas; correrán, y no se cansarán; caminarán, y no se fatigarán.`,`Isaías 40:31`,
 `Diciembre cansa: fiestas, trabajo, familia. Dios no te promete que no te cansarás, sino que renovará tus fuerzas cuando lo busques.`,
 `¡Dios te da fuerzas nuevas, como un águila que vuela alto!`,`Descansa 10 minutos hoy sin pantalla: respira y dile a Dios “gracias”.`,
 `Wings like eagles`,`But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.`,`Isaiah 40:31`,
 `December is tiring: parties, work, family. God does not promise you will never be tired; He promises to renew your strength when you seek Him.`,
 `God gives you new strength, like an eagle flying high!`,`Rest for 10 minutes today with no screen: breathe and say “thank you” to God.`],
// 15
[`La luz verdadera`,`Aquella luz verdadera, que alumbra a todo hombre, venía a este mundo.`,`Juan 1:9`,
 `“A todo hombre”: nadie queda fuera. No importa qué tan lejos te sientas, la luz vino también por ti.`,
 `Jesús es la luz para todas las personas, ¡también para ti!`,`Dibuja una estrella y escribe dentro el nombre de alguien por quien quieres orar.`,
 `The true Light`,`That was the true Light, which lighteth every man that cometh into the world.`,`John 1:9`,
 `“Every man”: nobody is left out. No matter how far you feel, the light came for you too.`,
 `Jesus is light for everyone, including you!`,`Draw a star and write inside it the name of someone you want to pray for.`],
// 16
[`La aurora`,`Por la entrañable misericordia de nuestro Dios, con que nos visitó desde lo alto la aurora, para dar luz a los que habitan en tinieblas y en sombra de muerte, para encaminar nuestros pies por camino de paz.`,`Lucas 1:78-79`,
 `Dios nos visita como amanece: sin ruido, pero imposible de detener. Si estás en una noche larga, esta es tu promesa de que viene la mañana.`,
 `Después de la noche siempre sale el sol, ¡y Jesús es nuestro amanecer!`,`Mañana mira cómo sale el sol (o la luz por la ventana) y da gracias por un día nuevo.`,
 `The dawn`,`Through the tender mercy of our God; whereby the dayspring from on high hath visited us, to give light to them that sit in darkness and in the shadow of death, to guide our feet into the way of peace.`,`Luke 1:78-79`,
 `God visits us the way morning arrives: quietly, yet impossible to stop. If you are in a long night, this is your promise that morning is coming.`,
 `After every night the sun comes up, and Jesus is our sunrise!`,`Tomorrow watch the sunrise (or the light in the window) and thank God for a new day.`],
// 17
[`Dios con nosotros, otra vez`,`He aquí, una virgen concebirá y dará a luz un hijo, y llamarán su nombre Emanuel, que traducido es: Dios con nosotros.`,`Mateo 1:23`,
 `Mateo repite la promesa de Isaías y la ve cumplida. Lo que Dios dice, lo hace. Eso incluye lo que te prometió a ti en tus momentos de oración.`,
 `¡Dios cumplió su promesa! Siempre cumple lo que dice.`,`Cumple hoy una promesa pequeña que le hiciste a alguien.`,
 `God with us, again`,`Behold, a virgin shall be with child, and shall bring forth a son, and they shall call his name Emmanuel, which being interpreted is, God with us.`,`Matthew 1:23`,
 `Matthew repeats Isaiah's promise and sees it fulfilled. What God says, He does. That includes what He promised you in your quiet moments.`,
 `God kept His promise! He always does what He says.`,`Keep one small promise today that you made to someone.`],
// 18
[`Descansa en Dios`,`Alma mía, en Dios solamente reposa, porque de él es mi esperanza.`,`Salmo 62:5`,
 `Faltan pocos días y la lista de pendientes crece. Antes de correr, reposa: tu esperanza no depende de que todo salga perfecto, sino de Dios.`,
 `Puedes descansar en Dios, él cuida de ti.`,`Apaga todas las luces por 2 minutos, cierra los ojos y ora en silencio.`,
 `Rest in God`,`My soul, wait thou only upon God; for my expectation is from him.`,`Psalm 62:5`,
 `A few days left and the to-do list keeps growing. Before running, rest: your hope does not depend on everything going perfectly, but on God.`,
 `You can rest in God, He takes care of you.`,`Turn off all lights for 2 minutes, close your eyes and pray in silence.`],
// 19
[`Confía sin ver todo`,`Fíate de Jehová de todo tu corazón, y no te apoyes en tu propia prudencia. Reconócelo en todos tus caminos, y él enderezará tus veredas.`,`Proverbios 3:5-6`,
 `María y José no tenían el plan completo, solo el siguiente paso. A veces la fe es exactamente eso: dar el paso que sí ves, confiando en el que no.`,
 `No hace falta saberlo todo. ¡Confía en Dios paso a paso!`,`Hoy da un paso concreto en algo que has estado posponiendo, y pídele a Dios ayuda.`,
 `Trust without seeing it all`,`Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.`,`Proverbs 3:5-6`,
 `Mary and Joseph did not have the full plan, only the next step. Sometimes faith is exactly that: taking the step you see, trusting the one you do not.`,
 `You do not need to know everything. Trust God step by step!`,`Take one concrete step today on something you have been putting off, and ask God for help.`],
// 20
[`Pastores en la noche`,`Había pastores en la misma región, que velaban y guardaban las vigilias de la noche sobre su rebaño.`,`Lucas 2:8`,
 `La noticia más grande llegó primero a gente sencilla que trabajaba de noche. Dios se acerca a quienes sirven sin reflectores, y también a ti.`,
 `Los primeros en saber que Jesús nació fueron unos pastores. ¡Dios ama a todos!`,`Agradece a alguien que trabaja de noche o en días festivos: policías, doctores, repartidores.`,
 `Shepherds in the night`,`And there were in the same country shepherds abiding in the field, keeping watch over their flock by night.`,`Luke 2:8`,
 `The greatest news reached ordinary people working at night first. God draws near to those who serve without spotlights, and to you.`,
 `The first to hear Jesus was born were shepherds. God loves everyone!`,`Thank someone who works at night or on holidays: police, doctors, delivery people.`],
// 21
[`Tanto amor`,`Porque de tal manera amó Dios al mundo, que ha dado a su Hijo unigénito, para que todo aquel que en él cree, no se pierda, mas tenga vida eterna.`,`Juan 3:16`,
 `La Navidad es el regalo que Dios dio primero. Antes de cualquier lista de regalos, está la razón de todo: “de tal manera amó”.`,
 `¡Dios nos dio su mejor regalo: Jesús!`,`Piensa en un regalo que no se compra: tiempo, perdón, una visita. Regálaselo a alguien hoy.`,
 `So much love`,`For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.`,`John 3:16`,
 `Christmas is the gift God gave first. Before any gift list comes the reason for it all: “so loved.”`,
 `God gave us His best gift: Jesus!`,`Think of a gift that cannot be bought: time, forgiveness, a visit. Give it to someone today.`],
// 22
[`Así se mostró su amor`,`En esto se mostró el amor de Dios para con nosotros, en que Dios envió a su Hijo unigénito al mundo, para que vivamos por él.`,`1 Juan 4:9`,
 `El amor de Dios no se queda en palabras: se hizo carne, nació, lloró de bebé y creció. Un amor que se involucra, no uno que observa.`,
 `Dios nos mostró su amor enviando a Jesús.`,`Muestra amor con hechos: ayuda a poner la mesa o a lavar los trastes sin quejarte.`,
 `This is how love showed up`,`In this was manifested the love of God toward us, because that God sent his only begotten Son into the world, that we might live through him.`,`1 John 4:9`,
 `God's love does not stay in words: it took flesh, was born, cried as a baby, and grew. A love that gets involved, not one that watches.`,
 `God showed us His love by sending Jesus.`,`Show love with actions: help set the table or wash dishes without complaining.`],
// 23
[`Nada imposible`,`Porque nada hay imposible para Dios.`,`Lucas 1:37`,
 `Si hay algo en tu vida que ya diste por imposible (una relación, una salud, un trabajo), hoy el versículo te invita a volver a pedirlo.`,
 `¡Para Dios todo es posible!`,`Ora hoy por algo que te parece imposible y escríbelo para ver cómo Dios responde.`,
 `Nothing impossible`,`For with God nothing shall be impossible.`,`Luke 1:37`,
 `If there is something in your life you wrote off as impossible (a relationship, health, a job), today's verse invites you to ask again.`,
 `With God everything is possible!`,`Pray today about something that seems impossible and write it down to see how God answers.`],
// 24
[`Noche de paz`,`Aconteció que estando ellos allí, se cumplieron los días de su alumbramiento. Y dio a luz a su hijo primogénito, y lo envolvió en pañales, y lo acostó en un pesebre, porque no había lugar para ellos en el mesón.`,`Lucas 2:6-7`,
 `No había lugar, y Dios nació igual. Esta noche, si tu casa o tu corazón no están perfectos, recuerda: Jesús llega justo a lo imperfecto.`,
 `Jesús nació en un pesebre sencillo. ¡Esta noche es muy especial!`,`Antes de dormir, den gracias en familia por una cosa de este año y lean juntos Lucas 2.`,
 `Silent night`,`And so it was, that, while they were there, the days were accomplished that she should be delivered. And she brought forth her firstborn son, and wrapped him in swaddling clothes, and laid him in a manger; because there was no room for them in the inn.`,`Luke 2:6-7`,
 `There was no room, and God was born anyway. Tonight, if your home or your heart is not perfect, remember: Jesus arrives right into the imperfect.`,
 `Jesus was born in a simple manger. Tonight is very special!`,`Before bed, thank God together for one thing from this year and read Luke 2 aloud.`],
// 25 — Navidad
[`¡Feliz Navidad!`,`Pero el ángel les dijo: No temáis; porque he aquí os doy nuevas de gran gozo, que será para todo el pueblo: que os ha nacido hoy, en la ciudad de David, un Salvador, que es Cristo el Señor.`,`Lucas 2:10-11`,
 `Hoy se cumple la espera. “Gran gozo para todo el pueblo”: para ti, tu familia y quien hoy esté solo. Que este día no termine sin que se lo compartas a alguien.`,
 `¡Jesús nació hoy! ¡Es el mejor regalo del mundo! 🎄`,`Llama o escribe a alguien que quizá esté solo hoy y dile “Feliz Navidad, Dios te ama”.`,
 `Merry Christmas!`,`And the angel said unto them, Fear not: for, behold, I bring you good tidings of great joy, which shall be to all people. For unto you is born this day in the city of David a Saviour, which is Christ the Lord.`,`Luke 2:10-11`,
 `Today the waiting is fulfilled. “Great joy for all people”: for you, your family and anyone who is alone today. Do not let today end without sharing it with someone.`,
 `Jesus was born today! The best gift in the world! 🎄`,`Call or message someone who may be alone today and say “Merry Christmas, God loves you.”`],
// 26 — Reyes
[`Los Reyes Magos`,`Y al entrar en la casa, vieron al niño con su madre María, y postrándose, lo adoraron; y abriendo sus tesoros, le ofrecieron presentes: oro, incienso y mirra.`,`Mateo 2:11`,
 `Los magos viajaron lejos para adorar. Oro, incienso y mirra eran lo mejor que tenían. ¿Qué es lo mejor que puedes ofrecerle a Jesús en este año nuevo?`,
 `Los Reyes Magos siguieron una estrella y le llevaron regalos a Jesús. ⭐`,`Escribe una intención para el nuevo año y ofrécesela a Dios como tu regalo de Reyes.`,
 `The Wise Men`,`And when they were come into the house, they saw the young child with Mary his mother, and fell down, and worshipped him: and when they had opened their treasures, they presented unto him gifts; gold and frankincense and myrrh.`,`Matthew 2:11`,
 `The wise men traveled far to worship. Gold, frankincense and myrrh were the best they had. What is the best you can offer Jesus in this new year?`,
 `The Wise Men followed a star and brought gifts to Jesus. ⭐`,`Write one intention for the new year and offer it to God as your Epiphany gift.`],
];

const ADVENT = { es:[], en:[] };
ADV_ROWS.forEach((r,i)=>{
  ADVENT.es.push({ n:i, t:r[0], v:r[1], r:r[2], x:r[3], k:r[4], a:r[5] });
  ADVENT.en.push({ n:i, t:r[6], v:r[7], r:r[8], x:r[9], k:r[10], a:r[11] });
});

// Fecha en que se abre cada puerta (hora local del usuario). 0–23 = 1–24 dic, 24 = 25 dic, 25 = 6 ene del año siguiente.
function adventUnlockDate(n, adventYear){
  if(n<=24) return new Date(adventYear, 11, n+1); // 0-23 = 1-24 dic; 24 = 25 dic
  return new Date(adventYear+1, 0, 6);
}
