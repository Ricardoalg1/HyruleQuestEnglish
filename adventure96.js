(() => {
  'use strict';
  const key = 'hyrule96:auto-advance';
  const settingKey = () => mode === 'listening' ? 'hyrule10:listening-auto-advance' : key;
  const read = () => { try { return localStorage.getItem(settingKey()) !== 'false'; } catch { return true; } };
  const write = value => { settings[mode === 'listening' ? 'listeningAuto' : 'quizAuto']=value; applySettings(); };
  const roundSize = () => { try { return Number(localStorage.getItem('hyrule96:round-size') || 10); } catch { return 10; } };
  const setRoundSize = value => { settings.roundSize=Number(value); applySettings(); };
  const isAdventure = () => mode === 'quiz' || mode === 'listening';
  const addControl = () => {
    if (!isAdventure() || document.querySelector('.auto-advance96')) return;
    const toolbar = document.querySelector('#study .toolbar'); if (!toolbar) return;
    const label = document.createElement('label'); label.className = 'auto-advance96';
    const input = document.createElement('input'); input.type = 'checkbox'; input.checked = read();
    input.onchange = () => write(input.checked);
    label.append(input, document.createTextNode(' Avanzar automáticamente al acertar'));
    toolbar.append(label);
  };
  const addRoundSetting = root => {
    if (root.querySelector('.round-size96')) return;
    const panel = [...root.querySelectorAll('.panel.settings')].at(-1); if (!panel) return;
    const label = document.createElement('label'); label.className = 'round-size96'; label.textContent = 'Palabras por ronda de Aventura';
    const select = document.createElement('select'); select.innerHTML = '<option value="5">5 · rápida</option><option value="10">10 · recomendada</option><option value="15">15</option><option value="20">20</option><option value="30">30 · extendida</option>'; select.value = String(roundSize());
    select.onchange = () => {setRoundSize(select.value);let note=panel.querySelector('.round-note105');if(!note){note=document.createElement('p');note.className='muted round-note105';panel.append(note)}note.textContent=roundSize()+' palabras para las próximas misiones. La misión en curso conserva su progreso.';}; label.append(select); panel.append(label);
  };
  const routeCard = () => {
    const active = [...document.querySelectorAll('#nav button.active')].map(b => b.textContent).join(' ');
    const study = document.querySelector('#study'); if (!study || !/aciertos|correct answers/i.test(study.textContent || '') || study.querySelector('.route-card96')) return;
    const next = /aventura|adventure/i.test(active) ? ['Flashcards','flash'] : /flashcards/i.test(active) ? ['Escritura','writing'] : /escritura|writing/i.test(active) ? ['Escucha','listening'] : null;
    if (!next) return;
    const panel = document.createElement('section'); panel.className = 'panel accent route-card96'; panel.innerHTML = `<h3>Ruta de aprendizaje</h3><p>Ronda completada. Continúa con ${next[0]} usando las mismas ${routeWords10().length} palabras.</p>`;
    const button = document.createElement('button'); button.className = 'primary'; button.textContent = `Continuar con ${next[0]}`; button.onclick = () => { const target = [...document.querySelectorAll('#nav button')].find(b => new RegExp(next[0], 'i').test(b.textContent)); target?.click(); }; panel.append(button); study.append(panel);
  };
  const feedback = () => {
    if (!isAdventure()) return;
    const options = document.querySelector('#study .options');
    const wrong = options?.querySelector('.bad');
    const correct = options?.querySelector('.good');
    if (wrong && correct && !document.querySelector('.wrong-answer96')) {
      const panel = options.parentElement;
      const note = document.createElement('p'); note.className = 'wrong-answer96';
      note.textContent = `Respuesta incorrecta. Correcta: ${correct.textContent.trim()}`;
      panel.append(note);
    }
    if (read() && correct && !wrong && document.querySelector('#bottom button')) {
      const button = [...document.querySelectorAll('#bottom button')].find(b => /continuar|continue/i.test(b.textContent));
      if (button && !button.dataset.autoClicked) { button.dataset.autoClicked = '1'; const activeState = state, activeMode = mode, pos = state.pos; setTimeout(() => { if (mode === activeMode && state === activeState && state.pos === pos && button.isConnected && read()) button.click(); }, activeMode==='listening'?1800:650); }
    }
  };
  const run = () => { addControl(); feedback(); addRoundSetting(document.querySelector('#study') || document.body); routeCard(); };
  new MutationObserver(run).observe(document.body, {childList: true, subtree: true});
  run();
})();
