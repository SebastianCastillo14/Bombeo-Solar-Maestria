# Bombeo Solar Rural · Yucatán

Plataforma web para estimar el caudal, la potencia fotovoltaica y los costos de un sistema de bombeo de agua. La primera zona de estudio es Hunucmá, Yucatán, municipio 31038. La evaluación es preliminar y su validación con datos de campo sigue pendiente.

**Proyecto Terminal I · PGER-003**

Instituto Tecnológico del Petróleo y Energía (ITPE)

El equipo está integrado por Sebastián Castillo Sánchez, Joel Franco Lizama y José Antonio Rodriguez Ek. La pestaña **El proyecto** presenta el objetivo general de la entrega 2, un resumen de sus cinco objetivos específicos y el caso de estudio.

## Probar el sitio en tu computadora

1. Extrae el ZIP y abre en Visual Studio Code la carpeta que contiene este archivo, `dist` y `tests`.
2. En la terminal de esa carpeta, si tienes Python 3, ejecuta el siguiente comando.

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

3. Abre [el mapa de Hunucmá](http://127.0.0.1:8000/). Busca **Fátima**, selecciona la colonia y revisa el formulario de bombeo. Desde el menú puedes visitar [El proyecto](http://127.0.0.1:8000/#proyecto) y volver a la simulación.
4. Para detener el servidor, presiona `Ctrl+C`.

También puedes servir `dist` con otro servidor HTTP estático. Abrir el archivo HTML directamente desde el explorador de archivos puede impedir la carga de los módulos de JavaScript y las capas del mapa.

## Subir el proyecto a un repositorio

- Sube el contenido de la carpeta extraída, con `README.md`, `.gitignore`, `dist/` y `tests/` en la raíz del repositorio. Conserva las subcarpetas y sus nombres.
- `dist/` contiene el código fuente editable y todos los recursos necesarios para servir el sitio. No hace falta compilar, instalar paquetes ni configurar claves de acceso.
- Para publicar la web en un servicio de alojamiento estático, usa `dist/` como directorio de publicación. El punto de entrada es `dist/index.html`. El servidor debe entregar los archivos `.mjs` con un tipo MIME de JavaScript.
- Los nombres de los integrantes son visibles en la página y en este archivo. Elige la visibilidad del repositorio de acuerdo con lo que haya acordado el equipo.

## Pruebas

Con Node.js 22 o posterior, desde la raíz del proyecto ejecuta la suite con el siguiente comando.

```powershell
node --test
```

## Estructura

| Archivo | Responsabilidad |
| --- | --- |
| `dist/model.mjs` | Supuestos de ejemplo, límites de captura, demanda, balance de energía, potencias y costos |
| `dist/fields.mjs` | Formularios, unidades y ayuda de cada parámetro |
| `dist/results.mjs` | Indicadores, gráfica, comparación de gastos e informe de impresión |
| `dist/projects.mjs` | Base de datos del navegador y formato de intercambio BSR-1 |
| `dist/content.mjs` | Fuentes, metodología, conectividad municipal y catálogo informativo |
| `dist/map-ui.mjs`, `dist/map.css` | Buscador, lista y controles del mapa municipal |
| `dist/atlas.mjs`, `dist/geo` | Capas de Leaflet, vista estatal y cartografía local |
| `dist/geography.mjs`, `dist/map-info.mjs` | Selección de polígonos, nombres, referencias del agua y fuentes |
| `dist/app.mjs` | Navegación, estado de edición, guardado, comparación e importación |
| `dist/index.html`, `dist/styles.css`, `dist/icons.mjs` | Estructura, pestaña El proyecto, diseño adaptable e iconos |
| `dist/assets`, `dist/fonts`, `dist/vendor` | Ilustraciones, tipografías, Leaflet y licencias de terceros |
| `tests` | Pruebas del modelo, la cartografía y los archivos del sitio |

## Datos y alcance

La referencia inicial de 5.47 horas sol pico por día proviene del marco contextual del equipo, entrega 2, sección 2.1.1. Se trata de un promedio horizontal. Los demás valores iniciales son supuestos para comprobar el funcionamiento. El catálogo se limita a consulta y enlaza las fichas oficiales. Los indicadores de conectividad de INEGI corresponden al Censo 2020 para todo el municipio.

Los cálculos se ejecutan en el dispositivo. Guardar crea o actualiza un registro en el almacén `proyectos` de la base IndexedDB `bombeo-solar-rural`. Se conserva el identificador, nombre, municipio, clave de ubicación, fecha y entradas. Cada apertura recalcula los resultados. Para recuperar una copia fuera del navegador, guarda el archivo JSON. Los archivos importados se abren como borradores independientes. No hay sincronización entre usuarios.

## Comprobación reproducible

Con el ejemplo inicial se obtienen 60 m³ por día en 5 horas, 12 m³/h de caudal y 25 m de carga. La energía hidráulica es 4.0875 kWh/día. La demanda eléctrica es 8.175 kWh/día. La potencia de referencia que cubre el horario es 2.04375 kWp, por lo que cuatro paneles de 550 Wp suman 2.2 kWp. La inversión de ejemplo es de 42,800 MXN. A 20 años y 300 días de bombeo por año, el costo simple del agua es de 0.219 MXN/m³. El periodo de recuperación simple es de 4.20 años con un gasto actual de 12,000 MXN/año y un OPEX de 1,800 MXN/año.

El criterio horario aproxima las pérdidas de potencia con el mismo rendimiento de la energía diaria. La proyección financiera usa gastos constantes, sin descuento, subsidios, financiamiento ni reposiciones. La interfaz explica las fórmulas en Metodología.

## Validación pendiente en Hunucmá

1. Documentar el uso, el volumen, los días de bombeo, el aforo y el nivel dinámico medidos al caudal de trabajo.
2. Contrastar las pérdidas de carga con la tubería real y verificar las curvas de la bomba y el controlador.
3. Verificar la irradiación del mes crítico en el plano del arreglo y el horario efectivo con datos locales.
4. Sustituir los costos de ejemplo por cotizaciones y gasto histórico para el mismo volumen de agua.
5. Registrar los resultados medidos junto a las estimaciones y documentar sus diferencias. Definir con el equipo el criterio de aceptación antes de validar la metodología.

Las pruebas automatizadas comprueban la aritmética, las validaciones y el intercambio de proyectos. La comprobación con datos de campo sigue pendiente.

## Localización del proyecto

La página inicial `#mapa` se centra en el municipio de Hunucmá. El recuadro de Yucatán alterna entre la vista estatal y la municipal. El usuario selecciona una colonia, fraccionamiento, pueblo o referencia rural desde el mapa o la lista para abrir `#simulador/{clave}`. Las búsquedas aceptan nombres sin acentos, claves y códigos postales. Si dos localidades comparten un nombre, el usuario elige cuál corresponde a su predio.

El usuario selecciona el lugar del proyecto de forma manual. La aplicación guarda la clave de la zona en `zoneId` y no solicita acceso a la ubicación del dispositivo. Fuera de los polígonos se ofrecen referencias que el usuario puede aceptar o descartar. Un registro BSR-1 previo sin esa clave solicita completar la ubicación al abrirlo.

### Procedencia cartográfica

- [DCAH 2025 de INEGI](https://www.inegi.org.mx/app/biblioteca/ficha.html?upc=794551163078). Se filtró el archivo de Yucatán por municipio 038, se transformaron sus polígonos a WGS84 y se cotejaron las 35 claves con el [catálogo de asentamientos](https://gaia.inegi.org.mx/wscatgeo/v2/asentamientos/31/038). Catastro Municipal de Hunucmá actualizó los límites en noviembre de 2022. La cobertura puede ser incompleta. En la cabecera hay 27 registros, en Texán de Palomeque hay cinco y los otros tres son Sisal, Hunkanab y San Antonio Chel.
- [Marco Geoestadístico de INEGI](https://www.inegi.org.mx/servicios/catalogounico.html). Se usaron municipios de Yucatán, el límite municipal 31038, referencias de localidades rurales, calles y manzanas. Las referencias puntuales pueden corresponder a lugares sin población censada. Para uso en pantalla se redujo la precisión de los vértices.
- [Modelo Cartográfico de Humedales de INEGI](https://www.inegi.org.mx/app/biblioteca/ficha.html?upc=889463807353). La intersección con el polígono municipal conserva 16 registros con su identificador, sistema y subclase. El modelo utiliza imágenes de 2012. Estos rasgos no acreditan fuentes de abastecimiento. El [estudio del acuífero 3105 de CONAGUA](https://sigagis.conagua.gob.mx/gas1/Edos_Acuiferos_18/yucatan/DR_3105.pdf) da contexto regional. Ningún valor se transfiere al nivel dinámico, caudal ni aforo del formulario.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) vía OpenFreeMap y OpenMapTiles. La capa derivada de vialidades, cuerpos de agua y cobertura se distribuye por separado en `dist/geo/roads.json` bajo ODbL 1.0. Se incluye [Leaflet 1.9.4](https://leafletjs.com/) con su licencia. Las capas se sirven desde el sitio, sin peticiones a proveedores de mapas externos.
