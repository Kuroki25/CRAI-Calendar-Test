/* CRAI Reserva · Perfil dinámico del usuario en la Encuesta de satisfacción general del CRAI.
 * Reemplaza solo el bloque «Antes de comenzar» de esa encuesta: tipo de usuario obligatorio y un único campo
 * según el perfil (programa, facultad / Instituto de Idiomas, dependencia o tipo de visitante), con búsqueda.
 * Las preguntas de la encuesta, sus respuestas históricas y el resto de encuestas no cambian.
 * Agrega el filtro por dependencia al panel y la pestaña «Perfiles de la encuesta general». */
(function(){
'use strict';
const CAT={"programas": [["Pregrado y tecnologías", ["Administración", "Administración Ambiental", "Administración de Empresas", "Arquitectura", "Cine", "Cine y Comunicación Digital", "Comunicación Publicitaria", "Comunicación Social - Periodismo", "Contaduría Pública", "Contaduría Pública y Finanzas", "Derecho", "Diseño", "Diseño de la Comunicación Gráfica", "Diseño Industrial", "Economía", "Ingeniería Ambiental", "Ingeniería Biomédica", "Ingeniería de Datos e Inteligencia Artificial", "Ingeniería de Manufactura", "Ingeniería Eléctrica", "Ingeniería Electrónica y Telecomunicaciones", "Ingeniería Industrial", "Ingeniería Informática", "Ingeniería Mecánica", "Ingeniería Mecatrónica", "Ingeniería Multimedia", "Mercadeo Global", "Mercadeo y Negocios Internacionales", "Narrativas y Entretenimiento Digital", "Psicología", "Publicidad en Medios Digitales", "Tecnología en Contabilidad y Finanzas", "Tecnología en Diseño de Aplicaciones Móviles y Web", "Tecnología en Gestión Administrativa", "Tecnología en Gestión Ambiental y Turística", "Tecnología en Gestión Contable y de Costos", "Tecnología en Gestión Empresarial", "Tecnología en Informática Forense", "Tecnología en Logística", "Tecnología en Mercadeo y Ventas", "Tecnología en Procesos Agroindustriales", "Tecnología en Sistemas Electrónicos y de Automatización"]], ["Especializaciones", ["Especialización en Analítica de Big Data", "Especialización en Animación 3D para Entornos Transmedia", "Especialización en Argumentación Jurídica", "Especialización en Ciberseguridad", "Especialización en Comercio Exterior", "Especialización en Comunicación Estratégica", "Especialización en Comunicación Estratégica de Marca en Entornos Digitales", "Especialización en Comunicación Organizacional", "Especialización en Comunicación y Periodismo Digital", "Especialización en Derechos Humanos y Territorios", "Especialización en Diseño de Empaques", "Especialización en Diseño Publicitario en Contenidos Digitales", "Especialización en Economía Circular", "Especialización en Educación y Comunicación Ambiental", "Especialización en Eficiencia Energética", "Especialización en Energías Renovables", "Especialización en Escritura Creativa en Nuevos Medios", "Especialización en Estrategia Publicitaria de Marca en Entornos Digitales", "Especialización en Estrategias de Comunicación Transmedia", "Especialización en Finanzas", "Especialización en Gerencia de Mantenimiento y Confiabilidad", "Especialización en Gerencia de Negocios Digitales", "Especialización en Gerencia de Productividad e Innovación", "Especialización en Gerencia de Proyectos", "Especialización en Gerencia del Talento Humano", "Especialización en Gerencia Tributaria", "Especialización en Gestión Ambiental", "Especialización en Gestión Ambiental de Zonas Costeras", "Especialización en Gestión de Normas Internacionales de Información Financiera", "Especialización en Ingeniería Clínica", "Especialización en Innovación Educativa y Tecnologías", "Especialización en Inteligencia Artificial", "Especialización en Inteligencia de Negocios con Énfasis en Big Data", "Especialización en Interculturalidad y Estudios de Género", "Especialización en Internet de las Cosas (IoT)", "Especialización en Logística", "Especialización en Mercadeo", "Especialización en Periodismo Deportivo", "Especialización en Productos y Servicios Financieros", "Especialización en Seguridad Informática", "Especialización en Seguridad y Salud en el Trabajo", "Especialización en Telemática"]], ["Maestrías", ["Maestría en Administración de Empresas - MBA", "Maestría en Ciencias Ambientales", "Maestría en Comunicación Digital", "Maestría en Estudios Culturales", "Maestría en Gerencia de Ingeniería", "Maestría en Gestión Ambiental y Desarrollo Sostenible", "Maestría en Ingeniería de Desarrollo de Productos", "Maestría en Inteligencia Artificial y Ciencia de Datos", "Maestría en Logística Integral", "Maestría en Mercadeo Estratégico", "Maestría en Seguridad y Salud en el Trabajo", "Maestría en Sistemas Energéticos"]], ["Doctorados", ["Doctorado en Regiones Sostenibles", "Doctorado en Sostenibilidad"]]], "dependencias": ["Asesoría Jurídica", "Bienestar Universitario", "Centro de Innovación TIC", "Centro de Innovación y Emprendimiento", "Centro de Producción de Medios Audiovisuales", "CRAI - Centro de Recursos para el Aprendizaje y la Investigación", "Contraloría", "Departamento de Comunicaciones", "Departamento de Relaciones con Egresados", "Departamento de Extensión", "Departamento de Gestión Humana", "Departamento de Planeación y Efectividad Institucional", "Departamento de Registro Académico", "Departamento de Tecnologías de Información", "Dirección del Campus", "Dirección Financiera", "Facultad de Administración", "Facultad de Arquitectura, Urbanismo y Diseño", "Facultad de Comunicación Social, Humanidades y Artes", "Facultad de Ingeniería y Ciencias Básicas", "Gerencia de la Comunidad", "Instituto de Estudios para la Sostenibilidad", "Instituto de Idiomas", "Programa de Articulación con la Educación Media", "Rectoría", "Secretaría General", "Vicerrectoría Académica", "Vicerrectoría Administrativa y Financiera", "Vicerrectoría de Investigaciones, Innovación y Emprendimiento"], "facultades": ["Bienestar Universitario", "Facultad de Arquitectura, Urbanismo y Diseño", "Facultad de Ciencias Empresariales y Jurídicas", "Facultad de Comunicación Social, Humanidades y Artes", "Facultad de Ingeniería y Ciencias Básicas", "Instituto de Idiomas"], "tiposVisitante": ["Visitante"], "camposPorTipo": {"Estudiante": "programa", "Egresado": "programa", "Profesor": "facultad", "Investigador": "facultad", "Administrativo": "dependencia", "Invitado": "tipoVisitante"}};
const ENC_GENERAL='enc-general';
const usaPerfil=e=>!!e&&(e.perfilDinamico===true||e.id===ENC_GENERAL);
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const CAMPO=Object.fromEntries(Object.entries(CAT.camposPorTipo).map(([k,v])=>[norm(k),v]));
const campoDe=tipoId=>CAMPO[norm(get('tiposUsuario',tipoId)?.nombre)]||'';
const PROGS=CAT.programas.flatMap(([g,l])=>l.map(n=>({n,g})));
const nivelDe=n=>PROGS.find(p=>p.n===n)?.g||'';
/* facultades de registros anteriores (nombres cortos o antiguos) llevadas a las 6 opciones vigentes */
const facCanon=x=>{const n=norm(x);if(!n)return'';const ex=CAT.facultades.find(f=>norm(f)===n);if(ex)return ex;
  const r=[['idioma','Instituto de Idiomas'],['bienestar','Bienestar Universitario'],['ingenier','Facultad de Ingeniería y Ciencias Básicas'],['arquitect','Facultad de Arquitectura, Urbanismo y Diseño'],['comunicac','Facultad de Comunicación Social, Humanidades y Artes'],['humanidad','Facultad de Comunicación Social, Humanidades y Artes'],['empresarial','Facultad de Ciencias Empresariales y Jurídicas'],['econom','Facultad de Ciencias Empresariales y Jurídicas'],['administra','Facultad de Ciencias Empresariales y Jurídicas'],['juridic','Facultad de Ciencias Empresariales y Jurídicas']].find(([k])=>n.includes(k));return r?r[1]:x};
const facDe=p=>facCanon(p?.facultad||(typeof xFac==='function'?xFac(p||{}):'')||'');
const ORDEN_TIPOS=['estudiante','profesor','administrativo','egresado','invitado','investigador'];
const tipos=()=>act('tiposUsuario').filter(t=>CAMPO[norm(t.nombre)]).sort((a,b)=>ORDEN_TIPOS.indexOf(norm(a.nombre))-ORDEN_TIPOS.indexOf(norm(b.nombre)));
const ico='<svg class="pf-i" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const lupa='<svg class="pf-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>';

/* ---------- lista desplegable con búsqueda (combobox accesible) ---------- */
function comboHTML(id,label,ayuda,valor){
  return`<div class="pf-f full" data-combo="${id}"><label class="pf-l" for="${id}">${esc(label)} *</label>
   <div class="pf-cb">${lupa}<input type="text" id="${id}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-lb" aria-describedby="${id}-h" autocomplete="off" spellcheck="false" placeholder="Escribe para buscar…" value="${esc(valor||'')}"${valor?` data-val="${esc(valor)}"`:''}>
   <button type="button" class="pf-cbt" tabindex="-1" aria-label="Ver todas las opciones">${ico}</button>
   <ul class="pf-lb" role="listbox" id="${id}-lb" aria-label="${esc(label)}" hidden></ul></div>
   <p class="pf-h" id="${id}-h">${esc(ayuda)}</p></div>`;
}
function combo(root,id,grupos){
  const inp=root.querySelector('#'+id),lb=root.querySelector('#'+id+'-lb'),box=inp.closest('.pf-cb');let act_=-1,vis=[];
  const todos=grupos.flatMap(([g,l])=>l.map(n=>({n,g})));
  const pinta=()=>{const q=norm(inp.value).split(/\s+/).filter(Boolean);const exacto=inp.dataset.val&&inp.value===inp.dataset.val;
    vis=todos.filter(o=>exacto||!q.length||q.every(w=>norm(o.n).includes(w)));
    let h='',g0=null,i=0;
    for(const o of vis){if(o.g&&o.g!==g0){h+=`<li class="pf-g" role="presentation">${esc(o.g)}</li>`;g0=o.g}h+=`<li role="option" id="${id}-o${i}" data-i="${i}" aria-selected="${o.n===inp.dataset.val}">${marca(o.n,q)}</li>`;i++}
    lb.innerHTML=h||`<li class="pf-none" role="presentation">No encontramos «${esc(inp.value)}». Revisa la escritura o prueba con otra palabra.</li>`;
    act_=-1;inp.removeAttribute('aria-activedescendant');abre(true)};
  const marca=(n,q)=>{if(!q.length)return esc(n);let s=esc(n);return s};
  const abre=on=>{lb.hidden=!on;inp.setAttribute('aria-expanded',String(on));box.classList.toggle('open',on)};
  const mueve=d=>{if(lb.hidden)pinta();const ops=lb.querySelectorAll('[role=option]');if(!ops.length)return;act_=Math.max(0,Math.min(ops.length-1,act_+d));ops.forEach((o,i)=>o.classList.toggle('act',i===act_));const o=ops[act_];inp.setAttribute('aria-activedescendant',o.id);o.scrollIntoView({block:'nearest'})};
  const elige=i=>{const o=vis[i];if(!o)return;inp.value=o.n;inp.dataset.val=o.n;abre(false);box.classList.remove('bad');inp.dispatchEvent(new CustomEvent('pf-cambio',{bubbles:true}))};
  inp.addEventListener('input',()=>{const ex=todos.find(o=>norm(o.n)===norm(inp.value));if(ex){inp.dataset.val=ex.n}else delete inp.dataset.val;pinta()});
  inp.addEventListener('focus',()=>{if(!inp.dataset.val)pinta()});
  inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();mueve(1)}else if(e.key==='ArrowUp'){e.preventDefault();mueve(-1)}
    else if(e.key==='Enter'){if(!lb.hidden&&act_>=0){e.preventDefault();elige(act_)}else if(!lb.hidden&&vis.length===1){e.preventDefault();elige(0)}}
    else if(e.key==='Escape'){if(!lb.hidden){e.preventDefault();e.stopPropagation();abre(false)}}});
  inp.addEventListener('blur',()=>setTimeout(()=>{abre(false);const ex=todos.find(o=>norm(o.n)===norm(inp.value));if(ex){inp.value=ex.n;inp.dataset.val=ex.n}},150));
  lb.addEventListener('mousedown',e=>{const li=e.target.closest('[role=option]');if(!li)return;e.preventDefault();elige(+li.dataset.i)});
  box.querySelector('.pf-cbt').addEventListener('mousedown',e=>{e.preventDefault();if(lb.hidden){const v=inp.value;if(inp.dataset.val){inp.value='';pinta();inp.value=v}else pinta();inp.focus()}else abre(false)});
}

/* ---------- bloque «Antes de comenzar» de la encuesta general ---------- */
function campoHTML(campo,p){
  if(campo==='programa')return comboHTML('pfProg','Programa académico',`Busca por cualquier palabra del nombre. ${PROGS.length} programas en ${CAT.programas.length} grupos.`,PROGS.some(x=>x.n===p.programa)?p.programa:'')+
    `<label class="pf-f"><span class="pf-l">Semestre <em>(opcional)</em></span><input type="number" id="pfSem" min="1" max="12" inputmode="numeric" value="${esc(p.semestre||'')}"></label>`;
  if(campo==='facultad')return`<label class="pf-f full"><span class="pf-l">Facultad / Instituto de Idiomas *</span><span class="pf-sel"><select id="pfFac"><option value="">Selecciona</option>${CAT.facultades.map(f=>`<option${p.facultad===f?' selected':''}>${esc(f)}</option>`).join('')}</select>${ico}</span></label>`;
  if(campo==='dependencia')return comboHTML('pfDep','Dependencia',`Busca por cualquier palabra del nombre. ${CAT.dependencias.length} dependencias.`,CAT.dependencias.includes(p.dependencia)?p.dependencia:'');
  if(campo==='tipoVisitante')return`<label class="pf-f full"><span class="pf-l">Tipo de visitante *</span><span class="pf-sel"><select id="pfVis">${CAT.tiposVisitante.map(v=>`<option selected>${esc(v)}</option>`).join('')}</select>${ico}</span></label>`;
  return'';
}
function introPerfil(el,e){
  const p=S.perfil||{},ident=e.identificacion==='identificada',servs=(e.servicioIds||[]).map(xServ).filter(s=>s&&s.activo!==false&&!s.eliminado);
  const T=tipos(),t0=T.some(t=>t.id===p.tipoUsuarioId)?p.tipoUsuarioId:'';
  el.innerHTML=`<h1>${esc(e.titulo)}</h1><p class="lead">${esc(e.descripcion||'')}</p>${!xEncAbierta(e)?'<p class="err">Vista previa del equipo CRAI: la encuesta no está abierta al público.</p>':''}
  <form class="panel pf-form" id="xin" novalidate><h2>Antes de comenzar</h2><p class="pf-intro">Cuéntanos quién eres para analizar la satisfacción por población. Solo te pedimos el dato que corresponde a tu perfil.</p><div id="xie"></div>
  <div class="pf-grid">
   ${servs.length>1?`<label class="pf-f full"><span class="pf-l">Servicio que vas a evaluar *</span><span class="pf-sel"><select id="xiS"><option value="">Selecciona</option>${servs.map(s=>`<option value="${s.id}">${esc(s.nombre)}</option>`).join('')}</select>${ico}</span></label>`:''}
   ${ident?`<label class="pf-f"><span class="pf-l">Nombre completo *</span><input type="text" id="xiN" value="${esc(p.nombre||'')}"></label><label class="pf-f"><span class="pf-l">Identificación (sin puntos) *</span><input type="text" id="xiC" inputmode="numeric" autocomplete="off" data-ident value="${esc(p.codigo||'')}"></label><label class="pf-f full"><span class="pf-l">Correo electrónico *</span><input type="email" id="xiM" value="${esc(p.correo||'')}"></label>`:''}
   <fieldset class="pf-f full pf-tipos"><legend class="pf-l">Tipo de usuario *</legend><div class="pf-chips" role="radiogroup">${T.map(t=>`<label><input type="radio" name="pfTipo" value="${t.id}"${t0===t.id?' checked':''}><span>${esc(t.nombre)}</span></label>`).join('')}</div></fieldset>
   <div class="pf-din full" id="pfDin" aria-live="polite"></div>
  </div>
  <p class="note">${ident?'Esta encuesta es identificada: tus datos quedarán asociados a tus respuestas y solo los verá el equipo CRAI.':'Esta encuesta es confidencial: no pedimos tu nombre y los resultados se presentan de forma agregada.'}</p>
  <label class="chk"><input type="checkbox" id="xiL"> Autorizo el tratamiento de mis datos para la evaluación de los servicios, conforme a la Ley 1581 de 2012 y la política de tratamiento de datos de la UAO. *</label>
  <p style="margin:14px 0 0"><button class="btn pri" id="xiGo">Comenzar encuesta</button></p></form>`;
  const f=el.querySelector('#xin'),din=el.querySelector('#pfDin');
  const tipoSel=()=>f.querySelector('[name=pfTipo]:checked')?.value||'';
  const pintaCampo=(prefill)=>{const c=campoDe(tipoSel());din.innerHTML=c?`<div class="pf-dyn">${campoHTML(c,prefill?p:{})}</div>`:'';
    if(c==='programa')combo(din,'pfProg',CAT.programas);if(c==='dependencia')combo(din,'pfDep',[['',CAT.dependencias]])};
  f.querySelectorAll('[name=pfTipo]').forEach(r=>r.onchange=()=>{pintaCampo(false);const x=din.querySelector('input,select');if(x&&x.id!=='pfVis')x.focus()});
  pintaCampo(true);
  f.onsubmit=async ev=>{ev.preventDefault();const errs=[];const v=id=>(f.querySelector(id)?.value||'').trim();
    const servicioId=servs.length>1?v('#xiS'):(servs[0]?.id||'');if(servs.length>1&&!servicioId)errs.push('Selecciona el servicio que vas a evaluar.');
    if(ident){if(v('#xiN').length<3)errs.push('Escribe tu nombre completo.');if(!v('#xiC'))errs.push('Escribe tu código o identificación.');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('#xiM')))errs.push('Revisa el correo electrónico.')}
    const tipoId=tipoSel(),campo=campoDe(tipoId);const perfil={tipoUsuarioId:tipoId,tipoUsuario:get('tiposUsuario',tipoId)?.nombre||'',programa:'',nivelPrograma:'',facultad:'',dependencia:'',tipoVisitante:'',semestre:''};
    f.querySelectorAll('.pf-cb').forEach(b=>b.classList.remove('bad'));
    if(!tipoId)errs.push('Selecciona tu tipo de usuario.');
    else if(campo==='programa'){const i=f.querySelector('#pfProg');if(!i.dataset.val){errs.push('Elige tu programa académico de la lista.');i.closest('.pf-cb').classList.add('bad')}else{perfil.programa=i.dataset.val;perfil.nivelPrograma=nivelDe(i.dataset.val);perfil.facultad=facCanon(xFac({programa:i.dataset.val})||'');perfil.semestre=v('#pfSem')}}
    else if(campo==='facultad'){if(!v('#pfFac'))errs.push('Selecciona tu facultad o el Instituto de Idiomas.');else perfil.facultad=v('#pfFac')}
    else if(campo==='dependencia'){const i=f.querySelector('#pfDep');if(!i.dataset.val){errs.push('Elige tu dependencia de la lista.');i.closest('.pf-cb').classList.add('bad')}else perfil.dependencia=i.dataset.val}
    else if(campo==='tipoVisitante'){if(!v('#pfVis'))errs.push('Selecciona el tipo de visitante.');else perfil.tipoVisitante=v('#pfVis')}
    if(!f.querySelector('#xiL').checked)errs.push('Debes autorizar el tratamiento de datos.');
    if(!S.uid||S.writeBlocked)errs.push('Tu acceso actual no permite guardar respuestas. Pide acceso de participante al equipo CRAI.');
    f.querySelector('#xie').innerHTML=errs.length?`<div class="err" role="alert"><ul>${errs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'';if(errs.length){f.querySelector('#xie').scrollIntoView({block:'center',behavior:'smooth'});return}
    const b=f.querySelector('#xiGo');b.disabled=true;const now=new Date().toISOString(),rid='r'+Date.now().toString(36)+rnd(4);
    const item={encuestaId:e.id,servicioId,iniciada:now,completa:false,perfil,perfilVersion:'2026-12',identificado:ident,...(ident?{datos:{nombre:v('#xiN'),codigo:v('#xiC'),correo:v('#xiM')}}:{})};
    try{await xUpsert('respuestas/'+S.uid,{[rid]:item});
      /* el perfil guardado se reemplaza por el del tipo elegido, sin datos de otro perfil */
      const base={...(S.perfil||{})};['programa','nivelPrograma','facultad','dependencia','tipoVisitante','semestre'].forEach(k=>delete base[k]);
      const add=Object.fromEntries(Object.entries({...perfil,...(ident?item.datos:{})}).filter(([,x])=>x));
      try{await S.db.doc('perfiles/'+S.uid).set({...base,...add,actualizado:now})}catch(_){}
      S.x.cur={rid,servicioId,enc:e.id};S.x.encStage='preguntas';S.x.encRendered=null;xEncuestaView();window.scrollTo(0,0)}
    catch(err){f.querySelector('#xie').innerHTML=`<div class="err">${esc(err.code==='invalid_argument'?'Tu acceso no permite guardar respuestas.':err.message||'No fue posible iniciar la encuesta.')}</div>`;b.disabled=false}};
}
{const i0=xEncIntro;xEncIntro=function(el,e){return usaPerfil(e)?introPerfil(el,e):i0.apply(this,arguments)}}

/* ---------- panel: filtro por dependencia en el dashboard ---------- */
{const h0=xFiltrosHTML;xFiltrosHTML=function(){let h=h0.apply(this,arguments);const d=S.x.d;
  const sel=`<label class="f">Dependencia<select id="xdDep"><option value="">Todas</option>${CAT.dependencias.map(x=>`<option${d.dep===x?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`;
  const i=h.indexOf('id="xdF"');if(i<0)return h;const j=h.indexOf('</label>',i);return j<0?h:h.slice(0,j+8)+sel+h.slice(j+8)}}
{const b0=xBindFiltros;xBindFiltros=function(){const x=b0.apply(this,arguments);const e=document.getElementById('xdDep');if(e)e.onchange=()=>{S.x.d.dep=e.value;renderAdminBody()};return x}}
{const r0=xRange;xRange=function(){const M=r0.apply(this,arguments);const dep=S.x.d?.dep;if(!dep)return M;
  const R=M.R.filter(r=>r.perfil?.dependencia===dep),RC=R.filter(r=>r.completa),K=M.K.filter(c=>c.dependencia===dep);
  return{...M,R,RC,K,V:[],ind:xInd(RC),casos:xCasosInd(K),activos:new Set([...RC,...K].map(x=>x.uid)).size,inter:RC.length+K.length}}}

/* ---------- filtros de Informes, Indicadores y Resumen: catálogos vigentes ----------
 * Programa (98, por nivel), Facultad / Instituto de Idiomas (6), Categoría y Servicio (los que se ofrecen hoy, por categoría).
 * Los valores antiguos que aparecen en registros históricos se conservan en un grupo aparte para poder seguir filtrándolos. */
const xnF=v=>typeof xn==='function'?xn(v):norm(v).replace(/\s+/g,' ');
const opt=(v,l,cur)=>`<option value="${esc(v)}"${cur===v?' selected':''}>${esc(l)}</option>`;
const datosHist=()=>{let U=[],R=[],K=[];try{U=xUsuarios()}catch(_){}try{R=xResp()}catch(_){}try{K=xCasos()}catch(_){}
  let V=[];try{V=allItems().map(x=>x.datos||{})}catch(_){}return{U,R:R.map(r=>r.perfil||{}),K,V,RS:R,KS:K}};
function selProgramas(d,H){const enCat=new Set(PROGS.map(x=>xnF(x.n)));const otros=new Map();
  const noProg=new Set([...CAT.dependencias,...CAT.facultades,...CAT.tiposVisitante].map(xnF));
  for(const v of [...H.U.map(u=>u.programa),...H.R.map(p=>p.programa),...H.K.map(c=>c.programa),...H.V.filter(x=>!x.perfilCampo||x.perfilCampo==='programa').map(x=>x.programa)]){const k=xnF(v);if(k&&!enCat.has(k)&&!noProg.has(k)&&!otros.has(k))otros.set(k,String(v).trim())}
  return`<label class="f">Programa<select id="xdPr"><option value="">Todos</option>${CAT.programas.map(([g,l])=>`<optgroup label="${esc(g)}">${l.map(n=>opt(xnF(n),n,d.prog)).join('')}</optgroup>`).join('')}${otros.size?`<optgroup label="Otros registros (histórico)">${[...otros].sort((a,b)=>a[1].localeCompare(b[1],'es')).map(([k,l])=>opt(k,l,d.prog)).join('')}</optgroup>`:''}</select></label>`}
function selFacultades(d,H){const enCat=new Set(CAT.facultades.map(xnF));const otros=new Map();
  for(const p of [...H.U,...H.R,...H.K]){const raw=p.facultad;if(!raw)continue;const c=facCanon(raw);if(c)continue;const k=xnF(raw);if(k&&!enCat.has(k)&&!otros.has(k))otros.set(k,String(raw).trim())}
  return`<label class="f">Facultad / Instituto de Idiomas<select id="xdF"><option value="">Todas</option>${CAT.facultades.map(f=>opt(xnF(f),f,d.fac)).join('')}${otros.size?`<optgroup label="Otros registros (histórico)">${[...otros].map(([k,l])=>opt(k,l,d.fac)).join('')}</optgroup>`:''}</select></label>`}
const vigente=x=>x&&x.activo!==false&&!x.eliminado;
function selCategorias(d,H){const usadas=new Set([...H.RS.map(r=>xServ(r.servicioId)?.categoriaId),...H.KS.map(c=>xServ(c.servicioId)?.categoriaId)].filter(Boolean));
  const cs=sorted(C('servCategorias')).filter(c=>!c.eliminado);const act_=cs.filter(vigente),hist=cs.filter(c=>!vigente(c)&&(usadas.has(c.id)||d.cat===c.id));
  return`<label class="f">Categoría<select id="xdC"><option value="">Todas</option>${act_.map(c=>opt(c.id,c.nombre,d.cat)).join('')}${hist.length?`<optgroup label="Ya no se ofrecen (histórico)">${hist.map(c=>opt(c.id,c.nombre,d.cat)).join('')}</optgroup>`:''}</select></label>`}
function selServicios(d,H){const usados=new Set([...H.RS.map(r=>r.servicioId),...H.KS.map(c=>c.servicioId)].filter(Boolean));
  const ss=sorted(C('servicios')).filter(x=>!x.eliminado);const cs=sorted(C('servCategorias')).filter(c=>!c.eliminado);
  const grupos=cs.filter(vigente).map(c=>[c.nombre,ss.filter(x=>vigente(x)&&x.categoriaId===c.id)]).filter(([,l])=>l.length);
  const sueltos=ss.filter(x=>vigente(x)&&!cs.some(c=>vigente(c)&&c.id===x.categoriaId));
  const hist=ss.filter(x=>!vigente(x)||!vigente(cs.find(c=>c.id===x.categoriaId)||{activo:true})).filter(x=>!sueltos.includes(x)&&(usados.has(x.id)||d.serv===x.id));
  return`<label class="f">Servicio<select id="xdS"><option value="">Todos</option>${grupos.map(([g,l])=>`<optgroup label="${esc(g)}">${l.map(x=>opt(x.id,x.nombre,d.serv)).join('')}</optgroup>`).join('')}${sueltos.length?`<optgroup label="Otros servicios">${sueltos.map(x=>opt(x.id,x.nombre,d.serv)).join('')}</optgroup>`:''}${hist.length?`<optgroup label="Ya no se ofrecen (histórico)">${hist.map(x=>opt(x.id,x.nombre,d.serv)).join('')}</optgroup>`:''}</select></label>`}
const cambiaSel=(h,id,nuevo)=>{const i=h.indexOf(`<select id="${id}"`);if(i<0)return h;const a=h.lastIndexOf('<label',i),b=h.indexOf('</label>',i);return a<0||b<0?h:h.slice(0,a)+nuevo+h.slice(b+8)};
{const h1=xFiltrosHTML;xFiltrosHTML=function(){let h=h1.apply(this,arguments);try{const d=S.x.d||{},H=datosHist();
  h=cambiaSel(h,'xdPr',selProgramas(d,H));h=cambiaSel(h,'xdF',selFacultades(d,H));h=cambiaSel(h,'xdC',selCategorias(d,H));h=cambiaSel(h,'xdS',selServicios(d,H))}catch(err){console.warn(err)}return h}}
/* la facultad se compara con su nombre vigente, también en registros que usan nombres cortos o antiguos */
{const r1=xRange;xRange=function(){const d=S.x.d||{},fac=d.fac;if(!fac||!CAT.facultades.some(f=>xnF(f)===fac))return r1.apply(this,arguments);
  d.fac='';let M;try{M=r1.apply(this,arguments)}finally{d.fac=fac}
  const ok=p=>{p=p||{};const c=facCanon(p.facultad||'')||facCanon((typeof xFac==='function'?xFac(p):'')||'');return xnF(c)===fac};
  const R=M.R.filter(r=>ok(r.perfil)),RC=R.filter(r=>r.completa),K=M.K.filter(c=>ok(c)),V=(M.V||[]).filter(x=>ok({programa:x.datos?.programa,facultad:x.datos?.facultad}));
  return{...M,R,RC,K,V,ind:xInd(RC),casos:xCasosInd(K),activos:new Set([...RC,...K,...V].map(x=>x.uid)).size,inter:RC.length+K.length+V.length}}}

/* ---------- PDF: los filtros de programa, facultad y dependencia se imprimen con su nombre completo ---------- */
const etiquetaFiltro=(id,k,lista)=>{if(!k)return'';const o=document.querySelector(`#${id} option[value="${CSS.escape(k)}"]`);if(o)return o.textContent.trim();
  const c=lista.find(n=>xnF(n)===k||n===k);return c||k};
if(typeof xPDF==='function'){const p0=xPDF;xPDF=function(){const d=S.x.d||{},prog=d.prog,fac=d.fac;
  try{d.prog=etiquetaFiltro('xdPr',prog,PROGS.map(x=>x.n));d.fac=[etiquetaFiltro('xdF',fac,CAT.facultades),d.dep||''].filter(Boolean).join(', ')}catch(_){}
  try{return p0.apply(this,arguments)}finally{d.prog=prog;d.fac=fac}}}

/* ---------- pestaña: Perfiles de la encuesta general ---------- */
TABS.push(['xperfiles','Resultados de la encuesta general',typeof XAN!=='undefined'?XAN:['superadmin','admin','analista'],'exp']);
XLEAD.xperfiles='Quiénes responden la Encuesta de satisfacción general del CRAI-Biblioteca y qué opinan: perfiles, uso, satisfacción por aspecto, comparación por tipo de usuario y comentarios. Filtra por fecha, tipo de usuario, programa, facultad y dependencia. Sin datos personales.';
{const x0=xBody;xBody=function(el,t){return t==='xperfiles'?panel(el):x0.apply(this,arguments)}}
const F={desde:'',hasta:'',enc:ENC_GENERAL,tipo:'',prog:'',fac:'',dep:'',vista:'perfiles'};
function panel(el){
  if(!F.desde){const y=new Date().getFullYear();F.desde=`${y}-01-01`;F.hasta=hoy()}
  const todas=xResp().filter(r=>r.completa&&(F.enc==='*'||r.encuestaId===F.enc));
  const enRango=todas.filter(r=>{const f=(r.finalizada||r.iniciada||'').slice(0,10);return f>=F.desde&&f<=F.hasta});
  const L=enRango.filter(r=>{const p=r.perfil||{};return(!F.tipo||p.tipoUsuarioId===F.tipo)&&(!F.prog||p.programa===F.prog)&&(!F.fac||facDe(p)===F.fac)&&(!F.dep||p.dependencia===F.dep)});
  const nuevos=L.filter(r=>r.perfilVersion).length;
  const I=xInd(L),pc=v=>v==null?'—':`${Math.round(v)}%`,f1=v=>v==null?'—':(Math.round(v*10)/10).toLocaleString('es-CO');
  const tab=(titulo,cols,filas,nota)=>`<div class="panel pf-tab"><h2>${titulo}</h2>${filas.length?`<div class="pf-scroll"><table><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${filas.map(f=>`<tr>${f.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p class="note">Sin respuestas con este dato en el periodo.</p>'}${nota?`<p class="note">${nota}</p>`:''}</div>`;
  const grupo=(fn,lab)=>xGrupo(L.filter(r=>fn(r)),fn,lab).sort((a,b)=>b.n-a.n);
  const barra=n=>`<span class="pf-bar"><i style="width:${L.length?Math.round(100*n/L.length):0}%"></i></span>`;
  const fila=g=>[esc(g.l),`${g.n} ${barra(g.n)}`,L.length?`${Math.round(100*g.n/L.length)}%`:'—',pc(g.csat),f1(g.prom)];
  const cols=['Grupo','Respuestas','Participación','CSAT','Promedio 1 a 5'];
  const gT=grupo(r=>r.perfil?.tipoUsuarioId,k=>get('tiposUsuario',k)?.nombre||'Sin dato');
  const gP=grupo(r=>r.perfil?.programa,k=>k);
  const gF=grupo(r=>facDe(r.perfil),k=>k);
  const gD=grupo(r=>r.perfil?.dependencia,k=>k);
  const gV=grupo(r=>r.perfil?.tipoVisitante,k=>k);
  const progsUsados=[...new Set(enRango.map(r=>r.perfil?.programa).filter(Boolean))];
  const encs=sorted(C('encuestas')).filter(e=>!e.eliminado);
  el.innerHTML=`<div class="tools pf-tools">
    <label class="f">Encuesta<select id="pfE"><option value="${ENC_GENERAL}"${F.enc===ENC_GENERAL?' selected':''}>${esc(get('encuestas',ENC_GENERAL)?.titulo||'Encuesta de satisfacción general del CRAI')}</option><option value="*"${F.enc==='*'?' selected':''}>Todas las encuestas</option></select></label>
    <label class="f">Respondida desde<input type="date" id="pfD" value="${F.desde}"></label><label class="f">Hasta<input type="date" id="pfH" value="${F.hasta}"></label>
    <label class="f">Tipo de usuario<select id="pfT"><option value="">Todos</option>${tipos().map(t=>`<option value="${t.id}"${F.tipo===t.id?' selected':''}>${esc(t.nombre)}</option>`).join('')}</select></label>
    <label class="f">Programa académico<select id="pfP"><option value="">Todos</option>${CAT.programas.map(([g,l])=>`<optgroup label="${esc(g)}">${l.map(n=>`<option${F.prog===n?' selected':''}>${esc(n)}</option>`).join('')}</optgroup>`).join('')}${progsUsados.filter(n=>!PROGS.some(p=>p.n===n)).length?`<optgroup label="Registros anteriores">${progsUsados.filter(n=>!PROGS.some(p=>p.n===n)).sort().map(n=>`<option${F.prog===n?' selected':''}>${esc(n)}</option>`).join('')}</optgroup>`:''}</select></label>
    <label class="f">Facultad / Instituto de Idiomas<select id="pfF"><option value="">Todas</option>${CAT.facultades.map(x=>`<option${F.fac===x?' selected':''}>${esc(x)}</option>`).join('')}</select></label>
    <label class="f">Dependencia<select id="pfDp"><option value="">Todas</option>${CAT.dependencias.map(x=>`<option${F.dep===x?' selected':''}>${esc(x)}</option>`).join('')}</select></label>
    ${F.tipo||F.prog||F.fac||F.dep?'<button type="button" class="btn" id="pfX">Quitar filtros</button>':''}
    ${window.CRAI_EG?'<button type="button" class="btn pri" id="pfXl">Descargar Excel</button><button type="button" class="btn" id="pfCsv">Descargar CSV</button>':''}</div>
   ${window.CRAI_EG?`<div class="eg-vt" role="group" aria-label="Vista de resultados">${[['perfiles','Perfiles'],...CRAI_EG.vistas()].map(([k,l])=>`<button type="button" data-v="${k}" aria-pressed="${F.vista===k}">${l}</button>`).join('')}</div>`:''}
   <div class="pf-kpis"><div><b>${L.length}</b><span>Respuestas completas</span></div><div><b>${pc(I.csat.pct)}</b><span>CSAT (satisfacción)</span></div><div><b>${f1(I.prom)}</b><span>Promedio 1 a 5</span></div><div><b>${nuevos}</b><span>Con el perfil nuevo (desde dic. 2026)</span></div></div>
   ${F.vista!=='perfiles'&&window.CRAI_EG?(L.length?CRAI_EG.vista(F.vista,L):'<div class="empty"><b>No hay respuestas con estos filtros</b>Amplía el rango de fechas o quita filtros.</div>'):L.length?`<div class="pf-2">${tab('Por tipo de usuario',cols,gT.map(fila))}${tab('Por facultad / Instituto de Idiomas',cols,gF.map(fila),'Profesores e investigadores la indican; para estudiantes y egresados se deduce del programa cuando el catálogo tiene esa relación.')}</div>
   ${tab('Por programa académico (estudiantes y egresados)',['Programa','Nivel','Respuestas','Participación','CSAT','Promedio 1 a 5'],gP.map(g=>{const r=fila(g);return[r[0],esc(nivelDe(g.k)||'Registro anterior'),...r.slice(1)]}))}
   <div class="pf-2">${tab('Por dependencia (administrativos)',cols,gD.map(fila))}${tab('Invitados por tipo de visitante',cols,gV.map(fila))}</div>
   <p class="note">Las respuestas anteriores a esta actualización conservan su perfil original (tipo de usuario, programa o dependencia escrita libremente y facultad); por eso pueden aparecer como «Sin dato» o «Registro anterior». CSAT con menos de 30 respuestas es orientativo.</p>`
   :`<div class="empty"><b>No hay respuestas con estos filtros</b>${todas.length?'Amplía el rango de fechas o quita filtros.':'Aparecerán cuando los usuarios respondan la encuesta.'}</div>`}`;
  const on=(id,k)=>{const e=document.getElementById(id);if(e)e.onchange=()=>{F[k]=e.value;panel(el)}};
  on('pfE','enc');on('pfD','desde');on('pfH','hasta');on('pfT','tipo');on('pfP','prog');on('pfF','fac');on('pfDp','dep');
  const x=document.getElementById('pfX');if(x)x.onclick=()=>{F.tipo=F.prog=F.fac=F.dep='';panel(el)};
  el.querySelectorAll('.eg-vt button').forEach(b=>b.onclick=()=>{F.vista=b.dataset.v;panel(el)});
  const xl=document.getElementById('pfXl');if(xl)xl.onclick=()=>CRAI_EG.exportar(L,'xlsx',F);
  const cv=document.getElementById('pfCsv');if(cv)cv.onclick=()=>CRAI_EG.exportar(L,'csv',F);
}

/* ---------- estilos ---------- */
const css=`
.pf-i{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.pf-form .pf-intro{margin:-4px 0 14px;color:var(--muted)}
.pf-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px;margin-bottom:12px}
.pf-f{display:flex;flex-direction:column;gap:6px;min-width:0;border:0;margin:0;padding:0}
.pf-f.full{grid-column:1/-1}
.pf-l{font-size:13px;font-weight:700;color:var(--ink);padding:0}
.pf-l em{font-style:normal;font-weight:500;color:var(--muted)}
.pf-f input[type=text],.pf-f input[type=email],.pf-f input[type=number]{min-height:46px;border-radius:10px}
.pf-sel{position:relative;display:block}
.pf-sel select{width:100%;min-height:46px;border-radius:10px;appearance:none;-webkit-appearance:none;padding-right:40px}
.pf-sel .pf-i{position:absolute;right:12px;top:50%;transform:translateY(-50%);pointer-events:none;color:var(--vino)}
.pf-chips{display:flex;flex-wrap:wrap;gap:8px}
.pf-chips label{position:relative;cursor:pointer}
.pf-chips input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.pf-chips span{display:inline-flex;align-items:center;min-height:42px;padding:0 16px;border:1.5px solid var(--line);border-radius:999px;font-weight:700;font-size:14.5px;background:var(--bg);transition:background .15s,border-color .15s}
.pf-chips label:hover span{border-color:var(--vino)}
.pf-chips input:checked+span{background:var(--vino);border-color:var(--vino);color:#fff}
.pf-chips input:focus-visible+span{outline:3px solid var(--rojo);outline-offset:2px}
.pf-md .pf-din:empty{display:none}.pf-md .pf-dyn{grid-template-columns:1fr;gap:10px}.pf-md .pf-dyn .full{grid-column:1/-1}.pf-md-h{margin:0}.pf-md>div>.pf-din>.pf-md-h{padding:2px 2px 0}.pf-ant{color:#8A5A00}
.pr-din:empty{display:none}.pr-din .pf-dyn{grid-template-columns:1fr;gap:10px;padding:12px;border-radius:10px}.pr-din .pf-dyn .full{grid-column:1/-1}.pr-din .pf-l{font-weight:600;color:var(--muted)}.pr-din .pf-f input[type=number],.pr-din .pf-sel select,.pr-din .pf-cb{min-height:40px}.pr-din .pf-cb input{min-height:38px}.pr-din .pf-cb.bad{border-color:var(--blk);box-shadow:0 0 0 1px var(--blk)}
.pf-din{grid-column:1/-1}.pf-din:empty{display:none}
.pf-dyn{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px;padding:14px;border-radius:14px;background:var(--vino-soft);border:1px solid color-mix(in srgb,var(--vino) 18%,var(--line))}
@media (prefers-reduced-motion:no-preference){.pf-dyn{animation:pfin .2s ease-out}}
@keyframes pfin{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.pf-h{margin:0;font-size:12.5px;color:var(--muted)}
.pf-cb{position:relative;display:flex;align-items:center;border:1px solid var(--line);border-radius:10px;background:var(--bg);min-height:46px}
.pf-cb:focus-within{border-color:var(--vino);box-shadow:0 0 0 3px color-mix(in srgb,var(--vino) 18%,transparent)}
.pf-cb.bad{border-color:var(--rojo);box-shadow:0 0 0 3px color-mix(in srgb,var(--rojo) 15%,transparent)}
.pf-cb>.pf-i{margin-left:12px;color:var(--muted)}
.pf-cb input{flex:1;min-width:0;border:0!important;box-shadow:none!important;background:transparent;min-height:44px;padding:0 8px;font-size:15px;outline:none}
.pf-cbt{border:0;background:none;width:40px;height:44px;display:grid;place-items:center;color:var(--vino);cursor:pointer}
.pf-cb.open .pf-cbt .pf-i{transform:rotate(180deg)}
.pf-lb{position:absolute;left:-1px;right:-1px;top:calc(100% + 6px);z-index:30;max-height:300px;overflow:auto;margin:0;padding:6px;list-style:none;background:var(--bg);border:1px solid var(--line);border-radius:12px;box-shadow:0 16px 40px rgba(31,26,28,.18)}
.pf-lb .pf-g{position:sticky;top:-6px;background:var(--bg);margin:0 -6px;padding:8px 12px 4px;font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--vino)}
.pf-lb [role=option]{padding:9px 10px;border-radius:8px;cursor:pointer;font-size:14.5px;line-height:1.3}
.pf-lb [role=option]:hover,.pf-lb [role=option].act{background:var(--vino-soft)}
.pf-lb [role=option][aria-selected=true]{font-weight:700;color:var(--vino)}
.pf-lb .pf-none{padding:12px;color:var(--muted);font-size:14px}
@media (max-width:640px){.pf-grid,.pf-dyn{grid-template-columns:1fr}.pf-chips label{flex:1 1 calc(50% - 8px)}.pf-chips span{width:100%;justify-content:center}.pf-lb{max-height:240px}}
.pf-tools .f{min-width:170px}
.pf-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:6px 0 16px}
.pf-kpis>div{border:1px solid var(--line);border-radius:14px;padding:14px;background:var(--bg)}
.pf-kpis b{display:block;font-size:28px;font-weight:800;color:var(--vino);font-variant-numeric:tabular-nums}
.pf-kpis span{font-size:13px;color:var(--muted);font-weight:600}
.pf-2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.pf-tab{margin-bottom:16px}
.pf-scroll{overflow:auto;max-height:420px}
.pf-tab table{width:100%;border-collapse:collapse;font-size:13.5px}
.pf-tab th,.pf-tab td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;white-space:nowrap}
.pf-tab td:first-child{white-space:normal;min-width:180px}
.pf-tab th{position:sticky;top:0;background:var(--surf);font-size:12px}
.pf-bar{display:inline-block;width:60px;height:6px;border-radius:999px;background:var(--surf-2);margin-left:6px;vertical-align:middle;overflow:hidden}
.pf-bar i{display:block;height:100%;background:var(--vino)}
@media (max-width:900px){.pf-kpis{grid-template-columns:1fr 1fr}.pf-2{grid-template-columns:1fr}}`;
const st=document.createElement('style');st.id='pfCss';st.textContent=css;document.head.appendChild(st);
/* ---------- «Mis datos»: el campo cambia según el tipo de usuario ---------- */
const CLAVES_PERFIL=['programa','nivelPrograma','facultad','dependencia','tipoVisitante','semestre'];
const AYUDA_TIPO={programa:'Estudiantes y egresados: elige tu programa académico.',facultad:'Profesores e investigadores: elige tu facultad o el Instituto de Idiomas.',dependencia:'Personal administrativo: elige tu dependencia.',tipoVisitante:'Invitados: indica el tipo de visitante.'};
function previoMD(p){return{...p,
  facultad:facDe(p)||facCanon(p.programa)||'',
  dependencia:CAT.dependencias.includes(p.dependencia)?p.dependencia:(CAT.dependencias.find(d=>norm(d)===norm(p.programa))||'')}}
function datoAnterior(c,p){const t=c==='programa'?p.programa:c==='dependencia'?(p.dependencia||p.programa):c==='facultad'?(p.facultad||p.programa):'';
  if(!t)return'';if(c==='programa'&&PROGS.some(x=>x.n===t))return'';if(c==='dependencia'&&CAT.dependencias.some(d=>norm(d)===norm(t)))return'';if(c==='facultad'&&facCanon(t))return'';return t}
function misDatos(){
  const el=document.getElementById('misdatos');if(!el)return;const f0=el.querySelector('#pf');if(f0&&f0.dataset.sucio==='1')return;
  const p=S.perfil||{};const T=[...tipos(),...sorted(act('tiposUsuario')).filter(t=>!CAMPO[norm(t.nombre)])];
  el.innerHTML=`<form class="panel pf-md" id="pf" novalidate><h2>Mis datos</h2><p class="note" style="margin-top:-6px">Se usan para completar tus reservas. Solo el equipo CRAI puede verlos.</p><div id="pfE"></div>
   <div style="display:flex;flex-direction:column;gap:10px"><label class="f">Nombre completo<input type="text" name="nombre" value="${esc(p.nombre||'')}"></label>
   <label class="f">Identificación (sin puntos)<input type="text" name="codigo" inputmode="numeric" autocomplete="off" data-ident value="${esc(p.codigo||'')}"></label>
   <label class="f">Correo electrónico<input type="email" name="correo" value="${esc(p.correo||'')}"></label>
   <label class="f">Tipo de usuario<select name="tipoUsuarioId" id="pfT"><option value="">Selecciona</option>${T.map(t=>`<option value="${t.id}"${p.tipoUsuarioId===t.id?' selected':''}>${esc(t.nombre)}</option>`).join('')}</select></label>
   <div class="pf-din" id="pfDin" aria-live="polite"></div>
   <button class="btn pri" type="submit">Guardar mis datos</button></div></form>`;
  const f=el.querySelector('#pf'),din=f.querySelector('#pfDin'),sel=f.querySelector('#pfT');
  f.dataset.sig=firmaMD();
  const pinta=prefill=>{const c=campoDe(sel.value);
    if(!sel.value){din.innerHTML='<p class="pf-h pf-md-h">Selecciona tu tipo de usuario para indicar tu programa académico, facultad o dependencia.</p>';return}
    if(!c){din.innerHTML='';return}
    const ant=prefill?datoAnterior(c,p):'';
    din.innerHTML=`<div class="pf-dyn"><p class="pf-h pf-md-h full">${esc(AYUDA_TIPO[c]||'')}</p>${campoHTML(c,prefill?previoMD(p):{})}${ant?`<p class="pf-h full pf-ant">Dato anterior: «${esc(ant)}». Elige la opción equivalente de la lista.</p>`:''}</div>`;
    if(c==='programa')combo(din,'pfProg',CAT.programas);if(c==='dependencia')combo(din,'pfDep',[['',CAT.dependencias]])};
  sel.onchange=()=>{pinta(false);const x=din.querySelector('input,select');if(x&&x.id!=='pfVis')x.focus()};
  pinta(true);
  f.addEventListener('input',()=>{f.dataset.sucio='1'});f.addEventListener('change',()=>{f.dataset.sucio='1'});
  f.onsubmit=async ev=>{ev.preventDefault();const v=n=>(f.elements[n]?.value||'').trim(),q=id=>(f.querySelector(id)?.value||'').trim();const errs=[];
    const tipoId=v('tipoUsuarioId'),c=campoDe(tipoId);
    const out={nombre:v('nombre'),codigo:v('codigo'),correo:v('correo'),tipoUsuarioId:tipoId,tipoUsuario:get('tiposUsuario',tipoId)?.nombre||''};const dyn={};
    f.querySelectorAll('.pf-cb').forEach(b=>b.classList.remove('bad'));
    if(out.correo&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.correo))errs.push('Revisa el correo electrónico.');
    if(c==='programa'){const i=f.querySelector('#pfProg');if(!i.dataset.val){errs.push('Elige tu programa académico de la lista.');i.closest('.pf-cb').classList.add('bad')}
      else{dyn.programa=i.dataset.val;dyn.nivelPrograma=nivelDe(i.dataset.val);dyn.facultad=facCanon((typeof xFac==='function'?xFac({programa:i.dataset.val}):'')||'');dyn.semestre=q('#pfSem')}}
    else if(c==='facultad'){if(!q('#pfFac'))errs.push('Selecciona tu facultad o el Instituto de Idiomas.');else dyn.facultad=q('#pfFac')}
    else if(c==='dependencia'){const i=f.querySelector('#pfDep');if(!i.dataset.val){errs.push('Elige tu dependencia de la lista.');i.closest('.pf-cb').classList.add('bad')}else dyn.dependencia=i.dataset.val}
    else if(c==='tipoVisitante'){if(!q('#pfVis'))errs.push('Selecciona el tipo de visitante.');else dyn.tipoVisitante=q('#pfVis')}
    f.querySelector('#pfE').innerHTML=errs.length?`<div class="err" role="alert"><ul>${errs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'';if(errs.length)return;
    /* el perfil queda solo con el dato del tipo elegido; los demás datos guardados se conservan */
    const base={...(S.perfil||{})};if(c)CLAVES_PERFIL.forEach(k=>delete base[k]);
    const b=f.querySelector('[type=submit]');b.disabled=true;
    try{await S.db.doc('perfiles/'+S.uid).set({...base,...out,...Object.fromEntries(Object.entries(dyn).filter(([,x])=>x)),actualizado:new Date().toISOString()});f.dataset.sucio='';toast('Datos guardados.')}
    catch(_){toast('No fue posible guardar tus datos con tu nivel de acceso actual.')}finally{b.disabled=false}};
}
if(typeof renderPerfilForm==='function'){renderPerfilForm=function(){return misDatos()}}
const firmaMD=()=>JSON.stringify(S.perfil||{})+'|'+act('tiposUsuario').length;
/* si los datos del perfil llegan o cambian después de abrir «Mis reservas», el formulario se actualiza (sin borrar lo que se esté escribiendo) */
if(typeof renderMis==='function'){const m0=renderMis;renderMis=function(){const x=m0.apply(this,arguments);try{const f=document.querySelector('#misdatos #pf');if(f&&f.dataset.sig!==firmaMD()&&f.dataset.sucio!=='1'&&!f.contains(document.activeElement))misDatos()}catch(_){}return x}}
/* ---------- formulario de reserva: el mismo campo según el tipo de usuario (sincronizado con «Mis datos» y las encuestas) ---------- */
const prIds=h=>h.replace(/\bpf(Prog|Sem|Fac|Dep|Vis)\b/g,'pr$1');
const RES_AYUDA={programa:'Elige tu programa académico.',facultad:'Elige tu facultad o el Instituto de Idiomas.',dependencia:'Elige tu dependencia.',tipoVisitante:'Indica el tipo de visitante.'};
function valorDin(root,c){const q=id=>root.querySelector(id);
  if(c==='programa')return q('#prProg')?.dataset.val||'';if(c==='dependencia')return q('#prDep')?.dataset.val||'';
  if(c==='facultad')return q('#prFac')?.value||'';if(c==='tipoVisitante')return q('#prVis')?.value||'';return''}
function datosDin(root,c,v){if(!c||!v)return{};const o={perfilCampo:c};
  if(c==='programa'){o.nivelPrograma=nivelDe(v);const f=facCanon((typeof xFac==='function'?xFac({programa:v}):'')||'');if(f)o.facultad=f;const sem=(root.querySelector('#prSem')?.value||'').trim();if(sem)o.semestre=sem}
  else if(c==='facultad')o.facultad=v;else if(c==='dependencia')o.dependencia=v;else if(c==='tipoVisitante')o.tipoVisitante=v;return o}
function campoReserva(){
  const dr=document.getElementById('drawer'),inp=dr&&dr.querySelector('#pProg'),sel=dr&&dr.querySelector('#pTipo');if(!inp||!sel)return;
  inp.dataset.enh='1';const lab=inp.closest('label');
  let din=dr.querySelector('#prDin');if(din)return;
  if(lab){lab.hidden=true;lab.insertAdjacentHTML('afterend','<div class="pr-din" id="prDin" aria-live="polite"></div>')}din=dr.querySelector('#prDin');
  const p=S.perfil||{};const pre={...previoMD(p)};
  const sync=()=>{const c=campoDe(sel.value),v=valorDin(din,c);inp.value=c?v:'';};
  const pinta=prefill=>{const c=campoDe(sel.value);
    if(!sel.value){din.innerHTML='<p class="pf-h">Selecciona tu tipo de usuario para indicar tu programa académico, facultad o dependencia.</p>';sync();return}
    if(!c){din.innerHTML='';inp.value=prefill?(p.programa||''):'';lab&&(lab.hidden=false);return}
    lab&&(lab.hidden=true);
    din.innerHTML=`<div class="pf-dyn pr-dyn">${prIds(campoHTML(c,prefill&&sel.value===p.tipoUsuarioId?pre:{}))}<p class="pf-h full">${esc(RES_AYUDA[c])} Se guarda también en «Mis datos».</p></div>`;
    if(c==='programa')combo(din,'prProg',CAT.programas);if(c==='dependencia')combo(din,'prDep',[['',CAT.dependencias]]);sync()};
  sel.addEventListener('change',()=>{pinta(true);const x=din.querySelector('input:not([type=number]),select');if(x&&x.id!=='prVis')x.focus()});
  din.addEventListener('pf-cambio',sync);din.addEventListener('input',()=>setTimeout(sync,0));din.addEventListener('change',sync);din.addEventListener('focusout',()=>setTimeout(sync,200));
  pinta(true);
}
if(typeof openDrawer==='function'){const o0=openDrawer;openDrawer=function(){const x=o0.apply(this,arguments);try{campoReserva()}catch(e){console.warn(e)}return x}}
/* mensaje de validación según el campo */
if(typeof validar==='function'){const v0=validar;validar=function(r,s,p){const e=v0.apply(this,arguments);try{const c=campoDe(p&&p.tipoUsuarioId);const m={programa:'Elige tu programa académico de la lista.',facultad:'Selecciona tu facultad o el Instituto de Idiomas.',dependencia:'Elige tu dependencia de la lista.',tipoVisitante:'Selecciona el tipo de visitante.'}[c];
  const k=e.indexOf('Indica tu programa académico o dependencia.');if(k>=0&&m){e[k]=m;const b=document.querySelector('#prDin .pf-cb');if(b)b.classList.add('bad')}}catch(_){}return e}}
/* la reserva guarda el dato estructurado y el perfil queda igual al de «Mis datos» */
let dinReserva=null;
if(typeof putItem==='function'){const u0=putItem;putItem=function(uid,code,item){if(dinReserva&&item&&item.datos&&!item.datos.perfilCampo)item.datos={...item.datos,...dinReserva};return u0.apply(this,arguments)}}
if(typeof crearReserva==='function'){const c0=crearReserva;crearReserva=async function(){
  const dr=document.getElementById('drawer'),sel=dr&&dr.querySelector('#pTipo'),din=dr&&dr.querySelector('#prDin');
  const c=sel?campoDe(sel.value):'',v=din?valorDin(din,c):'';const guardar=!!dr?.querySelector('#pSave')?.checked,prev={...(S.perfil||{})},antes=new Set(Object.keys(S.mis||{}));
  dinReserva=din?datosDin(din,c,v):null;
  try{return await c0.apply(this,arguments)}finally{
    const dyn=dinReserva;dinReserva=null;
    const nuevo=Object.keys(S.mis||{}).find(k=>!antes.has(k));
    if(nuevo&&guardar&&c&&v){const it=S.mis[nuevo],d=it.datos||{};const base={...prev};CLAVES_PERFIL.forEach(k=>delete base[k]);
      const perfil={...base,nombre:d.nombre,codigo:d.codigo,correo:d.correo,tipoUsuarioId:d.tipoUsuarioId,tipoUsuario:get('tiposUsuario',d.tipoUsuarioId)?.nombre||'',...(c==='programa'?{programa:v}:{}),...dyn,actualizado:new Date().toISOString()};
      delete perfil.perfilCampo;try{await S.db.doc('perfiles/'+S.uid).set(perfil)}catch(e){console.warn(e)}}
  }}}

window.CRAI_PERFIL_ENCUESTA={CAT,campoDe,usaPerfil};
})();
