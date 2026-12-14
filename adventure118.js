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
    if (!isAdventure() || state?.routeId || document.querySelector('.auto-advance96')) return;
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
  const routeCard = () => window.HYRULE_JOURNEY110?.afterRound();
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
    if (!state?.routeId && read() && correct && !wrong && document.querySelector('#bottom button')) {
      const button = [...document.querySelectorAll('#bottom button')].find(b => /siguiente|next|continuar|continue/i.test(b.textContent));
      if (button && !button.dataset.autoClicked) { button.dataset.autoClicked = '1'; const activeState = state, activeMode = mode, pos = state.pos; const advance=()=>{if(mode!==activeMode||state!==activeState||state.pos!==pos||!button.isConnected||!read())return;if((activeMode==='quiz'&&window.HYRULE_DOUBLE118?.busy())||!document.getElementById('overlay').hidden||document.querySelector('#avatar-menu106')){setTimeout(advance,250);return}button.click()};setTimeout(advance,activeMode==='listening'?1800:650); }
    }
  };
  const run = () => { addControl(); feedback(); addRoundSetting(document.querySelector('#study') || document.body); routeCard(); };
  new MutationObserver(run).observe(document.body, {childList: true, subtree: true});
  run();
})();
