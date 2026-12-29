import { check, example, place } from './model.mjs';
import {getZone} from './geography.mjs';
const storeName = 'proyectos';
let db;
function openDB() {
  if (db) return db;
  db = new Promise((resolve, reject) => {
    const req = indexedDB.open('bombeo-solar-rural', 1);
    req.onupgradeneeded = () => req.result.createObjectStore(storeName, {keyPath:'id'});
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(Error('Almacenamiento en uso'));
  });
  return db;
}
async function query(mode, operation) {
  const connection = await openDB();
  return new Promise((resolve, reject) => {
    const tx = connection.transaction(storeName, mode);
    const request = operation(tx.objectStore(storeName));
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
    tx.onerror = () => reject(tx.error);
  });
}
export const list = async () => (await query('readonly', s => s.getAll())).sort((a,b) => b.time - a.time);
export const save = record => query('readwrite', s => s.put(record));
export const remove = id => query('readwrite', s => s.delete(id));
export const make = (name, inputs, id = crypto.randomUUID(), zoneId = null) => ({
  schema: 'BSR-1', id, zoneId, name: name.trim().slice(0,70), place:place.id, time:Date.now(), inputs:{...inputs}
});
export function importRecord(data) {
  if (data?.schema !== 'BSR-1' || data.place !== place.id || !data.inputs || typeof data.name !== 'string' || !data.name.trim()) throw Error('Formato incorrecto');
  const inputs = Object.fromEntries(Object.keys(example).map(key => [key,data.inputs[key]]));
  if (typeof inputs.use !== 'string' || Object.keys(check(inputs)).length) throw Error('Valores inválidos');
  if(data.zoneId!=null && !getZone(data.zoneId))throw Error('Ubicación desconocida');
  return make(data.name, inputs, undefined, data.zoneId ?? null);
}
