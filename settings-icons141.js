/* Hyrule 10.36.16 — consistent iconography for every settings control. */
(()=>{
 'use strict';
 const root=document.getElementById('study');
 if(!root)return;
 const ns='http://www.w3.org/2000/svg';
 const paths={
  user:'M20 21a8 8 0 0 0-16 0M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  cloud:'M8 19H6a4 4 0 1 1 1-8 5 5 0 0 1 9-2 5 5 0 1 1 2 10h-2M9 15l3-3 3 3m-3-3v9',
  bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
  settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3m0 14v3M4.93 4.93l2.12 2.12m9.9 9.9 2.12 2.12M2 12h3m14 0h3M4.93 19.07l2.12-2.12m9.9-9.9 2.12-2.12',
  palette:'M12 3a9 9 0 1 0 0 18 3 3 0 0 0 3-3c0-1.8-2-2-2-3.5S20 14 20 9a7 7 0 0 0-8-6ZM7 10h.01M11 7h.01M16 9h.01M7 15h.01',
  globe:'M3 12h18M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18M4 7h16M4 17h16M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
  book:'M4 5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2ZM8 3v18M12 8h5M12 12h5',
  sound:'M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m3-9a9 9 0 0 1 0 12',
  wand:'M3 21 21 3m-7-1 1 3m-7 0 3 1m7 11 3 1m-5-7 2 2m-10 4 2 2',
  download:'M12 3v12m-4-4 4 4 4-4M5 18v3h14v-3',
  upload:'M12 21V9m-4 4 4-4 4 4M5 6V3h14v3',
  calendar:'M4 7h16M8 3v8m8-8v8M4 5h16v16H4zM8 15h3',
  clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5v5l3 2',
  volume:'M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6',
  eye:'M2 12s3.7-6 10-6 10 6 10 6-3.7 6-10 6S2 12 2 12Zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  check:'M5 12l4 4L19 6',
  x:'M5 5l14 14M19 5 5 19',
  refresh:'M21 12a9 9 0 1 1-3-6M21 3v6h-6',
  play:'M8 5v14l11-7Z',
  info:'M12 7h.01M11 11h2v6h-2M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z'
 };
 function glyph(type,cls){
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');
  svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');
  svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
  svg.setAttribute('aria-hidden','true');svg.classList.add(cls);
  const p=document.createElementNS(ns,'path');p.setAttribute('d',paths[type]||paths.settings);svg.append(p);return svg;
 }
 function choose(s){
  s=String(s||'').toLowerCase();
  if(/cuenta|account|usuario|perfil|correo|email|contraseña|password|sesión/.test(s))return'user';
  if(/sincron|nube|cloud|conexi|connection|instal/.test(s))return'cloud';
  if(/notific|avis|reminder|recordatorio|bell/.test(s))return'bell';
  if(/calendario|calendar/.test(s))return'calendar';
  if(/hora|time/.test(s))return'clock';
  if(/tema|theme|paleta|color/.test(s))return'palette';
  if(/idioma|language|español|english/.test(s))return'globe';
  if(/audio|sonido|voice|voz|volumen|música|music|pronunciación/.test(s))return'sound';
  if(/partícula|hada|fairy|movimiento|motion|animaci/.test(s))return'wand';
  if(/archivo|biblioteca|disco|subido/.test(s))return'book';
  if(/descarg|download|exportar/.test(s))return'download';
  if(/importar|import/.test(s))return'upload';
  if(/mostrar|visible|visual/.test(s))return'eye';
  if(/probar|test|reproducir|play/.test(s))return'play';
  if(/desactivar|disable|cerrar/.test(s))return'x';
  if(/activar|enable|guardar|save/.test(s))return'check';
  if(/actualizar|refresh/.test(s))return'refresh';
  return'settings';
 }
 function apply(){
  if(!root.classList.contains('settings-page104'))return;
  root.querySelectorAll('label').forEach(label=>{
   if(label.dataset.iconized141||label.closest('.hyrule-theme-picker140'))return;
   const phrase=label.textContent?.trim();
   if(!phrase)return;
   label.dataset.iconized141='true';
   label.prepend(glyph(choose(phrase),'settings-control-icon141'));
  });
  root.querySelectorAll('.panel.settings button,.platform-settings104 button').forEach(btn=>{
   if(btn.dataset.iconized141||btn.closest('.hyrule-theme-picker140'))return;
   btn.dataset.iconized141='true';
   if(btn.querySelector('svg'))return;
   btn.prepend(glyph(choose(btn.textContent||btn.getAttribute('aria-label')),'settings-button-icon141'));
  });
  root.querySelectorAll('.platform-settings104 h3').forEach(h=>{
   if(h.querySelector('svg'))return;h.prepend(glyph('cloud','settings-heading-icon141'));
  });
 }
 let scheduled=false;
 const schedule=()=>{
  if(scheduled)return;scheduled=true;
  queueMicrotask(()=>{scheduled=false;apply()});
 };
 new MutationObserver(schedule).observe(root,{subtree:true,childList:true,attributes:false});
 schedule();
})();
