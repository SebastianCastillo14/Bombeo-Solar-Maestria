// Trazo uniforme para controles y unidades. Los nombres accesibles están en los controles.
const art = {
  calculator:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M9 6h6M9 10h.1M12 10h.1M15 10h.1M9 14h.1M12 14h.1M15 14v4M9 18h.1M12 18h.1"/>',
  folder:'<path d="M3.5 20A1.5 1.5 0 0 1 2 18.5v-13A1.5 1.5 0 0 1 3.5 4H9l2.5 3h9A1.5 1.5 0 0 1 22 8.5v10a1.5 1.5 0 0 1-1.5 1.5zM2 10h20"/>',
  book:'<path d="M12 6C9 3.6 5.5 3.5 2 4v15c4.4-.8 7-.2 10 1 2.9-1.2 5.6-1.8 10-1V4c-3.5-.5-7-.4-10 2zm0 0v14"/>',
  hand:'<circle cx="14.5" cy="5.5" r="3.5"/><path d="M2 12h4v8H2zM6 13l4-1h3a2 2 0 0 1 0 4h-2m2 0 6-2a2 2 0 0 1 2 3l-7 4-8-2"/>',
  save:'<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v6h8V3M7 21v-8h10v8"/>',
  pin:'<path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  sun:'<circle cx="12" cy="12" r="4.6"/><path d="M12 1.3v2.4M12 20.3v2.4M1.3 12h2.4m16.6 0h2.4M4.5 4.5l1.7 1.7m11.6 11.6 1.7 1.7m0-15-1.7 1.7M6.2 17.8l-1.7 1.7"/>',
  info:'<circle cx="12" cy="12" r="9.2"/><path d="M12 10.9v5.4m0-9v.35"/>',
  reset:'<path d="M3 4v5h5M3.4 9A9 9 0 1 1 4 16"/>',
  drop:'<path d="M12 2C10 6 4.8 10.2 4.8 14.7a7.2 7.2 0 0 0 14.4 0C19.2 10.2 14 6 12 2z"/><path d="M8.6 14.8a3.7 3.7 0 0 0 2.8 3.6"/>',
  panel:'<path d="M5 4h14l3 12H2zm-1.4 6h16.8M10 4 9 16m5-12 1 12m-3 0v4m-4 0h8"/>',
  money:'<circle cx="12" cy="12" r="9.5"/><path d="M15 8.6c-.7-.6-1.6-1-3-1-4.3 0-3.7 4.4 0 4.4 4 0 4.2 4.4 0 4.4-1.7 0-2.6-.4-3.5-1.2M12 5.6v2m0 8.9v1.9"/>',
  wallet:'<path d="M20 8V6a1 1 0 0 0-1.2-1L5 7m16 5V9.2A1.2 1.2 0 0 0 19.8 8H5a2 2 0 1 1 0-4l11-2M3 6v12a2 2 0 0 0 2 2h14.6a1.4 1.4 0 0 0 1.4-1.4V17"/><path d="M22 12h-5a2.5 2.5 0 1 0 0 5h5v-5Z"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  wave:'<path d="M2 6q2.5-2 5 0t5 0 5 0 5 0M2 12q2.5-2 5 0t5 0 5 0 5 0M2 18q2.5-2 5 0t5 0 5 0 5 0"/>',
  head:'<path d="M3 4h8M3 20h8M7 4v16m-3-4 3 4 3-4M4 8l3-4 3 4M14 6h6m-6 4h4m-4 4h6m-6 4h4"/>',
  bolt:'<path d="m13 2-10 12h8l-1 8 11-13h-9z"/>',
  chart:'<path d="M3 3v18h18M8 16v-5m5 5V5m5 11v-8"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 0v6h6M8 12h8m-8 4h6"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  trash:'<path d="M3 6h18m-15 0 1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7"/>',
  download:'<path d="M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3M7 10l5 5 5-5M12 3v12"/>',
  print:'<path d="M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6zm11-2h.1"/>',
  check:'<path d="M4 12l5 5L20 6"/>',
  help:'<circle cx="12" cy="12" r="9.4"/><path d="M9 9a3 3 0 1 1 4.5 2.6q-1.5.8-1.5 2.4m0 3h.01"/>',
  leaf:'<path d="M20 3c-1 3-9-1-14 5-4 5-.5 12 5 12 8 0 11-9 9-17ZM3 21 15 10"/>',
  house:'<path d="m2 11 10-9 10 9M5 9v12h14V9M10 21v-7h4v7"/>',
  clock:'<circle cx="12" cy="12" r="9.4"/><path d="M12 6v6l4 2"/>',
  sliders:'<path d="M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11"/><circle cx="10" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>'
};
export const icon = (key, size=20) => '<svg class="icon i-'+key+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+art[key]+'</svg>';
export function drawIcons(root=document) {
  root.querySelectorAll('[data-i]').forEach(el => {el.outerHTML=icon(el.dataset.i, el.dataset.size || 20)});
}
