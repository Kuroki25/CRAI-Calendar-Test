/* CRAI Reserva · módulos: experiencia del usuario, computadores y mantenimiento, salas en grupo, programas y facultades */
"use strict";
const FACS=['Facultad de Ingeniería y Ciencias Básicas','Facultad de Arquitectura, Urbanismo y Diseño','Facultad de Ciencias Empresariales y Jurídicas','Facultad de Comunicación Social, Humanidades y Artes'];
const facNorm=s=>String(s??'').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/^facultad de\s+/,'').replace(/\s+/g,' ');
const facMatch=v=>FACS.find(f=>facNorm(f)===facNorm(v))||'';
const facOpts=v=>{const m=facMatch(v);return `<option value="">Selecciona la facultad</option>${FACS.map(f=>`<option value="${esc(f)}"${m===f?' selected':''}>${esc(f)}</option>`).join('')}`};
function enhProg(inp,n){if(inp.dataset.enh)return;const ps=sorted(act('programas'),'nombre');if(!ps.length&&(n||0)<20){setTimeout(()=>enhProg(inp,(n||0)+1),400);return}
 inp.dataset.enh='1';const gr={};ps.forEach(p=>{const g=p.nivel||'Otros programas';(gr[g]=gr[g]||[]).push(p)});
 const ord=['Pregrado','Posgrado',...Object.keys(gr).filter(g=>g!=='Pregrado'&&g!=='Posgrado')].filter(g=>gr[g]);
 const sel=document.createElement('select');sel.setAttribute('aria-label','Programa académico o dependencia');
 sel.innerHTML=`<option value="">Selecciona tu programa</option>${ord.map(g=>`<optgroup label="${esc(g)}">${gr[g].map(p=>`<option value="${esc(p.nombre)}">${esc(p.nombre)}</option>`).join('')}</optgroup>`).join('')}<optgroup label="Otro"><option value="__otro">Dependencia administrativa u otro programa</option></optgroup>`;
 const v=inp.value,m=ps.find(p=>xn(p.nombre)===xn(v));sel.value=m?m.nombre:(v?'__otro':'');if(m)inp.value=m.nombre;
 inp.hidden=!(v&&!m);inp.placeholder='Escribe tu dependencia o programa';if(inp.list)inp.removeAttribute('list');
 inp.parentNode.insertBefore(sel,inp);if(!inp.hidden)inp.style.marginTop='8px';
 sel.onchange=()=>{if(sel.value==='__otro'){inp.hidden=false;inp.style.marginTop='8px';inp.value='';inp.focus()}else{inp.hidden=true;inp.value=sel.value}
  inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}))}}
new MutationObserver(()=>document.querySelectorAll('input[data-prog]:not([data-enh])').forEach(i=>enhProg(i))).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.matches&&t.matches('input[data-ident]')){const v=t.value.replace(/[.\s,]/g,'');if(v!==t.value){const p=t.selectionStart-(t.value.length-v.length);t.value=v;try{t.setSelectionRange(p,p)}catch(_){}}}});
/* ======================= MÓDULO: ESTADÍSTICAS DE USABILIDAD Y EXPERIENCIA DEL USUARIO ======================= */
S.x={respMias:{},casosMios:{},resp:{},casos:{},internos:{},cola:{},directorio:{},clasif:{},names:{},draft:null,caseOpen:null,miCaso:null,encId:null,encStage:null,encRes:null,cur:null,prefill:null,detSig:'',sdetSig:'',
 d:{desde:`${new Date().getFullYear()}-01-01`,hasta:hoy(),tipo:'',prog:'',fac:'',serv:'',cat:'',enc:'',comp:false,cDesde:'',cHasta:''},
 cf:{q:'',tipo:'',serv:'',estado:'',desde:'',hasta:'',venc:false},uf:{q:'',tipo:'',prog:'',fac:''},kf:{q:'',serv:'',tema:'',sent:''},inf:{tipo:'ejecutivo'}};
ROLN.responsable='Responsable de servicio';ROLN.analista='Analista';
const XA=['superadmin','admin'],XAN=['superadmin','admin','analista'],XR=['superadmin','admin','responsable'];
TABS.push(['xresumen','Dashboard de experiencia',XAN,'exp'],['xindicadores','Indicadores y fórmulas',XAN,'exp'],['xencuestas','Encuestas',XA,'exp'],['xservicios','Servicios evaluables',XA,'exp'],['xusuarios','Usuarios y caracterización',XA,'exp'],['xcasos','Quejas y solicitudes',XR,'exp'],['xcomentarios','Respuestas abiertas',XAN,'exp'],['xplanes','Planes de acción',['superadmin','admin','analista','responsable'],'exp'],['xinformes','Informes',XAN,'exp'],['xcorreo','Correo y escalamiento',XA,'exp']);

const xn=s=>String(s??'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
const f1=v=>v==null||isNaN(v)?'—':String(Math.round(v*10)/10);
const XQT={servicio:'Evaluación del servicio',csat:'Satisfacción 1 a 5',estrellas:'Calificación con estrellas',nps:'Recomendación NPS (0 a 10)',ces:'Esfuerzo CES',escala10:'Escala 0 a 10',likert:'Escala Likert',unica:'Selección única',multiple:'Selección múltiple',sino:'Sí / No',abierta:'Respuesta abierta',larga:'Texto largo'};
const XIND_DEF={servicio:'csat',csat:'csat',estrellas:'csat',nps:'nps',ces:'ces'};
const SERV_OPTS=[[5,'Excelente'],[4,'Bueno'],[3,'Regular'],[2,'Malo'],[1,'Muy malo']];
const LIKERT=[[1,'Totalmente en desacuerdo'],[2,'En desacuerdo'],[3,'Ni de acuerdo ni en desacuerdo'],[4,'De acuerdo'],[5,'Totalmente de acuerdo']];
const CSAT5=[[1,'Muy insatisfecho'],[2,'Insatisfecho'],[3,'Neutral'],[4,'Satisfecho'],[5,'Muy satisfecho']];
function qOpts(q){switch(q.tipo){case'servicio':return SERV_OPTS;case'csat':return CSAT5;case'likert':return LIKERT;case'estrellas':return[1,2,3,4,5].map(n=>[n,'★'.repeat(n)]);case'nps':case'escala10':return[...Array(11).keys()].map(n=>[n,String(n)]);case'ces':{const n=q.escala||5;return[...Array(n)].map((_,i)=>[i+1,i===0?'1 Muy difícil':i===n-1?`${n} Muy fácil`:String(i+1)])}case'sino':return[['si','Sí'],['no','No']];case'unica':case'multiple':return(q.opciones||[]).map(o=>[o,o]);default:return[]}}
const CASO_TIPOS={queja:'Queja',reclamo:'Reclamo',sugerencia:'Sugerencia',felicitacion:'Felicitación',informacion:'Solicitud de información',inconveniente:'Reporte de inconveniente'};
const CASO_EST={recibido:'Recibido',pendiente_revision:'Pendiente de revisión',en_gestion:'En gestión',asignado:'Asignado a responsable',requiere_info:'Requiere información del usuario',escalado:'Escalado',en_solucion:'En proceso de solución',resuelto:'Resuelto',cerrado:'Cerrado'};
const ABIERTO=c=>!['resuelto','cerrado'].includes(c.estado);
const chipC=e=>`<span class="st xs-${esc(e)}">${esc(CASO_EST[e]||e)}</span>`;
const xcfg=()=>{const d={correoCRAI:'',urlPublica:'',positivos:[4,5],niveles:[{nombre:'Personal CRAI',correo:'',horas:null},{nombre:'Coordinación CRAI',correo:'',horas:null},{nombre:'Dependencia institucional',correo:'',horas:null}]};const c=Object.assign(d,S.xcfg||{});c.niveles=[0,1,2].map(i=>Object.assign({},d.niveles[i],(c.niveles||[])[i]||{}));return c};
const xServ=id=>get('servicios',id);
const xServNom=id=>xServ(id)?.nombre||'Sin servicio';

/* ---------- datos ---------- */
function xInit(){
  const db=S.db;
  ['servicios','servCategorias','programas','encuestas','planes'].forEach(k=>db.collection(k).onSnapshot(s=>{S.col[k]=s.docs.map(d=>({id:d.id,...d.data()}));if(!s.metadata.fromCache)S.loaded[k]=true;schedule()},onDbErr));
  db.doc('cfg/experiencia').onSnapshot(s=>{S.xcfg=s.exists?s.data():null;schedule()},onDbErr);
  if(S.uid){
    db.doc('respuestas/'+S.uid).onSnapshot(s=>{S.x.respMias=s.exists?(s.data().items||{}):{};schedule()},onDbErr);
    db.doc('casos/'+S.uid).onSnapshot(s=>{S.x.casosMios=s.exists?(s.data().items||{}):{};schedule()},onDbErr);
  }
  if(S.edit){
    for(const[c,k]of[['respuestas','resp'],['casos','casos'],['cola','cola']])db.collection(c).onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data().items||{});S.x[k]=o;schedule()},onDbErr);
    db.collection('casosInternos').onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());S.x.internos=o;schedule()},onDbErr);
    db.collection('directorio').onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());S.x.directorio=o;schedule()},onDbErr);
    db.doc('clasificacion/comentarios').onSnapshot(s=>{S.x.clasif=s.exists?(s.data().items||{}):{};schedule()},onDbErr);
  }
}
function xResp(){const a=[];for(const[uid,it]of Object.entries(S.x.resp))for(const[id,r]of Object.entries(it))a.push({...r,uid,id});return a}
function xCasos(){const a=[];for(const[uid,it]of Object.entries(S.x.casos))for(const[id,c]of Object.entries(it))a.push({...c,uid,id,int:S.x.internos[id]||{}});return a.sort((x,y)=>(y.creado||'').localeCompare(x.creado||''))}
function xFac(p){const r=p.facultad||(C('programas').find(x=>xn(x.nombre)===xn(p.programa))?.facultad)||'';return facMatch(r)||r}
async function xUpsert(path,items){const ref=S.db.doc(path);const s=await ref.get();if(s.exists)await ref.update({items});else await ref.set({items})}
async function xMail(para,asunto,cuerpo,evento,rad){
  if(!para||!S.uid)return;const id='m'+Date.now().toString(36)+rnd(4);
  try{await xUpsert('cola/'+S.uid,{[id]:{para,asunto,cuerpo,evento,radicado:rad||'',creado:new Date().toISOString(),estado:'en_cola'}})}catch(e){console.warn('cola',e)}
}
function xUsuarios(){
  const m=new Map();
  for(const[id,d]of Object.entries(S.x.directorio)){if(d.eliminado)continue;m.set(xn(d.codigo),{...d,dirId:id,fuente:'Registro CRAI'})}
  for(const[uid,p]of Object.entries(S.perfiles)){const k=xn(p.codigo)||('uid:'+uid);const prev=m.get(k)||{};const clean=Object.fromEntries(Object.entries(p).filter(([,v])=>v!==''&&v!=null));
    m.set(k,{...clean,...prev,uid,nombre:prev.nombre||p.nombre,correo:prev.correo||p.correo,programa:prev.programa||p.programa,facultad:prev.facultad||p.facultad,tipoUsuarioId:prev.tipoUsuarioId||p.tipoUsuarioId,estado:prev.estado||'activo',fechaRegistro:prev.fechaRegistro||p.actualizado,fuente:prev.dirId?'Registro CRAI y autorregistro':'Autorregistro'})}
  return[...m.values()];
}
async function xLoadNames(ids){const miss=ids.filter(i=>i&&!(i in S.x.names));if(!miss.length||!S.user)return;miss.forEach(i=>S.x.names[i]=null);try{const ps=await S.user.profiles(miss);miss.forEach(i=>S.x.names[i]=ps[i]||{name:''})}catch(_){}schedule()}
function xStaff(){const ids=[...new Set([S.uid,...S.col.roles.filter(r=>r.rol).map(r=>r.id)].filter(Boolean))];xLoadNames(ids);return ids.map(id=>({id,rol:id===S.uid?rol():S.col.roles.find(r=>r.id===id)?.rol,name:S.x.names[id]?.name||(id===S.uid?'Yo':'Integrante del equipo'),email:S.x.names[id]?.email||''}))}

/* ---------- rutas públicas ---------- */
function xRoute(h){
  if(h.startsWith('encuesta-')){S.x.encId=h.slice(9);S.x.encStage=null;return'encuesta'}
  if(h.startsWith('caso-')){const r=h.slice(5).toUpperCase();if(S.owner||S.edit){S.tab='xcasos';S.x.caseOpen=r;return'admin'}S.x.miCaso=r;return'mis-solicitudes'}
  return['experiencia','solicitud','mis-solicitudes'].includes(h)?h:null;
}
const xIsRoute=r=>['experiencia','solicitud','mis-solicitudes','encuesta'].includes(r);
function xShell(app){
  const r=S.route;if(!xIsRoute(r))return false;
  if(r==='experiencia')app.innerHTML=`<section class="hero"><div class="wrap"><h1 style="max-width:20ch">Conocemos tu experiencia, mejoramos nuestros servicios.</h1><p>Tu opinión nos ayuda a fortalecer los servicios, espacios y recursos del CRAI.</p><div class="xacts"><a class="btn light" href="#solicitud">Cuéntanos cómo podemos mejorar</a><a class="btn ghost" href="#mis-solicitudes">Mis solicitudes y seguimiento</a></div></div></section><div class="wrap page"><h2 style="font-size:20px;margin:0 0 4px">Encuestas abiertas</h2><p class="note" style="margin:0 0 14px">Responder toma pocos minutos. Los resultados se analizan de forma agregada.</p><div id="xenc"></div></div>`;
  else if(r==='solicitud'){app.innerHTML=`<div class="page"><div class="wrap" style="max-width:820px"><h1>Cuéntanos cómo podemos mejorar.</h1><p class="lead">Registra una queja, reclamo, sugerencia, felicitación o solicitud. Recibirás un número de radicado para hacer seguimiento.</p><div id="xsol"></div></div></div>`;xCasoForm($('#xsol'),S.x.prefill||{});S.x.prefill=null}
  else if(r==='mis-solicitudes'){app.innerHTML=`<div class="page"><div class="wrap"><h1>Mis solicitudes y seguimiento</h1><p class="lead">Consulta el estado de tus casos, lee las respuestas del CRAI y continúa la conversación en el mismo caso.</p><div class="x2"><div id="xmis"></div><div id="xdet"></div></div></div></div>`;S.x.detSig=''}
  else{app.innerHTML=`<div class="page"><div class="wrap" style="max-width:820px" id="xsurvey"><p class="note">Cargando la encuesta…</p></div></div>`;S.x.encRendered=null}
  return true;
}
function xRefresh(){const r=S.route;if(r==='experiencia')xListaEncuestas();else if(r==='mis-solicitudes')xMisCasos();else if(r==='encuesta')xEncuestaView()}
function xEncAbierta(e){const h=hoy();return e&&e.estado==='publicada'&&!e.eliminado&&(!e.inicio||e.inicio<=h)&&(!e.fin||e.fin>=h)}
function xListaEncuestas(){
  const el=$('#xenc');if(!el)return;const tipo=S.perfil?.tipoUsuarioId;
  const es=sorted(C('encuestas').filter(xEncAbierta).filter(e=>!(e.poblacion||[]).length||!tipo||e.poblacion.includes(tipo)),'orden');
  if(!S.loaded.encuestas&&!es.length){el.innerHTML='<p class="note">Consultando encuestas…</p>';return}
  el.innerHTML=es.length?`<div class="rlist">${es.map(e=>{const n=Object.values(S.x.respMias).filter(r=>r.encuestaId===e.id&&r.completa).length;
    return`<article class="ritem" style="grid-template-columns:minmax(0,1fr) auto"><div><h3>${esc(e.titulo)}</h3><p>${esc(e.descripcion||'')}</p><p>${(e.servicioIds||[]).map(id=>esc(xServ(id)?.nombre||'')).filter(Boolean).slice(0,6).join(', ')}${e.fin?`. Disponible hasta el ${esc(fCorta(e.fin))}`:''}</p>${n?`<p>Ya la respondiste ${n===1?'una vez':n+' veces'}; puedes responderla de nuevo para evaluar otro servicio.</p>`:''}</div><div class="acts"><a class="btn pri" href="#encuesta-${esc(e.id)}">Responder</a></div></article>`}).join('')}</div>`
   :`<div class="empty"><b>No hay encuestas abiertas en este momento</b>Si quieres contarnos algo, usa el formulario de solicitudes.</div>`;
}
const xDatalists=()=>`<datalist id="xprogs">${sorted(act('programas')).map(p=>`<option value="${esc(p.nombre)}">`).join('')}</datalist><datalist id="xfacs">${[...new Set([...FACS,...act('programas').map(p=>p.facultad).filter(Boolean)])].map(f=>`<option value="${esc(f)}">`).join('')}</datalist>`;

/* ---------- responder encuesta ---------- */
function xEncuestaView(){
  const el=$('#xsurvey');if(!el)return;const e=get('encuestas',S.x.encId);
  if(!e||e.eliminado){if(S.loaded.encuestas)el.innerHTML='<h1>Encuesta no encontrada</h1><p class="lead">Revisa el enlace o consulta las encuestas abiertas.</p><a class="btn pri" href="#experiencia">Ver encuestas</a>';return}
  const stage=S.x.encStage||'intro',k=e.id+stage;if(S.x.encRendered===k)return;S.x.encRendered=k;
  if(!xEncAbierta(e)&&!isStaff()){el.innerHTML=`<h1>${esc(e.titulo)}</h1><p class="lead">Esta encuesta no está disponible en este momento.</p><a class="btn pri" href="#experiencia">Ver encuestas abiertas</a>`;return}
  if(stage==='intro')xEncIntro(el,e);else if(stage==='preguntas')xEncPreguntas(el,e);
}
function xEncIntro(el,e){
  const p=S.perfil||{},ident=e.identificacion==='identificada',servs=(e.servicioIds||[]).map(xServ).filter(s=>s&&s.activo!==false&&!s.eliminado);
  el.innerHTML=`<h1>${esc(e.titulo)}</h1><p class="lead">${esc(e.descripcion||'')}</p>${!xEncAbierta(e)?'<p class="err">Vista previa del equipo CRAI: la encuesta no está abierta al público.</p>':''}
  <form class="panel" id="xin" novalidate><h2>Antes de comenzar</h2><div id="xie"></div><div class="fgrid">
  ${servs.length>1?`<label class="f full">Servicio que vas a evaluar *<select id="xiS"><option value="">Selecciona</option>${servs.map(s=>`<option value="${s.id}">${esc(s.nombre)}</option>`).join('')}</select></label>`:''}
  ${ident?`<label class="f">Nombre completo *<input type="text" id="xiN" value="${esc(p.nombre||'')}"></label><label class="f">Identificación (sin puntos) *<input type="text" id="xiC" inputmode="numeric" autocomplete="off" data-ident value="${esc(p.codigo||'')}"></label><label class="f full">Correo electrónico *<input type="email" id="xiM" value="${esc(p.correo||'')}"></label>`:''}
  <label class="f">Tipo de usuario *<select id="xiT"><option value="">Selecciona</option>${sorted(act('tiposUsuario')).map(t=>`<option value="${t.id}"${p.tipoUsuarioId===t.id?' selected':''}>${esc(t.nombre)}</option>`).join('')}</select></label>
  <label class="f">Programa académico o dependencia<input type="text" id="xiP" data-prog value="${esc(p.programa||'')}"></label>
  <label class="f">Facultad<select id="xiF">${facOpts(p.facultad)}</select></label>
  <label class="f">Semestre<input type="number" id="xiSe" min="1" max="12" value="${esc(p.semestre||'')}"></label></div>${xDatalists()}
  <p class="note">${ident?'Esta encuesta es identificada: tus datos quedarán asociados a tus respuestas y solo los verá el equipo CRAI.':'Esta encuesta es confidencial: no pedimos tu nombre y los resultados se presentan de forma agregada.'}</p>
  <label class="chk"><input type="checkbox" id="xiL"> Autorizo el tratamiento de mis datos para la evaluación de los servicios, conforme a la Ley 1581 de 2012 y la política de tratamiento de datos de la UAO. *</label>
  <p style="margin:14px 0 0"><button class="btn pri" id="xiGo">Comenzar encuesta</button></p></form>`;
  $('#xiP').onchange=()=>{const f=xFac({programa:$('#xiP').value});if(f)$('#xiF').value=f};
  $('#xin').onsubmit=async ev=>{ev.preventDefault();const errs=[];const v=id=>($(id)?.value||'').trim();
    const servicioId=servs.length>1?v('#xiS'):(servs[0]?.id||'');if(servs.length>1&&!servicioId)errs.push('Selecciona el servicio que vas a evaluar.');
    if(ident){if(v('#xiN').length<3)errs.push('Escribe tu nombre completo.');if(!v('#xiC'))errs.push('Escribe tu código o identificación.');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('#xiM')))errs.push('Revisa el correo electrónico.')}
    if(!v('#xiT'))errs.push('Selecciona tu tipo de usuario.');if(!$('#xiL').checked)errs.push('Debes autorizar el tratamiento de datos.');
    if(!S.uid||S.writeBlocked)errs.push('Tu acceso actual no permite guardar respuestas. Pide acceso de participante al equipo CRAI.');
    $('#xie').innerHTML=errs.length?`<div class="err" role="alert"><ul>${errs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'';if(errs.length)return;
    const b=$('#xiGo');b.disabled=true;const now=new Date().toISOString(),rid='r'+Date.now().toString(36)+rnd(4);
    const perfil={tipoUsuarioId:v('#xiT'),programa:v('#xiP'),facultad:v('#xiF')||xFac({programa:v('#xiP')}),semestre:v('#xiSe')};
    const item={encuestaId:e.id,servicioId,iniciada:now,completa:false,perfil,identificado:ident,...(ident?{datos:{nombre:v('#xiN'),codigo:v('#xiC'),correo:v('#xiM')}}:{})};
    try{await xUpsert('respuestas/'+S.uid,{[rid]:item});
      const add=Object.fromEntries(Object.entries({...perfil,...(ident?item.datos:{})}).filter(([,x])=>x));try{await S.db.doc('perfiles/'+S.uid).set({...(S.perfil||{}),...add,actualizado:now})}catch(_){}
      S.x.cur={rid,servicioId,enc:e.id};S.x.encStage='preguntas';S.x.encRendered=null;xEncuestaView();window.scrollTo(0,0)}
    catch(err){$('#xie').innerHTML=`<div class="err">${esc(err.code==='invalid_argument'?'Tu acceso no permite guardar respuestas.':err.message||'No fue posible iniciar la encuesta.')}</div>`;b.disabled=false}};
}
function xVisible(q,ans){if(q.activa===false)return false;const c=q.cond;if(!c||!c.q)return true;const v=ans[c.q];if(v==null||v===''||(Array.isArray(v)&&!v.length))return false;const vs=(c.vals||[]).map(String);return Array.isArray(v)?v.some(x=>vs.includes(String(x))):vs.includes(String(v))}
function xQHTML(q){
  const t=q.tipo,req=q.requerida?' *':'';let b='';
  if(t==='abierta')b=`<input type="text" name="${q.id}" maxlength="500">`;
  else if(t==='larga')b=`<textarea name="${q.id}" maxlength="3000"></textarea>`;
  else if(t==='multiple'||t==='unica')b=`<div class="opts">${qOpts(q).map(([v,l])=>`<label class="chk"><input type="${t==='multiple'?'checkbox':'radio'}" name="${q.id}" value="${esc(v)}"> ${esc(l)}</label>`).join('')}</div>`;
  else b=`<div class="scale${t==='estrellas'?' stars':''}">${qOpts(q).map(([v,l])=>`<label><input type="radio" name="${q.id}" value="${esc(v)}"><span>${esc(l)}</span></label>`).join('')}</div>${t==='nps'?'<div class="ends"><span>0 Nada probable</span><span>10 Muy probable</span></div>':''}`;
  return`<fieldset class="xq" data-q="${q.id}"><legend>${esc(q.texto)}${req}</legend>${b}</fieldset>`;
}
function xOrdered(e){const secs=e.secciones||[];const qs=(e.preguntas||[]).filter(q=>q.activa!==false);const out=[];const none=qs.filter(q=>!q.seccionId||!secs.some(s=>s.id===q.seccionId));if(none.length)out.push({sec:null,qs:none});secs.forEach(s=>{const l=qs.filter(q=>q.seccionId===s.id);if(l.length)out.push({sec:s,qs:l})});return out}
function xReadAns(form,e){const a={};for(const q of e.preguntas||[]){const els=$$(`[name="${q.id}"]`,form);if(!els.length)continue;
  if(q.tipo==='multiple'){const v=els.filter(x=>x.checked).map(x=>x.value);if(v.length)a[q.id]=v}
  else if(els[0].type==='radio'){const c=els.find(x=>x.checked);if(c)a[q.id]=(q.tipo==='unica'||q.tipo==='sino')?c.value:+c.value}
  else{const v=els[0].value.trim();if(v)a[q.id]=v}}return a}
function xVisMap(e,ans){const vis={},va={};for(const g of xOrdered(e))for(const q of g.qs){vis[q.id]=xVisible(q,va);if(vis[q.id]&&ans[q.id]!=null)va[q.id]=ans[q.id]}return{vis,va}}
function xEncPreguntas(el,e){
  el.innerHTML=`<h1>${esc(e.titulo)}</h1><p class="lead">${esc(xServNom(S.x.cur?.servicioId))}</p><form id="xqf" novalidate>${xOrdered(e).map(g=>`${g.sec?`<h2 class="xsec">${esc(g.sec.titulo)}</h2>`:''}${g.qs.map(xQHTML).join('')}`).join('')}<div id="xqe"></div><p><button class="btn pri" id="xqGo">Enviar respuestas</button></p></form>`;
  const form=$('#xqf');const upd=()=>{const{vis}=xVisMap(e,xReadAns(form,e));$$('.xq',form).forEach(f=>f.hidden=!vis[f.dataset.q])};
  form.addEventListener('change',upd);form.addEventListener('input',upd);upd();
  form.onsubmit=async ev=>{ev.preventDefault();const ans=xReadAns(form,e);const{vis,va}=xVisMap(e,ans);
    const falt=(e.preguntas||[]).filter(q=>vis[q.id]&&q.requerida&&va[q.id]==null);
    if(falt.length){$('#xqe').innerHTML=`<div class="err" role="alert">Responde las preguntas obligatorias: ${falt.map(q=>esc(q.texto)).join('; ')}</div>`;return}
    const b=$('#xqGo');b.disabled=true;const cur=S.x.cur;
    try{await S.db.doc('respuestas/'+S.uid).update({items:{[cur.rid]:{respuestas:va,completa:true,finalizada:new Date().toISOString()}}});
      const qs=(e.preguntas||[]).filter(q=>vis[q.id]);const queja=qs.some(q=>q.abreCaso&&va[q.id]==='si');const contacto=qs.some(q=>q.contacto&&va[q.id]==='si');
      const texto=qs.filter(q=>['abierta','larga'].includes(q.tipo)&&va[q.id]).map(q=>`${q.texto} ${va[q.id]}`).join('\n');
      S.x.encStage='fin';S.x.encRendered=e.id+'fin';
      el.innerHTML=`<div class="okbox"><h1 style="font-size:24px;margin:0 0 6px">Gracias por tu respuesta</h1><p style="margin:0">Tus respuestas quedaron registradas y ya se reflejan en los indicadores del CRAI.</p></div>
       ${queja?`<h2 style="margin:26px 0 6px">Registra tu queja o solicitud</h2><p class="note">Completamos el formulario con lo que nos contaste. Revisa y envía para obtener un número de radicado.</p><div id="xsol"></div>`:`<p style="margin-top:18px"><a class="btn pri" href="#experiencia">Ver otras encuestas</a> <a class="btn" href="#solicitud">Registrar una solicitud</a></p>`}`;
      if(queja)xCasoForm($('#xsol'),{servicioId:cur.servicioId,descripcion:texto,tipo:'queja',contacto,origen:{encuestaId:e.id,respuestaId:cur.rid}});
      window.scrollTo(0,0);
    }catch(err){$('#xqe').innerHTML=`<div class="err">${esc(err.message||'No fue posible guardar.')}</div>`;b.disabled=false}};
}

/* ---------- casos: creación ---------- */
async function xRadicado(){const y=new Date().getFullYear(),ref=S.db.doc('contadores/casos-'+y);
  return withLease(ref,async()=>{const s=await ref.get();const n=((s.exists&&s.data().n)||0)+1;if(s.exists)await ref.update({n});else await ref.set({n});return`CRAI-${y}-${String(n).padStart(5,'0')}`})}
const xLink=rad=>{const u=xcfg().urlPublica;return u?`${u}#caso-${rad}`:'Configure la URL pública en Correo y escalamiento'};
function xCasoTexto(c){return[`Número de caso: ${c.radicado}`,`Nombre del usuario: ${c.anonimo?'Anónimo':c.nombre}`,`Correo: ${c.anonimo||!c.correo?'No suministrado':c.correo}`,`Tipo de usuario: ${get('tiposUsuario',c.tipoUsuarioId)?.nombre||'No indicado'}`,`Servicio relacionado: ${xServNom(c.servicioId)}`,`Tipo de solicitud: ${CASO_TIPOS[c.tipo]}`,...(c.equipo?[`Equipo: ${c.equipo.nombre} (${c.equipo.codigo}) · código de barras ${c.equipo.codigoBarrasProvisional?'pendiente de asignar':(c.equipo.codigoBarras||'sin código')}`,`Tipo de falla señalado: ${XFALLA[c.falla]||'No indicado'}`,`Posibles causas: ${xCausasTodas(c).join('; ')||'No indicadas'}`]:[]),`Fecha de recepción: ${fHora(c.creado)}`,`Descripción: ${c.descripcion}`,`Enlace para gestionar el caso: ${xLink(c.radicado)}`].join('\n')}
const xUserMail=c=>!c.anonimo&&c.correo&&c.autorizaRespuesta?c.correo:'';
async function xCrearCaso(d){
  const rad=await xRadicado(),now=new Date().toISOString();
  const c={radicado:rad,...d,estado:'recibido',nivel:1,creado:now,actualizado:now,nivelDesde:now,nuevoUsuario:false,nuevoCRAI:true,timeline:{['t'+Date.now().toString(36)]:{t:now,autor:'sistema',tipo:'estado',texto:'Caso recibido. Estado: Recibido.'}}};
  await xUpsert('casos/'+S.uid,{[rad]:c});
  await xMail(xcfg().correoCRAI,`[NUEVA SOLICITUD CRAI] Caso ${rad} – ${CASO_TIPOS[c.tipo]} sobre ${xServNom(c.servicioId)}`,'Se ha recibido una nueva solicitud a través del módulo de experiencia del usuario.\n\n'+xCasoTexto(c),'nueva_solicitud',rad);
  if(c.tipo==='mantenimiento'&&xcfg().correoSoporte)await xMail(xcfg().correoSoporte,`[MANTENIMIENTO CRAI] Caso ${rad} – ${c.equipo?.codigo||''} ${c.equipo?.nombre||''}`,'Se reportó una falla técnica en un equipo del CRAI.\n\n'+xCasoTexto(c),'mantenimiento',rad);
  const um=xUserMail(c);if(um)await xMail(um,`Confirmación de radicado ${rad} – CRAI UAO`,`Hola ${c.nombre}:\n\nRecibimos tu solicitud de tipo «${CASO_TIPOS[c.tipo]}» con el número de radicado ${rad}. Puedes consultar su estado y responder en la sección Mis solicitudes y seguimiento: ${xLink(rad)}\n\nDescripción registrada: ${c.descripcion}\n\nCRAI-Biblioteca UAO`,'confirmacion_usuario',rad);
  return c;
}
const XFILE_OK=['application/pdf','image/jpeg','image/png'];
async function xAdjuntar(file){if(!file)return[];if(!XFILE_OK.includes(file.type))throw new Error('El adjunto debe ser PDF, JPG o PNG.');if(file.size>5*1024*1024)throw new Error('El adjunto supera 5 MB.');if(!S.assets)throw new Error('Tu acceso no permite adjuntar archivos. Envía sin adjunto o pide acceso de participante.');const up=await S.assets.upload(file);return[{id:up.id,nombre:file.name.slice(0,120),tipo:file.type}]}
function xCasoForm(el,pre){
  const p=S.perfil||{};
  el.innerHTML=`<form class="panel" id="xcf" novalidate><div id="xce"></div>${pre.origen?'<p class="note" style="margin-top:0">Esta solicitud quedará vinculada a la encuesta que acabas de responder.</p>':''}
  <fieldset style="border:0;padding:0;margin:0 0 12px"><legend class="sec">¿Deseas identificarte?</legend><div class="opts" style="flex-direction:row;flex-wrap:wrap;gap:8px 18px;margin-top:6px"><label class="chk"><input type="radio" name="xident" value="si" checked> Sí, quiero recibir respuesta</label><label class="chk"><input type="radio" name="xident" value="no"> Prefiero no identificarme</label></div>
  <p class="note" id="xanon" hidden>No registraremos tu nombre ni tu correo, por lo que no recibirás respuestas por correo electrónico. El caso quedará asociado a tu sesión: podrás consultarlo en Mis solicitudes desde esta misma cuenta.</p></fieldset>
  <div class="fgrid"><label class="f xid">Nombre *<input type="text" id="xcN" value="${esc(p.nombre||'')}"></label><label class="f xid">Correo electrónico *<input type="email" id="xcM" value="${esc(p.correo||'')}"></label>
  <label class="f">Tipo de usuario<select id="xcT"><option value="">Selecciona</option>${sorted(act('tiposUsuario')).map(t=>`<option value="${t.id}"${p.tipoUsuarioId===t.id?' selected':''}>${esc(t.nombre)}</option>`).join('')}</select></label>
  <label class="f">Servicio relacionado *<select id="xcS"><option value="">Selecciona</option>${sorted(act('servCategorias')).map(c=>`<optgroup label="${esc(c.nombre)}">${sorted(act('servicios').filter(s=>s.categoriaId===c.id)).map(s=>`<option value="${s.id}"${pre.servicioId===s.id?' selected':''}>${esc(s.nombre)}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <label class="f">Tipo de solicitud *<select id="xcK"><option value="">Selecciona</option>${Object.entries(CASO_TIPOS).map(([k,v])=>`<option value="${k}"${pre.tipo===k?' selected':''}>${v}</option>`).join('')}</select></label>
  <label class="f">Fecha del acontecimiento<input type="date" id="xcD" max="${hoy()}"></label>
  ${xMantHTML(pre)}<label class="f full">Descripción de la situación *<textarea id="xcX" maxlength="4000" style="min-height:130px">${esc(pre.descripcion||'')}</textarea></label>
  <label class="f full">Archivo adjunto (PDF, JPG o PNG, máximo 5 MB)<input type="file" id="xcA" accept=".pdf,.jpg,.jpeg,.png"></label></div>
  <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px"><label class="chk xid"><input type="checkbox" id="xcL"> Autorizo el tratamiento de mis datos personales para gestionar esta solicitud, conforme a la Ley 1581 de 2012. *</label>
  <label class="chk xid"><input type="checkbox" id="xcR"${pre.contacto===false?'':' checked'}> Autorizo que el CRAI me responda y me contacte por correo electrónico sobre este caso.</label></div>
  <p style="margin:16px 0 0"><button class="btn pri" id="xcGo">Enviar solicitud</button></p></form>`;
  const anon=()=>$('input[name="xident"]:checked',el).value==='no';
  $$('input[name="xident"]',el).forEach(r=>r.onchange=()=>{$$('.xid',el).forEach(x=>x.hidden=anon());$('#xanon').hidden=!anon()});
  xMantBind(el,pre);
  $('#xcf').onsubmit=async ev=>{ev.preventDefault();const v=id=>$(id).value.trim(),A=anon(),errs=[];const M=v('#xcK')==='mantenimiento',mt=M?xMantLeer(el):null;if(M&&!v('#xcS')){const s=xServEquipo();if(s)$('#xcS').value=s}
    if(!A){if(v('#xcN').length<3)errs.push('Escribe tu nombre.');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('#xcM')))errs.push('Revisa el correo electrónico.');if(!$('#xcL').checked)errs.push('Debes autorizar el tratamiento de datos personales.')}
    if(!v('#xcS'))errs.push('Selecciona el servicio relacionado.');if(!v('#xcK'))errs.push('Selecciona el tipo de solicitud.');if(M){if(!mt.recurso)errs.push('Selecciona o escanea el equipo con falla.');if(!mt.falla)errs.push('Indica si la falla parece de hardware o de software.');if(!mt.hw.length&&!mt.sw.length&&v('#xcX').length<10)errs.push('Marca al menos una posible causa o describe la falla.')}else if(v('#xcX').length<15)errs.push('Describe la situación (mínimo 15 caracteres).');
    if(v('#xcD')&&v('#xcD')>hoy())errs.push('La fecha del acontecimiento no puede ser futura.');
    if(!S.uid||S.writeBlocked)errs.push('Tu acceso actual no permite registrar solicitudes. Pide acceso de participante al equipo CRAI.');
    const show=l=>$('#xce').innerHTML=l.length?`<div class="err" role="alert"><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'';show(errs);if(errs.length)return;
    const b=$('#xcGo');b.disabled=true;b.textContent='Enviando…';
    try{const adj=await xAdjuntar($('#xcA').files[0]);const prog=A?'':(p.programa||'');
      const c=await xCrearCaso({anonimo:A,nombre:A?'':v('#xcN'),correo:A?'':v('#xcM'),tipoUsuarioId:v('#xcT'),servicioId:v('#xcS'),tipo:v('#xcK'),descripcion:v('#xcX')||(M?'Falla reportada: '+[...mt.hw,...mt.sw].join(', '):''),fechaEvento:v('#xcD'),adjuntos:adj,autorizaDatos:!A&&$('#xcL').checked,autorizaRespuesta:!A&&$('#xcR').checked,origen:pre.origen||null,...(M?xMantDatos(mt):{}),programa:prog,facultad:A?'':xFac(p)});
      el.innerHTML=`<div class="okbox"><p class="note" style="margin:0">Número de radicado</p><div class="code">${esc(c.radicado)}</div><p style="margin:8px 0 0">Tu solicitud de tipo «${esc(CASO_TIPOS[c.tipo])}» quedó registrada con estado <b>Recibido</b>. ${A?'Como no te identificaste, consulta el avance en Mis solicitudes desde esta cuenta.':'Te avisaremos de cada actualización en Mis solicitudes.'}</p></div>
       <p class="note">${xcfg().correoEstado==='activo'?'Enviamos la confirmación a tu correo.':'El envío automático de correos aún no está activo: la notificación quedó en la cola de envío del CRAI. Guarda tu número de radicado.'}</p><p><a class="btn pri" href="#mis-solicitudes">Ver mis solicitudes</a></p>`;
      S.x.miCaso=c.radicado;
    }catch(err){show([err.message||'No fue posible registrar la solicitud.']);b.disabled=false;b.textContent='Enviar solicitud'}};
}

/* ---------- casos: actualización compartida ---------- */
async function xCasoUpd(c,patch,entrada,autor,interno){
  const now=new Date().toISOString(),p={...patch,actualizado:now};
  if(entrada)p.timeline={['t'+Date.now().toString(36)+rnd(3)]:{t:now,autor,...entrada}};
  await S.db.doc('casos/'+c.uid).update({items:{[c.radicado]:p}});
  if(interno){const ref=S.db.doc('casosInternos/'+c.radicado);const s=await ref.get();const body={...(interno.set||{})};
    if(interno.nota)body.notas={['n'+Date.now().toString(36)+rnd(3)]:{t:now,por:S.uid,...interno.nota}};
    if(s.exists)await ref.update(body);else await ref.set(body)}
}
function xTimeline(c,staff){
  const ev=Object.values(c.timeline||{});if(staff)Object.values(S.x.internos[c.radicado]?.notas||{}).forEach(n=>ev.push({...n,autor:'interno'}));
  ev.sort((a,b)=>String(a.t).localeCompare(String(b.t)));
  const who=x=>x.autor==='usuario'?(staff?'Usuario':'Tú'):x.autor==='interno'?`Nota interna (no visible para el usuario)${x.por?' · '+esc(S.x.names[x.por]?.name||'Equipo'):''}`:x.autor==='sistema'?'Sistema':'Equipo CRAI';
  return`<ol class="tl">${ev.map(x=>`<li class="${x.autor==='usuario'?'u':x.autor==='interno'?'i':x.autor==='sistema'?'s':''}"><div class="meta">${esc(fHora(x.t))} · ${who(x)}</div><div class="txt">${esc(x.texto||'')}</div>${(x.adjuntos||[]).map(a=>`<a class="att" href="/_blob/${esc(a.id)}" target="_blank" rel="noopener">${esc(a.nombre)}</a>`).join(' ')}</li>`).join('')}</ol>`;
}
function xVence(c){const h=xcfg().niveles[(c.nivel||1)-1]?.horas;if(!h)return null;return Date.parse(c.nivelDesde||c.creado)+h*3600e3}
const xVencido=c=>ABIERTO(c)&&xVence(c)!=null&&Date.now()>xVence(c);

/* ---------- mis solicitudes ---------- */
function xMisCasos(){
  const el=$('#xmis');if(!el)return;const cs=Object.values(S.x.casosMios).sort((a,b)=>(b.actualizado||'').localeCompare(a.actualizado||''));
  if(!S.x.miCaso&&cs.length)S.x.miCaso=cs[0].radicado;
  el.innerHTML=cs.length?`<div class="xcases">${cs.map(c=>`<button type="button" class="xcase" data-c="${esc(c.radicado)}" aria-pressed="${S.x.miCaso===c.radicado}"><b>${esc(c.radicado)}${c.nuevoUsuario?' <span class="badge">Nuevo</span>':''}</b><span>${esc(CASO_TIPOS[c.tipo])} · ${esc(xServNom(c.servicioId))}</span><span>${chipC(c.estado)} <small>${esc(fHora(c.actualizado))}</small></span></button>`).join('')}</div>`
    :`<div class="empty"><b>No tienes solicitudes registradas</b><a class="btn pri" href="#solicitud" style="margin-top:10px">Registrar una solicitud</a></div>`;
  $$('[data-c]',el).forEach(b=>b.onclick=()=>{S.x.miCaso=b.dataset.c;xMisCasos()});
  xDetUsuario();
}
function xDetUsuario(){
  const el=$('#xdet');if(!el)return;const c0=S.x.casosMios[S.x.miCaso];if(!c0){el.innerHTML=S.x.miCaso&&Object.keys(S.x.casosMios).length?'<p class="note">Selecciona un caso.</p>':'';return}
  const c={...c0,uid:S.uid};
  if(S.x.detSig!==c.radicado){S.x.detSig=c.radicado;
    el.innerHTML=`<div class="panel"><div id="xdi"></div><h3 class="sec" style="margin:18px 0 10px">Línea de tiempo</h3><div id="xdt"></div><div id="xda"></div></div>`;S.x.daSig=''}
  $('#xdi').innerHTML=`<h2 style="margin:0">${esc(c.radicado)}</h2><p class="note" style="margin:2px 0 10px">${esc(CASO_TIPOS[c.tipo])} · ${esc(xServNom(c.servicioId))}${c.anonimo?' · Caso anónimo':''}</p><dl class="kv"><dt>Estado</dt><dd>${chipC(c.estado)}</dd><dt>Radicado el</dt><dd>${esc(fHora(c.creado))}</dd><dt>Última actualización</dt><dd>${esc(fHora(c.actualizado))}</dd><dt>Nivel de atención</dt><dd>${esc(xcfg().niveles[(c.nivel||1)-1]?.nombre||'')}</dd>${c.satisfaccionCierre?`<dt>Tu calificación</dt><dd>${c.satisfaccionCierre} de 5</dd>`:''}</dl><p style="white-space:pre-line;margin:12px 0 0">${esc(c.descripcion)}</p>${xMantInfo(c,false)}`;
  $('#xdt').innerHTML=xTimeline(c,false);
  if(c.nuevoUsuario&&!S.x.reading){S.x.reading=true;S.db.doc('casos/'+S.uid).update({items:{[c.radicado]:{nuevoUsuario:false}}}).catch(()=>{}).finally(()=>setTimeout(()=>S.x.reading=false,1500))}
  const sig=c.radicado+c.estado+(c.satisfaccionCierre||'')+(c.solicitudRevision?'r':'');if(S.x.daSig===sig)return;S.x.daSig=sig;
  const cerrado=c.estado==='cerrado',resuelto=['resuelto','cerrado'].includes(c.estado),puedeRev=resuelto||xVencido(c);
  $('#xda').innerHTML=`${!cerrado?`<form id="xur" class="xact"><label class="f">${c.estado==='requiere_info'?'El CRAI necesita más información: responde aquí':'Agregar información o responder'}<textarea id="xurT" maxlength="3000"></textarea></label><label class="f">Adjunto opcional (PDF, JPG o PNG, máx. 5 MB)<input type="file" id="xurA" accept=".pdf,.jpg,.jpeg,.png"></label><button class="btn pri">Enviar al CRAI</button></form>`:''}
   ${puedeRev&&!c.solicitudRevision?`<div class="xact"><p class="note" style="margin:0 0 6px">${resuelto?'¿No estás conforme con la solución?':'El tiempo objetivo de atención de tu caso ya venció.'}</p><button class="btn" id="xurRev">Solicitar revisión o escalamiento</button></div>`:''}
   ${c.solicitudRevision&&ABIERTO(c)?'<p class="note">Solicitaste revisión de este caso; el CRAI la está atendiendo.</p>':''}
   ${resuelto&&!c.satisfaccionCierre?`<form id="xusat" class="xact"><fieldset class="xq" style="border:0;padding:0"><legend>¿Qué tan satisfecho estás con la solución de tu caso?</legend><div class="scale">${CSAT5.map(([v,l])=>`<label><input type="radio" name="xsat" value="${v}"><span>${esc(l)}</span></label>`).join('')}</div></fieldset><button class="btn pri">Enviar calificación</button></form>`:''}`;
  const fr=$('#xur');if(fr)fr.onsubmit=async ev=>{ev.preventDefault();const t=$('#xurT').value.trim();if(t.length<3){toast('Escribe tu mensaje.');return}const b=$('button',fr);b.disabled=true;
    try{const adj=await xAdjuntar($('#xurA').files[0]);await xCasoUpd(c,{nuevoCRAI:true,...(c.estado==='requiere_info'?{estado:'pendiente_revision'}:{})},{tipo:'mensaje',texto:t,adjuntos:adj},'usuario');
      await xMail(xcfg().correoCRAI,`[ACTUALIZACIÓN CRAI] Caso ${c.radicado} – El usuario agregó información`,`El usuario agregó información al caso ${c.radicado}.\n\nMensaje: ${t}\n\nGestionar: ${xLink(c.radicado)}`,'usuario_agrega',c.radicado);toast('Mensaje enviado en el mismo caso.');S.x.daSig=''}
    catch(e){toast(e.message);b.disabled=false}};
  const rv=$('#xurRev');if(rv)rv.onclick=async()=>{const m=await confirmDlg('Solicitar revisión',`El caso ${c.radicado} volverá a revisión del CRAI.`,'Solicitar revisión','Cuéntanos por qué solicitas la revisión');if(!m)return;
    try{await xCasoUpd(c,{solicitudRevision:true,estado:'pendiente_revision',nuevoCRAI:true},{tipo:'estado',texto:`Solicitud de revisión del usuario: ${m}`},'usuario');await xMail(xcfg().correoCRAI,`[REVISIÓN SOLICITADA] Caso ${c.radicado}`,`El usuario solicitó revisión o escalamiento del caso ${c.radicado}.\n\nMotivo: ${m}\n\nGestionar: ${xLink(c.radicado)}`,'revision',c.radicado);toast('Solicitud de revisión registrada.');S.x.daSig=''}catch(e){toast(e.message)}};
  const fs=$('#xusat');if(fs)fs.onsubmit=async ev=>{ev.preventDefault();const r=$('input[name="xsat"]:checked',fs);if(!r){toast('Elige una calificación.');return}
    try{await xCasoUpd(c,{satisfaccionCierre:+r.value},{tipo:'mensaje',texto:`Calificación de la solución: ${r.value} de 5.`},'usuario');toast('Gracias por calificar la atención.')}catch(e){toast(e.message)}};
}

/* ---------- administración: herramientas y cuerpos ---------- */
const XLEAD={xresumen:'Indicadores en tiempo real calculados con las respuestas, solicitudes y reservas registradas. Los datos personales nunca aparecen aquí.',xindicadores:'Ficha técnica de cada indicador: fórmula, descripción, fuente y periodo, con su valor para el periodo y los filtros del dashboard.',xencuestas:'Crea, duplica, publica y analiza encuestas. Las plantillas se pueden copiar y adaptar sin programar.',xservicios:'Catálogo de servicios evaluables. Los servicios vinculados a una categoría de CRAI Reserva suman sus reservas como uso del servicio.',xusuarios:'Registro unificado de usuarios: integra las personas registradas por el CRAI y quienes se autorregistran al reservar o responder. No se duplican códigos.',xcasos:'Gestión de quejas, reclamos, sugerencias, felicitaciones y solicitudes, con escalamiento por niveles y trazabilidad completa.',xcomentarios:'Respuestas abiertas y descripciones de solicitudes, agrupadas por tema. La clasificación automática es una sugerencia por palabras clave y debe confirmarla el personal.',xplanes:'Hallazgos conectados con acciones de mejora, responsables, metas y evidencias.',xinformes:'Informes descargables en Excel, CSV o PDF para el periodo y los filtros seleccionados.',xcorreo:'Buzón del CRAI, niveles de escalamiento, tiempos objetivo y cola de notificaciones.'};
function xFiltrosHTML(withComp){const d=S.x.d;const progs=[...new Map([...xUsuarios().map(u=>u.programa),...xResp().map(r=>r.perfil?.programa)].filter(Boolean).map(p=>[xn(p),p])).entries()];const facs=[...new Map([...xUsuarios().map(u=>u.facultad),...xResp().map(r=>r.perfil?.facultad),...C('programas').map(p=>p.facultad)].filter(Boolean).map(p=>[xn(p),p])).entries()];
  return`<div class="tools"><label class="f">Desde<input type="date" id="xdD" value="${d.desde}"></label><label class="f">Hasta<input type="date" id="xdH" value="${d.hasta}"></label>
  <label class="f">Periodo rápido<select id="xdP"><option value="">Personalizado</option><option value="anio">Año actual</option><option value="s1">Semestre 1 (ene-jun)</option><option value="s2">Semestre 2 (jul-dic)</option><option value="30">Últimos 30 días</option></select></label>
  <label class="f">Tipo de usuario<select id="xdT"><option value="">Todos</option>${sorted(C('tiposUsuario')).map(t=>`<option value="${t.id}"${d.tipo===t.id?' selected':''}>${esc(t.nombre)}</option>`).join('')}</select></label>
  <label class="f">Programa<select id="xdPr"><option value="">Todos</option>${progs.map(([k,l])=>`<option value="${esc(k)}"${d.prog===k?' selected':''}>${esc(l)}</option>`).join('')}</select></label>
  <label class="f">Facultad<select id="xdF"><option value="">Todas</option>${facs.map(([k,l])=>`<option value="${esc(k)}"${d.fac===k?' selected':''}>${esc(l)}</option>`).join('')}</select></label>
  <label class="f">Categoría<select id="xdC"><option value="">Todas</option>${sorted(C('servCategorias')).map(c=>`<option value="${c.id}"${d.cat===c.id?' selected':''}>${esc(c.nombre)}</option>`).join('')}</select></label>
  <label class="f">Servicio<select id="xdS"><option value="">Todos</option>${sorted(C('servicios')).map(s=>`<option value="${s.id}"${d.serv===s.id?' selected':''}>${esc(s.nombre)}</option>`).join('')}</select></label>
  <label class="f">Encuesta<select id="xdE"><option value="">Todas</option>${C('encuestas').map(e=>`<option value="${e.id}"${d.enc===e.id?' selected':''}>${esc(e.titulo)}</option>`).join('')}</select></label></div>
  ${withComp?`<div class="tools"><label class="chk"><input type="checkbox" id="xdCo"${d.comp?' checked':''}> Comparar con otro periodo</label><label class="f">Periodo B desde<input type="date" id="xdCD" value="${d.cDesde}"></label><label class="f">Periodo B hasta<input type="date" id="xdCH" value="${d.cHasta}"></label></div>`:''}`}
function xBindFiltros(){const d=S.x.d;const b=(id,k)=>{const e=$('#'+id);if(e)e.onchange=()=>{d[k]=e.type==='checkbox'?e.checked:e.value;renderAdminBody()}};
  b('xdD','desde');b('xdH','hasta');b('xdT','tipo');b('xdPr','prog');b('xdF','fac');b('xdC','cat');b('xdS','serv');b('xdE','enc');b('xdCo','comp');b('xdCD','cDesde');b('xdCH','cHasta');
  const p=$('#xdP');if(p)p.onchange=()=>{const y=new Date().getFullYear();({anio:()=>{d.desde=`${y}-01-01`;d.hasta=`${y}-12-31`},s1:()=>{d.desde=`${y}-01-01`;d.hasta=`${y}-06-30`},s2:()=>{d.desde=`${y}-07-01`;d.hasta=`${y}-12-31`},30:()=>{d.desde=addDays(hoy(),-30);d.hasta=hoy()}})[p.value]?.();$('#xdD').value=d.desde;$('#xdH').value=d.hasta;renderAdminBody()}}
function xTools(el,t){
  const T=TABS.find(x=>x[0]===t);S.x.draft=null;S.x.encRes=null;S.x.sdetSig='';
  let h=`<h1>${T[1]}</h1><p class="lead">${XLEAD[t]||''}</p>`;
  if(t==='xresumen')h+=xFiltrosHTML(true);
  if(t==='xindicadores'||t==='xinformes')h+=xFiltrosHTML(false);
  if(t==='xinformes')h+=`<div class="tools"><label class="f" style="min-width:280px">Informe<select id="xiTipo">${XINFORMES.map(([k,l])=>`<option value="${k}"${S.x.inf.tipo===k?' selected':''}>${l}</option>`).join('')}</select></label><button class="btn pri" data-fmt="pdf">Descargar PDF</button><button class="btn" data-fmt="xlsx">Descargar Excel</button><button class="btn" data-fmt="csv">Descargar CSV</button></div>`;
  if(t==='xcasos'){const f=S.x.cf;h+=`<div class="tools"><label class="f" style="min-width:200px">Buscar<input type="search" id="xcq" value="${esc(f.q)}" placeholder="Radicado, nombre o texto"></label><label class="f">Tipo<select id="xct"><option value="">Todos</option>${Object.entries(CASO_TIPOS).map(([k,v])=>`<option value="${k}"${f.tipo===k?' selected':''}>${v}</option>`).join('')}</select></label><label class="f">Servicio<select id="xcs"><option value="">Todos</option>${sorted(C('servicios')).map(s=>`<option value="${s.id}"${f.serv===s.id?' selected':''}>${esc(s.nombre)}</option>`).join('')}</select></label><label class="f">Estado<select id="xce2"><option value="">Todos</option><option value="abiertos"${f.estado==='abiertos'?' selected':''}>Abiertos</option>${Object.entries(CASO_EST).map(([k,v])=>`<option value="${k}"${f.estado===k?' selected':''}>${v}</option>`).join('')}</select></label><label class="f">Desde<input type="date" id="xcd" value="${f.desde}"></label><label class="f">Hasta<input type="date" id="xch" value="${f.hasta}"></label><label class="chk"><input type="checkbox" id="xcv"${f.venc?' checked':''}> Solo vencidos</label></div>`}
  if(t==='xcomentarios'){const f=S.x.kf;h+=`<div class="tools"><label class="f" style="min-width:200px">Palabra clave<input type="search" id="xkq" value="${esc(f.q)}"></label><label class="f">Servicio<select id="xks"><option value="">Todos</option>${sorted(C('servicios')).map(s=>`<option value="${s.id}"${f.serv===s.id?' selected':''}>${esc(s.nombre)}</option>`).join('')}</select></label><label class="f">Tema<select id="xkt"><option value="">Todos</option>${[...Object.keys(XTEMAS),'Otras observaciones'].map(k=>`<option${f.tema===k?' selected':''}>${k}</option>`).join('')}</select></label><label class="f">Tipo de comentario<select id="xkS"><option value="">Todos</option>${Object.entries(XSENT).map(([k,v])=>`<option value="${k}"${f.sent===k?' selected':''}>${v}</option>`).join('')}</select></label></div>`}
  if(t==='xusuarios'){const f=S.x.uf;h+=`<div class="tools"><label class="f" style="min-width:200px">Buscar<input type="search" id="xuq" value="${esc(f.q)}" placeholder="Nombre, código o correo"></label><label class="f">Tipo<select id="xut"><option value="">Todos</option>${sorted(C('tiposUsuario')).map(t=>`<option value="${t.id}"${f.tipo===t.id?' selected':''}>${esc(t.nombre)}</option>`).join('')}</select></label><label class="f">Programa<input type="text" id="xup" value="${esc(f.prog)}" list="xprogs"></label><label class="f">Facultad<input type="text" id="xuf" value="${esc(f.fac)}" list="xfacs"></label>${xDatalists()}<button class="btn pri" type="button" id="xuNew">Registrar usuario</button><label class="btn" style="cursor:pointer">Importar Excel o CSV<input type="file" id="xuImp" accept=".xlsx,.xls,.csv" hidden></label><button class="btn" type="button" id="xuExp">Exportar</button></div>`}
  if(t==='xencuestas')h+=`<div class="tools" id="xetools"><button class="btn pri" id="xeNew">Nueva encuesta</button></div>`;
  if(t==='xservicios')h+=`<div class="tools"><button class="btn pri" data-new="servicios">Nuevo servicio</button><button class="btn" data-new="servCategorias">Nueva categoría</button></div>`;
  if(t==='xplanes')h+=`<div class="tools"><button class="btn pri" id="xpNew">Nuevo hallazgo</button></div>`;
  el.innerHTML=h;xBindFiltros();
  const bind=(id,o,k)=>{const e=$('#'+id);if(e)e[e.type==='search'||e.type==='text'?'oninput':'onchange']=()=>{o[k]=e.type==='checkbox'?e.checked:e.value;renderAdminBody()}};
  bind('xcq',S.x.cf,'q');bind('xct',S.x.cf,'tipo');bind('xcs',S.x.cf,'serv');bind('xce2',S.x.cf,'estado');bind('xcd',S.x.cf,'desde');bind('xch',S.x.cf,'hasta');bind('xcv',S.x.cf,'venc');
  bind('xkq',S.x.kf,'q');bind('xks',S.x.kf,'serv');bind('xkt',S.x.kf,'tema');bind('xkS',S.x.kf,'sent');
  bind('xuq',S.x.uf,'q');bind('xut',S.x.uf,'tipo');bind('xup',S.x.uf,'prog');bind('xuf',S.x.uf,'fac');
  if($('#xiTipo')){$('#xiTipo').onchange=e=>{S.x.inf.tipo=e.target.value;renderAdminBody()};$$('[data-fmt]',el).forEach(b=>b.onclick=()=>xDescargar(S.x.inf.tipo,b.dataset.fmt))}
  if($('#xuNew')){$('#xuNew').onclick=()=>xUsuarioForm(null);$('#xuImp').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)xImportar(f)};$('#xuExp').onclick=xExportUsuarios}
  if($('#xeNew'))$('#xeNew').onclick=()=>{S.x.draft={id:'enc-'+Date.now().toString(36)+rnd(3),titulo:'Nueva encuesta',descripcion:'',estado:'borrador',identificacion:'confidencial',servicioIds:[],poblacion:[],secciones:[],preguntas:[],_nuevo:true};renderAdminBody()};
  $$('[data-new]',el).forEach(b=>b.onclick=()=>formCRUD(b.dataset.new,null));
  if($('#xpNew'))$('#xpNew').onclick=()=>xHallazgoForm(null);
}
function xBody(el,t){({xresumen:xbResumen,xindicadores:xbIndicadores,xencuestas:xbEncuestas,xservicios:xbServicios,xusuarios:xbUsuarios,xcasos:xbCasos,xcomentarios:xbComentarios,xplanes:xbPlanes,xinformes:xbInformes,xcorreo:xbCorreo}[t]||(()=>{}))(el)}

/* ---------- motor de indicadores ---------- */
function xServDeReserva(x){const r=get('recursos',x.recursoId);if(!r)return'';const c=get('categorias',r.categoriaId);const ss=C('servicios');return(ss.find(s=>s.categoriaReservaId&&s.categoriaReservaId===r.categoriaId)||ss.find(s=>s.grupoReservaId&&s.grupoReservaId===c?.grupoId))?.id||''}
function xRange(desde,hasta){
  const d=S.x.d;const facOk=p=>!d.fac||xn(xFac(p||{}))===d.fac;
  const R=xResp().filter(r=>{const f=(r.finalizada||r.iniciada||'').slice(0,10),p=r.perfil||{};return f&&f>=desde&&f<=hasta&&(!d.tipo||p.tipoUsuarioId===d.tipo)&&(!d.prog||xn(p.programa)===d.prog)&&facOk(p)&&(!d.serv||r.servicioId===d.serv)&&(!d.cat||xServ(r.servicioId)?.categoriaId===d.cat)&&(!d.enc||r.encuestaId===d.enc)});
  const K=xCasos().filter(c=>{const f=(c.creado||'').slice(0,10);return f>=desde&&f<=hasta&&(!d.tipo||c.tipoUsuarioId===d.tipo)&&(!d.prog||xn(c.programa)===d.prog)&&facOk(c)&&(!d.serv||c.servicioId===d.serv)&&(!d.cat||xServ(c.servicioId)?.categoriaId===d.cat)&&(!d.enc||c.origen?.encuestaId===d.enc)});
  const V=d.enc?[]:allItems().filter(x=>x.fecha>=desde&&x.fecha<=hasta&&!['cancelada','rechazada'].includes(x.estado)).map(x=>({...x,servicioId:xServDeReserva(x)})).filter(x=>(!d.tipo||x.datos?.tipoUsuarioId===d.tipo)&&(!d.prog||xn(x.datos?.programa)===d.prog)&&facOk({programa:x.datos?.programa})&&(!d.serv||x.servicioId===d.serv)&&(!d.cat||xServ(x.servicioId)?.categoriaId===d.cat));
  const RC=R.filter(r=>r.completa);
  return{R,RC,K,V,ind:xInd(RC),casos:xCasosInd(K),activos:new Set([...RC,...K,...V].map(x=>x.uid)).size,inter:RC.length+K.length+V.length};
}
function xInd(RC){
  const pos=(xcfg().positivos||[4,5]).map(Number);const o={csat:{pos:0,val:0,pct:null},nps:{p:0,pa:0,d:0,n:0,score:null,dist:Array(11).fill(0)},ces:{sum:0,n:0,avg:null,dist:{},facil:0,neutro:0,dificil:0},sum:0,nr:0,prom:null};
  for(const r of RC){const e=get('encuestas',r.encuestaId);if(!e)continue;for(const q of e.preguntas||[]){const v=r.respuestas?.[q.id];if(v==null||v==='')continue;const ind=q.indicador===undefined?XIND_DEF[q.tipo]:q.indicador;const num=+v;if(isNaN(num))continue;
    if(ind==='csat'){o.csat.val++;if((q.positivos&&q.positivos.length?q.positivos.map(Number):pos).includes(num))o.csat.pos++;o.sum+=num;o.nr++}
    else if(ind==='nps'){o.nps.n++;o.nps.dist[num]=(o.nps.dist[num]||0)+1;if(num>=9)o.nps.p++;else if(num>=7)o.nps.pa++;else o.nps.d++}
    else if(ind==='ces'){const sc=q.escala||5;o.ces.n++;o.ces.sum+=1+(num-1)*4/(sc-1);o.ces.dist[`${num}/${sc}`]=(o.ces.dist[`${num}/${sc}`]||0)+1;if(num>=sc-1)o.ces.facil++;else if(num<=2)o.ces.dificil++;else o.ces.neutro++}}}
  o.csat.pct=o.csat.val?100*o.csat.pos/o.csat.val:null;o.nps.score=o.nps.n?100*(o.nps.p-o.nps.d)/o.nps.n:null;o.ces.avg=o.ces.n?o.ces.sum/o.ces.n:null;o.prom=o.nr?o.sum/o.nr:null;return o;
}
function xCasosInd(K){
  const res=K.filter(c=>!ABIERTO(c)),tiempos=K.filter(c=>c.resueltoEn).map(c=>(Date.parse(c.resueltoEn)-Date.parse(c.creado))/3600e3);
  const qr=K.filter(c=>['queja','reclamo'].includes(c.tipo)&&!c.anonimo);const per={};qr.forEach(c=>per[c.uid]=(per[c.uid]||0)+1);const ids=Object.keys(per);
  const sat=K.filter(c=>c.satisfaccionCierre);const pos=(xcfg().positivos||[4,5]).map(Number);
  return{total:K.length,quejas:K.filter(c=>['queja','reclamo'].includes(c.tipo)).length,pend:K.filter(ABIERTO).length,esc:K.filter(c=>(c.nivel||1)>1||c.estado==='escalado').length,res:res.length,pctRes:K.length?100*res.length/K.length:null,
    tprom:tiempos.length?tiempos.reduce((a,b)=>a+b,0)/tiempos.length:null,tiempos,reinc:ids.length?100*ids.filter(i=>per[i]>1).length/ids.length:null,satPost:sat.length?100*sat.filter(c=>pos.includes(+c.satisfaccionCierre)).length/sat.length:null,venc:K.filter(xVencido).length};
}
function xGrupo(RC,keyFn,labFn){const g={};RC.forEach(r=>{const k=keyFn(r)||'';(g[k]=g[k]||[]).push(r)});return Object.entries(g).map(([k,rs])=>{const i=xInd(rs);return{k,l:labFn(k),n:rs.length,csat:i.csat.pct,nps:i.nps.score,ces:i.ces.avg,prom:i.prom}})}
const xMes=f=>String(f||'').slice(0,7);
function xKpis(M){const i=M.ind,k=M.casos;return[['Usuarios registrados',xUsuarios().filter(u=>u.estado!=='inactivo').length,''],['Usuarios activos',M.activos,''],['Usuarios que usan servicios',new Set([...M.V,...M.RC.filter(r=>r.servicioId)].map(x=>x.uid)).size,''],['Total de interacciones',M.inter,''],['Encuestas respondidas',M.RC.length,''],['Satisfacción general (CSAT)',i.csat.pct,'%'],['NPS',i.nps.score,''],['CES (1 a 5)',i.ces.avg,''],['Quejas y reclamos',k.quejas,''],['Casos pendientes',k.pend,''],['Casos escalados',k.esc,''],['Casos resueltos',k.res,''],['Tiempo promedio de atención (h)',k.tprom,'']]}

/* ---------- dashboard ---------- */
function xbResumen(el){
  const d=S.x.d,M=xRange(d.desde,d.hasta),cs=getComputedStyle(document.documentElement),col=n=>cs.getPropertyValue(n).trim();
  const ks=xKpis(M);let comp='';
  if(d.comp&&d.cDesde&&d.cHasta){const B=xRange(d.cDesde,d.cHasta),kb=xKpis(B);comp=`<h2 class="xh2">Comparación de periodos</h2><div class="tbl" style="margin-bottom:22px"><table><thead><tr><th>Indicador</th><th>Periodo A (${esc(d.desde)} a ${esc(d.hasta)})</th><th>Periodo B (${esc(d.cDesde)} a ${esc(d.cHasta)})</th><th>Variación A frente a B</th></tr></thead><tbody>${ks.map(([l,v,u],i)=>{const b=kb[i][1];const dv=v!=null&&b!=null?v-b:null;return`<tr><td>${l}</td><td>${f1(v)}${v!=null?u:''}</td><td>${f1(b)}${b!=null?u:''}</td><td>${dv==null?'—':(dv>0?'+':'')+f1(dv)}</td></tr>`}).join('')}</tbody></table></div>`}
  const U=xUsuarios().filter(u=>(!d.tipo||u.tipoUsuarioId===d.tipo)&&(!d.prog||xn(u.programa)===d.prog)&&(!d.fac||xn(xFac(u))===d.fac));
  const cnt=(arr,f)=>{const o={};arr.forEach(x=>{const k=f(x)||'Sin dato';o[k]=(o[k]||0)+1});return Object.entries(o).map(([l,v])=>({l,v})).sort((a,b)=>b.v-a.v)};
  const usoS={};[...M.V,...M.RC].forEach(x=>{if(x.servicioId)usoS[x.servicioId]=(usoS[x.servicioId]||0)+1});
  const usoL=sorted(act('servicios')).map(s=>({l:s.nombre,v:usoS[s.id]||0}));
  const mesesU={};[...M.V.map(x=>x.fecha),...M.RC.map(r=>r.finalizada),...M.K.map(c=>c.creado)].forEach(f=>{const m=xMes(f);if(m)mesesU[m]=(mesesU[m]||0)+1});const mk=Object.keys(mesesU).sort();
  const pctFmt=v=>v==null?'—':f1(v)+'%';
  const gS=xGrupo(M.RC,r=>r.servicioId,xServNom).filter(x=>x.csat!=null).sort((a,b)=>b.csat-a.csat);
  const gT=xGrupo(M.RC,r=>r.perfil?.tipoUsuarioId,k=>get('tiposUsuario',k)?.nombre||'Sin dato').filter(x=>x.csat!=null);
  const evo={};M.RC.forEach(r=>{const m=xMes(r.finalizada);(evo[m]=evo[m]||[]).push(r)});const ek=Object.keys(evo).sort();
  const nps=M.ind.nps,ces=M.ind.ces,K=M.K,kc=M.casos;
  const kmes={};K.forEach(c=>{const m=xMes(c.creado);kmes[m]=(kmes[m]||0)+1});const kk=Object.keys(kmes).sort();
  const bk=[['Menos de 24 h',0,24],['1 a 3 días',24,72],['3 a 7 días',72,168],['Más de 7 días',168,1e9]].map(([l,a,b])=>({l,v:kc.tiempos.filter(t=>t>=a&&t<b).length}));
  const ch=(t,p,b)=>`<div class="chart"><h3>${t}</h3><p>${p}</p>${b}</div>`;
  el.innerHTML=`<div class="kpis">${ks.map(([l,v,u])=>`<div class="kpi"><b>${v==null?'—':f1(v)+u}</b><span>${l}</span></div>`).join('')}</div>${comp}
  ${M.RC.length+K.length+M.V.length?'':'<div class="empty"><b>Sin datos en este periodo</b>Los indicadores se alimentan solo de respuestas, solicitudes y reservas reales; aparecerán a medida que los usuarios participen.</div>'}
  ${M.RC.length&&M.RC.length<30?`<p class="note">Con ${M.RC.length} encuestas completas los resultados son orientativos; a partir de 30 respuestas los porcentajes son más estables.</p>`:''}
  <h2 class="xh2">Usuarios</h2><div class="charts">
  ${ch('Usuarios por tipo','Composición del registro de usuarios. Permite verificar si la participación refleja la población que atiende el CRAI.',hbars(cnt(U,u=>get('tiposUsuario',u.tipoUsuarioId)?.nombre)))}
  ${ch('Usuarios por programa académico','Programas con mayor presencia en el registro; los ausentes son población por atraer.',hbars(cnt(U,u=>u.programa).slice(0,10)))}
  ${ch('Usuarios por facultad','Distribución por facultad según el catálogo de programas.',hbars(cnt(U,u=>xFac(u))))}
  </div><h2 class="xh2">Usabilidad de los servicios</h2><div class="charts">
  ${ch('Uso de servicios por periodo','Interacciones mensuales: reservas, encuestas completas y solicitudes. Muestra la estacionalidad de la demanda.',vbars(mk,[mk.map(m=>mesesU[m])],[col('--vino')]))}
  ${ch('Servicios más utilizados','Reservas vinculadas y evaluaciones por servicio. Concentran la experiencia de la mayoría de usuarios.',hbars(usoL.filter(x=>x.v).sort((a,b)=>b.v-a.v).slice(0,8)))}
  ${ch('Servicios menos utilizados','Servicios activos con menor uso registrado: candidatos a mayor difusión o a revisar su pertinencia.',hbars([...usoL].sort((a,b)=>a.v-b.v).slice(0,8)))}
  </div><h2 class="xh2">Satisfacción</h2><div class="charts">
  ${ch('Satisfacción por servicio (CSAT)','Porcentaje de calificaciones positivas. Por debajo de 70 % el servicio requiere un plan de mejora.',hbars(gS.map(x=>({l:`${x.l} (n=${x.n})`,v:Math.round(x.csat*10)/10})),v=>v+'%'))}
  ${ch('Satisfacción por tipo de usuario','Diferencias entre grupos que pueden indicar necesidades no cubiertas.',hbars(gT.map(x=>({l:`${x.l} (n=${x.n})`,v:Math.round(x.csat*10)/10})),v=>v+'%'))}
  ${ch('Evolución histórica de la satisfacción','CSAT mensual. Una caída sostenida de dos meses o más es una alerta temprana.',vbars(ek,[ek.map(m=>Math.round((xInd(evo[m]).csat.pct||0)*10)/10)],[col('--ok')]))}
  ${ch(`Distribución de NPS: ${f1(nps.score)}`,`Promotores ${nps.p}, pasivos ${nps.pa}, detractores ${nps.d}. NPS = % promotores − % detractores; por encima de 0 hay más recomendadores que críticos.`,vbars([...Array(11).keys()].map(String),[nps.dist.map(v=>v||0)],[col('--res')]))}
  ${ch(`Distribución de CES: ${f1(ces.avg)} de 5`,'Esfuerzo percibido para usar el servicio (mayor es más fácil). Un alto porcentaje de difícil señala procesos por simplificar.',hbars([{l:'Fácil',v:ces.facil},{l:'Neutral',v:ces.neutro},{l:'Difícil',v:ces.dificil}]))}
  </div><h2 class="xh2">Quejas y solicitudes</h2><div class="charts">
  ${ch('Solicitudes por categoría','Tipo de solicitud. Más sugerencias y felicitaciones que quejas indica una relación constructiva con los usuarios.',hbars(cnt(K,c=>CASO_TIPOS[c.tipo])))}
  ${ch('Quejas y reclamos por servicio','Servicios que concentran inconformidades: prioridad para el análisis de causas.',hbars(cnt(K.filter(c=>['queja','reclamo'].includes(c.tipo)),c=>xServNom(c.servicioId)).slice(0,8)))}
  ${ch('Casos por estado',`Estado actual de los casos del periodo. Vencidos según tiempo objetivo: ${kc.venc}.`,hbars(cnt(K,c=>CASO_EST[c.estado])))}
  ${ch(`Tiempo de resolución: promedio ${f1(kc.tprom)} h`,`Casos resueltos según tiempo transcurrido desde la recepción. Reincidencia: ${pctFmt(kc.reinc)}; satisfacción posterior a la solución: ${pctFmt(kc.satPost)}.`,hbars(bk))}
  ${ch('Fallas técnicas por equipo','Solicitudes de mantenimiento por equipo. Un equipo con reportes repetidos es candidato a revisión de fondo o reemplazo.',hbars(cnt(K.filter(c=>c.tipo==='mantenimiento'),c=>c.equipo?`${c.equipo.codigo} ${c.equipo.nombre}`:'Sin equipo').slice(0,10)))}
  ${ch('Posibles causas de falla','Causas señaladas por los usuarios, separadas en hardware y software. Orientan el mantenimiento preventivo y la compra de repuestos.',hbars(xCausasCnt(K).slice(0,10)))}
  ${ch('Evolución mensual de las solicitudes','Volumen de casos por mes. Picos coinciden con cambios en servicios o periodos académicos.',vbars(kk,[kk.map(m=>kmes[m])],[col('--blk')]))}
  </div>`;
}

/* ---------- ficha de indicadores ---------- */
const XDEF=[
 ['CSAT – Satisfacción general','(Respuestas positivas ÷ respuestas válidas) × 100','Porcentaje de respuestas positivas en preguntas de satisfacción 1 a 5, estrellas y evaluación del servicio. Los valores positivos se configuran por pregunta o en Correo y escalamiento (por defecto 4 y 5).','Respuestas de encuestas completas',M=>f1(M.ind.csat.pct)+'%'],
 ['NPS – Net Promoter Score','% promotores (9 y 10) − % detractores (0 a 6)','Disposición a recomendar los servicios del CRAI. Rango de −100 a 100.','Preguntas de tipo NPS',M=>f1(M.ind.nps.score)],
 ['CES – Customer Effort Score','Promedio del esfuerzo normalizado a escala 1 a 5','Facilidad percibida para usar el servicio; 5 es muy fácil. Las escalas de 7 puntos se normalizan a 5.','Preguntas de tipo CES',M=>f1(M.ind.ces.avg)],
 ['Calificación promedio','Suma de calificaciones ÷ número de calificaciones','Promedio de las preguntas de satisfacción en escala 1 a 5.','Preguntas CSAT',M=>f1(M.ind.prom)],
 ['Encuestas aplicadas','Número de encuestas iniciadas','Personas que comenzaron una encuesta.','Respuestas iniciadas',M=>M.R.length],
 ['Encuestas completadas','Número de encuestas enviadas','Encuestas con todas las preguntas obligatorias respondidas.','Respuestas completas',M=>M.RC.length],
 ['Encuestas incompletas','Iniciadas − completadas','Encuestas abandonadas antes de enviarse.','Respuestas iniciadas',M=>M.R.length-M.RC.length],
 ['Tasa de respuesta','(Completadas ÷ iniciadas) × 100','Proporción de encuestas iniciadas que se completan. Valores bajos sugieren encuestas largas.','Respuestas',M=>M.R.length?f1(100*M.RC.length/M.R.length)+'%':'—'],
 ['Participación por servicio','Número de servicios con al menos una evaluación','Cobertura de la evaluación sobre el catálogo de servicios.','Respuestas completas',M=>`${new Set(M.RC.map(r=>r.servicioId).filter(Boolean)).size} de ${act('servicios').length}`],
 ['Quejas recibidas','Casos de tipo queja + reclamo','Volumen de inconformidades formales.','Casos',M=>M.casos.quejas],
 ['Casos resueltos','(Resueltos + cerrados) ÷ total de casos × 100','Capacidad de cierre de las solicitudes del periodo.','Casos',M=>f1(M.casos.pctRes)+'%'],
 ['Tiempo promedio de atención','Promedio de (fecha de solución − fecha de recepción), en horas','Rapidez de respuesta del CRAI en casos resueltos.','Casos resueltos',M=>f1(M.casos.tprom)+' h'],
 ['Reincidencia','Usuarios identificados con 2 o más quejas o reclamos ÷ usuarios identificados con quejas × 100','Proporción de usuarios que vuelven a presentar inconformidades.','Casos identificados',M=>f1(M.casos.reinc)+'%'],
 ['Satisfacción posterior a la solución','Calificaciones de cierre positivas ÷ calificaciones de cierre × 100','Percepción del usuario sobre cómo se resolvió su caso.','Calificación de cierre',M=>f1(M.casos.satPost)+'%'],
 ['Usuarios activos','Usuarios distintos con al menos una reserva, encuesta o solicitud','Alcance real de los servicios en el periodo.','Reservas, encuestas y casos',M=>M.activos],
 ['Total de interacciones','Reservas + encuestas completas + solicitudes','Volumen total de contacto de los usuarios con el CRAI.','Reservas, encuestas y casos',M=>M.inter]];
function xbIndicadores(el){const d=S.x.d,M=xRange(d.desde,d.hasta);el.innerHTML=tbl(['Indicador','Fórmula','Descripción','Fuente','Periodo','Valor'],XDEF.map(([n,f,ds,src,fn])=>[`<b>${esc(n)}</b>`,esc(f),esc(ds),esc(src),`${esc(d.desde)} a ${esc(d.hasta)}`,`<b>${esc(fn(M))}</b>`]))}

/* ---------- encuestas: administración ---------- */
function xbEncuestas(el){
  if(S.x.draft){if(el.dataset.ed!==S.x.draft.id)xEditor(el);return}el.dataset.ed='';
  if(S.x.encRes)return xResultados(el,S.x.encRes);
  const resp=xResp();const es=C('encuestas').sort((a,b)=>(a.plantilla===b.plantilla?0:a.plantilla?1:-1)||(a.orden??99)-(b.orden??99));
  el.innerHTML=tbl(['Encuesta','Estado','Servicios','Vigencia','Respuestas','Acciones'],es.map(e=>{const n=resp.filter(r=>r.encuestaId===e.id&&r.completa).length;return[`<b>${esc(e.titulo)}</b>${e.plantilla?' <span class="demo">Plantilla</span>':''}<br><span class="note">${(e.preguntas||[]).length} preguntas · ${e.identificacion==='identificada'?'Identificada':'Confidencial'}</span>`,
    `<span class="st ${e.estado==='publicada'?'st-en_curso':e.estado==='cerrada'?'st-cancelada':'st-pendiente'}">${{publicada:'Publicada',borrador:'Borrador',cerrada:'Cerrada'}[e.estado]||e.estado}</span>${e.estado==='publicada'&&!xEncAbierta(e)?'<br><span class="note">Fuera de fechas</span>':''}`,
    esc((e.servicioIds||[]).map(xServNom).slice(0,3).join(', ')+((e.servicioIds||[]).length>3?'…':'')),`${esc(e.inicio||'—')} a ${esc(e.fin||'—')}`,n,
    `<div class="acts"><button class="btn sm" data-ee="${e.id}">Editar</button><button class="btn sm" data-er="${e.id}">Resultados</button><button class="btn sm" data-ed2="${e.id}">Duplicar</button>${e.estado==='publicada'?`<button class="btn sm" data-eq="${e.id}">Enlace y QR</button><button class="btn sm" data-ec="${e.id}">Cerrar</button>`:`<button class="btn sm pri" data-ep="${e.id}">Publicar</button>`}<button class="btn sm dan" data-ex="${e.id}">Eliminar</button></div>`]}),'Aún no hay encuestas.');
  const on=(a,fn)=>$$(`[${a}]`,el).forEach(b=>b.onclick=()=>fn(get('encuestas',b.getAttribute(a))));
  on('data-ee',e=>{S.x.draft=JSON.parse(JSON.stringify(e));renderAdminBody()});
  on('data-er',e=>{S.x.encRes=e.id;renderAdminBody()});
  on('data-ed2',async e=>{const id='enc-'+Date.now().toString(36)+rnd(3);const{id:_,...rest}=e;try{await S.db.doc('encuestas/'+id).set({...JSON.parse(JSON.stringify(rest)),titulo:e.titulo+' (copia)',estado:'borrador',plantilla:false,creado:new Date().toISOString()});await audit('Duplicó encuesta',e.titulo);toast('Encuesta duplicada como borrador.')}catch(x){toast(x.message)}});
  on('data-ep',async e=>{if(!(e.preguntas||[]).some(q=>q.activa!==false)){toast('Agrega al menos una pregunta activa antes de publicar.');return}if(!(e.servicioIds||[]).length){toast('Asocia al menos un servicio antes de publicar.');return}try{await S.db.doc('encuestas/'+e.id).update({estado:'publicada',inicio:e.inicio||hoy(),publicada:new Date().toISOString()});await audit('Publicó encuesta',e.titulo);toast('Encuesta publicada.')}catch(x){toast(x.message)}});
  on('data-ec',async e=>{try{await S.db.doc('encuestas/'+e.id).update({estado:'cerrada'});await audit('Cerró encuesta',e.titulo);toast('Encuesta cerrada.')}catch(x){toast(x.message)}});
  on('data-ex',async e=>{if(!await confirmDlg('Eliminar encuesta',`«${e.titulo}» dejará de mostrarse. Sus respuestas se conservan para los indicadores históricos.`,'Eliminar'))return;try{await S.db.doc('encuestas/'+e.id).update({eliminado:true,estado:'cerrada'});await audit('Eliminó encuesta',e.titulo)}catch(x){toast(x.message)}});
  on('data-eq',e=>{const u=xcfg().urlPublica;const link=u?`${u}#encuesta-${e.id}`:'';const d=$('#dlg');
    d.innerHTML=`<form method="dialog"><div class="dh"><div><h3>Enlace y QR</h3><p>${esc(e.titulo)}</p></div><button class="btn sm x" value="x">Cerrar</button></div><div class="db">${link?`<label class="f">Enlace público<input type="text" readonly value="${esc(link)}" onclick="this.select()"></label><div class="qr" id="eqr"></div><p class="note">El enlace abre la encuesta para quienes tienen acceso a esta plataforma. Imprime el QR en los puntos de atención.</p>`:'<p class="err">Configura la URL pública de la plataforma en Correo y escalamiento para generar el enlace y el QR.</p>'}</div></form>`;d.showModal();if(link)qr($('#eqr'),link)});
}
const XNEWQ=t=>({id:'q'+Date.now().toString(36)+rnd(3),tipo:t,texto:{servicio:'¿Cómo calificas el servicio recibido?',nps:'¿Qué tan probable es que recomiendes los servicios del CRAI a otra persona?',ces:'¿Qué tan fácil fue utilizar este servicio del CRAI?'}[t]||'Nueva pregunta',requerida:false,activa:true,opciones:['unica','multiple'].includes(t)?['Opción 1','Opción 2']:[],escala:t==='ces'?5:undefined,indicador:XIND_DEF[t]||null});
function xEditor(el){
  const e=S.x.draft;el.dataset.ed=e.id;const sy=window.scrollY;
  const qsel=(q,i)=>{const prev=e.preguntas.slice(0,i).filter(p=>!['abierta','larga'].includes(p.tipo));const ref=prev.find(p=>p.id===q.cond?.q);
    return`<div class="fgrid" style="margin-top:8px"><label class="f">Mostrar solo si<select data-k="condq" data-i="${i}"><option value="">Siempre visible</option>${prev.map(p=>`<option value="${p.id}"${q.cond?.q===p.id?' selected':''}>${esc(p.texto.slice(0,60))}</option>`).join('')}</select></label>${ref?`<fieldset class="full" style="border:0;padding:0;margin:0"><legend class="note">La respuesta es alguna de</legend><div class="checks">${qOpts(ref).map(([v,l])=>`<label class="chk"><input type="checkbox" data-k="condv" data-i="${i}" value="${esc(v)}"${(q.cond?.vals||[]).map(String).includes(String(v))?' checked':''}> ${esc(l)}</label>`).join('')}</div></fieldset>`:''}</div>`};
  el.innerHTML=`<div class="tools"><button class="btn" id="xeBack">Volver sin guardar</button><button class="btn pri" id="xeSave">Guardar encuesta</button><span class="note" id="xeMsg">Los cambios se guardan al pulsar Guardar encuesta.</span></div>
  <div class="panel" style="margin-bottom:16px"><h2>Datos generales</h2><div class="fgrid">
   <label class="f full">Título *<input type="text" data-g="titulo" value="${esc(e.titulo)}"></label><label class="f full">Descripción<textarea data-g="descripcion">${esc(e.descripcion||'')}</textarea></label>
   <label class="f">Fecha de inicio<input type="date" data-g="inicio" value="${esc(e.inicio||'')}"></label><label class="f">Fecha de finalización<input type="date" data-g="fin" value="${esc(e.fin||'')}"></label>
   <label class="f">Identificación<select data-g="identificacion"><option value="confidencial"${e.identificacion!=='identificada'?' selected':''}>Confidencial (sin nombre)</option><option value="identificada"${e.identificacion==='identificada'?' selected':''}>Identificada</option></select></label><label class="f">Orden en el portal<input type="number" data-g="orden" value="${esc(e.orden??'')}"></label>
   <fieldset class="full" style="border:0;padding:0;margin:0"><legend class="note" style="font-weight:600">Servicios asociados *</legend><div class="checks">${sorted(act('servicios')).map(s=>`<label class="chk"><input type="checkbox" data-gl="servicioIds" value="${s.id}"${(e.servicioIds||[]).includes(s.id)?' checked':''}> ${esc(s.nombre)}</label>`).join('')}</div></fieldset>
   <fieldset class="full" style="border:0;padding:0;margin:0"><legend class="note" style="font-weight:600">Población objetivo (ninguno = todos)</legend><div class="checks">${sorted(act('tiposUsuario')).map(t=>`<label class="chk"><input type="checkbox" data-gl="poblacion" value="${t.id}"${(e.poblacion||[]).includes(t.id)?' checked':''}> ${esc(t.nombre)}</label>`).join('')}</div></fieldset></div></div>
  <div class="panel" style="margin-bottom:16px"><h2>Secciones</h2>${(e.secciones||[]).map((s,i)=>`<div class="tools" style="margin-bottom:8px"><label class="f" style="flex:1">Sección ${i+1}<input type="text" data-s="${i}" value="${esc(s.titulo)}"></label><button class="btn sm dan" data-sx="${i}">Quitar</button></div>`).join('')||'<p class="note">Sin secciones: las preguntas se muestran en una sola página.</p>'}<button class="btn sm" id="xeAddS">Agregar sección</button></div>
  <h2 class="xh2">Preguntas</h2>${e.preguntas.map((q,i)=>`<div class="panel xqe" style="margin-bottom:12px"><div class="tools" style="margin-bottom:8px;justify-content:space-between"><b>Pregunta ${i+1} · ${esc(XQT[q.tipo])}</b><span class="acts" style="display:flex;gap:6px"><button class="btn sm" data-up="${i}"${i?'':' disabled'} aria-label="Subir">↑</button><button class="btn sm" data-dn="${i}"${i<e.preguntas.length-1?'':' disabled'} aria-label="Bajar">↓</button><button class="btn sm dan" data-qx="${i}">Eliminar</button></span></div>
   <div class="fgrid"><label class="f full">Texto de la pregunta<input type="text" data-k="texto" data-i="${i}" value="${esc(q.texto)}"></label>
   <label class="f">Tipo<select data-k="tipo" data-i="${i}">${Object.entries(XQT).map(([k,v])=>`<option value="${k}"${q.tipo===k?' selected':''}>${v}</option>`).join('')}</select></label>
   <label class="f">Sección<select data-k="seccionId" data-i="${i}"><option value="">Sin sección</option>${(e.secciones||[]).map(s=>`<option value="${s.id}"${q.seccionId===s.id?' selected':''}>${esc(s.titulo)}</option>`).join('')}</select></label>
   ${['unica','multiple'].includes(q.tipo)?`<label class="f full">Opciones (una por línea)<textarea data-k="opciones" data-i="${i}">${esc((q.opciones||[]).join('\n'))}</textarea></label>`:''}
   ${!['abierta','larga','multiple','unica','sino'].includes(q.tipo)?`<label class="f">Indicador que alimenta<select data-k="indicador" data-i="${i}"><option value="">Ninguno</option>${[['csat','CSAT'],['nps','NPS'],['ces','CES']].map(([k,l])=>`<option value="${k}"${q.indicador===k?' selected':''}>${l}</option>`).join('')}</select></label>`:''}
   ${q.indicador==='csat'?`<label class="f">Valores positivos (vacío = configuración general)<input type="text" data-k="positivos" data-i="${i}" value="${esc((q.positivos||[]).join(','))}" placeholder="4,5"></label>`:''}
   ${q.tipo==='ces'?`<label class="f">Escala<select data-k="escala" data-i="${i}"><option value="5"${(q.escala||5)===5?' selected':''}>1 a 5</option><option value="7"${q.escala===7?' selected':''}>1 a 7</option></select></label>`:''}
   <label class="chk"><input type="checkbox" data-k="requerida" data-i="${i}"${q.requerida?' checked':''}> Obligatoria</label><label class="chk"><input type="checkbox" data-k="activa" data-i="${i}"${q.activa!==false?' checked':''}> Activa</label>
   ${q.tipo==='sino'?`<label class="chk"><input type="checkbox" data-k="abreCaso" data-i="${i}"${q.abreCaso?' checked':''}> Si responde Sí, ofrecer registrar una queja o solicitud</label><label class="chk"><input type="checkbox" data-k="contacto" data-i="${i}"${q.contacto?' checked':''}> Si responde Sí, autoriza contacto del CRAI</label>`:''}</div>${qsel(q,i)}</div>`).join('')}
  <div class="tools"><label class="f">Tipo de pregunta<select id="xeNT">${Object.entries(XQT).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><button class="btn pri" id="xeAddQ">Agregar pregunta</button></div>`;
  window.scrollTo(0,sy);
  const rer=()=>{el.dataset.ed='';xEditor(el)};
  $$('[data-g]',el).forEach(x=>x.oninput=x.onchange=()=>{e[x.dataset.g]=x.type==='number'?(x.value===''?null:+x.value):x.value});
  $$('[data-gl]',el).forEach(x=>x.onchange=()=>{e[x.dataset.gl]=$$(`[data-gl="${x.dataset.gl}"]:checked`,el).map(y=>y.value)});
  $$('[data-s]',el).forEach(x=>x.oninput=()=>{e.secciones[+x.dataset.s].titulo=x.value});
  $$('[data-sx]',el).forEach(x=>x.onclick=()=>{const s=e.secciones.splice(+x.dataset.sx,1)[0];e.preguntas.forEach(q=>{if(q.seccionId===s.id)q.seccionId=''});rer()});
  $('#xeAddS').onclick=()=>{e.secciones=[...(e.secciones||[]),{id:'s'+Date.now().toString(36),titulo:`Sección ${(e.secciones||[]).length+1}`}];rer()};
  $$('[data-k]',el).forEach(x=>{const h=()=>{const q=e.preguntas[+x.dataset.i],k=x.dataset.k;
    if(k==='condq'){q.cond=x.value?{q:x.value,vals:[]}:null;return rer()}
    if(k==='condv'){q.cond.vals=$$(`[data-k="condv"][data-i="${x.dataset.i}"]:checked`,el).map(y=>y.value);return}
    if(x.type==='checkbox'){q[k]=x.checked;return}
    if(k==='opciones'){q.opciones=x.value.split('\n').map(s=>s.trim()).filter(Boolean);return}
    if(k==='positivos'){q.positivos=x.value.split(',').map(s=>+s.trim()).filter(n=>!isNaN(n)&&s!=='');return}
    if(k==='escala'){q.escala=+x.value;return}
    if(k==='indicador'){q.indicador=x.value||null;return rer()}
    q[k]=x.value;if(k==='tipo'){q.indicador=XIND_DEF[x.value]||null;if(['unica','multiple'].includes(x.value)&&!(q.opciones||[]).length)q.opciones=['Opción 1','Opción 2'];if(x.value==='ces'&&!q.escala)q.escala=5;e.preguntas.forEach(o=>{if(o.cond?.q===q.id)o.cond.vals=[]});rer()}};
    x.addEventListener(x.tagName==='SELECT'||x.type==='checkbox'?'change':'input',h)});
  const mv=(i,j)=>{const a=e.preguntas;[a[i],a[j]]=[a[j],a[i]];a.forEach((q,k)=>{if(q.cond&&a.findIndex(p=>p.id===q.cond.q)>=k)q.cond=null});rer()};
  $$('[data-up]',el).forEach(x=>x.onclick=()=>mv(+x.dataset.up,+x.dataset.up-1));$$('[data-dn]',el).forEach(x=>x.onclick=()=>mv(+x.dataset.dn,+x.dataset.dn+1));
  $$('[data-qx]',el).forEach(x=>x.onclick=()=>{const q=e.preguntas.splice(+x.dataset.qx,1)[0];e.preguntas.forEach(o=>{if(o.cond?.q===q.id)o.cond=null});rer()});
  $('#xeAddQ').onclick=()=>{e.preguntas.push(XNEWQ($('#xeNT').value));rer()};
  $('#xeBack').onclick=()=>{S.x.draft=null;renderAdminBody()};
  $('#xeSave').onclick=async()=>{const err=[];if(!e.titulo.trim())err.push('El título es obligatorio.');if(!e.preguntas.length)err.push('Agrega al menos una pregunta.');if(e.preguntas.some(q=>!q.texto.trim()))err.push('Todas las preguntas necesitan texto.');if(e.preguntas.some(q=>['unica','multiple'].includes(q.tipo)&&(q.opciones||[]).length<2))err.push('Las preguntas de selección necesitan al menos dos opciones.');if(e.preguntas.some(q=>q.cond&&!(q.cond.vals||[]).length))err.push('Las condiciones deben tener al menos un valor marcado.');if(e.inicio&&e.fin&&e.fin<e.inicio)err.push('La fecha final es anterior a la inicial.');
    if(err.length){$('#xeMsg').innerHTML=`<span style="color:var(--blk)">${esc(err.join(' '))}</span>`;return}
    const{_nuevo,...doc}=e;doc.preguntas=doc.preguntas.map(q=>JSON.parse(JSON.stringify(q)));
    try{await S.db.doc('encuestas/'+e.id).set({...doc,actualizado:new Date().toISOString()});await audit(_nuevo?'Creó encuesta':'Editó encuesta',e.titulo);toast('Encuesta guardada.');S.x.draft=null;renderAdminBody()}catch(x){$('#xeMsg').textContent=x.message}};
}
function xResultados(el,id){
  const e=get('encuestas',id);if(!e){S.x.encRes=null;return}const all=xResp().filter(r=>r.encuestaId===id);const sv=S.x.resServ||'';
  const R=all.filter(r=>!sv||r.servicioId===sv),RC=R.filter(r=>r.completa),ind=xInd(RC);
  const pob=(e.poblacion||[]).length?xUsuarios().filter(u=>e.poblacion.includes(u.tipoUsuarioId)).length:xUsuarios().length;const resp=new Set(RC.map(r=>r.uid)).size;
  el.innerHTML=`<div class="tools"><button class="btn" id="xrB">Volver a encuestas</button><label class="f">Servicio<select id="xrS"><option value="">Todos</option>${(e.servicioIds||[]).map(s=>`<option value="${s}"${sv===s?' selected':''}>${esc(xServNom(s))}</option>`).join('')}</select></label><span class="note">Resultados en tiempo real.</span></div>
  <h2 class="xh2">${esc(e.titulo)}</h2><div class="kpis">${[['Iniciadas',R.length],['Completadas',RC.length],['Tasa de respuesta',R.length?f1(100*RC.length/R.length)+'%':'—'],['Cobertura de la población objetivo',pob?f1(100*resp/pob)+'%':'—'],['CSAT',ind.csat.pct==null?'—':f1(ind.csat.pct)+'%'],['NPS',f1(ind.nps.score)],['CES',f1(ind.ces.avg)]].map(([l,v])=>`<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
  <div class="charts">${(e.preguntas||[]).map(q=>{const vals=RC.map(r=>r.respuestas?.[q.id]).filter(v=>v!=null&&v!=='');
    if(['abierta','larga'].includes(q.tipo))return`<div class="chart"><h3>${esc(q.texto)}</h3><p>${vals.length} respuestas abiertas. Consulta el detalle en Respuestas abiertas.</p>${vals.slice(-5).reverse().map(v=>`<p style="margin:4px 0;color:var(--ink)">“${esc(String(v).slice(0,220))}”</p>`).join('')}</div>`;
    const c={};vals.flat().forEach(v=>c[v]=(c[v]||0)+1);const nums=vals.filter(v=>!isNaN(+v)&&!['unica','multiple','sino'].includes(q.tipo)).map(Number);
    return`<div class="chart"><h3>${esc(q.texto)}</h3><p>${vals.length} respuestas${nums.length?` · promedio ${f1(nums.reduce((a,b)=>a+b,0)/nums.length)}`:''}${q.cond?' · pregunta condicional':''}</p>${hbars(qOpts(q).map(([v,l])=>({l:String(l),v:c[v]||0})),v=>v+(vals.length?` (${Math.round(100*v/vals.length)}%)`:''))}</div>`}).join('')}</div>`;
  $('#xrB').onclick=()=>{S.x.encRes=null;S.x.resServ='';renderAdminBody()};$('#xrS').onchange=x=>{S.x.resServ=x.target.value;renderAdminBody()};
}

/* ---------- servicios ---------- */
CRUD.servCategorias={t:'categoría de servicios',f:()=>[{k:'nombre',label:'Nombre',type:'text',req:1},{k:'orden',label:'Orden',type:'number'},{k:'descripcion',label:'Descripción',type:'textarea'},{k:'activo',label:'Activa',type:'toggle'}],cols:[['Nombre',x=>esc(x.nombre)],['Orden',x=>x.orden??''],['Servicios',x=>C('servicios').filter(s=>s.categoriaId===x.id).length]],def:{activo:true}};
CRUD.servicios={t:'servicio',f:()=>[{k:'nombre',label:'Nombre',type:'text',req:1},{k:'categoriaId',label:'Categoría',type:'select',req:1,options:()=>sorted(C('servCategorias')).map(c=>[c.id,c.nombre])},{k:'descripcion',label:'Descripción',type:'textarea'},{k:'responsable',label:'Responsable',type:'text'},{k:'orden',label:'Orden dentro de la categoría',type:'number'},{k:'indicadores',label:'Indicadores relacionados',type:'checks',options:()=>[['csat','CSAT'],['nps','NPS'],['ces','CES']]},{k:'grupoReservaId',label:'Vincular uso con categoría general de CRAI Reserva',type:'select',options:()=>sorted(C('grupos')).map(g=>[g.id,g.nombre])},{k:'categoriaReservaId',label:'o con una subcategoría específica',type:'select',options:()=>sorted(C('categorias')).map(c=>[c.id,c.nombre])},{k:'activo',label:'Activo',type:'toggle'}],
  cols:[['Servicio',x=>`<b>${esc(x.nombre)}</b><br><span class="note">${esc(x.descripcion||'')}</span>`],['Categoría',x=>esc(get('servCategorias',x.categoriaId)?.nombre||'')],['Responsable',x=>esc(x.responsable||'Sin asignar')],['Encuestas asociadas',x=>C('encuestas').filter(e=>(e.servicioIds||[]).includes(x.id)).length],['Indicadores',x=>(x.indicadores||[]).map(s=>s.toUpperCase()).join(', ')],['Uso en Reserva',x=>x.categoriaReservaId?esc(get('categorias',x.categoriaReservaId)?.nombre||''):x.grupoReservaId?esc(get('grupos',x.grupoReservaId)?.nombre||''):'—'],['Orden',x=>x.orden??'']],def:{activo:true,indicadores:['csat','nps','ces']}};
CRUD.programas={t:'programa',f:()=>[{k:'nombre',label:'Programa académico',type:'text',req:1},{k:'nivel',label:'Nivel',type:'select',req:1,options:()=>[['Pregrado','Pregrado'],['Posgrado','Posgrado']]},{k:'facultad',label:'Facultad (opcional)',type:'select',options:()=>FACS.map(f=>[f,f])},{k:'activo',label:'Activo',type:'toggle'}],cols:[['Programa',x=>esc(x.nombre)],['Nivel',x=>esc(x.nivel||'')],['Facultad',x=>esc(x.facultad||'')]],def:{activo:true,nivel:'Pregrado'}};
function xbServicios(el){el.innerHTML=sorted(C('servCategorias')).map(c=>`<section class="cat-sec"><header><h2>${esc(c.nombre)}${c.activo===false?' <span class="note">(inactiva)</span>':''}</h2><span class="acts" style="display:flex;gap:6px"><button class="btn sm" data-ed="servCategorias|${c.id}">Editar categoría</button></span></header>${crudTable('servicios',sorted(C('servicios').filter(s=>s.categoriaId===c.id)))}</section>`).join('')+(C('servicios').filter(s=>!get('servCategorias',s.categoriaId)).length?`<section class="cat-sec"><header><h2>Sin categoría</h2></header>${crudTable('servicios',C('servicios').filter(s=>!get('servCategorias',s.categoriaId)))}</section>`:'')||'<div class="empty">Aún no hay servicios.</div>';bindCrud(el)}

/* ---------- usuarios ---------- */
function xInterUsuario(u){if(!u.uid)return{enc:[],cas:[],res:[]};return{enc:Object.entries(S.x.resp[u.uid]||{}).map(([id,r])=>({...r,id})),cas:Object.values(S.x.casos[u.uid]||{}),res:Object.values(S.todas[u.uid]||{})}}
function xbUsuarios(el){
  const f=S.x.uf,q=xn(f.q);const U=xUsuarios().filter(u=>(!q||xn(`${u.nombre} ${u.codigo} ${u.correo}`).includes(q))&&(!f.tipo||u.tipoUsuarioId===f.tipo)&&(!f.prog||xn(u.programa).includes(xn(f.prog)))&&(!f.fac||xn(xFac(u)).includes(xn(f.fac)))).sort((a,b)=>String(a.nombre).localeCompare(String(b.nombre),'es'));
  const all=xUsuarios(),part=all.filter(u=>{const i=xInterUsuario(u);return i.enc.length||i.cas.length||i.res.length});
  const byT={};all.forEach(u=>{const k=get('tiposUsuario',u.tipoUsuarioId)?.nombre||'Sin tipo';byT[k]=byT[k]||[0,0];byT[k][0]++});part.forEach(u=>{const k=get('tiposUsuario',u.tipoUsuarioId)?.nombre||'Sin tipo';byT[k][1]++});
  el.innerHTML=`<div class="kpis">${[['Usuarios registrados',all.length],['Con participación',part.length],['Tasa de participación',all.length?f1(100*part.length/all.length)+'%':'—'],['Inactivos',all.filter(u=>u.estado==='inactivo').length]].map(([l,v])=>`<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
  <div class="chart" style="margin-bottom:20px"><h3>Participación por tipo de usuario</h3><p>Porcentaje de usuarios registrados de cada tipo que han reservado, respondido encuestas o registrado solicitudes.</p>${hbars(Object.entries(byT).map(([l,[n,p]])=>({l:`${l} (${p} de ${n})`,v:n?Math.round(100*p/n):0})),v=>v+'%')}</div>
  ${tbl(['Identificación','Nombre','Correo','Tipo','Programa y facultad','Semestre','Estado','Interacciones',''],U.slice(0,500).map((u,i)=>{const it=xInterUsuario(u);return[esc(u.codigo||'—'),esc(u.nombre||''),esc(u.correo||''),esc(get('tiposUsuario',u.tipoUsuarioId)?.nombre||u.tipoTexto||''),`${esc(u.programa||'')}<br><span class="note">${esc(xFac(u))}</span>`,esc(u.semestre||''),`${u.estado==='inactivo'?'Inactivo':'Activo'}<br><span class="note">${esc(u.fuente)}</span>`,`${it.enc.filter(r=>r.completa).length} encuestas · ${it.cas.length} casos · ${it.res.length} reservas`,`<div class="acts"><button class="btn sm" data-uv="${i}">Ver</button>${u.dirId?`<button class="btn sm" data-ue="${i}">Editar</button>`:''}</div>`]}),'No hay usuarios con estos criterios.')}
  ${U.length>500?`<p class="note">Se muestran 500 de ${U.length}. Refina la búsqueda.</p>`:''}
  <section class="cat-sec" style="margin-top:28px"><header><h2>Programas y facultades</h2><button class="btn sm pri" data-new="programas">Agregar programa</button></header>${crudTable('programas',sorted(C('programas')))}</section>`;
  $$('[data-uv]',el).forEach(b=>b.onclick=()=>xUsuarioDet(U[+b.dataset.uv]));$$('[data-ue]',el).forEach(b=>b.onclick=()=>xUsuarioForm(U[+b.dataset.ue]));
  $$('[data-new]',el).forEach(b=>b.onclick=()=>formCRUD(b.dataset.new,null));bindCrud(el);
}
function xUsuarioDet(u){const it=xInterUsuario(u),d=$('#dlg');const servs=[...new Set([...it.enc.map(r=>r.servicioId),...it.cas.map(c=>c.servicioId)].filter(Boolean))].map(xServNom);
  d.innerHTML=`<form method="dialog"><div class="dh"><div><h3>${esc(u.nombre||'Usuario')}</h3><p>${esc(u.codigo||'')} · ${esc(get('tiposUsuario',u.tipoUsuarioId)?.nombre||'')}</p></div><button class="btn sm x" value="x">Cerrar</button></div><div class="db">
  <dl class="kv"><dt>Correo</dt><dd>${esc(u.correo||'—')}</dd><dt>Programa</dt><dd>${esc(u.programa||'—')}</dd><dt>Facultad</dt><dd>${esc(xFac(u)||'—')}</dd><dt>Semestre</dt><dd>${esc(u.semestre||'—')}</dd><dt>Dependencia</dt><dd>${esc(u.dependencia||'—')}</dd><dt>Estado</dt><dd>${u.estado==='inactivo'?'Inactivo':'Activo'}</dd><dt>Registro</dt><dd>${esc(fHora(u.fechaRegistro)||'—')}</dd><dt>Servicios evaluados o reportados</dt><dd>${esc(servs.join(', ')||'—')}</dd></dl>
  <p class="sec">Historial de encuestas</p>${it.enc.length?`<ul>${it.enc.map(r=>`<li>${esc(get('encuestas',r.encuestaId)?.titulo||'Encuesta')} · ${esc(xServNom(r.servicioId))} · ${esc(fHora(r.finalizada||r.iniciada))}${r.completa?'':' (incompleta)'}</li>`).join('')}</ul>`:'<p class="note">Sin encuestas.</p>'}
  <p class="sec">Solicitudes y quejas</p>${it.cas.length?`<ul>${it.cas.map(c=>`<li>${esc(c.radicado)} · ${esc(CASO_TIPOS[c.tipo])} · ${esc(CASO_EST[c.estado])}</li>`).join('')}</ul>`:'<p class="note">Sin solicitudes.</p>'}
  <p class="sec">Servicios utilizados (CRAI Reserva)</p>${it.res.length?`<ul>${it.res.slice(-10).reverse().map(x=>`<li>${esc(nomRec(x.recursoId))} · ${esc(x.fecha)} · ${esc(ESTADOS[x.estado]||x.estado)}</li>`).join('')}</ul>`:'<p class="note">Sin reservas.</p>'}
  ${!u.uid?'<p class="note">Este usuario aún no ha ingresado a la plataforma; su historial aparecerá cuando use su cuenta con el mismo código.</p>':''}</div></form>`;d.showModal()}
const XUF=()=>[{k:'codigo',label:'Identificación (sin puntos)',type:'text',req:1},{k:'nombre',label:'Nombre completo',type:'text',req:1},{k:'correo',label:'Correo electrónico',type:'email'},{k:'tipoUsuarioId',label:'Tipo de usuario',type:'select',req:1,options:()=>sorted(act('tiposUsuario')).map(t=>[t.id,t.nombre])},{k:'programa',label:'Programa académico',type:'text'},{k:'facultad',label:'Facultad',type:'select',options:()=>FACS.map(f=>[f,f])},{k:'semestre',label:'Semestre',type:'number'},{k:'dependencia',label:'Dependencia',type:'text'},{k:'estado',label:'Estado',type:'select',req:1,options:()=>[['activo','Activo'],['inactivo','Inactivo']]}];
function xUsuarioForm(u){openForm(u?'Editar usuario':'Registrar usuario',XUF(),u||{estado:'activo'},async v=>{if(v.correo&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.correo))throw new Error('Revisa el correo electrónico.');if(!v.facultad)v.facultad=xFac(v);const r=await xGuardarDir(v,u?.dirId);toast(r==='nuevo'?'Usuario registrado.':'El código ya existía: se actualizó el registro sin duplicarlo.');await audit(u?'Editó usuario':'Registró usuario',v.codigo)})}
async function xGuardarDir(v,dirId){v.codigo=String(v.codigo||'').replace(/[.\s,]/g,'');const id=dirId||slug(v.codigo).replace(/-/g,'')||slug(v.codigo);if(!id)throw new Error('Código no válido.');const ref=S.db.doc('directorio/'+id);const s=await ref.get();if(s.exists){await ref.update({...v,actualizado:new Date().toISOString()});return'actualizado'}await ref.set({...v,fechaRegistro:new Date().toISOString()});return'nuevo'}
async function xImportar(file){
  if(!window.XLSX){toast('No se pudo cargar el lector de Excel.');return}
  try{const isCsv=/\.csv$/i.test(file.name||'');const wb=isCsv?XLSX.read((await file.text()).replace(/^\ufeff/,''),{type:'string'}):XLSX.read(await file.arrayBuffer(),{type:'array'});const rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''}).slice(0,3000);
    const MAP={codigo:['codigo','código','codigo institucional','identificacion','identificación','documento','id'],nombre:['nombre','nombre completo','nombres'],correo:['correo','email','correo electronico','correo electrónico'],tipo:['tipo','tipo de usuario','tipo usuario'],programa:['programa','programa academico','programa académico'],facultad:['facultad'],semestre:['semestre'],dependencia:['dependencia'],estado:['estado']};
    const pick=(r,k)=>{for(const[h,v]of Object.entries(r))if(MAP[k].includes(xn(h))||MAP[k].map(xn).includes(xn(h)))return String(v).trim();return''};
    let nuevos=0,act2=0;const errs=[];const vistos=new Set();
    for(const[i,r]of rows.entries()){const v={codigo:pick(r,'codigo'),nombre:pick(r,'nombre'),correo:pick(r,'correo'),programa:pick(r,'programa'),facultad:pick(r,'facultad'),semestre:pick(r,'semestre'),dependencia:pick(r,'dependencia'),estado:xn(pick(r,'estado'))==='inactivo'?'inactivo':'activo'};
      const tt=pick(r,'tipo');const t=C('tiposUsuario').find(x=>xn(x.nombre)===xn(tt)||xn(x.nombre).startsWith(xn(tt))&&tt);
      if(!v.codigo||!v.nombre){errs.push(`Fila ${i+2}: falta código o nombre.`);continue}if(v.correo&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.correo)){errs.push(`Fila ${i+2}: correo no válido.`);continue}
      if(vistos.has(xn(v.codigo))){errs.push(`Fila ${i+2}: código repetido en el archivo; se omitió.`);continue}vistos.add(xn(v.codigo));
      if(t)v.tipoUsuarioId=t.id;else if(tt){v.tipoTexto=tt;errs.push(`Fila ${i+2}: tipo de usuario «${tt}» no existe; créalo en Catálogo y vuelve a importar.`)}
      if(!v.facultad)v.facultad=xFac(v);Object.keys(v).forEach(k=>v[k]===''&&delete v[k]);
      try{(await xGuardarDir(v))==='nuevo'?nuevos++:act2++}catch(e){errs.push(`Fila ${i+2}: ${e.message}`)}}
    await audit('Importó usuarios',`${file.name}: ${nuevos} nuevos, ${act2} actualizados, ${errs.length} observaciones`);
    const d=$('#dlg');d.innerHTML=`<form method="dialog"><div class="dh"><div><h3>Importación terminada</h3><p>${esc(file.name)}</p></div><button class="btn sm x" value="x">Cerrar</button></div><div class="db"><dl class="kv"><dt>Filas leídas</dt><dd>${rows.length}</dd><dt>Usuarios nuevos</dt><dd>${nuevos}</dd><dt>Actualizados sin duplicar</dt><dd>${act2}</dd><dt>Observaciones</dt><dd>${errs.length}</dd></dl>${errs.length?`<ul class="note">${errs.slice(0,60).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<p class="note">Columnas reconocidas: código, nombre, correo, tipo de usuario, programa, facultad, semestre, dependencia y estado.</p></div></form>`;d.showModal();
  }catch(e){toast('No fue posible leer el archivo: '+(e.message||''))}
}
async function xExportUsuarios(){const rows=xUsuarios().map(u=>({'Identificación':u.codigo||'','Nombre':u.nombre||'','Correo':u.correo||'','Tipo de usuario':get('tiposUsuario',u.tipoUsuarioId)?.nombre||'','Programa':u.programa||'','Facultad':xFac(u),'Semestre':u.semestre||'','Dependencia':u.dependencia||'','Estado':u.estado||'activo','Fecha de registro':u.fechaRegistro||'','Fuente':u.fuente}));await xSave('usuarios-crai',[{nombre:'Usuarios',filas:rows}],'xlsx');await audit('Exportó usuarios',rows.length+' registros')}

/* ---------- casos: gestión del CRAI ---------- */
function xbCasos(el){
  if(S.x.caseOpen){const c=xCasos().find(x=>x.radicado===S.x.caseOpen);if(c)return xDetStaff(el,c);if(Object.keys(S.x.casos).length){toast(`No se encontró el caso ${S.x.caseOpen}.`);S.x.caseOpen=null}else{el.innerHTML='<p class="note">Cargando el caso…</p>';return}}
  S.x.sdetSig='';const f=S.x.cf,q=xn(f.q);const r=rol();
  const ks=xCasos().filter(c=>(r!=='responsable'||c.int.responsableUid===S.uid)&&(!q||xn(`${c.radicado} ${c.nombre} ${c.descripcion}`).includes(q))&&(!f.tipo||c.tipo===f.tipo)&&(!f.serv||c.servicioId===f.serv)&&(!f.estado||(f.estado==='abiertos'?ABIERTO(c):c.estado===f.estado))&&(!f.desde||c.creado.slice(0,10)>=f.desde)&&(!f.hasta||c.creado.slice(0,10)<=f.hasta)&&(!f.venc||xVencido(c)));
  const st=xStaff();const venc=xCasos().filter(xVencido).length;
  el.innerHTML=`${r==='responsable'?'<p class="note">Ves los casos que tienes asignados.</p>':''}${venc?`<div class="err" style="margin-bottom:14px">${venc} caso(s) superaron su tiempo objetivo de atención. Revisa la pestaña Correo y escalamiento para generar las alertas.</div>`:''}
  ${tbl(['Radicado','Tipo','Servicio','Solicitante','Estado','Nivel','Responsable','Recibido','Vence',''],ks.map(c=>{const v=xVence(c);return[`<b>${esc(c.radicado)}</b>${c.nuevoCRAI?' <span class="badge">Nuevo</span>':''}`,esc(CASO_TIPOS[c.tipo]),esc(xServNom(c.servicioId)),c.anonimo?'<span class="note">Anónimo</span>':esc(c.nombre),chipC(c.estado)+(c.solicitudRevision&&ABIERTO(c)?'<br><span class="note">Revisión solicitada</span>':''),c.nivel||1,esc(c.int.responsableUid?st.find(s=>s.id===c.int.responsableUid)?.name||'Asignado':'Sin asignar'),esc(fHora(c.creado)),v?`<span style="color:${xVencido(c)?'var(--blk)':'inherit'}">${esc(fHora(new Date(v).toISOString()))}</span>`:'<span class="note">Sin tiempo objetivo</span>',`<button class="btn sm pri" data-co="${esc(c.radicado)}">Abrir</button>`]}),'No hay casos con estos criterios.')}`;
  $$('[data-co]',el).forEach(b=>b.onclick=()=>{S.x.caseOpen=b.dataset.co;renderAdminBody();window.scrollTo(0,0)});
}
function xDetStaff(el,c){
  const st=xStaff(),cf=xcfg(),resp=st.find(s=>s.id===c.int.responsableUid);
  if(S.x.sdetSig!==c.radicado){S.x.sdetSig=c.radicado;
    el.innerHTML=`<div class="tools"><button class="btn" id="xsB">Volver a la lista</button></div><div class="x2r"><div><div class="panel" id="xsi"></div><h3 class="xh2">Línea de tiempo completa</h3><div id="xst"></div></div><div id="xsa"></div></div>`;
    $('#xsB').onclick=()=>{S.x.caseOpen=null;S.x.sdetSig='';renderAdminBody()};
    const a=$('#xsa');
    a.innerHTML=`${xMantPanel(c)}<div class="panel xact"><h2>Estado y responsable</h2><label class="f">Estado<select id="xsE">${Object.entries(CASO_EST).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><button class="btn" id="xsEg">Actualizar estado</button>
     <label class="f">Responsable<select id="xsR"><option value="">Sin asignar</option>${st.filter(s=>['superadmin','admin','responsable','atencion'].includes(s.rol)).map(s=>`<option value="${s.id}">${esc(s.name)} · ${esc(ROLN[s.rol]||'')}</option>`).join('')}</select></label><button class="btn" id="xsRg">Asignar responsable</button></div>
     <div class="panel xact"><h2>Responder al usuario</h2>${c.anonimo?'<p class="note">Caso anónimo: la respuesta se verá en Mis solicitudes de su cuenta, pero no se enviará correo.</p>':!c.autorizaRespuesta?'<p class="note">El usuario no autorizó respuesta por correo; la verá en la plataforma.</p>':''}<textarea id="xsM" maxlength="4000"></textarea><label class="f">Adjuntar documento<input type="file" id="xsA" accept=".pdf,.jpg,.jpeg,.png"></label><label class="chk"><input type="checkbox" id="xsI"> Solicitar información adicional al usuario</label><button class="btn pri" id="xsMg">Enviar respuesta</button></div>
     <div class="panel xact"><h2>Nota interna</h2><p class="note" style="margin-top:-6px">Nunca visible para el usuario.</p><textarea id="xsN" maxlength="3000"></textarea><button class="btn" id="xsNg">Guardar nota interna</button></div>
     <div class="panel xact"><h2>Escalar</h2><label class="f">Nivel de destino<select id="xsL"></select></label><textarea id="xsLm" placeholder="Motivo del escalamiento"></textarea><button class="btn" id="xsLg">Escalar caso</button></div>
     <div class="panel xact"><h2>Solución y cierre</h2><textarea id="xsS" placeholder="Solución aplicada (la verá el usuario)"></textarea><button class="btn pri" id="xsSg">Registrar solución</button><textarea id="xsC" placeholder="Justificación del cierre"></textarea><button class="btn dan" id="xsCg">Cerrar caso</button></div>`;
    xBindStaff(c.radicado);xMantBindStaff(c.radicado);
  }
  $('#xsE').value=c.estado;$('#xsR').value=c.int.responsableUid||'';
  $('#xsL').innerHTML=cf.niveles.map((n,i)=>i+1>(c.nivel||1)?`<option value="${i+1}">Nivel ${i+1}: ${esc(n.nombre)}${n.correo?'':' (sin correo configurado)'}</option>`:'').join('')||'<option value="">Ya está en el nivel máximo</option>';
  const v=xVence(c);
  $('#xsi').innerHTML=`<h2 style="margin:0">${esc(c.radicado)} ${chipC(c.estado)}</h2><p class="note" style="margin:4px 0 12px">${esc(CASO_TIPOS[c.tipo])} · ${esc(xServNom(c.servicioId))} · Nivel ${c.nivel||1}: ${esc(cf.niveles[(c.nivel||1)-1]?.nombre||'')}</p>
   <dl class="kv"><dt>Solicitante</dt><dd>${c.anonimo?'Anónimo':esc(c.nombre)}</dd><dt>Correo</dt><dd>${c.anonimo?'No suministrado':esc(c.correo||'—')}${!c.anonimo?` · ${c.autorizaRespuesta?'autoriza respuesta':'no autoriza respuesta por correo'}`:''}</dd><dt>Tipo de usuario</dt><dd>${esc(get('tiposUsuario',c.tipoUsuarioId)?.nombre||'—')}</dd><dt>Recibido</dt><dd>${esc(fHora(c.creado))}</dd>${c.fechaEvento?`<dt>Fecha del hecho</dt><dd>${esc(c.fechaEvento)}</dd>`:''}<dt>Responsable</dt><dd>${esc(resp?.name||'Sin asignar')}</dd><dt>Tiempo objetivo</dt><dd>${v?`${esc(fHora(new Date(v).toISOString()))}${xVencido(c)?' <b style="color:var(--blk)">Vencido</b>':''}`:'Sin definir para este nivel'}</dd>${c.origen?`<dt>Origen</dt><dd>Encuesta: ${esc(get('encuestas',c.origen.encuestaId)?.titulo||'')}</dd>`:''}${c.satisfaccionCierre?`<dt>Satisfacción con la solución</dt><dd>${c.satisfaccionCierre} de 5</dd>`:''}</dl>
   <p style="white-space:pre-line;margin:12px 0 0">${esc(c.descripcion)}</p>${xMantInfo(c,true)}${(c.adjuntos||[]).map(a=>`<a class="att" href="/_blob/${esc(a.id)}" target="_blank" rel="noopener">${esc(a.nombre)}</a>`).join(' ')}`;
  $('#xst').innerHTML=xTimeline(c,true);
  if(c.nuevoCRAI&&!S.x.readingS){S.x.readingS=true;S.db.doc('casos/'+c.uid).update({items:{[c.radicado]:{nuevoCRAI:false}}}).catch(()=>{}).finally(()=>setTimeout(()=>S.x.readingS=false,1500))}
}
function xBindStaff(rad){
  const cur=()=>xCasos().find(x=>x.radicado===rad);const cf=xcfg();
  const run=async(btn,fn)=>{btn.disabled=true;try{await fn(cur())}catch(e){toast(e.message||'No fue posible guardar.')}finally{btn.disabled=false}};
  const um=c=>xUserMail(c);
  $('#xsEg').onclick=e=>run(e.target,async c=>{const ne=$('#xsE').value;if(ne===c.estado)return toast('El caso ya tiene ese estado.');if(ne==='cerrado'||ne==='resuelto')return toast('Usa Registrar solución o Cerrar caso para dejar constancia.');
    await xCasoUpd(c,{estado:ne,nuevoUsuario:true},{tipo:'estado',texto:`Estado actualizado: ${CASO_EST[ne]}.`},'crai');
    if(um(c))await xMail(um(c),`[CRAI] Actualización de tu caso ${c.radicado}`,`Tu caso ${c.radicado} cambió de estado a: ${CASO_EST[ne]}.\n\nConsulta el detalle: ${xLink(c.radicado)}`,'estado',c.radicado);
    await xMail(cf.correoCRAI,`[CRAI] Caso ${c.radicado} – Estado: ${CASO_EST[ne]}`,xCasoTexto(c),'estado_crai',c.radicado);await audit('Cambió estado de caso',`${c.radicado} ${ne}`);toast('Estado actualizado.')});
  $('#xsRg').onclick=e=>run(e.target,async c=>{const id=$('#xsR').value;if(!id)return toast('Selecciona un responsable.');const p=xStaff().find(s=>s.id===id);
    await xCasoUpd(c,{estado:ABIERTO(c)?'asignado':c.estado,nuevoUsuario:true},{tipo:'estado',texto:'Tu caso fue asignado a un responsable del CRAI.'},'crai',{set:{responsableUid:id},nota:{texto:`Asignado a ${p?.name||'responsable'}.`}});
    if(p?.email)await xMail(p.email,`[CRAI] Se te asignó el caso ${c.radicado}`,'Se te asignó un caso para gestión.\n\n'+xCasoTexto(c),'asignacion',c.radicado);
    await xMail(cf.correoCRAI,`[CRAI] Caso ${c.radicado} asignado`,`Responsable: ${p?.name||''}\n\n`+xCasoTexto(c),'asignacion_crai',c.radicado);await audit('Asignó caso',`${c.radicado} a ${p?.name||id}`);toast('Responsable asignado.')});
  $('#xsMg').onclick=e=>run(e.target,async c=>{const t=$('#xsM').value.trim();if(t.length<3)return toast('Escribe la respuesta.');const adj=await xAdjuntar($('#xsA').files[0]);const info=$('#xsI').checked;
    await xCasoUpd(c,{nuevoUsuario:true,...(info?{estado:'requiere_info'}:ABIERTO(c)&&['recibido','pendiente_revision','asignado'].includes(c.estado)?{estado:'en_gestion'}:{})},{tipo:'mensaje',texto:t,adjuntos:adj},'crai');
    if(um(c))await xMail(um(c),`[CRAI] Respuesta a tu caso ${c.radicado}`,`${info?'El CRAI necesita información adicional sobre tu caso.':'El CRAI respondió tu caso.'}\n\n${t}\n\nResponde en el mismo caso: ${xLink(c.radicado)}`,'respuesta',c.radicado);
    await audit('Respondió caso',c.radicado);$('#xsM').value='';$('#xsA').value='';$('#xsI').checked=false;toast('Respuesta enviada al usuario.')});
  $('#xsNg').onclick=e=>run(e.target,async c=>{const t=$('#xsN').value.trim();if(!t)return toast('Escribe la nota.');await xCasoUpd(c,{},null,null,{nota:{texto:t}});$('#xsN').value='';toast('Nota interna guardada.')});
  $('#xsLg').onclick=e=>run(e.target,async c=>{const n=+$('#xsL').value,m=$('#xsLm').value.trim();if(!n)return toast('El caso ya está en el nivel máximo.');if(m.length<5)return toast('Escribe el motivo del escalamiento.');const lv=cf.niveles[n-1];
    await xCasoUpd(c,{nivel:n,estado:'escalado',nivelDesde:new Date().toISOString(),nuevoUsuario:true},{tipo:'estado',texto:`Tu caso fue escalado a ${lv.nombre}.`},'crai',{nota:{texto:`Escalado a nivel ${n} (${lv.nombre}). Motivo: ${m}`}});
    const body=`El caso ${c.radicado} fue escalado a nivel ${n}: ${lv.nombre}.\nMotivo: ${m}\n\n`+xCasoTexto(c);if(lv.correo)await xMail(lv.correo,`[ESCALAMIENTO CRAI] Caso ${c.radicado} – Nivel ${n}`,body,'escalamiento',c.radicado);await xMail(cf.correoCRAI,`[ESCALAMIENTO CRAI] Caso ${c.radicado} – Nivel ${n}`,body,'escalamiento_crai',c.radicado);
    if(um(c))await xMail(um(c),`[CRAI] Tu caso ${c.radicado} fue escalado`,`Tu caso fue escalado a ${lv.nombre} para su atención.\n\n${xLink(c.radicado)}`,'escalamiento_usuario',c.radicado);
    await audit('Escaló caso',`${c.radicado} nivel ${n}`);$('#xsLm').value='';toast(`Caso escalado a ${lv.nombre}.`)});
  $('#xsSg').onclick=e=>run(e.target,async c=>{const t=$('#xsS').value.trim();if(t.length<5)return toast('Describe la solución.');
    await xCasoUpd(c,{estado:'resuelto',resueltoEn:new Date().toISOString(),solucion:t,solicitudRevision:false,nuevoUsuario:true},{tipo:'estado',texto:`Caso resuelto. Solución: ${t}`},'crai');
    if(um(c))await xMail(um(c),`[CRAI] Tu caso ${c.radicado} fue resuelto`,`Solución registrada:\n${t}\n\nCuéntanos qué tan satisfecho quedaste o solicita revisión: ${xLink(c.radicado)}`,'resuelto',c.radicado);
    await xMail(cf.correoCRAI,`[CRAI] Caso ${c.radicado} resuelto`,`Solución: ${t}\n\n`+xCasoTexto(c),'resuelto_crai',c.radicado);await audit('Resolvió caso',c.radicado);$('#xsS').value='';toast('Solución registrada.')});
  $('#xsCg').onclick=e=>run(e.target,async c=>{const t=$('#xsC').value.trim();if(t.length<5)return toast('Escribe la justificación del cierre.');
    await xCasoUpd(c,{estado:'cerrado',cerradoEn:new Date().toISOString(),...(c.resueltoEn?{}:{resueltoEn:new Date().toISOString()}),cierre:t,nuevoUsuario:true},{tipo:'estado',texto:`Caso cerrado. ${t}`},'crai');
    if(um(c))await xMail(um(c),`[CRAI] Tu caso ${c.radicado} fue cerrado`,`Justificación: ${t}\n\nSi no estás conforme, puedes solicitar revisión: ${xLink(c.radicado)}`,'cierre',c.radicado);await audit('Cerró caso',`${c.radicado} ${t}`);$('#xsC').value='';toast('Caso cerrado.')});
}

/* ---------- respuestas abiertas ---------- */
const XTEMAS={'Atención':['atencion','amable','trato','funcionari','bibliotecari','groser','atendi','personal'],'Disponibilidad':['disponib','ocupad','cupo','no habia','no hay','lleno','agotad','reserv'],'Infraestructura':['espacio','sala','silla','mesa','ruido','aire','bano','ilumin','luz','temperatura','limpi','cubiculo','comod'],'Recursos tecnológicos':['computador','equipo','wifi','internet','portatil','software','impresora','tecnolog','conexion','enchufe','toma'],'Formación':['curso','taller','capacitacion','formacion','piloso','asesor','clase','aprend','formador'],'Comunicación':['informacion','comunic','correo','aviso','redes','difusion','enter','publicidad','divulg'],'Horarios':['horario','hora','abrir','cierre','sabado','domingo','noche','temprano','fin de semana'],'Accesibilidad':['accesib','discapacidad','ascensor','rampa','movilidad','silla de ruedas'],'Calidad del servicio':['calidad','rapid','demora','lento','eficien','espera','proceso','tramite','tiempo']};
const XSENT={positivo:'Positivo',mejora:'Oportunidad de mejora',neutro:'Neutro'};
const XPOS=['excelente','bueno','buena','gracias','amable','gusto','rapid','util','agradable','perfecto','felicit','genial','encanta','comodo','eficiente'];
const XNEG=['malo','mala',' mal ','no hay','demora','lento','ruido','sucio','groser','falla','danad','nunca','dificil','problema','queja','pesimo','incomod','no funciona','no sirve','mejorar'];
function xClasificar(txt,rating){const t=' '+xn(txt)+' ';let best='Otras observaciones',bs=0;for(const[k,ws]of Object.entries(XTEMAS)){const s=ws.filter(w=>t.includes(w)).length;if(s>bs){bs=s;best=k}}const p=XPOS.filter(w=>t.includes(w)).length,n=XNEG.filter(w=>t.includes(w)).length;let sent=p>n?'positivo':n>p?'mejora':'neutro';if(rating!=null){if(rating<=2)sent='mejora';else if(rating>=4&&!n)sent='positivo'}return{tema:best,sent}}
function xComentarios(){const d=S.x.d,out=[];
  for(const r of xResp().filter(r=>r.completa)){const e=get('encuestas',r.encuestaId);if(!e)continue;const rq=(e.preguntas||[]).find(q=>(q.indicador??XIND_DEF[q.tipo])==='csat'&&r.respuestas?.[q.id]!=null);const rating=rq?+r.respuestas[rq.id]:null;
    for(const q of e.preguntas||[])if(['abierta','larga'].includes(q.tipo)&&r.respuestas?.[q.id]){const key=`${r.uid}~${r.id}~${q.id}`;const sug=xClasificar(r.respuestas[q.id],rating);out.push({key,texto:r.respuestas[q.id],pregunta:q.texto,servicioId:r.servicioId,fecha:r.finalizada,fuente:'Encuesta',sug,rev:S.x.clasif[key]})}}
  for(const c of xCasos()){const key=`caso~${c.radicado}`;const sug=xClasificar(c.descripcion,c.tipo==='felicitacion'?5:['queja','reclamo'].includes(c.tipo)?1:null);out.push({key,texto:c.descripcion,pregunta:CASO_TIPOS[c.tipo],servicioId:c.servicioId,fecha:c.creado,fuente:'Solicitud '+c.radicado,sug,rev:S.x.clasif[key]})}
  return out.map(x=>({...x,tema:x.rev?.tema||x.sug.tema,sent:x.rev?.sent||x.sug.sent})).sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)));
}
function xbComentarios(el){
  const f=S.x.kf,q=xn(f.q);const all=xComentarios();const L=all.filter(x=>(!q||xn(x.texto).includes(q))&&(!f.serv||x.servicioId===f.serv)&&(!f.tema||x.tema===f.tema)&&(!f.sent||x.sent===f.sent));
  const cnt={};L.forEach(x=>cnt[x.tema]=(cnt[x.tema]||0)+1);const cs={};L.forEach(x=>cs[x.sent]=(cs[x.sent]||0)+1);const neg={};L.filter(x=>x.sent==='mejora').forEach(x=>neg[x.tema]=(neg[x.tema]||0)+1);
  const temas=[...Object.keys(XTEMAS),'Otras observaciones'];
  el.innerHTML=`<div class="charts" style="margin-bottom:18px"><div class="chart"><h3>Temas recurrentes</h3><p>Número de comentarios por tema en la selección actual (${L.length} comentarios, ${L.filter(x=>x.rev).length} revisados).</p>${hbars(Object.entries(cnt).map(([l,v])=>({l,v})).sort((a,b)=>b.v-a.v))}</div><div class="chart"><h3>Oportunidades de mejora por tema</h3><p>Comentarios clasificados como oportunidad de mejora: insumo directo para los planes de acción.</p>${hbars(Object.entries(neg).map(([l,v])=>({l,v})).sort((a,b)=>b.v-a.v))}</div><div class="chart"><h3>Tono de los comentarios</h3><p>Distribución entre comentarios positivos, neutros y de mejora.</p>${hbars(Object.entries(cs).map(([k,v])=>({l:XSENT[k],v})))}</div></div>
  ${tbl(['Fecha','Fuente','Servicio','Comentario','Tema','Tono',''],L.slice(0,300).map((x,i)=>[esc(fHora(x.fecha)),`${esc(x.fuente)}<br><span class="note">${esc(x.pregunta)}</span>`,esc(xServNom(x.servicioId)),`<span style="white-space:pre-line">${esc(x.texto)}</span>`,`<select data-kt="${i}">${temas.map(t=>`<option${x.tema===t?' selected':''}>${t}</option>`).join('')}</select>`,`<select data-ks="${i}">${Object.entries(XSENT).map(([k,v])=>`<option value="${k}"${x.sent===k?' selected':''}>${v}</option>`).join('')}</select>`,x.rev?'<span class="note">Revisado</span>':`<button class="btn sm" data-kc="${i}">Confirmar</button>`]),'No hay comentarios con estos criterios.')}`;
  const save=async i=>{const x=L[i];const tema=$(`[data-kt="${i}"]`,el).value,sent=$(`[data-ks="${i}"]`,el).value;const ref=S.db.doc('clasificacion/comentarios');const it={[x.key]:{tema,sent,por:S.uid,t:new Date().toISOString()}};try{const s=await ref.get();s.exists?await ref.update({items:it}):await ref.set({items:it});toast('Clasificación revisada.')}catch(e){toast(e.message)}};
  $$('[data-kc]',el).forEach(b=>b.onclick=()=>save(+b.dataset.kc));$$('[data-kt],[data-ks]',el).forEach(s=>s.onchange=()=>save(+(s.dataset.kt??s.dataset.ks)));
}

/* ---------- planes de acción ---------- */
const XPEST={pendiente:'Pendiente',ejecucion:'En ejecución',finalizado:'Finalizado',seguimiento:'En seguimiento'};
function xHallazgoForm(p,pre){openForm(p?'Editar hallazgo':'Nuevo hallazgo',[{k:'indicador',label:'Indicador relacionado',type:'select',req:1,options:()=>XDEF.map(x=>[x[0],x[0]])},{k:'servicioId',label:'Servicio',type:'select',options:()=>sorted(C('servicios')).map(s=>[s.id,s.nombre])},{k:'hallazgo',label:'Hallazgo',type:'textarea',req:1},{k:'oportunidad',label:'Oportunidad de mejora',type:'textarea',req:1}],p||pre||{},async v=>{if(p){await S.db.doc('planes/'+p.id).update(v)}else await S.db.collection('planes').doc().set({...v,acciones:{},creado:new Date().toISOString(),por:S.uid});await audit(p?'Editó hallazgo':'Registró hallazgo',v.hallazgo.slice(0,80));toast('Hallazgo guardado.')})}
function xAccionForm(p,aid){const a=aid?p.acciones[aid]:null;openForm(a?'Editar acción':'Nueva acción de mejora',[{k:'accion',label:'Acción propuesta',type:'textarea',req:1},{k:'responsable',label:'Responsable',type:'text',req:1},{k:'estado',label:'Estado',type:'select',req:1,options:()=>Object.entries(XPEST)},{k:'inicio',label:'Fecha de inicio',type:'date',req:1},{k:'limite',label:'Fecha límite',type:'date',req:1},{k:'meta',label:'Meta',type:'text',req:1},{k:'evidencias',label:'Evidencias',type:'textarea'},{k:'archivo',label:'Archivo de evidencia',type:'file'},{k:'resultado',label:'Resultado',type:'textarea'}],a||{estado:'pendiente',inicio:hoy()},async v=>{if(v.limite<v.inicio)throw new Error('La fecha límite es anterior al inicio.');const id=aid||('a'+Date.now().toString(36)+rnd(3));const prev=a?.archivos||[];if(v.archivoAssetId){v.archivos=[...prev,{id:v.archivoAssetId,t:new Date().toISOString()}];delete v.archivoAssetId}await S.db.doc('planes/'+p.id).update({acciones:{[id]:{...v,actualizado:new Date().toISOString()}}});await audit(a?'Actualizó acción de mejora':'Creó acción de mejora',v.accion.slice(0,80));toast('Acción guardada.')})}
function xbPlanes(el){
  const P=C('planes'),A=P.flatMap(p=>Object.entries(p.acciones||{}).map(([id,a])=>({...a,id,plan:p})));const fin=A.filter(a=>a.estado==='finalizado').length,venc=A.filter(a=>a.estado!=='finalizado'&&a.limite<hoy()).length;
  const M=xRange(addDays(hoy(),-365),hoy());const sug=[...xGrupo(M.RC,r=>r.servicioId,xServNom).filter(g=>g.csat!=null&&g.csat<70&&g.n>=3).map(g=>({indicador:XDEF[0][0],servicioId:g.k,hallazgo:`El servicio ${g.l} tiene una satisfacción de ${f1(g.csat)}% con ${g.n} respuestas en los últimos 12 meses.`,oportunidad:''})),
    ...Object.entries(xComentarios().filter(x=>x.sent==='mejora').reduce((o,x)=>(o[x.tema]=(o[x.tema]||0)+1,o),{})).filter(([,n])=>n>=3).map(([t,n])=>({indicador:XDEF[0][0],hallazgo:`Se registran ${n} comentarios de mejora sobre el tema ${t}.`,oportunidad:''}))].filter(s=>!P.some(p=>p.hallazgo===s.hallazgo));
  el.innerHTML=`<div class="kpis">${[['Hallazgos',P.length],['Acciones',A.length],['Cumplimiento',A.length?f1(100*fin/A.length)+'%':'—'],['En ejecución',A.filter(a=>a.estado==='ejecucion').length],['Vencidas',venc]].map(([l,v])=>`<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
  ${sug.length?`<div class="panel" style="margin-bottom:18px"><h2>Hallazgos sugeridos por los datos</h2><p class="note" style="margin-top:-6px">Calculados con los últimos 12 meses: servicios con satisfacción inferior a 70 % (3 o más respuestas) y temas con 3 o más comentarios de mejora.</p>${sug.map((s,i)=>`<div class="state-line" style="margin-bottom:8px;justify-content:space-between"><span>${esc(s.hallazgo)}</span><button class="btn sm" data-sg="${i}">Registrar hallazgo</button></div>`).join('')}</div>`:''}
  ${P.length?P.sort((a,b)=>String(b.creado).localeCompare(String(a.creado))).map(p=>{const ac=Object.entries(p.acciones||{});const pf=ac.filter(([,a])=>a.estado==='finalizado').length;return`<section class="panel" style="margin-bottom:14px"><div class="tools" style="justify-content:space-between;margin-bottom:6px"><div><b>${esc(p.hallazgo)}</b><br><span class="note">${esc(p.indicador)} · ${esc(xServNom(p.servicioId))} · Avance ${ac.length?Math.round(100*pf/ac.length):0}%</span></div><span class="acts" style="display:flex;gap:6px"><button class="btn sm" data-ph="${p.id}">Editar hallazgo</button><button class="btn sm pri" data-pa="${p.id}">Agregar acción</button></span></div><p style="margin:0 0 10px"><span class="note">Oportunidad de mejora:</span> ${esc(p.oportunidad)}</p>
   ${tbl(['Acción','Responsable','Inicio','Límite','Meta','Estado','Evidencias y resultado',''],ac.map(([id,a])=>[esc(a.accion),esc(a.responsable),esc(a.inicio),`${esc(a.limite)}${a.estado!=='finalizado'&&a.limite<hoy()?'<br><b style="color:var(--blk)">Vencida</b>':''}`,esc(a.meta),esc(XPEST[a.estado]),`${esc(a.evidencias||'')}${(a.archivos||[]).map((f,i)=>` <a class="att" href="/_blob/${esc(f.id)}" target="_blank" rel="noopener">Evidencia ${i+1}</a>`).join('')}${a.resultado?`<br><span class="note">Resultado: ${esc(a.resultado)}</span>`:''}`,`<button class="btn sm" data-pe="${p.id}|${id}">Actualizar</button>`]),'Sin acciones: agrega la primera.')}</section>`}).join(''):'<div class="empty"><b>Aún no hay hallazgos registrados</b>Registra un hallazgo y asocia una o varias acciones de mejora.</div>'}`;
  $$('[data-sg]',el).forEach(b=>b.onclick=()=>xHallazgoForm(null,sug[+b.dataset.sg]));$$('[data-ph]',el).forEach(b=>b.onclick=()=>xHallazgoForm(get('planes',b.dataset.ph)));
  $$('[data-pa]',el).forEach(b=>b.onclick=()=>xAccionForm(get('planes',b.dataset.pa)));$$('[data-pe]',el).forEach(b=>{const[p,a]=b.dataset.pe.split('|');b.onclick=()=>xAccionForm(get('planes',p),a)});
}

/* ---------- informes ---------- */
const XINFORMES=[['ejecutivo','Informe ejecutivo'],['general','1. Informe general de satisfacción'],['servicio','2. Informe por servicio'],['tipo','3. Informe por tipo de usuario'],['programa','4. Informe por programa académico'],['nps','5. Informe NPS'],['ces','6. Informe CES'],['quejas','7. Informe de quejas y reclamos'],['casos','8. Informe de casos resueltos y pendientes'],['planes','9. Informe de planes de acción'],['historico','10. Informe histórico de indicadores']];
const xFilaG=g=>[g.l,g.n,g.csat==null?'—':f1(g.csat)+'%',f1(g.nps),f1(g.ces),f1(g.prom)];
const XCOLG=['Grupo','Respuestas','CSAT','NPS','CES','Promedio 1-5'];
function xNivel(v,[a,b],[hi,mid,lo]){return v==null?'sin datos suficientes':v>=a?hi:v>=b?mid:lo}
function xReporte(tipo){
  const d=S.x.d,M=xRange(d.desde,d.hasta),i=M.ind,k=M.casos;const B=[];const T=(nombre,cols,filas)=>B.push({tabla:{nombre,cols,filas}});const H=t=>B.push({h:1,texto:t}),P=t=>B.push({texto:t});
  const gS=xGrupo(M.RC,r=>r.servicioId,xServNom).sort((a,b)=>(b.csat??-1)-(a.csat??-1));
  const general=()=>T('Indicadores generales',['Indicador','Valor','Fórmula'],XDEF.map(([n,f,,,fn])=>[n,String(fn(M)),f]));
  const casosT=K=>T('Casos',['Radicado','Fecha','Tipo','Servicio','Estado','Nivel','Horas hasta solución'],K.map(c=>[c.radicado,c.creado.slice(0,10),CASO_TIPOS[c.tipo],xServNom(c.servicioId),CASO_EST[c.estado],c.nivel||1,c.resueltoEn?f1((Date.parse(c.resueltoEn)-Date.parse(c.creado))/3600e3):'']));
  const meses=()=>{const o={};M.RC.forEach(r=>{const m=xMes(r.finalizada);(o[m]=o[m]||{r:[],k:0}).r.push(r)});M.K.forEach(c=>{const m=xMes(c.creado);(o[m]=o[m]||{r:[],k:0}).k++});return Object.keys(o).sort().map(m=>{const x=xInd(o[m].r);return[m,o[m].r.length,x.csat.pct==null?'—':f1(x.csat.pct)+'%',f1(x.nps.score),f1(x.ces.avg),o[m].k]})};
  const titulo=XINFORMES.find(x=>x[0]===tipo)[1].replace(/^\d+\.\s*/,'');
  if(tipo==='general')general();
  if(tipo==='servicio')T('Por servicio',XCOLG,gS.map(xFilaG));
  if(tipo==='tipo')T('Por tipo de usuario',XCOLG,xGrupo(M.RC,r=>r.perfil?.tipoUsuarioId,x=>get('tiposUsuario',x)?.nombre||'Sin dato').map(xFilaG));
  if(tipo==='programa')T('Por programa',['Programa','Facultad',...XCOLG.slice(1)],xGrupo(M.RC,r=>xn(r.perfil?.programa),x=>x||'Sin dato').map(g=>{const r0=M.RC.find(r=>xn(r.perfil?.programa)===g.k);return[r0?.perfil?.programa||'Sin dato',xFac(r0?.perfil||{})||'',...xFilaG(g).slice(1)]}));
  if(tipo==='nps'){T('Resumen NPS',['Promotores','Pasivos','Detractores','Respuestas','NPS'],[[i.nps.p,i.nps.pa,i.nps.d,i.nps.n,f1(i.nps.score)]]);T('Distribución 0 a 10',['Valor','Respuestas'],i.nps.dist.map((v,x)=>[x,v||0]));T('NPS por servicio',['Servicio','Respuestas','NPS'],gS.filter(g=>g.nps!=null).map(g=>[g.l,g.n,f1(g.nps)]));T('NPS por tipo de usuario',['Tipo','Respuestas','NPS'],xGrupo(M.RC,r=>r.perfil?.tipoUsuarioId,x=>get('tiposUsuario',x)?.nombre||'Sin dato').filter(g=>g.nps!=null).map(g=>[g.l,g.n,f1(g.nps)]))}
  if(tipo==='ces'){T('Resumen CES',['Promedio (1 a 5)','Fácil','Neutral','Difícil','Respuestas'],[[f1(i.ces.avg),i.ces.facil,i.ces.neutro,i.ces.dificil,i.ces.n]]);T('Distribución',['Valor/escala','Respuestas'],Object.entries(i.ces.dist));T('CES por servicio',['Servicio','Respuestas','CES'],gS.filter(g=>g.ces!=null).map(g=>[g.l,g.n,f1(g.ces)]))}
  if(tipo==='quejas'){const Q=M.K.filter(c=>['queja','reclamo'].includes(c.tipo));const by={};Q.forEach(c=>{const s=xServNom(c.servicioId);by[s]=(by[s]||0)+1});T('Resumen',['Quejas y reclamos','Pendientes','Resueltos','Reincidencia'],[[Q.length,Q.filter(ABIERTO).length,Q.filter(c=>!ABIERTO(c)).length,f1(k.reinc)+'%']]);T('Por servicio',['Servicio','Casos'],Object.entries(by).sort((a,b)=>b[1]-a[1]));casosT(Q)}
  if(tipo==='casos'){const by={};M.K.forEach(c=>by[CASO_EST[c.estado]]=(by[CASO_EST[c.estado]]||0)+1);T('Resumen',['Total','Resueltos (%)','Pendientes','Escalados','Vencidos','Tiempo promedio (h)','Satisfacción posterior'],[[k.total,f1(k.pctRes)+'%',k.pend,k.esc,k.venc,f1(k.tprom),f1(k.satPost)+'%']]);T('Por estado',['Estado','Casos'],Object.entries(by));casosT(M.K)}
  if(tipo==='planes'){const A=C('planes').flatMap(p=>Object.values(p.acciones||{}).map(a=>[p.hallazgo,p.indicador,xServNom(p.servicioId),a.accion,a.responsable,a.inicio,a.limite,a.meta,XPEST[a.estado],a.resultado||'']));const fin=A.filter(a=>a[8]==='Finalizado').length;T('Cumplimiento',['Acciones','Finalizadas','Cumplimiento','Vencidas'],[[A.length,fin,A.length?f1(100*fin/A.length)+'%':'—',A.filter(a=>a[8]!=='Finalizado'&&a[6]<hoy()).length]]);T('Acciones',['Hallazgo','Indicador','Servicio','Acción','Responsable','Inicio','Límite','Meta','Estado','Resultado'],A)}
  if(tipo==='mantenimiento')xRepMantenimiento(M,T);
  if(tipo==='historico')T('Histórico mensual',['Mes','Encuestas','CSAT','NPS','CES','Solicitudes'],meses());
  if(tipo==='ejecutivo'){
    const coms=xComentarios().filter(x=>{const f=String(x.fecha).slice(0,10);return f>=d.desde&&f<=d.hasta});const tem={},neg={},pos={};coms.forEach(x=>{tem[x.tema]=(tem[x.tema]||0)+1;if(x.sent==='mejora')neg[x.tema]=(neg[x.tema]||0)+1;if(x.sent==='positivo')pos[x.tema]=(pos[x.tema]||0)+1});const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,3);
    const fuertes=gS.filter(g=>g.n>=3&&g.csat>=85),debiles=gS.filter(g=>g.n>=3&&g.csat!=null&&g.csat<70);const A=C('planes').flatMap(p=>Object.values(p.acciones||{}));const fin=A.filter(a=>a.estado==='finalizado').length;
    H('Resumen general');P(`Entre ${d.desde} y ${d.hasta} se registraron ${M.RC.length} encuestas completas de ${M.R.length} iniciadas (tasa de respuesta ${M.R.length?f1(100*M.RC.length/M.R.length):'—'}%), ${k.total} solicitudes y ${M.V.length} reservas, con ${M.activos} usuarios activos y ${M.inter} interacciones en total.${M.RC.length<30?' Con menos de 30 encuestas los resultados son orientativos.':''}`);
    H('Resultados');P(`La satisfacción general (CSAT) es ${f1(i.csat.pct)}%, nivel ${xNivel(i.csat.pct,[85,70],['alto','aceptable','crítico'])}. El NPS es ${f1(i.nps.score)} (${i.nps.p} promotores, ${i.nps.pa} pasivos y ${i.nps.d} detractores), lo que indica una recomendación ${xNivel(i.nps.score,[50,0],['excelente','favorable','desfavorable'])}. El esfuerzo percibido (CES) es ${f1(i.ces.avg)} de 5, ${xNivel(i.ces.avg,[4,3],['bajo esfuerzo','esfuerzo moderado','alto esfuerzo'])}.`);
    T('Resultados por servicio',XCOLG,gS.map(xFilaG));
    H('Fortalezas');P(fuertes.length?`Servicios con satisfacción igual o superior a 85 % (3 o más respuestas): ${fuertes.map(g=>`${g.l} (${f1(g.csat)}%)`).join(', ')}.`:'No hay servicios con 3 o más respuestas y satisfacción igual o superior a 85 % en el periodo.');if(top(pos).length)P(`Temas más valorados en los comentarios: ${top(pos).map(([t,n])=>`${t} (${n})`).join(', ')}.`);
    H('Oportunidades de mejora');P(debiles.length?`Servicios con satisfacción inferior a 70 %: ${debiles.map(g=>`${g.l} (${f1(g.csat)}%)`).join(', ')}.`:'No hay servicios con satisfacción inferior a 70 % y 3 o más respuestas.');P(`Se recibieron ${k.quejas} quejas y reclamos; ${k.pend} casos siguen abiertos, ${k.esc} fueron escalados y ${k.venc} superaron su tiempo objetivo. El tiempo promedio de atención fue ${f1(k.tprom)} horas.`);
    H('Análisis de comentarios');P(coms.length?`Se analizaron ${coms.length} comentarios (${coms.filter(x=>x.rev).length} revisados por el personal). Temas más frecuentes: ${top(tem).map(([t,n])=>`${t} (${n})`).join(', ')}. Temas con más comentarios de mejora: ${top(neg).map(([t,n])=>`${t} (${n})`).join(', ')||'ninguno'}. La clasificación automática es una sugerencia por palabras clave.`:'No hay comentarios abiertos en el periodo.');
    H('Plan de acción');P(A.length?`Hay ${C('planes').length} hallazgos con ${A.length} acciones: ${fin} finalizadas (${f1(100*fin/A.length)}% de cumplimiento) y ${A.filter(a=>a.estado!=='finalizado'&&a.limite<hoy()).length} vencidas.`:'No hay acciones de mejora registradas.');
    H('Conclusiones');P([i.csat.pct==null?'No hay suficientes respuestas para concluir sobre la satisfacción.':i.csat.pct>=85?'La satisfacción se mantiene en un nivel alto; la prioridad es sostenerla y ampliar la participación en las encuestas.':i.csat.pct>=70?'La satisfacción es aceptable, con margen de mejora en los servicios peor evaluados.':'La satisfacción está en nivel crítico y requiere planes de mejora inmediatos en los servicios con menor calificación.',debiles.length?`Se recomienda priorizar acciones en ${debiles.slice(0,3).map(g=>g.l).join(', ')}.`:'',k.venc?`Conviene revisar la capacidad de atención: ${k.venc} casos superaron el tiempo objetivo.`:'',top(neg)[0]?`El tema con más comentarios de mejora es ${top(neg)[0][0]}.`:''].filter(Boolean).join(' '));
  }
  return{titulo,bloques:B};
}
async function xSave(nombre,tablas,fmt,rep){
  if(!S.downloads){toast('Las descargas no están disponibles en esta vista.');return}const fn=`${nombre}_${S.x.d.desde}_${S.x.d.hasta}`;
  try{if(fmt==='xlsx'){if(!window.XLSX)return toast('No se pudo cargar el generador de Excel.');const wb=XLSX.utils.book_new();const used=new Set();(tablas.length?tablas:[{nombre:'Informe',filas:[{Mensaje:'Sin datos'}]}]).forEach((t,i)=>{let n=String(t.nombre).replace(/[\\\/\?\*\[\]:]/g,'').slice(0,28)||'Hoja';while(used.has(n))n=n.slice(0,25)+i;used.add(n);XLSX.utils.book_append_sheet(wb,t.filas?XLSX.utils.json_to_sheet(t.filas):XLSX.utils.aoa_to_sheet([t.cols,...t.rows]),n)});await S.downloads.save({filename:fn+'.xlsx',data:new Uint8Array(XLSX.write(wb,{type:'array',bookType:'xlsx'}))})}
    else if(fmt==='csv'){const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;const parts=tablas.map(t=>{const cols=t.cols||Object.keys(t.filas[0]||{});const rows=t.rows||t.filas.map(r=>cols.map(c=>r[c]));return[q(t.nombre),cols.map(q).join(','),...rows.map(r=>r.map(q).join(','))].join('\r\n')});await S.downloads.save({filename:fn+'.csv',data:'\ufeff'+parts.join('\r\n\r\n')})}
    else{if(!window.jspdf)return toast('No se pudo cargar el generador de PDF.');await S.downloads.save({filename:fn+'.pdf',data:xPDF(rep)})}}
  catch(e){if(e&&e.code!=='cancelled')toast(e.message||'No se completó la descarga.')}
}
function xPDF(rep){
  const{jsPDF}=window.jspdf;const doc=new jsPDF({unit:'pt',format:'letter'});const W=doc.internal.pageSize.getWidth(),Hh=doc.internal.pageSize.getHeight();
  doc.setFillColor(123,28,52);doc.rect(0,0,W,62,'F');doc.setTextColor(255);doc.setFontSize(9);doc.text('CRAI-Biblioteca · Universidad Autónoma de Occidente',40,22);doc.setFontSize(15);doc.text(rep.titulo,40,44);
  doc.setTextColor(60);doc.setFontSize(9);const d=S.x.d;const fil=[d.tipo&&get('tiposUsuario',d.tipo)?.nombre,d.serv&&xServNom(d.serv),d.cat&&get('servCategorias',d.cat)?.nombre,d.prog,d.fac,d.enc&&get('encuestas',d.enc)?.titulo].filter(Boolean);
  const encab=doc.splitTextToSize(`Periodo: ${d.desde} a ${d.hasta}${fil.length?' · Filtros: '+fil.join(', '):''} · Generado: ${new Date().toLocaleString('es-CO')}`,W-80);doc.text(encab,40,80);let y=100+(encab.length-1)*12;
  for(const b of rep.bloques){if(b.texto){doc.setFont(undefined,b.h?'bold':'normal');doc.setFontSize(b.h?12:10);doc.setTextColor(b.h?123:40,b.h?28:40,b.h?52:40);const lines=doc.splitTextToSize(b.texto.replace(/[“”]/g,'"').replace(/−/g,'-'),W-80);if(y+lines.length*13>Hh-50){doc.addPage();y=50}doc.text(lines,40,y);y+=lines.length*(b.h?15:13)+(b.h?2:8)}
    if(b.tabla){doc.setFont(undefined,'bold');doc.setFontSize(10);doc.setTextColor(40);if(y>Hh-90){doc.addPage();y=50}doc.text(b.tabla.nombre,40,y);y+=6;doc.autoTable({startY:y,head:[b.tabla.cols],body:b.tabla.filas.length?b.tabla.filas.map(r=>r.map(c=>String(c??''))):[[{content:'Sin datos en el periodo',colSpan:b.tabla.cols.length}]],styles:{fontSize:8,cellPadding:3},headStyles:{fillColor:[123,28,52]},margin:{left:40,right:40}});y=doc.lastAutoTable.finalY+18}}
  const n=doc.getNumberOfPages();for(let p=1;p<=n;p++){doc.setPage(p);doc.setFontSize(8);doc.setTextColor(120);doc.text(`Página ${p} de ${n} · Datos agregados, sin información personal`,40,Hh-24)}
  return doc.output('arraybuffer');
}
async function xDescargar(tipo,fmt){const rep=xReporte(tipo);const tablas=rep.bloques.filter(b=>b.tabla).map(b=>({nombre:b.tabla.nombre,cols:b.tabla.cols,rows:b.tabla.filas}));
  if(fmt!=='pdf'&&tipo==='ejecutivo')tablas.unshift({nombre:'Resumen ejecutivo',cols:['Sección','Texto'],rows:rep.bloques.reduce((acc,b,i,arr)=>{if(b.h)acc.push([b.texto,'']);else if(b.texto&&acc.length)acc[acc.length-1][1]+=(acc[acc.length-1][1]?' ':'')+b.texto;return acc},[])});
  await xSave('crai-'+tipo,tablas,fmt,rep);await audit('Descargó informe',`${rep.titulo} (${fmt})`)}
function xbInformes(el){const rep=xReporte(S.x.inf.tipo);el.innerHTML=`<div class="panel"><h2>Vista previa: ${esc(rep.titulo)}</h2>${rep.bloques.map(b=>b.h?`<h3 class="sec" style="margin-top:16px">${esc(b.texto)}</h3>`:b.texto?`<p style="max-width:80ch">${esc(b.texto)}</p>`:`<p class="note" style="margin:14px 0 6px">${esc(b.tabla.nombre)}</p>${tbl(b.tabla.cols.map(esc),b.tabla.filas.slice(0,50).map(r=>r.map(c=>esc(c))),'Sin datos en el periodo.')}`).join('')}</div>`}

/* ---------- correo y escalamiento ---------- */
function xbCorreo(el){
  const cf=xcfg();const cola=[];for(const[uid,it]of Object.entries(S.x.cola))for(const[id,m]of Object.entries(it))cola.push({...m,id,uid});cola.sort((a,b)=>b.creado.localeCompare(a.creado));
  const venc=xCasos().filter(xVencido);const sinAlerta=venc.filter(c=>!c.int.alertas?.[c.nivel||1]);
  el.innerHTML=`<div class="charts" style="margin-bottom:22px"><div class="panel"><h2>Buzón y escalamiento</h2><dl class="kv"><dt>Correo del CRAI</dt><dd>${esc(cf.correoCRAI||'Sin configurar')}</dd><dt>Soporte técnico</dt><dd>${esc(cf.correoSoporte||'Sin configurar')}</dd><dt>URL pública</dt><dd style="word-break:break-all">${esc(cf.urlPublica||'Sin configurar')}</dd><dt>Valores positivos CSAT</dt><dd>${esc((cf.positivos||[]).join(', '))}</dd>${cf.niveles.map((n,i)=>`<dt>Nivel ${i+1}</dt><dd>${esc(n.nombre)} · ${esc(n.correo||'sin correo')} · ${n.horas?`${n.horas} h objetivo`:'sin tiempo objetivo'}</dd>`).join('')}</dl><p class="note">Los tiempos objetivo no tienen valores predeterminados: defínelos según el procedimiento institucional de PQRS.</p>${rol()==='superadmin'||rol()==='admin'?'<button class="btn pri" id="xcfE">Editar configuración</button>':''}</div>
  <div class="panel"><h2>Estado del envío</h2><div class="state-line"><span class="dot" style="background:${cf.correoEstado==='activo'?'var(--ok)':'var(--blk)'}"></span>${cf.correoEstado==='activo'?'Envío activo':'SMTP no configurado: los correos quedan en cola y no se envían'}</div><p class="note">Esta página publicada no puede conectarse a un servidor SMTP. Cada notificación se registra completa en la cola (destinatario, asunto y cuerpo) para que el servicio de envío la despache cuando se conecte; nada se marca como enviado sin haberlo sido. El archivo crai_notificaciones_worker.js documenta el servicio que debe desplegarse con las credenciales institucionales (SMTP de Office 365 o Microsoft Graph).</p></div>
  <div class="panel"><h2>Alertas de vencimiento</h2><p class="note" style="margin-top:-6px">${venc.length} caso(s) vencido(s); ${sinAlerta.length} sin alerta generada para su nivel actual.</p>${venc.slice(0,10).map(c=>`<div class="state-line" style="margin-bottom:6px"><span class="dot" style="background:var(--blk)"></span>${esc(c.radicado)} · nivel ${c.nivel||1} · venció ${esc(fHora(new Date(xVence(c)).toISOString()))}${c.int.alertas?.[c.nivel||1]?' · alerta generada':''}</div>`).join('')}<button class="btn pri" id="xal"${sinAlerta.length?'':' disabled'}>Generar alertas al responsable y al nivel superior</button></div></div>
  <h2 class="xh2">Cola de notificaciones (${cola.length})</h2>${tbl(['Fecha','Evento','Para','Asunto','Estado'],cola.slice(0,300).map(m=>[esc(fHora(m.creado)),esc(m.evento),esc(m.para),`<details><summary>${esc(m.asunto)}</summary><pre style="white-space:pre-wrap;font:inherit;font-size:13px;margin:8px 0 0">${esc(m.cuerpo)}</pre></details>`,m.estado==='enviado'?'Enviado':'En cola (SMTP no configurado)']),'Aún no hay notificaciones.')}`;
  const e=$('#xcfE');if(e)e.onclick=()=>{const f=[{k:'correoCRAI',label:'Correo institucional del CRAI',type:'email',req:1},{k:'urlPublica',label:'URL pública de la plataforma',type:'text'},{k:'correoSoporte',label:'Correo de soporte técnico (mantenimiento de equipos)',type:'email'},{k:'positivos',label:'Valores positivos CSAT (separados por coma)',type:'text'},...cf.niveles.flatMap((n,i)=>[{k:`n${i}nombre`,label:`Nivel ${i+1}: nombre`,type:'text',req:1},{k:`n${i}correo`,label:`Nivel ${i+1}: correo`,type:'email'},{k:`n${i}horas`,label:`Nivel ${i+1}: tiempo objetivo (horas)`,type:'number',min:1}])];
    const val={correoSoporte:cf.correoSoporte,correoCRAI:cf.correoCRAI,urlPublica:cf.urlPublica,positivos:(cf.positivos||[]).join(','),...Object.fromEntries(cf.niveles.flatMap((n,i)=>[[`n${i}nombre`,n.nombre],[`n${i}correo`,n.correo],[`n${i}horas`,n.horas]]))};
    openForm('Correo y escalamiento',f,val,async v=>{const mail=x=>!x||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x);if(!mail(v.correoCRAI)||!mail(v.correoSoporte)||[0,1,2].some(i=>!mail(v[`n${i}correo`])))throw new Error('Revisa los correos.');if(v.urlPublica&&!/^https:\/\//.test(v.urlPublica))throw new Error('La URL debe comenzar por https://');
      const doc={correoSoporte:v.correoSoporte||'',correoCRAI:v.correoCRAI,urlPublica:v.urlPublica.replace(/#.*$/,''),positivos:String(v.positivos).split(',').map(s=>+s.trim()).filter(n=>n>=1&&n<=5),niveles:[0,1,2].map(i=>({nombre:v[`n${i}nombre`],correo:v[`n${i}correo`]||'',horas:v[`n${i}horas`]||null})),correoEstado:cf.correoEstado||'no_configurado'};
      const ref=S.db.doc('cfg/experiencia');S.xcfg?await ref.update(doc):await ref.set(doc);await audit('Editó configuración de correo y escalamiento',doc.correoCRAI);toast('Configuración guardada.')})};
  const al=$('#xal');if(al)al.onclick=async()=>{al.disabled=true;let n=0;for(const c of sinAlerta){const nv=c.nivel||1,sup=cf.niveles[nv],resp=xStaff().find(s=>s.id===c.int.responsableUid);const body=`El caso ${c.radicado} superó el tiempo objetivo de atención del nivel ${nv} (${cf.niveles[nv-1].nombre}).\n\n`+xCasoTexto(c);
      try{if(resp?.email)await xMail(resp.email,`[ALERTA CRAI] Caso ${c.radicado} vencido`,body,'alerta_vencimiento',c.radicado);if(sup?.correo)await xMail(sup.correo,`[ALERTA CRAI] Caso ${c.radicado} vencido – revisión de nivel ${nv+1}`,body,'alerta_superior',c.radicado);await xMail(cf.correoCRAI,`[ALERTA CRAI] Caso ${c.radicado} vencido`,body,'alerta_crai',c.radicado);
        await xCasoUpd(c,{},null,null,{set:{alertas:{[nv]:new Date().toISOString()}},nota:{texto:`Alerta de vencimiento generada para el nivel ${nv}.`}});n++}catch(e){console.warn(e)}}
    await audit('Generó alertas de vencimiento',`${n} casos`);toast(`${n} alerta(s) generada(s) en la cola de correo.`)};
}

/* ======================= EQUIPOS: CÓDIGOS DE BARRAS Y SOLICITUDES DE MANTENIMIENTO ======================= */
CASO_TIPOS.mantenimiento='Solicitud de mantenimiento';
const XFALLA={hardware:'Hardware (físico)',software:'Software (programas o sistema)',ambos:'Hardware y software',nose:'No estoy seguro'};
const XDIAG={hardware:'Hardware',software:'Software',ambos:'Hardware y software',usuario:'Uso o configuración del usuario',sin_falla:'No se encontró falla'};
/* Code 128 (subconjunto B): patrones de barras y espacios por símbolo */
const C128='212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
const okBarcode=t=>/^[\x20-\x7E]{1,40}$/.test(String(t||''));
function c128bars(text){const v=[104];for(const ch of String(text))v.push(ch.charCodeAt(0)-32);let s=104;for(let i=1;i<v.length;i++)s+=i*v[i];v.push(s%103,106);
  const out=[];let x=10;let bar=true;for(const d of v.map(i=>C128[i]).join('')){const w=+d;if(bar)out.push([x,w]);x+=w;bar=!bar}return{bars:out,width:x+10}}
function code128SVG(text,h=56){if(!okBarcode(text))return'';const{bars,width}=c128bars(text);return`<svg class="bc" viewBox="0 0 ${width} ${h}" role="img" aria-label="Código de barras ${esc(text)}" preserveAspectRatio="none"><rect width="${width}" height="${h}" fill="#ffffff"/>${bars.map(([x,w])=>`<rect x="${x}" y="0" width="${w}" height="${h}" fill="#000000"/>`).join('')}</svg>`}
const xEquipos=()=>C('recursos').filter(r=>r.codigoBarras&&r.activo!==false).sort((a,b)=>String(a.codigo).localeCompare(String(b.codigo),'es',{numeric:true}));
const xRecPorBarra=t=>{const k=xn(t);return k?C('recursos').find(r=>r.codigoBarras&&(xn(r.codigoBarras)===k||xn(r.codigo)===k)):null};
function xServEquipo(){const gs=C('grupos').filter(g=>g.clase==='equipo').map(g=>g.id);return(act('servicios').find(s=>gs.includes(s.grupoReservaId))||act('servicios').find(s=>/equipo/i.test(s.nombre)))?.id||''}
const xCausasTodas=c=>[...(c.causasHw||[]).map(x=>'Hardware: '+x),...(c.causasSw||[]).map(x=>'Software: '+x)];
const xEstRec=r=>({activo:'Disponible',mantenimiento:'En mantenimiento',fuera_servicio:'Fuera de servicio'}[r?.estado||'activo']);

/* ---------- registro del recurso: campo, columna, validación ---------- */
{const f0=CRUD.recursos.f;CRUD.recursos.f=()=>{const a=f0();a.splice(1,0,{k:'codigoBarras',label:'Código de barras (inventario)',type:'text'});return a};
 CRUD.recursos.cols.splice(1,0,['Código de barras',r=>r.codigoBarras?`${esc(r.codigoBarras)}${r.codigoBarrasProvisional?'<br><span class="note">Provisional</span>':''}`:'—']);
 const ch0=CRUD.recursos.check;CRUD.recursos.check=(v,id)=>{ch0(v,id);if(v.codigoBarras){if(!okBarcode(v.codigoBarras))throw new Error('El código de barras solo admite letras, números y símbolos básicos (máximo 40).');if(C('recursos').some(r=>r.id!==id&&r.codigoBarras&&xn(r.codigoBarras)===xn(v.codigoBarras)))throw new Error('Ese código de barras ya está asignado a otro recurso.')}const prev=id?get('recursos',id):null;if(!prev||prev.codigoBarras!==v.codigoBarras)v.codigoBarrasProvisional=false}}

/* ---------- ficha pública: código de barras y botón de reporte ---------- */
{const f0=ficha;ficha=function(id){f0(id);const r=get('recursos',id);if(!r?.codigoBarras)return;const db=$('#dlg .db');if(!db)return;
  db.insertAdjacentHTML('beforeend',`<div><p class="sec">Código de barras</p><div class="bcwrap">${code128SVG(r.codigoBarras)}<span>${esc(r.codigoBarras)}</span></div>${r.codigoBarrasProvisional?'<p class="note">Código provisional del CRAI, pendiente de reemplazar por el código de inventario institucional.</p>':''}</div>
   <div class="state-line" style="justify-content:space-between;flex-wrap:wrap"><span>¿Este equipo presenta una falla?</span><button type="button" class="btn pri" id="fRep">Reportar falla técnica</button></div>`);
  $('#fRep').onclick=()=>{$('#dlg').close();xIrMantenimiento(r.id)}}}
function xIrMantenimiento(recursoId){S.x.prefill={tipo:'mantenimiento',recursoId,servicioId:xServEquipo()};if(location.hash==='#solicitud')route();else location.hash='#solicitud'}

/* ---------- mis reservas: reportar falla del equipo reservado ---------- */
{const m0=renderMis;renderMis=function(){m0();$$('#mislist [data-code]').forEach(a=>{const x=S.mis[a.dataset.code];const r=x&&get('recursos',x.recursoId);
  if(!r?.codigoBarras||!['confirmada','en_curso','finalizada'].includes(x.estado))return;const acts=$('.acts',a);if(!acts||$('[data-rep]',acts))return;
  acts.insertAdjacentHTML('beforeend',`<button class="btn sm" data-rep="${esc(r.id)}">Reportar falla del equipo</button>`);$('[data-rep]',acts).onclick=()=>xIrMantenimiento(r.id)})}}

/* ---------- personal: lectura de código de barras ---------- */
{const v0=validarCodigo;validarCodigo=function(raw){const r=xRecPorBarra(raw);if(!r)return v0(raw);const out=$('#chkOut');const nm=nowMin();
  const hoyR=allItems().filter(x=>x.recursoId===r.id&&x.fecha===hoy()&&['confirmada','en_curso'].includes(x.estado)).sort((a,b)=>a.ini-b.ini);
  const vig=hoyR.find(x=>x.ini<=nm+30&&x.fin>nm);const casosA=xCasos().filter(c=>c.equipo?.recursoId===r.id&&ABIERTO(c));
  out.innerHTML=`<div class="panel" style="margin-bottom:16px"><div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center"><div class="bcwrap" style="width:220px">${code128SVG(r.codigoBarras,40)}<span>${esc(r.codigoBarras)}</span></div>
   <dl class="kv"><dt>Equipo</dt><dd>${esc(r.codigo)} · ${esc(r.nombre)}</dd><dt>Estado</dt><dd>${esc(xEstRec(r))}</dd><dt>Reserva vigente</dt><dd>${vig?`${esc(vig.codigo)} · ${esc(persona(vig))} · ${hm(vig.ini)} a ${hm(vig.fin)}`:'Ninguna en este momento'}</dd><dt>Reservas de hoy</dt><dd>${hoyR.length}</dd><dt>Fallas abiertas</dt><dd>${casosA.length?casosA.map(c=>esc(c.radicado)).join(', '):'Ninguna'}</dd></dl></div>
   <div class="acts" style="margin-top:12px">${vig?`<button class="btn sm pri" data-vr="${esc(vig.codigo)}">Gestionar reserva vigente</button>`:''}${casosA[0]&&S.tab!=='xcasos'&&['superadmin','admin','responsable'].includes(rol())?`<button class="btn sm" data-vc="${esc(casosA[0].radicado)}">Abrir reporte de falla</button>`:''}</div></div>`;
  const b=$('[data-vr]',out);if(b)b.onclick=()=>v0(b.dataset.vr);const c=$('[data-vc]',out);if(c)c.onclick=()=>{S.tab='xcasos';S.x.caseOpen=c.dataset.vc;renderSideNav();renderAdminTools();renderAdminBody()}}}

/* ---------- personal: etiquetas de código de barras en PDF ---------- */
{const t0=renderAdminTools;renderAdminTools=function(){t0();if(S.tab!=='recursos')return;const tools=$('#newRec')?.parentElement;if(!tools)return;
  tools.insertAdjacentHTML('beforeend','<button class="btn" id="xLbl">Etiquetas de código de barras (PDF)</button>');$('#xLbl').onclick=xEtiquetas}}
async function xEtiquetas(){
  const g=S.recG||'';const recs=xEquipos().filter(r=>!g||get('categorias',r.categoriaId)?.grupoId===g);
  if(!recs.length)return toast('No hay recursos con código de barras en esta selección.');if(!window.jspdf)return toast('No se pudo cargar el generador de PDF.');if(!S.downloads)return toast('Las descargas no están disponibles en esta vista.');
  const{jsPDF}=window.jspdf;const doc=new jsPDF({unit:'pt',format:'letter'});const W=186,H=88,X0=24,Y0=36;let i=0;
  for(const r of recs){if(i&&i%24===0)doc.addPage();const k=i%24,x=X0+(k%3)*(W+6),y=Y0+Math.floor(k/3)*H;
    doc.setDrawColor(200);doc.rect(x,y,W,H-6);doc.setFontSize(7);doc.setTextColor(123,28,52);doc.text('CRAI-Biblioteca · UAO',x+8,y+12);
    doc.setFontSize(9);doc.setTextColor(30);doc.setFont(undefined,'bold');doc.text(`${r.codigo} · ${r.nombre}`.slice(0,40),x+8,y+24);doc.setFont(undefined,'normal');
    const{bars,width}=c128bars(r.codigoBarras);const sc=Math.min(1.1,(W-16)/width);const bx=x+(W-width*sc)/2;doc.setFillColor(0,0,0);bars.forEach(([bxx,bw])=>doc.rect(bx+bxx*sc,y+30,bw*sc,32,'F'));
    doc.setFontSize(8);doc.text(r.codigoBarras,x+W/2,y+73,{align:'center'});i++}
  try{await S.downloads.save({filename:'etiquetas-codigo-barras-crai.pdf',data:doc.output('arraybuffer')});await audit('Generó etiquetas de código de barras',`${recs.length} recursos`)}catch(e){if(e&&e.code!=='cancelled')toast(e.message||'No se completó la descarga.')}
}

/* ---------- formulario: sección de mantenimiento ---------- */
function xMantHTML(pre){const eq=xEquipos();
  return`<div class="full" id="xcMant" hidden><div class="panel" style="background:var(--surf)"><p class="sec" style="margin:0 0 10px">Equipo con falla</p><div class="fgrid">
  <label class="f">Equipo *<select id="xcEq"><option value="">Selecciona el equipo</option>${eq.map(r=>`<option value="${r.id}"${pre.recursoId===r.id?' selected':''}>${esc(r.nombre)} · Código de barras ${r.codigoBarrasProvisional?'pendiente':esc(r.codigoBarras)}</option>`).join('')}</select></label>
  <label class="f">O escanea o escribe su código de barras<input type="text" id="xcBar" autocomplete="off" placeholder="Etiqueta pegada en el equipo"></label></div><p class="note" id="xcBarMsg" style="margin:4px 0 0"></p>
  <fieldset style="border:0;padding:0;margin:14px 0 0"><legend class="sec">¿Qué tipo de falla crees que es? *</legend><div class="opts" style="flex-direction:row;flex-wrap:wrap;gap:8px 18px;margin-top:6px">${Object.entries(XFALLA).map(([k,l])=>`<label class="chk"><input type="radio" name="xfalla" value="${k}"> ${esc(l)}</label>`).join('')}</div></fieldset>
  <div id="xcCausas"></div></div></div>`}
function xMantBind(el,pre){
  const cf=xcfg(),hw=cf.causasHardware||[],sw=cf.causasSoftware||[];
  const draw=()=>{const f=$('input[name="xfalla"]:checked',el)?.value;const box=$('#xcCausas',el);const prev=new Set($$('input:checked',box).map(x=>x.dataset.g+'|'+x.value));if(!f){box.innerHTML='';return}
    const grp=(g,titulo,list)=>list.length?`<fieldset style="border:0;padding:0;margin:14px 0 0"><legend class="sec">${titulo}</legend><div class="checks">${list.map(c=>`<label class="chk"><input type="checkbox" data-g="${g}" value="${esc(c)}"${prev.has(g+'|'+c)?' checked':''}> ${esc(c)}</label>`).join('')}</div></fieldset>`:'';
    box.innerHTML=`<p class="note" style="margin:12px 0 0">Marca lo que observaste. Si no aparece, descríbelo abajo.</p>${['hardware','ambos','nose'].includes(f)?grp('hw','Posibles causas de hardware',hw):''}${['software','ambos','nose'].includes(f)?grp('sw','Posibles causas de software',sw):''}`};
  $$('input[name="xfalla"]',el).forEach(r=>r.onchange=draw);
  const toggle=()=>{const m=$('#xcK').value==='mantenimiento';$('#xcMant').hidden=!m;$('#xcX').placeholder=m?'Describe la falla: qué estabas haciendo, qué mensaje apareció…':'';if(m&&!$('#xcS').value){const s=xServEquipo();if(s)$('#xcS').value=s}};
  $('#xcK').addEventListener('change',toggle);toggle();
  const bar=$('#xcBar'),msg=$('#xcBarMsg');bar.oninput=bar.onchange=()=>{if(!bar.value.trim()){msg.textContent='';return}const r=xRecPorBarra(bar.value);if(r){$('#xcEq').value=r.id;msg.textContent=`Equipo identificado: ${r.codigo} · ${r.nombre}`}else msg.textContent='No encontramos un equipo con ese código. Elígelo de la lista.'};
}
function xMantLeer(el){const r=get('recursos',$('#xcEq').value);return{recurso:r,falla:$('input[name="xfalla"]:checked',el)?.value||'',hw:$$('#xcCausas input[data-g="hw"]:checked',el).map(x=>x.value),sw:$$('#xcCausas input[data-g="sw"]:checked',el).map(x=>x.value)}}
function xMantDatos(m){const r=m.recurso;return{equipo:{recursoId:r.id,codigo:r.codigo,nombre:r.nombre,codigoBarras:r.codigoBarras||'',codigoBarrasProvisional:!!r.codigoBarrasProvisional},falla:m.falla,causasHw:m.hw,causasSw:m.sw}}
function xMantInfo(c,staff){if(!c.equipo)return'';const r=get('recursos',c.equipo.recursoId);const it=staff?(S.x.internos[c.radicado]||{}):{};
  const otros=staff?xCasos().filter(x=>x.radicado!==c.radicado&&x.equipo?.recursoId===c.equipo.recursoId&&ABIERTO(x)).map(x=>x.radicado):[];
  return`<div class="panel" style="margin-top:12px;background:var(--surf)"><dl class="kv"><dt>Equipo</dt><dd>${esc(c.equipo.codigo)} · ${esc(c.equipo.nombre)}</dd><dt>Código de barras</dt><dd>${esc(c.equipo.codigoBarras||'—')}</dd>${staff?`<dt>Estado actual del equipo</dt><dd>${esc(xEstRec(r))}</dd>`:''}<dt>Tipo de falla señalado</dt><dd>${esc(XFALLA[c.falla]||'—')}</dd>
   ${(c.causasHw||[]).length?`<dt>Causas de hardware</dt><dd>${(c.causasHw).map(esc).join(', ')}</dd>`:''}${(c.causasSw||[]).length?`<dt>Causas de software</dt><dd>${(c.causasSw).map(esc).join(', ')}</dd>`:''}
   ${staff&&it.diagnostico?`<dt>Diagnóstico técnico</dt><dd>${esc(XDIAG[it.diagnostico.tipo]||'')}${it.diagnostico.texto?': '+esc(it.diagnostico.texto):''}</dd>`:''}${staff&&otros.length?`<dt>Otros reportes abiertos</dt><dd>${otros.map(esc).join(', ')}</dd>`:''}</dl></div>`}

/* ---------- personal: panel de mantenimiento dentro del caso ---------- */
const xMantPanel=c=>c.tipo!=='mantenimiento'||!c.equipo?'':`<div class="panel xact"><h2>Mantenimiento del equipo</h2><p class="note" style="margin-top:-6px">${esc(c.equipo.codigo)} · ${esc(c.equipo.nombre)}</p>
 <button class="btn" id="xmOff">Retirar de reservas para reparación</button><button class="btn" id="xmOn">Equipo reparado: habilitar reservas</button>
 <label class="f">Causa confirmada por el técnico<select id="xmT"><option value="">Sin diagnóstico</option>${Object.entries(XDIAG).map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join('')}</select></label>
 <textarea id="xmD" placeholder="Diagnóstico, repuestos o ajustes aplicados"></textarea><button class="btn pri" id="xmG">Guardar diagnóstico</button></div>`;
function xMantBindStaff(rad){
  const cur=()=>xCasos().find(x=>x.radicado===rad);const c0=cur();if(!$('#xmOff'))return;const d0=c0.int.diagnostico;if(d0){$('#xmT').value=d0.tipo;$('#xmD').value=d0.texto||''}
  const run=async(b,fn)=>{b.disabled=true;try{await fn(cur())}catch(e){toast(e.message||'No fue posible guardar.')}finally{b.disabled=false}};
  $('#xmOff').onclick=e=>run(e.target,async c=>{const r=get('recursos',c.equipo.recursoId);if(!r)return toast('El equipo ya no existe en el catálogo.');if(r.estado==='mantenimiento')return toast('El equipo ya está en mantenimiento.');
    const fut=allItems().filter(x=>x.recursoId===r.id&&ACTIVAS.includes(x.estado)&&x.fecha>=hoy()).length;
    if(!await confirmDlg('Retirar equipo de reservas',`${r.codigo} · ${r.nombre} dejará de estar disponible para reservar.${fut?` Tiene ${fut} reserva(s) activa(s) desde hoy: gestiónalas en Reservas y asistencia.`:''}`,'Retirar de reservas'))return;
    await S.db.doc('recursos/'+r.id).update({estado:'mantenimiento'});await audit('Retiró equipo por mantenimiento',`${r.codigo} · caso ${c.radicado}`);
    await xCasoUpd(c,{estado:ABIERTO(c)?'en_solucion':c.estado,nuevoUsuario:true},{tipo:'estado',texto:`El equipo ${r.codigo} quedó en mantenimiento para su reparación.`},'crai');toast('Equipo retirado de reservas.')});
  $('#xmOn').onclick=e=>run(e.target,async c=>{const r=get('recursos',c.equipo.recursoId);if(!r)return toast('El equipo ya no existe en el catálogo.');if((r.estado||'activo')==='activo')return toast('El equipo ya está disponible.');
    await S.db.doc('recursos/'+r.id).update({estado:'activo'});await audit('Habilitó equipo reparado',`${r.codigo} · caso ${c.radicado}`);
    await xCasoUpd(c,{nuevoUsuario:true},{tipo:'estado',texto:`El equipo ${r.codigo} fue revisado y está disponible de nuevo.`},'crai');toast('Equipo habilitado para reservas.')});
  $('#xmG').onclick=e=>run(e.target,async c=>{const t=$('#xmT').value;if(!t)return toast('Selecciona la causa confirmada.');
    await xCasoUpd(c,{},null,null,{set:{diagnostico:{tipo:t,texto:$('#xmD').value.trim(),por:S.uid,t:new Date().toISOString()}},nota:{texto:`Diagnóstico: ${XDIAG[t]}. ${$('#xmD').value.trim()}`}});await audit('Registró diagnóstico de equipo',`${c.radicado} ${t}`);toast('Diagnóstico guardado.')});
}

/* ---------- causas configurables ---------- */
function xCausasPanel(){const cf=xcfg();return`<section class="cat-sec"><header><h2>Causas de falla técnica de equipos</h2><button class="btn sm pri" id="xCauE">Editar causas</button></header><p class="note" style="margin-top:0">Opciones que el usuario marca al reportar una falla. Se agrupan en hardware y software.</p>
 <div class="charts"><div class="panel"><h2>Hardware</h2>${(cf.causasHardware||[]).map(x=>`<p style="margin:4px 0">${esc(x)}</p>`).join('')||'<p class="note">Sin causas configuradas.</p>'}</div><div class="panel"><h2>Software</h2>${(cf.causasSoftware||[]).map(x=>`<p style="margin:4px 0">${esc(x)}</p>`).join('')||'<p class="note">Sin causas configuradas.</p>'}</div></div></section>`}
function xCausasBind(){const b=$('#xCauE');if(!b)return;b.onclick=()=>{const cf=xcfg();openForm('Causas de falla técnica',[{k:'causasHardware',label:'Causas de hardware (una por línea)',type:'lines'},{k:'causasSoftware',label:'Causas de software (una por línea)',type:'lines'}],{causasHardware:cf.causasHardware||[],causasSoftware:cf.causasSoftware||[]},async v=>{if(!v.causasHardware.length&&!v.causasSoftware.length)throw new Error('Agrega al menos una causa.');const ref=S.db.doc('cfg/experiencia');S.xcfg?await ref.update(v):await ref.set({...xcfg(),...v});await audit('Editó causas de falla técnica',`${v.causasHardware.length} hardware, ${v.causasSoftware.length} software`);toast('Causas actualizadas.')})}}
{const s0=xbServicios;xbServicios=function(el){s0(el);el.insertAdjacentHTML('beforeend',xCausasPanel());xCausasBind()}}

/* ---------- indicadores ---------- */
function xCausasCnt(K){const o={};K.filter(c=>c.tipo==='mantenimiento').forEach(c=>xCausasTodas(c).forEach(k=>o[k]=(o[k]||0)+1));return Object.entries(o).map(([l,v])=>({l,v})).sort((a,b)=>b.v-a.v)}
XINFORMES.push(['mantenimiento','11. Informe de mantenimiento de equipos']);
function xRepMantenimiento(M,T){const K=M.K.filter(c=>c.tipo==='mantenimiento');const by={};
  K.forEach(c=>{const k=c.equipo?.recursoId||'?';const o=by[k]=by[k]||{eq:c.equipo,n:0,ab:0,hw:0,sw:0,diag:{},causas:{},ult:''};o.n++;if(ABIERTO(c))o.ab++;if((c.causasHw||[]).length)o.hw++;if((c.causasSw||[]).length)o.sw++;xCausasTodas(c).forEach(x=>o.causas[x]=(o.causas[x]||0)+1);const d=c.int.diagnostico?.tipo;if(d)o.diag[d]=(o.diag[d]||0)+1;if(c.creado>o.ult)o.ult=c.creado});
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]?.[0]||'—';
  T('Resumen',['Reportes','Abiertos','Equipos con reportes','Con causas de hardware','Con causas de software'],[[K.length,K.filter(ABIERTO).length,Object.keys(by).length,K.filter(c=>(c.causasHw||[]).length).length,K.filter(c=>(c.causasSw||[]).length).length]]);
  T('Por equipo',['Equipo','Código de barras','Reportes','Abiertos','Causa más señalada','Diagnóstico más frecuente','Último reporte'],Object.values(by).sort((a,b)=>b.n-a.n).map(o=>[`${o.eq?.codigo||''} ${o.eq?.nombre||''}`,o.eq?.codigoBarras||'',o.n,o.ab,top(o.causas),XDIAG[top(o.diag)]||'—',o.ult.slice(0,10)]));
  T('Causas señaladas',['Causa','Reportes'],xCausasCnt(K).map(x=>[x.l,x.v]));
  T('Reportes',['Radicado','Fecha','Equipo','Tipo de falla','Causas','Estado'],K.map(c=>[c.radicado,c.creado.slice(0,10),`${c.equipo?.codigo||''} ${c.equipo?.nombre||''}`,XFALLA[c.falla]||'',xCausasTodas(c).join('; '),CASO_EST[c.estado]]));
}

/* ---------- salas grupales: personas declaradas frente a personas que asistieron ---------- */
const esGrupal=r=>!!r&&/grupal|en grupo/i.test(get('categorias',r.categoriaId)?.nombre||'');
function numDlg(title,text,max,def){return new Promise(res=>{const d=$('#dlg');d.innerHTML=`<form method="dialog"><div class="dh"><div><h3>${esc(title)}</h3></div></div><div class="db"><p style="margin:0">${esc(text)}</p><label class="f">Personas que llegaron (1 a ${max})<input type="number" id="ndV" min="1" max="${max}" step="1" value="${def}"></label><p class="err" id="ndE" hidden></p></div><div class="df"><span class="msg"></span><button class="btn" value="no">Volver</button><button class="btn pri" value="si" id="ndOk">Registrar</button></div></form>`;
  $('#ndOk').onclick=e=>{const v=+$('#ndV').value;if(!Number.isInteger(v)||v<1||v>max){e.preventDefault();$('#ndE').hidden=false;$('#ndE').textContent=`Escribe un número entre 1 y ${max}.`}};
  d.onclose=()=>{d.onclose=null;res(d.returnValue==='si'?+$('#ndV').value:null)};d.returnValue='';d.showModal()})}
function salasGrupales(it){
  const G=it.filter(x=>esGrupal(get('recursos',x.recursoId)));if(!G.length)return`<h2 class="xh2">Salas grupales</h2><p class="note" style="margin-bottom:22px">Aún no hay reservas de salas grupales en este periodo.</p>`;
  const val=G.filter(x=>!['cancelada','rechazada'].includes(x.estado));const usadas=val.filter(x=>x.checkin);const vencidas=val.filter(x=>x.checkin||['inasistencia','justificada'].includes(x.estado));
  const decl=val.reduce((a,x)=>a+(x.personas||0),0),asis=usadas.reduce((a,x)=>a+(x.checkin.asistentes??0),0),sinDato=usadas.filter(x=>x.checkin.asistentes==null).length;
  const declU=usadas.reduce((a,x)=>a+(x.personas||0),0);
  const k=[['Solicitudes de sala grupal',G.length],['Usuarios que solicitaron',new Set(G.map(x=>x.uid)).size],['Personas declaradas',decl],['Reservas utilizadas',usadas.length],['Usuarios que la utilizaron',new Set(usadas.map(x=>x.uid)).size],['Personas que asistieron',asis],['Tasa de uso',vencidas.length?f1(100*usadas.length/vencidas.length)+'%':'—'],['Asistencia frente a lo declarado',declU?f1(100*asis/declU)+'%':'—']];
  const por={};G.forEach(x=>{const n=nomRec(x.recursoId);const o=por[n]=por[n]||{s:0,u:0,d:0,a:0};o.s++;if(!['cancelada','rechazada'].includes(x.estado))o.d+=x.personas||0;if(x.checkin){o.u++;o.a+=x.checkin.asistentes??0}});
  const tam={};val.forEach(x=>tam[x.personas]=(tam[x.personas]||0)+1);
  const cs=getComputedStyle(document.documentElement),col=n=>cs.getPropertyValue(n).trim();
  return`<h2 class="xh2">Salas grupales</h2><div class="kpis">${k.map(([l,v])=>`<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
  <p class="note" style="margin:-10px 0 16px">Una reserva cuenta como utilizada cuando el personal registra la llegada y confirma cuántas personas llegaron. La tasa de uso compara las reservas utilizadas con las que ya debían haberse usado (con llegada o inasistencia).${sinDato?` ${sinDato} llegada(s) se registraron sin número de asistentes.`:''}</p>
  <div class="charts" style="margin-bottom:22px"><div class="chart"><h3>Personas declaradas frente a asistentes, por sala</h3><p>Una brecha grande indica que las salas se reservan para grupos que no llegan completos: se puede ajustar la capacidad mínima o liberar salas grandes para grupos reales.</p>${vbars(Object.keys(por),[Object.values(por).map(o=>o.d),Object.values(por).map(o=>o.a)],[col('--vino'),col('--ok')],['Declaradas','Asistieron'])}</div>
  <div class="chart"><h3>Tamaño de los grupos declarados</h3><p>Número de reservas según cuántas personas declaró el usuario. Sirve para decidir cuántas salas de 4, 6 u 8 puestos necesita el CRAI.</p>${vbars(Object.keys(tam).sort((a,b)=>a-b).map(n=>n+(n==1?' persona':' personas')),[Object.keys(tam).sort((a,b)=>a-b).map(n=>tam[n])],[col('--res')])}</div></div>`;
}

/* ===== Generador de datos de ejemplo para la demo de CRAI (todo relativo a la fecha de hoy) ===== */
function demoGenerar(cat,hoyISO,ahoraMin){
  const docs=[];const put=(path,data)=>docs.push({path,data});
  let s=0;for(const ch of hoyISO)s=(s*31+ch.charCodeAt(0))>>>0;
  const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)],chance=p=>R()<p;
  const pad=n=>String(n).padStart(2,'0'),P=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},F=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const add=(s,n)=>{const d=P(s);d.setDate(d.getDate()+n);return F(d)},dow=s=>P(s).getDay(),open=(s,dir=1)=>{while(dow(s)===0)s=add(s,dir);return s};
  const iso=(f,m)=>{const d=P(f);d.setMinutes(m);return d.toISOString()},key=m=>pad(Math.floor(m/60))+pad(m%60),hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
  const code=f=>'CR-'+f.slice(2).replace(/-/g,'')+'-'+Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[ri(0,31)]).join('');
  const Y=hoyISO.slice(0,4);
  /* ---- personas ficticias ---- */
  const PROG=[['Ingeniería Informática','Ingeniería y Ciencias Básicas'],['Ingeniería Industrial','Ingeniería y Ciencias Básicas'],['Ingeniería Biomédica','Ingeniería y Ciencias Básicas'],['Ingeniería Mecatrónica','Ingeniería y Ciencias Básicas'],['Administración de Empresas','Ciencias Económicas y Administrativas'],['Mercadeo y Negocios Internacionales','Ciencias Económicas y Administrativas'],['Economía','Ciencias Económicas y Administrativas'],['Comunicación Social','Comunicación y Ciencias Sociales'],['Cine y Comunicación Digital','Comunicación y Ciencias Sociales'],['Diseño de Comunicación Gráfica','Humanidades y Artes']];
  const NOM=['Santiago Rodríguez','Mariana López','Juan David Martínez','Isabella García','Sebastián Hernández','Daniela Ramírez','Andrés Felipe Torres','Camila Sánchez','Nicolás Vargas','Laura Castillo','Samuel Ortiz','Sofía Jiménez','Mateo Morales','Valeria Restrepo','Tomás Cardona','Gabriela Ríos','Daniel Muñoz','Manuela Osorio','Alejandro Quintero','Natalia Patiño','Felipe Arango','Paula Andrea Correa','Esteban Mejía','Juliana Ospina','Miguel Ángel Rojas','Carolina Valencia','Diego Salazar','Luisa Fernanda Ruiz','Jorge Iván Peña','María José Cárdenas','Ricardo Londoño','Ana Lucía Becerra','Hernán Zapata','Catalina Duque','Óscar Giraldo','Lina Marcela Arias'];
  const TIP=[...Array(26).fill('t-est'),'t-prof','t-prof','t-prof','t-prof','t-inv','t-inv','t-egr','t-egr','t-col','t-ext'];
  const slugN=n=>n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').split(' ');
  const U=NOM.map((n,i)=>{const pr=PROG[i%PROG.length],t=TIP[i],p=slugN(n);return{uid:'demo-u'+pad(i+1),nombre:n,codigo:t==='t-est'?String(2200000+ri(10000,99999)):String(1000000+i*37),correo:`${p[0]}.${p[p.length-1]}@demo.uao.edu.co`,tipoUsuarioId:t,programa:t==='t-col'?'':pr[0],facultad:t==='t-col'?'':pr[1],dependencia:t==='t-col'?'Bienestar Universitario':'',semestre:t==='t-est'?String(ri(1,10)):''}});
  const ME={uid:'demo-estudiante',nombre:'Valentina Gómez Rojas',codigo:'2215432',correo:'valentina.gomez@demo.uao.edu.co',tipoUsuarioId:'t-est',programa:'Ingeniería Informática',facultad:'Ingeniería y Ciencias Básicas',semestre:'6',dependencia:''};
  const ALL=[ME,...U];
  ALL.forEach(u=>put('perfiles/'+u.uid,{nombre:u.nombre,codigo:u.codigo,correo:u.correo,tipoUsuarioId:u.tipoUsuarioId,programa:u.programa,facultad:u.facultad,semestre:u.semestre,actualizado:iso(add(hoyISO,-ri(20,120)),600)}));
  ['Sara Hoyos','Kevin Agudelo','Melissa Bedoya','Cristian Montoya','Yuliana Franco','Brayan Castaño','Estefanía Gil','Andrés Mauricio Vélez','Paola Henao','Julián Ocampo','Angie Toro','Jhon Fredy Marín'].forEach((n,i)=>{const pr=PROG[(i+3)%PROG.length],p=slugN(n);put('directorio/demo-d'+pad(i+1),{codigo:String(2300000+i*113),nombre:n,correo:`${p[0]}.${p[p.length-1]}@demo.uao.edu.co`,tipoUsuarioId:'t-est',programa:pr[0],facultad:pr[1],semestre:String(ri(1,8)),estado:'activo',fechaRegistro:iso(add(hoyISO,-ri(30,200)),540)})});
  /* ---- reservas ---- */
  const rec=cat.recursos.filter(r=>r.activo!==false&&!r.eliminado);const byId=Object.fromEntries(rec.map(r=>[r.id,r]));
  const catN=r=>(cat.categorias.find(c=>c.id===r.categoriaId)||{}).nombre||'';const grp=r=>(cat.categorias.find(c=>c.id===r.categoriaId)||{}).grupoId;
  const isEq=r=>grp(r)==='g-equipos',isGrupal=r=>/grupal|en grupo/i.test(catN(r));
  const used={};const free=(rid,f,a,b)=>{const u=used[rid+f]||[];return!u.some(([x,y])=>a<y&&x<b)},mark=(rid,f,a,b)=>(used[rid+f]=used[rid+f]||[]).push([a,b]);
  const items={};ALL.forEach(u=>items[u.uid]={});
  const MOT=cat.motivos.length?cat.motivos:['Estudio individual'];
  const mk=(u,r,f,ini,fin,estado,o={})=>{const c=code(f);const pers=o.personas||(r.capacidad>1?ri(2,r.capacidad):1);
    const it={codigo:c,uid:u.uid,recursoId:r.id,fecha:f,ini,fin,personas:pers,estado,creada:iso(add(f,-ri(1,4)),ri(420,1200)),
      datos:{nombre:u.nombre,codigo:u.codigo,correo:u.correo,tipoUsuarioId:u.tipoUsuarioId,programa:u.programa||u.dependencia,motivo:isGrupal(r)?'Trabajo en grupo':isEq(r)?'Preparación de exposición':pick(MOT),observaciones:''},
      extra:isGrupal(r)?{actividad:o.actividad||pick(['Proyecto de curso','Preparar parcial','Ensayo de exposición','Reunión de semillero'])}:isEq(r)?{'responsable-de-recibirlo':u.nombre}:{},
      historial:[{t:iso(add(f,-1),600),accion:r.requiereAprobacion?'Solicitud recibida':'Reserva confirmada',por:'usuario'}]};
    if(['finalizada','en_curso'].includes(estado)){it.checkin={t:iso(f,ini+ri(0,9)),por:'demo-staff-1',obs:isEq(r)?'Entregado en buen estado':'',...(r.capacidad>1?{asistentes:Math.max(1,pers-(chance(.55)?0:ri(1,3)))}:{})}}
    if(estado==='finalizada')it.checkout={t:iso(f,fin-ri(0,20)),por:'demo-staff-1',obs:isEq(r)?pick(['Devuelto sin novedad','Devuelto sin novedad','Devuelto con el cargador']):''};
    if(estado==='cancelada')it.cancelada=iso(f,ini-ri(60,600));if(estado==='rechazada')it.motivoRechazo='La sala está comprometida para una actividad institucional.';
    if(estado==='justificada')it.justificacion='Incapacidad médica presentada';
    items[u.uid][c]=it;mark(r.id,f,ini,fin);return it};
  const estadoPara=(r,f,ini,fin)=>{if(f<hoyISO||(f===hoyISO&&fin<=ahoraMin)){const x=R();if(r.requiereAprobacion&&x<.12)return'rechazada';return x<.76?'finalizada':x<.86?'inasistencia':x<.97?'cancelada':'justificada'}
    if(f===hoyISO&&ini<=ahoraMin)return'en_curso';if(chance(.05))return'cancelada';return r.requiereAprobacion&&chance(.6)?'pendiente':'confirmada'};
  /* fijas: persona de la demo y bloqueo */
  const d1=open(add(hoyISO,1)),d2=open(add(hoyISO,2)),d3=open(add(d2,1));
  const blq={id:'BLQ-demo-1',recursoId:'r-sg-206',fecha:d1,ini:900,fin:1020};mark('r-sg-206',d1,900,1020);
  const fijas=[['r-sg-206',d1,600,720,'confirmada',{personas:6,actividad:'Proyecto de Ingeniería de Software'}],['r-dc-301',d2,540,660,'pendiente',{personas:7,actividad:'Ensayo de sustentación'}],['r-pc-08',d3,840,960,'confirmada'],
    ['r-cub-203',open(add(hoyISO,-2),-1),480,600,'finalizada'],['r-pc-12',open(add(hoyISO,-5),-1),600,720,'finalizada'],['r-sg-205',open(add(hoyISO,-9),-1),840,960,'finalizada',{personas:5,actividad:'Preparar parcial'}],['r-cub-201',open(add(hoyISO,-12),-1),540,660,'inasistencia'],['r-por-01',open(add(hoyISO,-16),-1),600,780,'cancelada']];
  fijas.forEach(([rid,f,a,b,e,o])=>byId[rid]&&mk(ME,byId[rid],f,a,b,e,o));
  const W=[1,3,5,6,6,4,3,5,6,6,5,4,3,2];/* 7:00 a 20:00 */
  const rate=r=>isGrupal(r)?3.4:/cub/i.test(catN(r))?3.6:/comput/i.test(catN(r))?2.1:r.requiereAprobacion?.7:isEq(r)?1.4:1;
  for(let f=add(hoyISO,-60);f<=add(hoyISO,6);f=add(f,1)){if(dow(f)===0)continue;const sat=dow(f)===6;
    for(const r of rec){if(r.estado==='fuera_servicio')continue;let n=Math.round(rate(r)*(sat?.4:1)*(.6+R()*.8));
      for(let k=0;k<n*3&&n>0;k++){let h=7;let t=R()*W.reduce((a,b)=>a+b,0);for(let i=0;i<W.length;i++){t-=W[i];if(t<=0){h=7+i;break}}
        const dur=Math.min(r.duracionMaxMin||120,pick([60,90,120,120,(r.duracionMaxMin||120)]));const ini=h*60,fin=ini+Math.max(r.duracionMinMin||30,dur);
        if(fin>(r.cierreMin||1260)||!free(r.id,f,ini,fin))continue;const u=pick(U);mk(u,r,f,ini,fin,estadoPara(r,f,ini,fin));n--}}}
  /* equipo PC-17 en mantenimiento: sin reservas futuras */
  for(const u of ALL)for(const[c,x]of Object.entries(items[u.uid]))if(x.recursoId==='r-pc-17'&&x.fecha>=hoyISO&&['confirmada','pendiente'].includes(x.estado))delete items[u.uid][c];
  ALL.forEach(u=>put('reservas/'+u.uid,{items:items[u.uid]}));
  /* ocupación de hoy a 6 días */
  const occ={};for(const u of ALL)for(const x of Object.values(items[u.uid]))if(x.fecha>=hoyISO&&['pendiente','confirmada','en_curso','finalizada'].includes(x.estado)){const k=x.recursoId+'__'+x.fecha;const o=occ[k]=occ[k]||{recursoId:x.recursoId,fecha:x.fecha,slots:{}};for(let m=x.ini;m<x.fin;m+=15)o.slots[key(m)]={rid:x.codigo,estado:x.estado==='pendiente'?'pendiente':'reservado'}}
  {const k='r-sg-206__'+d1;const o=occ[k]=occ[k]||{recursoId:'r-sg-206',fecha:d1,slots:{}};for(let m=blq.ini;m<blq.fin;m+=15)o.slots[key(m)]={rid:blq.id,estado:'mantenimiento'}}
  Object.entries(occ).forEach(([k,v])=>put('ocupacion/'+k,v));
  put('bloqueos/'+blq.id,{recursoId:blq.recursoId,tipo:'mantenimiento',fecha:blq.fecha,ini:blq.ini,fin:blq.fin,motivo:'Revisión del televisor y la conexión HDMI',activo:true,creado:iso(hoyISO,480),por:'demo-staff-1'});
  /* ---- encuestas ---- */
  const MEAN={'s-prestamo':4.4,'s-salas':3.5,'s-cubiculos':3.8,'s-equipos':3.3,'s-digicampus':4.1,'s-formacion':4.5,'s-piloso':4.6,'s-atencion':4.3,'s-capbd':4.3,'s-catalogo':3.8,'s-digital':3.9,'s-renov':4.2,'s-inter':3.6,'s-espacios':4.0,'s-alfin':4.4};
  const NEG={'s-salas':['Casi nunca hay salas grupales libres en semana de parciales.','Hay mucho ruido cerca de las salas del segundo piso.','El aire acondicionado de la sala estaba muy frío.'],'s-cubiculos':['No había cubículos disponibles en la tarde.','Faltan tomas eléctricas en algunos cubículos.','Hay ruido en la zona de cubículos.'],'s-equipos':['El computador estaba muy lento y no cargaba el navegador.','El wifi se desconecta con frecuencia.','El portátil no tenía cargador.'],'s-prestamo':['Tuve que esperar mucho para que me atendieran.','El libro que buscaba no tenía ejemplares disponibles.'],'s-catalogo':['La búsqueda en el catálogo no encuentra los libros por tema.'],'s-digital':['No pude entrar a las bases de datos desde la casa.','La información para el acceso remoto no es clara.'],'s-inter':['El préstamo interbibliotecario se demoró más de lo esperado.']};
  const NEGG=['Deberían abrir más temprano los sábados.','Sería bueno ampliar el horario en semana de finales.','No sabía que había que confirmar la llegada con el QR.','Tuve que esperar mucho para que me atendieran.'];
  const POS=['La atención en el mostrador fue muy amable y rápida.','Encontré todo el material que necesitaba.','Las salas grupales son cómodas y el televisor funciona bien.','El taller fue muy útil para mi trabajo de grado.','Reservar desde el celular es muy fácil.','El personal me ayudó a encontrar artículos en las bases de datos.','Me gusta poder ver la disponibilidad antes de ir.','El espacio es tranquilo y bien iluminado.'];
  const SUG=['Más salas con tablero.','Ampliar el horario los sábados.','Más puestos con computador.','Más tomas eléctricas en los puestos de lectura.','Publicar los talleres con más anticipación.'];
  const ENC=cat.encuestas.filter(e=>['enc-general','enc-espacios','enc-prestamo','enc-formacion'].includes(e.id));
  const resp={};ALL.forEach(u=>resp[u.uid]={});const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const responder=(u,e,serv,f,forced)=>{const days=(P(hoyISO)-P(f))/864e5;const m=(MEAN[serv]??4)+.2+(150-days)/150*.35;const base=forced??clamp(Math.round(m+(R()*2.4-1.5)),1,5);
    const a={};const neg=base<=3;let nOpen=0;
    for(const q of e.preguntas||[]){if(q.activa===false)continue;if(q.cond&&q.cond.q){const v=a[q.cond.q];if(v==null||!(q.cond.vals||[]).map(String).includes(String(v)))continue}
      const t=q.tipo;if(['servicio','csat','estrellas'].includes(t))a[q.id]=q.id==='q1'?base:clamp(base+ri(-1,1),1,5);
      else if(t==='likert')a[q.id]=clamp(base+ri(-1,1),1,5);
      else if(t==='nps')a[q.id]=base===5?ri(9,10):base===4?ri(7,9):base===3?ri(5,8):base===2?ri(2,6):ri(0,4);
      else if(t==='ces'){const sc=q.escala||5;a[q.id]=clamp(Math.round((base+ri(-1,1))*(sc/5)),1,sc)}
      else if(t==='escala10')a[q.id]=clamp(base*2+ri(-1,0),0,10);
      else if(t==='sino')a[q.id]=q.abreCaso||q.contacto?(chance(.2)?'si':'no'):(neg?(chance(.4)?'si':'no'):(chance(.85)?'si':'no'));
      else if(t==='unica')a[q.id]=pick(q.opciones||['']);else if(t==='multiple')a[q.id]=(q.opciones||[]).filter(()=>chance(.45)).slice(0,3);
      else if(['abierta','larga'].includes(t)&&chance(.65)&&nOpen<2){nOpen++;a[q.id]=/sugerencia/i.test(q.texto)?pick(SUG):/mejorar/i.test(q.texto)?pick(['Más personal en las horas pico.','Mejorar la ventilación de las salas.','Revisar los equipos con más frecuencia.','Habilitar más salas en semana de parciales.']):neg?pick((NEG[serv]||[]).concat(NEGG)):pick(POS)}
      if(Array.isArray(a[q.id])&&!a[q.id].length)delete a[q.id]}
    const id='r'+f.replace(/-/g,'')+ri(1000,9999);const comp=forced!=null||chance(.9);
    resp[u.uid][id]={encuestaId:e.id,servicioId:serv,iniciada:iso(f,ri(480,1140)),completa:comp,perfil:{tipoUsuarioId:u.tipoUsuarioId,programa:u.programa,facultad:u.facultad,semestre:u.semestre},identificado:false,...(comp?{respuestas:a,finalizada:iso(f,ri(480,1140)+4)}:{})}};
  for(let i=0;i<190;i++){const e=pick(ENC);if(!e)break;const sv=e.id==='enc-general'?pick(['s-prestamo','s-salas','s-cubiculos','s-equipos','s-atencion','s-digital','s-catalogo','s-digicampus','s-formacion','s-inter']):pick(e.servicioIds||['s-salas']);
    let f=add(hoyISO,-ri(0,150));f=open(f,-1);if(f>hoyISO)f=open(add(hoyISO,-1),-1);responder(pick(U),e,sv,f)}
  const eG=ENC.find(e=>e.id==='enc-general'),eE=ENC.find(e=>e.id==='enc-espacios');if(eG)responder(ME,eG,'s-prestamo',open(add(hoyISO,-20),-1),5);if(eE)responder(ME,eE,'s-salas',open(add(hoyISO,-6),-1),3);
  ALL.forEach(u=>{if(Object.keys(resp[u.uid]).length)put('respuestas/'+u.uid,{items:resp[u.uid]})});
  /* ---- casos ---- */
  const casos={},internos={},cola={};let n=0;const T=(c,d,h,autor,texto,tipo='mensaje')=>{c.timeline['t'+(Object.keys(c.timeline).length+1).toString().padStart(2,'0')+ri(100,999)]={t:iso(d,h),autor,tipo,texto}};
  const CASOS=[
   [U[2],'queja','s-salas',-74,'Reservé la sala grupal 205 y al llegar había otro grupo usándola sin reserva. Perdimos media hora buscando dónde reunirnos.','cerrado',{horas:20,sat:4,resp:'Lamentamos lo ocurrido. Reforzamos la verificación de reservas en el segundo piso y el personal ahora revisa cada sala al inicio de la franja.',sol:'Se incluyó la ronda de verificación de salas cada hora en el protocolo del personal de atención.'}],
   [U[5],'sugerencia','s-salas',-66,'Sería muy útil que los sábados el CRAI abriera hasta más tarde durante la semana de finales.','cerrado',{horas:70,sat:5,sol:'Durante la semana de finales el horario de los sábados se amplía hasta las 4:00 p. m.'}],
   [U[8],'felicitacion','s-formacion',-60,'Felicito al equipo de formación por el taller de bases de datos: fue muy claro y práctico.','cerrado',{horas:5,sol:'Gracias por tu mensaje; lo compartimos con el equipo de formación.'}],
   [U[11],'reclamo','s-prestamo',-52,'Me aparece una multa por un libro que ya devolví el viernes pasado en el buzón.','cerrado',{horas:30,sat:3,nivel:2,resp:'Estamos verificando la devolución con el registro del buzón.',sol:'Se confirmó la devolución en el buzón y se anuló la multa.'}],
   [U[14],'mantenimiento','s-equipos',-41,'','resuelto',{horas:26,sat:5,eq:'r-pc-05',falla:'software',sw:['No hay conexión a internet','El equipo está muy lento'],diag:['software','Se reinstaló el controlador de red y se limpiaron programas de inicio.'],sol:'El computador PC-05 quedó revisado y funcionando correctamente.'}],
   [U[17],'queja','s-cubiculos',-33,'En la zona de cubículos hay mucho ruido por conversaciones en el pasillo; es difícil concentrarse.','resuelto',{horas:50,sat:2,sol:'Se instaló señalización de zona silenciosa y el personal hace rondas en horas pico.'}],
   [U[20],'informacion','s-digital',-27,'¿Cómo puedo acceder a las bases de datos desde mi casa?','cerrado',{horas:3,sat:5,sol:'Te enviamos la guía de acceso remoto: ingresa con tu cuenta institucional desde el portal del CRAI.'}],
   [U[23],'inconveniente','s-catalogo',-20,'El catálogo en línea no muestra la disponibilidad de los ejemplares en el piso 3.','resuelto',{horas:40,sol:'Se corrigió la configuración de ubicaciones del catálogo.'}],
   [U[26],'queja','s-equipos',-6,'El portátil que me prestaron no tenía cargador y se descargó en la mitad de la clase.','en_solucion',{nivel:2,resp:'Revisamos el inventario de cargadores; escalamos el caso a coordinación para la compra de repuestos.'}],
   [U[29],'mantenimiento','s-equipos',-3,'El teclado no responde y a veces el equipo se apaga solo.','en_solucion',{eq:'r-pc-17',falla:'hardware',hw:['El teclado no funciona','Se apaga o se reinicia solo'],off:true}],
   [ME,'queja','s-digicampus',-4,'La sala DigiCampus no tenía el cable HDMI y no pudimos proyectar la presentación del grupo.','en_gestion',{resp:'Gracias por avisarnos. ¿Nos confirmas la fecha y la hora de tu reserva para revisar el inventario de esa franja?',reply:'Fue el lunes de 9:00 a 11:00 a. m., con la reserva de la sala 301.'}],
   [ME,'sugerencia','s-digital',-14,'Sería útil un tutorial corto para usar el gestor de referencias en las bases de datos.','resuelto',{horas:48,sol:'Publicamos un tutorial en video en el portal del CRAI y abrimos un taller mensual de gestores de referencias.'}],
   [null,'sugerencia','s-cubiculos',-1,'Pongan más tomas eléctricas en los cubículos del fondo.','recibido',{}],
   [U[31],'queja','s-atencion',-1,'En el mostrador solo había una persona atendiendo a la hora del almuerzo y la fila era larga.','asignado',{}],
   [U[4],'reclamo','s-inter',-2,'Solicité un artículo por préstamo interbibliotecario hace dos semanas y no he recibido respuesta.','requiere_info',{resp:'¿Nos compartes el título del artículo y la fecha de la solicitud para rastrearla?'}]];
  CASOS.sort((a,b)=>a[3]-b[3]);
  for(const [u0,tipo,serv,dd,desc,est,o] of CASOS){n++;const rad=`CRAI-${Y}-${pad(n).padStart(5,'0')}`;const f=open(add(hoyISO,dd),-1);const t0=ri(480,1080);const anon=!u0;const u=u0||U[0];
    const eqR=o.eq&&byId[o.eq];
    const c={radicado:rad,anonimo:anon,nombre:anon?'':u.nombre,correo:anon?'':u.correo,tipoUsuarioId:anon?'':u.tipoUsuarioId,servicioId:serv,tipo,descripcion:desc||(o.hw||o.sw||[]).join(', '),fechaEvento:add(f,-ri(0,1)),adjuntos:[],autorizaDatos:!anon,autorizaRespuesta:!anon,origen:null,programa:anon?'':u.programa,facultad:anon?'':u.facultad,
      estado:est,nivel:o.nivel||1,creado:iso(f,t0),actualizado:iso(f,t0),nivelDesde:iso(f,t0),nuevoUsuario:false,nuevoCRAI:est==='recibido',timeline:{},
      ...(eqR?{equipo:{recursoId:eqR.id,codigo:eqR.codigo,nombre:eqR.nombre,codigoBarras:eqR.codigoBarras||''},falla:o.falla,causasHw:o.hw||[],causasSw:o.sw||[]}:{})};
    if(tipo==='mantenimiento'&&!desc)c.descripcion='Falla reportada: '+[...(o.hw||[]),...(o.sw||[])].join(', ');
    T(c,f,t0,'sistema','Caso recibido. Estado: Recibido.','estado');let h=t0;const nx=x=>{h+=x;return h};
    if(est!=='recibido'){T(c,f,nx(ri(20,120)),'crai','Tu caso fue asignado a un responsable del CRAI.','estado');internos[rad]={responsableUid:pick(['demo-staff-1','demo-staff-2']),notas:{n1:{t:iso(f,h),por:'demo-staff-1',texto:'Caso revisado y asignado.'}}}}
    if(o.resp)T(c,f,nx(ri(30,240)),'crai',o.resp);
    if(o.reply)T(c,add(f,1),ri(500,700),'usuario',o.reply);
    if(est==='requiere_info')T(c,f,nx(5),'crai','Estado actualizado: Requiere información del usuario.','estado');
    if(o.nivel===2){T(c,f,nx(60),'crai','Tu caso fue escalado a Coordinación CRAI.','estado');c.nivelDesde=iso(f,h);(internos[rad].notas.n2={t:iso(f,h),por:'demo-staff-1',texto:'Escalado a nivel 2: requiere decisión de coordinación.'})}
    if(o.off){T(c,f,nx(90),'crai','El equipo PC-17 quedó en mantenimiento para su reparación.','estado')}
    if(o.diag)internos[rad].diagnostico={tipo:o.diag[0],texto:o.diag[1],por:'demo-staff-2',t:iso(f,h)};
    if(o.sol){const end=new Date(Date.parse(c.creado)+o.horas*36e5).toISOString();T(c,end.slice(0,10),0,'crai',`Caso resuelto. Solución: ${o.sol}`,'estado');const k=Object.keys(c.timeline).pop();c.timeline[k].t=end;c.resueltoEn=end;c.solucion=o.sol;c.actualizado=end;
      if(est==='cerrado'){const e2=new Date(Date.parse(end)+36e5*ri(2,20)).toISOString();c.timeline['t99'+ri(100,999)]={t:e2,autor:'crai',tipo:'estado',texto:'Caso cerrado. Solución verificada con el usuario.'};c.cerradoEn=e2;c.cierre='Solución verificada con el usuario.';c.actualizado=e2}
      if(o.sat){c.satisfaccionCierre=o.sat;c.timeline['tz'+ri(100,999)]={t:new Date(Date.parse(c.actualizado)+36e5).toISOString(),autor:'usuario',tipo:'mensaje',texto:`Calificación de la solución: ${o.sat} de 5.`}}}
    else{const last=Object.values(c.timeline).map(x=>x.t).sort().pop();c.actualizado=last}
    if(u0===ME&&est==='en_gestion')c.nuevoCRAI=true;if(u0===ME&&est==='resuelto')c.nuevoUsuario=true;
    const owner=u0?u0.uid:'demo-anonimo';(casos[owner]=casos[owner]||{})[rad]=c;
    (cola[owner]=cola[owner]||{})['m'+n]={para:cat.correoCRAI||'crai@uao.edu.co',asunto:`[NUEVA SOLICITUD CRAI] Caso ${rad} – ${tipo==='mantenimiento'?'Solicitud de mantenimiento':tipo}`,cuerpo:`Se ha recibido una nueva solicitud a través del módulo de experiencia del usuario.\n\nNúmero de caso: ${rad}\nDescripción: ${c.descripcion}`,evento:'nueva_solicitud',radicado:rad,creado:c.creado,estado:'en_cola'}}
  Object.entries(casos).forEach(([uid,it])=>put('casos/'+uid,{items:it}));Object.entries(internos).forEach(([r,v])=>put('casosInternos/'+r,v));Object.entries(cola).forEach(([uid,it])=>put('cola/'+uid,{items:it}));
  put('contadores/casos-'+Y,{n});
  /* ---- planes de acción ---- */
  const A=(id,accion,resp,i,l,meta,estado,ev,res)=>[id,{accion,responsable:resp,inicio:add(hoyISO,i),limite:add(hoyISO,l),meta,estado,evidencias:ev||'',resultado:res||'',actualizado:iso(hoyISO,480)}];
  put('planes/demo-p1',{indicador:'CSAT – Satisfacción general',servicioId:'s-salas',hallazgo:'Las salas de estudio tienen la satisfacción más baja: ruido y poca disponibilidad en semana de parciales.',oportunidad:'Mejorar la convivencia y liberar salas que se reservan y no se usan.',creado:iso(add(hoyISO,-40),600),por:'demo-staff-1',
    acciones:Object.fromEntries([A('a1','Señalizar la zona silenciosa del piso 2','Coordinación CRAI',-40,-25,'Señalización instalada en el 100 % del piso','finalizado','Fotografías de la señalización','Instalada; bajaron las quejas por ruido'),A('a2','Aplicar check-in obligatorio con 15 minutos de tolerancia','Personal de atención',-20,20,'Reducir las inasistencias por debajo de 8 %','ejecucion','Reporte semanal de inasistencias'),A('a3','Habilitar dos salas adicionales en semana de finales','Coordinación CRAI',5,45,'2 salas nuevas disponibles','pendiente')])});
  put('planes/demo-p2',{indicador:'Quejas recibidas',servicioId:'s-equipos',hallazgo:'Los reportes de falla se concentran en computadores del piso 2 y en cargadores de portátiles.',oportunidad:'Pasar de mantenimiento correctivo a preventivo.',creado:iso(add(hoyISO,-30),600),por:'demo-staff-2',
    acciones:Object.fromEntries([A('a1','Mantenimiento preventivo mensual de los 40 computadores','Soporte técnico',-30,60,'Cero equipos fuera de servicio más de 48 horas','ejecucion','Bitácora de mantenimiento'),A('a2','Comprar cargadores de repuesto para portátiles','Coordinación CRAI',-10,15,'Un cargador de repuesto por portátil','seguimiento','Orden de compra')])});
  put('planes/demo-p3',{indicador:'NPS – Net Promoter Score',servicioId:'s-formacion',hallazgo:'Los talleres de formación tienen el NPS más alto del CRAI.',oportunidad:'Aprovechar a los promotores para difundir los servicios.',creado:iso(add(hoyISO,-15),600),por:'demo-staff-1',
    acciones:Object.fromEntries([A('a1','Publicar testimonios de participantes en las redes del CRAI','Comunicaciones CRAI',-10,20,'4 testimonios publicados','ejecucion')])});
  /* ---- equipo del CRAI y estado ---- */
  put('roles/demo-staff-1',{rol:'admin',asignado:iso(add(hoyISO,-90),600)});put('roles/demo-staff-2',{rol:'responsable',asignado:iso(add(hoyISO,-90),600)});
  if(byId['r-pc-17'])put('recursos/r-pc-17',{...byId['r-pc-17'],estado:'mantenimiento'});
  put('auditoria/'+hoyISO,{fecha:hoyISO,entradas:{x1:{t:iso(hoyISO,470),uid:'demo-staff-1',rol:'admin',accion:'Aprobó reserva',detalle:'Sala DigiCampus 301'},x2:{t:iso(hoyISO,500),uid:'demo-staff-2',rol:'responsable',accion:'Respondió caso',detalle:'Seguimiento de solicitud'},x3:{t:iso(hoyISO,520),uid:'demo-staff-1',rol:'admin',accion:'Creó bloqueo',detalle:'Sala grupal 206 · revisión del televisor'}}});
  return docs;
}

/* ======================= MODO DEMOSTRACIÓN ======================= */
const DEMO_UID='demo-estudiante';
S.x.names['demo-staff-1']={name:'Laura Méndez'};S.x.names['demo-staff-2']={name:'Carlos Ríos'};
S.demoVista=(()=>{try{return localStorage.getItem('craiDemoVista')||'usuario'}catch(_){return'usuario'}})();
function demoBar(){$$('.seg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===S.demoVista)));
  $('#demoTxt').textContent=S.demoVista==='usuario'?`Viendo como ${S.perfil?.nombre||'Valentina Gómez Rojas'} · Estudiante · Datos de ejemplo ficticios`:'Viendo como Superadministrador del CRAI · Datos de ejemplo ficticios'}
function demoVer(v){S.demoVista=v;try{localStorage.setItem('craiDemoVista',v)}catch(_){}demoBar();
  const target=v==='admin'?'#admin':(S.route==='admin'?'#inicio':location.hash||'#inicio');if(location.hash!==target)location.hash=target;else route();window.scrollTo(0,0)}
$$('.seg button').forEach(b=>b.onclick=()=>demoVer(b.dataset.v));demoBar();
{const n0=renderNav;renderNav=function(){n0();demoBar()}}
async function demoRegenerar(btn){
  if(!await confirmDlg('Restablecer la demo','Se borrarán las reservas, encuestas, solicitudes y planes de la demo y se generarán de nuevo con fechas relativas a hoy. El catálogo de espacios y servicios se conserva.','Restablecer'))return;
  btn.disabled=true;const msg=$('#demoProg');const cat={recursos:S.col.recursos.map(r=>({...r})),categorias:S.col.categorias,encuestas:S.col.encuestas,motivos:cfg().motivos||[],correoCRAI:xcfg().correoCRAI};
  const docs=demoGenerar(cat,hoy(),nowMin()).map(d=>{const x={...d.data};delete x.id;return{path:d.path,data:x}});const keep=new Set(docs.map(d=>d.path));
  const del=[];for(const c of['ocupacion','reservas','respuestas','casos','casosInternos','cola','planes','bloqueos','perfiles','directorio','clasificacion']){try{(await S.db.collection(c).get()).docs.forEach(d=>{if(!keep.has(c+'/'+d.id))del.push(c+'/'+d.id)})}catch(e){console.warn(e)}}
  const ops=[...del.map(p=>({p,del:true})),...docs.map(d=>({p:d.path,d:d.data}))];let done=0,fail=0;
  const one=async o=>{for(let i=0;i<5;i++){try{o.del?await S.db.doc(o.p).delete():await S.db.doc(o.p).set(o.d);return}catch(e){if(!['resource_exhausted','unavailable'].includes(e?.code))throw e;await sleep(400*(i+1)+Math.random()*300)}}throw new Error('Límite de escritura')};
  const q=[...ops];await Promise.all([0,1,2,3].map(async()=>{while(q.length){const o=q.shift();try{await one(o)}catch(e){fail++;console.warn(o.p,e)}done++;if(done%10===0||!q.length)msg.textContent=`Escribiendo datos… ${done} de ${ops.length}`}}));
  await audit('Restableció los datos de la demo',`${docs.length} documentos`);msg.textContent=fail?`Terminó con ${fail} escrituras fallidas; vuelve a intentarlo.`:`Listo: ${docs.length} documentos generados para el ${fLarga(hoy())}.`;btn.disabled=false;
}
{const c0=bConfig;bConfig=function(el){c0(el);el.insertAdjacentHTML('afterbegin',`<div class="panel" style="margin-bottom:18px;border-color:var(--rojo)"><h2>Datos de la demostración</h2><p class="note" style="margin-top:-6px">Todas las personas, reservas, encuestas y solicitudes de esta demo son ficticias. Si presentas otro día, restablece los datos para que las fechas queden alrededor de hoy.</p><p><button class="btn pri" id="demoRe">Restablecer datos para hoy</button> <span class="note" id="demoProg"></span></p></div>`);$('#demoRe').onclick=e=>demoRegenerar(e.target)}}

/* init() se invoca al final de unificado.js */
