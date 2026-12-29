import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {border,areas,towns,forTown,filterZones,contains,areaText,options,zoneAt,rural,getZone,nearest} from '../dist/geography.mjs';
import {importRecord,make} from '../dist/projects.mjs';
import {example} from '../dist/model.mjs';

test('Los asentamientos del catastro se agrupan en cinco localidades y tienen claves únicas',()=>{
 assert.equal(areas.length,35);
 assert.deepEqual(towns.map(t=>forTown(t.id).length),[27,5,1,1,1]);
 assert.equal(new Set(options.map(o=>o.id)).size,options.length);
 assert.equal(rural.length,115);
 for(const item of options){
  assert.ok(contains(item.point,border),item.name);
  assert.equal(getZone(item.id),item);
 }
});
test('Cada etiqueta está dentro del polígono que abre y los huecos se respetan',()=>{
 for (const item of areas)assert.equal(zoneAt(item.point)?.id,item.id,item.name);
 const rings=[[[0,0],[0,5],[5,5],[5,0],[0,0]],[[1,1],[1,4],[4,4],[4,1],[1,1]]];
 assert.equal(contains([.5,2],rings),true);
 assert.equal(contains([2,2],rings),false);
 assert.equal(zoneAt([-89.625,20.97]),undefined);
 assert.equal(nearest(rural[0].point)[0].id,rural[0].id);
});
test('La búsqueda admite C.P., abreviaturas, acentos y nombres homónimos',()=>{
 assert.equal(filterZones('97350').length,27);
 assert.equal(filterZones('97353').length,7);
 assert.equal(filterZones('97356')[0].name,'Sisal');
 assert.equal(filterZones('fatima')[0].id,'3103800010005');
 assert.deepEqual(filterZones('centro').map(r=>r.town),['Hunucmá','Texán de Palomeque']);
 assert.equal(filterZones('San Martin').length,2);
 assert.equal(filterZones('fracc. san martin')[0].kind,'Fraccionamiento');
 assert.equal(filterZones('col. SAN MARTÍN')[0].kind,'Colonia');
 assert.equal(filterZones('centro','310380005').length,1);
 assert.equal(filterZones('Búsqueda sin resultado improbable').length,0);
});
test('El reporte distingue la localidad y evita duplicar el nombre del pueblo',()=>{
 assert.equal(areaText('3103800040001',true),'Sisal, Hunucmá, Yucatán · C.P. 97356');
 assert.equal(areaText('3103800050002',true),'Col. Centro, Texán de Palomeque, Hunucmá, Yucatán · C.P. 97353');
 assert.equal(areaText('3103800010005'),'Col. Fátima, Hunucmá');
});
test('El formato BSR-1 conserva referencias, rechaza claves falsas y admite la versión anterior',()=>{
 const item=make('Terreno',example,undefined,areas[3].id);
 const restored=importRecord(JSON.parse(JSON.stringify(item)));
 assert.equal(restored.zoneId,item.zoneId);
 assert.deepEqual(restored.inputs,example);
 assert.throws(()=>importRecord({...item,zoneId:'3103800019999'}));
 delete item.zoneId;
 assert.equal(importRecord(item).zoneId,null);
});
test('La cartografía local incluye los humedales dentro del municipio y las calles',()=>{
 const read=name=>JSON.parse(readFileSync(new URL('../dist/geo/'+name+'.json',import.meta.url),'utf8'));
 const {water,divisions,state}=read('base');
 assert.ok(divisions.length&&state.length);
 assert.equal(new Set(water.map(f=>f.id)).size,16);
 assert.equal(water.filter(f=>f.kind==='Marisma').length,11);
 assert.equal(water.filter(f=>f.kind==='Laguna costera').length,1);
 assert.equal(water.filter(f=>f.category==='Creado').length,4);
 assert.ok(water.every(f=>f.polygons[0][0].length>=4));
 const point=[-90.152387,21.069837];
 assert.ok(contains(point,border));
 assert.equal(water.find(f=>f.polygons.some(r=>contains(point,r)))?.id,40293);
 assert.equal(read('streets').streets.length,1849);
 assert.ok(read('roads').primary.length);
});
