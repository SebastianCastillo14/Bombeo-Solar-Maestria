import {example, check, evaluate, estimateDemand, uses} from './model.mjs';
import * as projects from './projects.mjs';
import {icon, drawIcons} from './icons.mjs';
import {groups,fields,buildFields,fillParams,readParams,showErrors} from './fields.mjs';
import {showPrograms,showMethod,locationDetails} from './content.mjs';
import {num,money,date,recovery,report,showResults,esc} from './results.mjs';

import {mountMap} from './map-ui.mjs';
import {showStudyMap} from './atlas.mjs';
import {getZone,areaText} from './geography.mjs';
const $ = s=>document.querySelector(s);
const $$ = s=>[...document.querySelectorAll(s)];
const dialog=$('dialog');
let active=null, dirty=false, page='simulador', p, r, errors, saved=[], toastTimer;
let draftName='', zoneId=null, atlas;
function applyZone(id){
  zoneId=getZone(id)?.id||null;
  $('#zone-name').textContent=areaText(zoneId);
  $('#sim-link').hidden=!zoneId;
  $('#sim-link').href=zoneId?'#simulador/'+zoneId:'#mapa';
  atlas?.setSelection(zoneId);
}
function chooseZone(area){
  clearTimeout(toastTimer);
  $('.toast').hidden=true;
  if(active&&active.zoneId!==area.id)dirty=true;
  applyZone(area.id);
  switchTab('water');
  refresh();
  location.hash='simulador/'+area.id;
}
function enterProject(){
  const next=zoneId?'simulador/'+zoneId:'mapa';
  if(location.hash==='#'+next)route();else location.hash=next;
}

function modal(title,body,kind='') {
  dialog.className=kind;
  $('.modal').innerHTML=`<div class="modal-head"><h2 id="dialog-title">${title}</h2><button type="button" class="icon-button" data-action="close" aria-label="Cerrar">${icon('close',22)}</button></div>${body}`;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
function close(){ if(dialog.open) dialog.close(); }
function toast(s) {
  const el=$('.toast');
  el.textContent=s; el.hidden=false; clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.hidden=true,3900);
}
function confirmAction(title,desc,label,handler,danger=false) {
  modal(title,`<p>${desc}</p><div class="modal-actions"><button class="btn outline" data-action="close">Cancelar</button><button class="btn ${danger?'danger':'primary'}" id="confirm">${label}</button></div>`);
  $('#confirm').onclick=async()=>{close(); await handler()};
}
function switchTab(group, focus=false) {
  for(const button of $$('[data-tab]')){
    const sel=button.dataset.tab===group;
    button.setAttribute('aria-selected',sel); button.tabIndex=sel?0:-1;
    document.getElementById(button.dataset.tab).hidden=!sel;
    if(focus && sel) button.focus();
  }
}
function refresh(){
  p=readParams();
  errors=check(p);
  const invalid=Object.keys(errors).length>0;
  showErrors(errors);
  $('#currentHsp').textContent=errors.hsp?'—':num(p.hsp,3);
  $('#live').hidden=invalid; $('#economics').hidden=invalid;
  $('#validation').hidden=!invalid;
  $('#project-line').hidden=!active && !draftName;
  $('#project-line').textContent=(active?.name||draftName)+(dirty?' · Cambios sin guardar':'');
  $('#example-message').textContent=active||draftName?'Revisa los datos y costos del proyecto antes de usar los resultados.':'Los datos iniciales son de ejemplo. Ajústalos según tu proyecto.';
  if(invalid) {
    r=null;
    const key=Object.keys(errors)[0];
    $('#validation').innerHTML=`<div>${icon('calculator',36)}<h3>Revisa los datos</h3><p>${fields[key][0]} · ${errors[key]}</p><button class="btn outline" data-action="fix">Corregir datos</button></div>`;
    $('#warnings').replaceChildren(); $('#solar-detail').replaceChildren();
    return;
  }
  r=evaluate(p);
  showResults(p,r);
}
function fix(){
  if(page!=='simulador') enterProject();
  const key=Object.keys(errors)[0];
  switchTab(Object.keys(groups).find(t=>groups[t].includes(key)));
  requestAnimationFrame(()=>document.getElementById(key).focus());
}
function load(record,fromFile=false,keepLocation=false){
  close(); active=fromFile?null:record; draftName=fromFile?record.name:'';
  dirty=fromFile;
  if(!keepLocation)applyZone(record?.zoneId||null);
  fillParams(record?.inputs||example);
  $('.extra').open=!!(record?.inputs.pressure||record?.inputs.wellFlow);
  refresh();
  switchTab('water');
  enterProject();
  if(!zoneId){atlas.reset();if(record)toast('Selecciona una colonia para completar la ubicación del proyecto.')}
  window.scrollTo(0,0);
}
function replaceDraft(fn) {
  if(!dirty) return fn();
  confirmAction('¿Reemplazar los cambios?','La simulación actual tiene cambios sin guardar. Si continúas, perderás esos cambios.','Continuar',fn);
}
function demandCalculator(){
  const use=p.use;
  const irrigation=use==='irrigation';
  const [qTitle,rTitle,units,unitsRate] = {
    irrigation:['Superficie de riego','Lámina bruta diaria','ha','mm/día'],
    livestock:['Cantidad de animales','Agua por animal','animales','L/día'],
    community:['Población atendida','Agua por persona','personas','L/día'],
    other:['Unidades de consumo','Agua por unidad','unidades','L/día']
  }[use];
  const input=(id,label,unit,step)=>`<div class="field"><label for="${id}">${label}</label><div class="control"><input id="${id}" type="number" min="${step==='1'?1:0.00001}" step="${step}" inputmode="decimal" required><span class="unit">${unit}</span></div></div>`;
  modal('Estimar demanda diaria',`<p>${uses[use]} · ${irrigation?'Usa la lámina bruta que ya incluye las pérdidas del riego. Cada milímetro sobre una hectárea equivale a 10 m³.':'Multiplica el número de unidades por su consumo diario en litros. Usa valores de tu comunidad o una medición de campo.'}</p>
    <form id="demand-form"><div class="field-grid">${input('quantity',qTitle,units,irrigation?'any':'1')}${input('rate',rTitle,unitsRate,'any')}</div>
    <div class="detail" id="demand-result" role="status">Ingresa ambos datos.</div>
    <div class="modal-actions"><button type="button" class="btn outline" data-action="close">Cancelar</button><button id="apply-demand" class="btn primary" disabled>Usar volumen</button></div></form>`);
  const form=$('#demand-form');
  let result;
  form.oninput=()=>{
    const v=estimateDemand($('#quantity').valueAsNumber,$('#rate').valueAsNumber,irrigation);
    result=Math.round(v*1e6)/1e6;
    const valid=form.checkValidity() && result>=0.001 && result<=1e6;
    $('#apply-demand').disabled=!valid;
    $('#demand-result').textContent=valid?'Demanda estimada de '+num(result,6)+' m³/día':!form.checkValidity()?'Completa ambos datos con cantidades positivas.':'Se requiere un volumen de 0.001 a 1,000,000 m³/día.';
  };
  form.onsubmit=e=>{e.preventDefault(); if($('#apply-demand').disabled)return; $('#volume').value=result; dirty=true; refresh(); close(); $('#volume').focus()};
  $('#quantity').focus();
}
function openReport(){
  if(!r) return fix();
  const name=active?.name||draftName||('Bombeo solar · '+uses[p.use]);
  modal('Reporte de bombeo solar',report(name,p,r,zoneId),'report');
}
function download(record){
  const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));
  const a=document.createElement('a');
  a.href=url; a.download=(record.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').slice(0,70)||'bombeo-solar')+'.json';
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),8000);
}
function saveDialog(copy=false) {
  if(!r) return fix();
  const update=active&&!copy;
  const proposal=copy?active.name.slice(0,60)+' (copia)':active?.name||draftName||(uses[p.use]+' · '+(getZone(zoneId)?.name||'Hunucmá'));
  modal(update?'Guardar cambios':'Guardar proyecto',`<form id="save-form">
    <label for="project-name">Nombre del proyecto</label><div class="control"><input id="project-name" maxlength="70" required value="${esc(proposal)}"></div>
    <p class="hint">Se guardará en este navegador. Para llevar el proyecto a otro dispositivo, descarga el archivo JSON desde Mis proyectos.</p><p id="save-error" role="alert"></p>
    <div class="modal-actions">${update?'<button type="button" class="btn outline" data-action="copy">Guardar copia</button>':'<button type="button" class="btn outline" data-action="close">Cancelar</button>'}<button id="save-confirm" class="btn primary">${icon('save',17)}${update?'Guardar cambios':'Guardar'}</button></div></form>`);
  const input=$('#project-name'); input.focus();input.select();
  $('#save-form').onsubmit=async event=>{
    event.preventDefault();
    if(!input.value.trim()){ $('#save-error').textContent='Escribe un nombre para el proyecto.';input.focus();return; }
    const record=projects.make(input.value,p,update?active.id:undefined,zoneId);
    const submit=$('#save-confirm');
    submit.disabled=true;
    try {
      await projects.save(record);
      active=record; dirty=false;draftName=''; close();refresh();
      if(page==='proyectos') await showProjects();
      toast('Proyecto guardado en este navegador.');
    } catch {
      $('#save-error').textContent='No se pudo guardar en este navegador. Puedes descargar el proyecto en formato JSON.';
      submit.disabled=false;
      if(!$('#fallback')) $('#save-error').insertAdjacentHTML('afterend','<button id="fallback" class="link" type="button" data-action="export">Descargar JSON</button>');
    }
  };
}
function compare(item){
  if(!r) return fix();
  const other=evaluate(item.inputs);
  const rows=[
    ['Ubicación',esc(areaText(zoneId)),esc(areaText(item.zoneId))],['Uso',uses[p.use],uses[item.inputs.use]],['Demanda diaria (m³)',num(p.volume),num(item.inputs.volume)],
    ['Caudal (m³/h)',num(r.flow),num(other.flow)],['Carga dinámica (m)',num(r.head),num(other.head)],
    ['Paneles',num(r.panels),num(other.panels)],['Potencia solar (kWp)',num(r.installed,3),num(other.installed,3)],
    ['Inversión (MXN)',money(r.capital),money(other.capital)],['Operación anual (MXN)',money(p.opex),money(item.inputs.opex)],
    ['Volumen anual (m³)',num(r.annualM3),num(other.annualM3)],['Periodo (años)',p.years,item.inputs.years],
    ['Costo por m³ (MXN)',money(r.costM3,2),money(other.costM3,2)],['Recuperación',recovery(p,r),recovery(item.inputs,other)]
  ];
  modal('Comparar proyectos',`<p class="hint">Compara alternativas con necesidades de agua y periodos equivalentes.</p>
  <div class="table-wrap"><table><thead><tr><th>Indicador</th><th>Simulación actual</th><th>${esc(item.name)}</th></tr></thead><tbody>${rows.map(([k,v,w])=>`<tr><th>${k}</th><td>${v}</td><td>${w}</td></tr>`).join('')}</tbody></table></div>
  <div class="modal-actions"><button data-action="close" class="btn primary">Listo</button></div>`,'wide');
}
async function showProjects(){
  let failed=false;
  try {saved=await projects.list()}catch{failed=true;saved=[]}
  $('#proyectos').innerHTML=`<div class="intro"><h1>Mis proyectos</h1><p>Los proyectos se guardan en este navegador. Exporta una copia para trabajar en otro dispositivo.</p></div>
  <div class="project-tools"><button class="btn primary" data-action="new">${icon('plus',18)}Nuevo proyecto</button>
  <button class="btn outline" data-action="import">${icon('folder',18)}Importar JSON</button>
  <input type="file" id="import-file" hidden accept=".json,application/json"></div>
  <div class="saved-list">${saved.map(record=>{
    const result=evaluate(record.inputs);
    return `<article class="card saved" data-id="${esc(record.id)}"><div><h2>${esc(record.name)}</h2><p class="hint">${date(record.time)} · ${uses[record.inputs.use]} · ${esc(areaText(record.zoneId))}</p>
      <p>${num(record.inputs.volume)} m³/día &nbsp; · &nbsp; ${num(result.installed,3)} kWp &nbsp; · &nbsp; ${money(result.capital)} MXN</p></div>
      <div class="actions"><button class="btn outline" data-action="open">Abrir</button><button class="btn outline" data-action="compare">Comparar</button>
      <button data-action="download" class="icon-button" aria-label="Descargar JSON" title="Descargar JSON">${icon('download')}</button>
      <button class="icon-button" data-action="delete" aria-label="Eliminar proyecto" title="Eliminar proyecto">${icon('trash')}</button></div></article>`;
  }).join('')||`<div class="card empty">${icon('folder',40)}<h2>${failed?'Almacenamiento local no disponible':'Aún no hay proyectos guardados'}</h2>
    <p>${failed?'Descarga una copia JSON de tu simulación desde el reporte.':'Ajusta los datos en el simulador y elige Guardar proyecto.'}</p>
    <a href="${zoneId?`#simulador/${zoneId}`:`#mapa`}" class="btn outline">${zoneId?`Ir al simulador`:`Elegir ubicación`}</a></div>`}</div>${saved.length?'<p class="hint">Comparar muestra el proyecto guardado junto con la simulación actual.</p>':''}`;
  $('#import-file').onchange=async event=>{
    const file=event.target.files[0]; if(!file) return;
    event.target.value='';
    try{
      if(file.size>100000)throw Error();
      const record=projects.importRecord(JSON.parse(await file.text()));
      replaceDraft(()=>{load(record,true);toast('Proyecto importado. Guárdalo para conservarlo en este navegador.')});
    }catch{toast('Selecciona un proyecto JSON válido de Bombeo Solar Rural.')}
  };
}

function menu(open) {
  $('#nav').classList.toggle('expanded',open);
  $('#menu').setAttribute('aria-expanded',open);
  $('#menu').innerHTML=icon(open?'close':'menu',24);
}
function route() {
  const [target='mapa',requested]=location.hash.slice(1).split('/');
  if(target==='simulador' && requested && getZone(requested) && requested!==zoneId){
   if(active)dirty=true;
   applyZone(requested);refresh();
  }
  page=['proyectos','apoyos','metodologia','proyecto'].includes(target)?target:target==='simulador'&&zoneId?'simulador':'mapa';
  document.body.classList.toggle('map-page',page==='mapa');
  menu(false); close();
  for(const view of $$('.view')) view.hidden=view.id!==page;
  for(const a of $$('#nav a')) {
    if(a.hash.split('/')[0]==='#'+page) {
      a.setAttribute('aria-current','page');
      document.title=a.textContent+' · Bombeo Solar Rural';
    } else a.removeAttribute('aria-current');
  }
  $('#save').hidden=page!=='simulador';
  if(page==='proyectos') showProjects();
  if(page==='mapa')atlas.enter();
  if(page==='proyecto')showStudyMap();
  window.scrollTo(0,0);
}
const actions = {
  menu:()=>menu(!$('#nav').classList.contains('expanded')),
  location:()=>modal('Hunucmá, Yucatán',locationDetails()),
  'change-location':()=>{ location.hash='mapa' },
  water:()=>atlas.water(),
  'map-sources':()=>atlas.displaySources(),
  demand:demandCalculator,
  fix,close,
  reset:()=>confirmAction('¿Restablecer los datos?','Se cargarán los valores de ejemplo de Hunucmá. Los proyectos guardados se conservarán.','Restablecer',()=>load(null,false,true)),
  report:openReport,
  save:()=>saveDialog(),copy:()=>saveDialog(true),
  print:()=>window.print(),
  'edit-costs':()=>{switchTab('costs');$('.data-card').scrollIntoView({block:'start'});$('#unitCost').focus({preventScroll:true})},
  export:()=>download(projects.make($('#project-name')?.value.trim()||active?.name||draftName||'Bombeo solar Hunucmá',p,undefined,zoneId)),
  import:()=>$('#import-file').click(),
  new:()=>replaceDraft(()=>load(null)),
  open:item=>replaceDraft(()=>load(item)),
  compare, download,
  delete:item=>confirmAction('¿Eliminar proyecto?',`Se eliminará «${esc(item.name)}» de este navegador. Esta acción es permanente.`,'Eliminar',async()=>{
    try {
      await projects.remove(item.id);
      if(active?.id===item.id) {draftName=active.name;active=null;dirty=true;refresh()}
      await showProjects();toast('Proyecto eliminado.');
    }catch{toast('No se pudo eliminar el proyecto.')}
  },true)
};
drawIcons();
atlas=mountMap({choose:chooseZone,modal,toast});
buildFields();
$('#apoyos').innerHTML=showPrograms();
$('#metodologia').innerHTML=showMethod();
$('.methods .text-panel:last-child').insertAdjacentHTML('beforeend','<div class="place-links"><button class="link" data-action="map-sources">Fuentes del mapa</button><button class="link" data-action="water">Datos del agua</button></div>');
fillParams(example);
refresh();
$('#params').addEventListener('input',()=>{dirty=true;refresh()});
$('#params').addEventListener('submit',e=>e.preventDefault());
$('.tabs').addEventListener('keydown',e=>{
  const tabs=$$('[data-tab]');
  const i=tabs.indexOf(e.target);
  const target={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
  if(target!==undefined){e.preventDefault();switchTab(tabs[target].dataset.tab,true)}
});
document.addEventListener('click',e=>{
  if(!e.target.closest('#menu') && $('#nav').classList.contains('expanded')) menu(false);
  const button=e.target.closest('button');
  if(!button) return;
  const {tab,action,help}=button.dataset;
  if(tab) return switchTab(tab);
  if(help){
    const [label,,explain]=fields[help];
    const demandLink=help==='volume'?'<button class="btn outline" data-action="demand">Calcular demanda</button>':'';
    modal(label,`<p>${explain}</p><div class="modal-actions">${demandLink}<button data-action="close" class="btn primary">Entendido</button></div>`);
    return;
  }
  const id=button.closest('[data-id]')?.dataset.id;
  if(action) actions[action]?.(id?saved.find(x=>x.id===id):undefined);
});
dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
// Imprimir en el flujo habitual de la página permite dividir el reporte entre hojas.
window.addEventListener('beforeprint',()=>{
  if(!dialog.open || !dialog.classList.contains('report')) return;
  const copy=document.createElement('div');
  copy.className='print-copy report';
  copy.innerHTML=$('.modal').innerHTML;
  copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  document.body.append(copy);
});
window.addEventListener('afterprint',()=>$('.print-copy').forEach(el=>el.remove()));
window.addEventListener('hashchange',route);
route();

