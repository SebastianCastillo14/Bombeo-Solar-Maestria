import {icon} from './icons.mjs';
import {esc} from './results.mjs';
import {rural, towns, getZone, filterZones, placeInfo, forTown, nearest} from './geography.mjs';
import {waterContent,sourcesContent} from './map-info.mjs';
import {createAtlas} from './atlas.mjs';

const shapes={
 search:'<circle cx="10" cy="10" r="6.8"/><path d="m15.3 15.3 5.2 5.2"/>',
 layers:'<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 minus:'<path d="M5 12h14"/>', expand:'<path d="M3 9V4a1 1 0 0 1 1-1h5M15 3h5a1 1 0 0 1 1 1v5M3 15v5a1 1 0 0 0 1 1h5m6 0h5a1 1 0 0 0 1-1v-5"/>',
 city:'<path d="M2 21h20M4 21V4h9v17m0-13h7v13M7.5 8H9M7.5 12H9m-1.5 4H9m7.5-4h1m-1 4h1"/>',
};
function symbol(key,s=20){
 return shapes[key]?`<svg class="icon i-${key}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true">${shapes[key]}</svg>`:icon(key,s);
}
const $=s=>document.querySelector(s);
function template(){
  return `<div id="cartography" role="region" aria-label="Mapa interactivo de Hunucmá, Yucatán"></div>
    <section class="finder" aria-label="Seleccionar ubicación">
      <div class="finder-body">
        <div class="finder-intro"><h1>Ubica tu proyecto</h1>
        <p>Selecciona tu colonia o localidad para iniciar la simulación de bombeo solar.</p></div>
        <div class="zone-search">${symbol('search',21)}<input type="search" id="zone-query" placeholder="Colonia, localidad o código postal" aria-label="Buscar colonia, localidad o código postal" autocomplete="off" spellcheck="false" aria-controls="zone-list">
          <button id="clear-query" type="button" aria-label="Limpiar búsqueda" hidden>${icon('close',18)}</button>
        </div>
        <div class="zone-context" hidden></div>
        <div class="zone-top"><h2 id="list-heading">Localidades</h2><button id="show-all" class="link">Ver todas</button></div>
        <div id="zone-list" aria-labelledby="list-heading"></div>
        <div id="zones-status" role="status" class="sr"></div>
        <div class="current-zone" hidden></div>
      </div>
    </section>
    <div class="map-actions">
      <button type="button" id="water-btn" class="float-btn">${icon('drop',20)}<span>Datos del agua</span></button>
      <button type="button" id="layers-btn" class="float-btn" aria-label="Capas del mapa" aria-controls="layers" aria-expanded="false">${symbol('layers',20)}<span>Capas</span></button>
    </div>
    <div id="layers" hidden>
      <div><h2>Capas del mapa</h2><button class="icon-button" id="layers-close" aria-label="Cerrar capas">${icon('close',18)}</button></div>
      <label><input type="checkbox" checked data-layer="towns"><span>Localidades</span></label>
      <label><input type="checkbox" checked data-layer="zones"><span>Colonias y pueblos</span></label>
      <label><input type="checkbox" checked data-layer="wetlands"><span>Humedales</span></label>
      <label><input type="checkbox" checked data-layer="roads"><span>Calles y carreteras</span></label>
      <label><input type="checkbox" data-layer="rural"><span>Más localidades rurales</span></label>
      <button class="link" id="sources-link">Fuentes del mapa</button>
    </div>
    <div class="map-tools">
     <div class="zoom-set">
      <button id="zoom-in" aria-label="Acercar" title="Acercar">${icon('plus',22)}</button>
      <button id="zoom-out" aria-label="Alejar" title="Alejar">${symbol('minus',22)}</button>
     </div>
     <button id="fit-home" title="Centrar en Hunucmá" aria-label="Centrar en Hunucmá">${symbol('expand')}</button>
    </div>
    <div class="map-legend"><span><i class="boundary-key"></i>Municipio de Hunucmá</span><span class="wet-key"><i></i>Humedales</span></div>
    <button class="state-overview" id="state-zoom" aria-label="Ver todo Yucatán"><div id="small-state"></div><span>Yucatán ${symbol('expand',14)}</span></button>
    <div class="credits-map"><button id="map-credits">INEGI · Fuentes del mapa</button><span>© <a target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a></span></div>
    <div class="mobile-panel">
      <button class="sheet-label" aria-controls="zone-list" aria-expanded="false"><span id="mobile-caption">Localidades de Hunucmá</span>${icon('down',19)}</button>
    </div>
    <button class="map-dismiss" aria-label="Cerrar resultados de búsqueda" hidden></button>`;
}
function choice(item){
 const town=item.id.length===9 && !item.kind;
 const local=town?forTown(item.id):[];
 const label=!town?placeInfo(item):local.length===1?'Pueblo · '+local[0].cp:local.length+(local.some(a=>a.kind==='Fraccionamiento')?' colonias y fraccionamientos':' colonias');
 const name=item.name;
 return `<button class="zone-row" data-place="${item.id}">
  <span class="zone-ico">${symbol(town&&forTown(item.id).length>1?'city':'pin',19)}</span>
  <span><b>${esc(name)}</b><small>${esc(label)}</small></span>
  ${icon('down',16)}</button>`;
}
export function mountMap({choose,modal,toast}){
 const view=$('#mapa');
 view.innerHTML=template();
 const query=$('#zone-query'),list=$('#zone-list'),mobile=matchMedia('(max-width:760px)');
 let group='',mode='main',selected='',atlas=null,listItems=[],searchTimer,moveTimer,pendingFocus=null;
 const sheet=open=>{
  view.classList.toggle('sheet-open',open);
  $('.sheet-label').setAttribute('aria-expanded',String(open));
  $('.map-dismiss').hidden=!open;
 };
 const layers=open=>{
  $('#layers').hidden=!open;
  $('#layers-btn').setAttribute('aria-expanded',String(open));
 };
 function setSelection(id){
  if(id!==selected)pendingFocus=getZone(id)||null;
  selected=id;
  const el=$('.current-zone');
  el.hidden=!id;
  el.innerHTML=id?`<button class="link" data-place="${id}">${icon('calculator',17)}Volver a ${esc(getZone(id).name)}</button>`:'';
  atlas?.setSelection(id);
 }
 const redraw=()=>{
  const value=query.value.trim();
  const t=towns.find(t=>t.id===group);
  const overview=!value&&mode==='main';
  view.classList.toggle('has-query',!overview);
  $('.finder').classList.toggle('list-mode',!overview);
  $('#clear-query').hidden=!value;
  $('.zone-context').hidden=overview;
  $('.zone-context').innerHTML=overview?'':`<button id="back-main" class="link">${icon('reset',16)}Todas las localidades</button>`;
  $('#show-all').hidden=!overview;
  let heading='Localidades principales';
  if(value){
   const hits=filterZones(value);
   const match=towns.filter(t=>forTown(t.id).length>1 && t.name.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')));
   listItems=[...match,...hits];
   heading='Resultados ('+listItems.length+')';
  }else if(t){
   listItems=filterZones('',group);heading=t.name+' ('+listItems.length+')';
  }else if(mode==='all'){
   listItems=towns.concat(rural.slice().sort((a,b)=>Number(b.census)-Number(a.census)||a.name.localeCompare(b.name,'es')));
   heading='Todas las localidades';
  }else listItems=towns;
  $('#list-heading').textContent=heading;
  $('#mobile-caption').textContent=overview?'Localidades de Hunucmá':heading;
  list.innerHTML=listItems.map(choice).join('')||`<div class="no-hits"><strong>No encontramos esa ubicación.</strong><p>Prueba con otra parte del nombre, la localidad o el código postal.</p><button class="link" id="pick-rural">Ver todas las localidades</button></div>`;
  list.scrollTop=0;
  $('#zones-status').textContent=heading;
  if(value&&listItems.length===1 && listItems[0].kind)atlas?.highlight(listItems[0]);
  else atlas?.highlight(null);
 };
 function setMain(fit=true){
  clearTimeout(searchTimer);
  mode='main';group='';query.value='';sheet(false);redraw();
  if(fit)atlas?.home();
 }
 function pick(id){
  clearTimeout(searchTimer);
  const town=towns.find(t=>t.id===id);
  const items=town?forTown(id):[];
  if(items.length>1) {
   mode='town';group=id;query.value='';redraw();
   $('#layers input[data-layer="zones"]').checked=true;
   atlas?.toggle('zones',true);atlas?.focusTown(town);sheet(false);
   if(mobile.matches)toast('Toca tu colonia en el mapa o abre la lista inferior.');
   return;
  }
  const area=town?items[0]:getZone(id);
  if(!area)return;
  query.value='';sheet(false);layers(false);setSelection(area.id);
  if(area.rings&&!$('#layers input[data-layer="zones"]').checked){
   $('#layers input[data-layer="zones"]').checked=true;
   atlas?.toggle('zones',true);
  }
  pendingFocus=area;
  choose(area);
 }
 function showAll(){
  clearTimeout(searchTimer);group='';mode='all';query.value='';redraw();sheet(mobile.matches);
 }
 function search(){
  clearTimeout(searchTimer);group='';mode='main';redraw();sheet(mobile.matches);
  if(!query.value.trim()){atlas?.home();return}
  const best=listItems[0];
  if(!best){atlas?.home();return}
  searchTimer=setTimeout(()=>{
   if(!best.kind || listItems.length>1 && best.rings && listItems.every(v=>v.id.slice(0,9)===best.id.slice(0,9)))atlas?.focusTown(towns.find(t=>best.id.startsWith(t.id)));
   else if(listItems.length===1)atlas?.focusZone(best);
   else atlas?.home();
  },300);
 }
 function displaySources(){modal('Fuentes del mapa',sourcesContent(),'wide')}
 function water(feature){modal('Agua en Hunucmá',waterContent(feature),'wide')}
 function nearby(pt){
  modal('Ubicaciones cercanas',`<p>Este punto está fuera de las colonias delimitadas. Elige una referencia cercana solo si corresponde a tu proyecto.</p>${nearest(pt).map(choice).join('')}<div class="modal-actions"><button class="btn outline" data-action="close">Volver al mapa</button></div>`);
 }
 query.oninput=search;
 query.onfocus=()=>{layers(false);if(mobile.matches)sheet(true)};
 query.onkeydown=e=>{
  if(e.key==='Enter' && listItems.length===1){e.preventDefault();pick(listItems[0].id)}
  else if(e.key==='ArrowDown'||e.key==='Enter'){e.preventDefault();list.querySelector('button')?.focus()}
  else if(e.key==='Escape'){setMain();query.blur()}
 };
 $('#clear-query').onclick=()=>{query.value='';search();query.focus()};
 $('#show-all').onclick=showAll;
 $('.sheet-label').onclick=()=>sheet(!view.classList.contains('sheet-open'));
 $('.map-dismiss').onclick=()=>{sheet(false);query.blur()};
 view.addEventListener('click',e=>{
   if(e.target.closest('#back-main'))setMain();
   if(e.target.closest('#pick-rural'))showAll();
   if(!e.target.closest('#layers,#layers-btn'))layers(false);
 });
 document.addEventListener('click',e=>{
   const el=e.target.closest('button[data-place]');if(!el)return;
   if($('dialog').open)$('dialog').close();
   pick(el.dataset.place);
 });
 document.addEventListener('keydown',e=>{
   if(!view.hidden&&e.key==='Escape'){layers(false);sheet(false)}
 });
 list.addEventListener('pointerover',e=>{
  const id=e.target.closest('button')?.dataset.place;
  if(id)atlas?.highlight(getZone(id)||towns.find(t=>t.id===id));
 });
 list.addEventListener('pointerleave',()=>atlas?.highlight(null));
 list.onkeydown=e=>{
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
   e.preventDefault();
   const next=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling;
   (next||query).focus();
  }
 };
 $('#layers-btn').onclick=()=>layers($('#layers').hidden);
 $('#layers-close').onclick=()=>layers(false);
 $('#layers').onchange=e=>{
  const key=e.target.dataset.layer;
  if(key==='wetlands')$('.wet-key').hidden=!e.target.checked;
  atlas?.toggle(key,e.target.checked);
 };
 $('#water-btn').onclick=()=>water();
 $('#map-credits').onclick=displaySources;
 $('#sources-link').onclick=displaySources;
 $('#zoom-in').onclick=()=>atlas?.zoom(1);
 $('#zoom-out').onclick=()=>atlas?.zoom(-1);
 $('#fit-home').onclick=()=>setMain();
 $('#state-zoom').onclick=()=>{setMain(false);atlas?.toggleState()};
 function enter(){
  if(!atlas) {
    try {
     atlas=createAtlas({pick,nearby,water,toast,reset:setMain,selected});
    }catch(err){
     $('#cartography').innerHTML='<p class="no-map">Mapa no disponible. Selecciona tu ubicación con el buscador.</p>';
     console.error(err);
    }
  }else atlas.resume();
  if(pendingFocus&&atlas){
   const item=pendingFocus;
   pendingFocus=null;
   const local=towns.find(t=>item.id.startsWith(t.id));
   group=local&&forTown(local.id).length>1?local.id:'';
   mode=group?'town':'main';
   query.value='';sheet(false);redraw();atlas.focusZone(item,false);
  }
  clearTimeout(moveTimer);
  moveTimer=setTimeout(()=>atlas?.resize(),70);
 }
 redraw();
 return {enter,setSelection,reset:setMain,pick,water,displaySources};
}
