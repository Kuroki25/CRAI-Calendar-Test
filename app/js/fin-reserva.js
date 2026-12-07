/* CRAI Reserva · Aviso de fin de reserva y Encuesta de experiencia del servicio de reserva de espacios.
 * - Aviso «¡Tu reserva está por finalizar!» 10 minutos antes del final (una vez por reserva).
 * - Encuesta de 9 preguntas en 3 pasos, vinculada a una reserva terminada del propio usuario;
 *   una sola evaluación por reserva (clave fija fr-<código>), pendientes recuperables.
 * - Panel «Resultados de experiencia - Reservas CRAI» para el personal autorizado.
 * Usa las reservas (S.mis / allItems), la ocupación (release), el historial (patchItem) y
 * las respuestas de encuestas existentes (respuestas/{uid}); no cambia el proceso de reserva. */
(function(){
'use strict';
const ENC_ID='enc-fin-reserva',AVISO_MIN=10,VENTANA_POPUP_H=24,POSPONER_MIN=30,PEND_DIAS=60;
const P={
 reloj:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M5 4 2.5 6.5M19 4l2.5 2.5"/>',
 estrella:'<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.9 6.6 19.7l1.1-6.1-4.5-4.2 6.1-.8z"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',ok:'<path d="m5 12.5 4.2 4.2L19 7"/>',
 campana:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
 salida:'<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
 pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 descarga:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
 formulario:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="m8.5 13 2.3 2.3 4.7-4.8"/>',
 semestre:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/>'
};
const ui=(n,c='')=>`<svg class="fr-i ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;

/* ---------- espacios y preguntas ---------- */
const ESPACIOS=[['c-sala-lectura','Sala de lectura',1],['c-sala-cap','Sala de capacitaciones',2],['c-sala-grupal','Sala de estudio en grupo',2],['c-cubiculo','Cubículos individuales',2],['c-puesto-pc','Computadores',2],['c-zona-gamer','Zona Gamer / Videojuegos',3],['c-zona-av','Zona Audiovisual',3],['c-zona-cine','Zona de Películas',3],['c-digicampus','Sala Digicampus',3]];
const espLabel=([,n,p])=>`${n} – Piso ${p}`;
const espDeCat=cid=>ESPACIOS.find(e=>e[0]===cid);
const espDeLabel=l=>ESPACIOS.find(e=>espLabel(e)===l);
const ESTADO=[[1,'Muy malo'],[2,'Malo'],[3,'Regular'],[4,'Bueno'],[5,'Excelente']];
const FACIL=[[1,'Muy difícil'],[2,'Difícil'],[3,'Regular'],[4,'Fácil'],[5,'Muy fácil']];
const ATEN=[[1,'Muy mala'],[2,'Mala'],[3,'Regular'],[4,'Buena'],[5,'Excelente']];
const SATIS=[[1,'Muy insatisfecho'],[2,'Insatisfecho'],[3,'Neutral'],[4,'Satisfecho'],[5,'Muy satisfecho']];
const RECUR=['Sí, completamente','Sí, parcialmente','No','No aplica'];
const TIEMPO=['Sí, fue suficiente','Fue parcialmente suficiente','No fue suficiente'];
const SIN_AT='No recibí atención del personal';
const MEJORAS=['Mobiliario y comodidad','Limpieza y orden','Equipos y recursos tecnológicos','Conectividad a internet','Iluminación y ventilación','Disponibilidad de horarios','Facilidad del proceso de reserva','Atención del personal','Capacidad del espacio','No tengo recomendaciones','Otro'];
const PASOS=['Identificación del espacio','Evaluación de la experiencia','Opiniones y oportunidades de mejora'];

/* definición de la encuesta (se guarda en «encuestas»; las preguntas de la versión anterior quedan inactivas) */
const PREG_V2=[
 {id:'p1',numero:1,seccionId:'r1',texto:'¿Qué espacio utilizaste?',tipo:'unica',opciones:ESPACIOS.map(espLabel),requerida:true,activa:true,indicador:null},
 {id:'p2',numero:2,seccionId:'r2',texto:'¿Cómo calificas el estado y las condiciones del espacio que utilizaste?',tipo:'servicio',opciones:[],requerida:true,activa:true,indicador:null},
 {id:'p3',numero:3,seccionId:'r2',texto:'¿El espacio contaba con los recursos, mobiliario y equipos necesarios para desarrollar tu actividad?',tipo:'unica',opciones:RECUR,requerida:true,activa:true,indicador:null},
 {id:'p4',numero:4,seccionId:'r2',texto:'¿Cómo calificas la facilidad para realizar la reserva y acceder al espacio?',tipo:'ces',escala:5,opciones:[],requerida:true,activa:true,indicador:'ces'},
 {id:'p5',numero:5,seccionId:'r2',texto:'¿El tiempo asignado para utilizar el espacio fue suficiente para realizar tu actividad?',tipo:'unica',opciones:TIEMPO,requerida:true,activa:true,indicador:null},
 {id:'p6',numero:6,seccionId:'r2',texto:'¿Cómo calificas la atención recibida durante el proceso de entrega y uso del espacio?',tipo:'unica',opciones:[...ATEN.map(a=>a[1]),SIN_AT],requerida:true,activa:true,indicador:null},
 {id:'p7',numero:7,seccionId:'r2',texto:'En general, ¿qué tan satisfecho estás con tu experiencia en el espacio reservado?',tipo:'csat',opciones:[],requerida:true,activa:true,indicador:'csat'},
 {id:'p8',numero:8,seccionId:'r3',texto:'¿Qué aspecto consideras que debemos mejorar en este espacio?',tipo:'multiple',opciones:MEJORAS,requerida:false,activa:true,indicador:null},
 {id:'p8_otro',numero:8,seccionId:'r3',texto:'¿Qué otro aspecto?',tipo:'abierta',opciones:[],requerida:false,activa:true,indicador:null,cond:{q:'p8',vals:['Otro']},sub:true},
 {id:'p9',numero:9,seccionId:'r3',texto:'Déjanos un comentario o sugerencia sobre tu experiencia.',tipo:'larga',opciones:[],requerida:false,activa:true,indicador:null,placeholder:'Cuéntanos qué te gustó o qué podemos mejorar'}];
const DEF_BASE={titulo:'Encuesta de experiencia del servicio de reserva de espacios',descripcion:'Se ofrece automáticamente al terminar cada reserva de espacios del CRAI. Una evaluación por reserva.',estado:'publicada',automatica:'fin-reserva',identificacion:'confidencial',inicio:'2026-12-01',fin:'',orden:0,plantilla:false,poblacion:[],eliminado:false,versionPreguntas:'2026-12-v2',
 servicioIds:['s-salas','s-lectura','s-cubiculos','s-equipos','s-digicampus','s-gamer','s-zav','s-cine'],
 secciones:PASOS.map((t,i)=>({id:'r'+(i+1),titulo:t}))};
window.CRAI_ENC_FIN_RESERVA_V2=(prev)=>{const viejas=(prev?.preguntas||[]).filter(q=>!/^p\d/.test(q.id)).map(q=>({...q,activa:false,version:'anterior'}));return{...(prev||{}),...DEF_BASE,preguntas:[...PREG_V2,...viejas],creado:prev?.creado||'2026-12-04T00:00:00.000Z'}};
window.CRAI_ENC_FIN_RESERVA=window.CRAI_ENC_FIN_RESERVA_V2(null);

/* ---------- hora del servidor ---------- */
let offset=0,sincronizado=false;
async function sincronizar(){try{const t0=Date.now();const r=await fetch(location.href.split('#')[0],{method:'HEAD',cache:'no-store'});const t1=Date.now();const d=Date.parse(r.headers.get('date')||'');if(!isNaN(d)){offset=d+500-(t0+t1)/2;sincronizado=true}}catch(_){}}
const ahora=()=>Date.now()+offset;
const msDe=(fecha,min)=>parseD(fecha).getTime()+min*60000;

/* ---------- estado local ---------- */
const ls={get(k){try{return localStorage.getItem(k)}catch(_){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(_){}},del(k){try{localStorage.removeItem(k)}catch(_){}}};
const mostrados=new Set(),posponer={},enCurso=new Set(),cerradasSesion=new Set();
const avisoYa=(code,x)=>mostrados.has(code)||!!x.avisoFin||ls.get('crai-aviso-fin-'+code)==='1';
const evaluacionDe=code=>{const r=(S.x?.respMias||{})['fr-'+code];if(r&&r.completa)return r;return Object.values(S.x?.respMias||{}).find(r=>r.reservaId===code&&r.completa)};
const pospuesta=code=>(posponer[code]||+ls.get('crai-eval-posp-'+code)||0)>ahora();
const ESTADOS_AVISO=['confirmada','en_curso'],ESTADOS_EVAL=['confirmada','en_curso','finalizada'];
const misReservas=()=>Object.entries(S.mis||{}).map(([code,x])=>({...x,codigo:x.codigo||code}));
const abierto=()=>!!document.querySelector('dialog[open]');
/* fin efectivo: hora registrada de finalización, o la salida registrada si fue antes */
const finDe=x=>{const f=msDe(x.fecha,x.fin);const c=x.estado==='finalizada'&&x.checkout?.t?Date.parse(x.checkout.t):NaN;return isNaN(c)?f:Math.min(f,c)};
/* una reserva genera encuesta si fue aprobada/confirmada, no se canceló ni se marcó inasistencia, y ya terminó */
const terminada=(x,t)=>ESTADOS_EVAL.includes(x.estado)&&(x.estado==='finalizada'||t>=msDe(x.fecha,x.fin));
function pendientes(t=ahora()){return misReservas().filter(x=>terminada(x,t)&&t-finDe(x)<PEND_DIAS*864e5&&!evaluacionDe(x.codigo)).sort((a,b)=>finDe(b)-finDe(a))}

/* ---------- motor ---------- */
const arranque=Date.now();let autoMostrada=false; /* la invitación automática aparece una vez por visita; el resto queda en la lista de pendientes */
function tick(){
  if(!S.uid||!S.mis)return;const t=ahora();
  for(const x of misReservas()){if(!ESTADOS_AVISO.includes(x.estado))continue;const ini=msDe(x.fecha,x.ini),fin=msDe(x.fecha,x.fin);
    if(t>=Math.max(ini,fin-AVISO_MIN*60000)&&t<fin&&!avisoYa(x.codigo,x)){if(!abierto())abrirAviso(x);break}}
  if(autoMostrada||abierto()||Date.now()-arranque<4000||!S.x?.respMias)return;
  const p=pendientes(t).find(x=>t-finDe(x)<VENTANA_POPUP_H*3600000&&!pospuesta(x.codigo)&&!cerradasSesion.has(x.codigo)&&!enCurso.has(x.codigo));
  if(p){autoMostrada=true;abrirEvaluacion(p)}
}

/* ---------- aviso de 10 minutos ---------- */
let cuenta=null;
function abrirAviso(x){
  const code=x.codigo;mostrados.add(code);ls.set('crai-aviso-fin-'+code,'1');
  S.db.doc('reservas/'+S.uid).update({items:{[code]:{avisoFin:new Date(ahora()).toISOString()}}}).catch(()=>{});
  const r=get('recursos',x.recursoId)||{nombre:'Tu espacio'};const fin=msDe(x.fecha,x.fin);
  const d=dlg('frAviso','fr fr-aviso');d.setAttribute('aria-labelledby','frAT');d.setAttribute('aria-describedby','frAM');
  d.innerHTML=`<div class="fr-in"><header class="fr-ah"><span class="fr-ai">${ui('reloj')}</span><div><p class="fr-k">Aviso de fin de reserva</p><h2 id="frAT">¡Tu reserva está por finalizar!</h2></div></header>
   <div class="fr-ab"><div class="fr-cd" role="timer" aria-label="Tiempo restante"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="fr-cd-bg"/><circle cx="60" cy="60" r="52" class="fr-cd-fg" id="frRing"/></svg><div><b id="frCd">10:00</b><small>restantes</small></div></div>
    <div class="fr-at"><p id="frAM">Te informamos que faltan 10 minutos para finalizar tu reserva en el CRAI. Te invitamos a organizar tus actividades, guardar tus elementos personales y dejar el espacio limpio y ordenado para los siguientes usuarios.</p><p class="fr-ctx"><b>${esc(r.nombre)}</b> · termina a las <b>${hm(x.fin)}</b> · ${esc(fCorta(x.fecha))}</p></div></div>
   <footer class="fr-af"><button type="button" class="btn fr-fin" id="frFin">${ui('salida')}Finalizar mi uso</button><button type="button" class="btn fr-okb" id="frOk">Entendido</button></footer></div>`;
  const C=2*Math.PI*52,ring=d.querySelector('#frRing');ring.style.strokeDasharray=C;
  const parar=()=>{if(cuenta){clearInterval(cuenta);cuenta=null}};
  const pinta=()=>{const rest=Math.max(0,fin-ahora());const m=Math.floor(rest/60000),s=Math.floor(rest%60000/1000);
    d.querySelector('#frCd').textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;ring.style.strokeDashoffset=C*(1-Math.min(1,rest/(AVISO_MIN*60000)));
    if(rest<=0){parar();d.close();tick()}};
  parar();pinta();cuenta=setInterval(pinta,1000);d.onclose=parar;
  d.querySelector('#frOk').onclick=()=>d.close();
  d.querySelector('#frFin').onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='Registrando…';
    try{await finalizarUso(x);parar();d.close();toast('Registramos el fin de tu uso. El espacio queda libre para otras personas.');abrirEvaluacion({...x,estado:'finalizada',checkout:{t:new Date(ahora()).toISOString()}})}
    catch(err){b.disabled=false;b.innerHTML=`${ui('salida')}Finalizar mi uso`;toast(err?.message||'No fue posible registrar el fin de tu uso. Inténtalo de nuevo.')}};
  d.showModal();d.querySelector('#frOk').focus();
  notificar('¡Tu reserva está por finalizar!',`Faltan ${AVISO_MIN} minutos para terminar tu reserva en ${r.nombre} (${hm(x.fin)}).`,code);
}
async function finalizarUso(x){
  const code=x.codigo,desde=Math.ceil(((ahora()-parseD(x.fecha).getTime())/60000)/BASE)*BASE;
  if(x.fecha===hoy()&&desde<x.fin)await release(x.recursoId,x.fecha,code,desde);
  await patchItem(S.uid,code,{estado:'finalizada',checkout:{t:new Date(ahora()).toISOString(),por:S.uid,obs:'El usuario finalizó su uso desde el aviso de fin de reserva.'}},'Uso finalizado por el usuario');
}
const puedeNotif=()=>{try{return'Notification'in window&&window.isSecureContext}catch(_){return false}};
function notificar(titulo,cuerpo,tag){try{if(puedeNotif()&&Notification.permission==='granted'&&document.visibilityState!=='visible')new Notification(titulo,{body:cuerpo,tag:'crai-'+tag})}catch(_){}}
async function pedirPermiso(b){try{const p=await Notification.requestPermission();b.outerHTML=p==='granted'?`<p class="fr-nok">${ui('ok')}Te avisaremos también con una notificación del navegador.</p>`:'<p class="note">No se activaron las notificaciones del navegador; el aviso seguirá apareciendo dentro de la plataforma.</p>'}catch(_){b.remove()}}

/* ---------- encuesta de experiencia (3 pasos) ---------- */
function abrirEvaluacion(x){
  const code=x.codigo;if(evaluacionDe(code)){toast('Esta reserva ya tiene una evaluación registrada.');return}if(enCurso.has(code))return;
  if(x.uid&&x.uid!==S.uid)return; /* solo reservas propias */
  const r=get('recursos',x.recursoId)||{nombre:'Espacio del CRAI'};const esp=espDeCat(r.categoriaId);
  const kDraft='crai-eval-borrador-'+code;let A={};try{A=JSON.parse(ls.get(kDraft)||'{}')||{}}catch(_){A={}}
  if(esp)A.p1=espLabel(esp);
  let paso=0;
  const d=dlg('frEval','fr fr-eval');d.setAttribute('aria-labelledby','frET');d.setAttribute('aria-describedby','frEM');
  const guardaBorrador=()=>ls.set(kDraft,JSON.stringify(A));
  const escala=(id,ops,estrella)=>`<div class="fr-scale${estrella?' star':''}" role="radiogroup">${ops.map(([v,l])=>`<label${estrella?` title="${esc(l)}"`:''}><input type="radio" name="${id}" value="${v}"${+A[id]===v?' checked':''} aria-label="${v} · ${esc(l)}"><span>${estrella?ui('estrella'):`<b>${v}</b>`}<small>${esc(l)}</small></span></label>`).join('')}</div>`;
  const pills=(id,ops)=>`<div class="fr-ops" role="radiogroup">${ops.map(o=>`<label><input type="radio" name="${id}" value="${esc(o)}"${A[id]===o?' checked':''}><span>${esc(o)}</span></label>`).join('')}</div>`;
  const qh=(n,t,req,ayuda)=>`<div class="fr-qh"><span class="fr-qn">Pregunta ${n}</span><h3 id="frQ${n}">${esc(t)}${req?' <span class="fr-req" aria-label="obligatoria">*</span>':' <em>(opcional)</em>'}</h3>${ayuda?`<p class="fr-help">${esc(ayuda)}</p>`:''}</div>`;
  const pinta=foco=>{
    const prog=`<div class="fr-prog"><div class="fr-pl"><span>Paso ${paso+1} de 3 · ${PASOS[paso]}</span></div><ol>${PASOS.map((p,k)=>`<li class="${k<paso?'ok':k===paso?'on':''}"><span>${k<paso?ui('ok'):k+1}</span><em>${esc(p)}</em></li>`).join('')}</ol></div>`;
    let body='';
    if(paso===0){body=`<section class="fr-q" data-q="p1" aria-labelledby="frQ1">${qh(1,'¿Qué espacio utilizaste?',true)}
      ${esp?`<div class="fr-esp">${ui('pin')}<div><b>${esc(espLabel(esp))}</b><span>${esc(r.nombre)} · ${esc(cap(fCorta(x.fecha)))}, ${hm(x.ini)} a ${hm(x.fin)}</span><small>Lo tomamos de tu reserva ${esc(code)}; no necesitas seleccionarlo.</small></div></div>`
       :`<div class="fr-list" role="radiogroup">${ESPACIOS.map(e=>`<label><input type="radio" name="p1" value="${esc(espLabel(e))}"${A.p1===espLabel(e)?' checked':''}><span>${esc(espLabel(e))}</span></label>`).join('')}</div>`}<p class="fr-err" hidden></p></section>`}
    else if(paso===1){body=`
      <section class="fr-q" data-q="p2" aria-labelledby="frQ2">${qh(2,'¿Cómo calificas el estado y las condiciones del espacio que utilizaste?',true)}${escala('p2',ESTADO,true)}<p class="fr-err" hidden></p></section>
      <section class="fr-q" data-q="p3" aria-labelledby="frQ3">${qh(3,'¿El espacio contaba con los recursos, mobiliario y equipos necesarios para desarrollar tu actividad?',true)}${pills('p3',RECUR)}<p class="fr-err" hidden></p></section>
      <section class="fr-q" data-q="p4" aria-labelledby="frQ4">${qh(4,'¿Cómo calificas la facilidad para realizar la reserva y acceder al espacio?',true)}${escala('p4',FACIL)}<p class="fr-err" hidden></p></section>
      <section class="fr-q" data-q="p5" aria-labelledby="frQ5">${qh(5,'¿El tiempo asignado para utilizar el espacio fue suficiente para realizar tu actividad?',true)}${pills('p5',TIEMPO)}<p class="fr-err" hidden></p></section>
      <section class="fr-q" data-q="p6" aria-labelledby="frQ6">${qh(6,'¿Cómo calificas la atención recibida durante el proceso de entrega y uso del espacio?',true)}${escala('p6',ATEN,true)}<div class="fr-ops fr-na"><label><input type="radio" name="p6" value="${SIN_AT}"${A.p6===SIN_AT?' checked':''}><span>${SIN_AT}</span></label></div><p class="fr-err" hidden></p></section>
      <section class="fr-q fr-q7" data-q="p7" aria-labelledby="frQ7">${qh(7,'En general, ¿qué tan satisfecho estás con tu experiencia en el espacio reservado?',true)}${escala('p7',SATIS,true)}<p class="fr-err" hidden></p></section>`}
    else{const sel=Array.isArray(A.p8)?A.p8:[];body=`
      <section class="fr-q" data-q="p8" aria-labelledby="frQ8">${qh(8,'¿Qué aspecto consideras que debemos mejorar en este espacio?',false,'Puedes seleccionar varias opciones.')}<div class="fr-chk">${MEJORAS.map(o=>`<label><input type="checkbox" name="p8" value="${esc(o)}"${sel.includes(o)?' checked':''}><span>${esc(o)}</span></label>`).join('')}</div>
       <div class="fr-sub"${sel.includes('Otro')?'':' hidden'}><label><span>¿Qué otro aspecto? *</span><input type="text" name="p8_otro" maxlength="200" value="${esc(A.p8_otro||'')}"></label></div><p class="fr-err" hidden></p></section>
      <section class="fr-q" data-q="p9" aria-labelledby="frQ9">${qh(9,'Déjanos un comentario o sugerencia sobre tu experiencia.',false)}<textarea name="p9" rows="4" maxlength="1500" placeholder="Cuéntanos qué te gustó o qué podemos mejorar">${esc(A.p9||'')}</textarea></section>`}
    d.innerHTML=`<form method="dialog" class="fr-in" novalidate>
     <header class="fr-eh"><div><p class="fr-k">Encuesta de experiencia del servicio de reserva de espacios</p><h2 id="frET">¿Cómo fue tu experiencia en el CRAI?</h2><p id="frEM">Tu opinión es muy importante para nosotros. Ayúdanos a mejorar nuestros espacios y servicios.</p></div>
      <button type="button" class="fr-x" id="frEX" aria-label="Cerrar; la encuesta queda pendiente en Mis reservas y en Tu experiencia">${ui('x')}</button></header>
     ${prog}<div class="fr-eb" id="frEB"><div id="frEE" role="alert"></div>${body}</div>
     <footer class="fr-ef"><button type="button" class="btn" id="frPrev"${paso===0?' hidden':''}>Anterior</button><button type="button" class="btn fr-later" id="frLater">Recordarme más tarde</button>${paso<2?'<button type="submit" class="btn fr-send" id="frNext">Siguiente</button>':'<button type="submit" class="btn fr-send" id="frSend">Enviar evaluación</button>'}</footer></form>`;
    const f=d.querySelector('form');
    const leer=()=>{f.querySelectorAll('input[type=radio]:checked').forEach(i=>{A[i.name]=/^\d$/.test(i.value)?+i.value:i.value});
      if(paso===2){let v=[...f.querySelectorAll('[name=p8]:checked')].map(i=>i.value);A.p8=v;A.p8_otro=(f.querySelector('[name=p8_otro]')?.value||'').trim();A.p9=(f.querySelector('[name=p9]')?.value||'').trim();
        f.querySelector('.fr-sub').hidden=!v.includes('Otro')}guardaBorrador()};
    f.addEventListener('change',ev=>{const t=ev.target;
      if(t.name==='p8'){const no=f.querySelector('[name=p8][value="No tengo recomendaciones"]');if(t.value==='No tengo recomendaciones'&&t.checked)f.querySelectorAll('[name=p8]').forEach(i=>{if(i!==t)i.checked=false});else if(t.checked&&no)no.checked=false}
      leer();const s=t.closest('.fr-q');if(s){s.classList.remove('bad');s.querySelector('.fr-err').hidden=true}});
    f.addEventListener('input',ev=>{if(ev.target.matches('textarea,input[type=text]'))leer()});
    f.querySelectorAll('.fr-scale.star').forEach(g=>{const ls_=[...g.querySelectorAll('label')];const pintaS=n=>ls_.forEach((l,i)=>l.classList.toggle('on',i<n));const cur=()=>{const c=g.querySelector('input:checked');return c&&/^\d$/.test(c.value)?+c.value:0};
      ls_.forEach((l,i)=>{l.onmouseenter=()=>pintaS(i+1);l.onmouseleave=()=>pintaS(cur())});g.addEventListener('change',()=>pintaS(cur()));pintaS(cur())});
    d.querySelector('#frEX').onclick=()=>{cerradasSesion.add(code);d.close()};
    d.querySelector('#frLater').onclick=()=>{const v=ahora()+POSPONER_MIN*60000;posponer[code]=v;ls.set('crai-eval-posp-'+code,String(v));d.close();toast('Tu encuesta quedó pendiente. Puedes responderla desde Mis reservas o Tu experiencia.')};
    const prev=d.querySelector('#frPrev');if(prev)prev.onclick=()=>{leer();paso--;pinta(true)};
    f.onsubmit=async ev=>{ev.preventDefault();leer();const falt=validar(f,paso);
      if(falt.length){f.querySelector('#frEE').innerHTML=`<div class="err">Te falta responder ${falt.length===1?'la pregunta':'las preguntas'} ${falt.join(', ')}.</div>`;const s=f.querySelector('.fr-q.bad');if(s){s.scrollIntoView({block:'center',behavior:'smooth'});s.querySelector('input,textarea')?.focus({preventScroll:true})}return}
      if(paso<2){paso++;pinta(true);return}
      const b=d.querySelector('#frSend');b.disabled=true;b.textContent='Enviando…';enCurso.add(code);
      try{await guardar(x,A);ls.del(kDraft);ls.del('crai-eval-posp-'+code);
        d.querySelector('.fr-in').innerHTML=`<div class="fr-gracias" role="status"><span class="fr-gi">${ui('ok')}</span><h2 id="frET">¡Evaluación enviada con éxito!</h2><p>Gracias por tu opinión. Tu evaluación de <b>${esc(espLabel(espDeLabel(A.p1)||esp||['','Espacio',0]))}</b> nos ayuda a mejorar continuamente los espacios y servicios del CRAI.</p><p class="fr-gs" aria-label="${A.p7} de 5">${[1,2,3,4,5].map(n=>`<span class="${n<=A.p7?'on':''}">${ui('estrella')}</span>`).join('')}</p><button type="button" class="btn pri" id="frClose">Cerrar</button></div>`;
        d.querySelector('#frClose').onclick=()=>d.close();d.querySelector('#frClose').focus();refrescarVistas()}
      catch(err){enCurso.delete(code);b.disabled=false;b.textContent='Enviar evaluación';f.querySelector('#frEE').innerHTML=`<div class="err">${esc(err?.message||'No fue posible guardar tu evaluación. Inténtalo de nuevo.')}</div>`}};
    if(foco){const eb=d.querySelector('#frEB');eb.scrollTop=0;d.querySelector('.fr-pl')?.setAttribute('tabindex','-1');d.querySelector('.fr-pl')?.focus({preventScroll:true})}
  };
  const validar=(f,k)=>{const falt=[];const marca=(id,msg)=>{const s=f.querySelector(`[data-q="${id}"]`);if(!s)return;s.classList.add('bad');const e=s.querySelector('.fr-err');e.textContent=msg;e.hidden=false};
    const req=k===0?['p1']:k===1?['p2','p3','p4','p5','p6','p7']:[];
    req.forEach(id=>{if(A[id]==null||A[id]===''){falt.push(+id.slice(1));marca(id,'Esta pregunta es obligatoria.')}});
    if(k===2&&Array.isArray(A.p8)&&A.p8.includes('Otro')&&!A.p8_otro){falt.push(8);marca('p8','Escribe cuál es el otro aspecto, o desmarca «Otro».')}
    return falt};
  d.onclose=()=>{enCurso.delete(code)};
  pinta(false);d.showModal();d.querySelector('.fr-pl')?.setAttribute('tabindex','-1');
}
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;

/* guardado: una evaluación por reserva (clave fija) y solo en el registro del propio usuario */
async function guardar(x,A){
  const code=x.codigo,rid='fr-'+code,ref=S.db.doc('respuestas/'+S.uid);
  if(!S.mis||!S.mis[code])throw new Error('Solo puedes evaluar tus propias reservas.');
  const snap=await ref.get();const prev=snap.exists?(snap.data().items||{})[rid]:null;
  if(prev&&prev.completa)throw new Error('Esta reserva ya tiene una evaluación registrada. Solo se permite una por reserva.');
  /* validación de valores antes de guardar */
  const en=(v,l)=>l.includes(v);const num=v=>Number.isInteger(v)&&v>=1&&v<=5;
  if(!en(A.p1,ESPACIOS.map(espLabel))||!num(A.p2)||!en(A.p3,RECUR)||!num(A.p4)||!en(A.p5,TIEMPO)||!(num(A.p6)||A.p6===SIN_AT)||!num(A.p7))throw new Error('Revisa las respuestas: hay valores que no son válidos.');
  const mej=(Array.isArray(A.p8)?A.p8:[]).filter(v=>MEJORAS.includes(v));
  const r=get('recursos',x.recursoId)||{};const e=espDeLabel(A.p1);const now=new Date(ahora()).toISOString();const dt=x.datos||{};
  const resp={p1:A.p1,p2:A.p2,p3:A.p3,p4:A.p4,p5:A.p5,p6:A.p6===SIN_AT?SIN_AT:ATEN.find(a=>a[0]===A.p6)[1],p7:A.p7};
  if(mej.length)resp.p8=mej;if(mej.includes('Otro')&&A.p8_otro)resp.p8_otro=String(A.p8_otro).slice(0,200);if(A.p9)resp.p9=String(A.p9).slice(0,1500);
  const item={evaluacionId:rid,encuestaId:ENC_ID,servicioId:(typeof xServDeReserva==='function'?xServDeReserva(x):'')||'',origen:'fin-reserva',version:2,
    reservaId:code,usuarioId:S.uid,recursoId:x.recursoId,recurso:r.nombre||'',categoriaId:e?.[0]||r.categoriaId||'',espacio:e?.[1]||'',piso:e?.[2]??null,
    fechaReserva:x.fecha,horaInicio:hm(x.ini),horaFin:hm(x.fin),
    estadoEspacio:A.p2,recursosMobiliario:A.p3,facilidadReserva:A.p4,tiempoSuficiente:A.p5,atencion:A.p6===SIN_AT?null:A.p6,sinAtencion:A.p6===SIN_AT,satisfaccionGeneral:A.p7,
    aspectosMejorar:mej,otroAspecto:resp.p8_otro||'',comentario:resp.p9||'',
    respuestas:resp,completa:true,iniciada:now,finalizada:now,enviada:now,identificado:false,
    perfil:{tipoUsuarioId:dt.tipoUsuarioId||S.perfil?.tipoUsuarioId||''}};
  if(snap.exists)await ref.update({items:{[rid]:item}});else await ref.set({items:{[rid]:item}});
  if(S.x&&S.x.respMias)S.x.respMias[rid]=item;
}

/* ---------- utilidades ---------- */
function dlg(id,cls){let d=document.getElementById(id);if(d&&d.open)d.close();if(!d){d=document.createElement('dialog');d.id=id;document.body.appendChild(d)}d.className=cls;return d}
function refrescarVistas(){try{if(typeof renderMis==='function')renderMis()}catch(_){}try{if(S.route==='experiencia'&&typeof xListaEncuestas==='function')xListaEncuestas()}catch(_){}}
const estrellas=n=>`<span class="fr-stars-s" aria-label="${n} de 5">${[1,2,3,4,5].map(k=>`<span class="${k<=n?'on':''}">${ui('estrella')}</span>`).join('')}</span>`;

/* ---------- Mis reservas: evaluar o ver la evaluación ---------- */
if(typeof renderMis==='function'){const m0=renderMis;renderMis=function(){const x=m0.apply(this,arguments);try{marcarMis()}catch(_){}return x}}
function marcarMis(){
  const el=document.getElementById('mislist');if(!el)return;const t=ahora();
  el.querySelectorAll('article[data-code]').forEach(a=>{const code=a.dataset.code,x=S.mis[code];if(!x||a.querySelector('.fr-mis'))return;const acts=a.querySelector('.acts');if(!acts)return;
    const ev=evaluacionDe(code);
    if(ev){acts.insertAdjacentHTML('beforeend',`<span class="fr-mis fr-done" title="Evaluación enviada">${estrellas(ev.satisfaccionGeneral||ev.calificacion?.general||ev.respuestas?.q1||0)}</span>`);return}
    const xx={...x,codigo:code};
    if(terminada(xx,t)){acts.insertAdjacentHTML('beforeend',`<button type="button" class="btn sm fr-mis fr-cal">${ui('estrella')}Evaluar mi experiencia</button>`);a.querySelector('.fr-cal').onclick=()=>{delete posponer[code];cerradasSesion.delete(code);abrirEvaluacion(xx)}}
    else if(ESTADOS_AVISO.includes(x.estado)&&puedeNotif()&&Notification.permission==='default'){acts.insertAdjacentHTML('beforeend',`<button type="button" class="btn sm fr-mis fr-np">${ui('campana')}Avisarme también en el navegador</button>`);const b=a.querySelector('.fr-np');b.onclick=()=>pedirPermiso(b)}});
}
if(typeof confirmacion==='function'){const c0=confirmacion;confirmacion=function(it){const x=c0.apply(this,arguments);try{
  const db=document.querySelector('#drawer .db');if(db&&puedeNotif()&&Notification.permission==='default'){db.insertAdjacentHTML('beforeend',`<div class="fr-nbox">${ui('campana')}<div><b>Te avisaremos 10 minutos antes de terminar</b><p>El aviso aparece dentro de la plataforma. Si quieres, también puedes recibirlo como notificación del navegador.</p><button type="button" class="btn sm" id="frNP">Activar notificaciones del navegador</button></div></div>`);const b=document.getElementById('frNP');b.onclick=()=>pedirPermiso(b)}
  else if(db)db.insertAdjacentHTML('beforeend',`<p class="note">Te avisaremos dentro de la plataforma 10 minutos antes de terminar tu reserva y, al finalizar, te pediremos evaluar tu experiencia.</p>`)}catch(_){}return x}}

/* ---------- Tu experiencia: «Encuesta de experiencia del servicio de reserva de espacios» ---------- */
if(typeof xListaEncuestas==='function'){const l0=xListaEncuestas;xListaEncuestas=function(){const x=l0.apply(this,arguments);try{seccionExperiencia()}catch(_){}return x}}
if(typeof xEncAbierta==='function'){const e0=xEncAbierta;xEncAbierta=function(e){return e&&e.automatica?false:e0(e)}}
function seccionExperiencia(){
  const el=document.getElementById('xenc');if(!el)return;const page=el.parentElement;
  const h=page.querySelector('h2');if(h&&!h.dataset.fr){h.dataset.fr='1';h.textContent='Encuesta de experiencia del servicio de reserva de espacios';const p=h.nextElementSibling;if(p&&p.classList.contains('note'))p.textContent='Cuando termina una reserva, te pedimos evaluarla. Son 9 preguntas en 3 pasos y toma unos 2 minutos. Los resultados se analizan de forma agregada.'}
  if(!el.querySelector('.fr-xp')){
    const pend=S.uid?pendientes():[];const hechas=Object.values(S.x?.respMias||{}).filter(r=>r.encuestaId===ENC_ID&&r.completa).length;
    const card=x=>{const r=get('recursos',x.recursoId)||{nombre:'Espacio'};const e=espDeCat(r.categoriaId);return`<article class="ritem fr-pend" style="grid-template-columns:minmax(0,1fr) auto"><div><h3>${esc(e?espLabel(e):r.nombre)}</h3><p>${esc(r.nombre)} · ${esc(cap(fCorta(x.fecha)))}, ${hm(x.ini)} a ${hm(x.fin)} · Reserva ${esc(x.codigo)}</p><p><span class="st st-pendiente">Evaluación pendiente</span></p></div><div class="acts"><button type="button" class="btn pri" data-fr-ev="${esc(x.codigo)}">Evaluar</button></div></article>`};
    const html=`<div class="fr-xp">${pend.length?`<div class="rlist">${pend.map(card).join('')}</div>`:`<div class="empty"><b>No tienes reservas por evaluar</b>Cuando termine una de tus reservas, aquí aparecerá su encuesta. ${hechas?`Ya evaluaste ${hechas===1?'una reserva':hechas+' reservas'}. ¡Gracias!`:''}<a class="btn" href="#inicio" style="margin-top:10px">Reservar un espacio</a></div>`}</div>
      <h2 class="fr-otras">Otras encuestas del CRAI</h2>`;
    const ob=`<${pend.length?'button type="button"':'div'} class="fr-ob${pend.length?' fr-ob-act':''}" id="frOb"><span class="fr-obi">${ui('formulario')}</span><span><b>Diligenciar la valoración del servicio de reserva</b><small>(Obligatorio cada vez que utilices cualquiera de los servicios)</small></span>${pend.length?`<span class="fr-obn">${pend.length===1?'1 pendiente':pend.length+' pendientes'}</span>`:''}</${pend.length?'button':'div'}>`;
    el.insertAdjacentHTML('afterbegin',ob+html);
    const obb=el.querySelector('button#frOb');if(obb)obb.onclick=()=>{const x=pendientes()[0];if(x){cerradasSesion.delete(x.codigo);abrirEvaluacion(x)}};
    el.querySelectorAll('[data-fr-ev]').forEach(b=>b.onclick=()=>{const x=pendientes().find(p=>p.codigo===b.dataset.frEv);if(x){cerradasSesion.delete(x.codigo);abrirEvaluacion(x)}});
  }
  const ag=el.querySelector('a[href="#encuesta-enc-general"]'),cg=ag&&ag.closest('article');
  if(cg&&!cg.querySelector('.fr-ob')){const t=cg.querySelector('h3');if(t)t.insertAdjacentHTML('afterend',`<a class="fr-ob fr-ob-act fr-ob-gen" href="#encuesta-enc-general"><span class="fr-obi">${ui('semestre')}</span><span><b>Diligenciar «Encuesta de satisfacción general del CRAI-Biblioteca»</b><small>(1 vez al semestre)</small></span></a>`)}
}

/* ---------- panel: Resultados de experiencia - Reservas CRAI ---------- */
const TAB='xevalres';
if(typeof TABS!=='undefined'&&typeof xBody==='function'){
  const ex=TABS.find(t=>t[0]===TAB);const roles=typeof XAN!=='undefined'?XAN:['superadmin','admin','analista'];
  if(ex){ex[1]='Resultados de experiencia - Reservas CRAI';ex[2]=roles}else TABS.push([TAB,'Resultados de experiencia - Reservas CRAI',roles,'exp']);
  if(typeof XLEAD!=='undefined')XLEAD[TAB]='Evaluaciones que los usuarios envían al terminar sus reservas, por espacio y por piso. Solo para el personal autorizado; no muestra datos personales.';
  const b0=xBody;xBody=function(el,t){if(t!==TAB)return b0.apply(this,arguments);return panel(el)};
}
const F={desde:'',hasta:'',per:'',esp:'',piso:'',cal:'',est:''};
/* evaluaciones normalizadas (incluye la versión anterior de 6 preguntas) */
function evaluaciones(){const a=[];for(const[uid,it]of Object.entries(S.x?.resp||{}))for(const[id,r]of Object.entries(it||{})){if(!r||r.encuestaId!==ENC_ID||!r.completa)continue;
  const rec=get('recursos',r.recursoId);const e=espDeCat(r.categoriaId||rec?.categoriaId);
  a.push({id,uid,reservaId:r.reservaId,fecha:r.fechaReserva||'',ini:r.horaInicio||(r.horario?hm(r.horario.ini):''),fin:r.horaFin||(r.horario?hm(r.horario.fin):''),cat:e?.[0]||'',espacio:e?.[1]||r.espacio||'',piso:e?.[2]??r.piso??null,recurso:r.recurso||rec?.nombre||'',
    sat:r.satisfaccionGeneral??r.calificacion?.general??null,estado:r.estadoEspacio??r.calificacion?.limpieza??null,recursos:r.recursosMobiliario??null,facil:r.facilidadReserva??null,tiempo:r.tiempoSuficiente??null,
    aten:r.atencion??r.calificacion?.atencion??null,sinAt:!!r.sinAtencion,mejoras:r.aspectosMejorar||[],otro:r.otroAspecto||'',comentario:r.comentario||'',enviada:r.enviada||r.finalizada||'',version:r.version||1,demo:!!r.demo,tipo:r.perfil?.tipoUsuarioId||''})}
  return a}
function finalizadasTodas(){const t=ahora();return(typeof allItems==='function'?allItems():[]).filter(x=>terminada(x,t)).map(x=>{const r=get('recursos',x.recursoId);const e=espDeCat(r?.categoriaId);return{...x,cat:e?.[0]||'',espacio:e?.[1]||'',piso:e?.[2]??null,recurso:r?.nombre||''}})}
const avg=a=>{const n=a.filter(v=>typeof v==='number');return n.length?n.reduce((x,y)=>x+y,0)/n.length:null};
const pctOk=a=>{const n=a.filter(v=>typeof v==='number');return n.length?100*n.filter(v=>v>=4).length/n.length:null};
const f1=v=>v==null?'—':(Math.round(v*10)/10).toLocaleString('es-CO'),pc=v=>v==null?'—':Math.round(v)+'%';
function periodo(k){const h=hoy(),y=new Date().getFullYear();return({'7':[addDays(h,-6),h],'30':[addDays(h,-29),h],'90':[addDays(h,-89),h],s1:[`${y}-01-01`,`${y}-06-30`],s2:[`${y}-07-01`,`${y}-12-31`],anio:[`${y}-01-01`,`${y}-12-31`]})[k]}
function panel(el){
  if(!F.desde){F.desde=addDays(hoy(),-29);F.hasta=hoy()}
  const okF=x=>x.fecha>=F.desde&&x.fecha<=F.hasta&&(!F.esp||x.cat===F.esp)&&(!F.piso||String(x.piso)===F.piso);
  const EVt=evaluaciones().filter(okF);
  const okCal=e=>!F.cal||(F.cal==='sat'?e.sat>=4:F.cal==='neu'?e.sat===3:F.cal==='ins'?e.sat<=2:String(e.sat)===F.cal);
  const EV=EVt.filter(okCal);
  const FIN=finalizadasTodas().filter(okF);const evIds=new Set(evaluaciones().map(e=>e.reservaId));
  const part=FIN.length?100*FIN.filter(x=>evIds.has(x.codigo)).length/FIN.length:null;
  const porEsp=ESPACIOS.map(e=>{const ev=EV.filter(x=>x.cat===e[0]),fin=FIN.filter(x=>x.cat===e[0]);const mej={};ev.forEach(x=>x.mejoras.filter(m=>m!=='No tengo recomendaciones').forEach(m=>mej[m]=(mej[m]||0)+1));
    return{e,ev,fin:fin.length,resp:fin.filter(x=>evIds.has(x.codigo)).length,sat:avg(ev.map(x=>x.sat)),ok:pctOk(ev.map(x=>x.sat)),estado:avg(ev.map(x=>x.estado)),recursos:ev.filter(x=>x.recursos).length?100*ev.filter(x=>x.recursos==='Sí, completamente').length/ev.filter(x=>x.recursos&&x.recursos!=='No aplica').length||0:null,facil:avg(ev.map(x=>x.facil)),aten:avg(ev.map(x=>x.aten)),mej:Object.entries(mej).sort((a,b)=>b[1]-a[1]).slice(0,2)}});
  const pisos=[1,2,3].map(p=>{const ev=EV.filter(x=>x.piso===p);return{p,n:ev.length,ok:pctOk(ev.map(x=>x.sat)),sat:avg(ev.map(x=>x.sat))}});
  const dist=[5,4,3,2,1].map(n=>[n,EV.filter(x=>x.sat===n).length]);
  const mejT={};EV.forEach(x=>x.mejoras.filter(m=>m!=='No tengo recomendaciones').forEach(m=>mejT[m]=(mejT[m]||0)+1));const mejL=Object.entries(mejT).sort((a,b)=>b[1]-a[1]);
  /* evolución: semanas si el rango es corto, meses si es largo */
  const dias=(parseD(F.hasta)-parseD(F.desde))/864e5;const porMes=dias>120;const claveT=f=>{if(porMes)return f.slice(0,7);const d=parseD(f);const lun=new Date(d);lun.setDate(d.getDate()-((d.getDay()+6)%7));return`${lun.getFullYear()}-${String(lun.getMonth()+1).padStart(2,'0')}-${String(lun.getDate()).padStart(2,'0')}`};
  const serie={};EV.forEach(x=>{const k=claveT(x.fecha);(serie[k]=serie[k]||[]).push(x.sat)});const T=Object.keys(serie).sort().map(k=>[k,avg(serie[k]),serie[k].length]);
  const bars=(filas,max,fmt)=>filas.map(([l,v,extra])=>`<div class="fr-bar"><span>${l}</span><i><em style="width:${max?Math.max(0,100*(v||0)/max):0}%"></em></i><b>${fmt(v)}</b>${extra!=null?`<small>${extra}</small>`:''}</div>`).join('');
  const linea=()=>{if(T.length<2)return'<p class="note">Se necesitan respuestas en al menos dos periodos para ver la evolución.</p>';const W=560,H=170,px=36,py=16;const X=i=>px+i*(W-px-10)/(T.length-1),Y=v=>py+(5-v)*(H-py-26)/4;
    const pts=T.map(([,v],i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    return`<svg class="fr-line" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución de la satisfacción promedio">${[1,2,3,4,5].map(v=>`<line x1="${px}" x2="${W-10}" y1="${Y(v)}" y2="${Y(v)}" class="g"/><text x="${px-8}" y="${Y(v)+4}" text-anchor="end">${v}</text>`).join('')}<polyline points="${pts}"/>${T.map(([k,v,n],i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="4"><title>${k}: ${f1(v)} (${n} evaluaciones)</title></circle>${i%Math.ceil(T.length/7)===0||i===T.length-1?`<text x="${X(i)}" y="${H-6}" text-anchor="middle">${porMes?k:k.slice(5)}</text>`:''}`).join('')}</svg><p class="note">Promedio de satisfacción general (1 a 5) por ${porMes?'mes':'semana'}.</p>`};
  /* detalle: reservas finalizadas con su estado de evaluación */
  const evPor=Object.fromEntries(EVt.map(e=>[e.reservaId,e]));
  let det=FIN.map(x=>({x,ev:evPor[x.codigo]||null}));
  if(F.est==='resp')det=det.filter(d=>d.ev);else if(F.est==='pend')det=det.filter(d=>!d.ev);
  if(F.cal)det=det.filter(d=>d.ev&&okCal(d.ev));
  det.sort((a,b)=>(b.x.fecha+b.x.fin).localeCompare(a.x.fecha+a.x.fin));
  const opt=(v,l,cur)=>`<option value="${v}"${cur===v?' selected':''}>${esc(l)}</option>`;
  el.innerHTML=`<div class="tools fr-tools">
    <label class="f">Periodo<select id="frPer">${opt('','Personalizado',F.per)}${opt('7','Últimos 7 días',F.per)}${opt('30','Últimos 30 días',F.per)}${opt('90','Últimos 90 días',F.per)}${opt('s1','Semestre 1',F.per)}${opt('s2','Semestre 2',F.per)}${opt('anio','Año actual',F.per)}</select></label>
    <label class="f">Desde<input type="date" id="frD" value="${F.desde}"></label><label class="f">Hasta<input type="date" id="frH" value="${F.hasta}"></label>
    <label class="f">Espacio<select id="frE">${opt('','Todos',F.esp)}${ESPACIOS.map(e=>opt(e[0],e[1],F.esp)).join('')}</select></label>
    <label class="f">Piso<select id="frP">${opt('','Todos',F.piso)}${['1','2','3'].map(p=>opt(p,'Piso '+p,F.piso)).join('')}</select></label>
    <label class="f">Calificación<select id="frC">${opt('','Todas',F.cal)}${opt('sat','Satisfechos (4 y 5)',F.cal)}${opt('neu','Neutral (3)',F.cal)}${opt('ins','Insatisfechos (1 y 2)',F.cal)}${[5,4,3,2,1].map(n=>opt(String(n),n+' de 5',F.cal)).join('')}</select></label>
    <label class="f">Estado de la evaluación<select id="frS">${opt('','Todas',F.est)}${opt('resp','Respondidas',F.est)}${opt('pend','Pendientes',F.est)}</select></label>
    <button type="button" class="btn pri" id="frXl">${ui('descarga')}Excel</button><button type="button" class="btn" id="frCsv">${ui('descarga')}CSV</button></div>
   <div class="fr-kpis">
    <div><b>${FIN.length}</b><span>Reservas finalizadas</span></div><div><b>${EVt.length}</b><span>Encuestas respondidas</span></div><div><b>${pc(part)}</b><span>Participación</span></div><div><b>${f1(avg(EV.map(x=>x.sat)))}<small>/5</small></b><span>Satisfacción general</span></div>
    <div><b>${f1(avg(EV.map(x=>x.estado)))}<small>/5</small></b><span>Estado de los espacios</span></div><div><b>${f1(avg(EV.map(x=>x.facil)))}<small>/5</small></b><span>Facilidad de reserva</span></div><div><b>${f1(avg(EV.map(x=>x.aten)))}<small>/5</small></b><span>Atención recibida</span></div><div><b>${pc(pctOk(EV.map(x=>x.sat)))}</b><span>Usuarios satisfechos (4 y 5)</span></div></div>
   <div class="fr-pisos">${pisos.map(p=>`<button type="button" class="fr-piso${F.piso===String(p.p)?' on':''}" data-piso="${p.p}"><span>Piso ${p.p}</span><b>${pc(p.ok)}</b><small>satisfechos · ${f1(p.sat)} de 5 · ${p.n} ${p.n===1?'evaluación':'evaluaciones'}</small></button>`).join('')}</div>
   ${EV.length?`<div class="fr-pgrid">
    <div class="panel"><h2>Satisfacción general por espacio</h2>${bars(porEsp.filter(x=>x.ev.length).sort((a,b)=>b.sat-a.sat).map(x=>[esc(x.e[1]),x.sat,`${x.ev.length}`]),5,f1)}<p class="note">Promedio de 1 a 5 · número de evaluaciones.</p></div>
    <div class="panel"><h2>Distribución de calificaciones</h2>${bars(dist.map(([n,c])=>[`${'★'.repeat(n)}`,c,EV.length?Math.round(100*c/EV.length)+'%':'']),Math.max(1,...dist.map(d=>d[1])),v=>v)}<p class="note">Pregunta 7 · satisfacción general.</p></div>
    <div class="panel"><h2>Aspectos más seleccionados para mejorar</h2>${mejL.length?bars(mejL.map(([m,c])=>[esc(m),c,EV.length?Math.round(100*c/EV.length)+'%':'']),Math.max(1,...mejL.map(m=>m[1])),v=>v):'<p class="note">Nadie ha marcado aspectos por mejorar en este periodo.</p>'}</div>
    <div class="panel"><h2>Evolución de la satisfacción</h2>${linea()}</div></div>`:'<div class="empty"><b>Aún no hay evaluaciones con estos filtros</b>Aparecerán cuando los usuarios terminen sus reservas y las evalúen.</div>'}
   <div class="panel fr-tab"><h2>Análisis por espacio</h2><p class="note">Pulsa un espacio para consultarlo individualmente.</p><div class="fr-scroll"><table><thead><tr><th>Espacio</th><th>Piso</th><th>Reservas finalizadas</th><th>Evaluaciones</th><th>Participación</th><th>Satisfacción</th><th>Estado y condiciones</th><th>Recursos completos</th><th>Facilidad de reserva</th><th>Atención</th><th>Principales mejoras</th></tr></thead><tbody>
    ${porEsp.map(x=>`<tr class="${F.esp===x.e[0]?'on':''}"><td><button type="button" class="linkbtn fr-esp-b" data-esp="${x.e[0]}">${esc(x.e[1])}</button></td><td>${x.e[2]}</td><td>${x.fin}</td><td>${x.ev.length}</td><td>${x.fin?pc(100*x.resp/x.fin):'—'}</td><td>${f1(x.sat)}</td><td>${f1(x.estado)}</td><td>${x.recursos==null?'—':pc(x.recursos)}</td><td>${f1(x.facil)}</td><td>${f1(x.aten)}</td><td>${x.mej.map(([m,c])=>`${esc(m)} (${c})`).join('<br>')||'—'}</td></tr>`).join('')}</tbody></table></div></div>
   <div class="panel fr-tab"><h2>Detalle de reservas finalizadas</h2><div class="fr-scroll"><table><thead><tr><th>Reserva</th><th>Espacio</th><th>Piso</th><th>Fecha</th><th>Horario</th><th>Evaluación</th><th>Satisfacción</th><th>Estado</th><th>Recursos</th><th>Facilidad</th><th>Tiempo</th><th>Atención</th><th>Mejorar</th><th>Comentario</th></tr></thead><tbody>
    ${det.slice(0,400).map(({x,ev})=>`<tr><td><code>${esc(x.codigo)}</code></td><td>${esc(x.espacio||x.recurso)}</td><td>${x.piso??''}</td><td>${esc(x.fecha)}</td><td>${hm(x.ini)}–${hm(x.fin)}</td><td>${ev?'<span class="st st-confirmada">Respondida</span>':'<span class="st st-pendiente">Pendiente</span>'}</td><td>${ev?estrellas(ev.sat||0):''}</td><td>${ev?f1(ev.estado):''}</td><td>${esc(ev?.recursos||'')}</td><td>${ev?f1(ev.facil):''}</td><td>${esc(ev?.tiempo||'')}</td><td>${ev?(ev.sinAt?'Sin atención':f1(ev.aten)):''}</td><td>${esc((ev?.mejoras||[]).join(', ')+(ev?.otro?` (${ev.otro})`:''))}</td><td class="fr-cm">${esc(ev?.comentario||'')}</td></tr>`).join('')||'<tr><td colspan="14">Sin reservas finalizadas con estos filtros.</td></tr>'}
   </tbody></table></div>${det.length>400?'<p class="note">Se muestran las 400 más recientes; descarga el Excel para verlas todas.</p>':''}</div>
   ${(typeof DEMO_UID!=='undefined'&&!evaluaciones().some(e=>e.demo)&&finalizadasTodas().length)?`<div class="panel"><h2>Datos de demostración</h2><p class="note">Este entorno es de pruebas. Puedes generar evaluaciones ficticias para el 70% de las reservas finalizadas y ver el tablero con datos.</p><button type="button" class="btn" id="frDemo">Generar evaluaciones de ejemplo</button></div>`:''}`;
  const on=(id,k,f)=>{const e=document.getElementById(id);if(e)e.onchange=()=>{F[k]=e.value;if(f)f(e.value);panel(el)}};
  on('frPer','per',v=>{const p=periodo(v);if(p){F.desde=p[0];F.hasta=p[1]}});on('frD','desde',()=>F.per='');on('frH','hasta',()=>F.per='');on('frE','esp');on('frP','piso');on('frC','cal');on('frS','est');
  el.querySelectorAll('[data-piso]').forEach(b=>b.onclick=()=>{F.piso=F.piso===b.dataset.piso?'':b.dataset.piso;panel(el)});
  el.querySelectorAll('[data-esp]').forEach(b=>b.onclick=()=>{F.esp=F.esp===b.dataset.esp?'':b.dataset.esp;panel(el);el.querySelector('.fr-kpis')?.scrollIntoView({behavior:'smooth'})});
  document.getElementById('frXl').onclick=()=>exportar('xlsx',det,porEsp);document.getElementById('frCsv').onclick=()=>exportar('csv',det,porEsp);
  const dm=document.getElementById('frDemo');if(dm)dm.onclick=async()=>{dm.disabled=true;dm.textContent='Generando…';try{await demo();panel(el)}catch(e){toast(e.message||'No fue posible generar los datos.');dm.disabled=false}};
}
async function exportar(fmt,det,porEsp){
  if(!S.downloads){toast('Las descargas no están disponibles en esta vista.');return}
  const rows=det.map(({x,ev})=>({'Reserva':x.codigo,'Espacio':x.espacio||x.recurso,'Recurso':x.recurso,'Piso':x.piso??'','Fecha de reserva':x.fecha,'Hora de inicio':hm(x.ini),'Hora de finalización':hm(x.fin),'Estado de la evaluación':ev?'Respondida':'Pendiente','Satisfacción general (1-5)':ev?.sat??'','Estado y condiciones (1-5)':ev?.estado??'','Recursos y mobiliario':ev?.recursos||'','Facilidad de reserva (1-5)':ev?.facil??'','Tiempo suficiente':ev?.tiempo||'','Atención (1-5)':ev?(ev.sinAt?'No recibió atención':ev.aten??''):'','Aspectos por mejorar':(ev?.mejoras||[]).join(' | '),'Otro aspecto':ev?.otro||'','Comentario':ev?.comentario||'','Fecha de envío':ev?.enviada?ev.enviada.slice(0,16).replace('T',' '):''}));
  if(!rows.length){toast('No hay datos para exportar con estos filtros.');return}
  const fn=`resultados-experiencia-reservas-crai_${F.desde}_${F.hasta}`;
  try{if(fmt==='csv'){const h=Object.keys(rows[0]);const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;await S.downloads.save({filename:fn+'.csv',data:'﻿'+[h.map(q).join(','),...rows.map(r=>h.map(k=>q(r[k])).join(','))].join('\r\n')})}
    else{if(!window.XLSX){toast('No se pudo cargar el generador de Excel.');return}const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'Reservas y evaluaciones');
      XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(porEsp.map(x=>({'Espacio':x.e[1],'Piso':x.e[2],'Reservas finalizadas':x.fin,'Evaluaciones':x.ev.length,'Satisfacción (1-5)':x.sat==null?'':Math.round(x.sat*10)/10,'Estado (1-5)':x.estado==null?'':Math.round(x.estado*10)/10,'% recursos completos':x.recursos==null?'':Math.round(x.recursos),'Facilidad (1-5)':x.facil==null?'':Math.round(x.facil*10)/10,'Atención (1-5)':x.aten==null?'':Math.round(x.aten*10)/10,'Principales mejoras':x.mej.map(m=>m[0]).join(' | ')}))),'Por espacio');
      await S.downloads.save({filename:fn+'.xlsx',data:new Uint8Array(XLSX.write(wb,{type:'array',bookType:'xlsx'}))})}}
  catch(err){if(err&&err.code!=='cancelled')toast(err.message||'No se completó la descarga.')}
}
/* solo en entornos de demostración: evaluaciones ficticias para ver el tablero */
async function demo(){
  const desde=addDays(hoy(),-120);const fin=finalizadasTodas().filter(x=>x.cat&&x.fecha>=desde&&!evaluaciones().some(e=>e.reservaId===x.codigo));const por={};let s=7;const R=()=>{s=(s*9301+49297)%233280;return s/233280};const pick=a=>a[Math.floor(R()*a.length)];
  const COM=['Muy cómodo y silencioso.','El aire acondicionado estaba muy fuerte.','Faltaban tomacorrientes cerca de las mesas.','La reserva fue muy fácil desde el celular.','El televisor no tenía control remoto.','Excelente atención del personal.','Sería bueno poder reservar por más tiempo.',''];
  for(const x of fin){if(R()>.7)continue;const base=Math.max(1,Math.min(5,Math.round(3.8+(x.piso===3?.3:x.piso===1?.2:0)+(R()*3.4-2))));const c=v=>Math.max(1,Math.min(5,v+Math.round(R()*2-1)));
    const mej=base>=5&&R()<.6?['No tengo recomendaciones']:MEJORAS.slice(0,9).filter(()=>R()<(base<=3?.35:.12)).slice(0,3);const at=R()<.15?null:c(base);const e=espDeCat(x.cat);const now=new Date(finDe(x)+ (10+R()*600)*60000).toISOString();
    const it={evaluacionId:'fr-'+x.codigo,encuestaId:ENC_ID,servicioId:typeof xServDeReserva==='function'?xServDeReserva(x):'',origen:'fin-reserva',version:2,demo:true,reservaId:x.codigo,usuarioId:x.uid,recursoId:x.recursoId,recurso:x.recurso,categoriaId:x.cat,espacio:e[1],piso:e[2],fechaReserva:x.fecha,horaInicio:hm(x.ini),horaFin:hm(x.fin),
      estadoEspacio:c(base),recursosMobiliario:base>=4?(R()<.8?RECUR[0]:RECUR[1]):pick(RECUR.slice(0,3)),facilidadReserva:c(base+1>5?5:base+1),tiempoSuficiente:base>=4?TIEMPO[0]:pick(TIEMPO),atencion:at,sinAtencion:at==null,satisfaccionGeneral:base,aspectosMejorar:mej,otroAspecto:'',comentario:R()<.45?pick(COM):'',completa:true,iniciada:now,finalizada:now,enviada:now,identificado:false,perfil:{tipoUsuarioId:x.datos?.tipoUsuarioId||''}};
    it.respuestas={p1:espLabel(e),p2:it.estadoEspacio,p3:it.recursosMobiliario,p4:it.facilidadReserva,p5:it.tiempoSuficiente,p6:at==null?SIN_AT:ATEN[at-1][1],p7:base,...(mej.length?{p8:mej}:{}),...(it.comentario?{p9:it.comentario}:{})};
    (por[x.uid]=por[x.uid]||{})['fr-'+x.codigo]=it}
  for(const[uid,items]of Object.entries(por)){const ref=S.db.doc('respuestas/'+uid);const sn=await ref.get();if(sn.exists)await ref.update({items});else await ref.set({items})}
  toast(`Se generaron ${Object.values(por).reduce((n,o)=>n+Object.keys(o).length,0)} evaluaciones de ejemplo.`);
}
window.CRAI_FIN_RESERVA={tick,abrirAviso,abrirEvaluacion,pendientes,evaluaciones,estado:()=>({offset,sincronizado}),_setOffset:v=>{offset=v}};

/* versiones locales: actualizar la definición guardada en el navegador a las 9 preguntas */
(function migrar(n){if(!window.CRAI_LOCAL)return;if(!S.db||!S.loaded?.encuestas){if(n<40)setTimeout(()=>migrar(n+1),500);return}
  const e=get('encuestas',ENC_ID);if(!e||e.versionPreguntas!=='2026-12-v2'){const{id:_i,...prev}=e||{};S.db.doc('encuestas/'+ENC_ID).set(window.CRAI_ENC_FIN_RESERVA_V2(e?prev:null)).catch(()=>{})}})(0);

/* ---------- estilos ---------- */
const css=`
.fr-i{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;vertical-align:-3px}
dialog.fr{padding:0;border:0;border-radius:20px;background:var(--bg);color:var(--ink);box-shadow:0 30px 80px rgba(31,26,28,.35);overflow:hidden;max-height:min(92vh,900px)}
dialog.fr::backdrop{background:rgba(31,26,28,.55);backdrop-filter:blur(2px)}
@media (prefers-reduced-motion:no-preference){dialog.fr[open]{animation:frin .22s ease-out}}
@keyframes frin{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}
.fr-in{display:flex;flex-direction:column;max-height:min(92vh,900px);margin:0}
.fr-k{margin:0;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.85}
dialog.fr-aviso{width:min(600px,calc(100vw - 32px))}
.fr-ah{display:flex;gap:14px;align-items:center;padding:20px 24px;background:linear-gradient(120deg,#F2A922,#E8741C);color:#3B1F00}
.fr-ai{display:grid;place-items:center;width:56px;height:56px;border-radius:16px;background:#fff;color:#C2560F;flex:none}
.fr-ai .fr-i{width:32px;height:32px;stroke-width:2.1}
@media (prefers-reduced-motion:no-preference){.fr-ai .fr-i{animation:frsh 1.2s ease-in-out 3}}
@keyframes frsh{0%,100%{transform:rotate(0)}20%{transform:rotate(-14deg)}40%{transform:rotate(12deg)}60%{transform:rotate(-8deg)}80%{transform:rotate(5deg)}}
.fr-ah h2{margin:2px 0 0;font-size:clamp(21px,3vw,26px);letter-spacing:-.02em;font-weight:800;color:#2A1600}
.fr-ab{display:flex;gap:20px;align-items:center;padding:22px 24px 10px}
.fr-cd{position:relative;flex:none;width:132px;height:132px;display:grid;place-items:center}
.fr-cd svg{position:absolute;inset:0;transform:rotate(-90deg)}
.fr-cd circle{fill:none;stroke-width:10}.fr-cd-bg{stroke:color-mix(in srgb,#F2A922 22%,var(--bg))}.fr-cd-fg{stroke:#E8741C;stroke-linecap:round;transition:stroke-dashoffset 1s linear}
.fr-cd div{position:relative;text-align:center}.fr-cd b{display:block;font-size:30px;font-weight:800;font-variant-numeric:tabular-nums;color:#B4541A}.fr-cd small{font-size:12px;color:var(--muted);font-weight:700}
.fr-at p{margin:0 0 10px;font-size:15px;line-height:1.5}.fr-ctx{font-size:13.5px!important;color:var(--muted)}
.fr-af{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;padding:14px 24px 20px}
.fr-af .btn{display:inline-flex;align-items:center;gap:8px;border-radius:10px;padding:11px 18px;font-weight:800}
.fr-okb{background:#E8741C;border-color:#E8741C;color:#fff}.fr-okb:hover{background:#C9600F}.fr-fin{border-color:var(--vino);color:var(--vino);background:var(--bg)}
@media (max-width:560px){.fr-ab{flex-direction:column;text-align:center}.fr-af .btn{flex:1;justify-content:center}}
dialog.fr-eval{width:min(760px,calc(100vw - 32px))}
.fr-eh{position:relative;padding:20px 60px 16px 24px;background:linear-gradient(120deg,var(--vino),#5C1426);color:#fff}
.fr-eh h2{margin:6px 0 6px;font-size:clamp(22px,3vw,28px);letter-spacing:-.02em;font-weight:800;color:#fff}
.fr-eh p:last-child{margin:0;font-size:14.5px;opacity:.92;max-width:56ch}
.fr-x{position:absolute;right:14px;top:14px;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;display:grid;place-items:center;cursor:pointer}
.fr-x:hover{background:rgba(255,255,255,.28)}.fr-x:focus-visible{outline:3px solid #FFC93C;outline-offset:2px}
.fr-prog{padding:12px 24px 10px;border-bottom:1px solid var(--line);background:var(--surf)}
.fr-pl{font-size:13px;font-weight:800;color:var(--vino);outline:none}
.fr-prog ol{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;list-style:none;margin:8px 0 0;padding:0}
.fr-prog li{display:flex;gap:8px;align-items:center;font-size:12.5px;color:var(--muted);border-top:4px solid var(--surf-2);padding-top:6px}
.fr-prog li span{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--surf-2);font-weight:800;font-size:12px;flex:none}
.fr-prog li span .fr-i{width:14px;height:14px;stroke-width:3}
.fr-prog li em{font-style:normal;font-weight:600}
.fr-prog li.on{border-color:var(--rojo);color:var(--ink)}.fr-prog li.on span{background:var(--rojo);color:#fff}
.fr-prog li.ok{border-color:var(--vino)}.fr-prog li.ok span{background:var(--vino);color:#fff}
.fr-eb{overflow:auto;padding:14px 24px 6px;overscroll-behavior:contain}
.fr-q{border-top:1px solid var(--line);padding:14px 0}.fr-q:first-of-type{border-top:0}
.fr-q.bad{box-shadow:inset 3px 0 0 var(--rojo);padding-left:12px;background:color-mix(in srgb,var(--rojo) 4%,transparent);border-radius:0 10px 10px 0}
.fr-qn{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--rojo)}
.fr-qh h3{margin:2px 0 4px;font-size:16px;line-height:1.35}.fr-qh em{font-style:normal;font-weight:500;font-size:13px;color:var(--muted)}
.fr-req{color:var(--rojo)}.fr-help{margin:0 0 4px;font-size:13px;color:var(--muted)}
.fr-err{margin:8px 0 0;color:var(--rojo);font-weight:700;font-size:13.5px}
.fr-esp{display:flex;gap:12px;align-items:flex-start;margin-top:8px;padding:14px;border-radius:14px;background:var(--vino-soft);border:1.5px solid color-mix(in srgb,var(--vino) 30%,var(--line))}
.fr-esp>.fr-i{width:28px;height:28px;color:var(--vino)}
.fr-esp b{display:block;font-size:17px;color:var(--vino)}.fr-esp span{display:block;font-size:14px;margin-top:2px}.fr-esp small{display:block;margin-top:6px;font-size:12.5px;color:var(--muted)}
.fr-list{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.fr-list label,.fr-ops label,.fr-chk label{position:relative;cursor:pointer}
.fr-list input,.fr-ops input,.fr-chk input,.fr-scale input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.fr-list span{display:block;padding:10px 12px;border:1.5px solid var(--line);border-radius:10px;font-size:14px}
.fr-list input:checked+span{border-color:var(--vino);background:var(--vino-soft);font-weight:700}
.fr-ops,.fr-chk{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.fr-ops span,.fr-chk span{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border:1.5px solid var(--line);border-radius:999px;font-size:14px;font-weight:600;background:var(--bg)}
.fr-ops input:checked+span,.fr-chk input:checked+span{background:var(--vino);border-color:var(--vino);color:#fff}
.fr-na span{border-style:dashed;color:var(--muted)}.fr-na input:checked+span{background:var(--surf-2);color:var(--ink);border-color:var(--muted)}
.fr-list input:focus-visible+span,.fr-ops input:focus-visible+span,.fr-chk input:focus-visible+span,.fr-scale input:focus-visible+span{outline:3px solid var(--rojo);outline-offset:2px}
.fr-scale{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:8px}
.fr-scale label{position:relative;cursor:pointer}
.fr-scale span{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border:1.5px solid var(--line);border-radius:12px;text-align:center;background:var(--bg);height:100%;box-sizing:border-box}
.fr-scale b{font-size:20px;color:var(--vino)}.fr-scale small{font-size:12px;color:var(--muted);line-height:1.2}
.fr-scale:not(.star) input:checked+span{background:var(--vino);border-color:var(--vino)}.fr-scale:not(.star) input:checked+span b,.fr-scale:not(.star) input:checked+span small{color:#fff}
.fr-scale.star span{border:0;padding:4px 2px}
.fr-scale.star .fr-i{width:42px;height:42px;stroke-width:1.4;fill:currentColor;fill-opacity:.16;color:color-mix(in srgb,var(--muted) 55%,var(--bg));transition:transform .12s}
.fr-scale.star label.on .fr-i{color:#F2A922;fill-opacity:1;stroke:#C98400}
.fr-scale.star label:hover .fr-i{transform:scale(1.08)}
.fr-scale.star input:checked+span small{color:var(--vino);font-weight:800}
.fr-q7{background:color-mix(in srgb,var(--vino-soft) 60%,transparent);border-radius:14px;padding:14px;margin-top:6px}
.fr-sub{margin-top:10px}.fr-sub span{display:block;font-weight:700;font-size:13.5px;margin-bottom:6px}
.fr-sub input,.fr-eb textarea{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:inherit;background:var(--bg);color:var(--ink)}
.fr-eb textarea{margin-top:8px;resize:vertical}
.fr-sub input:focus,.fr-eb textarea:focus{outline:none;border-color:var(--vino);box-shadow:0 0 0 3px color-mix(in srgb,var(--vino) 18%,transparent)}
.fr-ef{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;padding:14px 24px;border-top:1px solid var(--line);background:var(--surf)}
.fr-ef .btn{border-radius:10px;padding:11px 18px;font-weight:700;min-height:44px}
.fr-ef #frPrev{margin-right:auto}.fr-later{border-color:transparent;background:none;color:var(--vino);text-decoration:underline;text-underline-offset:3px}
dialog.fr .fr-ef .fr-send{background:#1E7A4C!important;border:1px solid #1E7A4C!important;color:#fff!important;min-width:180px;font-weight:800}dialog.fr .fr-ef .fr-send:hover{background:#17633D!important;border-color:#17633D!important}dialog.fr .fr-ef .fr-send:focus-visible{outline:3px solid #F2A922;outline-offset:2px}dialog.fr .fr-ef .fr-send[disabled]{opacity:.65}
.fr-gracias{padding:36px 28px 30px;text-align:center}
.fr-gi{display:inline-grid;place-items:center;width:64px;height:64px;border-radius:50%;background:#1E7A4C;color:#fff;margin-bottom:12px}.fr-gi .fr-i{width:34px;height:34px;stroke-width:2.6}
.fr-gracias h2{margin:0 0 8px;font-size:26px;letter-spacing:-.02em;color:var(--vino)}.fr-gracias p{margin:0 auto 14px;max-width:46ch;color:var(--muted);font-size:15px}
.fr-gs span,.fr-stars-s span{color:color-mix(in srgb,var(--muted) 40%,var(--bg))}.fr-gs span.on,.fr-stars-s span.on{color:#F2A922}
.fr-gs .fr-i{width:28px;height:28px;fill:currentColor}.fr-stars-s{display:inline-flex;gap:1px}.fr-stars-s .fr-i{width:15px;height:15px;fill:currentColor}
.fr-cal{display:inline-flex;align-items:center;gap:6px;border-color:var(--vino);color:var(--vino)}.fr-np{display:inline-flex;align-items:center;gap:6px}
.fr-nbox{display:flex;gap:12px;align-items:flex-start;border:1px solid color-mix(in srgb,#F2A922 50%,var(--line));background:color-mix(in srgb,#F2C964 12%,var(--bg));border-radius:12px;padding:12px}
.fr-nbox>.fr-i{width:22px;height:22px;color:#B4541A}.fr-nbox p{margin:4px 0 8px;font-size:13.5px;color:var(--muted)}
.fr-nok{display:flex;gap:6px;align-items:center;margin:0;color:#1E7A4C;font-weight:700;font-size:13.5px}
.fr-xp{margin-bottom:26px}.fr-ob{display:flex;align-items:center;gap:12px;width:100%;text-align:left;margin:4px 0 14px;padding:12px 16px;border:1px solid #E6C9CF;border-left:5px solid var(--vino);border-radius:10px;background:#FBF3F4;color:var(--ink,#1d1d1f);font:inherit;text-decoration:none;box-sizing:border-box}.fr-ob b{display:block;font-size:15px;line-height:1.3}.fr-ob small{display:block;font-size:13px;font-weight:700;color:#8A1F2E;margin-top:2px}.fr-obi{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--vino);color:#fff}.fr-obi .fr-i{width:22px;height:22px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.fr-obn{margin-left:auto;flex:none;background:var(--vino);color:#fff;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:800}.fr-ob-act{cursor:pointer}.fr-ob-act:hover{background:#F6E6E9}.fr-ob-act:focus-visible{outline:3px solid #F2A922;outline-offset:2px}.fr-ob-gen{width:auto;display:inline-flex;margin:6px 0 8px;padding:8px 14px 8px 10px;border-left-width:1px;border-radius:999px;background:#EEF5F1;border-color:#B9D9C7}.fr-ob-gen .fr-obi{width:32px;height:32px;background:#1E7A4C}.fr-ob-gen .fr-obi .fr-i{width:18px;height:18px}.fr-ob-gen small{color:#1E7A4C}.fr-ob-gen:hover{background:#E1EFE7}@media (max-width:600px){.fr-ob{align-items:flex-start}.fr-ob-gen{border-radius:12px}}.fr-otras{font-size:18px;margin:0 0 10px}
.fr-pend{border-left:4px solid var(--rojo)}
@media (max-width:640px){
 dialog.fr-eval{width:100vw;max-width:none;height:100dvh;max-height:100dvh;border-radius:0;margin:0}
 .fr-eh h2{font-size:22px;margin:2px 0 4px}.fr-eh p:last-child{font-size:13.5px}
 dialog.fr-eval .fr-in{max-height:100dvh;height:100%}
 .fr-eb{flex:1;padding:12px 16px 6px}.fr-eh{padding:16px 54px 12px 16px}.fr-eh .fr-k{display:none}.fr-prog{padding:10px 16px}
 .fr-prog li em{display:none}.fr-list{grid-template-columns:1fr}
 .fr-scale:not(.star){grid-template-columns:1fr}.fr-scale:not(.star) span{flex-direction:row;justify-content:flex-start;gap:10px;padding:10px 12px}
 .fr-scale.star .fr-i{width:38px;height:38px}.fr-scale.star small{font-size:10.5px}
 .fr-ef{padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px))}.fr-ef .btn{flex:1}.fr-ef #frPrev{margin:0}.fr-later{order:3;flex-basis:100%!important}.fr-send{min-width:0}
}
.fr-tools .f{min-width:150px}
.fr-esp-b{background:none;border:0;padding:0;color:var(--vino);font:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer;text-align:left}
.fr-tools .btn{display:inline-flex;align-items:center;gap:6px;align-self:flex-end}
.fr-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:6px 0 14px}
.fr-kpis>div{border:1px solid var(--line);border-radius:14px;padding:14px;background:var(--bg)}
.fr-kpis b{display:block;font-size:28px;font-weight:800;color:var(--vino);font-variant-numeric:tabular-nums}.fr-kpis small{font-size:15px;color:var(--muted)}.fr-kpis span{font-size:13px;color:var(--muted);font-weight:600}
.fr-pisos{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:16px}
.fr-piso{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;border:1.5px solid var(--line);border-radius:14px;padding:14px 16px;background:linear-gradient(135deg,var(--vino-soft),var(--bg));cursor:pointer;color:var(--ink)}
.fr-piso span{font-weight:800;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--vino)}.fr-piso b{font-size:32px;font-weight:800;color:var(--vino)}.fr-piso small{color:var(--muted);font-size:12.5px}
.fr-piso.on{border-color:var(--vino);box-shadow:0 0 0 2px color-mix(in srgb,var(--vino) 25%,transparent)}
.fr-pgrid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px}
.fr-bar{display:grid;grid-template-columns:minmax(120px,1.2fr) 2fr 44px 40px;gap:10px;align-items:center;margin:7px 0;font-size:13px}
.fr-bar i{display:block;height:10px;border-radius:999px;background:var(--surf-2);overflow:hidden}.fr-bar em{display:block;height:100%;background:var(--vino);border-radius:inherit}
.fr-bar b{text-align:right}.fr-bar small{color:var(--muted)}
.fr-line{width:100%;height:auto}.fr-line .g{stroke:var(--line)}.fr-line text{font-size:11px;fill:var(--muted)}
.fr-line polyline{fill:none;stroke:var(--vino);stroke-width:2.5;stroke-linejoin:round}.fr-line circle{fill:var(--bg);stroke:var(--vino);stroke-width:2}
.fr-tab{margin-bottom:16px}.fr-scroll{overflow:auto;max-height:520px}
.fr-tab table{width:100%;border-collapse:collapse;font-size:13px}
.fr-tab th,.fr-tab td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top;white-space:nowrap}
.fr-tab th{position:sticky;top:0;background:var(--surf);font-size:12px;z-index:1}
.fr-tab tr.on td{background:var(--vino-soft)}
.fr-tab td.fr-cm{white-space:normal;min-width:220px;max-width:380px}
@media (max-width:900px){.fr-kpis{grid-template-columns:1fr 1fr}.fr-pgrid,.fr-pisos{grid-template-columns:1fr}}`;
const st=document.createElement('style');st.id='frCss';st.textContent=css;document.head.appendChild(st);

sincronizar();setInterval(sincronizar,10*60000);setInterval(tick,1000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sincronizar().then(tick)});
})();
