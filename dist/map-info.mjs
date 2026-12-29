const link=(href,txt)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${txt}</a>`;
export function waterContent(feature){
  return `<div class="water-info">
  <p class="kicker">Hunucmá, Yucatán</p>
  ${feature?`<p class="explain-water"><strong>${feature.kind}</strong> · INEGI identifica este humedal con el registro ${feature.id} de su modelo cartográfico.</p>`:''}
  <p>El municipio pertenece al acuífero <strong>Península de Yucatán (3105)</strong>. En la región hidrológica Yucatán Norte predomina el drenaje subterráneo.</p>
  <h3>Agua subterránea</h3>
  <p>En 2019, CONAGUA registró profundidades de <strong>2 a 5 m al nivel estático</strong> en la costa del acuífero. Ese intervalo es regional y corresponde al agua en reposo.</p>
  <p class="explain-water">Para calcular el bombeo de tu proyecto, mide el nivel del agua en tu pozo mientras la bomba está trabajando. El simulador mantiene este dato separado de la referencia regional.</p>
  <h3>Humedales del municipio</h3>
  <p>La capa turquesa muestra las zonas que INEGI identifica como marismas, laguna costera y estanques de acuicultura dentro de Hunucmá. Toca el área de color en el mapa para consultar su clasificación.</p><p>Cerca de Sisal se encuentra el manantial Petén Pila, documentado por el Gobierno de Yucatán. Los humedales no indican puntos autorizados de extracción ni garantizan agua apta para riego.</p>
  <h3>Fuentes oficiales</h3><div class="sources">
  ${link('https://sigagis.conagua.gob.mx/gas1/Edos_Acuiferos_18/yucatan/DR_3105.pdf','CONAGUA · Acuífero 3105, estudio de 2024, pp. 4, 11 y 22')}
  ${link('https://www.inegi.org.mx/contenidos/app/mexicocifras/datos_geograficos/31/31038.pdf','INEGI · Hidrografía de Hunucmá, 2010')}
  ${link('https://www.inegi.org.mx/app/biblioteca/ficha.html?upc=889463807353','INEGI · Modelo cartográfico de humedales 1:50 000')}
  ${link('https://www.yucatan.gob.mx/?p=peten_pila','Gobierno de Yucatán · Petén Pila')}</div></div>`;
}
export function sourcesContent(){
  return `<div class="water-info"><h3>Colonias y fraccionamientos</h3>
  <p>La Dirección de Catastro Municipal de Hunucmá aportó los 35 polígonos publicados por INEGI en la edición 2025. Su fecha de actualización es noviembre de 2022. Se incluyen 27 en la cabecera, cinco en Texán de Palomeque y tres pueblos. Las colonias recientes podrían faltar.</p>
  <div class="sources">${link('https://www.inegi.org.mx/app/biblioteca/ficha.html?upc=794551163078','INEGI · Delimitación de colonias y otros asentamientos humanos, 2025')}</div>
  <h3>Localidades, calles y municipios</h3>
  <p>El contorno municipal y los límites de los municipios de Yucatán proceden del Marco Geoestadístico de diciembre de 2025. Las localidades rurales aparecen como puntos de referencia, con su clave. Es posible que varios puntos compartan nombre. El mapa no acredita propiedad ni autoriza extracciones.</p>
  <div class="sources">
  ${link('https://www.inegi.org.mx/servicios/catalogounico.html','INEGI · Catálogo Único de Claves Geoestadísticas')}
  ${link('https://gaia.inegi.org.mx/wscatgeo/v2/geo/mgem/31038','INEGI · Municipio de Hunucmá, clave 31038')}
  ${link('https://gaia.inegi.org.mx/wscatgeo/v2/asentamientos/31/038','INEGI · Catálogo de asentamientos de Hunucmá')}</div>
  <h3>Agua y cartografía base</h3>
  <p>Los humedales se recortaron al límite de Hunucmá y se simplificaron para su visualización a partir del modelo de INEGI, elaborado con imágenes de 2012. Las vialidades urbanas de Hunucmá provienen de INEGI. Las carreteras y la cobertura del suelo son datos complementarios de ${link('https://www.openstreetmap.org/copyright','© OpenStreetMap')}, vía ${link('https://openfreemap.org','OpenFreeMap')} y ${link('https://openmaptiles.org/','OpenMapTiles')}.</p>
  <div class="sources">${link('https://www.inegi.org.mx/app/biblioteca/ficha.html?upc=889463807353','INEGI · Humedales')}
  ${link('geo/roads.json','Descargar datos viales derivados de OpenStreetMap (ODbL 1.0)')}
  ${link('https://www.inegi.org.mx/inegi/terminos.html','Términos de uso del INEGI')}</div></div>`;
}
