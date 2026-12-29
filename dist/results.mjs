import {areaText} from './geography.mjs';
import {icon} from './icons.mjs';
import {uses} from './model.mjs';
import {fields,groups,groupNames} from './fields.mjs';

export const esc = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function num(val,digits=2,minimum=0){
  if (val===null || !Number.isFinite(val)) return '—';
  if(val!==0 && Math.abs(val)<Math.pow(10,-digits)) return val.toLocaleString('es-MX',{maximumSignificantDigits:3});
  return val.toLocaleString('es-MX',{maximumFractionDigits:digits,minimumFractionDigits:minimum});
}
export const money = (val,digits=0) => val===null?'—':(val<0?'−':'')+'$'+num(Math.abs(val),digits,digits);
const unitVal = (value,unit) => `${value} <span class="unit-out">${unit}</span>`;
export const date = val => new Date(val).toLocaleDateString('es-MX',{year:'numeric',month:'short',day:'numeric'});
export const recovery = (p,r) => p.baseline === null ? 'Sin referencia' : (r.payback === null ? 'Sin recuperación' :
  num(r.payback,1,1) + (r.payback===1?' año':' años'));
export const panelCount = (p,r) => `${num(r.panels)} ${r.panels===1?'panel':'paneles'} de ${num(p.watts)} Wp`;
export function showResults(p,r){
  const set=(id,s)=>document.getElementById(id).textContent=s;
  set('kw',num(r.installed,3,2));
  set('panels',panelCount(p,r));
  const rows=[
    ['wave','Caudal requerido',num(r.flow), 'm³/h'],
    ['head','Carga dinámica total',num(r.head),'m'],
    ['bolt','Energía eléctrica diaria',num(r.electric),'kWh/día'],
    ['wallet','Inversión inicial',money(r.capital),'MXN'],
    ['drop','Costo por m³ de agua',money(r.costM3,2),'MXN/m³']
  ];
  document.getElementById('metrics').innerHTML=rows.map(([i,label,val,unit])=>
    `<div><dt>${icon(i,20)}${label}</dt><dd>${unitVal(val,unit)}</dd></div>`).join('');
  set('announce','Potencia instalada de '+num(r.installed,3)+' kWp, '+panelCount(p,r)+'. Inversión de '+money(r.capital)+' pesos.');
  document.getElementById('warnings').innerHTML=r.warnings.map(s=>`<p class="notice">${icon('info',18)}${s}</p>`).join('');
  document.getElementById('solar-detail').innerHTML=`<h3>Demanda de energía</h3><dl class="pairs">
    <div><dt>Potencia media de la motobomba</dt><dd>${num(r.pumpKW,3)} kW</dd></div>
    <div><dt>Potencia solar por energía diaria</dt><dd>${num(r.balance,3)} kWp</dd></div>
    <div><dt>Potencia solar por horario</dt><dd>${num(r.byPower,3)} kWp</dd></div></dl>
    <p class="hint">Se toma el mayor valor y se redondea al siguiente panel completo. <a href="#metodologia">Ver método de cálculo</a></p>`;
  document.getElementById('econ-content').innerHTML=economy(p,r);
}

function chart(p,r) {
  const max = Math.max(r.costSolar,r.costBase||0);
  const step = 10**Math.floor(Math.log10(max/4));
  const top=Math.ceil(max/(4*step))*step*4;
  const y = v=> 191 - 172*v/top, x = t=>92+455*t/p.years;
  const tick=v=>v>=1e9?num(v/1e9,2)+' mil M':v>=1e6?num(v/1e6,2)+' M':v>=1000?num(v/1000,2)+' mil':num(v);
  const time = Array.from({length:Math.min(p.years,4)+1},(_,i)=>Math.round(i*p.years/Math.min(p.years,4)));
  const showBreak=r.payback!==null && r.payback<=p.years;
  return `<div class="graph">
      <h3>Costos acumulados <span class="muted">(MXN)</span></h3>
      <svg viewBox="0 0 580 237" role="img" aria-label="Costo solar de ${money(r.capital)} al inicio y ${money(r.costSolar)} en ${p.years} años. ${p.baseline===null?'Sin referencia para comparar.':'El sistema actual acumula '+money(r.costBase)+' en el mismo periodo.'}">
        <g font-size="15" fill="#536880">${[0,1,2,3,4].map(n=>`<path d="M92 ${y(n*top/4)}H547" stroke="#e3eaf1"/><text x="83" y="${y(n*top/4)+5}" text-anchor="end">${tick(n*top/4)}</text>`).join('')}
        ${time.map(t=>`<text x="${x(t)}" y="218" text-anchor="${t===p.years?'end':'middle'}">${t===0?'Inicio':'Año '+t}</text>`).join('')}</g>
        ${p.baseline!==null?`<path d="M92 191L547 ${y(r.costBase)}" fill="none" stroke="#e28b16" stroke-width="3.4" stroke-linecap="round"/><circle cx="547" cy="${y(r.costBase)}" r="4.5" fill="#e28b16"/>`:''}
        <path d="M92 ${y(r.capital)}L547 ${y(r.costSolar)}" stroke="#1769d7" fill="none" stroke-width="3.4" stroke-linecap="round"/><circle cx="547" cy="${y(r.costSolar)}" r="4.5" fill="#1769d7"/>
        ${showBreak?`<path d="M${x(r.payback)} 191V${y(p.baseline*r.payback)}" stroke="#536880" stroke-width="1.3" stroke-dasharray="5 5"/><circle cx="${x(r.payback)}" cy="${y(p.baseline*r.payback)}" fill="white" r="5" stroke="#0c3967" stroke-width="2.5"/>`:''}
      </svg>
      <div class="legend"><span>Bombeo solar</span>${p.baseline!==null?'<span>Sistema actual</span>':''}</div>
    </div>`;
}
function economy(p,r) {
  const note = p.baseline===null?'Agrega el gasto actual en Costos para estimar la recuperación.':
    r.savings<=0?'Con estos datos, la operación solar cuesta lo mismo o más que la actual.':
    r.payback>p.years?'La recuperación estimada excede el periodo de evaluación.':
    'El ahorro anual descuenta los gastos de operación y mantenimiento del sistema solar.';
  return `<div class="econ-grid">${chart(p,r)}<div class="econ-stats">
    <h3>Comparación a ${p.years} ${p.years===1?'año':'años'}</h3>
    <dl class="pairs">
      <div><dt>Operación y mantenimiento anual</dt><dd>${money(p.opex)}</dd></div>
      <div><dt>Ahorro anual</dt><dd>${money(r.savings)}</dd></div>
      <div><dt>Recuperación simple</dt><dd>${recovery(p,r)}</dd></div>
      <div><dt>${r.net<0?'Sobrecosto acumulado':'Ahorro neto acumulado'}</dt><dd>${money(r.net===null?null:Math.abs(r.net))}</dd></div>
    </dl><p class="hint">${note} Importes en MXN constantes, sin descuento.</p></div></div>`;
}

const row = (k,v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
const inputRows = (p,keys) => keys.map(key=>row(fields[key][0],key==='use'?uses[p.use]:p[key]===null?'Sin dato':num(p[key],4)+' '+fields[key][1])).join('');
export function report(name,p,r,zoneId) {
  return `<div class="report-intro"><strong>${esc(name)}</strong><span>${esc(areaText(zoneId,true))} · ${date(Date.now())}</span></div>
  <div class="report-box"><h3>Resultados técnicos</h3><dl class="pairs">
    ${row('Volumen anual de agua',num(r.annualM3)+' m³')}
    ${row('Caudal requerido',num(r.flow)+' m³/h · '+num(r.flow/3.6)+' L/s')}
    ${row('Carga dinámica total',num(r.head)+' m')}
    ${row('Energía hidráulica',num(r.hydraulic,3)+' kWh/día')}
    ${row('Energía eléctrica requerida',num(r.electric,3)+' kWh/día')}
    ${row('Potencia eléctrica media de la bomba',num(r.pumpKW,3)+' kW')}
    ${row('Potencia fotovoltaica calculada',num(r.required,3)+' kWp')}
    ${row('Arreglo solar',panelCount(p,r)+' · '+num(r.installed,3)+' kWp')}
  </dl>
  <h3>Evaluación económica en MXN</h3><dl class="pairs">
    ${row('Inversión inicial (CAPEX)',money(r.capital,2))}
    ${row('Operación y mantenimiento (OPEX)',money(p.opex,2)+' al año')}
    ${row('Costo medio del agua bombeada',money(r.costM3,2)+'/m³')}
    ${row('Ahorro anual',money(r.savings,2))}
    ${row('Recuperación simple',recovery(p,r)+(r.payback>p.years?' · Fuera del periodo':''))}
    ${row('Costo solar en el periodo',money(r.costSolar,2))}
    ${row('Costo actual en el periodo',money(r.costBase,2))}
    ${row('Ahorro neto en el periodo',money(r.net,2))}
  </dl>
  ${r.warnings.map(w=>'<p class="notice">'+w+'</p>').join('')}
  <p class="hint">Estimación académica con datos editables de ejemplo o capturados por el usuario. Revisa los valores con mediciones y cotizaciones. Sin un gasto actual de referencia, el ahorro y la recuperación quedan sin evaluar.</p></div>
  <div class="report-inputs"><h3>Datos y supuestos</h3><p class="hint">${esc(areaText(zoneId,true))}${zoneId?" · Clave INEGI "+esc(zoneId):""}. El recurso solar es una referencia municipal editable. El nivel dinámico y el aforo deben medirse en el pozo del proyecto.</p>
  ${Object.entries(groups).map(([key,keys])=>`<h4>${groupNames[key]}</h4><dl class="pairs">${inputRows(p,keys)}</dl>`).join('')}
  <p class="hint">El cálculo parte del balance hidráulico y considera el mayor requerimiento entre energía y potencia. El análisis suma inversión y gastos de operación constantes, sin financiamiento, inflación, reposiciones ni descuento. Verifica el mes crítico, el aforo y la curva del equipo. Este reporte es preliminar y no constituye una cotización.</p>
  <p class="hint">Fuentes metodológicas · Banco Mundial, <em>Solar Pumping: The Basics</em>, secciones 4–5. Referencia de irradiación · Global Solar Atlas 2.0, según la entrega 2 del Proyecto Terminal I, ITPE.</p></div>
  <div class="modal-actions"><button class="btn outline" data-action="export">${icon('download',18)}Proyecto JSON</button><button class="btn primary" data-action="print">${icon('print',18)}Imprimir o guardar PDF</button></div>`;
}
