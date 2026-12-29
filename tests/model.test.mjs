import test from 'node:test';
import assert from 'node:assert/strict';
import {example, check, evaluate, estimateDemand} from '../dist/model.mjs';
import {importRecord,make} from '../dist/projects.mjs';
const close = (actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8, `${actual} vs ${expected}`);
const result = params=>evaluate({...example,...params});

test('Carga constante de 25 m y 60 m³ en cinco horas', ()=>{
  const r=result({});
  assert.equal(r.head,25); assert.equal(r.flow,12);
  close(r.hydraulic,4.0875);close(r.electric,8.175);close(r.pumpKW,1.635);
  close(r.required,2.04375);assert.equal(r.panels,4);close(r.installed,2.2);
  assert.equal(r.capital,42800);assert.equal(r.annualM3,18000);
  close(r.costM3,78800/360000);close(r.payback,42800/10200);assert.equal(r.net,161200);
});
test('La demanda admite riego, viviendas y ganado',()=>{
  close(estimateDemand(2,4,true),80); close(estimateDemand(230,70),16.1); close(estimateDemand(25,40),1);
});
test('Con menos sol domina el balance diario y con menos horas domina la potencia',()=>{
  const a=result({volume:80,hsp:4.8});
  assert.ok(a.balance>a.byPower);assert.equal(a.panels,6);
  const b=result({volume:80,hours:3});
  assert.ok(b.balance<b.byPower);assert.equal(b.panels,9); close(a.electric,b.electric);
});
test('Redondea solo si la potencia rebasa un panel entero',()=>{
  assert.equal(result({volume:80,watts:545}).panels,5);
  assert.equal(result({volume:80.01,watts:545}).panels,6);
});
test('Presión, aforo y datos insuficientes',()=>{
  close(result({pressure:0.981}).head,35);
  assert.equal(result({wellFlow:11}).warnings.length,1);
  assert.equal(result({wellFlow:12}).warnings.length,0);
  for (const edit of [{hours:0},{pr:0},{efficiency:110},{volume:-1},{days:366},{days:20.5},{years:0},{hsp:null},{unitCost:0,pump:0,extras:0},{level:0,rise:0,friction:0}]){
    assert.ok(Object.keys(check({...example,...edit})).length);assert.throws(()=>result(edit));
  }
});
test('Distingue gasto desconocido, ahorro nulo y sobrecosto',()=>{
  const a=result({baseline:null});
  assert.equal(a.payback,null);assert.equal(a.costBase,null);assert.equal(a.savings,null);assert.equal(a.net,null);
  assert.equal(result({baseline:1800}).payback,null);
  assert.equal(result({baseline:900}).savings,-900);assert.equal(result({baseline:0}).net,-78800);
});
test('Mantiene los datos del proyecto al exportar e importar sin reutilizar su identificador',()=>{
  const item=make('Caso local',example);
  const restored=importRecord(JSON.parse(JSON.stringify(item)));
  assert.deepEqual(restored.inputs,item.inputs);assert.notEqual(restored.id,item.id);
  for(const data of [null,{}, {...item,place:'otra'}, {...item,inputs:{...example,hours:'0'}},{...item,inputs:{...example,use:['community']}}]){
    assert.throws(()=>importRecord(data));
  }
});
