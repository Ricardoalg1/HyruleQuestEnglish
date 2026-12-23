(() => {
  'use strict';
  const version = '10.17';
  const settingsKey = 'hyrule8:settings';
  const dailyKey = 'hyrule96:daily-mode';
  const dailyPickKey = 'hyrule96:daily-pick';
  const historyKey = 'hyrule10:version-history';
  const catalog = () => window.HYRULE?.words || [];
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  const norm = value => String(value || '').toLowerCase().replace(/[.,!?;:]/g, '').replace(/\s+/g, ' ').trim();
  const lookupTerm10 = () => {
    const title = document.querySelector('#lookupTitle');
    return (title?.dataset.term || [...(title?.childNodes || [])].filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join('')).trim();
  };
  const learned = word => {
    const raw = read('hyrule8:stats', {});
    const rec = raw?.words?.[norm(word.english)];
    return !!(rec?.streak > 0 || rec?.last === true);
  };
  const chooseDaily = () => dailyWord();
  const text = (root, selector) => root.querySelector(selector)?.textContent?.trim() || '';
  const applyDaily = () => {};
  const addVersionHistory = root => {
    if (root.querySelector('.version-history96')) return;
    const panel = document.createElement('section'); panel.className = 'panel settings version-history96';
    panel.innerHTML = '<h3>Historial de versiones</h3><p class="muted">Cambios de Hyrule English Quest conservando progreso, cuentas, Supabase y modo offline.</p>' +
      '<ol class="timeline96"><li><strong>v10.17 · Biblioteca original jerárquica</strong><span>Índice de grupos, tablas y entradas desde fuentes originales; importación opcional.</span></li><li><strong>v10.17 · Lector continuo de documentos locales</strong><span>Importación HTML/TXT/JSON, búsqueda de coincidencias, carga bidireccional de entradas completas y posición de lectura guardada.</span></li><li><strong>v10.17 · Lector ampliado y descarga discreta</strong><span>Temas, zoom, contraste, luz, navegación progresiva de referencias y apertura inmediata de fichas locales.</span></li><li><strong>v10.17 · Traducciones y descarga incremental</strong><span>Traducción individual oculta por defecto, lector con acceso a caché, descarga de contexto y conservación de recursos entre versiones.</span></li><li><strong>v10.12 · Biblioteca offline</strong><span>Diccionario general inglés–español WikDict, exportación completa, descarga verificable del catálogo, voces, documentos de referencia y biblioteca local de lecturas.</span></li><li><strong>v10.11 · Lector de contexto y misión inmersiva</strong><span>Fragmentos breves del corpus, palabra resaltada, lector propio con referencias; actividad centrada, sin reinicios durante las etapas; botón Siguiente y nueva ronda al terminar.</span></li><li><strong>v10.10 · Sendero entre etapas y teclado</strong><span>Link camina hacia la bandera del siguiente módulo al completar una etapa. Continuar y terminar responden a Enter. Opciones numeradas del 1 al 4 con selección por teclado, avisos de atajos, flechas para clasificar flashcards y Espacio para escuchar. Se respetan los campos de texto, los modales, los ajustes y el movimiento reducido.</span></li><li><strong>v10.9 · Glosario A–Z y phrasal verbs</strong><span>Glosario independiente con todas las entradas ordenadas, índice A–Z, páginas, filtros y búsqueda. Nombres explicados como personajes, lugares y objetos. 399 phrasal verbs identificados: 12 combinaciones nuevas verificadas y 274 reclasificadas; worn out se conserva como expresión adjetiva. Definiciones y ejemplos propios ampliados, audio Piper nuevo y conservación de los audios offline ya descargados.</span></li><li><strong>v10.8 · Vocabulario del corpus BOTW</strong><span>8.780 entradas de práctica: 7.108 palabras, 114 phrasal verbs y 1.558 expresiones. 1.969 fichas adicionales de nombres en el glosario de la Wiki. Se añadieron 8.624 entradas de práctica conservando las 156 originales, cuentas y progreso. Análisis del corpus publicado BOTW 1.6.0 y Explorer’s Guide; referencias de archivo, tabla y etiqueta; equivalencias de WikDict atribuidas con CC BY-SA 4.0 y ejemplos propios identificados. Voz Piper para las nuevas entradas, descarga offline desde el avatar y catálogo exportable.</span></li><li><strong>v10.7 · Continuidad al practicar</strong><span>El cursor vuelve a Escritura después de comprobar o continuar con Enter y al cerrar Ajustes. Escucha muestra la palabra acertada antes de avanzar y la conserva como referencia en la pregunta siguiente. Iconos descriptivos en las opciones del menú de usuario. Verificado en Chromium con avance automático y manual, textos largos, ajustes y mosaico adaptable.</span></li><li><strong>v10.6 · Colección y práctica</strong><span>Escritura centrada y adaptable con Enter y avance automático; escucha con controles grandes y reproducción de la siguiente palabra; espadas pixelart en todas las barras; ruta principal y prácticas agrupadas; avatar con descargas y cierre de sesión; ajustes más estrechos y colección Word Bank en mosaico.</span></li><li><strong>v10.5 · Ajustes sin interrupciones</strong><span>Ruta de dominio independiente con cantidad efectiva para nuevas misiones; configuración desplegable desde la rueda; regreso al módulo con borradores y progreso conservados; ajustes aplicados sin recargar; partículas reales de nieve, magia y aura; nube rediseñada.</span></li><li><strong>v10.4 · Nube e instalación</strong><span>Indicador de conexión y sincronización; cola offline con confirmaciones por revisión y reintentos; rutas, preferencias y lecturas sincronizables; instalación con iconos propios; notificaciones del navegador y espaciado renovado en Ajustes.</span></li><li><strong>v10.3 · Misión cumplida</strong><span>Avance automático configurable en Escucha; cierre explícito de las cuatro etapas; celebración de Link en pixelart incluida offline; palabras de la ronda registradas como aprendidas sin duplicar recompensas; repetir las mismas palabras o iniciar una ruta nueva.</span></li><li><strong>v10.2 · Práctica coherente</strong><span>Swipe frontal con ratón y gestos táctiles; escritura con las mismas palabras de la misión; respuestas tolerantes a mayúsculas, espacios y puntuación básica; botón Escuchar frase y tortuga rediseñada con indicador de velocidad.</span></li><li><strong>v10.1 · Papiro y Word Bank</strong><span>Consultas sin IPA, modal de papiro, animación de guardado y paquete offline actualizado.</span></li><li><strong>v10.0 · Ruta de dominio</strong><span>Rondas configurables, ruta Aventura → Flashcards → Escritura → Listening, tablero de misión y avance guiado por etapas.</span></li>' +
      '<li><strong>v9.6 · Chronicle</strong><span>Palabra del día ponderada, árbol wiki descargable y contexto español ampliado en consultas.</span></li>' +
      '<li><strong>v9.5 · Chronicle</strong><span>Voz neuronal Piper empaquetada, audio de palabras y frases, swipe de flashcards, Word Bank, Supabase, offline y ajustes de tema/menú.</span></li>' +
      '<li><strong>v9.4 · Learning loop</strong><span>Evaluaciones, estadísticas de dominio, respaldo/importación de progreso y guía de aventuras.</span></li></ol>';
    root.append(panel);
  };
  window.HYRULE_BUILD_VERSION_HISTORY141=addVersionHistory;
  const addDailySetting = root => {
    if (root.querySelector('.daily-setting96')) return;
    const panel = root.querySelector('.panel.settings:not(.platform-settings104)') || root;
    const label = document.createElement('label'); label.className = 'daily-setting96';
    label.textContent = 'Palabra del día · selección';
    const select = document.createElement('select');
    select.innerHTML = '<option value="weighted">Cada carga · prioriza no aprendidas</option><option value="fixed">Una por día · calendario</option>';
    select.value = read(dailyKey, 'weighted');
    select.onchange = () => { settings.dailyMode=select.value; applySettings(); };
    label.append(select); panel.append(label);
  };
  const addWikiTools = () => {
    const article = document.querySelector('article.panel');
    if (mode!=='wiki' || !article || !/wiki|reader|artículo/i.test(document.body.textContent || '') || article.querySelector('.wiki-tools96')) return;
    const tools = document.createElement('div'); tools.className = 'wiki-tools96 row';
    const tree = document.createElement('details'); tree.className = 'wiki-tree96';
    tree.innerHTML = '<summary>Árbol de artículos</summary><div class="wiki-tree-list96"></div>';
    const list = tree.querySelector('div');
    [...new Set((window.HYRULE?.articles || []).map(a => a[0]).filter(Boolean))].forEach((name, i) => {
      const link = document.createElement('button'); link.className = 'secondary'; link.textContent = `${i + 1}. ${name}`;
      link.onclick = () => { const select = document.querySelector('select'); if (select) { select.value = String(i); select.dispatchEvent(new Event('change')); } };
      list.append(link);
    });
    const download = document.createElement('button'); download.className = 'secondary'; download.textContent = 'Descargar artículo';
    download.onclick = () => {
      const title = text(article, 'h2') || 'hyrule-article';
      const body = text(article, '.article') || text(article, '[class*=article]');
      const blob = new Blob([`<!doctype html><meta charset="utf-8"><title>${title}</title><h1>${title}</h1><article>${body}</article>`], {type: 'text/html'});
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${title.replace(/[^\w\-]+/g, '-').toLowerCase()}.html`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    tools.append(tree, download); article.prepend(tools);
  };
  const enrichLookup = () => {
    if (document.querySelector('#lookupBody .world157')) return;
    const body = document.querySelector('#lookupBody'); const title = document.querySelector('#lookupTitle');
    if (!body || !title || body.querySelector('.spanish-definition96')) return;
    const word = [...catalog(),...(window.HYRULE?.names107||[])].find(w => norm(w.english) === norm(lookupTerm10())); if (!word) return;
    const box = document.createElement('section'); box.className = 'spanish-definition96';
    const heading=document.createElement('h3');heading.textContent='Significado en español';box.append(heading);
    const meaning=document.createElement('p');meaning.textContent=word.definition_es||(word.translations_es?.length?'Equivalencias según el contexto: '+word.translations_es.slice(0,14).join('; '):word.spanish)||'Consulta el contexto de esta palabra.';box.append(meaning);
    if(word.translations_es?.length>6){const details=document.createElement('details'),summary=document.createElement('summary'),p=document.createElement('p');summary.textContent='Más equivalencias · según el contexto';p.textContent=word.translations_es.join('; ');details.append(summary,p);box.append(details)}
    if(word.example_es){const example=document.createElement('p');example.className='muted';example.textContent='Ejemplo traducido: '+word.example_es;box.append(example)}
    const note=document.createElement('small');note.className='muted';note.textContent=word.dictionary107?'Datos léxicos derivados de WikDict / Wiktionary / DBnary · CC BY-SA 4.0.':'Contenido didáctico original.';box.append(note);
    const anchor = body.querySelector('.lookuptext91'); (anchor || body.firstChild)?.after(box);
  };
  const addQuestBoard = () => {
    const study = document.querySelector('#study');
    const active = [...document.querySelectorAll('#nav button.active')].map(b => b.textContent).join(' ');
    if (!study || !/diario|journal/i.test(active) || study.querySelector('.quest-board10')) return;
    const size = read('hyrule96:round-size', 10);
    const board = document.createElement('section'); board.className = 'panel quest-board10';
    board.innerHTML = `<div class="tag">QUEST PATH · v${version}</div><h2>Ruta de dominio</h2><p class="muted">Una misión completa en rondas de ${size} palabras. Cada etapa refuerza la anterior.</p><div class="quest-steps10"><span class="active">1 · Aventura</span><span>2 · Flashcards</span><span>3 · Escritura</span><span>4 · Listening</span></div>`;
    const start = document.createElement('button'); start.className = 'primary'; start.textContent = 'Comenzar misión'; start.onclick = () => window.HYRULE_ROUTE105.open(); board.append(start);
    study.append(board);
  };
  const addTranslationTools = () => {
    if (document.querySelector('#lookupBody .world157')) return;
    const body = document.querySelector('#lookupBody');
    const title = document.querySelector('#lookupTitle');
    if (!body || !title) return;
    const buttons = [...body.querySelectorAll('button')];
    const translateButton = buttons.find(b => /buscar traducci[oó]n|find translation/i.test(b.textContent));
    const spanishInput = [...body.querySelectorAll('input')].at(-1);
    if (translateButton && !translateButton.dataset.robustTranslation) {
      translateButton.dataset.robustTranslation = '1';
      translateButton.addEventListener('click', async event => {
        event.preventDefault(); event.stopImmediatePropagation();
        const term = lookupTerm10(); if (!term || !spanishInput) return;
        const local = catalog().find(w => norm(w.english) === norm(term))?.spanish || read('hyrule10:translations', {})[norm(term)];
        if (!navigator.onLine) {
          const note = body.querySelector('.translation-provider10') || document.createElement('small'); note.className = 'translation-provider10';
          if (local) { spanishInput.value = local; spanishInput.dispatchEvent(new Event('input', {bubbles:true})); }
          note.textContent = local ? 'Traducción guardada · disponible sin conexión' : 'Sin conexión: puedes escribir y guardar tu traducción. Las consultas externas necesitan internet.';
          spanishInput.parentElement?.append(note); return;
        }
        translateButton.disabled = true; translateButton.textContent = 'Traduciendo…';
        try {
          let translated = '';
          const google = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=' + encodeURIComponent(term)).then(r => r.json());
          translated = google?.[0]?.map(x => x?.[0] || '').join('').trim();
          if (!translated) translated = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(term) + '&langpair=en|es').then(r => r.json()).then(x => x?.responseData?.translatedText || '');
          if (!translated) throw Error();
          spanishInput.value = translated; spanishInput.dispatchEvent(new Event('input', {bubbles: true}));
          const saved = read('hyrule10:translations', {}); saved[norm(term)] = translated; write('hyrule10:translations', saved);
          const note = body.querySelector('.translation-provider10') || document.createElement('small'); note.className = 'translation-provider10'; note.textContent = 'Traducción automática · Google Translate';
          spanishInput.parentElement?.append(note);
        } catch { translateButton.textContent = 'Abrir traductor'; window.open('https://translate.google.com/?sl=en&tl=es&text=' + encodeURIComponent(term), '_blank', 'noopener'); }
        finally { translateButton.disabled = false; if (translateButton.textContent === 'Traduciendo…') translateButton.textContent = 'Buscar traducción'; }
      }, true);
    }
    if (!body.querySelector('.translation-links10')) {
      const links = document.createElement('div'); links.className = 'translation-links10';
      const term = encodeURIComponent(lookupTerm10());
      links.innerHTML = `<small>Consultar traducción específica</small><a href="https://www.wordreference.com/es/translation.asp?tranword=${term}" target="_blank" rel="noopener">WordReference ↗</a><a href="https://context.reverso.net/translation/english-spanish/${term}" target="_blank" rel="noopener">Reverso Context ↗</a>`;
      body.append(links);
    }
  };
  const installBackNavigation = () => {
    if(window.HYRULE_NAV105)return;
    if (window.__HYRULE_BACK10) return;
    window.__HYRULE_BACK10 = true;
    const stackKey = 'hyrule10:navigation-stack';
    const readStack = () => { try { return JSON.parse(sessionStorage.getItem(stackKey) || '[]'); } catch { return []; } };
    const saveStack = stack => { try { sessionStorage.setItem(stackKey, JSON.stringify(stack.slice(-30))); } catch {} };
    const current = () => [...document.querySelectorAll('#nav button.active')].map(b => b.textContent.trim()).join(' ');
    const goBack = () => {
      const stack = readStack(); const previous = stack.pop(); saveStack(stack);
      if (!previous) return;
      const target = [...document.querySelectorAll('#nav button')].find(b => b.dataset.route10 === previous);
      if (target) target.click();
    };
    const wire = () => {
      const nav = document.querySelector('#nav'); if (!nav) return;
      [...nav.querySelectorAll('button')].forEach(button => { button.dataset.route10 = button.textContent.trim(); });
      if (!nav.dataset.back10) { nav.dataset.back10 = '1'; nav.addEventListener('click', event => {
        const button = event.target.closest('button'); if (!button) return;
        const from = current(); if (from && button.dataset.route10 && from !== button.dataset.route10) { const stack = readStack(); stack.push(from); saveStack(stack); }
      }, true); }
    };
    const back = document.querySelector('#back10');
    if (back) { back.textContent = '←'; back.setAttribute('aria-label', 'Volver a la sección anterior'); back.onclick = goBack; }
    document.addEventListener('keydown', event => {
      const tag = event.target?.tagName?.toLowerCase(); if (tag === 'input' || tag === 'textarea' || event.target?.isContentEditable) return;
      if (event.key === 'Delete' || event.key === 'Backspace') { event.preventDefault(); goBack(); }
    });
    wire();
  };
  const installAudioFallback = () => {
    if (window.__HYRULE_AUDIO_FALLBACK96) return;
    window.__HYRULE_AUDIO_FALLBACK96 = true;
    const nativePlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      if (this.id === 'pronunciationPlayer' && (this.src || '').startsWith('blob:')) {
        const player = this;
        player.pause();
        player.currentTime = 0;
        if (player.readyState < 2) {
          return new Promise((resolve, reject) => {
            const start = () => { player.removeEventListener('canplay', start); nativePlay.apply(player, args).then(resolve, reject); };
            player.addEventListener('canplay', start, {once: true});
            player.load();
          });
        }
        return nativePlay.apply(player, args);
      }
      const source = this.getAttribute('src') || this.src || '';
      const match = source.match(/\/audio93\/(\d+)\.mp3(?:\?|$)/);
      if (match && window.HYRULE?.audio93 && window.speechSynthesis && window.SpeechSynthesisUtterance) {
        const phrase = Object.entries(window.HYRULE.audio93).find(([, id]) => String(id) === match[1])?.[0];
        if (phrase) { window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(phrase); utterance.lang = 'en-US'; window.speechSynthesis.speak(utterance); return Promise.resolve(); }
      }
      return nativePlay.apply(this, args);
    };
  };
  const visualAssets10 = [
    'https://cdn.wikimg.net/en/zeldawiki/images/7/7f/BotW_Link_Artwork.png',
    'https://cdn.wikimg.net/en/zeldawiki/images/d/d6/BotW_Link_and_Horse_Artwork.png',
    'https://cdn.wikimg.net/en/zeldawiki/images/0/02/BotW_Link_Shooting_Artwork.png',
    'https://cdn.wikimg.net/en/zeldawiki/images/e/eb/BotW_Master_Sword_Artwork.png',
    'https://cdn.wikimg.net/en/zeldawiki/images/1/1e/BotW_Zelda_Artwork.png'
  ];
  const addVisuals10 = () => {
    document.querySelectorAll('.swipe-face92 .card-art93').forEach((img, i) => {
      img.src = visualAssets10[i % visualAssets10.length]; img.loading = 'lazy'; img.decoding = 'async';
    });
    const active = document.querySelector('#study .options')?.closest('.panel');
    if (active && !active.classList.contains('adventure-art10')) {
      const word = active.querySelector('.word')?.textContent || '';
      let hash = 0; for (const c of word) hash = (hash * 31 + c.charCodeAt(0)) | 0;
      active.classList.add('adventure-art10'); active.style.backgroundImage = mode === "evaluation" ? `linear-gradient(to right, var(--eval-veil120), var(--eval-veil120)), url("${visualAssets10[Math.abs(hash) % visualAssets10.length]}")` : `url("${visualAssets10[Math.abs(hash) % visualAssets10.length]}")`;
    }
  };
  const particleStyle10 = () => {
    const body = document.body; const saved = read('hyrule10:particle-style', 'snow');
    body.classList.remove('particle-snow10','particle-sparkle10','particle-aura10'); body.classList.add(`particle-${saved}10`);
  };
  const addParticleSetting10 = root => {
    if (root.querySelector('.particle-style10')) return;
    const panel = root.querySelector('.panel.settings:not(.platform-settings104)'); if (!panel) return;
    const label = document.createElement('label'); label.className = 'particle-style10'; label.textContent = 'Estilo de partículas';
    const select = document.createElement('select'); select.innerHTML = '<option value="snow">Nieve suave</option><option value="sparkle">Sparkles mágicos</option><option value="aura">Aura de Hyrule</option>'; select.value = read('hyrule10:particle-style','snow');
    select.onchange = () => { settings.particleStyle=select.value; applySettings(); particleStyle10(); }; label.append(select); panel.append(label);
  };
  const sparkle10 = () => {
    const reward = document.querySelector('#reward'); if (!reward || reward.hidden || reward.classList.contains('badreward') || reward.querySelector('.sparkle-burst10')) return;
    const burst = document.createElement('span'); burst.className = 'sparkle-burst10';
    for (let i = 0; i < 12; i++) { const s = document.createElement('i'); const a = (i / 12) * Math.PI * 2, d = 30 + (i % 4) * 16; s.style.setProperty('--x', `${Math.cos(a) * d}px`); s.style.setProperty('--y', `${Math.sin(a) * d}px`); burst.append(s); }
    reward.append(burst); setTimeout(() => burst.remove(), 850);
  };
  const observeReward10 = () => { const reward = document.querySelector('#reward'); if (reward && !reward.dataset.sparkle10) { reward.dataset.sparkle10 = '1'; new MutationObserver(sparkle10).observe(reward, {attributes:true,attributeFilter:['hidden','class'],childList:true}); } };
  const missionToast10 = () => {
    if (document.querySelector('.mission-toast10') || sessionStorage.getItem('hyrule10:mission-toast')) return;
    sessionStorage.setItem('hyrule10:mission-toast','1'); const toast = document.createElement('div'); toast.className = 'mission-toast10';
    toast.innerHTML = `<img src="${visualAssets10[0]}" alt="Link celebrando"><div><strong>✦ Misión completada</strong><span>Ruta de dominio terminada · +100 XP</span></div>`; document.body.append(toast);
    setTimeout(() => { toast.classList.add('out'); setTimeout(() => toast.remove(), 360); }, 5200);
  };
  const observe = () => {
    document.addEventListener('click', event => {
      const button = event.target.closest('#lookupBody .bankbtn'); if (!button || !button.classList.contains('saved')) return;
      document.querySelector('.bank-deposit10')?.remove();
      const reward = document.createElement('div'); reward.className = 'bank-deposit10'; reward.setAttribute('role','status');
      const scroll = document.createElement('span'); scroll.className = 'bank-scroll10'; scroll.textContent = lookupTerm10();
      const chest = document.createElement('span'); chest.className = 'bank-chest10'; chest.setAttribute('aria-hidden','true');
      const chestIcon = button.querySelector('svg')?.cloneNode(true); if (chestIcon) { chestIcon.style.width = '52px'; chestIcon.style.height = '52px'; chest.append(chestIcon); } else chest.textContent = '📥';
      const label = document.createElement('strong'); label.textContent = '✦ Palabra guardada en tu Word Bank';
      reward.append(scroll, chest, label); document.body.append(reward); setTimeout(() => reward.remove(), 1700);
    });
    const run = () => { installBackNavigation(); applyDaily(); addWikiTools(); enrichLookup(); addTranslationTools(); addQuestBoard(); addVisuals10(); particleStyle10(); observeReward10(); const h = document.querySelector('#study'); if (h && mode === 'settings') { addDailySetting(h); addParticleSetting10(h); } };
    installAudioFallback(); new MutationObserver(run).observe(document.body, {childList: true, subtree: true}); run();
  };
  write(historyKey, {current: version, verifiedAt: new Date().toISOString(), previous: ['9.6', '9.5']});
  window.HYRULE_V10 = {version, chooseDaily, missionToast10};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', observe); else observe();
})();
