import data from './geo/places.mjs';

export const border=data.border;
export const towns=['0001','0005','0004','0002','0003'].map(n=>data.towns.find(t=>t.id==='31038'+n));
const findTown=id=>towns.find(v=>id.startsWith(v.id));
export const areas=data.areas.map(a=>({...a,town:findTown(a.id).name}));
export const rural=data.rural.map(a=>({...a,kind:'Localidad rural',town:'Hunucmá'}));
export const options=[...areas,...rural];
export const forTown=id=>areas.filter(a=>a.id.startsWith(id));
const lookup=new Map(options.map(p=>[p.id,p]));
export function getZone(id){return lookup.get(id)}
export function areaText(id,full=false){
  const v=getZone(id);
  if(!v)return 'Hunucmá, Yucatán';
  const type=v.kind==='Fraccionamiento'?'Fracc. ':v.kind==='Colonia'?'Col. ':'';
  const town=v.town===v.name||v.town==='Hunucmá'&&full?'':', '+v.town;
  return type+v.name+town+(full?', Hunucmá, Yucatán'+(v.cp?' · C.P. '+v.cp:''):'');
}
export function placeInfo(v){
  if(v.kind==='Localidad rural')return 'Localidad rural · Clave '+v.id.substring(5);
  return v.kind+(v.name!==v.town?' · '+v.town:'')+' · '+v.cp;
}
export const normalize = (s='') => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function filterZones(query,townId=''){
  const term=normalize(query).replace(/^(col|fracc) /,(_,kind)=>kind==='col'?'colonia ':'fraccionamiento ');
  const parts=term.split(' ');
  const items=townId?forTown(townId):options;
  const match=v=>normalize([v.kind,v.name,v.rings?v.town:'',v.cp,v.id].join(' '));
  const rank=v=>(!v.rings?100:0)+(normalize(v.name)===term?0:normalize(v.name).startsWith(term)?1:2);
  return items.filter(v=>parts.every(word=>match(v).includes(word))).sort((a,b)=>
    rank(a)-rank(b)||a.name.localeCompare(b.name,'es')||a.town.localeCompare(b.town,'es'));
}
// Coordenadas en orden longitud, latitud. Los huecos en los polígonos se excluyen.
function insideRing([x,y],ring){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [xi,yi]=ring[i], [xj,yj]=ring[j];
    if((yi>y)!==(yj>y) && x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;
  }
  return inside;
}
export function contains(point,rings){
  return insideRing(point,rings[0]) && !rings.slice(1).some(ring=>insideRing(point,ring));
}
const byArea=areas.slice().sort((a,b)=>size(a)-size(b));
export function size(a){
  const ring=a.rings[0];
  return Math.abs(ring.slice(1).reduce((acc,[x,y],i)=>acc+ring[i][0]*y-x*ring[i][1],0)*.5);
}
export const zoneAt=point=>byArea.find(a=>contains(point,a.rings));
export const km=(a,b)=>Math.hypot((a[0]-b[0])*103.9,(a[1]-b[1])*110.7);
export function nearest(point){
  return options.slice().sort((a,b)=>km(point,a.point)-km(point,b.point)).slice(0,3);
}
