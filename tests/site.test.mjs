import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync,readdirSync} from 'node:fs';

const root=new URL('../dist/',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
const html=read('index.html');

test('Los enlaces del menú llevan a secciones existentes y El proyecto presenta al equipo',()=>{
 const nav=html.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1];
 const pages=[...nav.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
 assert.ok(pages.includes('proyecto')&&pages.includes('mapa')&&pages.includes('simulador'));
 for(const id of pages) assert.ok(html.includes('id="'+id+'"'),id);
 const project=html.split('id="proyecto"')[1].split('</main>')[0];
 assert.match(project,/Objetivo general/);
 assert.match(project,/Integrantes del equipo/);
 assert.equal(project.match(/<ul>([\s\S]*?)<\/ul>/)[1].match(/<li>/g).length,3);
 assert.equal(project.match(/<ol>([\s\S]*?)<\/ol>/)[1].match(/<li>/g).length,5);
});

test('La portada funciona con selección manual y el encabezado muestra la marca en texto',()=>{
 const finder=read('map-ui.mjs');
 assert.match(html,/<a class="brand"[^>]*>Bombeo Solar Rural<\/a>/);
 assert.doesNotMatch(html,/id="locate"/);
 assert.match(finder,/id="zone-query"/);
 assert.doesNotMatch(finder,/<img\b|navigator\.geolocation/);
 assert.ok(html.includes('class="hero-art"'));
});

test('Las hojas de estilo, módulos, imágenes, fuentes y mapas del paquete se resuelven con rutas relativas',()=>{
 const verify=(ref,from)=>{
  if(/^(?:data:|https?:|#)/.test(ref))return;
  const url=new URL(ref,new URL(from,root));
  assert.ok(url.href.startsWith(root.href),'Ruta externa en '+from+' · '+ref);
  assert.ok(statSync(url).isFile()&&statSync(url).size>0,'Archivo vacío · '+ref);
 };
 for(const [,ref] of html.matchAll(/(?:href|src)="([^"]+)"/g))verify(ref,'index.html');
 for (const name of readdirSync(root).filter(f=>f.endsWith('.mjs'))){
  for(const [,ref] of read(name).matchAll(/from\s+['"](\.\/[^'"]+)['"]/g))verify(ref,name);
 }
 for(const name of ['styles.css','map.css','vendor/leaflet/leaflet.css']){
  for(const [,ref] of read(name).matchAll(/url\(['"]?([^'")]+)['"]?\)/g))verify(ref,name);
 }
 for(const name of ['base','roads','streets'])assert.ok(JSON.parse(read('geo/'+name+'.json')));
});
