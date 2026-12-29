import {icon} from './icons.mjs';
const link = (href,label) => `<a class="source" href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const title = (head,desc) => `<div class="intro"><h1>${head}</h1><p>${desc}</p></div>`;
export const programs = [
  {
    kind:'Apoyo estatal · Yucatán', symbol:'leaf', agency:'Secretaría de Desarrollo Rural de Yucatán',
    title:'Programa de Infraestructura Hidroagrícola',
    body:'Apoya la tecnificación de unidades agropecuarias. Los conceptos publicados incluyen paneles solares, bombas, pozos y sistemas de riego.',
    audience:'Productores agropecuarios, personas físicas o morales y grupos de trabajo en Yucatán.',
    terms:'La ficha estatal contempla mayoría de edad, actividad agropecuaria, pozo existente o solicitud de perforación y concesión de agua vigente o trámite iniciado. La documentación depende del solicitante.',
    state:'La apertura y las fechas dependen de la convocatoria de la Secretaría. No se ha confirmado una ventanilla abierta.',
    url:'https://www.yucatan.gob.mx/ciudadano/ver_programa.php?id=27'
  },
  {
    kind:'Apoyo federal · México',symbol:'drop',agency:'Comisión Nacional del Agua',
    title:'Programa de Agua Potable, Drenaje y Tratamiento (PROAGUA)',
    body:'Apoya obras, estudios y equipamiento de agua potable y saneamiento en localidades rurales y urbanas.',
    audience:'Gobiernos locales, organismos operadores, localidades, comunidades indígenas y afromexicanas y organizaciones comunitarias de agua y saneamiento.',
    terms:'El proyecto debe encajar en una acción de agua potable o saneamiento. Revisa los lineamientos del ejercicio con la dirección local de Conagua y confirma si el equipo propuesto es elegible.',
    state:'Ficha del ejercicio 2026. Consulta las fechas y condiciones para el ejercicio correspondiente.',
    url:'https://www.gob.mx/conagua/acciones-y-programas/proagua'
  },
  {
    kind:'Financiamiento · México',symbol:'money',agency:'Fideicomisos Instituidos en Relación con la Agricultura',
    title:'Crédito FIRA',
    body:'Ofrece financiamiento mediante intermediarios para inversiones en el sector rural, incluidas tecnologías de energía renovable. El crédito se devuelve conforme al contrato.',
    audience:'Personas físicas o morales del sector agropecuario, forestal, pesquero o rural con una actividad elegible.',
    terms:'Un intermediario autorizado analiza el destino de la inversión y la capacidad de pago. Consulta directamente los requisitos, las garantías, la tasa y el plazo.',
    state:'Disponibilidad sujeta al intermediario y al esquema vigente. El simulador no incorpora deuda.',
    url:'https://www.fira.gob.mx/Nd/FondeoFira.jsp',
    extra:'https://fira.gob.mx/Nd/FAQ.jsp'
  }
];
export function showPrograms() {
  return title('Apoyos y financiamiento','Consulta opciones para proyectos de riego y abastecimiento de agua en Yucatán.')+
    `<div class="program-list">${programs.map(pr=>`<article class="card program">
      <div class="kicker">${icon(pr.symbol,21)}${pr.kind}</div><h2>${pr.title}</h2>
      <p class="agency">${pr.agency}</p><p>${pr.body}</p>
      <details><summary>Requisitos y vigencia ${icon('down',18)}</summary>
      <h3>A quién se dirige</h3><p>${pr.audience}</p><h3>Criterios de acceso</h3><p>${pr.terms}</p><h3>Vigencia</h3><p>${pr.state}</p>${pr.extra?link(pr.extra,'Preguntas frecuentes de FIRA'):''}</details>
      <div>${link(pr.url,'Consultar ficha oficial')}</div></article>`).join('')}</div>
    <div class="note-block">${icon('info',21)}<p>Catálogo informativo revisado el 28 de diciembre de 2026. Una ficha publicada no garantiza convocatoria abierta, elegibilidad ni recursos. Confirma la vigencia con la institución. La plataforma no recibe solicitudes ni descuenta apoyos de la inversión.</p></div>`;
}
export function locationDetails(){
  return `<p>Hunucmá es el municipio piloto del proyecto. Según el Censo 2020 del INEGI, tenía 35,137 habitantes y 8,941 viviendas particulares habitadas.</p>
  <dl class="pairs">
    <div><dt>Viviendas con internet</dt><dd>26.4 %</dd></div>
    <div><dt>Viviendas con teléfono celular</dt><dd>86.1 %</dd></div>
    <div><dt>Viviendas con computadora</dt><dd>23.4 %</dd></div>
  </dl>
  <p>Estos datos municipales de 2020 orientan el diseño para teléfonos y la descarga de reportes. No describen la conexión actual de cada localidad.</p>
  <p>La entrega 2 del proyecto reporta una irradiación global horizontal anual de 1,994.8 kWh/m² a partir de Global Solar Atlas. Su promedio diario equivale a 5.47 horas sol pico. Esta es la referencia inicial del simulador.</p>
  <div class="sources">${link('https://www.inegi.org.mx/contenido/productos/prod_serv/contenidos/espanol/bvinegi/productos/nueva_estruc/702825198046.pdf#page=47','INEGI · Panorama sociodemográfico de Yucatán, pp. 90 y 91')}${link('https://globalsolaratlas.info/map','Global Solar Atlas')}</div>`;
}
const method = [
  ['Agua y caudal',`<p>Usa el volumen diario que se debe extraer en los días de operación. En riego, una lámina bruta de 1 mm sobre 1 ha representa 10 m³. Para población o ganado, multiplica la cantidad de personas o animales por los litros diarios por unidad y divide entre 1,000.</p>
  <p class="formula">Caudal medio (m³/h) = volumen diario (m³) ÷ horas de bombeo</p>
  <p>El volumen anual es el volumen diario por los días de operación. Compara el caudal con el aforo sostenible del pozo y verifica la disponibilidad de agua en temporada seca.</p>`],
  ['Carga y energía de bombeo',`<p>El nivel dinámico se mide desde el suelo hasta el agua durante el bombeo. Suma el desnivel hasta la descarga, las pérdidas de tuberías y la carga por presión de salida. Una presión de 1 bar equivale a unos 10.19 m de columna de agua.</p>
  <p class="formula">CDT (m) = nivel dinámico + altura de descarga + fricción + carga por presión</p>
  <p class="formula">Energía hidráulica (kWh/día) = 1,000 × 9.81 × volumen diario × CDT ÷ 3,600,000</p>
  <p>Se considera agua de densidad 1,000 kg/m³ y gravedad de 9.81 m/s². Divide la energía hidráulica entre la eficiencia conjunta de motor y bomba expresada como fracción para obtener la energía eléctrica diaria. Al dividirla entre las horas de bombeo se obtiene la potencia eléctrica media.</p>`],
  ['Capacidad fotovoltaica',`<p>Se considera bombeo solar directo sin baterías. El factor de rendimiento fotovoltaico (PR) agrupa pérdidas por temperatura, suciedad, conductores y conversión. La eficiencia de la motobomba se contabiliza por separado.</p>
  <p class="formula">Potencia por energía (kWp) = energía eléctrica diaria ÷ (horas sol pico × PR)</p>
  <p class="formula">Potencia por horario (kWp) ≈ potencia media de la motobomba ÷ PR</p>
  <p>Como comprobación preliminar a irradiancia de referencia, el prototipo aproxima las pérdidas de potencia con el mismo PR. Usa el mayor de ambos valores, lo multiplica por 1,000 y lo divide entre los Wp por panel. Redondea la cantidad de paneles hacia arriba.</p>
  <p>La potencia instalada no garantiza un caudal constante. Para el diseño ejecutivo hacen falta perfiles horarios, recurso en el plano de los paneles del mes crítico, curvas de la bomba, compatibilidad eléctrica, almacenamiento de agua y pruebas de campo.</p>`],
  ['Costos y recuperación',`<p>La inversión (CAPEX) suma los paneles, la motobomba, el controlador y el resto de la instalación. El gasto anual de operación y mantenimiento (OPEX) se mantiene constante.</p>
  <p class="formula">Costo por m³ = (CAPEX + OPEX anual × años) ÷ volumen total del periodo</p>
  <p class="formula">Recuperación simple = CAPEX ÷ (gasto anual evitable − OPEX anual)</p>
  <p>Se compara con un sistema existente que entregue el mismo volumen. Solo se estima la recuperación si hay un gasto de referencia y ahorro positivo. La gráfica usa pesos mexicanos constantes y excluye inflación, reposiciones, financiamiento, subsidios, valor residual y descuento. Los costos iniciales son ejemplos, no cotizaciones.</p>`],
  ['Fuentes y alcance',`<p>El balance de energía se basa en los capítulos 4 y 5 de la guía del Banco Mundial. El criterio horario es una aproximación adicional del prototipo. La validación con caudales, costos y mediciones locales queda pendiente.</p><div class="sources">
  ${link('https://documents.worldbank.org/curated/en/880931517231654485/pdf/123018-WP-P159391-PUBLIC.pdf','Banco Mundial · Solar Pumping: The Basics')}
  ${link('https://www.energy.gov/sites/default/files/2013/11/f4/webcast_2009-0416_project_financing.pdf#page=7','Departamento de Energía de EE. UU. · Recuperación simple')}</div>
  <p>El cálculo se realiza en el navegador. La base de datos local IndexedDB conserva los proyectos guardados en este dispositivo. Borrar los datos del sitio también borra los proyectos. Para trasladarlos a otro dispositivo, exporta e importa archivos JSON.</p>`]
];
export function showMethod(){
  return title('Metodología','Conoce los datos, las fórmulas y los límites del predimensionamiento.')+
    `<div class="methods"><section class="card text-panel"><h2>Cómo se calcula</h2>${method.map(([k,v],i)=>`<details ${i===0?'open':''}><summary>${k} ${icon('down')}</summary>${v}</details>`).join('')}</section>
    <section class="card text-panel"><h2>Hunucmá, Yucatán</h2>${locationDetails()}</section></div>`;
}
