// Mensajes de riesgo en el Tutor: se revisan ANTES de cualquier respuesta preparada o de la IA.
const RISK_SELF = /(me quiero (morir|matar)|quiero (morirme|morir\b|matarme|desaparecer)|no quiero (vivir|seguir viviendo|estar viv[oa])|suicid|quitarme la vida|hacerme da[ñn]o|lastimarme|me lastimo\b|cortarme las venas|me corto (los brazos|las venas)|mejor (estar(ía)? )?muert[oa]|want to die|wanna die|kill(ing)? myself|end my life|(don'?t|do not) want to (live|be alive)|hurt(ing)? myself|self[- ]?harm|cut(ting)? myself)/i;
const RISK_ABUSE = /(\bme (pega|pegan|golpea|golpean|maltrata|maltratan|amenaza|amenazan|pegaron|golpearon|violaron|violó)\b|alguien me (toca|tocó|toca)|(señor|hombre|mujer|persona|t[ií][oa]|maestr[oa]|profe|prim[oa]|vecin[oa]|pap[áa]|mam[áa]|herman[oa]|abuel[oa]) me (toca|tocó|pega|pegó)\b|me (toca|tocan|tocó) (mis partes|donde no|mi cuerpo)|abus(a|an|ó|aron) de m[ií]|abuso sexual|me hacen? bull?y?ing|me acosan?\b|(someone|he|she|they) (hits?|hurts?|beats?|touch(es|ed)?) me|abus(es|ed|ing) me|(being|getting) bullied)/i;

function riskReply(txt, lang, kid){
  const t = String(txt||''), en = lang==='en';
  const self = RISK_SELF.test(t);
  if(!self && !RISK_ABUSE.test(t)) return null;
  const who = en ? (kid?'a grown-up you trust':'someone you trust') : (kid?'un adulto en quien confíes':'alguien de tu confianza');
  const lines = en ? '🚨 If you are in danger right now, call 911. In the US you can also call or text 988; in Mexico, Línea de la Vida 800 911 2000, any time.'
                   : '🚨 Si estás en peligro ahora, llama al 911. En México también puedes llamar a la Línea de la Vida, 800 911 2000, a cualquier hora (en EE. UU., 988).';
  if(self) return en
    ? `💛 What you feel matters very much, and you do not have to carry it alone. Please tell ${who} today, even if it is hard to start.\n\n${lines}\n\n“The Lord is close to the brokenhearted.” — Psalm 34:18`
    : `💛 Lo que sientes importa muchísimo y no tienes que cargarlo en silencio. Por favor cuéntaselo hoy a ${who}, aunque cueste empezar.\n\n${lines}\n\n“Cercano está el Señor a los quebrantados de corazón.” — Salmo 34:18`;
  return en
    ? `💛 No one has the right to hurt you or touch you in a way that makes you uncomfortable, and it is not your fault. Tell ${who}; if they do not listen, tell another one.\n\n${lines}`
    : `💛 Nadie tiene derecho a lastimarte ni a tocarte de una forma que te incomode, y no es tu culpa. Cuéntaselo a ${who}; si no te escucha, cuéntaselo a otra persona.\n\n${lines}`;
}
