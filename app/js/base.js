/* CRAI Reserva · base: estado, disponibilidad, reservas y administración */
"use strict";
/* ---------- utilidades ---------- */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const fmtDur=m=>{m=+m||0;const h=Math.floor(m/60),r=m%60;return [h?`${h} ${h===1?'hora':'horas'}`:'',r?`${r} minutos`:''].filter(Boolean).join(' y ')||'0 minutos'};
const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const key=m=>pad(Math.floor(m/60))+pad(m%60);
const toMin=s=>{if(s===''||s==null)return null;const[h,mm]=String(s).split(':').map(Number);return h*60+(mm||0)};
const isoLocal=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hoy=()=>isoLocal(new Date());
const parseD=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return isoLocal(d)};
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const dow=s=>parseD(s).getDay();
const lunes=s=>{const d=parseD(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return isoLocal(d)};
const fLarga=s=>parseD(s).toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const fCorta=s=>parseD(s).toLocaleDateString('es-CO',{weekday:'short',day:'numeric',month:'short'});
const fHora=iso=>iso?new Date(iso).toLocaleString('es-CO',{dateStyle:'short',timeStyle:'short'}):'';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=n=>Math.random().toString(36).slice(2,2+n);
const TAB='tab-'+Date.now().toString(36)+rnd(5);
const BASE=15;
const DIAS=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const slug=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'campo';
const keysRange=(a,b)=>{const o=[];for(let m=a;m<b;m+=BASE)o.push(key(m));return o};
const ESTADOS={pendiente:'Pendiente de aprobación',confirmada:'Confirmada',en_curso:'En uso',finalizada:'Finalizada',cancelada:'Cancelada',rechazada:'Rechazada',inasistencia:'Inasistencia',justificada:'Inasistencia justificada'};
const ACTIVAS=['pendiente','confirmada','en_curso'];
const OCUPA=['confirmada','en_curso','finalizada'];
const ICON={
 wifi:'<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
 pc:'<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8M12 16v4"/>',
 tv:'<rect x="2" y="5" width="20" height="13" rx="1"/><path d="M8 21h8"/>',
 enchufe:'<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
 hdmi:'<path d="M3 8h18v5l-3 3H6l-3-3z"/><path d="M7 11h10"/>',
 av:'<path d="M3 10v4h4l5 4V6L7 10z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
 accesible:'<circle cx="12" cy="4" r="1.6"/><path d="M12 7v6h5l2 6M12 10H8"/><path d="M10 13.5a5 5 0 1 0 5 6"/>',
 grupo:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0"/>',
 sala:'<path d="M3 21V4h18v17M1 21h22M9 21v-6h6v6M7 8h3M14 8h3"/>',
 puesto:'<path d="M3 11h18M5 11v9M19 11v9M8 11V6h8v5M10 20h4"/>',
 equipo:'<rect x="3" y="5" width="18" height="11" rx="1"/><path d="M1 19h22"/>',
 evento:'<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3"/>',
 punto:'<circle cx="12" cy="12" r="4"/>'
};
const ico=(n,t='')=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]||ICON.punto}</svg>${t?`<span class="sr">${esc(t)}</span>`:''}`;

/* ---------- estado ---------- */
const S={db:null,user:null,uid:null,owner:false,edit:false,assets:null,downloads:null,writeBlocked:false,
 cfg:null,col:{grupos:[],categorias:[],ubicaciones:[],caracteristicas:[],recursos:[],tiposUsuario:[],roles:[],bloqueos:[]},
 ocup:{},ocupFecha:null,unsubOcup:null,mis:{},perfil:null,todas:{},perfiles:{},audit:[],loaded:{},
 route:'inicio',tab:'',sel:null,busy:false,
 f:{fecha:hoy(),q:'',ubic:'',grupo:'',cat:'',capMin:'',capMax:'',desde:'',hasta:'',carac:[],soloDisp:false,intervalo:30},
 dash:{desde:addDays(hoy(),-30),hasta:addDays(hoy(),14),piso:'',cat:'',tipo:'',rec:'',agr:'dia',pers:false},
 res:{q:'',fecha:'',estado:''}};
const C=n=>(S.col[n]||[]).filter(x=>!x.eliminado);
const act=n=>C(n).filter(x=>x.activo!==false);
const get=(n,id)=>(S.col[n]||[]).find(x=>x.id===id);
const cfg=()=>S.cfg||{aperturaMin:420,cierreMin:1260,dias:[1,2,3,4,5,6],intervaloMin:30,toleranciaMin:15,cancelacionMinAntes:30,entreReservasMin:0,motivos:[],correo:{estado:'no_configurado'}};
const recInfo=r=>{const c=get('categorias',r.categoriaId),g=c&&get('grupos',c.grupoId),u=get('ubicaciones',r.ubicacionId);return{c,g,u}};
const sorted=(arr,k='orden')=>[...arr].sort((a,b)=>(a[k]??99)-(b[k]??99)||String(a.nombre).localeCompare(b.nombre,'es'));

/* ---------- interfaz general ---------- */
function toast(t){const el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>el.hidden=true,4200)}
function banner(t){$('#banner').innerHTML=t?`<div class="banner"><div class="wrap">${esc(t)}</div></div>`:''}
function rol(){if(S.demoVista==='usuario')return'usuario';if(S.owner)return'superadmin';if(!S.edit)return'usuario';const r=S.col.roles.find(x=>x.id===S.uid);return r?.rol||'atencion'}
const ROLN={superadmin:'Superadministrador',admin:'Administrador CRAI',atencion:'Personal de atención',usuario:'Usuario'};
const isStaff=()=>rol()!=='usuario';
let rq=0;function schedule(){if(rq)return;rq=requestAnimationFrame(()=>{rq=0;refresh()})}
function onDbErr(e){console.warn(e);if(e&&e.code==='revoked')banner('El acceso a los datos cambió durante esta visita. Vuelve a abrir la página.');}

/* ---------- inicio ---------- */
async function init(){
  const loadT=setTimeout(()=>{if(!S.loaded.cfg)banner('Aún no es posible conectar con la base de datos. La página seguirá intentándolo; los datos mostrados podrían no estar actualizados.')},10000);
  const use=n=>window.CRAI_RT?window.CRAI_RT.use(n).catch(()=>null):Promise.resolve(null);
  const [db,user,assets,downloads]=await Promise.all([use('db'),use('user'),use('assets'),use('downloads')]);
  S.db=db;S.user=user;S.assets=assets;S.downloads=downloads;
  if(!db){clearTimeout(loadT);$('#app').innerHTML=`<div class="wrap page"><h1>Inicia sesión para usar CRAI Reserva</h1><p class="lead">Abre esta página con tu cuenta institucional para consultar la disponibilidad y realizar reservas.</p></div>`;return}
  if(user){S.realUid=await user.id();S.uid=DEMO_UID;S.owner=(await user.isOwner())??false;S.edit=(await user.canEdit())??false;const w=await user.can('data.write');if(w===false)S.writeBlocked=true}
  const colMap={grupos:'grupos',categorias:'categorias',ubicaciones:'ubicaciones',caracteristicas:'caracteristicas',recursos:'recursos',tiposUsuario:'tiposUsuario',roles:'roles',bloqueos:'bloqueos'};
  for(const [k,path] of Object.entries(colMap)){
    db.collection(path).onSnapshot(s=>{S.col[k]=s.docs.map(d=>({id:d.id,...d.data()}));if(!s.metadata.fromCache)S.loaded[k]=true;schedule()},onDbErr);
  }
  db.doc('cfg/general').onSnapshot(s=>{S.cfg=s.exists?s.data():null;if(!s.metadata.fromCache){S.loaded.cfg=true;clearTimeout(loadT);banner('')}paintLogo();schedule()},e=>{clearTimeout(loadT);onDbErr(e)});
  if(S.uid){
    db.doc('reservas/'+S.uid).onSnapshot(s=>{S.mis=s.exists?(s.data().items||{}):{};schedule()},onDbErr);
    db.doc('perfiles/'+S.uid).onSnapshot(s=>{S.perfil=s.exists?s.data():null;schedule()},onDbErr);
  }
  if(S.edit){
    db.collection('reservas').onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data().items||{});S.todas=o;schedule()},onDbErr);
    db.collection('perfiles').onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());S.perfiles=o;schedule()},onDbErr);
    db.collection('auditoria').orderBy('fecha','desc').limit(31).onSnapshot(s=>{const a=[];s.docs.forEach(d=>Object.values(d.data().entradas||{}).forEach(e=>a.push(e)));S.audit=a.sort((x,y)=>y.t.localeCompare(x.t));schedule()},onDbErr);
  }
  subOcup(S.f.fecha);
  xInit();
  window.addEventListener('hashchange',route);route();
  setInterval(()=>{if(S.route==='inicio'||S.tab==='calendario')schedule()},60000);
}
function subOcup(fecha){
  if(S.ocupFecha===fecha)return;S.unsubOcup&&S.unsubOcup();S.ocupFecha=fecha;S.ocup={};
  S.unsubOcup=S.db.collection('ocupacion').where('fecha','==',fecha).onSnapshot(s=>{const o={};s.docs.forEach(d=>{const x=d.data();if(x.recursoId)o[x.recursoId]=x.slots||{}});S.ocup=o;schedule();updDrawerStatus()},onDbErr);
}
function paintLogo(){const id=S.cfg&&S.cfg.logoAssetId;$('#logoSlot').innerHTML=id?`<img src="/_blob/${esc(id)}" alt="Universidad Autónoma de Occidente">`:'<span>Universidad Autónoma de Occidente</span>'}
function route(){
  const h=(location.hash||'#inicio').slice(1);
  S.route=xRoute(h)||(['inicio','mis-reservas','admin'].includes(h)?h:'inicio');
  closeDrawer();renderNav();renderShell();
}
function renderNav(){
  const items=[['inicio','Reservar'],['mis-reservas','Mis reservas'],['experiencia','Tu experiencia'],['mis-solicitudes','Mis solicitudes']];if(isStaff())items.push(['admin','Administración']);
  const cur=S.route==='encuesta'||S.route==='solicitud'?'experiencia':S.route;const nuevos=Object.values(S.x?.casosMios||{}).filter(c=>c.nuevoUsuario).length;
  $('#nav').innerHTML=items.map(([h,t])=>`<a href="#${h}"${cur===h?' aria-current="page"':''}>${t}${h==='mis-solicitudes'&&nuevos?` <span class="badge">${nuevos}</span>`:''}</a>`).join('');
}
let lastStaff=null,lastNuevos=-1;
function refresh(){
  const nn=Object.values(S.x.casosMios).filter(c=>c.nuevoUsuario).length;if(lastStaff!==isStaff()||lastNuevos!==nn){lastNuevos=nn;const ch=lastStaff!==isStaff();lastStaff=isStaff();renderNav();if(ch&&S.route==='admin')renderShell()}
  if(S.route==='inicio'){renderFiltros();renderGrupos();renderGrid()}
  else if(S.route==='mis-reservas')renderMis();
  else if(xIsRoute(S.route))xRefresh();
  else if(S.route==='admin')renderAdminBody();
}
function renderShell(){
  const app=$('#app');sigF='';
  if(xShell(app)){refresh();return}
  if(S.route==='inicio'){
    app.innerHTML=`<section class="hero"><div class="wrap">
      <h1>Reserva tu espacio en el CRAI</h1>
      <p>Encuentra tu espacio. Haz que las ideas sucedan.</p>
      <div class="search" id="search"></div></div></section>
      <div class="wrap"><nav class="grupos" id="grupos" aria-label="Categorías"></nav>
      <div class="layout"><details class="mf" id="mf" open><summary>Filtros</summary><aside class="filtros" id="filtros"></aside></details>
      <section aria-labelledby="gt"><div class="gbar"><h2 id="gt"></h2>
        <div style="display:flex;gap:8px;align-items:center"><label class="f" style="flex-direction:row;align-items:center;gap:6px">Intervalo
        <select id="intv" style="width:auto">${[15,30,60].map(v=>`<option value="${v}"${S.f.intervalo===v?' selected':''}>${v} min</option>`).join('')}</select></label></div></div>
        <ul class="legend">${legend()}</ul><div style="height:10px"></div>
        <div id="grid"></div></section></div></div>`;
    $('#intv').onchange=e=>{S.f.intervalo=+e.target.value;S.sel=null;closeDrawer();renderGrid()};
    if(window.matchMedia('(max-width:900px)').matches)$('#mf').open=false;
  }else if(S.route==='mis-reservas'){
    app.innerHTML=`<div class="page"><div class="wrap"><h1>Mis reservas</h1><p class="lead">Consulta el estado de tus solicitudes, presenta el código QR al llegar y cancela cuando lo necesites.</p><div class="two"><div id="mislist"></div><div id="misdatos"></div></div></div></div>`;
    renderPerfilForm();
  }else{
    if(!isStaff()){app.innerHTML=`<div class="wrap page"><h1>Administración</h1><p class="lead">Esta sección es para el equipo CRAI. Si perteneces al equipo, pide al superadministrador que te asigne un rol.</p></div>`;return}
    const tabs=TABS.filter(t=>t[2].includes(rol()));
    if(!tabs.length){app.innerHTML=`<div class="wrap page"><h1>Administración</h1><p class="lead">Tu rol aún no tiene secciones asignadas.</p></div>`;return}
    if(!tabs.some(t=>t[0]===S.tab))S.tab=tabs[0][0];
    app.innerHTML=`<div class="admin"><aside class="side"><h2>Panel CRAI</h2><p class="who">${esc(ROLN[rol()])}</p><nav id="snav"></nav></aside><section class="main" id="amain"><div id="atools"></div><div id="abody"></div></section></div>`;
    renderSideNav();renderAdminTools();
  }
  refresh();
}
const legend=()=>[['ok','Disponible'],['pend','Pendiente de aprobación'],['res','Reservado'],['blk','Bloqueado'],['na','No disponible'],['mnt','Mantenimiento'],['past','Hora pasada']].map(([k,t])=>`<li><span class="sw c-${k}" style="border:1px solid var(--line)"></span>${t}</li>`).join('');

/* ---------- disponibilidad ---------- */
const ap=r=>r.aperturaMin??cfg().aperturaMin, ci=r=>r.cierreMin??cfg().cierreMin, dias=r=>(r.dias&&r.dias.length?r.dias:cfg().dias);
function stBase(r,fecha,m){
  if(r.estado==='mantenimiento')return{st:'mnt'};
  if(r.estado&&r.estado!=='activo')return{st:'na'};
  if(m<ap(r)||m+BASE>ci(r)||!dias(r).includes(dow(fecha)))return{st:'na'};
  const s=(fecha===S.ocupFecha?S.ocup[r.id]:null)?.[key(m)];
  if(s&&s.rid)return{st:{pendiente:'pend',reservado:'res',bloqueado:'blk',mantenimiento:'mnt'}[s.estado]||'res',rid:s.rid};
  if(fecha<hoy()||(fecha===hoy()&&m<nowMin()))return{st:'past'};
  return{st:'ok'};
}
const PRI=['blk','mnt','res','pend','na','past','ok'];
function stCell(r,fecha,m,I){let best=6,rid=null;for(let x=m;x<m+I;x+=BASE){const s=stBase(r,fecha,x);const p=PRI.indexOf(s.st);if(p<best){best=p;rid=s.rid||rid}}return{st:PRI[best],rid}}
function rangeFree(r,fecha,a,b){for(let m=a;m<b;m+=BASE)if(stBase(r,fecha,m).st!=='ok')return false;return a<b}
function anyFree(r,fecha){for(let m=ap(r);m<ci(r);m+=BASE)if(stBase(r,fecha,m).st==='ok')return true;return false}

function filtrados(){
  const f=S.f;const q=f.q.trim().toLowerCase();
  return sorted(act('recursos').filter(r=>{
    const{c,g,u}=recInfo(r);if(!c||c.activo===false||c.eliminado||(g&&(g.activo===false||g.eliminado)))return false;
    if(q&&!`${r.nombre} ${r.codigo} ${r.descripcion||''} ${c.nombre}`.toLowerCase().includes(q))return false;
    if(f.ubic&&r.ubicacionId!==f.ubic)return false;
    if(f.grupo&&c.grupoId!==f.grupo)return false;
    if(f.cat&&r.categoriaId!==f.cat)return false;
    if(f.capMin&&(r.capacidad||0)<+f.capMin)return false;
    if(f.capMax&&(r.capacidad||0)>+f.capMax)return false;
    if(f.carac.length&&!f.carac.every(k=>(r.caracteristicas||[]).includes(k)))return false;
    if(f.soloDisp){const a=toMin(f.desde),b=toMin(f.hasta);if(a!=null&&b!=null&&b>a){if(!rangeFree(r,f.fecha,a,b))return false}else if(!anyFree(r,f.fecha))return false}
    return true;
  }),'codigo').sort((a,b)=>{const ua=get('ubicaciones',a.ubicacionId),ub=get('ubicaciones',b.ubicacionId);return((ua?.piso??0)-(ub?.piso??0))||String(a.codigo).localeCompare(b.codigo,'es',{numeric:true})});
}

/* ---------- filtros ---------- */
let sigF='';
function renderFiltros(){
  if(!$('#filtros'))return;
  const sig=JSON.stringify([C('ubicaciones').map(x=>[x.id,x.nombre,x.activo,x.piso]),act('recursos').map(r=>[r.categoriaId,r.ubicacionId]).join('|'),C('categorias').map(x=>[x.id,x.nombre,x.grupoId,x.activo]),C('caracteristicas').map(x=>[x.id,x.nombre,x.activo]),S.f.grupo]);
  if(sig===sigF)return;sigF=sig;const f=S.f;
  const ubics=sorted(act('ubicaciones'));
  $('#search').innerHTML=`<label class="f q">Buscar<input type="search" id="fq" placeholder="Nombre, código o tipo de espacio" value="${esc(f.q)}"></label>
   <label class="f">Fecha<span class="datebox"><button class="btn" id="fprev" type="button" aria-label="Día anterior">‹</button><input type="date" id="ff" value="${f.fecha}" min="${hoy()}"><button class="btn" id="fnext" type="button" aria-label="Día siguiente">›</button></span></label>
   <label class="f">Ubicación y piso<select id="fu"><option value="">Todas</option>${ubics.map(u=>`<option value="${u.id}"${f.ubic===u.id?' selected':''}>${esc(u.nombre)}</option>`).join('')}</select></label>
   <label class="f">Personas<input type="number" min="1" id="fcap" value="${esc(f.capMin)}" placeholder="Mín."></label>`;
  const cats=sorted(act('categorias').filter(c=>!f.grupo||c.grupoId===f.grupo));
  $('#filtros').innerHTML=`
   <fieldset><legend>Tipo de espacio o recurso</legend><select id="fc"><option value="">Todos</option>${(()=>{const U=Object.fromEntries(C('ubicaciones').map(u=>[u.id,u.piso])),pz=c=>{const ps=act('recursos').filter(r=>r.categoriaId===c.id).map(r=>U[r.ubicacionId]).filter(x=>x!=null);return ps.length?Math.min(...ps):null};const G=new Map();cats.forEach(c=>{const p=pz(c);if(!G.has(p))G.set(p,[]);G.get(p).push(c)});return [...G.keys()].sort((x,y)=>(x??99)-(y??99)).map(p=>`<optgroup label="${p==null?'Otros':'Piso '+p}">${G.get(p).map(c=>`<option value="${c.id}"${f.cat===c.id?' selected':''}>${esc(c.nombre)}</option>`).join('')}</optgroup>`).join('')})()}</select><p class="note" id="fcinfo" aria-live="polite" hidden style="margin:8px 0 0;padding:8px 10px;border-radius:8px;background:var(--surface-2,#f6f2f3);line-height:1.5"></p></fieldset>
   <fieldset><legend>Capacidad máxima</legend><input type="number" min="1" id="fcapx" value="${esc(f.capMax)}" placeholder="Sin límite"></fieldset>
   <fieldset><legend>Horario que necesitas</legend><div class="row2"><label class="f">Desde<input type="time" step="900" id="fd" value="${f.desde}"></label><label class="f">Hasta<input type="time" step="900" id="fh" value="${f.hasta}"></label></div></fieldset>
   <fieldset><legend>Características</legend>${sorted(act('caracteristicas')).map(k=>`<label class="chk"><input type="checkbox" value="${k.id}" class="fk"${f.carac.includes(k.id)?' checked':''}> ${esc(k.nombre)}</label>`).join('')||'<span class="note">Sin características configuradas.</span>'}</fieldset>
   <label class="chk"><input type="checkbox" id="fdisp"${f.soloDisp?' checked':''}> Mostrar solo lo que está disponible</label>
   <button class="btn" type="button" id="flimp">Limpiar filtros</button>`;
  const upd=()=>{S.sel=null;closeDrawer();renderGrupos();renderGrid()};
  $('#fq').oninput=e=>{f.q=e.target.value;upd()};
  const setF=v=>{if(!v)return;f.fecha=v;$('#ff').value=v;subOcup(v);upd()};
  $('#ff').onchange=e=>setF(e.target.value);
  $('#fprev').onclick=()=>{const v=addDays(f.fecha,-1);if(v>=hoy())setF(v)};
  $('#fnext').onclick=()=>setF(addDays(f.fecha,1));
  $('#fu').onchange=e=>{f.ubic=e.target.value;upd()};
  $('#fcap').oninput=e=>{f.capMin=e.target.value;upd()};
  const infoCat=()=>{const el=$('#fcinfo'),cx=$('#fcapx');if(!el)return;const rs=act('recursos').filter(r=>r.categoriaId===f.cat);
    if(!f.cat||!rs.length){el.hidden=true;el.innerHTML='';cx.placeholder='Sin límite';cx.removeAttribute('max');return}
    const dur=Math.max(...rs.map(r=>r.duracionMaxMin||120)),cap=Math.max(...rs.map(r=>r.capacidad||1));
    el.hidden=false;el.innerHTML=`<b>Tiempo de reserva:</b> hasta ${fmtDur(dur)}<br><b>Capacidad:</b> hasta ${cap} ${cap===1?'persona':'personas'}`;
    cx.placeholder=`Hasta ${cap}`;cx.max=cap;
    if(f.desde){const d=toMin(f.desde),h=toMin(f.hasta);if(h==null||h<=d||h-d>dur){f.hasta=hm(d+dur);$('#fh').value=f.hasta}}};
  $('#fc').onchange=e=>{f.cat=e.target.value;infoCat();upd()};
  infoCat();
  $('#fcapx').oninput=e=>{f.capMax=e.target.value;upd()};
  $('#fd').onchange=e=>{f.desde=e.target.value;infoCat();upd()};
  $('#fh').onchange=e=>{f.hasta=e.target.value;const rs=act('recursos').filter(r=>r.categoriaId===f.cat);if(f.cat&&rs.length&&f.desde){const dur=Math.max(...rs.map(r=>r.duracionMaxMin||120));if(toMin(f.hasta)-toMin(f.desde)>dur){f.hasta=hm(toMin(f.desde)+dur);e.target.value=f.hasta;toast(`Este tipo de espacio se reserva por máximo ${fmtDur(dur)}.`)}}upd()};
  $$('.fk').forEach(x=>x.onchange=()=>{f.carac=$$('.fk:checked').map(y=>y.value);upd()});
  $('#fdisp').onchange=e=>{f.soloDisp=e.target.checked;upd()};
  $('#flimp').onclick=()=>{Object.assign(f,{q:'',ubic:'',grupo:'',cat:'',capMin:'',capMax:'',desde:'',hasta:'',carac:[],soloDisp:false});sigF='';renderFiltros();upd()};
}
function renderGrupos(){
  const el=$('#grupos');if(!el)return;
  const gs=sorted(act('grupos'));const base=S.f.grupo;
  const cnt=gid=>{const keep=S.f.grupo,kc=S.f.cat;S.f.grupo=gid;if(gid)S.f.cat=act('categorias').some(c=>c.id===kc&&c.grupoId===gid)?kc:'';const n=filtrados().length;S.f.grupo=keep;S.f.cat=kc;return n};
  el.innerHTML=`<button type="button" data-g="" aria-pressed="${!base}">${ico('punto')}<span><b>Todo</b><small>Todos los recursos</small></span><span class="n">${cnt('')}</span></button>`+
   gs.map(g=>`<button type="button" data-g="${g.id}" aria-pressed="${base===g.id}">${ico(g.icono)}<span><b>${esc(g.nombre)}</b><small>${esc(g.descripcion||'')}</small></span><span class="n">${cnt(g.id)}</span></button>`).join('');
  $$('button',el).forEach(b=>b.onclick=()=>{S.f.grupo=b.dataset.g;S.f.cat='';S.sel=null;closeDrawer();sigF='';renderFiltros();renderGrupos();renderGrid()});
}
function renderGrid(target='#grid',staff=false){
  const el=$(target);if(!el)return;
  const sx=el.querySelector('.scroll')?.scrollLeft||0;
  const fecha=S.f.fecha;const recs=staff?sorted(C('recursos').filter(r=>r.activo!==false),'codigo'):filtrados();
  const t=$('#gt');if(t&&!staff)t.textContent=`Disponibilidad para el ${fLarga(fecha)}`;
  if(!S.loaded.recursos&&!recs.length){el.innerHTML='<p class="note">Consultando la disponibilidad…</p>';return}
  if(!C('recursos').length){el.innerHTML=`<div class="empty"><b>Aún no hay recursos configurados</b>${isStaff()?'Créalos desde Administración, en Espacios, puestos y equipos.':'El equipo CRAI todavía no ha publicado espacios para reservar.'}</div>`;return}
  if(!recs.length){el.innerHTML=`<div class="empty"><b>Ningún recurso cumple estos filtros</b>Ajusta la capacidad, el horario o retira alguna característica.</div>`;return}
  const I=S.f.intervalo;
  let a=Math.min(...recs.map(ap)),b=Math.max(...recs.map(ci));
  const fd=toMin(S.f.desde),fh=toMin(S.f.hasta);if(!staff&&fd!=null&&fd>a)a=fd-fd%I;if(!staff&&fh!=null&&fh<b)b=fh;
  a=a-a%I;const cols=[];for(let m=a;m<b;m+=I)cols.push(m);
  const sel=S.sel&&S.sel.fecha===fecha?S.sel:null;
  const head=`<div class="grow ghead"><div class="gres">Recurso</div><div class="cells">${cols.map(m=>`<div class="th${m%60?' min':''}">${m%60===0||I===60?hm(m):''}</div>`).join('')}</div></div>`;
  const rows=recs.map(r=>{const{c,u}=recInfo(r);
    const feats=(r.caracteristicas||[]).map(id=>get('caracteristicas',id)).filter(Boolean).slice(0,5).map(k=>`<span title="${esc(k.nombre)}">${ico(k.icono,k.nombre)}</span>`).join('');
    const cells=cols.map(m=>{const s=stCell(r,fecha,m,I);const inSel=sel&&sel.recursoId===r.id&&m>=sel.ini&&m<sel.fin;
      const lbl=`${r.nombre}, ${hm(m)} a ${hm(m+I)}, ${{ok:'disponible',pend:'pendiente de aprobación',res:'reservado',blk:'bloqueado',mnt:'en mantenimiento',na:'no disponible',past:'hora pasada'}[s.st]}`;
      const dis=staff?!s.rid&&s.st!=='ok':s.st!=='ok';
      return`<button class="c c-${s.st}${inSel?' sel':''}${inSel&&m===sel.ini?' a':''}${inSel&&m+I>=sel.fin?' z':''}" data-r="${r.id}" data-m="${m}"${s.rid?` data-rid="${esc(s.rid)}"`:''} aria-label="${esc(lbl)}" title="${esc(lbl)}"${dis?' disabled':''}></button>`}).join('');
    return`<div class="grow"><button class="gres" data-ficha="${r.id}" type="button"><b>${esc(r.nombre)} ${r.demo?'<span class="demo">Demo</span>':''}</b><small><span>${esc(c?.nombre||'')}</span><span>${esc(u?.nombre||'')}</span><span>${r.capacidad||1} ${(r.capacidad||1)>1?'personas':'persona'}</span></small><span class="feat">${feats}</span></button><div class="cells">${cells}</div></div>`}).join('');
  el.innerHTML=`<div class="scroll"><div class="grid" style="--n:${cols.length}">${head}${rows}</div></div>`;
  el.querySelector('.scroll').scrollLeft=sx;
  $$('[data-ficha]',el).forEach(b=>b.onclick=()=>ficha(b.dataset.ficha));
  $$('.c:not([disabled])',el).forEach(b=>b.onclick=()=>{if(staff&&b.dataset.rid)return detalleStaff(b.dataset.rid);clickCell(b.dataset.r,+b.dataset.m)});
}
function clickCell(rid,m){
  const r=get('recursos',rid);const I=S.f.intervalo;const fecha=S.f.fecha;const s=S.sel;
  if(s&&s.recursoId===rid&&s.fecha===fecha&&m>=s.ini&&rangeFree(r,fecha,s.ini,m+I)){
    if(m===s.ini&&s.fin===m+I)S.sel=null;else s.fin=m+I;
  }else S.sel={recursoId:rid,fecha,ini:m,fin:m+I};
  renderGrid();S.sel?openDrawer():closeDrawer();
}

/* ---------- ficha del recurso ---------- */
function ficha(id){
  const r=get('recursos',id);if(!r)return;const{c,g,u}=recInfo(r);
  const feats=(r.caracteristicas||[]).map(k=>get('caracteristicas',k)).filter(Boolean);
  const d=$('#dlg');d.innerHTML=`<form method="dialog"><div class="dh"><div><h3>${esc(r.nombre)}</h3><p>${esc(r.codigo)} · ${esc(c?.nombre||'')} · ${esc(g?.nombre||'')}</p></div><button class="btn sm x" value="x">Cerrar</button></div>
   <div class="db">${r.fotoAssetId?`<img src="/_blob/${esc(r.fotoAssetId)}" alt="Fotografía de ${esc(r.nombre)}" style="border-radius:8px;max-height:260px;object-fit:cover">`:''}
   ${r.descripcion?`<p style="margin:0">${esc(r.descripcion)}</p>`:''}
   <dl class="kv"><dt>Ubicación</dt><dd>${esc(u?.nombre||'')}${u?` (piso ${esc(u.piso)})`:''}</dd><dt>Capacidad</dt><dd>${r.capacidad||1}</dd>
   <dt>Horario</dt><dd>${hm(ap(r))} a ${hm(ci(r))}, ${dias(r).map(x=>DIAS[x]).join(', ')}</dd>
   <dt>Tiempo de reserva</dt><dd>Hasta ${fmtDur(r.duracionMaxMin||120)} (mínimo ${fmtDur(r.duracionMinMin||BASE)})</dd>
   <dt>Anticipación</dt><dd>Hasta ${r.anticipacionDias??7} días</dd>
   <dt>Aprobación</dt><dd>${r.requiereAprobacion?'Requiere autorización del personal CRAI':'Confirmación inmediata'}</dd>
   <dt>Estado</dt><dd>${{activo:'Disponible para reserva',mantenimiento:'En mantenimiento',fuera_servicio:'Fuera de servicio'}[r.estado||'activo']}</dd>
   ${r.responsable?`<dt>Responsable</dt><dd>${esc(r.responsable)}</dd>`:''}
   ${r.marca||r.modelo?`<dt>Equipo</dt><dd>${esc([r.marca,r.modelo,r.serie&&('Serie '+r.serie)].filter(Boolean).join(' · '))}</dd>`:''}</dl>
   ${feats.length?`<div><p class="sec">Características</p><ul class="legend" style="margin-top:8px">${feats.map(k=>`<li><span class="feat">${ico(k.icono)}</span>${esc(k.nombre)}</li>`).join('')}</ul></div>`:''}
   ${r.equipamiento?`<div><p class="sec">Equipamiento</p><p style="margin:6px 0 0">${esc(r.equipamiento)}</p></div>`:''}
   ${r.reglas?`<div><p class="sec">Reglas de uso</p><p style="margin:6px 0 0;white-space:pre-line">${esc(r.reglas)}</p></div>`:''}
   </div></form>`;
  d.showModal();
}

/* ---------- reserva ---------- */
function closeDrawer(){const d=$('#drawer');d.hidden=true;d.innerHTML=''}
function camposDe(r){const{c,g}=recInfo(r);return[...(g?.campos||[]),...(c?.campos||[])]}
function campoHTML(f,pref='x_'){
  const id=pref+f.id,req=f.requerido?' required':'',l=`${esc(f.label)}${f.requerido?' *':''}`;
  if(f.tipo==='area')return`<label class="f">${l}<textarea id="${id}"${req}></textarea></label>`;
  if(f.tipo==='numero')return`<label class="f">${l}<input type="number" id="${id}"${req}></label>`;
  if(f.tipo==='opciones')return`<label class="f">${l}<select id="${id}"${req}><option value="">Selecciona</option>${(f.opciones||[]).map(o=>`<option>${esc(o)}</option>`).join('')}</select></label>`;
  if(f.tipo==='casilla')return`<label class="chk"><input type="checkbox" id="${id}"> ${esc(f.label)}</label>`;
  return`<label class="f">${l}<input type="text" id="${id}"${req}></label>`;
}
function openDrawer(){
  const s=S.sel;const r=get('recursos',s.recursoId);if(!r)return;const{c,g,u}=recInfo(r);const d=$('#drawer');
  if(!S.uid||S.writeBlocked){d.hidden=false;d.innerHTML=`<div class="dh"><div><h3>${esc(r.nombre)}</h3></div><button class="btn sm x" id="dx">Cerrar</button></div><div class="db"><p>Tu acceso actual permite consultar la disponibilidad, pero no crear reservas. Pide acceso de participante al equipo CRAI.</p></div>`;$('#dx').onclick=()=>{S.sel=null;closeDrawer();renderGrid()};return}
  if(d.dataset.r===r.id&&!d.hidden&&$('#tIni')){syncTimes();return}
  d.dataset.r=r.id;
  const p=S.perfil||{};const tipos=sorted(act('tiposUsuario'));const mot=cfg().motivos||[];
  d.hidden=false;
  d.innerHTML=`<div class="dh"><div><h3>${esc(r.nombre)}</h3><p>${esc(c?.nombre||'')} · ${esc(u?.nombre||'')} · Capacidad ${r.capacidad||1}</p></div><button class="btn sm x" id="dx" type="button">Cerrar</button></div>
  <form class="db" id="rform" novalidate>
   <div class="timepick"><label class="f">Inicio<select id="tIni"></select></label><label class="f">Finalización<select id="tFin"></select></label>
   <p class="note" style="grid-column:1/-1;margin:0" id="tInfo"></p></div>
   <div id="rerr"></div>
   <p class="sec">Tus datos</p>
   <label class="f">Nombre completo *<input type="text" id="pNom" value="${esc(p.nombre||'')}" autocomplete="name" required></label>
   <div class="row2"><label class="f">Identificación (sin puntos) *<input type="text" id="pCod" inputmode="numeric" autocomplete="off" data-ident value="${esc(p.codigo||'')}" required></label>
   <label class="f">Tipo de usuario *<select id="pTipo" required><option value="">Selecciona</option>${tipos.map(t=>`<option value="${t.id}"${p.tipoUsuarioId===t.id?' selected':''}>${esc(t.nombre)}</option>`).join('')}</select></label></div>
   <label class="f">Correo electrónico *<input type="email" id="pMail" value="${esc(p.correo||'')}" autocomplete="email" required></label>
   <label class="f">Programa académico o dependencia *<input type="text" id="pProg" data-prog value="${esc(p.programa||'')}" required></label>
   <p class="sec">Sobre la reserva</p>
   <div class="row2"><label class="f">${(r.capacidad||1)>1?`Personas que usarán la sala, incluyéndote (1 a ${r.capacidad}) *`:'Número de personas *'}<input type="number" id="rPers" min="1" max="${r.capacidad||1}" step="1" value="1" required></label>
   <label class="f">Motivo *<select id="rMot" required><option value="">Selecciona</option>${mot.map(m=>`<option>${esc(m)}</option>`).join('')}<option>Otro</option></select></label></div>
   ${camposDe(r).map(f=>campoHTML(f)).join('')}
   <label class="f">Observaciones<textarea id="rObs"></textarea></label>
   <label class="chk"><input type="checkbox" id="pSave" checked> Recordar mis datos para próximas reservas</label>
   <label class="chk"><input type="checkbox" id="pLey" required> Autorizo el tratamiento de mis datos personales para gestionar esta reserva, conforme a la Ley 1581 de 2012 y la política de tratamiento de datos de la UAO. *</label>
  </form>
  <div class="df"><span class="msg" id="dmsg">${r.requiereAprobacion?'Este recurso requiere aprobación del personal CRAI.':'La reserva se confirma de inmediato.'}</span><button class="btn pri" id="rgo" type="button">${r.requiereAprobacion?'Enviar solicitud':'Confirmar reserva'}</button></div>`;
  $('#dx').onclick=()=>{S.sel=null;closeDrawer();renderGrid()};
  $('#tIni').onchange=()=>{const a=+$('#tIni').value;S.sel.ini=a;if(S.sel.fin<=a)S.sel.fin=a+S.f.intervalo;syncTimes(true)};
  $('#tFin').onchange=()=>{S.sel.fin=+$('#tFin').value;syncTimes(true)};
  $('#rgo').onclick=crearReserva;
  syncTimes();
}
function syncTimes(regrid){
  const s=S.sel;if(!s)return;const r=get('recursos',s.recursoId);const opts=[];
  for(let m=ap(r);m<ci(r);m+=BASE)opts.push(m);
  $('#tIni').innerHTML=opts.map(m=>`<option value="${m}"${m===s.ini?' selected':''}>${hm(m)}</option>`).join('');
  $('#tFin').innerHTML=opts.map(m=>m+BASE).filter(m=>m>s.ini).map(m=>`<option value="${m}"${m===s.fin?' selected':''}>${hm(m)}</option>`).join('');
  if(regrid)renderGrid();updDrawerStatus();
}
function updDrawerStatus(){
  const s=S.sel,el=$('#tInfo');if(!s||!el)return;const r=get('recursos',s.recursoId);if(!r)return;
  const libre=rangeFree(r,s.fecha,s.ini,s.fin);
  el.innerHTML=`${esc(fLarga(s.fecha))}, ${hm(s.ini)} a ${hm(s.fin)} (${s.fin-s.ini} min). <b style="color:${libre?'var(--ok)':'var(--blk)'}">${libre?'Horario libre':'Este horario ya no está libre'}</b>`;
}
function validar(r,s,p,pers){
  const e=[],c=cfg(),dur=s.fin-s.ini,t=get('tiposUsuario',p.tipoUsuarioId);
  if(!p.nombre||p.nombre.length<3)e.push('Escribe tu nombre completo.');
  if(!p.codigo)e.push('Escribe tu código o identificación institucional.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.correo||''))e.push('Revisa el correo electrónico.');
  if(!t)e.push('Selecciona tu tipo de usuario.');
  if(!p.programa)e.push('Indica tu programa académico o dependencia.');
  if(r.estado&&r.estado!=='activo')e.push('El recurso no está disponible para reservas en este momento.');
  if(s.fecha<hoy()||(s.fecha===hoy()&&s.ini<nowMin()))e.push('El horario elegido ya pasó.');
  const ant=Math.min(r.anticipacionDias??7,t?.anticipacionDias??99);
  if(s.fecha>addDays(hoy(),ant))e.push(`Este recurso se puede reservar con máximo ${ant} días de anticipación.`);
  if(!dias(r).includes(dow(s.fecha)))e.push('El recurso no presta servicio ese día.');
  if(s.ini<ap(r)||s.fin>ci(r))e.push(`El horario debe estar entre ${hm(ap(r))} y ${hm(ci(r))}.`);
  if(dur<(r.duracionMinMin||BASE))e.push(`La duración mínima es de ${r.duracionMinMin} minutos.`);
  if(dur>(r.duracionMaxMin||120))e.push(`Este espacio se reserva por máximo ${fmtDur(r.duracionMaxMin||120)}.`);
  if(!(pers>=1)||!Number.isInteger(pers))e.push('Indica el número de personas con un número entero.');else if(pers>(r.capacidad||1))e.push(`Esta sala tiene capacidad para ${r.capacidad||1} personas: no se puede reservar para ${pers}.`);
  const mias=Object.values(S.mis).filter(x=>ACTIVAS.includes(x.estado));
  if(t){
    const dia=mias.filter(x=>x.fecha===s.fecha).length;if(dia>=(t.maxDia??2))e.push(`Alcanzaste el máximo de ${t.maxDia} reservas por día para tu tipo de usuario.`);
    const sem=mias.filter(x=>lunes(x.fecha)===lunes(s.fecha)).length;if(sem>=(t.maxSemana??6))e.push(`Alcanzaste el máximo de ${t.maxSemana} reservas por semana.`);
  }
  const gap=c.entreReservasMin||0;
  if(mias.some(x=>x.fecha===s.fecha&&x.ini<s.fin+gap&&s.ini<x.fin+gap))e.push(gap?`Debe haber al menos ${gap} minutos entre tus reservas.`:'Ya tienes otra reserva que se cruza con ese horario.');
  if(!rangeFree(r,s.fecha,s.ini,s.fin))e.push('Ese horario ya está ocupado. Elige otra franja.');
  return e;
}
function showErr(list){$('#rerr').innerHTML=list.length?`<div class="err" role="alert"><b>Revisa lo siguiente</b><ul>${list.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'';if(list.length)$('#rerr').scrollIntoView({block:'nearest'})}

/* operaciones atómicas sobre la ocupación (lease cooperativo + verificación) */
async function withLease(ref,fn){
  for(let i=0;i<10;i++){
    const r=await ref.acquire({holder:TAB,ttlMs:1200});
    if(r.acquired)return await fn();
    const until=Date.parse(r.expiresAt||'')||Date.now()+600;
    await sleep(Math.min(1600,Math.max(150,until-Date.now()))+Math.random()*200);
  }
  throw new Error('El recurso está recibiendo otras solicitudes en este momento. Intenta de nuevo en unos segundos.');
}
async function opOcup(recursoId,fecha,mut){
  const ref=S.db.doc(`ocupacion/${recursoId}__${fecha}`);
  return withLease(ref,async()=>{
    const snap=await ref.get();const body=snap.exists?snap.data():{};const slots=body.slots||{};
    const patch=mut(slots);if(!patch||!Object.keys(patch).length)return;
    if(snap.exists&&body.recursoId)await ref.update({slots:patch});
    else{const full={...slots};for(const k in patch)full[k]=patch[k];await ref.set({recursoId,fecha,slots:full})}
  });
}
class Conflicto extends Error{}
const claim=(rec,fecha,a,b,rid,estado)=>opOcup(rec,fecha,slots=>{const ks=keysRange(a,b);if(ks.some(k=>slots[k]&&slots[k].rid&&slots[k].rid!==rid))throw new Conflicto('Otra persona acaba de reservar ese horario. Elige otra franja.');return Object.fromEntries(ks.map(k=>[k,{rid,estado}]))});
const release=(rec,fecha,rid,desde=0)=>opOcup(rec,fecha,slots=>{const p={};for(const k in slots)if(slots[k]&&slots[k].rid===rid&&toMin(k.slice(0,2)+':'+k.slice(2))>=desde)p[k]=null;return p});
const restate=(rec,fecha,rid,estado)=>opOcup(rec,fecha,slots=>{const p={};for(const k in slots)if(slots[k]&&slots[k].rid===rid)p[k]={rid,estado};return p});
async function putItem(uid,code,item){
  const ref=S.db.doc('reservas/'+uid);const s=await ref.get();
  if(s.exists)await ref.update({items:{[code]:item}});else await ref.set({items:{[code]:item}});
}
async function patchItem(uid,code,patch,accion){
  const cur=(uid===S.uid?S.mis[code]:S.todas[uid]?.[code])||{};
  const historial=[...(cur.historial||[]),{t:new Date().toISOString(),accion,por:S.uid===uid?'usuario':ROLN[rol()]}];
  await S.db.doc('reservas/'+uid).update({items:{[code]:{...patch,historial}}});
}
async function audit(accion,detalle){
  if(!S.edit)return;const f=hoy();const ref=S.db.doc('auditoria/'+f);const id=Date.now().toString(36)+rnd(4);
  const e={t:new Date().toISOString(),uid:S.uid,rol:rol(),accion,detalle:String(detalle).slice(0,400)};
  try{await ref.update({entradas:{[id]:e}})}catch(_){try{await ref.set({fecha:f,entradas:{[id]:e}})}catch(err){console.warn(err)}}
}
async function crearReserva(){
  if(S.busy)return;const s=S.sel;const r=get('recursos',s.recursoId);
  const p={nombre:$('#pNom').value.trim(),codigo:$('#pCod').value.trim(),correo:$('#pMail').value.trim(),tipoUsuarioId:$('#pTipo').value,programa:$('#pProg').value.trim()};
  const pers=+$('#rPers').value;const motivo=$('#rMot').value;
  const errs=validar(r,s,p,pers);if(!motivo)errs.push('Selecciona el motivo de la reserva.');
  const extra={};for(const f of camposDe(r)){const el=$('#x_'+f.id);const v=f.tipo==='casilla'?el.checked:el.value.trim();if(f.requerido&&!v)errs.push(`Completa el campo ${f.label}.`);extra[f.id]=v}
  if(!$('#pLey').checked)errs.push('Debes autorizar el tratamiento de datos personales.');
  showErr(errs);if(errs.length)return;
  S.busy=true;const btn=$('#rgo');btn.disabled=true;btn.textContent='Reservando…';
  const code='CR-'+s.fecha.slice(2).replace(/-/g,'')+'-'+rnd(5).toUpperCase();
  const estado=r.requiereAprobacion?'pendiente':'confirmada';
  try{
    await claim(r.id,s.fecha,s.ini,s.fin,code,estado==='pendiente'?'pendiente':'reservado');
    const item={codigo:code,uid:S.uid,recursoId:r.id,fecha:s.fecha,ini:s.ini,fin:s.fin,personas:pers,estado,creada:new Date().toISOString(),
      datos:{...p,motivo,observaciones:$('#rObs').value.trim()},extra,historial:[{t:new Date().toISOString(),accion:estado==='pendiente'?'Solicitud recibida':'Reserva confirmada',por:'usuario'}]};
    try{await putItem(S.uid,code,item)}catch(e){await release(r.id,s.fecha,code).catch(()=>{});throw e}
    if($('#pSave').checked){try{await S.db.doc('perfiles/'+S.uid).set({...p,actualizado:new Date().toISOString()})}catch(_){}}
    S.mis[code]=item;confirmacion(item);S.sel=null;renderGrid();
  }catch(e){
    showErr([e instanceof Conflicto?e.message:(e.code==='invalid_argument'?'Tu acceso no permite guardar reservas. Pide acceso de participante al equipo CRAI.':(e.message||'No fue posible guardar la reserva. Intenta de nuevo.'))]);
    btn.disabled=false;btn.textContent=r.requiereAprobacion?'Enviar solicitud':'Confirmar reserva';
  }finally{S.busy=false}
}
function correoEstado(){const e=cfg().correo?.estado;return e==='activo'?'Se enviará una copia a tu correo.':'El envío de correos aún no está activo en la plataforma: guarda este código o consúltalo en Mis reservas.'}
function confirmacion(it){
  const r=get('recursos',it.recursoId);const{u}=recInfo(r);const d=$('#drawer');d.dataset.r='';
  d.innerHTML=`<div class="dh"><div><h3>${it.estado==='pendiente'?'Solicitud recibida':'Reserva confirmada'}</h3><p>${esc(r.nombre)}</p></div><button class="btn sm x" id="dx" type="button">Cerrar</button></div>
  <div class="db"><div class="okbox"><p style="margin:0 0 4px" class="note">Código de reserva</p><div class="code">${esc(it.codigo)}</div></div>
  <dl class="kv"><dt>Espacio</dt><dd>${esc(r.nombre)} (${esc(r.codigo)})</dd><dt>Fecha</dt><dd>${esc(fLarga(it.fecha))}</dd><dt>Horario</dt><dd>${hm(it.ini)} a ${hm(it.fin)}</dd><dt>Ubicación</dt><dd>${esc(u?.nombre||'')}</dd><dt>Estado</dt><dd><span class="st st-${it.estado}">${ESTADOS[it.estado]}</span></dd></dl>
  ${it.estado==='confirmada'?`<div><p class="sec">Presenta este QR al llegar</p><div class="qr" id="cqr" style="margin-top:8px"></div><p class="note">Tienes ${cfg().toleranciaMin} minutos de tolerancia desde la hora de inicio; después, el espacio se libera y se registra la inasistencia.</p></div>`:'<p class="note">El personal CRAI revisará tu solicitud. Verás el cambio de estado en Mis reservas.</p>'}
  ${r.reglas?`<div><p class="sec">Instrucciones de uso</p><p style="white-space:pre-line;margin:6px 0 0">${esc(r.reglas)}</p></div>`:''}
  <p class="note">${correoEstado()}</p></div>
  <div class="df"><a class="btn pri" href="#mis-reservas">Ver mis reservas</a></div>`;
  $('#dx').onclick=closeDrawer;if(it.estado==='confirmada')qr($('#cqr'),it.codigo);
}
function qr(el,text){if(!el)return;el.innerHTML='';if(window.QRCode)new QRCode(el,{text,width:132,height:132,colorDark:'#000000',colorLight:'#ffffff'});else el.textContent=text}

/* ---------- mis reservas ---------- */
function renderMis(){
  const el=$('#mislist');if(!el)return;
  const items=Object.values(S.mis).sort((a,b)=>(b.fecha+key(b.ini)).localeCompare(a.fecha+key(a.ini)));
  const prox=items.filter(x=>ACTIVAS.includes(x.estado)),hist=items.filter(x=>!ACTIVAS.includes(x.estado));
  const row=x=>{const r=get('recursos',x.recursoId)||{nombre:'Recurso retirado'};const{u}=r.id?recInfo(r):{};
    const lim=cfg().cancelacionMinAntes||0;const startMs=parseD(x.fecha).getTime()+x.ini*60000;const puede=['pendiente','confirmada'].includes(x.estado)&&Date.now()<startMs-lim*60000;
    return`<article class="ritem" data-code="${esc(x.codigo)}"><div class="when">${esc(fCorta(x.fecha))}<small>${hm(x.ini)} a ${hm(x.fin)}</small></div>
     <div><h3>${esc(r.nombre)}</h3><p>${esc(u?.nombre||'')} · Código ${esc(x.codigo)}</p><p><span class="st st-${x.estado}">${ESTADOS[x.estado]||x.estado}</span>${x.motivoRechazo?` ${esc(x.motivoRechazo)}`:''}</p>
     ${x.estado==='confirmada'&&r.reglas?`<p style="white-space:pre-line">${esc(r.reglas)}</p>`:''}</div>
     <div class="acts">${x.estado==='confirmada'?`<div class="qr" data-qr="${esc(x.codigo)}"></div>`:''}
     ${puede?`<button class="btn sm dan" data-cancel="${esc(x.codigo)}">Cancelar reserva</button>`:(ACTIVAS.includes(x.estado)&&x.estado!=='en_curso'?`<span class="note">Ya no se puede cancelar (límite: ${lim} min antes)</span>`:'')}</div></article>`};
  el.innerHTML=`<h2 style="font-size:18px;margin:0 0 8px">Próximas y en curso</h2>${prox.length?`<div class="rlist">${prox.map(row).join('')}</div>`:`<div class="empty"><b>No tienes reservas activas</b><a class="btn pri" href="#inicio" style="margin-top:10px">Buscar un espacio</a></div>`}
   <h2 style="font-size:18px;margin:28px 0 8px">Historial</h2>${hist.length?`<div class="rlist">${hist.map(row).join('')}</div>`:'<p class="note">Aún no hay reservas finalizadas o canceladas.</p>'}`;
  $$('[data-qr]',el).forEach(q=>qr(q,q.dataset.qr));
  $$('[data-cancel]',el).forEach(b=>b.onclick=()=>cancelar(b.dataset.cancel,b));
}
async function cancelar(code,btn){
  const x=S.mis[code];if(!x)return;
  if(!await confirmDlg('Cancelar reserva',`¿Cancelar la reserva ${code} del ${fCorta(x.fecha)}, ${hm(x.ini)} a ${hm(x.fin)}? El horario quedará libre para otras personas.`,'Cancelar reserva'))return;
  btn.disabled=true;
  try{await release(x.recursoId,x.fecha,code);await patchItem(S.uid,code,{estado:'cancelada',cancelada:new Date().toISOString()},'Cancelada por el usuario');toast('Reserva cancelada. El horario quedó libre.')}
  catch(e){toast(e.message||'No fue posible cancelar.');btn.disabled=false}
}
function renderPerfilForm(){
  const el=$('#misdatos');if(!el)return;const p=S.perfil||{};
  el.innerHTML=`<form class="panel" id="pf"><h2>Mis datos</h2><p class="note" style="margin-top:-6px">Se usan para completar tus reservas. Solo el equipo CRAI puede verlos.</p>
   <div style="display:flex;flex-direction:column;gap:10px"><label class="f">Nombre completo<input type="text" name="nombre" value="${esc(p.nombre||'')}"></label>
   <label class="f">Identificación (sin puntos)<input type="text" name="codigo" inputmode="numeric" autocomplete="off" data-ident value="${esc(p.codigo||'')}"></label>
   <label class="f">Correo electrónico<input type="email" name="correo" value="${esc(p.correo||'')}"></label>
   <label class="f">Tipo de usuario<select name="tipoUsuarioId"><option value="">Selecciona</option>${sorted(act('tiposUsuario')).map(t=>`<option value="${t.id}"${p.tipoUsuarioId===t.id?' selected':''}>${esc(t.nombre)}</option>`).join('')}</select></label>
   <label class="f">Programa académico o dependencia<input type="text" name="programa" data-prog value="${esc(p.programa||'')}"></label>
   <button class="btn pri" type="submit">Guardar mis datos</button></div></form>`;
  $('#pf').onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));try{await S.db.doc('perfiles/'+S.uid).set({...o,actualizado:new Date().toISOString()});toast('Datos guardados.')}catch(_){toast('No fue posible guardar tus datos con tu nivel de acceso actual.')}};
}
function confirmDlg(title,text,ok,withText){
  return new Promise(res=>{const d=$('#dlg');d.innerHTML=`<form method="dialog"><div class="dh"><div><h3>${esc(title)}</h3></div></div><div class="db"><p style="margin:0">${esc(text)}</p>${withText?`<label class="f">${esc(withText)}<textarea id="cdTxt"></textarea></label>`:''}</div><div class="df"><span class="msg"></span><button class="btn" value="no">Volver</button><button class="btn pri" value="si">${esc(ok)}</button></div></form>`;
    d.onclose=()=>{d.onclose=null;const v=d.returnValue==='si';res(withText?(v?($('#cdTxt')?.value||'').trim()||'':null):v)};d.returnValue='';d.showModal()});
}

/* ---------- administración ---------- */
const ALL=['superadmin','admin','atencion'],AD=['superadmin','admin'],SA=['superadmin'];
const TABS=[['resumen','Resumen general',AD],['calendario','Calendario de reservas',ALL],['solicitudes','Solicitudes pendientes',AD],['reservas','Reservas y asistencia',ALL],['recursos','Espacios, puestos y equipos',AD],['bloqueos','Bloqueos y mantenimiento',AD],['catalogo','Catálogo y formularios',AD],['politicas','Políticas de reserva',SA],['usuarios','Usuarios y roles',SA],['configuracion','Configuración',SA],['auditoria','Auditoría',SA]];
function allItems(){const a=[];for(const[uid,items]of Object.entries(S.todas))for(const x of Object.values(items))a.push({...x,uid:x.uid||uid});return a}
function renderSideNav(){
  const n=$('#snav');if(!n)return;const pend=allItems().filter(x=>x.estado==='pendiente').length;
  const pendC=(S.x?xCasos().filter(c=>c.nuevoCRAI&&(rol()!=='responsable'||c.int.responsableUid===S.uid)).length:0);
  const tabs=TABS.filter(t=>t[2].includes(rol()));const grp=g=>tabs.filter(t=>(t[3]||'res')===g);
  const btn=t=>`<button data-t="${t[0]}" aria-current="${S.tab===t[0]}">${t[1]}${t[0]==='solicitudes'&&pend?`<span class="badge">${pend}</span>`:''}${t[0]==='xcasos'&&pendC?`<span class="badge">${pendC}</span>`:''}</button>`;
  n.innerHTML=(grp('res').length?`<p class="sgh">Reservas</p>${grp('res').map(btn).join('')}`:'')+(grp('exp').length?`<p class="sgh">Experiencia del usuario</p>${grp('exp').map(btn).join('')}`:'');
  $$('button',n).forEach(b=>b.onclick=()=>{S.tab=b.dataset.t;S.x.caseOpen=null;S.x.draft=null;S.x.encRes=null;renderSideNav();renderAdminTools();renderAdminBody();window.scrollTo(0,0)});
}

function renderAdminTools(){
  const el=$('#atools');if(!el)return;const t=S.tab;if(t.startsWith('x'))return xTools(el,t);const T=TABS.find(x=>x[0]===t);
  const head=(lead)=>`<h1>${T[1]}</h1><p class="lead">${lead}</p>`;
  if(t==='resumen'){const d=S.dash;
    el.innerHTML=head('Indicadores calculados en vivo a partir de las reservas registradas. Ajusta el periodo y los filtros; las exportaciones respetan la misma selección.')+
    `<div class="tools"><label class="f">Desde<input type="date" id="dD" value="${d.desde}"></label><label class="f">Hasta<input type="date" id="dH" value="${d.hasta}"></label>
     <label class="f">Periodo rápido<select id="dP"><option value="">Personalizado</option><option value="sem">Semestre actual</option><option value="anio">Año actual</option><option value="30">Últimos 30 días</option></select></label>
     <label class="f">Piso<select id="dPi"><option value="">Todos</option>${[...new Set(C('ubicaciones').map(u=>u.piso))].sort().map(p=>`<option${d.piso==p?' selected':''}>${esc(p)}</option>`).join('')}</select></label>
     <label class="f">Categoría<select id="dC"><option value="">Todas</option>${sorted(C('categorias')).map(c=>`<option value="${c.id}"${d.cat===c.id?' selected':''}>${esc(c.nombre)}</option>`).join('')}</select></label>
     <label class="f">Recurso<select id="dR"><option value="">Todos</option>${sorted(C('recursos'),'codigo').map(r=>`<option value="${r.id}"${d.rec===r.id?' selected':''}>${esc(r.codigo)} ${esc(r.nombre)}</option>`).join('')}</select></label>
     <label class="f">Tipo de usuario<select id="dT"><option value="">Todos</option>${sorted(C('tiposUsuario')).map(c=>`<option value="${c.id}"${d.tipo===c.id?' selected':''}>${esc(c.nombre)}</option>`).join('')}</select></label>
     <label class="f">Agrupar por<select id="dA">${[['dia','Día'],['semana','Semana'],['mes','Mes']].map(([v,l])=>`<option value="${v}"${d.agr===v?' selected':''}>${l}</option>`).join('')}</select></label></div>
     <div class="tools"><label class="chk"><input type="checkbox" id="dPers"${d.pers?' checked':''}> Incluir datos personales en la exportación</label><button class="btn" id="xCsv">Exportar CSV</button><button class="btn" id="xXls">Exportar Excel</button></div>`;
    const bind=(id,k)=>$('#'+id).onchange=e=>{d[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;renderAdminBody()};
    bind('dD','desde');bind('dH','hasta');bind('dPi','piso');bind('dC','cat');bind('dR','rec');bind('dT','tipo');bind('dA','agr');bind('dPers','pers');
    $('#dP').onchange=e=>{const y=new Date().getFullYear(),m=new Date().getMonth();if(e.target.value==='sem'){d.desde=m<6?`${y}-01-01`:`${y}-07-01`;d.hasta=m<6?`${y}-06-30`:`${y}-12-31`}else if(e.target.value==='anio'){d.desde=`${y}-01-01`;d.hasta=`${y}-12-31`}else if(e.target.value==='30'){d.desde=addDays(hoy(),-30);d.hasta=hoy()}$('#dD').value=d.desde;$('#dH').value=d.hasta;renderAdminBody()};
    $('#xCsv').onclick=()=>exportar('csv');$('#xXls').onclick=()=>exportar('xlsx');
  }else if(t==='calendario'){
    el.innerHTML=head('Vista de franjas de todos los recursos activos. Selecciona una franja ocupada para ver quién reservó y gestionarla.')+
    `<div class="tools"><label class="f">Fecha<input type="date" id="cF" value="${S.f.fecha}"></label><label class="f">Intervalo<select id="cI">${[15,30,60].map(v=>`<option value="${v}"${S.f.intervalo===v?' selected':''}>${v} min</option>`).join('')}</select></label></div><ul class="legend">${legend()}</ul><div style="height:10px"></div>`;
    $('#cF').onchange=e=>{if(!e.target.value)return;S.f.fecha=e.target.value;subOcup(S.f.fecha);renderAdminBody()};$('#cI').onchange=e=>{S.f.intervalo=+e.target.value;renderAdminBody()};
  }else if(t==='reservas'){const r=S.res;
    el.innerHTML=head('Valida el código QR o el código de reserva al llegar el usuario, registra entregas y devoluciones de equipos y procesa las inasistencias cuando venza la tolerancia.')+
    `<form class="tools" id="chkForm"><label class="f" style="min-width:240px">Validar reserva, QR o código de barras<input type="text" id="chkCode" placeholder="CR-261125-ABCDE" autocomplete="off"></label><button class="btn pri">Validar</button></form>
     <div id="chkOut"></div>
     <div class="tools"><label class="f" style="min-width:220px">Buscar<input type="search" id="rQ" value="${esc(r.q)}" placeholder="Código de reserva, nombre o identificación"></label><label class="f">Fecha<input type="date" id="rF" value="${r.fecha}"></label>
     <label class="f">Estado<select id="rE"><option value="">Todos</option>${Object.entries(ESTADOS).map(([k,v])=>`<option value="${k}"${r.estado===k?' selected':''}>${v}</option>`).join('')}</select></label>
     <button class="btn" type="button" id="noShow">Procesar inasistencias vencidas</button></div>`;
    $('#chkForm').onsubmit=e=>{e.preventDefault();validarCodigo($('#chkCode').value)};
    $('#rQ').oninput=e=>{r.q=e.target.value;renderAdminBody()};$('#rF').onchange=e=>{r.fecha=e.target.value;renderAdminBody()};$('#rE').onchange=e=>{r.estado=e.target.value;renderAdminBody()};
    $('#noShow').onclick=procesarInasistencias;
  }else if(t==='solicitudes')el.innerHTML=head('Reservas de recursos que requieren autorización. Al aprobar, la franja pasa a reservada; al rechazar, queda libre de inmediato.');
  else if(t==='recursos')el.innerHTML=head('Crea y edita salas, puestos, cubículos y equipos. Un recurso nuevo queda disponible para reserva en cuanto lo guardas activo.')+`<div class="tools"><label class="f">Categoría general<select id="rG"><option value="">Todas</option>${sorted(C('grupos')).map(g=>`<option value="${g.id}">${esc(g.nombre)}</option>`).join('')}</select></label><button class="btn pri" id="newRec">Nuevo recurso</button></div>`;
  else if(t==='bloqueos')el.innerHTML=head('Bloquea un recurso por mantenimiento o por uso institucional. El sistema no permite bloquear sobre reservas existentes: primero gestiona esas reservas.')+`<div class="tools"><button class="btn pri" id="newBlq">Nuevo bloqueo</button></div>`;
  else if(t==='catalogo')el.innerHTML=head('Ubicaciones, categorías, características, tipos de usuario y campos de formulario. Todo lo que ves en la página pública se alimenta de aquí; nada está escrito en el código.');
  else if(t==='politicas')el.innerHTML=head('Reglas generales que aplica el motor de reservas. Las reglas propias de cada recurso (duración, anticipación, aprobación) se editan en su ficha.');
  else if(t==='usuarios')el.innerHTML=head('Asigna roles al equipo CRAI y consulta el historial de cumplimiento de quienes reservan.');
  else if(t==='configuracion')el.innerHTML=head('Identidad institucional, notificaciones e integraciones. Las integraciones se muestran con su estado real.');
  else if(t==='auditoria')el.innerHTML=head('Registro de las acciones administrativas de los últimos 31 días con actividad.');
  if($('#newRec')){$('#newRec').onclick=()=>formCRUD('recursos',null);$('#rG').onchange=e=>{S.recG=e.target.value;renderAdminBody()}}
  if($('#newBlq'))$('#newBlq').onclick=nuevoBloqueo;
}
function renderAdminBody(){
  const el=$('#abody');if(!el)return;renderSideNav();
  const fn={resumen:bResumen,calendario:()=>{el.innerHTML='<div id="sgrid"></div>';renderGrid('#sgrid',true)},solicitudes:bSolicitudes,reservas:bReservas,recursos:bRecursos,bloqueos:bBloqueos,catalogo:bCatalogo,politicas:bPoliticas,usuarios:bUsuarios,configuracion:bConfig,auditoria:bAuditoria}[S.tab];
  fn?fn(el):xBody(el,S.tab);
}
const nomRec=id=>{const r=get('recursos',id);return r?`${r.codigo} ${r.nombre}`:'Recurso retirado'};
const persona=x=>x.datos?.nombre||'';
function tbl(cols,rows,empty='Sin registros.'){return rows.length?`<div class="tbl"><table><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<div class="empty">${empty}</div>`}

/* solicitudes */
function bSolicitudes(el){
  const it=allItems().filter(x=>x.estado==='pendiente').sort((a,b)=>(a.fecha+key(a.ini)).localeCompare(b.fecha+key(b.ini)));
  el.innerHTML=tbl(['Código','Recurso','Fecha y hora','Solicitante','Personas','Motivo y detalle','Acciones'],it.map(x=>[esc(x.codigo),esc(nomRec(x.recursoId)),`${esc(fCorta(x.fecha))}<br>${hm(x.ini)} a ${hm(x.fin)}`,`${esc(persona(x))}<br><span class="note">${esc(get('tiposUsuario',x.datos?.tipoUsuarioId)?.nombre||'')} · ${esc(x.datos?.programa||'')}</span>`,x.personas,`${esc(x.datos?.motivo||'')}${Object.entries(x.extra||{}).filter(([,v])=>v).map(([k,v])=>`<br><span class="note">${esc(k)}: ${esc(v)}</span>`).join('')}`,
    `<div class="acts"><button class="btn sm pri" data-ap="${esc(x.uid)}|${esc(x.codigo)}">Aprobar</button><button class="btn sm dan" data-rj="${esc(x.uid)}|${esc(x.codigo)}">Rechazar</button></div>`]),'No hay solicitudes pendientes.');
  $$('[data-ap]',el).forEach(b=>b.onclick=()=>aprobar(...b.dataset.ap.split('|'),b));
  $$('[data-rj]',el).forEach(b=>b.onclick=()=>rechazar(...b.dataset.rj.split('|'),b));
}
async function aprobar(uid,code,btn){const x=S.todas[uid]?.[code];if(!x)return;btn.disabled=true;
  try{await restate(x.recursoId,x.fecha,code,'reservado');await patchItem(uid,code,{estado:'confirmada'},'Reserva aprobada');await audit('Aprobó reserva',`${code} · ${nomRec(x.recursoId)}`);toast(`Reserva ${code} aprobada.`)}catch(e){toast(e.message||'No fue posible aprobar.');btn.disabled=false}}
async function rechazar(uid,code,btn){const x=S.todas[uid]?.[code];if(!x)return;
  const m=await confirmDlg('Rechazar solicitud',`Se liberará la franja de ${nomRec(x.recursoId)} el ${fCorta(x.fecha)}.`,'Rechazar','Motivo del rechazo (lo verá el usuario)');if(m===null)return;btn.disabled=true;
  try{await release(x.recursoId,x.fecha,code);await patchItem(uid,code,{estado:'rechazada',motivoRechazo:m},'Reserva rechazada');await audit('Rechazó reserva',`${code} · ${m}`);toast(`Solicitud ${code} rechazada.`)}catch(e){toast(e.message||'No fue posible rechazar.');btn.disabled=false}}

/* reservas, check-in, equipos */
const esEquipo=x=>recInfo(get('recursos',x.recursoId)||{}).g?.clase==='equipo';
function accionesReserva(x){
  const id=`${esc(x.uid)}|${esc(x.codigo)}`,eq=esEquipo(x),b=[];
  if(x.estado==='confirmada')b.push(`<button class="btn sm pri" data-ci="${id}">${eq?'Registrar entrega':'Registrar llegada'}</button>`);
  if(x.estado==='en_curso')b.push(`<button class="btn sm" data-co="${id}">${eq?'Registrar devolución':'Registrar salida'}</button>`);
  if(['pendiente','confirmada'].includes(x.estado))b.push(`<button class="btn sm dan" data-cx="${id}">Cancelar</button>`);
  if(x.estado==='inasistencia')b.push(`<button class="btn sm" data-js="${id}">Justificar</button>`);
  b.push(`<button class="btn sm" data-nv="${id}">Novedad</button>`);
  return`<div class="acts">${b.join('')}</div>`;
}
function bindAcciones(el){
  const p=b=>b.split('|');
  $$('[data-ci]',el).forEach(b=>b.onclick=()=>checkIn(...p(b.dataset.ci)));
  $$('[data-co]',el).forEach(b=>b.onclick=()=>checkOut(...p(b.dataset.co)));
  $$('[data-cx]',el).forEach(b=>b.onclick=()=>cancelarStaff(...p(b.dataset.cx)));
  $$('[data-js]',el).forEach(b=>b.onclick=()=>justificar(...p(b.dataset.js)));
  $$('[data-nv]',el).forEach(b=>b.onclick=()=>novedad(...p(b.dataset.nv)));
}
function bReservas(el){
  const r=S.res,q=r.q.trim().toLowerCase();
  const it=allItems().filter(x=>(!r.fecha||x.fecha===r.fecha)&&(!r.estado||x.estado===r.estado)&&(!q||`${x.codigo} ${persona(x)} ${x.datos?.codigo||''}`.toLowerCase().includes(q))).sort((a,b)=>(b.fecha+key(b.ini)).localeCompare(a.fecha+key(a.ini))).slice(0,300);
  el.innerHTML=tbl(['Código','Recurso','Fecha y hora','Usuario','Estado','Registro','Acciones'],it.map(x=>[esc(x.codigo),esc(nomRec(x.recursoId)),`${esc(fCorta(x.fecha))}<br>${hm(x.ini)} a ${hm(x.fin)}`,`${esc(persona(x))}<br><span class="note">${esc(x.datos?.codigo||'')}</span>`,`<span class="st st-${x.estado}">${ESTADOS[x.estado]||x.estado}</span>`,
   `<span class="note">${x.checkin?'Entrada '+fHora(x.checkin.t):''}${x.checkout?'<br>Salida '+fHora(x.checkout.t):''}${x.checkout?.obs?'<br>'+esc(x.checkout.obs):''}${(x.novedades||[]).map(n=>'<br>Novedad: '+esc(n.texto)).join('')}</span>`,accionesReserva(x)]),'No hay reservas con estos criterios.');
  bindAcciones(el);
}
function validarCodigo(raw){
  const code=String(raw||'').trim().toUpperCase();const out=$('#chkOut');const x=allItems().find(i=>i.codigo===code);
  if(!x){out.innerHTML=`<div class="err" role="alert">No existe una reserva con el código ${esc(code)}.</div><div style="height:12px"></div>`;return}
  const start=parseD(x.fecha).getTime()+x.ini*60000,tol=cfg().toleranciaMin||15;const now=Date.now();
  let aviso='';if(x.fecha!==hoy())aviso='La reserva no corresponde a la fecha de hoy.';else if(now<start-30*60000)aviso='Faltan más de 30 minutos para el inicio.';else if(now>start+tol*60000&&x.estado==='confirmada')aviso=`La tolerancia de ${tol} minutos ya venció. Registrar la llegada es una excepción administrativa.`;
  out.innerHTML=`<div class="panel" style="margin-bottom:16px"><dl class="kv"><dt>Código</dt><dd>${esc(x.codigo)}</dd><dt>Recurso</dt><dd>${esc(nomRec(x.recursoId))}</dd><dt>Fecha</dt><dd>${esc(fLarga(x.fecha))}, ${hm(x.ini)} a ${hm(x.fin)}</dd><dt>Usuario</dt><dd>${esc(persona(x))} (${esc(x.datos?.codigo||'')})</dd><dt>Estado</dt><dd><span class="st st-${x.estado}">${ESTADOS[x.estado]}</span></dd></dl>${aviso?`<p class="note" style="color:var(--blk)">${esc(aviso)}</p>`:''}${accionesReserva(x)}</div>`;
  bindAcciones(out);
}
async function checkIn(uid,code){const x=S.todas[uid]?.[code];if(!x||x.estado!=='confirmada')return;const eq=esEquipo(x);
  let asis=null;const rr=get('recursos',x.recursoId);if(!eq&&(rr?.capacidad||1)>1){asis=await numDlg('Registrar llegada',`${nomRec(x.recursoId)}: el usuario declaró ${x.personas} persona(s). ¿Cuántas llegaron?`,rr.capacidad,x.personas);if(asis===null)return}
  const obs=eq?await confirmDlg('Registrar entrega',`Entrega de ${nomRec(x.recursoId)} a ${persona(x)}.`,'Registrar entrega','Estado del equipo al entregarlo'):'';if(obs===null)return;
  try{await patchItem(uid,code,{estado:'en_curso',checkin:{t:new Date().toISOString(),por:S.uid,obs,...(asis!=null?{asistentes:asis}:{})}},eq?'Equipo entregado':'Llegada registrada');await audit(eq?'Registró entrega':'Registró llegada',code);toast(eq?'Entrega registrada.':'Llegada registrada.');$('#chkOut')&&($('#chkOut').innerHTML='')}catch(e){toast(e.message)}}
async function checkOut(uid,code){const x=S.todas[uid]?.[code];if(!x)return;const eq=esEquipo(x);
  const obs=await confirmDlg(eq?'Registrar devolución':'Registrar salida',eq?`Devolución de ${nomRec(x.recursoId)}.`:`Salida de ${nomRec(x.recursoId)}. Las franjas restantes quedarán libres.`,eq?'Registrar devolución':'Registrar salida',eq?'Estado del equipo al recibirlo':'Observaciones');if(obs===null)return;
  try{if(x.fecha===hoy())await release(x.recursoId,x.fecha,code,Math.ceil(nowMin()/BASE)*BASE);await patchItem(uid,code,{estado:'finalizada',checkout:{t:new Date().toISOString(),por:S.uid,obs}},eq?'Equipo devuelto':'Salida registrada');await audit(eq?'Registró devolución':'Registró salida',`${code} ${obs}`);toast('Registro guardado.');$('#chkOut')&&($('#chkOut').innerHTML='')}catch(e){toast(e.message)}}
async function cancelarStaff(uid,code){const x=S.todas[uid]?.[code];if(!x)return;const m=await confirmDlg('Cancelar reserva',`Se liberará ${nomRec(x.recursoId)} el ${fCorta(x.fecha)}, ${hm(x.ini)} a ${hm(x.fin)}.`,'Cancelar reserva','Motivo');if(m===null)return;
  try{await release(x.recursoId,x.fecha,code);await patchItem(uid,code,{estado:'cancelada',motivoRechazo:m},'Cancelada por el CRAI');await audit('Canceló reserva',`${code} ${m}`);toast('Reserva cancelada.')}catch(e){toast(e.message)}}
async function justificar(uid,code){const m=await confirmDlg('Justificar inasistencia','La inasistencia no contará en el historial de cumplimiento del usuario.','Justificar','Motivo de la excepción');if(m===null)return;
  try{await patchItem(uid,code,{estado:'justificada',justificacion:m},'Inasistencia justificada');await audit('Justificó inasistencia',`${code} ${m}`);toast('Excepción registrada.')}catch(e){toast(e.message)}}
async function novedad(uid,code){const x=S.todas[uid]?.[code];const m=await confirmDlg('Reportar novedad',`Reserva ${code}.`,'Guardar novedad','Describe la novedad');if(!m)return;
  try{await patchItem(uid,code,{novedades:[...(x.novedades||[]),{t:new Date().toISOString(),por:S.uid,texto:m}]},'Novedad reportada');await audit('Reportó novedad',`${code} ${m}`);toast('Novedad guardada.')}catch(e){toast(e.message)}}
async function procesarInasistencias(){
  const tol=cfg().toleranciaMin||15,now=Date.now();
  const venc=allItems().filter(x=>x.estado==='confirmada'&&!x.checkin&&now>parseD(x.fecha).getTime()+(x.ini+tol)*60000);
  if(!venc.length){toast(`No hay reservas con la tolerancia de ${tol} minutos vencida.`);return}
  if(!await confirmDlg('Procesar inasistencias',`${venc.length} reserva(s) confirmada(s) superaron la tolerancia de ${tol} minutos sin registro de llegada. Se marcarán como inasistencia y se liberará el tiempo restante.`,'Procesar'))return;
  let n=0;for(const x of venc){try{if(x.fecha===hoy()&&x.fin>nowMin())await release(x.recursoId,x.fecha,x.codigo,Math.ceil(nowMin()/BASE)*BASE);await patchItem(x.uid,x.codigo,{estado:'inasistencia'},`Inasistencia (tolerancia ${tol} min vencida)`);n++}catch(e){console.warn(e)}}
  await audit('Procesó inasistencias',`${n} reservas`);toast(`${n} inasistencia(s) registrada(s) y espacios liberados.`);
}
function detalleStaff(rid){
  const x=allItems().find(i=>i.codigo===rid);const b=get('bloqueos',rid);const d=$('#dlg');
  d.innerHTML=`<form method="dialog"><div class="dh"><div><h3>${x?esc(x.codigo):b?'Bloqueo':'Franja ocupada'}</h3></div><button class="btn sm x" value="x">Cerrar</button></div><div class="db" id="dd">${x?`<dl class="kv"><dt>Recurso</dt><dd>${esc(nomRec(x.recursoId))}</dd><dt>Horario</dt><dd>${esc(fLarga(x.fecha))}, ${hm(x.ini)} a ${hm(x.fin)}</dd><dt>Usuario</dt><dd>${esc(persona(x))} · ${esc(x.datos?.codigo||'')}</dd><dt>Correo</dt><dd>${esc(x.datos?.correo||'')}</dd><dt>Motivo</dt><dd>${esc(x.datos?.motivo||'')}</dd><dt>Personas</dt><dd>${x.personas}</dd><dt>Estado</dt><dd><span class="st st-${x.estado}">${ESTADOS[x.estado]}</span></dd></dl>${accionesReserva(x)}`:b?`<dl class="kv"><dt>Recurso</dt><dd>${esc(nomRec(b.recursoId))}</dd><dt>Tipo</dt><dd>${b.tipo==='mantenimiento'?'Mantenimiento':'Bloqueo institucional'}</dd><dt>Horario</dt><dd>${hm(b.ini)} a ${hm(b.fin)}</dd><dt>Motivo</dt><dd>${esc(b.motivo||'')}</dd></dl>`:'<p>No se encontró el detalle de esta franja.</p>'}</div></form>`;
  d.showModal();if(x){bindAcciones($('#dd'));$$('#dd button').forEach(bt=>bt.addEventListener('click',()=>d.close(),{capture:true}))}
}

/* bloqueos */
function bBloqueos(el){
  const it=C('bloqueos').filter(b=>b.activo!==false).sort((a,b)=>(b.fecha+key(b.ini)).localeCompare(a.fecha+key(a.ini)));
  el.innerHTML=tbl(['Recurso','Fecha','Horario','Tipo','Motivo',''],it.map(b=>[esc(nomRec(b.recursoId)),esc(fCorta(b.fecha)),`${hm(b.ini)} a ${hm(b.fin)}`,b.tipo==='mantenimiento'?'Mantenimiento':'Bloqueo',esc(b.motivo||''),`<button class="btn sm dan" data-rb="${b.id}">Retirar bloqueo</button>`]),'No hay bloqueos vigentes.');
  $$('[data-rb]',el).forEach(x=>x.onclick=async()=>{const b=get('bloqueos',x.dataset.rb);x.disabled=true;try{await release(b.recursoId,b.fecha,b.id);await S.db.doc('bloqueos/'+b.id).update({activo:false,retirado:new Date().toISOString()});await audit('Retiró bloqueo',`${nomRec(b.recursoId)} ${b.fecha}`);toast('Bloqueo retirado.')}catch(e){toast(e.message);x.disabled=false}});
}
function nuevoBloqueo(){
  const fields=[{k:'recursoId',label:'Recurso',type:'select',req:1,options:()=>sorted(C('recursos'),'codigo').map(r=>[r.id,`${r.codigo} ${r.nombre}`])},{k:'tipo',label:'Tipo',type:'select',req:1,options:()=>[['mantenimiento','Mantenimiento'],['bloqueado','Bloqueo institucional']]},
   {k:'fecha',label:'Fecha',type:'date',req:1},{k:'fechaFin',label:'Repetir hasta (opcional)',type:'date'},{k:'ini',label:'Desde',type:'hora',req:1},{k:'fin',label:'Hasta',type:'hora',req:1},{k:'motivo',label:'Motivo',type:'textarea',full:1}];
  openForm('Nuevo bloqueo',fields,{fecha:S.f.fecha,tipo:'mantenimiento'},async v=>{
    if(v.fin<=v.ini)throw new Error('La hora final debe ser posterior a la inicial.');
    const fechas=[];let f=v.fecha;const hasta=v.fechaFin&&v.fechaFin>v.fecha?v.fechaFin:v.fecha;while(f<=hasta&&fechas.length<62){fechas.push(f);f=addDays(f,1)}
    const ok=[];for(const fe of fechas){const id='BLQ-'+Date.now().toString(36)+rnd(4);
      try{await claim(v.recursoId,fe,v.ini-v.ini%BASE,Math.ceil(v.fin/BASE)*BASE,id,v.tipo);await S.db.doc('bloqueos/'+id).set({recursoId:v.recursoId,tipo:v.tipo,fecha:fe,ini:v.ini,fin:v.fin,motivo:v.motivo||'',activo:true,creado:new Date().toISOString(),por:S.uid});ok.push(fe)}
      catch(e){if(e instanceof Conflicto)throw new Error(`Hay reservas el ${fCorta(fe)} en ese horario. Cancélalas o reprográmalas antes de bloquear.${ok.length?` Se bloquearon ${ok.length} día(s) previos.`:''}`);throw e}}
    await audit('Creó bloqueo',`${nomRec(v.recursoId)} ${v.fecha}${fechas.length>1?' a '+hasta:''} ${hm(v.ini)}-${hm(v.fin)} ${v.motivo||''}`);toast(`Bloqueo creado en ${ok.length} día(s).`);
  });
}

/* formularios genéricos */
const camposToText=a=>(a||[]).map(f=>[f.label,f.tipo,f.requerido?'obligatorio':'opcional',(f.opciones||[]).join('; ')].filter((x,i)=>i<3||x).join(' | ')).join('\n');
function textToCampos(t){return String(t||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const[label,tipo='texto',req='',ops='']=l.split('|').map(s=>s.trim());return{id:slug(label),label,tipo:['texto','numero','area','opciones','casilla'].includes(tipo)?tipo:'texto',requerido:/^oblig/i.test(req),opciones:ops?ops.split(';').map(s=>s.trim()).filter(Boolean):[]}})}
function fieldHTML(f,v){
  const id='ff_'+f.k,req=f.req?' required':'',lab=`${esc(f.label)}${f.req?' *':''}`,cls=f.full||['textarea','checks','dias','campos'].includes(f.type)?' class="f full"':' class="f"';
  if(f.type==='textarea'||f.type==='campos')return`<label${cls}>${lab}<textarea id="${id}" name="${f.k}"${req}>${esc(f.type==='campos'?camposToText(v):v??'')}</textarea>${f.help?`<span class="note" style="font-weight:400">${esc(f.help)}</span>`:''}</label>`;
  if(f.type==='select')return`<label${cls}>${lab}<select id="${id}" name="${f.k}"${req}><option value="">Selecciona</option>${f.options().map(([a,b])=>`<option value="${esc(a)}"${String(v??'')===String(a)?' selected':''}>${esc(b)}</option>`).join('')}</select></label>`;
  if(f.type==='toggle')return`<label class="chk${f.full?' full':''}"><input type="checkbox" name="${f.k}"${v?' checked':''}> ${esc(f.label)}</label>`;
  if(f.type==='checks'||f.type==='dias'){const ops=f.type==='dias'?DIAS.map((d,i)=>[i,d]):f.options();return`<fieldset class="full" style="border:0;padding:0;margin:0"><legend class="note" style="font-weight:600">${lab}</legend><div class="checks">${ops.map(([a,b])=>`<label class="chk"><input type="checkbox" name="${f.k}" value="${esc(a)}"${(v||[]).map(String).includes(String(a))?' checked':''}> ${esc(b)}</label>`).join('')}</div></fieldset>`}
  if(f.type==='file')return`<label${cls}>${lab}<input type="file" name="${f.k}" accept="image/*"></label>`;
  const t=f.type==='hora'?'time':f.type;const val=f.type==='hora'?(v!=null&&v!==''?hm(v):''):(v??'');
  return`<label${cls}>${lab}<input type="${t}" name="${f.k}" value="${esc(val)}"${f.type==='hora'?' step="900"':''}${f.min!=null?` min="${f.min}"`:''}${req}></label>`;
}
function readFields(form,fields){
  const o={};for(const f of fields){
    if(f.type==='file')continue;
    if(f.type==='toggle'){o[f.k]=form.elements[f.k].checked;continue}
    if(f.type==='checks'){o[f.k]=$$(`input[name="${f.k}"]:checked`,form).map(x=>x.value);continue}
    if(f.type==='dias'){o[f.k]=$$(`input[name="${f.k}"]:checked`,form).map(x=>+x.value);continue}
    const v=form.elements[f.k].value.trim();
    if(f.type==='number')o[f.k]=v===''?null:+v;else if(f.type==='hora')o[f.k]=toMin(v);else if(f.type==='campos')o[f.k]=textToCampos(v);else if(f.type==='lines')o[f.k]=v.split('\n').map(s=>s.trim()).filter(Boolean);else o[f.k]=v;
    if(f.req&&(o[f.k]===''||o[f.k]==null))throw new Error(`Completa el campo ${f.label}.`);
  }return o;
}
function openForm(title,fields,value,onSave){
  const d=$('#dlg');value=value||{};
  d.innerHTML=`<form id="gform" novalidate><div class="dh"><div><h3>${esc(title)}</h3></div><button class="btn sm x" type="button" id="gx">Cerrar</button></div><div class="db"><div id="gerr"></div><div class="fgrid">${fields.map(f=>f.type==='lines'?`<label class="f full">${esc(f.label)}<textarea name="${f.k}">${esc((value[f.k]||[]).join('\n'))}</textarea></label>`:fieldHTML(f,value[f.k])).join('')}</div></div><div class="df"><span class="msg"></span><button class="btn" type="button" id="gc">Cancelar</button><button class="btn pri" id="gs">Guardar</button></div></form>`;
  $('#gx').onclick=$('#gc').onclick=()=>d.close();
  $('#gform').onsubmit=async e=>{e.preventDefault();const b=$('#gs');b.disabled=true;
    try{const v=readFields(e.target,fields);for(const f of fields.filter(f=>f.type==='file')){const file=e.target.elements[f.k].files[0];if(file){if(!S.assets)throw new Error('Tu acceso no permite subir archivos.');const up=await S.assets.upload(file);v[f.k+'AssetId']=up.id}}await onSave(v);d.close()}
    catch(err){$('#gerr').innerHTML=`<div class="err" role="alert">${esc(err.message||'No fue posible guardar.')}</div>`;b.disabled=false}};
  d.showModal();
}
const CRUD={
 recursos:{t:'recurso',f:()=>[{k:'codigo',label:'Código del recurso',type:'text',req:1},{k:'nombre',label:'Nombre',type:'text',req:1},
  {k:'categoriaId',label:'Categoría',type:'select',req:1,options:()=>sorted(C('categorias')).map(c=>[c.id,`${get('grupos',c.grupoId)?.nombre||''} › ${c.nombre}`])},
  {k:'ubicacionId',label:'Ubicación',type:'select',req:1,options:()=>sorted(C('ubicaciones')).map(u=>[u.id,u.nombre])},
  {k:'capacidad',label:'Capacidad (personas)',type:'number',req:1,min:1},{k:'estado',label:'Estado',type:'select',req:1,options:()=>[['activo','Disponible para reserva'],['mantenimiento','En mantenimiento'],['fuera_servicio','Fuera de servicio']]},
  {k:'descripcion',label:'Descripción',type:'textarea'},{k:'caracteristicas',label:'Características',type:'checks',options:()=>sorted(C('caracteristicas')).map(k=>[k.id,k.nombre])},
  {k:'equipamiento',label:'Equipamiento',type:'textarea'},{k:'aperturaMin',label:'Abre (vacío = horario general)',type:'hora'},{k:'cierreMin',label:'Cierra (vacío = horario general)',type:'hora'},
  {k:'dias',label:'Días habilitados (ninguno = días generales)',type:'dias'},{k:'duracionMinMin',label:'Duración mínima (min)',type:'number',min:15},{k:'duracionMaxMin',label:'Duración máxima (min)',type:'number',min:15},
  {k:'anticipacionDias',label:'Anticipación máxima (días)',type:'number',min:0},{k:'responsable',label:'Responsable del recurso',type:'text'},
  {k:'marca',label:'Marca (equipos)',type:'text'},{k:'modelo',label:'Modelo (equipos)',type:'text'},{k:'serie',label:'Número de serie (equipos)',type:'text'},
  {k:'foto',label:'Fotografía',type:'file'},{k:'reglas',label:'Reglas e instrucciones de uso',type:'textarea'},
  {k:'requiereAprobacion',label:'Requiere aprobación del personal CRAI',type:'toggle',full:1},{k:'activo',label:'Visible para reservas',type:'toggle',full:1}],
  cols:[['Código',r=>esc(r.codigo)],['Nombre',r=>`${esc(r.nombre)} ${r.demo?'<span class="demo">Demo</span>':''}`],['Categoría',r=>esc(get('categorias',r.categoriaId)?.nombre||'')],['Ubicación',r=>esc(get('ubicaciones',r.ubicacionId)?.nombre||'')],['Cap.',r=>r.capacidad],['Estado',r=>`${{activo:'Disponible',mantenimiento:'Mantenimiento',fuera_servicio:'Fuera de servicio'}[r.estado||'activo']}${r.activo===false?' · Oculto':''}${r.requiereAprobacion?' · Con aprobación':''}`]],
  check:(v,id)=>{if(C('recursos').some(r=>r.id!==id&&String(r.codigo).toLowerCase()===String(v.codigo).toLowerCase()))throw new Error('Ya existe un recurso con ese código.');if(v.duracionMinMin&&v.duracionMaxMin&&v.duracionMinMin>v.duracionMaxMin)throw new Error('La duración mínima no puede superar la máxima.')},
  def:{estado:'activo',activo:true,capacidad:1,duracionMinMin:30,duracionMaxMin:120,anticipacionDias:7}},
 ubicaciones:{t:'ubicación',f:()=>[{k:'nombre',label:'Nombre',type:'text',req:1},{k:'piso',label:'Piso',type:'number',req:1},{k:'orden',label:'Orden',type:'number'},{k:'activo',label:'Activa',type:'toggle'}],cols:[['Nombre',x=>esc(x.nombre)],['Piso',x=>esc(x.piso)]],def:{activo:true}},
 grupos:{t:'categoría general',f:()=>[{k:'nombre',label:'Nombre',type:'text',req:1},{k:'descripcion',label:'Descripción corta',type:'text'},{k:'clase',label:'Comportamiento',type:'select',req:1,options:()=>[['espacio','Espacio (llegada y salida)'],['equipo','Equipo (entrega y devolución)'],['evento','Espacio para eventos']]},{k:'icono',label:'Icono',type:'select',options:()=>[['sala','Sala'],['puesto','Puesto'],['equipo','Equipo'],['evento','Evento'],['punto','Genérico']]},{k:'orden',label:'Orden',type:'number'},{k:'campos',label:'Campos adicionales del formulario',type:'campos',help:'Uno por línea: Etiqueta | tipo (texto, numero, area, opciones, casilla) | obligatorio u opcional | opción 1; opción 2'},{k:'activo',label:'Activa',type:'toggle'}],cols:[['Nombre',x=>esc(x.nombre)],['Comportamiento',x=>esc(x.clase)],['Campos',x=>(x.campos||[]).map(c=>esc(c.label)).join(', ')]],def:{activo:true,clase:'espacio',icono:'sala'}},
 categorias:{t:'subcategoría',f:()=>[{k:'nombre',label:'Nombre',type:'text',req:1},{k:'grupoId',label:'Categoría general',type:'select',req:1,options:()=>sorted(C('grupos')).map(g=>[g.id,g.nombre])},{k:'descripcion',label:'Descripción',type:'text'},{k:'campos',label:'Campos adicionales propios',type:'campos',help:'Se suman a los de la categoría general. Mismo formato.'},{k:'activo',label:'Activa',type:'toggle'}],cols:[['Nombre',x=>esc(x.nombre)],['Categoría general',x=>esc(get('grupos',x.grupoId)?.nombre||'')]],def:{activo:true}},
 caracteristicas:{t:'característica',f:()=>[{k:'nombre',label:'Nombre',type:'text',req:1},{k:'icono',label:'Icono',type:'select',options:()=>[['wifi','Wifi'],['pc','Computador'],['tv','Televisor'],['enchufe','Tomas eléctricas'],['hdmi','HDMI'],['av','Audiovisual'],['accesible','Accesibilidad'],['grupo','Trabajo grupal'],['punto','Genérico']]},{k:'activo',label:'Activa',type:'toggle'}],cols:[['Nombre',x=>`<span class="feat">${ico(x.icono)}</span> ${esc(x.nombre)}`]],def:{activo:true,icono:'punto'}},
 tiposUsuario:{t:'tipo de usuario',f:()=>[{k:'nombre',label:'Nombre',type:'text',req:1},{k:'maxDia',label:'Máximo de reservas por día',type:'number',req:1,min:0},{k:'maxSemana',label:'Máximo de reservas por semana',type:'number',req:1,min:0},{k:'anticipacionDias',label:'Anticipación máxima (días)',type:'number',req:1,min:0},{k:'activo',label:'Activo',type:'toggle'}],cols:[['Nombre',x=>esc(x.nombre)],['Por día',x=>x.maxDia],['Por semana',x=>x.maxSemana],['Anticipación',x=>`${x.anticipacionDias} días`]],def:{activo:true,maxDia:2,maxSemana:6,anticipacionDias:7}}
};
function formCRUD(col,id){
  const spec=CRUD[col];const cur=id?get(col,id):null;
  openForm(`${cur?'Editar':'Nuevo'} ${spec.t}`,spec.f(),cur||spec.def,async v=>{
    spec.check&&spec.check(v,id);if('fotoAssetId'in v&&!v.fotoAssetId)delete v.fotoAssetId;
    if(cur){await S.db.doc(col+'/'+id).update(v);await audit(`Editó ${spec.t}`,v.nombre||id)}
    else{await S.db.collection(col).doc().set({...v,eliminado:false,creado:new Date().toISOString()});await audit(`Creó ${spec.t}`,v.nombre)}
    toast('Cambios guardados.');
  });
}
function crudTable(col,rows){
  const spec=CRUD[col];
  return tbl([...spec.cols.map(c=>c[0]),''],rows.map(x=>[...spec.cols.map(c=>c[1](x)),`<div class="acts"><button class="btn sm" data-ed="${col}|${x.id}">Editar</button><button class="btn sm" data-tg="${col}|${x.id}">${x.activo===false?'Activar':'Desactivar'}</button><button class="btn sm dan" data-rm="${col}|${x.id}">Eliminar</button></div>`]),`No hay registros. Crea el primero con el botón superior.`);
}
function bindCrud(el){
  $$('[data-ed]',el).forEach(b=>b.onclick=()=>formCRUD(...b.dataset.ed.split('|')));
  $$('[data-tg]',el).forEach(b=>b.onclick=async()=>{const[c,id]=b.dataset.tg.split('|');const x=get(c,id);try{await S.db.doc(c+'/'+id).update({activo:x.activo===false});await audit(`${x.activo===false?'Activó':'Desactivó'} ${CRUD[c].t}`,x.nombre)}catch(e){toast(e.message)}});
  $$('[data-rm]',el).forEach(b=>b.onclick=async()=>{const[c,id]=b.dataset.rm.split('|');const x=get(c,id);
    if(c==='recursos'&&allItems().some(i=>i.recursoId===id&&ACTIVAS.includes(i.estado)&&i.fecha>=hoy())){toast('Este recurso tiene reservas activas. Cancélalas o desactívalo en su lugar.');return}
    if(!await confirmDlg('Eliminar',`«${x.nombre}» dejará de mostrarse. El historial y las estadísticas que lo usan se conservan.`,'Eliminar'))return;
    try{await S.db.doc(c+'/'+id).update({eliminado:true,activo:false,eliminadoEn:new Date().toISOString()});await audit(`Eliminó ${CRUD[c].t}`,x.nombre);toast('Eliminado.')}catch(e){toast(e.message)}});
}
function bRecursos(el){const g=S.recG||'';const rows=sorted(C('recursos').filter(r=>!g||get('categorias',r.categoriaId)?.grupoId===g),'codigo').sort((a,b)=>String(a.codigo).localeCompare(b.codigo,'es',{numeric:true}));el.innerHTML=crudTable('recursos',rows);bindCrud(el)}
function bCatalogo(el){
  const secs=[['ubicaciones','Ubicaciones y pisos'],['grupos','Categorías generales'],['categorias','Subcategorías (tipos de espacio o recurso)'],['caracteristicas','Características'],['tiposUsuario','Tipos de usuario y cupos']];
  if(rol()!=='superadmin')secs.pop();
  el.innerHTML=secs.map(([c,t])=>`<section class="cat-sec"><header><h2>${t}</h2><button class="btn sm pri" data-new="${c}">Agregar</button></header>${crudTable(c,sorted(C(c)))}</section>`).join('');
  $$('[data-new]',el).forEach(b=>b.onclick=()=>formCRUD(b.dataset.new,null));bindCrud(el);
}
function bPoliticas(el){
  const c=cfg();el.innerHTML=`<div class="panel" style="max-width:760px"><h2>Reglas generales</h2><dl class="kv"><dt>Horario general</dt><dd>${hm(c.aperturaMin)} a ${hm(c.cierreMin)}</dd><dt>Días de servicio</dt><dd>${(c.dias||[]).map(d=>DIAS[d]).join(', ')}</dd><dt>Tolerancia de llegada</dt><dd>${c.toleranciaMin} minutos</dd><dt>Límite para cancelar</dt><dd>${c.cancelacionMinAntes} minutos antes del inicio</dd><dt>Tiempo mínimo entre reservas</dt><dd>${c.entreReservasMin||0} minutos</dd><dt>Motivos</dt><dd>${(c.motivos||[]).map(esc).join(', ')}</dd></dl><p><button class="btn pri" id="edPol">Editar reglas generales</button></p></div>
  <section class="cat-sec" style="margin-top:24px"><header><h2>Restricciones por tipo de usuario</h2><button class="btn sm pri" data-new="tiposUsuario">Agregar</button></header>${crudTable('tiposUsuario',sorted(C('tiposUsuario')))}</section>`;
  $('[data-new]',el).onclick=()=>formCRUD('tiposUsuario',null);bindCrud(el);
  $('#edPol').onclick=()=>openForm('Reglas generales',[{k:'aperturaMin',label:'Apertura',type:'hora',req:1},{k:'cierreMin',label:'Cierre',type:'hora',req:1},{k:'dias',label:'Días de servicio',type:'dias'},
   {k:'toleranciaMin',label:'Tolerancia de llegada',type:'select',req:1,options:()=>[[10,'10 minutos'],[15,'15 minutos'],[20,'20 minutos']]},{k:'cancelacionMinAntes',label:'Cancelar hasta (min antes)',type:'number',req:1,min:0},{k:'entreReservasMin',label:'Tiempo mínimo entre reservas (min)',type:'number',min:0},{k:'motivos',label:'Motivos de reserva (uno por línea)',type:'lines'}],c,
   async v=>{v.toleranciaMin=+v.toleranciaMin;if(v.cierreMin<=v.aperturaMin)throw new Error('El cierre debe ser posterior a la apertura.');await saveCfg(v);await audit('Editó políticas generales',JSON.stringify(v).slice(0,300));toast('Políticas actualizadas.')});
}
async function saveCfg(v){const ref=S.db.doc('cfg/general');if(S.cfg)await ref.update(v);else await ref.set({...cfg(),...v})}
async function bUsuarios(el){
  const roles=S.col.roles.filter(r=>r.rol);const ids=roles.map(r=>r.id);let prof={};try{prof=S.user&&ids.length?await S.user.profiles(ids):{}}catch(_){}
  const stats={};for(const x of allItems()){const s=stats[x.uid]=stats[x.uid]||{n:0,ina:0,canc:0};s.n++;if(x.estado==='inasistencia')s.ina++;if(x.estado==='cancelada')s.canc++}
  const us=Object.entries(S.perfiles).map(([id,p])=>({id,...p,...(stats[id]||{n:0,ina:0,canc:0})})).sort((a,b)=>b.n-a.n);
  el.innerHTML=`<section class="cat-sec"><header><h2>Equipo CRAI</h2></header><p class="note">Para administrar, cada integrante debe tener acceso de edición a esta página (menú Compartir). Aquí defines su rol dentro de CRAI Reserva; sin rol asignado, un editor actúa como Personal de atención.</p>
   <form class="tools" id="roleF"><label class="f" style="min-width:240px">Buscar persona<input type="search" id="roleQ" placeholder="Nombre"></label><label class="f">Rol<select id="roleR"><option value="admin">Administrador CRAI</option><option value="atencion">Personal de atención</option><option value="responsable">Responsable de servicio</option><option value="analista">Analista</option></select></label></form><div id="roleHits"></div>
   ${tbl(['Persona','Rol',''],roles.map(r=>[esc(prof[r.id]?.name||'Integrante'),ROLN[r.rol],`<button class="btn sm dan" data-rr="${r.id}">Quitar rol</button>`]),'Aún no hay roles asignados.')}</section>
   <section class="cat-sec"><header><h2>Usuarios que han reservado</h2></header>${tbl(['Nombre','Identificación','Tipo','Programa','Reservas','Inasistencias','Cumplimiento'],us.map(u=>{const cum=u.n?Math.round(100*(1-u.ina/u.n)):100;return[esc(u.nombre||''),esc(u.codigo||''),esc(get('tiposUsuario',u.tipoUsuarioId)?.nombre||''),esc(u.programa||''),u.n,u.ina,`${cum}%`]}),'Ningún usuario ha guardado sus datos todavía.')}</section>`;
  $$('[data-rr]',el).forEach(b=>b.onclick=async()=>{try{await S.db.doc('roles/'+b.dataset.rr).delete();await audit('Quitó rol',b.dataset.rr);toast('Rol retirado.')}catch(e){toast(e.message)}});
  const q=$('#roleQ');q.onfocus=q.oninput=async()=>{if(!S.user)return;let hits=[];try{hits=await S.user.search(q.value)}catch(_){}
    $('#roleHits').innerHTML=hits.length?`<div class="tools">${hits.map(h=>`<button type="button" class="btn sm" data-as="${esc(h.id)}">${esc(h.name||'Sin nombre')}</button>`).join('')}</div>`:'';
    $$('[data-as]').forEach(b=>b.onclick=async()=>{try{await S.db.doc('roles/'+b.dataset.as).set({rol:$('#roleR').value,asignado:new Date().toISOString()});await audit('Asignó rol',`${$('#roleR').value} ${b.dataset.as}`);toast('Rol asignado.');$('#roleHits').innerHTML='';q.value=''}catch(e){toast(e.message)}})};
  $('#roleF').onsubmit=e=>e.preventDefault();
}
function bConfig(el){
  const c=cfg();const demo=C('recursos').filter(r=>r.demo).length;
  const integ=[['Inicio de sesión institucional UAO (SSO)','Requiere configuración del proveedor de identidad institucional (Azure AD / Entra ID) y autorización de TI.'],['Directorio institucional de usuarios','Requiere API del sistema académico y acuerdo de tratamiento de datos.'],['Microsoft 365 y Google Calendar','Requiere aplicación registrada y credenciales OAuth institucionales.'],['Control de acceso y medición de aforo','Requiere API o integración del proveedor de los dispositivos.']];
  el.innerHTML=`<div class="charts"><div class="panel"><h2>Identidad institucional</h2><p class="note">Carga el logotipo oficial suministrado por Comunicaciones UAO. La plataforma no genera versiones propias del logotipo.</p>
   ${c.logoAssetId?`<p><img src="/_blob/${esc(c.logoAssetId)}" alt="Logotipo actual" style="max-height:60px;background:#fff;padding:4px;border-radius:4px"></p>`:'<p class="note">Sin logotipo cargado.</p>'}
   <label class="f">Archivo del logotipo (PNG o SVG)<input type="file" id="logoF" accept="image/png,image/svg+xml,image/jpeg,image/webp"></label><p><button class="btn pri" id="logoB"${S.assets?'':' disabled'}>Cargar logotipo</button></p></div>
   <div class="panel"><h2>Notificaciones por correo</h2><div class="state-line"><span class="dot" style="background:${c.correo?.estado==='activo'?'var(--ok)':'var(--blk)'}"></span>${c.correo?.estado==='activo'?'Activo':'No configurado: no se envían correos'}</div>
   <p class="note">Esta página no tiene un servidor de correo conectado, por lo que ningún correo se envía ni se simula. Para activarlo se requiere un servicio SMTP o la API de correo institucional (Microsoft Graph) y un backend que dispare los envíos. Las reservas muestran su código y estado en pantalla y en Mis reservas.</p></div>
   <div class="panel"><h2>Integraciones</h2>${integ.map(([n,t])=>`<div class="state-line" style="margin-bottom:8px;align-items:flex-start"><span class="dot" style="background:var(--mnt);margin-top:6px"></span><span><b>${n}</b>: no conectada.<br><span class="note">${t}</span></span></div>`).join('')}
   <div class="state-line"><span class="dot" style="background:var(--ok)"></span><span><b>Códigos QR</b>: activos. Se generan en cada reserva confirmada y se validan en Reservas y asistencia.</span></div></div>
   <div class="panel"><h2>Datos de demostración</h2><p class="note">${demo?`Hay ${demo} recursos de demostración, marcados con la etiqueta Demo. Retíralos cuando cargues los espacios reales del CRAI.`:'No hay recursos de demostración.'}</p>${demo?'<button class="btn dan" id="rmDemo">Retirar recursos de demostración</button>':''}</div></div>`;
  $('#logoB').onclick=async()=>{const f=$('#logoF').files[0];if(!f){toast('Selecciona un archivo.');return}try{const up=await S.assets.upload(f);await saveCfg({logoAssetId:up.id});await audit('Cargó logotipo',f.name);toast('Logotipo actualizado.')}catch(e){toast(e.message||'No fue posible cargar el archivo.')}};
  if($('#rmDemo'))$('#rmDemo').onclick=async()=>{const rs=C('recursos').filter(r=>r.demo);const busy=rs.filter(r=>allItems().some(i=>i.recursoId===r.id&&ACTIVAS.includes(i.estado)&&i.fecha>=hoy()));
    if(!await confirmDlg('Retirar demostración',`Se eliminarán ${rs.length-busy.length} recursos de demostración.${busy.length?` ${busy.length} se conservan porque tienen reservas activas.`:''}`,'Retirar'))return;
    for(const r of rs.filter(r=>!busy.includes(r)))await S.db.doc('recursos/'+r.id).update({eliminado:true,activo:false});await audit('Retiró datos de demostración',`${rs.length-busy.length} recursos`);toast('Recursos de demostración retirados.')};
}
function bAuditoria(el){el.innerHTML=tbl(['Fecha','Rol','Acción','Detalle'],S.audit.slice(0,400).map(a=>[esc(fHora(a.t)),esc(ROLN[a.rol]||a.rol),esc(a.accion),esc(a.detalle)]),'Sin acciones registradas.')}

/* ---------- dashboard ---------- */
function dashFiltrar(){
  const d=S.dash;return allItems().filter(x=>{if(x.fecha<d.desde||x.fecha>d.hasta)return false;const r=get('recursos',x.recursoId);const{u}=r?recInfo(r):{};
    if(d.piso&&String(u?.piso)!==String(d.piso))return false;if(d.cat&&r?.categoriaId!==d.cat)return false;if(d.rec&&x.recursoId!==d.rec)return false;if(d.tipo&&x.datos?.tipoUsuarioId!==d.tipo)return false;return true});
}
function recsFiltro(){const d=S.dash;return C('recursos').filter(r=>r.activo!==false&&(!d.cat||r.categoriaId===d.cat)&&(!d.rec||r.id===d.rec)&&(!d.piso||String(get('ubicaciones',r.ubicacionId)?.piso)===String(d.piso)))}
function capMin(recs){const d=S.dash;let tot=0,f=d.desde,n=0;const byR={};while(f<=d.hasta&&n<400){for(const r of recs){if(r.estado==='activo'||!r.estado){if(dias(r).includes(dow(f))){const v=ci(r)-ap(r);tot+=v;byR[r.id]=(byR[r.id]||0)+v}}}f=addDays(f,1);n++}return{tot,byR}}
const pct=(a,b)=>b?Math.round(1000*a/b)/10:0;
function hbars(list,fmt=v=>v){const mx=Math.max(1,...list.map(x=>x.v));return list.length?`<div class="hbar">${list.map(x=>`<span class="l" title="${esc(x.l)}">${esc(x.l)}</span><span class="bar"><i style="width:${100*x.v/mx}%"></i></span><span class="v">${fmt(x.v)}</span>`).join('')}</div>`:'<p class="note">Sin datos en el periodo.</p>'}
function vbars(labels,series,colors,names){
  if(!labels.length)return'<p class="note">Sin datos en el periodo.</p>';
  const W=640,H=200,pl=30,pb=24,pt=8,mx=Math.max(1,...series.flat());const bw=(W-pl)/labels.length;const sw=Math.max(2,(bw*.78)/series.length);
  const step=Math.ceil(labels.length/14);let s=`<svg viewBox="0 0 ${W} ${H}" role="img">`;
  for(let i=0;i<=4;i++){const y=pt+(H-pb-pt)*(1-i/4);s+=`<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".12"/><text x="${pl-4}" y="${y+4}" text-anchor="end">${Math.round(mx*i/4)}</text>`}
  labels.forEach((l,i)=>{series.forEach((ser,j)=>{const h=(H-pb-pt)*ser[i]/mx;s+=`<rect x="${pl+i*bw+bw*.11+j*sw}" y="${H-pb-h}" width="${sw-1}" height="${h}" fill="${colors[j]}"><title>${esc(l)}: ${ser[i]}${names?' '+esc(names[j]):''}</title></rect>`});if(i%step===0)s+=`<text x="${pl+i*bw+bw/2}" y="${H-6}" text-anchor="middle">${esc(l)}</text>`});
  return s+'</svg>'+(names?`<ul class="legend">${names.map((n,j)=>`<li><span class="sw" style="background:${colors[j]}"></span>${esc(n)}</li>`).join('')}</ul>`:'');
}
function periodo(f){const a=S.dash.agr;if(a==='mes')return f.slice(0,7);if(a==='semana')return'Sem '+lunes(f).slice(5);return f.slice(5)}
function bResumen(el){
  const it=dashFiltrar(),recs=recsFiltro(),cs=getComputedStyle(document.documentElement);const col=n=>cs.getPropertyValue(n).trim();
  const cnt=e=>it.filter(x=>x.estado===e).length;
  const occ=it.filter(x=>OCUPA.includes(x.estado));const usado=occ.reduce((a,x)=>a+(x.fin-x.ini),0);const cap=capMin(recs);
  const nowM=nowMin();const ahora=allItems().filter(x=>x.fecha===hoy()&&['confirmada','en_curso'].includes(x.estado)&&x.ini<=nowM&&x.fin>nowM).map(x=>x.recursoId);
  const activos=C('recursos').filter(r=>r.activo!==false&&(r.estado||'activo')==='activo');const ocup=new Set(ahora).size;
  const usuarios=new Set(it.map(x=>x.uid)).size;const pasadas=it.filter(x=>['confirmada','en_curso','finalizada','inasistencia','justificada'].includes(x.estado)&&x.fecha<=hoy());
  const k=[['Total de reservas',it.length],['Confirmadas',cnt('confirmada')+cnt('en_curso')+cnt('finalizada')],['Pendientes',cnt('pendiente')],['Canceladas',cnt('cancelada')],['Rechazadas',cnt('rechazada')],['Inasistencias',cnt('inasistencia')],['Utilización',pct(usado,cap.tot)+'%'],['Disponibles ahora',Math.max(0,activos.length-ocup)],['Ocupados ahora',ocup],['Usuarios únicos',usuarios]];
  const per={};it.forEach(x=>{const p=periodo(x.fecha);per[p]=per[p]||[0,0,0];per[p][0]++;if(x.estado==='cancelada')per[p][1]++;if(x.estado==='inasistencia')per[p][2]++});
  const pk=Object.keys(per).sort();
  const hr={};occ.forEach(x=>{for(let m=x.ini;m<x.fin;m+=BASE){const h=Math.floor(m/60);hr[h]=(hr[h]||0)+BASE/60}});const hk=Object.keys(hr).map(Number).sort((a,b)=>a-b);
  const byRec={};occ.forEach(x=>byRec[x.recursoId]=(byRec[x.recursoId]||0)+(x.fin-x.ini));
  const utilR=recs.map(r=>({l:`${r.codigo} ${r.nombre}`,v:pct(byRec[r.id]||0,cap.byR[r.id]||0)}));
  const dem={};it.forEach(x=>dem[x.recursoId]=(dem[x.recursoId]||0)+1);
  const grp=(keyf,lab)=>{const u={},c={};recs.forEach(r=>{const kk=keyf(r);c[kk]=(c[kk]||0)+(cap.byR[r.id]||0);u[kk]=(u[kk]||0)+(byRec[r.id]||0)});return Object.keys(c).map(kk=>({l:lab(kk),v:pct(u[kk],c[kk])})).sort((a,b)=>b.v-a.v)};
  const tip={};it.forEach(x=>{const t=get('tiposUsuario',x.datos?.tipoUsuarioId)?.nombre||'Sin dato';tip[t]=(tip[t]||0)+1});
  const noShowRate=pct(cnt('inasistencia'),pasadas.length);
  const chart=(t,p,body)=>`<div class="chart"><h3>${t}</h3><p>${p}</p>${body}</div>`;
  el.innerHTML=`<div class="kpis">${k.map(([l,v])=>`<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('')}</div>${salasGrupales(it)}
   ${it.length?'':'<div class="empty"><b>Aún no hay reservas en este periodo</b>Los indicadores se calculan solo con reservas reales: aparecerán a medida que los usuarios reserven.</div>'}
   <div class="charts">
   ${chart(`Reservas por ${{dia:'día',semana:'semana',mes:'mes'}[S.dash.agr]}`,'Volumen de solicitudes por fecha de uso. Picos sostenidos indican periodos (parciales, finales) que requieren más capacidad o reglas de rotación.',vbars(pk,[pk.map(p=>per[p][0])],[col('--vino')]))}
   ${chart('Horarios de mayor ocupación','Horas reservadas por franja horaria. Las barras más altas señalan las horas críticas para reforzar personal y aplicar check-in estricto.',vbars(hk.map(h=>pad(h)+'h'),[hk.map(h=>Math.round(hr[h]*10)/10)],[col('--res')]))}
   ${chart('Utilización por piso','Horas efectivamente reservadas sobre horas habilitadas. Un piso por debajo de 30 % sugiere redistribuir o promocionar sus espacios.',hbars(grp(r=>String(get('ubicaciones',r.ubicacionId)?.piso??'?'),kk=>'Piso '+kk),v=>v+'%'))}
   ${chart('Utilización por categoría','Permite comparar la demanda entre cubículos, salas y equipos con la oferta disponible de cada tipo.',hbars(grp(r=>r.categoriaId,kk=>get('categorias',kk)?.nombre||'Sin categoría'),v=>v+'%'))}
   ${chart('Espacios con mayor demanda','Número de reservas por recurso. Candidatos a replicar o a limitar por usuario.',hbars(Object.entries(dem).map(([id,v])=>({l:nomRec(id),v})).sort((a,b)=>b.v-a.v).slice(0,8)))}
   ${chart('Espacios con menor utilización','Porcentaje de uso de los recursos menos aprovechados. Revisar visibilidad, equipamiento o reasignación.',hbars(utilR.sort((a,b)=>a.v-b.v).slice(0,8),v=>v+'%'))}
   ${chart('Reservas por tipo de usuario','Composición de la demanda. Útil para ajustar cupos por tipo de usuario en las políticas.',hbars(Object.entries(tip).map(([l,v])=>({l,v})).sort((a,b)=>b.v-a.v)))}
   ${chart('Cancelaciones e inasistencias',`Tasa de inasistencia del periodo: ${noShowRate}% de las reservas ya iniciadas. Por encima de 15 % conviene endurecer la tolerancia o aplicar sanciones.`,vbars(pk,[pk.map(p=>per[p][1]),pk.map(p=>per[p][2])],[col('--mnt'),col('--blk')],['Canceladas','Inasistencias']))}
   </div>`;
}
async function exportar(tipo){
  const it=dashFiltrar(),pers=S.dash.pers;
  const rows=it.map(x=>{const r=get('recursos',x.recursoId)||{};const{c,u}=r.id?recInfo(r):{};const o={'Código':x.codigo,'Fecha':x.fecha,'Inicio':hm(x.ini),'Fin':hm(x.fin),'Duración (min)':x.fin-x.ini,'Recurso':r.nombre||'','Código recurso':r.codigo||'','Categoría':c?.nombre||'','Ubicación':u?.nombre||'','Piso':u?.piso??'','Estado':ESTADOS[x.estado]||x.estado,'Tipo de usuario':get('tiposUsuario',x.datos?.tipoUsuarioId)?.nombre||'','Programa o dependencia':x.datos?.programa||'','Personas declaradas':x.personas,'Personas que asistieron':x.checkin?.asistentes??'','Motivo':x.datos?.motivo||'','Creada':x.creada||'','Llegada':x.checkin?.t||'','Salida':x.checkout?.t||''};
    if(pers)Object.assign(o,{'Nombre':x.datos?.nombre||'','Identificación':x.datos?.codigo||'','Correo':x.datos?.correo||''});return o});
  if(!rows.length){toast('No hay reservas en el periodo seleccionado.');return}
  if(!S.downloads){toast('Las descargas no están disponibles en esta vista.');return}
  const name=`crai-reservas_${S.dash.desde}_${S.dash.hasta}`;
  try{
    if(tipo==='csv'){const h=Object.keys(rows[0]);const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;const csv='\ufeff'+[h.map(q).join(','),...rows.map(r=>h.map(k=>q(r[k])).join(','))].join('\r\n');await S.downloads.save({filename:name+'.csv',data:csv})}
    else{if(!window.XLSX){toast('No se pudo cargar el generador de Excel.');return}const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'Reservas');const buf=XLSX.write(wb,{type:'array',bookType:'xlsx'});await S.downloads.save({filename:name+'.xlsx',data:new Uint8Array(buf)})}
    await audit('Exportó reservas',`${tipo} ${rows.length} filas${pers?' con datos personales':''}`);
  }catch(e){if(e&&e.code!=='cancelled')toast(e.message||'No se completó la descarga.')}
}
