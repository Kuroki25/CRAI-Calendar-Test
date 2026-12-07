/* CRAI Reserva · Encuesta de satisfacción general del CRAI-Biblioteca por secciones.
 * Se activa solo en encuestas con «asistente: true» (la general). Usa el mismo registro de respuestas
 * (respuestas/{uid}.items[rid]), las mismas reglas de visibilidad (cond) y los mismos indicadores.
 * Guarda el avance al pasar de sección y permite continuar después. */
(function(){
'use strict';
const NA='na';
const LIK=[[1,'Muy malo'],[2,'Malo'],[3,'Regular'],[4,'Bueno'],[5,'Excelente']];
const FREC=[[1,'Nunca'],[2,'Casi nunca'],[3,'Algunas veces'],[4,'Casi siempre'],[5,'Siempre']];
const VAL5=[[1,'Nada valioso'],[2,'Poco valioso'],[3,'Moderadamente valioso'],[4,'Muy valioso'],[5,'Extremadamente valioso']];
const esAsistente=e=>!!e&&e.asistente===true;

/* tipos nuevos para el motor de encuestas y sus resultados */
{const o0=qOpts;qOpts=function(q){if(q.tipo==='frecuencia')return FREC;if(q.tipo==='valor5')return VAL5;if(q.tipo==='servicio'&&q.na)return[...SERV_OPTS,[NA,'No aplica / No sabe']];return o0.apply(this,arguments)}}
if(typeof XQT!=='undefined'){XQT.frecuencia='Escala de frecuencia (Nunca a Siempre)';XQT.valor5='Valoración 1 a 5 (Nada a Extremadamente valioso)'}

const opcionesDe=q=>q.tipo==='servicio'?[...LIK]:q.tipo==='frecuencia'?[...FREC]:q.tipo==='valor5'?[...VAL5]:q.tipo==='sino'?[['si','Sí'],['no','No']]:(q.opciones||[]).map(o=>[o,o]);
const activas=e=>(e.preguntas||[]).filter(q=>q.activa!==false);
const pasosDe=e=>{const qs=activas(e);return(e.secciones||[]).map(s=>({sec:s,qs:qs.filter(q=>q.seccionId===s.id)})).filter(p=>p.qs.length)};
const bloques=qs=>{const out=[];for(const q of qs){if(q.matriz){let b=out.find(x=>x.matriz===q.matriz);if(!b){b={matriz:q.matriz,numero:q.numero,texto:q.texto,ayuda:q.ayuda,filas:[]};out.push(b)}b.filas.push(q)}else if(q.sub){const p=out.findLast?out.findLast(x=>x.numero===q.numero):[...out].reverse().find(x=>x.numero===q.numero);(p.subs=p.subs||[]).push(q)}else out.push({q,numero:q.numero,texto:q.texto,ayuda:q.ayuda})}return out};
const vacio=v=>v==null||v===''||(Array.isArray(v)&&!v.length);

/* ---------- controles ---------- */
const radios=(name,ops,val,cls='eg-ops')=>`<div class="${cls}" role="radiogroup">${ops.map(([v,l])=>`<label class="${v===NA?'na':''}"><input type="radio" name="${name}" value="${esc(String(v))}"${String(val)===String(v)?' checked':''}><span>${esc(l)}</span></label>`).join('')}</div>`;
function controlHTML(q,ans){
  const v=ans[q.id];
  if(q.tipo==='multiple')return`<div class="eg-checks">${(q.opciones||[]).map(o=>`<label><input type="checkbox" name="${q.id}" value="${esc(o)}"${Array.isArray(v)&&v.includes(o)?' checked':''}><span>${esc(o)}</span></label>`).join('')}</div>`;
  if(q.tipo==='unica')return`<div class="eg-list" role="radiogroup">${(q.opciones||[]).map(o=>`<label><input type="radio" name="${q.id}" value="${esc(o)}"${v===o?' checked':''}><span>${esc(o)}</span></label>`).join('')}</div>`;
  if(q.tipo==='larga'||q.tipo==='abierta')return`<textarea name="${q.id}" rows="${q.tipo==='larga'?4:2}" maxlength="3000" placeholder="${esc(q.placeholder||'Escriba su respuesta')}">${esc(v||'')}</textarea>`;
  if(q.tipo==='valor5')return`<div class="eg-scale" role="radiogroup">${VAL5.map(([n,l])=>`<label><input type="radio" name="${q.id}" value="${n}"${+v===n?' checked':''}><span><b>${n}</b><small>${esc(l)}</small></span></label>`).join('')}</div>`;
  const ops=[...opcionesDe(q)];if(q.na&&q.tipo==='servicio')ops.push([NA,'No aplica / No sabe']);
  return radios(q.id,ops,v,q.tipo==='servicio'?'eg-ops eg-lik':'eg-ops');
}
function bloqueHTML(b,ans,vis){
  const req=b.q?b.q.requerida:b.filas.some(f=>f.requerida);
  const head=`<div class="eg-qh"><span class="eg-num">Pregunta ${b.numero}</span><h3 id="egq-${b.matriz||b.q.id}">${esc(b.texto)}${req?' <span class="eg-req" aria-label="obligatoria">*</span>':''}</h3>${b.ayuda?`<p class="eg-help">${esc(b.ayuda)}</p>`:''}</div>`;
  if(b.matriz){const na=b.filas.some(f=>f.na);const cols=[...LIK,...(na?[[NA,'No aplica / No sabe']]:[])];
    return`<section class="eg-q eg-mx" data-b="${b.matriz}" aria-labelledby="egq-${b.matriz}">${head}
     <div class="eg-mt" style="--cols:${cols.length}"><div class="eg-mrow eg-mhead" aria-hidden="true"><span></span>${cols.map(([,l])=>`<span>${esc(l)}</span>`).join('')}</div>
     ${b.filas.map(f=>`<div class="eg-mrow" data-q="${f.id}" role="radiogroup" aria-label="${esc(f.fila)}"><span class="eg-ml">${esc(f.fila)}</span>${cols.map(([v,l])=>`<label class="${v===NA?'na':''}"><input type="radio" name="${f.id}" value="${v}"${String(ans[f.id])===String(v)?' checked':''} aria-label="${esc(f.fila)}: ${esc(l)}"><span>${esc(l)}</span></label>`).join('')}</div>`).join('')}</div>
     <p class="eg-err" hidden></p></section>`}
  const q=b.q;
  return`<section class="eg-q" data-b="${q.id}" data-q="${q.id}" aria-labelledby="egq-${q.id}">${head}${q.fila?`<p class="eg-asp">Aspecto a evaluar: <b>${esc(q.fila)}</b></p>`:''}${controlHTML(q,ans)}
   ${(b.subs||[]).map(s=>`<div class="eg-sub" data-q="${s.id}"${vis[s.id]?'':' hidden'}><label><span>${esc(s.texto)} *</span>${controlHTML(s,ans)}</label></div>`).join('')}
   <p class="eg-err" hidden></p></section>`;
}

/* ---------- lectura y validación ---------- */
function leer(form,qs,ans){for(const q of qs){const els=[...form.querySelectorAll(`[name="${q.id}"]`)];if(!els.length)continue;
  if(q.tipo==='multiple')ans[q.id]=els.filter(x=>x.checked).map(x=>x.value);
  else if(els[0].tagName==='TEXTAREA')ans[q.id]=els[0].value.trim();
  else{const c=els.find(x=>x.checked);if(!c){delete ans[q.id];continue}const v=c.value;ans[q.id]=v===NA?NA:/^\d+$/.test(v)&&q.tipo!=='unica'?+v:v}}
  return ans}
const visible=(q,ans)=>typeof xVisible==='function'?xVisible(q,ans):true;
function validar(form,qs,ans){
  const falt=[];form.querySelectorAll('.eg-q').forEach(s=>{s.classList.remove('bad');const p=s.querySelector('.eg-err');p.hidden=true});form.querySelectorAll('.eg-mrow.bad').forEach(r=>r.classList.remove('bad'));
  for(const q of qs){if(!q.requerida||!visible(q,ans)||!vacio(ans[q.id]))continue;falt.push(q);
    const s=form.querySelector(`[data-b="${q.matriz||q.id}"]`)||form.querySelector(`[data-q="${q.id}"]`)?.closest('.eg-q');if(!s)continue;s.classList.add('bad');
    const row=form.querySelector(`.eg-mrow[data-q="${q.id}"]`);if(row)row.classList.add('bad');
    const p=s.querySelector('.eg-err');const filas=[...s.querySelectorAll('.eg-mrow.bad .eg-ml')].map(x=>x.textContent);
    p.textContent=q.matriz?`Califica ${filas.length===1?'el aspecto':'los aspectos'}: ${filas.join(', ')}.`:q.sub?'Completa el campo adicional para esta respuesta.':q.tipo==='multiple'?'Selecciona al menos una opción.':'Esta pregunta es obligatoria.';p.hidden=false}
  return falt;
}

/* ---------- asistente ---------- */
function asistente(el,e){
  const cur=S.x.cur;if(!cur){el.innerHTML='<p class="note">Comienza la encuesta desde el inicio.</p>';return}
  const item=(S.x.respMias||{})[cur.rid]||{};const ans={...(item.respuestas||{})};const pasos=pasosDe(e);const N=pasos.length;
  let i=Math.min(Math.max(0,item.paso||0),N);
  const guardar=async(extra={})=>{const vis={};for(const p of pasos)for(const q of p.qs)vis[q.id]=visible(q,ans);
    const limpio=Object.fromEntries(Object.entries(ans).map(([k,v])=>[k,vis[k]===false?null:v]));
    const now=new Date().toISOString();await S.db.doc('respuestas/'+S.uid).update({items:{[cur.rid]:{respuestas:limpio,paso:i,actualizado:now,...extra}}});
    if(S.x.respMias&&S.x.respMias[cur.rid])Object.assign(S.x.respMias[cur.rid],{respuestas:limpio,paso:i,...extra});return limpio};
  const pinta=(foco)=>{
    const pct=Math.round(100*Math.min(i,N)/N);
    const barra=`<div class="eg-prog"><div class="eg-pl"><span>${i<N?`Sección ${i+1} de ${N}`:'Último paso'}</span><span>${pct}% completado</span></div><div class="eg-pb" role="progressbar" aria-label="Avance de la encuesta" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
      <ol class="eg-steps" aria-hidden="true">${pasos.map((p,k)=>`<li class="${k<i?'ok':k===i?'on':''}"></li>`).join('')}<li class="${i===N?'on':''}"></li></ol></div>`;
    if(i<N){const p=pasos[i];const vis={};p.qs.forEach(q=>vis[q.id]=visible(q,ans));
      el.innerHTML=`<div class="eg"><header class="eg-top"><p class="eg-k">${esc(e.titulo)}</p>${barra}</header>
       <form class="eg-card" id="egf" novalidate><h2 class="eg-st"><span>${i+1}</span>${esc(p.sec.titulo)}</h2>
        <div id="egE" role="alert"></div>${bloques(p.qs).map(b=>bloqueHTML(b,ans,vis)).join('')}
        <footer class="eg-nav"><button type="button" class="btn" id="egPrev"${i===0?' disabled':''}>Anterior</button><button type="button" class="btn eg-save" id="egSave">Guardar y continuar después</button><button type="submit" class="btn pri" id="egNext">Siguiente</button></footer></form></div>`;
      const f=el.querySelector('#egf');
      const sync=()=>{leer(f,p.qs,ans);p.qs.filter(q=>q.sub).forEach(s=>{const box=f.querySelector(`.eg-sub[data-q="${s.id}"]`);if(box)box.hidden=!visible(s,ans)})};
      f.addEventListener('change',sync);f.addEventListener('input',e=>{if(e.target.tagName==='TEXTAREA')leer(f,p.qs,ans)});
      el.querySelector('#egPrev').onclick=async()=>{sync();i--;pinta(true);guardar().catch(()=>{})};
      el.querySelector('#egSave').onclick=async ev=>{sync();const b=ev.currentTarget;b.disabled=true;try{await guardar();toast('Guardamos tu avance. Puedes continuar cuando quieras desde la misma encuesta.');location.hash='#experiencia'}catch(err){b.disabled=false;toast(err.message||'No fue posible guardar el avance.')}};
      f.onsubmit=async ev=>{ev.preventDefault();sync();const falt=validar(f,p.qs,ans);
        if(falt.length){const nums=[...new Set(falt.map(q=>q.numero))];f.querySelector('#egE').innerHTML=`<div class="err">Te falta responder ${nums.length===1?'la pregunta':'las preguntas'} ${nums.join(', ')}. Las marcamos en rojo.</div>`;
          const first=f.querySelector('.eg-q.bad');if(first){first.scrollIntoView({block:'center',behavior:'smooth'});const x=first.querySelector('.eg-mrow.bad input,input,textarea');if(x)setTimeout(()=>x.focus({preventScroll:true}),300)}return}
        const b=el.querySelector('#egNext');b.disabled=true;i++;try{await guardar()}catch(err){i--;b.disabled=false;f.querySelector('#egE').innerHTML=`<div class="err">${esc(err.message||'No fue posible guardar el avance.')}</div>`;return}pinta(true)};
    }else{
      el.innerHTML=`<div class="eg"><header class="eg-top"><p class="eg-k">${esc(e.titulo)}</p>${barra}</header>
       <div class="eg-card eg-final"><span class="eg-fi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.4-9.2-9A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 9.2 6c-2.2 4.6-9.2 9-9.2 9z"/></svg></span>
        <h2>¡Muchas gracias por participar en nuestra encuesta de satisfacción!</h2>
        <p>Tu opinión es muy importante para nosotros. Gracias por ayudarnos a mejorar continuamente los espacios, recursos y servicios del CRAI-Biblioteca.</p>
        <p class="note">Al pulsar «Finalizar encuesta» enviaremos tus respuestas. Si quieres revisar algo, vuelve con «Anterior».</p><div id="egE" role="alert"></div>
        <footer class="eg-nav"><button type="button" class="btn" id="egPrev">Anterior</button><button type="button" class="btn pri" id="egFin">Finalizar encuesta</button></footer></div></div>`;
      el.querySelector('#egPrev').onclick=()=>{i--;pinta(true)};
      el.querySelector('#egFin').onclick=async ev=>{const b=ev.currentTarget;b.disabled=true;b.textContent='Enviando…';
        /* revisión completa antes de enviar */
        const todas=pasos.flatMap(p=>p.qs);const falt=todas.filter(q=>q.requerida&&visible(q,ans)&&vacio(ans[q.id]));
        if(falt.length){const k=pasos.findIndex(p=>p.qs.includes(falt[0]));el.querySelector('#egE').innerHTML=`<div class="err">Falta responder la pregunta ${falt[0].numero}. Te llevamos a esa sección.</div>`;setTimeout(()=>{i=k;pinta(true)},1200);return}
        try{const now=new Date().toISOString();await guardar({completa:true,finalizada:now});
          S.x.encStage='fin';S.x.encRendered=e.id+'fin';
          el.innerHTML=`<div class="eg"><div class="eg-card eg-ok" role="status"><span class="eg-oi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7"/></svg></span><h2>¡Encuesta enviada con éxito!</h2><p>Recibimos tus respuestas el ${esc(new Date(now).toLocaleString('es-CO',{dateStyle:'long',timeStyle:'short'}))}. Ya se reflejan en los resultados del CRAI-Biblioteca.</p><p class="eg-ok-a"><a class="btn pri" href="#experiencia">Ver otras encuestas</a><a class="btn" href="#solicitud">Registrar una sugerencia, queja o felicitación</a></p></div></div>`;
          window.scrollTo(0,0)}
        catch(err){b.disabled=false;b.textContent='Finalizar encuesta';el.querySelector('#egE').innerHTML=`<div class="err">${esc(err.message||'No fue posible enviar la encuesta. Inténtalo de nuevo.')}</div>`}};
    }
    if(foco){window.scrollTo({top:0});const h=el.querySelector('.eg-st,.eg-final h2');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}}
  };
  pinta(false);
}
{const p0=xEncPreguntas;xEncPreguntas=function(el,e){return esAsistente(e)?asistente(el,e):p0.apply(this,arguments)}}

/* ---------- continuar una encuesta guardada ---------- */
{const i0=xEncIntro;xEncIntro=function(el,e){const x=i0.apply(this,arguments);try{if(!esAsistente(e))return x;
  const pend=Object.entries(S.x.respMias||{}).filter(([,r])=>r.encuestaId===e.id&&!r.completa&&r.paso>0).sort((a,b)=>(b[1].actualizado||'').localeCompare(a[1].actualizado||''))[0];
  if(pend){const N=pasosDe(e).length;const f=el.querySelector('#xin');f.insertAdjacentHTML('afterbegin',`<div class="eg-resume"><div><b>Tienes esta encuesta sin terminar</b><p>Vas en la sección ${Math.min(pend[1].paso+1,N)} de ${N}. Tus respuestas quedaron guardadas.</p></div><button type="button" class="btn pri" id="egResume">Continuar donde quedé</button></div>`);
    el.querySelector('#egResume').onclick=()=>{S.x.cur={rid:pend[0],servicioId:pend[1].servicioId,enc:e.id};S.x.encStage='preguntas';S.x.encRendered=null;xEncuestaView();window.scrollTo(0,0)}}}catch(_){}return x}}

/* ---------- resultados para el panel (los usa «Resultados de la encuesta general») ---------- */
const pctPos=a=>{const n=a.filter(v=>typeof v==='number');return n.length?100*n.filter(v=>v>=4).length/n.length:null};
const prom=a=>{const n=a.filter(v=>typeof v==='number');return n.length?n.reduce((x,y)=>x+y,0)/n.length:null};
const f1=v=>v==null?'—':(Math.round(v*10)/10).toLocaleString('es-CO'),pc=v=>v==null?'—':Math.round(v)+'%';
function encDe(L){const e=get('encuestas','enc-general');return e&&esAsistente(e)?e:null}
function vistas(){return[['uso','Uso del CRAI'],['satisfaccion','Satisfacción por aspecto'],['tipos','Comparar por tipo de usuario'],['preguntas','Resultados por pregunta'],['comentarios','Opiniones y sugerencias']]}
function vista(v,L){
  const e=encDe(L);if(!e)return'<p class="note">La encuesta general aún no tiene la versión por secciones.</p>';
  const R=L.filter(r=>r.respuestas&&Object.keys(r.respuestas).some(k=>k.startsWith('g')));
  if(!R.length)return'<div class="empty"><b>Sin respuestas de la versión por secciones</b>Aparecerán cuando los usuarios respondan la nueva encuesta. Las respuestas de la versión anterior siguen en «Perfiles» y en Encuestas.</div>';
  const Q=activas(e),qid=id=>Q.find(q=>q.id===id);
  const dist=(id,ops)=>{const c=ops.map(([v,l])=>[l,R.filter(r=>String(r.respuestas[id])===String(v)).length]);return c};
  const barras=(titulo,filas,total,nota)=>{const mx=Math.max(1,...filas.map(f=>f[1]));return`<div class="panel eg-pn"><h2>${titulo}</h2>${filas.map(([l,n])=>`<div class="eg-br"><span>${esc(l)}</span><i><em style="width:${100*n/mx}%"></em></i><b>${n}</b><small>${total?Math.round(100*n/total)+'%':''}</small></div>`).join('')}${nota?`<p class="note">${nota}</p>`:''}</div>`};
  if(v==='uso'){
    const f1d=dist('g1',(qid('g1').opciones||[]).map(o=>[o,o.replace(/\.$/,'').replace(' ¿Por qué?','')]));
    const mot=(qid('g2').opciones||[]).map(o=>[o.replace(/\.$/,'').replace(' ¿Cuál?',''),R.filter(r=>(r.respuestas.g2||[]).includes(o)).length]).sort((a,b)=>b[1]-a[1]);
    const otros=R.map(r=>r.respuestas.g2_otro).filter(Boolean),noVis=R.map(r=>r.respuestas.g1_otro).filter(Boolean);
    return`<div class="pf-2">${barras('Pregunta 1 · Frecuencia de visitas',f1d,R.length)}${barras('Pregunta 7 · Uso de bases de datos',dist('g7',FREC),R.length)}</div>
     ${barras('Pregunta 2 · Motivos de uso del CRAI',mot,R.length,'Selección múltiple: el porcentaje es sobre el total de personas que respondieron.')}
     <div class="pf-2">${barras('Pregunta 17 · ¿Conoce la Biblioteca abierta 24 horas?',dist('g17',[['si','Sí'],['no','No']]),R.length)}${barras('Pregunta 18 · Valoración de la Biblioteca 24 horas',dist('g18',VAL5),R.length,`Promedio: ${f1(prom(R.map(r=>r.respuestas.g18)))} de 5`)}</div>
     ${otros.length||noVis.length?`<div class="pf-2">${lista('Otros motivos de uso',otros)}${lista('Motivos para no visitar el CRAI',noVis)}</div>`:''}`}
  if(v==='satisfaccion'){
    const filas=Q.filter(q=>q.tipo==='servicio').map(q=>{const a=R.map(r=>r.respuestas[q.id]);const n=a.filter(x=>typeof x==='number').length;return{q,n,na:a.filter(x=>x===NA).length,pos:pctPos(a),avg:prom(a)}}).filter(x=>x.n);
    const peor=[...filas].filter(x=>x.n>=3).sort((a,b)=>a.pos-b.pos||a.avg-b.avg).slice(0,6);
    const sec=id=>(e.secciones||[]).find(s=>s.id===id)?.titulo||'';
    return`${peor.length?`<div class="panel eg-pn eg-mejora"><h2>Oportunidades de mejora</h2><p class="note">Aspectos con menor porcentaje de respuestas Bueno o Excelente (mínimo 3 respuestas).</p><ol>${peor.map(x=>`<li><b>${esc(x.q.fila||x.q.texto)}</b><span>${esc(sec(x.q.seccionId))} · P${x.q.numero}</span><em>${pc(x.pos)} satisfechos · ${f1(x.avg)} de 5</em></li>`).join('')}</ol></div>`:''}
     <div class="panel pf-tab"><h2>Satisfacción por aspecto (recursos, servicios y espacios)</h2><div class="pf-scroll"><table><thead><tr><th>Sección</th><th>P</th><th>Aspecto</th><th>Respuestas</th><th>Bueno o Excelente</th><th>Promedio 1 a 5</th><th>No aplica</th></tr></thead><tbody>
     ${filas.map(x=>`<tr><td>${esc(sec(x.q.seccionId))}</td><td>${x.q.numero}</td><td>${esc(x.q.fila||x.q.texto)}</td><td>${x.n}</td><td><span class="pf-bar"><i style="width:${Math.round(x.pos||0)}%"></i></span> ${pc(x.pos)}</td><td>${f1(x.avg)}</td><td>${x.na}</td></tr>`).join('')}</tbody></table></div></div>`}
  if(v==='tipos'){
    const T=[...new Set(R.map(r=>r.perfil?.tipoUsuarioId).filter(Boolean))];const secs=(e.secciones||[]).filter(s=>Q.some(q=>q.seccionId===s.id&&q.tipo==='servicio'));
    const cel=(rs,sid)=>{const a=rs.flatMap(r=>Q.filter(q=>q.seccionId===sid&&q.tipo==='servicio').map(q=>r.respuestas[q.id]));return pctPos(a)};
    const clase=v=>v==null?'':v>=80?'hi':v>=60?'mid':'lo';
    return`<div class="panel pf-tab"><h2>Satisfacción por sección y tipo de usuario</h2><p class="note">Porcentaje de respuestas Bueno o Excelente en las preguntas con escala de satisfacción.</p><div class="pf-scroll"><table class="eg-heat"><thead><tr><th>Sección</th>${T.map(t=>`<th>${esc(get('tiposUsuario',t)?.nombre||t)}<br><small>${R.filter(r=>r.perfil?.tipoUsuarioId===t).length} resp.</small></th>`).join('')}<th>Total</th></tr></thead><tbody>
     ${secs.map(s=>`<tr><td>${esc(s.titulo)}</td>${T.map(t=>{const v=cel(R.filter(r=>r.perfil?.tipoUsuarioId===t),s.id);return`<td class="${clase(v)}">${pc(v)}</td>`}).join('')}<td class="${clase(cel(R,s.id))}"><b>${pc(cel(R,s.id))}</b></td></tr>`).join('')}
     <tr><td>Frecuencia de visitas «Más de dos veces por semana»</td>${T.map(t=>{const rs=R.filter(r=>r.perfil?.tipoUsuarioId===t);return`<td>${rs.length?Math.round(100*rs.filter(r=>r.respuestas.g1==='Más de dos veces por semana.').length/rs.length)+'%':'—'}</td>`}).join('')}<td>${Math.round(100*R.filter(r=>r.respuestas.g1==='Más de dos veces por semana.').length/R.length)}%</td></tr>
     <tr><td>Valoración Biblioteca 24 horas (promedio)</td>${T.map(t=>`<td>${f1(prom(R.filter(r=>r.perfil?.tipoUsuarioId===t).map(r=>r.respuestas.g18)))}</td>`).join('')}<td>${f1(prom(R.map(r=>r.respuestas.g18)))}</td></tr></tbody></table></div></div>`}
  if(v==='preguntas'){
    const bl=bloques(Q);
    return bl.map(b=>{const qs=b.q?[b.q]:b.filas;const head=`<h2>Pregunta ${b.numero}. ${esc(b.texto)}</h2>`;
      if(b.q&&(b.q.tipo==='larga'||b.q.tipo==='abierta'))return`<div class="panel eg-pn">${head}<p class="note">${R.filter(r=>r.respuestas[b.q.id]).length} respuestas escritas. Consúltalas en «Opiniones y sugerencias».</p></div>`;
      if(b.q&&b.q.tipo==='multiple')return barras(`Pregunta ${b.numero}. ${esc(b.texto)}`,(b.q.opciones||[]).map(o=>[o,R.filter(r=>(r.respuestas[b.q.id]||[]).includes(o)).length]),R.length);
      if(b.q&&b.q.tipo!=='servicio')return barras(`Pregunta ${b.numero}. ${esc(b.texto)}`,dist(b.q.id,opcionesDe(b.q)),R.length);
      const ops=[...LIK,[NA,'No aplica']];
      return`<div class="panel pf-tab">${head}<div class="pf-scroll"><table><thead><tr><th>Aspecto</th>${ops.map(([,l])=>`<th>${l}</th>`).join('')}<th>Bueno o Excelente</th></tr></thead><tbody>${qs.map(q=>`<tr><td>${esc(q.fila||'Calificación')}</td>${ops.map(([v])=>`<td>${R.filter(r=>String(r.respuestas[q.id])===String(v)).length}</td>`).join('')}<td><b>${pc(pctPos(R.map(r=>r.respuestas[q.id])))}</b></td></tr>`).join('')}</tbody></table></div></div>`}).join('')}
  if(v==='comentarios'){
    const it=(id)=>R.filter(r=>r.respuestas[id]).sort((a,b)=>(b.finalizada||'').localeCompare(a.finalizada||''));
    const bloque=(t,id)=>`<div class="panel eg-pn"><h2>${t}</h2>${it(id).length?`<ul class="eg-com">${it(id).slice(0,200).map(r=>`<li><p>${esc(r.respuestas[id])}</p><small>${esc(get('tiposUsuario',r.perfil?.tipoUsuarioId)?.nombre||'')}${r.perfil?.programa?' · '+esc(r.perfil.programa):''}${r.perfil?.dependencia?' · '+esc(r.perfil.dependencia):''} · ${esc((r.finalizada||'').slice(0,10))}</small></li>`).join('')}</ul>`:'<p class="note">Sin respuestas.</p>'}</div>`;
    return bloque('Pregunta 15 · ¿Cómo podemos mejorar los espacios?','g15')+bloque('Pregunta 16 · Sugerencias, quejas y felicitaciones','g16')}
  return'';
}
const lista=(t,a)=>`<div class="panel eg-pn"><h2>${t}</h2>${a.length?`<ul class="eg-com">${a.slice(0,100).map(x=>`<li><p>${esc(x)}</p></li>`).join('')}</ul>`:'<p class="note">Sin respuestas.</p>'}</div>`;
async function exportar(L,fmt,F){
  const e=get('encuestas','enc-general');if(!e)return;if(!S.downloads){toast('Las descargas no están disponibles en esta vista.');return}
  const Q=activas(e);const col=q=>`P${q.numero}${q.fila?' · '+q.fila:q.sub?' · '+q.texto:''}`;
  const lab=(q,v)=>{if(v==null||v==='')return'';if(v===NA)return'No aplica / No sabe';if(Array.isArray(v))return v.join(' | ');const o=opcionesDe(q).find(([k])=>String(k)===String(v));return o&&q.tipo!=='unica'?o[1]:String(v)};
  const rows=L.map(r=>{const p=r.perfil||{};const o={'Fecha de respuesta':(r.finalizada||r.iniciada||'').slice(0,16).replace('T',' '),'Estado':r.completa?'Completa':'Sin terminar','Tipo de usuario':get('tiposUsuario',p.tipoUsuarioId)?.nombre||'','Programa académico':p.programa||'','Nivel del programa':p.nivelPrograma||'','Facultad / Instituto de Idiomas':p.facultad||'','Dependencia':p.dependencia||'','Tipo de visitante':p.tipoVisitante||'','Servicio':typeof xServNom==='function'?xServNom(r.servicioId):''};
    for(const q of Q)o[col(q)]=lab(q,r.respuestas?.[q.id]);return o});
  if(!rows.length){toast('No hay respuestas para exportar con estos filtros.');return}
  const fn=`encuesta-general-crai_${F.desde}_${F.hasta}`;
  try{if(fmt==='csv'){const h=Object.keys(rows[0]);const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;await S.downloads.save({filename:fn+'.csv',data:'﻿'+[h.map(q).join(','),...rows.map(r=>h.map(k=>q(r[k])).join(','))].join('\r\n')})}
    else{if(!window.XLSX){toast('No se pudo cargar el generador de Excel.');return}const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'Respuestas');
      const sat=Q.filter(q=>q.tipo==='servicio').map(q=>{const a=L.map(r=>r.respuestas?.[q.id]);return{'Pregunta':q.numero,'Aspecto':q.fila||q.texto,'Respuestas':a.filter(x=>typeof x==='number').length,'% Bueno o Excelente':pctPos(a)==null?'':Math.round(pctPos(a)),'Promedio 1 a 5':prom(a)==null?'':Math.round(prom(a)*10)/10,'No aplica':a.filter(x=>x===NA).length}});
      XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(sat.length?sat:[{Mensaje:'Sin datos'}]),'Satisfacción por aspecto');
      await S.downloads.save({filename:fn+'.xlsx',data:new Uint8Array(XLSX.write(wb,{type:'array',bookType:'xlsx'}))})}}
  catch(err){if(err&&err.code!=='cancelled')toast(err.message||'No se completó la descarga.')}
}
window.CRAI_EG={vistas,vista,exportar};
/* versiones locales (paquete y prototipo): actualizar la definición guardada en el navegador */
(function migrar(n){if(!window.CRAI_EG_DEF)return;if(!S.db||!S.loaded?.encuestas){if(n<40)setTimeout(()=>migrar(n+1),500);return}
  const e=get('encuestas','enc-general');if(e&&!e.asistente)S.db.doc('encuestas/enc-general').set(window.CRAI_EG_DEF).catch(()=>{})})(0);

/* ---------- estilos ---------- */
const css=`
.eg{max-width:900px;margin:0 auto}
.eg-top{margin-bottom:14px}
.eg-k{margin:0 0 10px;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--vino)}
.eg-prog{background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:12px 16px}
.eg-pl{display:flex;justify-content:space-between;font-size:13px;font-weight:700;color:var(--muted);margin-bottom:8px}
.eg-pb{height:8px;border-radius:999px;background:var(--surf-2);overflow:hidden}
.eg-pb i{display:block;height:100%;background:linear-gradient(90deg,var(--vino),var(--rojo));border-radius:inherit;transition:width .3s}
.eg-steps{display:flex;gap:4px;list-style:none;margin:10px 0 0;padding:0}
.eg-steps li{flex:1;height:4px;border-radius:2px;background:var(--surf-2)}
.eg-steps li.ok{background:var(--vino)}.eg-steps li.on{background:var(--rojo)}
.eg-card{background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:22px 24px;box-shadow:0 1px 2px rgba(92,20,38,.06),0 10px 30px rgba(92,20,38,.06)}
.eg-st{display:flex;gap:12px;align-items:center;margin:0 0 16px;font-size:22px;letter-spacing:-.015em;outline:none}
.eg-st span{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:var(--vino);color:#fff;font-size:16px;flex:none}
.eg-q{border-top:1px solid var(--line);padding:18px 0}
.eg-q:first-of-type{border-top:0}
.eg-q.bad{background:color-mix(in srgb,var(--rojo) 4%,transparent);box-shadow:inset 3px 0 0 var(--rojo);padding-left:14px;margin-left:-14px;padding-right:8px;border-radius:0 10px 10px 0}
.eg-qh h3{margin:2px 0 4px;font-size:16.5px;line-height:1.35}
.eg-num{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--rojo)}
.eg-req{color:var(--rojo)}
.eg-help{margin:0 0 6px;font-size:13.5px;color:var(--muted)}
.eg-asp{margin:4px 0 8px;font-size:14px;color:var(--muted)}
.eg-err{margin:8px 0 0;color:var(--rojo);font-weight:700;font-size:13.5px}
.eg-list,.eg-checks{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.eg-list label,.eg-checks label{position:relative;display:flex;cursor:pointer}
.eg-list input,.eg-checks input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.eg-list span,.eg-checks span{flex:1;display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 12px;border:1.5px solid var(--line);border-radius:10px;font-size:14px;background:var(--bg);line-height:1.3}
.eg-list span::before,.eg-checks span::before{content:"";flex:none;width:18px;height:18px;border:2px solid var(--muted);border-radius:50%;background:var(--bg)}
.eg-checks span::before{border-radius:5px}
.eg-list input:checked+span,.eg-checks input:checked+span{border-color:var(--vino);background:var(--vino-soft);font-weight:700}
.eg-list input:checked+span::before{border-color:var(--vino);background:radial-gradient(var(--vino) 0 4px,var(--bg) 5px)}
.eg-checks input:checked+span::before{border-color:var(--vino);background:var(--vino) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='m5 12.5 4.2 4.2L19 7' fill='none' stroke='white' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/14px no-repeat}
.eg-list input:focus-visible+span,.eg-checks input:focus-visible+span,.eg-ops input:focus-visible+span,.eg-mrow input:focus-visible+span,.eg-scale input:focus-visible+span{outline:3px solid var(--rojo);outline-offset:2px}
.eg-ops{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.eg-ops label{position:relative;cursor:pointer}
.eg-ops input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.eg-ops span{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border:1.5px solid var(--line);border-radius:999px;font-size:14px;font-weight:600;background:var(--bg)}
.eg-ops input:checked+span{background:var(--vino);border-color:var(--vino);color:#fff}
.eg-ops label.na span{border-style:dashed;color:var(--muted)}
.eg-ops label.na input:checked+span{background:var(--surf-2);color:var(--ink);border-color:var(--muted)}
.eg-scale{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:10px}
.eg-scale label{position:relative;cursor:pointer}
.eg-scale input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.eg-scale span{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 6px;border:1.5px solid var(--line);border-radius:12px;text-align:center;background:var(--bg)}
.eg-scale b{font-size:22px;color:var(--vino)}.eg-scale small{font-size:12px;color:var(--muted);line-height:1.2}
.eg-scale input:checked+span{background:var(--vino);border-color:var(--vino)}.eg-scale input:checked+span b,.eg-scale input:checked+span small{color:#fff}
.eg-q textarea,.eg-sub textarea{width:100%;box-sizing:border-box;margin-top:10px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:inherit;background:var(--bg);color:var(--ink)}
.eg-q textarea:focus{outline:none;border-color:var(--vino);box-shadow:0 0 0 3px color-mix(in srgb,var(--vino) 18%,transparent)}
.eg-sub{margin-top:12px;padding:12px;border-radius:12px;background:var(--vino-soft)}
.eg-sub span{font-weight:700;font-size:14px}
.eg-mt{margin-top:12px;border:1px solid var(--line);border-radius:12px;overflow:hidden}
.eg-mrow{display:grid;grid-template-columns:minmax(180px,1.6fr) repeat(var(--cols),minmax(64px,1fr));align-items:center;border-top:1px solid var(--line)}
.eg-mrow:nth-child(even){background:color-mix(in srgb,var(--surf) 60%,var(--bg))}
.eg-mhead{border-top:0;background:var(--surf)!important;font-size:12px;font-weight:700;color:var(--muted);text-align:center}
.eg-mhead span{padding:10px 4px}
.eg-ml{padding:10px 12px;font-size:14px;font-weight:600}
.eg-mrow label{position:relative;display:grid;place-items:center;min-height:46px;cursor:pointer}
.eg-mrow label input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.eg-mrow label span{width:22px;height:22px;border-radius:50%;border:2px solid var(--muted);background:var(--bg);font-size:0;overflow:hidden;transition:transform .1s}
.eg-mrow label:hover span{border-color:var(--vino);transform:scale(1.1)}
.eg-mrow label input:checked+span{border-color:var(--vino);background:radial-gradient(var(--vino) 0 6px,var(--bg) 7px)}
.eg-mrow label.na input:checked+span{border-color:var(--muted);background:radial-gradient(var(--muted) 0 6px,var(--bg) 7px)}
.eg-mrow.bad .eg-ml{color:var(--rojo)}
.eg-mrow.bad .eg-ml::after{content:" · falta";font-weight:800}
.eg-nav{display:flex;gap:10px;justify-content:space-between;align-items:center;margin-top:18px;padding-top:16px;border-top:1px solid var(--line)}
.eg-nav .btn{min-height:44px;padding:0 20px;border-radius:10px;font-weight:700}
.eg-nav .eg-save{margin-left:auto;border-color:transparent;background:none;color:var(--vino);text-decoration:underline;text-underline-offset:3px}
.eg-final,.eg-ok{text-align:center;padding:34px 28px}
.eg-final h2,.eg-ok h2{margin:10px auto 8px;font-size:clamp(22px,3vw,28px);letter-spacing:-.02em;color:var(--vino);max-width:24ch;outline:none}
.eg-final p,.eg-ok p{margin:0 auto 10px;max-width:56ch;color:var(--muted);font-size:15.5px}
.eg-final .eg-nav{justify-content:space-between}
.eg-fi,.eg-oi{display:inline-grid;place-items:center;width:64px;height:64px;border-radius:50%;background:var(--vino-soft);color:var(--rojo)}
.eg-fi svg{width:32px;height:32px;fill:currentColor}
.eg-oi{background:#1E7A4C;color:#fff}.eg-oi svg{width:34px;height:34px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}
.eg-ok-a{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px!important}
.eg-resume{display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:0 0 16px;padding:14px;border-radius:12px;background:color-mix(in srgb,#F2C964 18%,var(--bg));border:1px solid color-mix(in srgb,#E8A317 45%,var(--line))}
.eg-resume p{margin:2px 0 0;font-size:13.5px;color:var(--muted)}
.eg-vt{display:flex;gap:4px;flex-wrap:wrap;margin:0 0 16px;background:var(--surf);padding:4px;border-radius:12px;width:fit-content;max-width:100%}
.eg-vt button{border:0;background:none;border-radius:9px;padding:8px 12px;font-weight:700;font-size:13.5px;color:var(--muted);cursor:pointer}
.eg-vt button[aria-pressed=true]{background:var(--bg);color:var(--vino);box-shadow:0 1px 3px rgba(0,0,0,.08)}
.eg-pn{margin-bottom:16px}
.eg-br{display:grid;grid-template-columns:minmax(160px,1.4fr) 2fr 44px 44px;gap:10px;align-items:center;margin:7px 0;font-size:13.5px}
.eg-br i{display:block;height:10px;border-radius:999px;background:var(--surf-2);overflow:hidden}
.eg-br em{display:block;height:100%;background:var(--vino);border-radius:inherit}
.eg-br b{text-align:right}.eg-br small{color:var(--muted)}
.eg-mejora ol{margin:8px 0 0;padding-left:22px}
.eg-mejora li{margin:8px 0;display:grid;gap:1px}
.eg-mejora li span{font-size:12.5px;color:var(--muted)}.eg-mejora li em{font-style:normal;color:var(--rojo);font-weight:700;font-size:13px}
.eg-heat td.hi{background:color-mix(in srgb,#1E7A4C 14%,var(--bg))}.eg-heat td.mid{background:color-mix(in srgb,#F2C964 22%,var(--bg))}.eg-heat td.lo{background:color-mix(in srgb,var(--rojo) 12%,var(--bg))}
.eg-heat th small{font-weight:500;color:var(--muted)}
.eg-com{list-style:none;margin:0;padding:0;max-height:520px;overflow:auto}
.eg-com li{border-top:1px solid var(--line);padding:10px 0}
.eg-com li p{margin:0 0 4px;font-size:14px}.eg-com small{color:var(--muted)}
@media (max-width:720px){
 .eg-card{padding:16px}
 .eg-list,.eg-checks{grid-template-columns:1fr}
 .eg-scale{grid-template-columns:1fr}.eg-scale span{flex-direction:row;justify-content:flex-start;gap:10px;padding:10px 12px}
 .eg-mt{border:0;border-radius:0;overflow:visible;display:grid;gap:10px}
 .eg-mhead{display:none!important}
 .eg-mrow{display:flex;flex-wrap:wrap;gap:6px;padding:12px;border:1px solid var(--line)!important;border-radius:12px;background:var(--bg)!important}
 .eg-ml{flex-basis:100%;padding:0 0 4px;font-size:14.5px}
 .eg-mrow label{min-height:0;display:block}
 .eg-mrow label span{width:auto;height:auto;border-radius:999px;border:1.5px solid var(--line);font-size:13px;font-weight:600;padding:7px 11px;display:inline-block;background:var(--bg);transform:none!important}
 .eg-mrow label input:checked+span{background:var(--vino);border-color:var(--vino);color:#fff}
 .eg-mrow label.na span{border-style:dashed;color:var(--muted)}
 .eg-mrow label.na input:checked+span{background:var(--surf-2);color:var(--ink)}
 .eg-mrow.bad{border-color:var(--rojo)!important}
 .eg-nav{flex-wrap:wrap}.eg-nav .eg-save{order:3;flex-basis:100%;margin:0;text-align:center}.eg-nav .btn:not(.eg-save){flex:1}
 .eg-br{grid-template-columns:1fr 60px 36px 36px}.eg-br span{grid-column:1/-1}
}`;
const st=document.createElement('style');st.id='egCss';st.textContent=css;document.head.appendChild(st);
})();
