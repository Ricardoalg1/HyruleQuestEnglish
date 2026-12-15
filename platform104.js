(() => {
  'use strict';
  let installPrompt = null;
  let installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const paths = {
    cloud: 'M9 22H8a6 6 0 1 1 1-12 8 8 0 0 1 15.5-1A6.5 6.5 0 0 1 25 22Z',
    syncing: 'M28 23a4.5 4.5 0 0 0-7.7-3.2L19 21M19 18v3h3M20 25a4.5 4.5 0 0 0 7.7 3.2L29 27M29 30v-3h-3',
    synced: 'm20 24 3 3 5-6',
    pending: 'M24 20v5M24 28h.01',
    local: 'M21 24h6'
  };
  function svgPart(svg, d, cls) {
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d', d); if (cls) path.setAttribute('class', cls); svg.append(path);
  }
  function connection() {
    const pendingCount = profile ? Object.keys(load(scope()+':pending8', {})).length : 0;
    if (!navigator.onLine) return {state:'offline', label:tr('Sin conexión · cambios guardados en este dispositivo','Offline · changes saved on this device')};
    if (syncing || cloudBusy) return {state:'syncing', label:tr('Sincronizando con la nube…','Syncing with the cloud…')};
    if (!profile) return {state:'local', label:tr('Con conexión · inicia sesión para sincronizar','Online · sign in to sync')};
    if (syncError104 || pendingCount || !session || !load(scope()+':lastSync104', null)) return {state:'pending', label:pendingCount+' '+tr('cambios pendientes · pulsa para reintentar','pending changes · tap to retry')+(syncError104?' · '+syncError104:'')};
    return {state:'synced', label:tr('Sincronizado con la nube ✓','Synced with the cloud ✓')};
  }
  function updateCloud() {
    const button = document.querySelector('#cloud104'); if (!button) return;
    const info = connection();
    button.title = info.label; button.setAttribute('aria-label', info.label);
    if (button.dataset.state !== info.state) {
      button.dataset.state = info.state;
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      for (const [key,value] of Object.entries({viewBox:'0 0 32 32',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',class:'ico'})) svg.setAttribute(key,value);
      svgPart(svg, paths.cloud); if (paths[info.state]) {const badge=document.createElementNS(svg.namespaceURI,'circle');badge.setAttribute('cx','24');badge.setAttribute('cy','24');badge.setAttribute('r','7');badge.setAttribute('class','cloud-badge105');svg.append(badge);svgPart(svg,paths[info.state],info.state==='syncing'?'cloud-arrows104':'');}
      button.replaceChildren(svg);
    }
    const note = document.querySelector('#connection-note104'); if (note && note.textContent !== info.label) note.textContent = info.label;
  }
  function installStatus() {
    const button = document.querySelector('#install104'), note = document.querySelector('#install-note104'); if (!button || !note) return;
    button.disabled = installed;
    button.textContent = installed ? tr('Aplicación instalada ✓','App installed ✓') : tr('Instalar Hyrule English Quest','Install Hyrule English Quest');
    note.textContent = installed ? tr('Puedes abrirla desde su icono.','You can open it from its icon.') : installPrompt ? tr('Instala la aplicación para abrirla en su propia ventana y estudiar offline.','Install the app to open it in its own window and study offline.') : /iPhone|iPad|iPod/.test(navigator.userAgent) ? tr('En Safari: Compartir → Añadir a pantalla de inicio.','In Safari: Share → Add to Home Screen.') : tr('Si no aparece el diálogo, usa el menú del navegador → Instalar aplicación o Añadir a pantalla de inicio.','If no dialog appears, use the browser menu → Install app or Add to Home Screen.');
  }
  function notificationStatus() {
    const note = document.querySelector('#notification-note104'); if (!note) return;
    const permission = 'Notification' in window ? Notification.permission : 'unsupported';
    const message = permission==='granted' ? tr('Notificaciones permitidas. Activa los avisos y elige la hora del recordatorio abajo.','Notifications allowed. Enable reminders and choose the time below.') : permission==='denied' ? tr('El navegador bloqueó los avisos. Puedes permitirlos desde los permisos de este sitio.','The browser blocked notifications. You can allow them in site permissions.') : permission==='unsupported' ? tr('Este navegador no admite notificaciones aquí. Puedes usar el recordatorio del calendario.','This browser does not support notifications here. You can use the calendar reminder.') : tr('Pulsa «Activar avisos» para solicitar el permiso del navegador.','Tap Enable notifications to request browser permission.');
    if (note.textContent!==message) note.textContent=message;
  }
  function settingsPanel() {
    const study = document.querySelector('#study');
    if (mode !== 'settings' || !study || study.querySelector('.platform-settings104')) return;
    const panel = document.createElement('div'); panel.className='platform-settings104';
    panel.innerHTML='<h3>'+tr('Conexión e instalación','Connection and installation')+'</h3><p id="connection-note104" role="status"></p><button id="sync104" type="button">'+tr('Sincronizar ahora','Sync now')+'</button><p class="muted">'+tr('Inicia sesión para guardar tu progreso en la nube. Los cambios offline se conservan y se envían al reconectar o al volver a abrir la app con conexión.','Sign in to save your progress in the cloud. Offline changes are kept and sent when reconnecting or reopening the app online.')+'</p><button id="install104" type="button" class="primary"></button><p id="install-note104" class="muted"></p><p id="notification-note104" class="muted"></p>';
    (study.querySelector('.account-settings141')||study.querySelector('h2'))?.append(panel);
    const platformHeading=panel.querySelector('h3');
    if(platformHeading&&typeof icon==='function'){
      const glyph=icon('cloud');glyph.classList.add('settings-heading-icon141');platformHeading.prepend(glyph);
    }
    panel.querySelector('#sync104').onclick = retry;
    panel.querySelector('#install104').onclick = async () => {
      if (installed) return;
      if (!installPrompt) { installStatus(); toast(tr('Abre el menú del navegador para instalar la aplicación','Open the browser menu to install the app')); return; }
      const prompt = installPrompt; installPrompt = null;
      try { await prompt.prompt(); await prompt.userChoice; } catch { toast(tr('Puedes instalarla desde el menú del navegador','You can install it from the browser menu')); }
      installStatus();
    };
    updateCloud(); installStatus(); notificationStatus();
  }
  async function retry() {
    if (!navigator.onLine) { toast(tr('Sin conexión · los cambios están guardados','Offline · your changes are saved')); return; }
    if (!profile) { start('settings'); toast(tr('Inicia sesión en Cuenta y sincronización','Sign in under Account and sync')); return; }
    if (!db || !session) await cloud();
    await flush(); updateCloud();
  }
  addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; installStatus(); });
  addEventListener('appinstalled', () => { installed=true; installPrompt=null; installStatus(); });
  addEventListener('hyrule:sync', updateCloud);
  addEventListener('online', updateCloud); addEventListener('offline', updateCloud);
  addEventListener('storage', event => { if (profile && event.key===scope()+':pending8') { pending=load(event.key,{}); scheduleSync(); updateCloud(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if(navigator.onLine && profile) scheduleSync(); checkReminder(); notificationStatus(); updateCloud(); } });
  navigator.serviceWorker?.addEventListener('message', event => { if(event.data?.type==='SYNC_PENDING104') scheduleSync(); });
  navigator.permissions?.query({name:'notifications'}).then(permission => {permission.onchange=notificationStatus;}).catch(()=>{});
  document.querySelector('#cloud104').onclick=retry;
  new MutationObserver(settingsPanel).observe(document.querySelector('#study'),{childList:true});
  setInterval(() => { if(navigator.onLine && profile && Object.keys(load(scope()+':pending8',{})).length) scheduleSync(); updateCloud(); notificationStatus(); },15000);
  updateCloud(); settingsPanel();
  window.HYRULE_PLATFORM104={connection,updateCloud};
})();
