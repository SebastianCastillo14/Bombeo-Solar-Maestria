import {border, towns, areas, rural, size, contains, zoneAt, getZone, forTown} from './geography.mjs';
import {esc} from './results.mjs';

const $=s=>document.querySelector(s);
const loadGeo=name=>fetch('geo/'+name+'.json').then(r=>{if(!r.ok)throw Error(name);return r.json()});
const latlon=([x,y])=>[y,x];
const mark=`<svg viewBox="0 0 32 40" width="32" height="40" aria-hidden="true"><path fill="currentColor" stroke="white" stroke-width="2.1" d="M16 1.5C7.8 1.5 1.5 7.9 1.5 16c0 9.4 14.5 22.4 14.5 22.4S30.5 25.4 30.5 16C30.5 7.9 24.2 1.5 16 1.5Z"/><circle fill="white" cx="16" cy="15.8" r="5.3"/></svg>`;
const boundsFor=rings=>window.L.latLngBounds(rings.flat().map(latlon));
const terrain={state:'#ecf1e5',near:'#e2e8dc',sea:'#a6dbef',blue:'#0768d8',wetland:'#6bc9c1'};

let regionalData;
function loadRegion(){
 return regionalData??=loadGeo('base').catch(error=>{regionalData=undefined;throw error});
}
// El recuadro y la ficha del proyecto comparten la cartografía del estado.
function stateOutline(data){
 const mainland=data.state.reduce((a,b)=>a[0].length>b[0].length?a:b);
 const pts=mainland[0];
 const min=Math.min(...pts.map(p=>p[0])),max=Math.max(...pts.map(p=>p[1]));
 const path=polys=>polys.map(r=>r.map(([x,y],i)=>(i?'L':'M')+((x-min)*29).toFixed(1)+' '+((max-y)*31).toFixed(1)).join('')+'Z').join('');
 const borders=data.divisions.map(line=>path([line]).slice(0,-1)).join('');
 return `<path class="region-fill" d="${path(mainland)}"/><path class="region-lines" fill="none" d="${borders}"/><path class="region-focus" d="${path(border)}"/>`;
}
function inset(data){
 $('#small-state').innerHTML=`<svg viewBox="-8 -3 100 71" aria-hidden="true">${stateOutline(data)}</svg>`;
}
export async function showStudyMap(){
 const container=$('#study-map');
 if(container.hasChildNodes())return;
 try{
  const data=await loadRegion();
  container.innerHTML=`<svg viewBox="-48 -3 138 72" aria-hidden="true">
   ${stateOutline(data)}
   <path d="M 11 18 H -1 L -7 24 H -40" fill="none" stroke="#256bbb" stroke-width=".65"/>
   <circle cx="11" cy="18" r="2.1" fill="#094795" stroke="white" stroke-width=".85"/>
   <text x="-40" y="21" fill="#124a89" font-size="6.3" font-weight="700">Hunucmá</text>
  </svg>`;
 }catch{container.hidden=true}
}
export function createAtlas({pick,nearby,water,toast,reset,selected}){
 const L=window.L;
 const map=L.map('cartography',{
   zoomControl:false, attributionControl:false,preferCanvas:true, zoomSnap:.1,zoomDelta:.75,
   wheelPxPerZoomLevel:96,minZoom:6.6,maxZoom:18,zoomAnimation:false,markerZoomAnimation:false,
   maxBounds:[[18.0,-93.2],[23.6,-85.0]],maxBoundsViscosity:.8,inertia:true,keyboard:true
 });
 const municipal=boundsFor(border),stateBounds=L.latLngBounds([[19.53,-90.42],[21.65,-87.52]]);
 const flags={roads:true,zones:true,wetlands:true,towns:true,rural:false};
 let base,roads,streets,selection=selected,hovered=null,stateView=false,idle=true,queued=0;
 const layers=L.layerGroup().addTo(map),labels=L.layerGroup().addTo(map),pins=L.layerGroup().addTo(map);
 const pop=L.layerGroup().addTo(map);
 const cityLimits=new Map(towns.map(t=>[t.id,boundsFor(forTown(t.id).flatMap(item=>item.rings))]));
 const mobile=()=>matchMedia('(max-width:760px)').matches;
 const stateShow=()=>map.getZoom()<8.7;
 const hasFocus=z=>z>=12.4;
 const hasWetlands=z=>flags.wetlands&&z>=8.7;
 const opts=(wide=false)=>{
   const panel=$('.finder').getBoundingClientRect();
   const w=map.getSize().x,h=map.getSize().y;
   if(mobile()) return {paddingTopLeft:[wide?15:28,Math.min(176,Math.max(123,$('.map-actions').getBoundingClientRect().bottom-$('#cartography').getBoundingClientRect().top+4))],paddingBottomRight:[wide?15:38,Math.min(h*.28,132)],animate:false};
   const offset=Math.min(panel.right+Math.max(22,w*.027),w*.47);
   return {paddingTopLeft:[offset,wide?82:94],paddingBottomRight:[wide?72:w>1150?138:85,wide?88:119],animate:false};
 };
 function fit(box,settings={}){
  map.invalidateSize({animate:false,pan:false});
  map.fitBounds(box,{...opts(true),...settings,animate:false});
 }
 function home(){
  idle=true;stateView=false;hovered=null;
  const pad=opts();
  if(!mobile()&&map.getSize().y<610){
   pad.paddingTopLeft[1]=58;pad.paddingBottomRight[1]=65;
  }
  fit(municipal,pad);idle=true;
  render();
 }
 function state(){
  stateView=true;idle=false;
  fit(stateBounds,{maxZoom:8.5});
  render();
 }
 function focusTown(town){
  if(!town)return;
  stateView=false;idle=false;
  fit(cityLimits.get(town.id),{maxZoom:15.8});
  render();
 }
 function focusZone(z,preview=true){
  if(!z)return;
  idle=false;stateView=false;
  if(z.rings)fit(boundsFor(z.rings),{maxZoom:16.45});
  else fit(L.latLngBounds([latlon(z.point)]),{maxZoom:15});
  if(preview)highlight(z);else render();
 }
 function pinned(coords,html,cls,handler,title){
   const marker=L.marker(latlon(coords),{
    icon:L.divIcon({className:cls,iconSize:[0,0],iconAnchor:[0,0],html}),
    interactive:!!handler,keyboard:!!handler,title,alt:title||'',bubblingMouseEvents:false,riseOnHover:true
   });
   if(handler)marker.on('click',e=>{L.DomEvent.stopPropagation(e);handler()});
   (handler?pins:labels).addLayer(marker);
   if(handler)marker.getElement()?.setAttribute('aria-label',title);
   return marker;
 }
 function mapLayer(type,coords,style){
   if(!coords?.length)return;
   const item=type==='MultiLineString'?L.polyline(L.GeoJSON.coordsToLatLngs(coords,1),{interactive:false,weight:1,smoothFactor:.45,...style})
    : L.polygon(L.GeoJSON.coordsToLatLngs(coords,2),{interactive:false,stroke:false,fill:true,fillOpacity:1,smoothFactor:.4,...style});
   layers.addLayer(item);
   return item;
 }
 const poly=(paths,color,extra={})=>mapLayer('MultiPolygon',paths,{fillColor:color,...extra});
 const lines=(paths,color,weight,extra={})=>mapLayer('MultiLineString',paths,{color,weight,...extra});
 const major=()=>[roads.trunk,roads.primary,roads.secondary,roads.tertiary];
 function drawUnderlay(zoom){
   if(!base)return;
   poly(base.adjacent,terrain.near);
   poly(base.state,terrain.state);
   if(zoom<9.2){
    lines(base.divisions,'#adbfb4',.84,{opacity:.83});
    lines(base.state.flat().filter(r=>r.length>600),'#94ac9d',1.2);
   }
   else lines(base.divisions,'#96ada7',1,{dashArray:'5 5',opacity:.78});
   if(zoom>=8.7){
    if(roads){
      poly(roads.woods,'#bfdfb6',{fillOpacity:.7});
      poly(roads.built,'#e6e4da');
    }
    poly(base.urban,'#e6e2d6',{fillOpacity:.95});
    if(hasWetlands(zoom)){
     for(const feature of base.water){
      const waterColor=feature.kind==='Laguna costera'?'#33b3bd':feature.category==='Creado'?'#2b9fa7':terrain.wetland;
      poly(feature.polygons,waterColor,{fillOpacity:.75});
     }
    }
    if(roads)poly(roads.water,terrain.sea);
    if(flags.roads&&roads){
     const thick=Math.max(.95,Math.min(5.9,(zoom-8.1)*.89));
     if(zoom>9.3)lines(roads.minor,'#fff',zoom>13?2.9:zoom>=11?1.65:1.07,{opacity:.97});
     lines(roads.rail,'#c0babc',1,{dashArray:'3 5'});
     const roadsMain=major();
     for(const [i,road] of roadsMain.entries()){
      const w=thick*(i<2?1.35:i===2?1.2:1);
      lines(road,i<2?'#e0c482':'#d3d4c3',w+1.6);
     }
     for(const [i,road]of roadsMain.entries()){
      lines(road,i<2?'#ffe09c':'#fffdf8',thick*(i<2?1.35:i===2?1.2:1));
     }
    }
   }
   if(zoom>11.4&&streets){
    poly(streets.blocks,'#e0dfd9');
    if(flags.roads)lines(streets.lines,'#ffffff',Math.max(1.2,Math.min(11,(zoom-11)*1.6)));
   }
 }
 const boxes=[];
 function free(x,y,w,h,remember=true,margin=0){
  const box=[x-w/2-margin,y-h/2-margin,x+w/2+margin,y+h/2+margin];
  const available=!boxes.some(([a,b,c,d])=>box[0]<c && box[2]>a && box[1]<d && box[3]>b);
  if(available&&remember)boxes.push(box);
  return available;
 }
 function xy(pt){return map.latLngToContainerPoint(latlon(pt))}
 const onScreen=pt=>map.getBounds().pad(.04).contains(latlon(pt));
 function tag(town,core=false){
   const p=xy(town.point),sid=town.id.slice(-1);
   const name=town.name;
   const w=name.length*7.8+16;
   const small=map.getZoom()<10.2;
   const offset=small?17:23;
   const narrow=small||mobile();
   let pos=sid==='4'?'north':sid==='1'||sid==='2'?'west':sid==='5'?(narrow?'below':'west'):'east';
   if(sid==='3' && (p.x+offset+w>map.getSize().x-16||narrow))pos=narrow?'above':'north';
   if(core)pos='south';
   const offsets={east:[w*.5+offset,-16],west:[-w*.5-offset,-16],north:[0,-offset-30],south:[0,14],above:[-w*.5+12,-61],below:[-w*.5+14,14]};
   const t=pos;
   const [dx,dy]=offsets[t];
   boxes.push([p.x+dx-w*.5,p.y+dy-14,p.x+dx+w*.5,p.y+dy+14]);
   boxes.push([p.x-14,p.y-(small?24:39),p.x+14,p.y+4]);
   const go=()=>core?reset():pick(town.id);
   pinned(town.point,`<span class="pin-pin">${mark}</span><span class="pin-label side-${t}">${esc(name)}</span>`,'town-pin interactive-pin '+(small?'tiny ':'')+(sid==='1'?'main-town ':'')+(hovered?.id===town.id?'hover':''),go,core?'Ver municipio de Hunucmá':name);
 }
 function drawText(z) {
   boxes.length=0;
   const detail=hasFocus(z),overview=stateShow();
   if(overview){
     const middle=xy([-88.91,20.65]);
     boxes.push([middle.x-55,middle.y-14,middle.x+55,middle.y+14]);
     tag({id:'310380001',name:'Hunucmá',point:[-90.046,21.086]},true);
   }else if(flags.towns){
     for(const t of towns){
      if(!onScreen(t.point))continue;
      if(!detail)tag(t);
     }
   }
   if(detail && flags.zones){
    const visible=areas.filter(a=>onScreen(a.point)).sort((a,b)=>size(b)-size(a));
    for(const item of visible){
      const pt=xy(item.point);
      const isSmall=item.kind==='Fraccionamiento'||item.name==='Chimay';
      const isActive=item.id===selection||item.id===hovered?.id;
      if(isSmall && z<15 && !isActive)continue;
      const txt=item.name;
      if(!free(pt.x,pt.y,Math.min(txt.length,15)*7.7+16,txt.length>15?38:21,true,2)&&!isActive)continue;
      pinned(item.point,'<span>'+esc(txt)+'</span>','area-tag interactive-pin '+(isActive?'active ':isSmall?'small':''),()=>pick(item.id),item.name+' · '+item.kind+' · '+item.town);
    }
   }
   if(flags.rural&&!overview){
    for(const site of rural){
      if(site.id===selection)continue;
      if(!onScreen(site.point))continue;
      const p=xy(site.point);
      if(!free(p.x,p.y,22,22,true,1))continue;
      const name=site.name;
      const canLabel=(site.census||z>=14)&&free(p.x,p.y+16,name.length*6.5+6,16,true,1);
      pinned(site.point,'<span class="tiny-dot"></span>'+(canLabel?'<span class="rural-label">'+esc(name)+'</span>':''),'rural-pin interactive-pin',()=>pick(site.id),name+' · '+site.id.slice(-4));
    }
   }
   if(!base)return;
   for(const [x,y,name,population] of base.centers) {
     if(population<(z<7.7?27500:z<8.7?17000:z<9.3?6500:z<10.4?3100:z<11.5?1400:0))continue;
     if(!onScreen([x,y]))continue;
     const pt=xy([x,y]);
     const big=population>100000;
     const edge=name.length*(big?5:4)+9;
     if(pt.x<edge||pt.x+edge>map.getSize().x || pt.y<11 || pt.y>map.getSize().y-30)continue;
     if(!free(pt.x,pt.y,(big?10:8)*name.length+12,big?46:27,true,4))continue;
     pinned([x,y],'<span>'+esc(name)+'</span>','map-type city-label '+(big?'large':''));
   }
   const oceanPt=overview?[-89.22,22.06]:[-90.145,21.256];
   if(onScreen(oceanPt)&&xy(oceanPt).y>19&&xy(oceanPt).x>66)pinned(oceanPt,'<span>Golfo de México</span>','map-type gulf');
   if(overview){
     pinned([-88.91,20.65],'<span>YUCATÁN</span>','map-type state-name');
     if(!mobile()&&xy([-90.29,19.72]).x>65)pinned([-90.29,19.72],'<span>CAMPECHE</span>','map-type state-name secondary');
     if(!mobile()&&xy([-87.46,20.16]).x<map.getSize().x-83)pinned([-87.46,20.16],'<span>QUINTANA ROO</span>','map-type state-name secondary');
   }
   if(z>15.35&&streets&&flags.roads){
    for(const [s,line] of streets.streets){
     if(!s || !onScreen(line[0]) || s.length>17)continue;
     const a=xy(line[0]),b=xy(line.at(-1));
     let angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
     if(angle>90)angle-=180;if(angle<-90)angle+=180;
     const pos=[(line[0][0]+line.at(-1)[0])/2,(line[0][1]+line.at(-1)[1])/2],pt=xy(pos);
     if(!free(pt.x,pt.y,92,42,true,6))continue;
     const name=/^[0-9]/.test(s)?'C. '+s:s;
     pinned(pos,`<span style="transform:translate(-50%,-50%) rotate(${angle.toFixed(1)}deg)">${esc(name)}</span>`,'map-type street-label');
    }
   }
 }
 function drawZones(z){
   const detail=hasFocus(z),overview=stateShow();
   poly([border],terrain.blue,{fillOpacity:overview?.59:detail?.015:.095,stroke:true,weight:overview?1.8:2.8,color:terrain.blue,opacity:1});
   if(!(flags.zones&&z>=10.5))return;
   for(const item of areas){
    const active=item.id===selection;
    const layer=poly([item.rings],active?'#147aff':'#559ffa',{fillOpacity:active?.31:detail?.105:.14,stroke:true,color:active?'#0058c3':'#347bd4',weight:active?2.9:detail?1.4:.7,opacity:detail?.9:.5});
    if(layer)layer.options.className='area';
   }
 }
 function highlight(v) {
   if(!map._loaded)return;
   hovered=v;
   pop.clearLayers();
   if(v){
    if(v.rings&&flags.zones){
     L.polygon(L.GeoJSON.coordsToLatLngs(v.rings,1),{color:'#005dbb',weight:2.6,interactive:false,fillOpacity:.26}).addTo(pop);
    }else{
     L.circleMarker(latlon(v.point),{radius:18,weight:2,color:'#036cd9',fillOpacity:.2,interactive:false}).addTo(pop);
    }
   }
   document.querySelectorAll('#cartography .town-pin').forEach(el=>el.classList.toggle('hover',v?.name===el.getAttribute('aria-label')));
 }
 function render(){
  if(!map._loaded||$('#mapa').hidden)return;
  layers.clearLayers();labels.clearLayers();pins.clearLayers();
  const z=map.getZoom();
  stateView=stateShow();
  $('#state-zoom').classList.toggle('showing-state',stateView);
  $('#state-zoom span').firstChild.nodeValue=stateView?'Hunucmá ':'Yucatán ';
  $('#state-zoom').setAttribute('aria-label',stateView?'Volver a Hunucmá':'Ver todo Yucatán');
  $('.map-legend').classList.toggle('state-level',stateView);
  drawUnderlay(z);drawZones(z);drawText(z);
  $('.map-legend').classList.toggle('in-town',hasFocus(z));
  if(selection&&getZone(selection)?.kind==='Localidad rural'&&z>=12.4){
    const site=getZone(selection);
    pinned(site.point,`<span class="pin-pin">${mark}</span><span class="pin-label side-south">${esc(site.name)}</span>`,'town-pin interactive-pin',()=>pick(selection),site.name);
  }
  highlight(hovered);
  if(z>=11.4&&!streets){
    streets={lines:[],blocks:[],streets:[]};
    loadGeo('streets').then(d=>{streets={...d,lines:d.streets.map(s=>s[1])};schedule()}).catch(()=>toast('No se cargaron las calles. Puedes seleccionar la colonia por nombre.'));
  }
 }
 function schedule(){
  if(!queued)queued=requestAnimationFrame(()=>{queued=0;render()});
 }
 function toggle(key,value){flags[key]=value;render()}
 function resize(){map.invalidateSize({pan:false,animate:false});if(idle)home();else schedule()}
 map.on('dragstart zoomstart',()=>{idle=false});
 map.on('moveend',schedule);
 let pointerZone=null;
 const pointer=(area=null)=>{
  if(area===pointerZone)return;
  pointerZone=area;
  $('#cartography').classList.toggle('over-zone',!!area);
  highlight(area);
 };
 if(matchMedia('(any-hover:hover)').matches){
  map.on('mousemove',e=>{
   if(e.originalEvent.buttons||!hasFocus(map.getZoom())||!flags.zones)return pointer();
   pointer(zoneAt([e.latlng.lng,e.latlng.lat])||null);
  });
  map.on('mouseout zoomstart dragstart',()=>pointer());
 }
 map.on('click',e=>{
  const pos=[e.latlng.lng,e.latlng.lat];
  if(stateShow()){
   if(contains(pos,border)||map.distance(e.latlng,[21.086,-90.046])<30000)reset();
   else toast('Por ahora, el simulador cubre el municipio de Hunucmá.');
   return;
  }
  const area=zoneAt(pos);
  if(area&&flags.zones){
    if(map.getZoom()<12.4&&forTown(area.id.slice(0,9)).length>1)pick(area.id.slice(0,9));
    else pick(area.id);
    return;
  }
  if(!contains(pos,border)){toast('Elige una ubicación dentro de Hunucmá, marcada con el borde azul.');return}
  const wetland=hasWetlands(map.getZoom())&&base?.water.find(f=>f.polygons.some(rings=>contains(pos,rings)));
  if(wetland&&!area){water(wetland);return}
  if(map.getZoom()<12.4){
    idle=false;
    fit(L.latLngBounds([e.latlng]),{maxZoom:12.9});
  }else if(!area)nearby(pos);
  else toast('Activa la capa de colonias para elegir un asentamiento.');
 });
 home();
 const root=document.querySelector('#cartography');
 const observer=new ResizeObserver(()=>{if(root.offsetWidth>0)resize()});
 observer.observe(root);
 loadRegion().then(d=>{base=d;inset(base);schedule()}).catch(()=>toast('Cartografía parcial. Puedes usar la lista de colonias.'));
 loadGeo('roads').then(d=>{roads=d;schedule()}).catch(()=>toast('No se pudieron cargar las carreteras.'));
 return {
  home,resize,focusZone,focusTown,toggle,highlight,
  setSelection(id){selection=id;schedule()},
  resume(){map.invalidateSize({pan:false});schedule()},
  toggleState(){if(stateView)home();else state()},
  zoom(amount){idle=false;map.setZoom(map.getZoom()+amount,{animate:false})}
 };
}
