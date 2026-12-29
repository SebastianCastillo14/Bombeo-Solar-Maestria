import {icon} from './icons.mjs';
import {uses, ranges, optional, integers, example} from './model.mjs';

export const groups = {
  water: ['use','volume','level','rise','friction','hours','pressure','wellFlow'],
  solar: ['hsp','watts','efficiency','pr'],
  costs: ['unitCost','pump','extras','opex','baseline','days','years']
};
export const fields = {
  use:['Uso del agua','', 'Elige el destino del agua. La calculadora de demanda cambia sus unidades según el uso seleccionado.'],
  volume:['Demanda diaria','m³/día','Volumen total que necesitas bombear cada día de operación. Un metro cúbico equivale a 1,000 litros. Si no conoces el volumen, usa la calculadora de demanda.'],
  level:['Nivel dinámico del pozo','m','Distancia vertical entre el suelo y el agua mientras la bomba trabaja al caudal previsto. Usa el nivel medido durante una prueba de bombeo. La profundidad total del pozo es una medida diferente.'],
  rise:['Altura de descarga','m','Desnivel desde el suelo junto al pozo hasta la salida del agua o el nivel máximo del tanque. Para una descarga al nivel del suelo, escribe 0. Este modelo considera desniveles de descarga positivos o nulos.'],
  friction:['Pérdidas por fricción','m','Pérdida de carga en tuberías, codos, válvulas y accesorios, en metros de columna de agua. Depende del diámetro, la longitud y el caudal. Revísala cuando cambies el caudal.'],
  hours:['Horas de bombeo','h/día','Tiempo de operación diario previsto. Determina el caudal medio que debe entregar la bomba. Las horas sol pico representan energía solar equivalente y pueden ser distintas.'],
  pressure:['Presión en la salida','bar','Presión adicional requerida en el punto de entrega, por ejemplo para los aspersores. Si descargas en un depósito abierto, usa 0. Evita contar dos veces la misma carga.'],
  wellFlow:['Aforo disponible','m³/h','Caudal sostenible que puede aportar la fuente según una prueba de aforo. Si lo conoces, el simulador lo compara con el caudal requerido. Déjalo vacío si no tienes esa medición.'],
  hsp:['Horas sol pico','h/día','Horas equivalentes de irradiancia a 1 kW/m². El proyecto toma 5.47 h/día como referencia de Hunucmá a partir de la irradiación global horizontal media anual del estudio. Para dimensionar, verifica el recurso sobre el plano de los paneles en el mes de diseño.'],
  watts:['Potencia por panel','Wp','Potencia nominal de un solo módulo en watts pico según la ficha técnica del fabricante.'],
  efficiency:['Eficiencia de la motobomba','%','Eficiencia conjunta del motor y la bomba en el punto de operación. Un motor con eficiencia del 80 % y una bomba con eficiencia del 60 % combinan un rendimiento del 48 % (0.80 × 0.60).'],
  pr:['Rendimiento fotovoltaico','%','Fracción de la energía solar nominal que llega como electricidad al motor, considerando temperatura, suciedad, cableado y conversión. La eficiencia de la motobomba se aplica por separado.'],
  unitCost:['Precio por panel','MXN','Precio de compra de un módulo solar. La cantidad de módulos se calcula automáticamente.'],
  pump:['Motobomba y controlador','MXN','Costo conjunto de la motobomba y su controlador o variador compatible. Actualiza la cotización si cambia el punto de operación.'],
  extras:['Instalación y otros costos','MXN','Incluye estructura, obra, tuberías, protecciones, almacenamiento de agua, transporte y mano de obra que no hayas contabilizado en otros campos.'],
  opex:['Operación y mantenimiento','MXN/año','Gasto anual del sistema solar. Incluye inspección, limpieza, reparaciones y otros costos de operación.'],
  baseline:['Gasto actual de bombeo','MXN/año','Costo anual evitable del sistema actual para entregar el mismo volumen de agua. Incluye energía o combustible y mantenimiento. Si no hay un sistema de referencia, deja el campo vacío.'],
  days:['Días de bombeo','días/año','Número de días al año en que necesitas el volumen diario indicado. Si el riego es estacional, captura solo los días activos.'],
  years:['Periodo de evaluación','años','Años considerados en la comparación de costos. Se mantienen constantes los costos y la demanda, sin tasas de descuento, reposiciones ni inflación.']
};
export const groupNames = {water:'Bombeo',solar:'Sistema solar',costs:'Costos'};
export const help = key => `<button type="button" class="tip" aria-label="Ayuda sobre ${fields[key][0].toLowerCase()}" data-help="${key}">${icon('info',16)}</button>`;
function entry(key) {
  const [name,unit] = fields[key];
  const isUse = key==='use', demand=key==='volume';
  const control = isUse ?
  `<div class="control select"><select id="use" name="use">${Object.entries(uses).map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select>${icon('down',18)}</div>` :
  `<div class="control">
    <input type="number" inputmode="${integers.includes(key)?'numeric':'decimal'}" min="${ranges[key][0]}" max="${ranges[key][1]}" step="${integers.includes(key)?1:'any'}" id="${key}" name="${key}" aria-describedby="unit-${key} err-${key}" ${optional.includes(key)?'placeholder="Opcional"':'required'}>
    <span id="unit-${key}" class="unit">${unit}</span>
  </div>`;
  return `<div class="field">
    <div class="field-head"><label for="${key}">${name}</label>${isUse?'':help(key)}${demand?`<button type="button" class="calc-link" data-action="demand" title="Estimar demanda diaria" aria-label="Estimar demanda diaria">${icon('calculator',18)}</button>`:''}</div>
    ${control}<small class="field-error" id="err-${key}" hidden></small>
  </div>`;
}
export function buildFields() {
  const grid = keys => '<div class="field-grid">'+keys.map(entry).join('')+'</div>';
  document.querySelector('#water').innerHTML=grid(groups.water.slice(0,6))+
    `<details class="extra"><summary>${icon('sliders',17)}Parámetros adicionales ${icon('down',17)}</summary>${grid(groups.water.slice(6))}</details>`;
  document.querySelector('#solar').innerHTML=grid(groups.solar)+`<div id="solar-detail" class="detail"></div>`;
  document.querySelector('#costs').innerHTML=grid(groups.costs)+`<p class="hint">Deja el gasto actual vacío si no cuentas con un sistema de referencia. Actualiza las cotizaciones de la bomba y la instalación al cambiar el diseño.</p>`;
}
export function fillParams(p) {
  const controls=document.querySelector('#params').elements;
  for (const key of Object.keys(example)) controls[key].value=p[key]??'';
}
export function readParams() {
  const controls=document.querySelector('#params').elements;
  const p={ use:controls.use.value };
  for (const key of Object.keys(ranges)) {
    const el=controls[key];
    p[key]=el.value==='' && !el.validity.badInput && optional.includes(key)?null:el.valueAsNumber;
  }
  return p;
}
export function showErrors(errors) {
  for (const key of Object.keys(example)) {
    const el=document.getElementById(key);
    const err=document.getElementById('err-'+key);
    el.setAttribute('aria-invalid',Boolean(errors[key]));
    err.textContent=errors[key]||'';
    err.hidden=!errors[key];
  }
  if(errors.wellFlow||errors.pressure) document.querySelector('.extra').open=true;
  for (const [tab,keys] of Object.entries(groups)) {
    document.getElementById(tab+'-tab').classList.toggle('with-error', keys.some(k=>errors[k]));
  }
}
