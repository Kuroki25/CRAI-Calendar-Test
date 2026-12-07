/* CRAI Reserva · Prototipo: flujo unificado de búsqueda, disponibilidad y selección.
 * Se monta sobre la plataforma existente (base.js + modulos.js) sin modificar sus reglas:
 * usa el mismo estado S, la misma ocupación en franjas de 15 minutos (stBase / rangeFree),
 * la misma grilla (renderGrid), la misma ficha (ficha) y el mismo formulario y confirmación
 * de reserva (openDrawer / crearReserva / confirmacion). */
(function(){
'use strict';

/* ---------- utilidades ---------- */
const UI={
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 reloj:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 pers:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4.5a3.2 3.2 0 0 1 0 6.3M18 20a6 6 0 0 0-3-5.2"/>',
 tipo:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 filtro:'<path d="M4 6h16M7 12h10M10 18h4"/>',
 buscar:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
 chev:'<path d="m6 9 6 6 6-6"/>',
 izq:'<path d="m15 6-6 6 6 6"/>',
 der:'<path d="m9 6 6 6-6 6"/>',
 ok:'<path d="m5 12.5 4.2 4.2L19 7"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
 alerta:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
 lista:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
 grilla:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11M15 9v11"/>',
 llave:'<path d="M14.5 6.5a4 4 0 1 0 3 3l3.5-3.5-2-2-1.5 1.5-1-1"/><path d="M11.5 12.5 4 20"/>',
 comida:'<path d="M5 3v8a2 2 0 0 0 2 2v8M9 3v8M7 3v4M17 21V3c-2 0-3 3-3 7h3"/><path d="M3 3l18 18"/>',
 reg:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/>',
 grupo:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0"/>',
 piso:'<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/>',
 botella:'<path d="M10 2h4v3l1.5 2.5V20a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V7.5L10 5z"/><path d="M8.5 12h7"/>',
 todos:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 10.5-4"/><path d="m15 18 2 2 4-4"/>',
 mueble:'<path d="M6 11V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5"/><path d="M4 11h16v5H4zM6 16v4M18 16v4"/>',
 pc:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 limpio:'<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
 volumen:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5M19 7a7 7 0 0 1 0 10"/>',
 mochila:'<path d="M9 6V5a3 3 0 0 1 6 0v1"/><rect x="5" y="6" width="14" height="15" rx="4"/><path d="M9 13h6v3H9z"/>',
 reporte:'<path d="M4 5h16v11H9l-5 4z"/><path d="M12 8v3.5M12 13.5h.01"/>',
 escudo:'<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'
};
const ui=(n,c='')=>`<svg class="ui-i ${c}" viewBox="0 0 24 24" aria-hidden="true">${UI[n]||''}</svg>`;
const plural=(n,a,b)=>`${n} ${n===1?a:b}`;
const durTxt=m=>{const h=Math.floor(m/60),r=m%60;return(h&&r?`${h} h ${r} min`:h?`${h} h`:`${r} min`).replace(/ /g,'\u00a0')};
const capTxt=n=>n===1?'1 persona':`hasta ${n} personas`;
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);

const IL={ 'c-sala-lectura':'il-lectura.jpg','c-sala-cap':'il-capacitacion.jpg','c-sala-grupal':'il-grupo.jpg','c-cubiculo':'il-cubiculos.jpg','c-puesto-pc':'il-computadores.jpg','c-zona-gamer':'il-zona-videojuegos.jpg','c-zona-av':'il-videojuego.jpg','c-zona-cine':'il-videojuego.jpg','c-digicampus':'il-hemeroteca-p3.jpg'};
const FOTO={ 'c-sala-lectura':'foto-lectura-p1.jpg','c-sala-cap':'foto-capacitacion-p2.jpg','c-sala-grupal':'foto-grupo-p2.jpg','c-cubiculo':'foto-cubiculos-p2.jpg','c-puesto-pc':'foto-computadores-p2.jpg','c-zona-gamer':'foto-videojuego-p3.jpg','c-digicampus':'foto-digicampus-p3.jpg'};
const PISO_IL={1:'il-estudio-academico-p1.jpg',2:'il-referencia-p2.jpg',3:'il-hemeroteca-p3.jpg'};
const NOUN={ 'c-sala-lectura':['sala','salas'],'c-sala-cap':['sala','salas'],'c-puesto-pc':['computador','computadores'],'c-cubiculo':['cubículo','cubículos'],'c-sala-grupal':['sala','salas'],'c-digicampus':['sala','salas'],'c-zona-av':['zona','zonas'],'c-zona-gamer':['zona','zonas'],'c-zona-cine':['zona','zonas']};
const noun=(cid,n)=>{const p=NOUN[cid]||['espacio','espacios'];return n===1?p[0]:p[1]};
const RECS=[
 ['comida','Prohibido ingresar y consumir alimentos','No está permitido ingresar ni consumir alimentos dentro de las instalaciones del CRAI.','prohibido'],
 ['botella','Bebidas permitidas','Solo se permite el ingreso de líquidos en botellas debidamente cerradas.','importante'],
 ['grupo','Salas grupales y Digicampus','Estos espacios se entregan únicamente cuando el grupo completo se encuentre presente.','importante','grupo'],
 ['todos','Presencia de todos los integrantes','Todos los integrantes deben estar presentes al momento de activar o recibir la sala.','importante','grupo'],
 ['reloj','Puntualidad','Llega a la hora establecida en tu reserva para aprovechar el tiempo asignado.'],
 ['mueble','Cuidado de los espacios','Mantén el mobiliario, equipos y elementos tecnológicos en buen estado. Evita moverlos sin autorización.'],
 ['pc','Uso adecuado de los recursos','Utiliza los equipos, computadores y herramientas disponibles exclusivamente para actividades académicas y autorizadas.'],
 ['limpio','Orden y limpieza','Al finalizar tu reserva, deja el espacio limpio y organizado, tal como lo encontraste.'],
 ['volumen','Respeto por los demás usuarios','Mantén un volumen de voz adecuado y evita generar ruidos que puedan afectar las actividades de otras personas.'],
 ['reg','Cumplimiento del horario','Respeta los horarios de inicio y finalización de tu reserva. No excedas el tiempo asignado.'],
 ['mochila','Responsabilidad sobre los objetos personales','El CRAI no se hace responsable por objetos personales olvidados en los espacios.'],
 ['reporte','Reporte de novedades','Informa al personal del CRAI sobre cualquier daño, inconveniente o situación presentada durante el uso del espacio.']
];
const REC_VERSION='2026-12';
const esGrupoRec=r=>['c-sala-grupal','c-digicampus'].includes(r?.categoriaId);

/* ---------- estado del flujo ---------- */
const A0=()=>cfg().aperturaMin??420, Z0=()=>cfg().cierreMin??1260;
const esDiaServicio=f=>(cfg().dias||[1,2,3,4,5,6]).includes(dow(f));
const sigDiaServicio=f=>{let d=f;for(let i=0;i<14;i++){d=addDays(d,1);if(esDiaServicio(d))return d}return addDays(f,1)};
function defaults(){
  let f=hoy(),m=Math.ceil((nowMin()+1)/BASE)*BASE;
  if(!esDiaServicio(f)||m+60>Z0()){f=sigDiaServicio(f);m=A0()}else if(m<A0())m=A0();
  return{fecha:f,ini:m,fin:Math.min(m+60,Z0()),pers:1};
}
S.u=Object.assign({cat:'',grupo:'',pisos:[],carac:[],soloDisp:true,modo:'lista',abiertos:{},sel:null,rec:null,editar:false,masFiltros:false,buscado:false,aviso:'',gridMsg:null,ocupOk:null,menu:false},defaults());
S.f.intervalo=BASE;S.f.fecha=S.u.fecha;

const catsAct=()=>sorted(act('categorias').filter(c=>{const g=get('grupos',c.grupoId);return!g||(g.activo!==false&&!g.eliminado)}));
const recsDe=cid=>act('recursos').filter(r=>r.categoriaId===cid);
const pisoDe=r=>get('ubicaciones',r.ubicacionId)?.piso;
const pisoCat=cid=>{const ps=recsDe(cid).map(pisoDe).filter(x=>x!=null);return ps.length?Math.min(...ps):null};
const catInfo=cid=>{const rs=recsDe(cid);return{rs,cap:Math.max(1,...rs.map(r=>r.capacidad||1)),max:Math.max(...rs.map(r=>r.duracionMaxMin||120)),min:Math.min(...rs.map(r=>r.duracionMinMin||BASE)),aprob:rs.some(r=>r.requiereAprobacion),piso:pisoCat(cid),feats:[...new Set(rs.flatMap(r=>r.caracteristicas||[]))]}};
const pisos=()=>[...new Set(act('recursos').map(pisoDe).filter(x=>x!=null))].sort();
const caracUsadas=()=>{const used=new Set(act('recursos').flatMap(r=>r.caracteristicas||[]));return sorted(act('caracteristicas')).filter(k=>used.has(k.id))};
const hayAccesibilidad=()=>act('recursos').some(r=>(r.caracteristicas||[]).includes('k-acc'));
const etiquetaRec=r=>{const m=/(\d+)\s*$/.exec(r.nombre||'');return m?m[1]:r.codigo};

/* estado de un recurso durante todo el rango pedido */
function estadoRango(r,fecha,a,b){
  if(r.estado==='mantenimiento')return'mnt';
  if(r.estado&&r.estado!=='activo')return'nop';
  let res=false,pend=false,na=false;
  for(let m=a;m<b;m+=BASE){const s=stBase(r,fecha,m).st;
    if(s==='mnt')return'mnt';if(s==='blk')return'blk';
    if(s==='res')res=true;else if(s==='pend')pend=true;else if(s==='na'||s==='past')na=true}
  return res?'res':pend?'pend':na?'na':'ok';
}
const EST_TXT={ok:'Disponible',res:'Ocupado',pend:'Pendiente de aprobación',mnt:'En mantenimiento',blk:'Bloqueado',nop:'Fuera de servicio',na:'Fuera de horario'};
const claseEst=e=>e==='ok'?'ok':(e==='res'||e==='pend')?'occ':'nop';

/* ¿por qué un tipo no cumple la consulta? (sin mirar la ocupación) */
function motivoTipo(cid,q){
  const I=catInfo(cid),dur=q.fin-q.ini;
  if(!I.rs.length)return null;
  if(q.pers>I.cap)return{k:'cap',t:`admite ${capTxt(I.cap)}`};
  if(dur>I.max)return{k:'max',t:`se reserva por máximo ${durTxt(I.max)}`,max:I.max};
  if(dur<I.min)return{k:'min',t:`requiere mínimo ${durTxt(I.min)}`,min:I.min};
  const ant=Math.max(...I.rs.map(r=>r.anticipacionDias??7));
  if(q.fecha>addDays(hoy(),ant))return{k:'ant',t:`se reserva con máximo ${ant} días de anticipación`};
  return null;
}
/* conjunto de recursos que cumplen los criterios estáticos */
function conjunto(q,opt={}){
  const grupo=opt.grupo!==undefined?opt.grupo:q.grupo, cat=opt.cat!==undefined?opt.cat:q.cat;
  const tipos=catsAct().filter(c=>(!cat||c.id===cat)&&(!grupo||c.grupoId===grupo));
  const ok=[],excl=[];
  for(const c of tipos){
    let rs=recsDe(c.id).filter(r=>(!q.pisos.length||q.pisos.includes(String(pisoDe(r))))&&(!q.carac.length||q.carac.every(k=>(r.caracteristicas||[]).includes(k))));
    if(!rs.length)continue;
    const mo=motivoTipo(c.id,q);
    if(mo){excl.push({c,mo});continue}
    rs=rs.filter(r=>(r.capacidad||1)>=q.pers&&q.fecha<=addDays(hoy(),r.anticipacionDias??7)&&(q.fin-q.ini)<=(r.duracionMaxMin||120)&&(q.fin-q.ini)>=(r.duracionMinMin||BASE));
    if(rs.length)ok.push({c,rs:rs.sort((a,b)=>String(a.codigo).localeCompare(b.codigo,'es',{numeric:true}))});
  }
  return{tipos:ok,excl};
}
function evaluar(q,opt){
  const C0=conjunto(q,opt);let tot=0,disp=0,occ=0,nop=0;
  for(const t of C0.tipos){t.est={};t.libres=[];for(const r of t.rs){const e=estadoRango(r,q.fecha,q.ini,q.fin);t.est[r.id]=e;const k=claseEst(e);tot++;if(k==='ok'){disp++;t.libres.push(r)}else if(k==='occ')occ++;else nop++}}
  return{...C0,tot,disp,occ,nop};
}
const qAct=()=>({fecha:S.u.fecha,ini:S.u.ini,fin:S.u.fin,pers:S.u.pers,cat:S.u.cat,grupo:S.u.grupo,pisos:S.u.pisos,carac:S.u.carac});

/* validación de los criterios generales (bloquea la búsqueda) */
function validarQ(q){
  const e=[];
  if(!q.fecha||q.fecha<hoy())e.push({t:'La fecha ya pasó. Elige hoy o una fecha futura.',fix:['Buscar hoy',()=>({fecha:hoy()})]});
  else if(!esDiaServicio(q.fecha)){const n=sigDiaServicio(q.fecha);e.push({t:`El CRAI no presta servicio el ${fLarga(q.fecha).split(',')[0]}.`,fix:[`Buscar el ${fCorta(n)}`,()=>({fecha:n})]})}
  if(!(q.fin>q.ini))e.push({t:'La hora final debe ser posterior a la hora inicial.'});
  else if(q.fecha===hoy()&&q.ini<nowMin()){const n=Math.ceil((nowMin()+1)/BASE)*BASE,d=q.fin-q.ini;if(n+d<=Z0())e.push({t:`La hora inicial ya pasó (son las ${hm(nowMin())}).`,fix:[`Empezar a las ${hm(n)}`,()=>({ini:n,fin:n+d})]});else e.push({t:'Por hoy ya no hay tiempo suficiente antes del cierre.',fix:[`Buscar el ${fCorta(sigDiaServicio(q.fecha))}`,()=>({fecha:sigDiaServicio(q.fecha),ini:A0(),fin:A0()+d})]})}
  if(q.ini<A0()||q.fin>Z0())e.push({t:`El horario de servicio es de ${hm(A0())} a ${hm(Z0())}.`});
  if(!(q.pers>=1)||!Number.isInteger(q.pers))e.push({t:'Indica el número de personas con un número entero.'});
  return e;
}

/* ---------- ocupación: saber cuándo llegó la de la fecha consultada ---------- */
{const u0=updDrawerStatus;updDrawerStatus=function(){S.u.ocupOk=S.ocupFecha;return u0()}}
function setFecha(f){S.u.fecha=f;S.f.fecha=f;if(S.ocupFecha!==f){S.u.ocupOk=null;subOcup(f)}}

/* ---------- cabecera: logo y acceso rápido «Reservar espacio» ---------- */
paintLogo=function(){$('#logoSlot').innerHTML='<img src="img/logo.png" alt="Universidad Autónoma de Occidente · CRAI">'};
function montarAcceso(){
  if($('#qres'))return;const w=$('.top .wrap');if(!w)return;
  const box=document.createElement('div');box.className='qres';box.id='qres';
  box.innerHTML=`<button type="button" class="btn qres-b" id="qresB" aria-haspopup="true" aria-expanded="false" aria-controls="qresM">Reservar espacio ${ui('chev')}</button><div class="qres-m" id="qresM" hidden></div>`;
  w.appendChild(box);
  $('#qresB').onclick=e=>{e.stopPropagation();menu(!S.u.menu)};
  document.addEventListener('click',e=>{if(S.u.menu&&!e.target.closest('#qres'))menu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.u.menu){menu(false);$('#qresB').focus()}});
}
function menu(open){
  S.u.menu=open;const m=$('#qresM'),b=$('#qresB');if(!m)return;b.setAttribute('aria-expanded',String(open));m.hidden=!open;
  if(!open)return;
  const P=new Map();catsAct().forEach(c=>{const p=pisoCat(c.id);if(p==null)return;if(!P.has(p))P.set(p,[]);P.get(p).push(c)});
  m.innerHTML=[...P.keys()].sort().map(p=>`<div class="qres-g"><p class="qres-h">${ui('piso')}Piso ${p}</p>${P.get(p).map(c=>{const I=catInfo(c.id);return`<button type="button" class="qres-i" data-cat="${c.id}"><img src="img/${IL[c.id]||'il-banner.jpg'}" alt=""><span><b>${esc(c.nombre)}</b><small>${cap1(capTxt(I.cap))} · hasta ${durTxt(I.max)}${I.aprob?' · con aprobación':''}</small></span></button>`}).join('')}</div>`).join('')+`<button type="button" class="qres-all" data-cat="">Ver todos los espacios ${ui('der')}</button>`;
  $$('button',m).forEach(x=>x.onclick=()=>{menu(false);elegirTipo(x.dataset.cat)});
  $('button',m)?.focus();
}
/* entrada por tipo (menú o catálogo): carga el tipo en el mismo buscador */
function elegirTipo(cid){
  S.u.cat=cid;S.u.grupo=cid?(get('categorias',cid)?.grupoId||''):'';S.u.abiertos={};
  if(cid)S.u.abiertos[cid]=true;
  if(!S.u.buscado)S.u.editar=true;
  S.u.aviso=cid&&!S.u.buscado?'Confirma la fecha, el horario y el número de personas; los resultados se actualizan al aplicar.':'';
  validarSel();
  if(location.hash!=='#buscar')location.hash='#buscar';else{renderShell();window.scrollTo({top:0})}
}

/* ---------- formulario de búsqueda (página principal y edición en resultados) ---------- */
let D=null; // borrador del formulario
const horasOpts=(sel,desde,hasta)=>{let o='';for(let m=desde;m<=hasta;m+=BASE)o+=`<option value="${m}"${m===sel?' selected':''}>${hm(m)}</option>`;return o};
function tipoOpts(sel){
  const P=new Map();catsAct().forEach(c=>{const p=pisoCat(c.id);if(p==null)return;if(!P.has(p))P.set(p,[]);P.get(p).push(c)});
  return`<option value="">Todos los espacios</option>`+[...P.keys()].sort().map(p=>`<optgroup label="Piso ${p}">${P.get(p).map(c=>`<option value="${c.id}"${sel===c.id?' selected':''}>${esc(c.nombre)}</option>`).join('')}</optgroup>`).join('');
}
function formHTML(ctx){
  const d=D;const ks=caracUsadas();
  return`<form class="uform${ctx==='edit'?' is-edit':''}" id="uform" novalidate>
   <div class="uf-grid">
    <label class="uf uf-tipo"><span class="uf-l">${ui('tipo')}Tipo de espacio</span><select id="ufTipo">${tipoOpts(d.cat)}</select></label>
    <label class="uf"><span class="uf-l">${ui('cal')}Fecha</span><input type="date" id="ufFecha" value="${d.fecha}" min="${hoy()}"></label>
    <label class="uf"><span class="uf-l">${ui('reloj')}Hora inicial</span><select id="ufIni">${horasOpts(d.ini,A0(),Z0()-BASE)}</select></label>
    <label class="uf"><span class="uf-l">${ui('reloj')}Hora final</span><select id="ufFin">${horasOpts(d.fin,d.ini+BASE,Z0())}</select></label>
    <div class="uf"><label class="uf-l" for="ufPers">${ui('pers')}Personas</label><div class="stepper"><button type="button" class="st-b" id="ufMenos" aria-label="Una persona menos">−</button><input type="number" id="ufPers" min="1" max="40" step="1" inputmode="numeric" value="${d.pers}"><button type="button" class="st-b" id="ufMas" aria-label="Una persona más">+</button></div></div>
    <button class="btn u-go" type="submit">${ui('buscar')}${ctx==='edit'?'Aplicar cambios':'Buscar espacios disponibles'}</button>
   </div>
   <div class="uf-info" id="ufInfo" aria-live="polite"></div>
   <div class="uf-more">
    <button type="button" class="linkbtn" id="ufMasF" aria-expanded="${S.u.masFiltros}" aria-controls="ufFiltros">${ui('filtro')}Más filtros${(d.pisos.length+d.carac.length)?` <span class="cnt">${d.pisos.length+d.carac.length}</span>`:''} ${ui('chev','rot')}</button>
    ${ctx==='edit'?'<button type="button" class="linkbtn" id="ufCancel">Cancelar</button>':''}
   </div>
   <div class="uf-filtros" id="ufFiltros"${S.u.masFiltros?'':' hidden'}>
    <fieldset><legend>Piso</legend><div class="chips">${pisos().map(p=>`<label class="chipc"><input type="checkbox" class="ufP" value="${p}"${d.pisos.includes(String(p))?' checked':''}><span>Piso ${p}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>Equipamiento y características</legend><div class="chips">${ks.map(k=>`<label class="chipc"><input type="checkbox" class="ufK" value="${k.id}"${d.carac.includes(k.id)?' checked':''}><span>${ico(k.icono)}${esc(k.nombre)}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>Accesibilidad</legend>${hayAccesibilidad()?`<div class="chips"><label class="chipc"><input type="checkbox" class="ufK" value="k-acc"${d.carac.includes('k-acc')?' checked':''}><span>${ico('accesible')}Accesible para movilidad reducida</span></label></div>`:`<p class="uf-note">${ui('info')}El CRAI aún no ha registrado la información de accesibilidad de cada espacio. Este filtro aparecerá cuando esté disponible.</p>`}</fieldset>
    <div class="uf-fa"><button type="button" class="linkbtn" id="ufLimpiar">Quitar filtros</button></div>
   </div>
   <div id="ufErr" role="alert"></div>
  </form>`;
}
function infoTipoHTML(d){
  const dur=d.fin-d.ini;let h=`<span class="uf-dur">${ui('reloj')}Duración: <b>${durTxt(Math.max(0,dur))}</b></span>`;
  if(d.cat){const c=get('categorias',d.cat),I=catInfo(d.cat);
    h+=`<span>${esc(c?.nombre||'')} · Piso ${I.piso} · ${capTxt(I.cap)} · reserva de ${durTxt(I.min)} a ${durTxt(I.max)}${I.aprob?' · requiere aprobación del CRAI':''}</span>`;
    const mo=motivoTipo(d.cat,{...d,pisos:[],carac:[]});
    if(mo&&(mo.k==='max'||mo.k==='min'))h+=`<span class="uf-warn">${ui('alerta')}Este tipo ${mo.t}. Pediste ${durTxt(dur)}. <button type="button" class="linkbtn" id="ufAjDur">Ajustar hora final a ${hm(d.ini+(mo.k==='max'?mo.max:mo.min))}</button></span>`;
    else if(mo&&mo.k==='cap')h+=`<span class="uf-warn">${ui('alerta')}Este tipo ${mo.t}; indicaste ${plural(d.pers,'persona','personas')}.${I.cap===1?' <button type="button" class="linkbtn" id="ufAjPers">Buscar para 1 persona</button>':''}</span>`;
  }
  return h;
}
function bindForm(ctx){
  const f=$('#uform');if(!f)return;const d=D;
  const info=()=>{$('#ufInfo').innerHTML=infoTipoHTML(d);
    const aj=$('#ufAjDur');if(aj)aj.onclick=()=>{const mo=motivoTipo(d.cat,{...d,pisos:[],carac:[]});d.fin=d.ini+(mo.k==='max'?mo.max:mo.min);$('#ufFin').innerHTML=horasOpts(d.fin,d.ini+BASE,Z0());info()};
    const ap_=$('#ufAjPers');if(ap_)ap_.onclick=()=>{d.pers=1;$('#ufPers').value=1;info()}};
  $('#ufTipo').onchange=e=>{d.cat=e.target.value;info()};
  $('#ufFecha').onchange=e=>{d.fecha=e.target.value;info()};
  $('#ufIni').onchange=e=>{const dur=d.fin-d.ini;d.ini=+e.target.value;d.fin=Math.min(Z0(),d.ini+Math.max(BASE,dur));$('#ufFin').innerHTML=horasOpts(d.fin,d.ini+BASE,Z0());info()};
  $('#ufFin').onchange=e=>{d.fin=+e.target.value;info()};
  const setP=v=>{v=Math.max(1,Math.min(40,Math.round(+v||1)));d.pers=v;$('#ufPers').value=v;info()};
  $('#ufPers').oninput=e=>{const v=+e.target.value;if(v>=1){d.pers=Math.round(v);info()}};
  $('#ufPers').onchange=e=>setP(e.target.value);
  $('#ufMenos').onclick=()=>setP(d.pers-1);$('#ufMas').onclick=()=>setP(d.pers+1);
  $('#ufMasF').onclick=()=>{S.u.masFiltros=!S.u.masFiltros;$('#ufFiltros').hidden=!S.u.masFiltros;$('#ufMasF').setAttribute('aria-expanded',String(S.u.masFiltros))};
  $$('.ufP',f).forEach(x=>x.onchange=()=>{d.pisos=$$('.ufP:checked',f).map(y=>y.value)});
  $$('.ufK',f).forEach(x=>x.onchange=()=>{d.carac=$$('.ufK:checked',f).map(y=>y.value)});
  $('#ufLimpiar').onclick=()=>{d.pisos=[];d.carac=[];$$('.ufP,.ufK',f).forEach(x=>x.checked=false)};
  const cc=$('#ufCancel');if(cc)cc.onclick=()=>{S.u.editar=false;S.u.aviso='';pintarResumen()};
  f.onsubmit=e=>{e.preventDefault();
    const errs=validarQ(d);
    if(errs.length){$('#ufErr').innerHTML=`<div class="u-alert bad">${ui('alerta')}<div><b>Revisa la búsqueda</b>${errs.map((x,i)=>`<p>${esc(x.t)}${x.fix?` <button type="button" class="linkbtn" data-fx="${i}">${esc(x.fix[0])}</button>`:''}</p>`).join('')}</div></div>`;
      $$('[data-fx]',f).forEach(b=>b.onclick=()=>{Object.assign(d,errs[+b.dataset.fx].fix[1]());const keep=ctx;$('#'+(keep==='edit'?'uEditor':'uSearch')).innerHTML=formHTML(keep);bindForm(keep);$('#ufErr').innerHTML=''});return}
    aplicar(d);
  };
  info();
}
function aplicar(d){
  const prevF=S.u.fecha,prevC=S.u.cat;
  Object.assign(S.u,{ini:d.ini,fin:d.fin,pers:d.pers,cat:d.cat,pisos:[...d.pisos],carac:[...d.carac]});
  if(d.cat)S.u.grupo=get('categorias',d.cat)?.grupoId||'';else if(prevC)S.u.grupo='';
  if(d.fecha!==prevF)setFecha(d.fecha);
  S.u.buscado=true;S.u.editar=false;S.u.aviso='';S.u.gridMsg=null;
  validarSel(true);
  if(location.hash!=='#buscar')location.hash='#buscar';else{pintarResumen();uRefresh(true);$('#uRes')?.focus({preventScroll:true})}
}

/* ---------- selección ---------- */
function validarSel(avisar){
  const s=S.u.sel;if(!s)return;const r=get('recursos',s.recursoId);
  if(s.fecha!==S.u.fecha||s.ini!==S.u.ini||s.fin!==S.u.fin){s.fecha=S.u.fecha;s.ini=S.u.ini;s.fin=S.u.fin}
  const C0=conjunto(qAct());const enSet=C0.tipos.some(t=>t.rs.some(x=>x.id===s.recursoId));
  const libre=r&&(S.u.ocupOk!==S.u.fecha||rangeFree(r,s.fecha,s.ini,s.fin));
  if(!r||!enSet||!libre){S.u.sel=null;if(avisar&&r)toast(`${r.nombre} ya no cumple la búsqueda; elige otro espacio.`)}
}
function seleccionar(rid){
  const r=get('recursos',rid);if(!r)return;
  if(S.u.sel&&S.u.sel.recursoId===rid){S.u.sel=null}
  else S.u.sel={recursoId:rid,fecha:S.u.fecha,ini:S.u.ini,fin:S.u.fin};
  uRefresh(true);
  if(S.u.sel)$('#uSelBar .u-cont')?.focus({preventScroll:true});
}

/* ---------- página principal ---------- */
let homeSig='';
const firmaHome=()=>JSON.stringify([catsAct().map(c=>[c.id,c.nombre,c.grupoId]),act('recursos').map(r=>[r.categoriaId,r.ubicacionId,r.capacidad,r.duracionMaxMin,(r.caracteristicas||[]).join()]).join('|'),!!S.cfg]);
function homeRefresh(){const app=$('#app');if(!$('#uSearch',app))return;const f=firmaHome();if(f===homeSig)return;shellInicio(app,true)}
function shellInicio(app,keep){
  homeSig=firmaHome();
  if(!keep||!D)D={...qAct(),pisos:[...S.u.pisos],carac:[...S.u.carac]};
  const P=new Map();catsAct().forEach(c=>{const p=pisoCat(c.id);if(p==null)return;if(!P.has(p))P.set(p,[]);P.get(p).push(c)});
  app.innerHTML=`<section class="u-hero"><div class="wrap">
    <div class="u-hero-g">
      <div class="u-hero-t"><p class="u-eyebrow">CRAI-Biblioteca UAO</p><h1>Reserva tu espacio en el CRAI</h1><p class="u-lead">Encuentra tu espacio. Haz que las ideas sucedan.</p></div>
      <div class="u-hero-img"><img src="img/il-banner.jpg" alt="Ilustración de estudiantes trabajando en el CRAI"></div>
    </div>
    <div class="u-card" id="uSearch" role="search" aria-label="Buscar espacios disponibles">${formHTML('home')}</div>
  </div></section>
  <section class="wrap u-pisos" aria-labelledby="uPT"><div class="u-sh"><h2 id="uPT">Espacios por piso</h2><p>Elige un tipo de espacio para ver su disponibilidad con tu fecha y horario.</p></div>
   <div class="u-pgrid">${[...P.keys()].sort().map(p=>`<article class="u-piso"><div class="u-piso-img"><img src="img/${PISO_IL[p]||'il-banner.jpg'}" alt=""><span class="u-pb">Piso ${p}</span></div>
     <ul>${P.get(p).map(c=>{const I=catInfo(c.id);return`<li><button type="button" class="u-pi" data-cat="${c.id}"><span><b>${esc(c.nombre)}</b><small>${plural(I.rs.length,noun(c.id,1),noun(c.id,2))} · ${capTxt(I.cap)} · hasta ${durTxt(I.max)}</small></span>${I.aprob?'<span class="tag-ap">Con aprobación</span>':''}${ui('der')}</button></li>`}).join('')}</ul></article>`).join('')}</div>
  </section>
  <footer class="u-foot"><div class="wrap"><p><b>CRAI-Biblioteca UAO.</b> Un espacio para aprender, crear y conectar.</p><p>${esc((cfg().dias||[]).map(x=>DIAS[x]).join(', '))} · ${hm(A0())} a ${hm(Z0())}</p></div></footer>`;
  bindForm('home');
  $$('.u-pi',app).forEach(b=>b.onclick=()=>elegirTipo(b.dataset.cat));
}

/* ---------- resultados ---------- */
function chipsResumen(){
  const u=S.u,c=u.cat&&get('categorias',u.cat),g=!u.cat&&u.grupo&&get('grupos',u.grupo);
  const f=[...u.pisos.map(p=>[`p:${p}`,`Piso ${p}`]),...u.carac.map(k=>[`k:${k}`,get('caracteristicas',k)?.nombre||k])];
  return`<ul class="u-sum" aria-label="Tu búsqueda">
    <li>${ui('cal')}<span><small>Fecha</small><b>${esc(cap1(fCorta(u.fecha)))}</b></span></li>
    <li>${ui('reloj')}<span><small>Horario</small><b>${hm(u.ini)} – ${hm(u.fin)}</b> <em>${durTxt(u.fin-u.ini)}</em></span></li>
    <li>${ui('pers')}<span><small>Personas</small><b>${u.pers}</b></span></li>
    <li>${ui('tipo')}<span><small>Tipo de espacio</small><b>${esc(c?c.nombre:g?g.nombre:'Todos los espacios')}</b></span></li>
  </ul>${f.length?`<div class="u-fchips"><span>Filtros:</span>${f.map(([k,t])=>`<button type="button" class="fchip" data-rm="${esc(k)}" aria-label="Quitar filtro ${esc(t)}">${esc(t)} ${ui('x')}</button>`).join('')}</div>`:''}`;
}
function pintarResumen(){
  const el=$('#uSumBox');if(!el)return;
  el.innerHTML=`<div class="u-sumrow">${chipsResumen()}<button type="button" class="btn u-mod" id="uMod" aria-expanded="${S.u.editar}" aria-controls="uEditor">${ui('filtro')}${S.u.editar?'Cerrar edición':'Modificar búsqueda'}</button></div>
   ${S.u.aviso?`<p class="u-hint">${ui('info')}${esc(S.u.aviso)}</p>`:''}
   <div class="u-editor" id="uEditor"${S.u.editar?'':' hidden'}></div>`;
  if(S.u.editar){D={...qAct(),pisos:[...S.u.pisos],carac:[...S.u.carac]};$('#uEditor').innerHTML=formHTML('edit');bindForm('edit')}
  $('#uMod').onclick=()=>{S.u.editar=!S.u.editar;if(!S.u.editar)S.u.aviso='';pintarResumen();if(S.u.editar)$('#ufTipo')?.focus()};
  $$('[data-rm]',el).forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.rm.split(/:(.*)/s);if(k==='p')S.u.pisos=S.u.pisos.filter(x=>x!==v);else S.u.carac=S.u.carac.filter(x=>x!==v);validarSel(true);pintarResumen();uRefresh(true)});
}
function shellBuscar(app){
  app.innerHTML=`<section class="u-rhead"><div class="wrap">
    <nav class="u-crumb" aria-label="Ruta"><a href="#inicio">${ui('izq')}Inicio</a><span aria-hidden="true">/</span><span>Buscar espacios</span></nav>
    <div class="u-steps" aria-label="Pasos de la reserva"><span class="on">1 · Busca</span><span class="on">2 · Elige</span><span>3 · Recomendaciones</span><span>4 · Confirma</span></div>
    <h1 class="u-rt">Espacios para tu búsqueda</h1>
    <div id="uSumBox"></div>
  </div></section>
  <div class="wrap u-body">
    <div id="uAlert"></div>
    <section id="uKpi" class="u-kpis" aria-label="Indicadores de disponibilidad"></section>
    <div class="u-tools">
      <nav class="u-tabs" id="uTabs" aria-label="Categorías"></nav>
      <div class="u-tools-r">
        <div class="u-seg" role="group" aria-label="Forma de ver los resultados"><button type="button" data-m="lista" aria-pressed="${S.u.modo==='lista'}">${ui('lista')}Espacios disponibles</button><button type="button" data-m="horario" aria-pressed="${S.u.modo==='horario'}">${ui('grilla')}Horario del día</button></div>
        <label class="u-sw"><input type="checkbox" id="uSolo" role="switch"${S.u.soloDisp?' checked':''}><span class="tr" aria-hidden="true"></span>Mostrar solo espacios disponibles</label>
      </div>
    </div>
    <p class="sr" id="uLive" aria-live="polite"></p>
    <section id="uRes" tabindex="-1" aria-label="Resultados"></section>
  </div>
  <div class="u-selbar" id="uSelBar" hidden></div>`;
  pintarResumen();
  $$('.u-seg button',app).forEach(b=>b.onclick=()=>{S.u.modo=b.dataset.m;S.u.gridMsg=null;$$('.u-seg button',app).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));uRefresh(true)});
  $('#uSolo').onchange=e=>{S.u.soloDisp=e.target.checked;uRefresh(true)};
}

let lastSig='';
function uRefresh(force){
  if(S.route!=='inicio'||location.hash!=='#buscar'){selBar();return}
  const res=$('#uRes');if(!res)return;
  if(force)lastSig='';
  const cargando=!S.loaded.recursos||!S.loaded.cfg||S.u.ocupOk!==S.u.fecha;
  if(cargando){res.innerHTML='<div class="u-load"><span></span><span></span><span></span><p>Consultando la disponibilidad…</p></div>';$('#uKpi').innerHTML='';$('#uTabs').innerHTML='';selBar();return}
  validarSel(false);
  const q=qAct(),errs=validarQ(q);
  const ev=evaluar(q),evT=evaluar(q,{grupo:'',cat:''});
  /* alertas */
  let al='';
  if(errs.length)al=`<div class="u-alert bad">${ui('alerta')}<div><b>Esta búsqueda no se puede realizar</b>${errs.map((x,i)=>`<p>${esc(x.t)}${x.fix?` <button type="button" class="linkbtn" data-afx="${i}">${esc(x.fix[0])}</button>`:''}</p>`).join('')}</div></div>`;
  else if(q.cat&&ev.excl.length){const x=ev.excl[0],I=catInfo(x.c.id);
    al=`<div class="u-alert warn">${ui('alerta')}<div><b>${esc(x.c.nombre)} ${esc(x.mo.t)}</b><p>${x.mo.k==='cap'?`Indicaste ${plural(q.pers,'persona','personas')}.`:x.mo.k==='ant'?'Elige una fecha más cercana.':`Pediste ${durTxt(q.fin-q.ini)} (${hm(q.ini)} – ${hm(q.fin)}).`} No cambiamos tu búsqueda sin tu confirmación.</p><p class="u-acts">${x.mo.k==='max'?`<button type="button" class="btn sm pri" data-aj="max">Ajustar a ${hm(q.ini)} – ${hm(q.ini+x.mo.max)}</button>`:''}${x.mo.k==='min'?`<button type="button" class="btn sm pri" data-aj="min">Ajustar a ${hm(q.ini)} – ${hm(q.ini+x.mo.min)}</button>`:''}${x.mo.k==='cap'&&I.cap===1?'<button type="button" class="btn sm pri" data-aj="pers1">Buscar para 1 persona</button>':''}<button type="button" class="btn sm" data-aj="todos">Ver otros tipos de espacio</button></p></div></div>`}
  $('#uAlert').innerHTML=al;
  $$('[data-afx]').forEach(b=>b.onclick=()=>{const p=errs[+b.dataset.afx].fix[1]();if(p.fecha&&p.fecha!==S.u.fecha)setFecha(p.fecha);Object.assign(S.u,p,{fecha:S.u.fecha});pintarResumen();uRefresh(true)});
  $$('[data-aj]').forEach(b=>b.onclick=()=>{const k=b.dataset.aj,x=ev.excl[0];if(k==='max')S.u.fin=S.u.ini+x.mo.max;else if(k==='min')S.u.fin=S.u.ini+x.mo.min;else if(k==='pers1')S.u.pers=1;else{S.u.cat='';S.u.grupo=''}pintarResumen();uRefresh(true)});
  /* indicadores */
  const cj=q.cat?get('categorias',q.cat)?.nombre:q.grupo?get('grupos',q.grupo)?.nombre:'todos los tipos';
  $('#uKpi').innerHTML=errs.length||!ev.tot?'':`<div class="kpi k-ok">${ui('ok')}<div><b>${ev.disp}</b><span>Disponibles</span></div></div>
    <div class="kpi k-occ">${ui('reloj')}<div><b>${ev.occ}</b><span>Ocupados o pendientes</span></div></div>
    <div class="kpi k-nop">${ui('llave')}<div><b>${ev.nop}</b><span>No operativos</span></div></div>
    <p class="kpi-ctx">${ui('info')}<span>${esc(cap1(fLarga(q.fecha)))}, de ${hm(q.ini)} a ${hm(q.fin)} · ${plural(ev.tot,'recurso','recursos')} de ${esc(cj)} para ${plural(q.pers,'persona','personas')}${q.pisos.length||q.carac.length?' con los filtros aplicados':''}. Disponible significa libre durante todo el horario.</span></p>`;
  /* pestañas */
  const gs=sorted(act('grupos'));const cntG=gid=>evT.tipos.filter(t=>!gid||t.c.grupoId===gid).reduce((n,t)=>n+t.libres.length,0);
  const tabs=`<button type="button" data-g="" aria-pressed="${!q.grupo}">Todos <span class="n">${cntG('')}</span></button>`+gs.map(g=>`<button type="button" data-g="${g.id}" aria-pressed="${q.grupo===g.id}">${esc(g.nombre)} <span class="n">${cntG(g.id)}</span></button>`).join('');
  const tb=$('#uTabs');if(tb.dataset.sig!==tabs){tb.innerHTML=tabs;tb.dataset.sig=tabs;$$('button',tb).forEach(b=>b.onclick=()=>{const g=b.dataset.g;if(S.u.grupo===g&&S.u.cat){S.u.cat=''}else{S.u.grupo=g;if(S.u.cat&&get('categorias',S.u.cat)?.grupoId!==g)S.u.cat=''}validarSel(true);pintarResumen();uRefresh(true)})}
  /* contenido */
  const fk=document.activeElement?.dataset?.fk;
  let html;
  if(errs.length)html='';
  else if(S.u.modo==='horario')html=null;
  else html=listaHTML(ev,q);
  if(html!==null){
    const sig=html+'|'+JSON.stringify(S.u.sel);
    if(sig!==lastSig){lastSig=sig;res.innerHTML=html;bindLista(ev,q)}
  }else{lastSig='';horario(ev,q,res)}
  if(fk){const el=$(`[data-fk="${CSS.escape(fk)}"]`);if(el&&document.activeElement!==el)el.focus({preventScroll:true})}
  $('#uLive').textContent=errs.length?'':`${plural(ev.disp,'espacio disponible','espacios disponibles')} de ${hm(q.ini)} a ${hm(q.fin)}.`;
  selBar();
}

/* vista «Espacios disponibles» */
function listaHTML(ev,q){
  const solo=S.u.soloDisp;
  let tipos=ev.tipos.slice();
  tipos.sort((a,b)=>(b.libres.length>0)-(a.libres.length>0)||(catInfo(a.c.id).piso-catInfo(b.c.id).piso)||(a.c.orden??99)-(b.c.orden??99));
  const vis=solo?tipos.filter(t=>t.libres.length):tipos;
  let h='';
  if(!vis.length)h+=alternativasHTML(ev,q);
  else h+=`<div class="u-list">${vis.map(t=>tipoHTML(t,q,solo)).join('')}</div>`;
  if(solo&&vis.length&&tipos.length>vis.length){const n=tipos.length-vis.length;h+=`<p class="u-more">${ui('info')}${plural(n,'tipo de espacio no tiene','tipos de espacio no tienen')} recursos libres durante todo ese horario. <button type="button" class="linkbtn" id="uVerTodos" data-fk="vertodos">Mostrar también los ocupados</button></p>`}
  const ex=ev.excl.filter(x=>!q.cat);
  if(ex.length)h+=`<div class="u-excl"><p>${ui('info')}<b>No aparecen en los resultados:</b></p><ul>${ex.map(x=>`<li><b>${esc(x.c.nombre)}</b> ${esc(x.mo.t)}.${x.mo.k==='max'?` <button type="button" class="linkbtn" data-exmax="${x.c.id}" data-fk="ex-${x.c.id}">Buscar ${esc(x.c.nombre)} de ${hm(q.ini)} a ${hm(q.ini+x.mo.max)}</button>`:''}</li>`).join('')}</ul></div>`;
  return h;
}
function tipoHTML(t,q,solo){
  const c=t.c,I=catInfo(c.id),tot=t.rs.length,lib=t.libres.length,abierto=!!S.u.abiertos[c.id];
  const sel=S.u.sel&&t.rs.some(r=>r.id===S.u.sel.recursoId)?S.u.sel.recursoId:null;
  const feats=I.feats.map(k=>get('caracteristicas',k)).filter(Boolean).slice(0,5);
  const pct=tot?Math.round(100*lib/tot):0;
  let act_='';
  if(lib===0){act_=`<button type="button" class="btn sm" data-hor="${c.id}" data-fk="hor-${c.id}">Ver horario del día</button>`}
  else if(tot===1||lib===1&&!(!solo&&tot>1)){const r=t.libres[0];act_=`<button type="button" class="btn ${sel===r.id?'u-chosen':'u-pick'}" data-sel="${r.id}" aria-pressed="${sel===r.id}" data-fk="sel-${r.id}">${sel===r.id?ui('ok')+'Seleccionado':tot===1?'Seleccionar':'Seleccionar '+esc(r.nombre)}</button>`}
  else act_=`<button type="button" class="btn u-exp" data-exp="${c.id}" aria-expanded="${abierto}" aria-controls="ux-${c.id}" data-fk="exp-${c.id}">${abierto?'Ocultar':`Ver ${solo?lib:tot} ${noun(c.id,solo?lib:tot)}`} ${ui('chev','rot')}</button>`;
  const meta=[`${ui('pers')}${cap1(c.id==='c-puesto-pc'?'una persona por equipo':capTxt(I.cap))}`,`${ui('reloj')}Hasta ${durTxt(I.max)}`];
  let tiles='';
  if(abierto&&tot>1&&lib>0){
    const lista=solo?t.libres:t.rs;
    tiles=`<div class="u-tiles" id="ux-${c.id}" role="group" aria-label="${esc(c.nombre)}">${lista.map(r=>{const e=t.est[r.id],k=claseEst(e),on=sel===r.id;
      return`<button type="button" class="u-tile t-${k}${on?' on':''}" ${k==='ok'?`data-sel="${r.id}"`:'disabled'} aria-pressed="${on}" data-fk="sel-${r.id}" title="${esc(r.nombre)} · ${EST_TXT[e]}"><b>${esc(etiquetaRec(r))}</b><small>${k==='ok'?(on?'Elegido':'Libre'):esc(EST_TXT[e])}</small>${on?ui('ok','tk'):''}</button>`}).join('')}</div>
      ${!solo?'':`<p class="u-tnote">Se muestran solo los ${noun(c.id,2)} libres de ${hm(q.ini)} a ${hm(q.fin)}.</p>`}`;
  }
  return`<article class="u-type${lib?'':' is-empty'}${sel?' has-sel':''}">
    <div class="u-trow">
      <img class="u-thumb" src="img/${IL[c.id]||'il-banner.jpg'}" alt="" loading="lazy">
      <div class="u-tmain">
        <h3>${esc(c.nombre)}</h3>
        <p class="u-tags"><span class="tag-p">Piso ${I.piso}</span>${I.aprob?'<span class="tag-ap">Requiere aprobación</span>':''}</p>
        <p class="u-meta">${meta.map(m=>`<span>${m}</span>`).join('')}<span class="u-feats">${feats.map(k=>`<span title="${esc(k.nombre)}">${ico(k.icono,k.nombre)}</span>`).join('')}</span></p>
      </div>
      <div class="u-av"><p><b>${lib}</b> de ${tot} ${lib===1?'disponible':'disponibles'}</p><span class="bar" aria-hidden="true"><i style="width:${pct}%"></i></span>${lib===0?`<small>${tot===1?esc(EST_TXT[t.est[t.rs[0].id]]):'Sin recursos libres en todo el horario'}</small>`:''}</div>
      <div class="u-tact">${act_}${tot===1?`<button type="button" class="linkbtn" data-ficha="${t.rs[0].id}" data-fk="fi-${t.rs[0].id}">Ver ficha</button>`:''}</div>
    </div>${tiles}
  </article>`;
}
function bindLista(ev,q){
  const res=$('#uRes');
  $$('[data-exp]',res).forEach(b=>b.onclick=()=>{const k=b.dataset.exp;S.u.abiertos[k]=!S.u.abiertos[k];uRefresh(true)});
  $$('[data-sel]',res).forEach(b=>b.onclick=()=>seleccionar(b.dataset.sel));
  $$('[data-ficha]',res).forEach(b=>b.onclick=()=>ficha(b.dataset.ficha));
  $$('[data-hor]',res).forEach(b=>b.onclick=()=>{S.u.cat=b.dataset.hor;S.u.grupo=get('categorias',b.dataset.hor)?.grupoId||'';S.u.modo='horario';pintarResumen();$$('.u-seg button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.m==='horario')));uRefresh(true)});
  const vt=$('#uVerTodos');if(vt)vt.onclick=()=>{S.u.soloDisp=false;$('#uSolo').checked=false;uRefresh(true)};
  $$('[data-exmax]',res).forEach(b=>b.onclick=()=>{const cid=b.dataset.exmax,I=catInfo(cid);S.u.cat=cid;S.u.grupo=get('categorias',cid)?.grupoId||'';S.u.fin=S.u.ini+I.max;pintarResumen();uRefresh(true)});
  bindAlt(ev,q);
}

/* alternativas reales cuando no hay resultados */
function alternativas(ev,q){
  const dur=q.fin-q.ini,out={horas:[],tipos:[],manana:null,filtros:q.pisos.length+q.carac.length>0};
  const recs=ev.tipos.flatMap(t=>t.rs);
  if(recs.length){
    const desde=Math.max(A0(),q.fecha===hoy()?Math.ceil((nowMin()+1)/BASE)*BASE:A0());
    const W=[];for(let m=desde;m+dur<=Z0();m+=BASE){if(m===q.ini)continue;const n=recs.filter(r=>rangeFree(r,q.fecha,m,m+dur)).length;if(n)W.push({m,n})}
    out.horas=W.sort((a,b)=>Math.abs(a.m-q.ini)-Math.abs(b.m-q.ini)).slice(0,6).sort((a,b)=>a.m-b.m);
  }
  if(q.cat||q.grupo){const evA=evaluar(q,{cat:'',grupo:''});out.tipos=evA.tipos.filter(t=>t.libres.length&&t.c.id!==q.cat&&(!q.grupo||q.cat||t.c.grupoId!==q.grupo)).slice(0,4)}
  out.manana=sigDiaServicio(q.fecha);
  return out;
}
function alternativasHTML(ev,q){
  const A=alternativas(ev,q),dur=q.fin-q.ini;
  const que=q.cat?get('categorias',q.cat)?.nombre:q.grupo?get('grupos',q.grupo)?.nombre:'espacios';
  if(!ev.tipos.length&&q.cat)return`<div class="u-empty"><h2>Revisa el aviso de arriba</h2><p>${esc(get('categorias',q.cat)?.nombre||'')} no cumple tu búsqueda tal como está.</p>${A.tipos.length?`<h3>${ui('tipo')}Espacios que sí cumplen a esa hora</h3><div class="u-altc">${A.tipos.map(t=>`<button type="button" class="altchip" data-alt="t" data-c="${t.c.id}"><b>${esc(t.c.nombre)}</b><small>Piso ${catInfo(t.c.id).piso} · ${plural(t.libres.length,'disponible','disponibles')}</small></button>`).join('')}</div>`:''}<p class="u-acts"><button type="button" class="btn" data-alt="editar">Modificar la búsqueda</button></p></div>`;
  if(!ev.tipos.length)return`<div class="u-empty"><h2>Ningún espacio cumple estos criterios</h2><p>${ev.excl.length?'Revisa la lista de abajo: algunos tipos no admiten esta duración o este número de personas.':'Prueba quitando filtros o cambiando el número de personas.'}</p>${A.filtros?'<p class="u-acts"><button type="button" class="btn" data-alt="filtros">Quitar filtros</button></p>':''}</div>`;
  return`<div class="u-empty"><h2>${q.cat||q.grupo?`Sin disponibilidad en ${esc(que)}`:'Sin espacios disponibles'} de ${hm(q.ini)} a ${hm(q.fin)}</h2>
   <p>Te mostramos opciones reales para ${esc(fCorta(q.fecha))}, con la misma duración (${durTxt(dur)}) y las reglas de cada espacio.</p>
   ${A.horas.length?`<h3>${ui('reloj')}Otros horarios ese día</h3><div class="u-altc">${A.horas.map(w=>`<button type="button" class="altchip" data-alt="h" data-m="${w.m}" data-fk="alt-${w.m}"><b>${hm(w.m)} – ${hm(w.m+dur)}</b><small>${plural(w.n,'disponible','disponibles')}</small></button>`).join('')}</div>`:`<p class="u-none">No quedan horarios de ${durTxt(dur)} libres ese día${q.cat||q.grupo?` en ${esc(que)}`:''}.</p>`}
   ${A.tipos.length?`<h3>${ui('tipo')}Otros espacios compatibles a esa hora</h3><div class="u-altc">${A.tipos.map(t=>`<button type="button" class="altchip" data-alt="t" data-c="${t.c.id}"><b>${esc(t.c.nombre)}</b><small>Piso ${catInfo(t.c.id).piso} · ${plural(t.libres.length,'disponible','disponibles')}</small></button>`).join('')}</div>`:''}
   <h3>${ui('filtro')}Otras opciones</h3><p class="u-acts"><button type="button" class="btn" data-alt="horario">${ui('grilla')}Ver el horario completo del día</button><button type="button" class="btn" data-alt="dia">${ui('cal')}Consultar el ${esc(fCorta(A.manana))}</button>${A.filtros?'<button type="button" class="btn" data-alt="filtros">Quitar filtros</button>':''}<button type="button" class="btn" data-alt="editar">Modificar la búsqueda</button></p></div>`;
}
function bindAlt(ev,q){
  $$('[data-alt]').forEach(b=>b.onclick=()=>{const k=b.dataset.alt,dur=S.u.fin-S.u.ini;
    if(k==='h'){S.u.ini=+b.dataset.m;S.u.fin=S.u.ini+dur}
    else if(k==='t'){S.u.cat=b.dataset.c;S.u.grupo=get('categorias',b.dataset.c)?.grupoId||''}
    else if(k==='horario'){S.u.modo='horario';$$('.u-seg button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.m==='horario')))}
    else if(k==='dia'){setFecha(sigDiaServicio(S.u.fecha));if(S.u.ini<A0()){S.u.ini=A0();S.u.fin=A0()+dur}}
    else if(k==='filtros'){S.u.pisos=[];S.u.carac=[]}
    else if(k==='editar'){S.u.editar=true;pintarResumen();$('#ufTipo')?.focus();return}
    pintarResumen();uRefresh(true)});
}

/* vista «Horario del día»: la grilla existente (renderGrid) alimentada con el mismo conjunto */
let rgOrig=null;
function horario(ev,q,res){
  const dur=q.fin-q.ini;
  let recs=ev.tipos.flatMap(t=>t.rs);
  const desde=q.fecha===hoy()?Math.max(A0(),Math.floor(nowMin()/60)*60):A0();
  if(S.u.soloDisp)recs=recs.filter(r=>{for(let m=Math.max(desde,ap(r));m+dur<=ci(r);m+=BASE)if(rangeFree(r,q.fecha,m,m+dur))return true;return false});
  if(!res.querySelector('#ugrid'))res.innerHTML=`<div class="u-hhead"><ul class="legend">${legend()}</ul><p class="u-hnote" id="uHNote"></p></div><div id="uGridMsg" aria-live="polite"></div><div id="ugrid" class="ugrid"></div>`;
  $('#uHNote').innerHTML=`${ui('info')}<span>Franjas de 15 minutos${q.fecha===hoy()?`, desde las ${hm(desde)} (las horas pasadas no se muestran)`:''}. Las columnas marcadas son tu horario (${hm(q.ini)} – ${hm(q.fin)}). Pulsa una franja libre para elegir ese recurso desde esa hora durante ${durTxt(dur)}.</span>`;
  const gm=$('#uGridMsg');gm.innerHTML=S.u.gridMsg?`<div class="u-alert ${S.u.gridMsg.tipo}">${ui(S.u.gridMsg.tipo==='ok'?'ok':'alerta')}<div>${S.u.gridMsg.html}</div></div>`:'';
  $$('[data-gfx]',gm).forEach(b=>b.onclick=()=>{const[a,z]=b.dataset.gfx.split('-').map(Number);S.u.ini=a;S.u.fin=z;S.u.sel={recursoId:b.dataset.r,fecha:S.u.fecha,ini:a,fin:z};S.u.gridMsg={tipo:'ok',html:`Elegiste <b>${esc(get('recursos',b.dataset.r).nombre)}</b> de ${hm(a)} a ${hm(z)}. Tu búsqueda se actualizó a ese horario.`};pintarResumen();uRefresh(true)});
  if(!recs.length){$('#ugrid').innerHTML=`<div class="empty"><b>Ningún recurso tiene ${durTxt(dur)} libres el resto del día</b>Desactiva «Mostrar solo espacios disponibles» para ver todos los estados, o cambia la fecha.</div>`;return}
  /* se reutiliza renderGrid con el conjunto y la selección del flujo unificado */
  const f0=filtrados,keep={desde:S.f.desde,hasta:S.f.hasta,intervalo:S.f.intervalo,fecha:S.f.fecha},sel0=S.sel;
  try{filtrados=()=>recs;Object.assign(S.f,{desde:hm(desde),hasta:'',intervalo:BASE,fecha:q.fecha});S.sel=S.u.sel?{...S.u.sel}:null;rgOrig('#ugrid',false)}
  finally{filtrados=f0;Object.assign(S.f,keep);S.sel=sel0}
  const g=$('#ugrid');
  $$('.c[data-m]',g).forEach(b=>{const m=+b.dataset.m;if(m>=q.ini&&m<q.fin)b.classList.add('u-in')});
  const ths=$$('.ghead .th',g);ths.forEach((th,i)=>{const m=desde-desde%BASE+i*BASE;if(m>=q.ini&&m<q.fin)th.classList.add('u-in')});
  $$('.c:not([disabled])',g).forEach(b=>b.onclick=()=>clicGrilla(b.dataset.r,+b.dataset.m));
  const sc=g.querySelector('.scroll');if(sc&&!g.dataset.pos){const t=g.querySelector('.th.u-in');if(t)sc.scrollLeft=Math.max(0,t.offsetLeft-260);g.dataset.pos='1'}
}
function clicGrilla(rid,m){
  const r=get('recursos',rid);if(!r)return;let dur=S.u.fin-S.u.ini;const nm=esc(r.nombre),max=r.duracionMaxMin||120,min=r.duracionMinMin||BASE;
  if(dur>max){S.u.gridMsg={tipo:'warn',html:`<b>${nm}</b> se reserva por máximo ${durTxt(max)} y tu búsqueda es de ${durTxt(dur)}. ${rangeFree(r,S.u.fecha,m,m+max)?`<button type="button" class="btn sm pri" data-gfx="${m}-${m+max}" data-r="${rid}">Elegir ${hm(m)} – ${hm(m+max)}</button>`:''}`};uRefresh(true);return}
  if(dur<min)dur=min;
  if(m+dur>ci(r)){S.u.gridMsg={tipo:'warn',html:`<b>${nm}</b> cierra a las ${hm(ci(r))}: desde las ${hm(m)} no alcanzan ${durTxt(dur)}.`};uRefresh(true);return}
  if(rangeFree(r,S.u.fecha,m,m+dur)){
    S.u.ini=m;S.u.fin=m+dur;S.u.sel={recursoId:rid,fecha:S.u.fecha,ini:m,fin:m+dur};
    S.u.gridMsg={tipo:'ok',html:`Elegiste <b>${nm}</b> de ${hm(m)} a ${hm(m+dur)}. Tu búsqueda quedó en ese horario; puedes continuar con la reserva.`};
    pintarResumen();uRefresh(true);return}
  let z=m;while(z<ci(r)&&stBase(r,S.u.fecha,z).st==='ok')z+=BASE;const libre=z-m;
  S.u.gridMsg={tipo:'warn',html:`<b>${nm}</b> está libre a las ${hm(m)}, pero solo hasta las ${hm(z)} (${durTxt(libre)}). Tu búsqueda necesita ${durTxt(dur)} seguidos.${libre>=min?` <button type="button" class="btn sm" data-gfx="${m}-${z}" data-r="${rid}">Reservar solo ${hm(m)} – ${hm(z)}</button>`:''}`};
  uRefresh(true);
}

/* barra de selección, recomendaciones obligatorias y paso al formulario existente */
const recOk=sel=>!!(sel&&S.u.rec&&S.u.rec.recursoId===sel.recursoId&&S.u.rec.fecha===sel.fecha);
function selBar(){
  const b=$('#uSelBar');if(!b)return;const s=S.u.sel;const r=s&&get('recursos',s.recursoId);
  if(!r||location.hash!=='#buscar'){b.hidden=true;document.body.classList.remove('u-hasbar');return}
  const ok=recOk(s);
  const h=`<div class="wrap"><img src="img/${IL[r.categoriaId]||'il-banner.jpg'}" alt=""><div class="u-sbt"><small>Tu selección</small><b>${esc(r.nombre)}</b><span>Piso ${pisoDe(r)} · ${esc(cap1(fCorta(s.fecha)))} · ${hm(s.ini)} – ${hm(s.fin)} · ${plural(S.u.pers,'persona','personas')} · <button type="button" class="linkbtn" id="uSbF">Ver ficha</button> · <button type="button" class="linkbtn" id="uSbX">Quitar</button></span></div>
   <div class="u-sba">${ok?`<button type="button" class="u-recb is-ok" id="uSbRec">${ui('ok')}<span>Recomendaciones aceptadas<small>Volver a leerlas</small></span></button>`:`<button type="button" class="u-recb" id="uSbRec" aria-haspopup="dialog">${ui('alerta')}<span>Antes de reservar: lee nuestras recomendaciones<small>Obligatorio para continuar</small></span></button>`}
   <button type="button" class="btn u-cont${ok?' on':''}" id="uSbGo" aria-disabled="${!ok}"${ok?'':' title="Primero lee y acepta las recomendaciones"'}>Continuar con la reserva ${ui('der')}</button></div></div>`;
  if(b.dataset.sig!==h){b.innerHTML=h;b.dataset.sig=h;
    $('#uSbF').onclick=()=>ficha(r.id);$('#uSbX').onclick=()=>{S.u.sel=null;uRefresh(true)};
    $('#uSbRec').onclick=()=>abrirRec({sel:S.u.sel,alAceptar:formReserva,origen:$('#uSbRec')});
    $('#uSbGo').onclick=()=>{if(recOk(S.u.sel))formReserva();else{abrirRec({sel:S.u.sel,alAceptar:formReserva,origen:$('#uSbGo')})}}}
  b.hidden=false;document.body.classList.add('u-hasbar');
}
/* ventana de recomendaciones (modal) */
function abrirRec({sel,alAceptar,origen}){
  const r=sel&&get('recursos',sel.recursoId);if(!r)return;
  if(sel===S.u.sel&&!rangeFree(r,sel.fecha,sel.ini,sel.fin)&&S.u.ocupOk===sel.fecha){toast('Ese horario acaba de ocuparse. Elige otro espacio.');S.u.sel=null;uRefresh(true);return}
  let d=$('#uRec');if(!d){d=document.createElement('dialog');d.id='uRec';d.className='u-rec';d.setAttribute('aria-labelledby','uRecT');d.setAttribute('aria-describedby','uRecI');document.body.appendChild(d)}
  const ya=recOk(sel),grupo=esGrupoRec(r);
  const card=([i,t,x,nivel,ap])=>`<li class="rc ${nivel||''}${ap==='grupo'&&grupo?' aplica':''}">${ui(i)}<div><b>${esc(t)}</b><p>${esc(x)}</p>${ap==='grupo'&&grupo?'<span class="rc-tag">Aplica a tu reserva</span>':''}</div></li>`;
  const norma=RECS.filter(x=>x[3]),buenas=RECS.filter(x=>!x[3]);
  d.innerHTML=`<form method="dialog" class="u-recf">
    <header class="u-rech"><span class="u-reci">${ui('alerta')}</span><div><p class="u-rec-k">Recomendaciones para el uso de los espacios del CRAI</p><h2 id="uRecT">¡Importante antes de reservar!</h2><p class="u-rec-s">${esc(r.nombre)} · ${esc(cap1(fCorta(sel.fecha)))} · ${hm(sel.ini)} – ${hm(sel.fin)}</p></div><button type="button" class="u-recx" id="uRecX" aria-label="Cerrar y volver a la reserva">${ui('x')}</button></header>
    <div class="u-recb-body">
      <p class="u-rec-i" id="uRecI">¡Antes de reservar, ten en cuenta estas recomendaciones para disfrutar de nuestros espacios!</p>
      <h3 class="u-rec-h">${ui('alerta')}Normas de cumplimiento obligatorio</h3>
      <ul class="u-rec-g">${norma.map(card).join('')}</ul>
      <h3 class="u-rec-h n">${ui('ok')}Buenas prácticas durante tu reserva</h3>
      <ul class="u-rec-g sm">${buenas.map(card).join('')}</ul>
    </div>
    <footer class="u-recft">
      <label class="u-rec-chk"><input type="checkbox" id="uRecA"${ya?' checked':''}><span>He leído y acepto las recomendaciones de uso del CRAI</span></label>
      <div class="u-rec-acts"><button type="button" class="btn" id="uRecC">Cerrar</button><button type="button" class="btn u-cgo${ya?' on':''}" id="uRecGo"${ya?'':' disabled'}>${ya?`Continuar con la reserva ${ui('der')}`:'Acepta para continuar'}</button></div>
    </footer></form>`;
  const chk=$('#uRecA',d),go=$('#uRecGo',d);
  chk.onchange=()=>{go.disabled=!chk.checked;go.classList.toggle('on',chk.checked);go.innerHTML=chk.checked?`Continuar con la reserva ${ui('der')}`:'Acepta para continuar'};
  const cerrar=()=>{d.close()};
  $('#uRecX',d).onclick=cerrar;$('#uRecC',d).onclick=cerrar;
  d.onclose=()=>{d.onclose=null;if(origen&&document.contains(origen))origen.focus()};
  go.onclick=()=>{if(!chk.checked)return;
    S.u.rec={recursoId:sel.recursoId,fecha:sel.fecha,t:new Date().toISOString()};
    d.onclose=null;d.close();selBar();marcarRecForm();
    if(typeof alAceptar==='function')alAceptar()};
  d.showModal();$('.u-recb-body',d).scrollTop=0;chk.focus({preventScroll:true});
}
/* bloque de recomendaciones dentro del formulario existente: la confirmación exige la aceptación */
function marcarRecForm(){
  const f=$('#rform'),go=$('#rgo');if(!f||!S.sel)return;
  const ok=recOk(S.sel);let box=$('#uRecForm',f);
  const h=ok?`<p class="u-cok">${ui('ok')}<span>Aceptaste las recomendaciones de uso del CRAI.</span> <button type="button" class="linkbtn" id="uRecRe">Volver a leerlas</button></p>`
    :`<div class="u-recpend"><button type="button" class="u-recb" id="uRecRe" aria-haspopup="dialog">${ui('alerta')}<span>Antes de reservar: lee nuestras recomendaciones<small>Debes aceptarlas para confirmar la reserva</small></span></button></div>`;
  if(!box){box=document.createElement('div');box.id='uRecForm';f.prepend(box)}
  if(box.dataset.ok!==String(ok)){box.innerHTML=h;box.dataset.ok=String(ok);$('#uRecRe',box).onclick=e=>abrirRec({sel:{...S.sel},alAceptar:null,origen:e.currentTarget})}
  if(go){go.classList.toggle('u-lock',!ok);go.setAttribute('aria-disabled',String(!ok));if(!ok)go.title='Primero lee y acepta las recomendaciones';else go.removeAttribute('title')}
}
function formReserva(){
  const s=S.u.sel;if(!s)return;S.sel={...s};const d=$('#drawer');d.dataset.r='';
  openDrawer();
  const r=get('recursos',s.recursoId);
  const pp=$('#rPers');if(pp){pp.value=Math.min(S.u.pers,r.capacidad||1)}
  const h=$('#drawer .dh > div');if(h&&!$('.u-dstep',h))h.insertAdjacentHTML('afterbegin','<p class="u-dstep">Paso 4 de 4 · Tus datos y confirmación</p>');
  const dx=$('#dx');if(dx)dx.onclick=()=>{S.sel=null;closeDrawer();uRefresh(true)};
}

/* ---------- integración con la plataforma existente ---------- */
{const o0=openDrawer;openDrawer=function(){const x=o0.apply(this,arguments);marcarRecForm();return x}}
/* ninguna reserva se confirma sin aceptar las recomendaciones, venga del flujo que venga */
{const k0=crearReserva;crearReserva=async function(){
  if(!S.sel)return k0();
  if(!recOk(S.sel)){showErr(['Debes leer y aceptar las recomendaciones de uso del CRAI antes de confirmar la reserva.']);marcarRecForm();abrirRec({sel:{...S.sel},alAceptar:()=>showErr([]),origen:$('#rgo')});return}
  return k0()}}
{const p0=putItem;putItem=function(uid,code,item){if(item&&recOk(item)&&!item.recomendaciones)item={...item,recomendaciones:{aceptadas:true,fecha:S.u.rec.t,version:REC_VERSION}};return p0(uid,code,item)}}
{const c0=confirmacion;confirmacion=function(it){const acc=recOk(it);c0(it);S.u.sel=null;S.u.rec=null;lastSig='';
  const kv=$('#drawer .kv');if(kv&&acc)kv.insertAdjacentHTML('beforeend','<dt>Recomendaciones</dt><dd>Aceptadas</dd>');
  setTimeout(()=>uRefresh(true),0)}}
{const s0=syncTimes;syncTimes=function(regrid){s0(false);if(S.sel&&S.u.sel&&S.sel.recursoId===S.u.sel.recursoId&&(S.sel.ini!==S.u.ini||S.sel.fin!==S.u.fin)){S.u.ini=S.sel.ini;S.u.fin=S.sel.fin;S.u.sel={...S.sel};pintarResumen()}if(regrid)uRefresh(true)}}
rgOrig=renderGrid;
renderGrid=function(t='#grid',staff=false){if(S.route==='inicio'&&t==='#grid'&&!staff){if(location.hash==='#buscar')uRefresh();else homeRefresh();return}return rgOrig(t,staff)};
{const f0=ficha;ficha=function(id){f0(id);const r=get('recursos',id);const db=$('#dlg .db');if(!r||!db)return;
  if(!r.fotoAssetId&&FOTO[r.categoriaId])db.insertAdjacentHTML('afterbegin',`<img class="u-foto" src="img/${FOTO[r.categoriaId]}" alt="Fotografía de referencia: ${esc(get('categorias',r.categoriaId)?.nombre||'')}">`);
  if(S.route==='inicio'&&location.hash==='#buscar'&&S.u.ocupOk===S.u.fecha){const libre=rangeFree(r,S.u.fecha,S.u.ini,S.u.fin)&&conjunto(qAct()).tipos.some(t=>t.rs.some(x=>x.id===id));
    db.insertAdjacentHTML('beforeend',`<div class="u-fsel">${libre?`<span>${ui('ok')}Libre de ${hm(S.u.ini)} a ${hm(S.u.fin)}</span><button type="button" class="btn pri" id="uFSel">${S.u.sel?.recursoId===id?'Seleccionado':'Seleccionar este espacio'}</button>`:`<span>${ui('alerta')}No está libre durante todo tu horario (${hm(S.u.ini)} – ${hm(S.u.fin)}).</span>`}</div>`);
    const b=$('#uFSel');if(b)b.onclick=()=>{$('#dlg').close();if(S.u.sel?.recursoId!==id)seleccionar(id)}}}}
/* la barra de demostración solo existe en la demo y el prototipo */
if(typeof demoBar==='function'){const d0=demoBar;const PROTO=window.CRAI_LOCAL?.clave==='crai-prototipo-unificado';demoBar=function(){d0();if(PROTO){const t=$('.demobar .dtag');if(t)t.textContent='PROTOTIPO';const x=$('#demoTxt');if(x)x.textContent='Búsqueda y disponibilidad unificadas · '+x.textContent}
  if(!$('#uReset')&&window.CRAI_LOCAL_API){const sg=$('.demobar .seg');if(sg){const b=document.createElement('button');b.type='button';b.id='uReset';b.className='u-reset';b.textContent='Reiniciar datos';b.title='Vuelve a generar los datos de ejemplo alrededor de la fecha de hoy';b.onclick=async()=>{if(!await confirmDlg('Reiniciar datos de ejemplo','Se borran las reservas que hiciste en este prototipo y se generan datos de ejemplo nuevos alrededor de la fecha de hoy.','Reiniciar'))return;const k=(window.CRAI_LOCAL||{}).clave||'crai-local';try{localStorage.removeItem(k+'-db');localStorage.removeItem(k+'-archivos')}catch(_){}location.reload()};sg.after(b)}}}}
{const rs0=renderShell;renderShell=function(){
  if(S.route!=='inicio')return rs0();
  const app=$('#app');sigF='';lastSig='';montarAcceso();
  if(location.hash==='#buscar'){if(!S.u.buscado&&!S.u.cat)S.u.buscado=true;shellBuscar(app)}else shellInicio(app);
  refresh();
}}
{const n0=renderNav;renderNav=function(){n0();montarAcceso();const a=$('#nav a[href="#inicio"]');if(a)a.textContent='Inicio'}}

/* Servicios evaluables vigentes del CRAI («Servicio relacionado» en «Cuéntanos cómo podemos mejorar»).
 * Se aplican también a los datos ya guardados en el navegador; lo retirado queda inactivo, no se borra. */
const SERV_UPS=[["servicios", "s-visitas", {"nombre": "Visitas guiadas", "orden": 101, "activo": true, "categoriaId": "sc-for"}], ["servicios", "s-piloso", {"nombre": "Curso Piloso (Alfabetización Informacional)", "orden": 102, "activo": true, "categoriaId": "sc-for"}], ["servicios", "s-bdneg", {"nombre": "Bases de datos para negocios: EMIS, Euromonitor y Legiscomex", "orden": 103, "activo": true, "categoriaId": "sc-for"}], ["servicios", "s-bdia", {"nombre": "Estrategias de búsqueda en bases de datos potenciadas con IA", "orden": 104, "activo": true, "categoriaId": "sc-for"}], ["servicios", "s-apa", {"nombre": "Aplicando el estilo APA en un documento académico", "orden": 105, "activo": true, "categoriaId": "sc-for"}], ["servicios", "s-riaa", {"nombre": "RIAA: ruta de investigación asistida por inteligencia artificial", "orden": 106, "activo": true, "categoriaId": "sc-for"}], ["servicios", "s-cajaia", {"nombre": "Caja de herramientas IA para la investigación", "orden": 107, "activo": true, "categoriaId": "sc-for"}], ["servicios", "s-gestores", {"nombre": "Gestores bibliográficos", "orden": 108, "activo": true, "categoriaId": "sc-for"}], ["servicios", "s-estarte", {"nombre": "Búsqueda especializada y estado del arte", "orden": 109, "activo": true, "categoriaId": "sc-for"}], ["servicios", "s-asebus", {"nombre": "Asesoría personalizada en búsqueda de información", "orden": 110, "activo": true, "categoriaId": "sc-for"}], ["servicios", "s-mercados", {"nombre": "Curso autogestionado: Herramientas para estudios de mercados y exportaciones", "orden": 111, "activo": true, "categoriaId": "sc-for"}], ["servicios", "s-drtesis", {"nombre": "Curso autogestionado: Curso Dr. Tesis", "orden": 112, "activo": true, "categoriaId": "sc-for"}], ["servicios", "s-salas", {"nombre": "Sala de estudio en grupo", "orden": 201, "activo": true, "categoriaId": "sc-esp", "categoriaReservaId": "c-sala-grupal", "grupoReservaId": null}], ["servicios", "s-lectura", {"nombre": "Sala de lectura", "orden": 202, "activo": true, "categoriaId": "sc-esp", "categoriaReservaId": "c-sala-lectura"}], ["servicios", "s-cubiculos", {"nombre": "Cubículos individuales", "orden": 203, "activo": true, "categoriaId": "sc-esp", "categoriaReservaId": "c-cubiculo", "grupoReservaId": null}], ["servicios", "s-equipos", {"nombre": "Computadores", "orden": 204, "activo": true, "categoriaId": "sc-esp", "categoriaReservaId": "c-puesto-pc"}], ["servicios", "s-ipad", {"nombre": "iPad", "orden": 205, "activo": true, "categoriaId": "sc-esp"}], ["servicios", "s-digicampus", {"nombre": "Sala Digicampus", "orden": 206, "activo": true, "categoriaId": "sc-esp", "categoriaReservaId": "c-digicampus"}], ["servicios", "s-gamer", {"nombre": "Zona de videojuegos", "orden": 207, "activo": true, "categoriaId": "sc-esp", "categoriaReservaId": "c-zona-gamer"}], ["servicios", "s-zav", {"nombre": "Zona audiovisual", "orden": 208, "activo": true, "categoriaId": "sc-esp", "categoriaReservaId": "c-zona-av"}], ["servicios", "s-cine", {"nombre": "Zona de películas", "orden": 209, "activo": true, "categoriaId": "sc-esp", "categoriaReservaId": "c-zona-cine"}], ["servicios", "s-familia", {"nombre": "Familia que Lee", "orden": 301, "activo": true, "categoriaId": "sc-cul"}], ["servicios", "s-astrokids", {"nombre": "Club de lectura Astro Kids", "orden": 302, "activo": true, "categoriaId": "sc-cul"}], ["servicios", "s-catarsis", {"nombre": "Club de lectura Catarsis", "orden": 303, "activo": true, "categoriaId": "sc-cul"}], ["servicios", "s-prisma", {"nombre": "Club Prisma", "orden": 304, "activo": true, "categoriaId": "sc-cul"}], ["servicios", "s-relatos", {"nombre": "Club de lectura Relatos", "orden": 305, "activo": true, "categoriaId": "sc-cul"}], ["servCategorias", "sc-cul", {"nombre": "Break Cultural", "activo": true}]],SERV_RET=[["servicios", "s-formacion"], ["servicios", "s-capbd"], ["servicios", "s-asinv"], ["servicios", "s-alfin"], ["servicios", "s-coe-ase"], ["servicios", "s-coe-acomp"], ["servicios", "s-coe-act"], ["servicios", "s-espacios"], ["servicios", "s-break"], ["servicios", "s-clubes"], ["servicios", "s-culturales"], ["servCategorias", "sc-coe"]],SERV_BASE={"servicios": {"activo": true, "descripcion": "", "eliminado": false, "indicadores": ["csat", "nps", "ces"], "responsable": ""}, "servCategorias": {"activo": true, "descripcion": "", "eliminado": false}};
async function migrarServicios(){
  const db=S.db;if(!db)return;
  for(const[col,id,f]of SERV_UPS){const r=db.collection(col).doc(id),d=await r.get(),c=d.exists?d.data():null;
    if(!c)await r.set({...SERV_BASE[col],...f});else if(Object.keys(f).some(k=>JSON.stringify(c[k]??null)!==JSON.stringify(f[k])))await r.update(f)}
  {const r=db.collection('encuestas').doc('enc-fin-reserva'),d=await r.get();if(!d.exists&&window.CRAI_ENC_FIN_RESERVA)await r.set(window.CRAI_ENC_FIN_RESERVA)}
  for(const[col,id]of SERV_RET){const r=db.collection(col).doc(id),d=await r.get();if(d.exists&&d.data().activo!==false)await r.update({activo:false})}
}
/* en la versión publicada los servicios ya están en la base de datos y los administra el CRAI: la migración solo corre en las copias locales */
Promise.resolve(init()).then(()=>window.CRAI_LOCAL?migrarServicios():null).catch(e=>console.warn('Servicios evaluables:',e));
})();
