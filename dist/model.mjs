// Cálculo independiente de la interfaz. Las cantidades monetarias se expresan en MXN.
export const place = Object.freeze({ id: "31038", name: "Hunucmá", state: "Yucatán", hsp: 5.47 });
export const uses = Object.freeze({ irrigation: "Riego agrícola", livestock: "Uso pecuario", community: "Abastecimiento comunitario", other: "Otro uso" });
export const example = Object.freeze({
  use: "irrigation", volume: 60, level: 15, rise: 5, friction: 5, hours: 5, pressure: 0, wellFlow: null,
  hsp: place.hsp, watts: 550, efficiency: 50, pr: 80,
  unitCost: 3200, pump: 18000, extras: 12000, opex: 1800, baseline: 12000, days: 300, years: 20
});
// Límites de captura del prototipo, no límites técnicos del equipo.
export const ranges = Object.freeze({
  volume:[0.001,1e6], level:[0,2e3], rise:[0,2e3], friction:[0,2e3], hours:[0.01,24],
  pressure:[0,100], wellFlow:[0.001,1e6], hsp:[0.01,24], watts:[1,2e3],
  efficiency:[1,100], pr:[1,100], unitCost:[0,1e7], pump:[0,1e9], extras:[0,1e9],
  opex:[0,1e9], baseline:[0,1e9], days:[1,365], years:[1,50]
});
export const optional = ['wellFlow', 'baseline'];
export const integers = ['years', 'days'];
export function check(p) {
  const errors = {};
  if (!Object.hasOwn(uses, p.use)) errors.use = 'Selecciona un uso.';
  for (const [key,[min,max]] of Object.entries(ranges)) {
    const n = p[key];
    if (optional.includes(key) && n === null) continue;
    if (!Number.isFinite(n)) errors[key] = 'Ingresa un número.';
    else if (n < min || n > max) errors[key] = 'Usa un valor entre ' + min.toLocaleString('es-MX') + ' y ' + max.toLocaleString('es-MX') + '.';
    else if (integers.includes(key) && !Number.isInteger(n)) errors[key] = 'Usa un número entero.';
  }
  if (p.level + p.rise + p.friction + p.pressure === 0) errors.level = 'La carga total debe ser positiva.';
  if (p.unitCost + p.pump + p.extras === 0) errors.unitCost = 'La inversión total debe ser positiva.';
  return errors;
}
export function evaluate(p) {
  if (Object.keys(check(p)).length) throw Error('Datos de proyecto inválidos.');
  const rho = 1000, g = 9.81;
  const pressureHead = p.pressure * 1e5 / (rho * g);
  const head = p.level + p.rise + p.friction + pressureHead;
  const flow = p.volume / p.hours;
  const hydraulic = rho * g * head * p.volume / 3.6e6;
  const electric = hydraulic / (p.efficiency / 100);
  const pumpKW = electric / p.hours;
  const balance = electric / (p.hsp * p.pr / 100);
  // Aproximación al límite de potencia bajo irradiancia de referencia.
  const byPower = pumpKW / (p.pr / 100);
  const required = Math.max(balance, byPower);
  const panels = Math.max(1, Math.ceil(required * 1000 / p.watts - 1e-10));
  const installed = panels * p.watts / 1000;
  const capital = p.unitCost * panels + p.pump + p.extras;
  const annualM3 = p.days * p.volume;
  const costSolar = capital + p.opex * p.years;
  const costM3 = costSolar / (annualM3 * p.years);
  const savings = p.baseline === null ? null : p.baseline - p.opex;
  const payback = savings > 0 ? capital / savings : null;
  const costBase = p.baseline === null ? null : p.baseline * p.years;
  const net = costBase === null ? null : costBase - costSolar;
  const warnings = [];
  if (p.wellFlow !== null && p.wellFlow < flow - 1e-9)
    warnings.push('El caudal requerido supera el aforo indicado. Revisa el volumen y las horas de bombeo antes de elegir la bomba.');
  if (p.hours > 12)
    warnings.push('El horario supone más de 12 horas de bombeo. Revisa la disponibilidad de luz y la necesidad de una fuente de respaldo.');
  if (p.hours < p.hsp * 0.7)
    warnings.push('Con pocas horas de bombeo, confirma la potencia disponible durante el horario elegido mediante un perfil horario de irradiancia.');
  return {pressureHead, head, flow, hydraulic, electric, pumpKW, balance, byPower, required, panels, installed,
    capital, annualM3, costSolar, costM3, savings, payback, costBase, net, warnings};
}
export function estimateDemand(quantity, rate, hectares = false) {
  // 1 ha × 1 mm = 10 m³. Otros usos en litros por unidad y por día.
  return quantity * rate * (hectares ? 10 : 0.001);
}
