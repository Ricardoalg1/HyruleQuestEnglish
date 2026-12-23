(() => {
  'use strict';
  window.HYRULE_NAV105=true;
  const baseStart=start, baseRender=render, baseApply=applySettings;
  const navStack=[];
  let layer=null, closing=false, restoring=false, dailyPick=null;
  const defaults={roundSize:Number(load('hyrule96:round-size',10))||10,dailyMode:load('hyrule96:daily-mode','weighted'),particleStyle:load('hyrule10:particle-style','snow'),quizAuto:localStorage.getItem('hyrule96:auto-advance')!=='false',listeningAuto:localStorage.getItem('hyrule10:listening-auto-advance')!=='false'};
  for(const [key,value] of Object.entries(defaults))if(settings[key]===undefined)settings[key]=value;
  const fields = root => [...root.querySelectorAll('input,textarea,select')].filter(e=>e.type!=='file').map(e=>({tag:e.tagName,type:e.type,value:e.value,checked:e.checked}));
  function capture(){return {owner:scope(),mode,category,bankOnly,state,scroll:scrollY,articleIndex,customText,wikiText,wikiTitle,wikiURL,guideFilter,guideSearch,hideDone,includeDLC,bankSearch,values:fields($('study')),lang:settings.lang};}
  function restoreModel(view){mode=view.mode;category=view.category;bankOnly=view.bankOnly;state=view.state;articleIndex=view.articleIndex;customText=view.customText;wikiText=view.wikiText;wikiTitle=view.wikiTitle;wikiURL=view.wikiURL;guideFilter=view.guideFilter;guideSearch=view.guideSearch;hideDone=view.hideDone;includeDLC=view.includeDLC;bankSearch=view.bankSearch;}
  function restoreFields(view){const controls=[...$('study').querySelectorAll('input,textarea,select')].filter(e=>e.type!=='file');view.values.forEach((saved,i)=>{let e=controls[i];if(e&&e.tagName===saved.tag&&e.type===saved.type){e.value=saved.value;if(e.type==='checkbox'||e.type==='radio')e.checked=saved.checked}});}
  function origin(){let gear=$('settings95').getBoundingClientRect(),screen=$('study').getBoundingClientRect();return {x:gear.left+gear.width/2-screen.left,y:gear.top+gear.height/2-screen.top};}
  function animateSettings(open){let screen=$('study'),point=origin();screen.getAnimations().forEach(animation=>animation.cancel());screen.style.transformOrigin=point.x+'px '+point.y+'px';if(document.body.classList.contains('reduce'))return Promise.resolve();let frames=[{opacity:0,transform:'scale(.04)',clipPath:'inset(0 0 80% 80% round 24px)'},{opacity:1,transform:'scale(1)',clipPath:'inset(0 0 0 0 round 16px)'}];if(!open)frames.reverse();return screen.animate(frames,{duration:open?340:250,easing:'cubic-bezier(.2,.8,.2,1)',fill:'none'}).finished.catch(()=>{});}

  /* Settings is portaled to the body so its scroll doesn't inherit the
     page grid's stacking/overflow rules. The rail remains visible in macOS. */
  let settingsScroll152=null;
  function installSettingsScroll152(study){
    if(settingsScroll152)settingsScroll152.dispose();
    const track=document.createElement('div');
    track.className='settings-scroll-track152';
    track.setAttribute('role','scrollbar');
    track.setAttribute('aria-label',tr('Desplazar ajustes','Scroll settings'));
    track.setAttribute('aria-controls','study');
    track.setAttribute('aria-orientation','vertical');
    track.setAttribute('aria-valuemin','0');
    track.setAttribute('aria-valuemax','100');
    track.tabIndex=0;
    const thumb=document.createElement('div');thumb.className='settings-scroll-thumb152';
    track.appendChild(thumb);document.body.appendChild(track);
    let raf=0,dragging=false,resize=null,mutation=null;
    const update=()=>{
      if(!track.isConnected)return;
      const available=Math.max(0,study.scrollHeight-study.clientHeight);
      track.hidden=available<3;
      if(available<3)return;
      const h=track.clientHeight;
      const thumbH=Math.min(h,Math.max(46,h*study.clientHeight/Math.max(1,study.scrollHeight)));
      const travel=Math.max(0,h-thumbH);
      thumb.style.height=thumbH+'px';
      thumb.style.transform='translateY('+(travel*study.scrollTop/available)+'px)';
      track.setAttribute('aria-valuenow',String(Math.round(100*study.scrollTop/available)));
    };
    const schedule=()=>{if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{raf=0;update()})};
    const handleWheel=event=>{
      if(event.ctrlKey||event.metaKey||!event.deltaY||study.scrollHeight<=study.clientHeight+2)return;
      if(event.target.closest('select,textarea,input[type=range]'))return;
      // Let an independently scrollable child consume the gesture first.
      let node=event.target;
      while(node&&node!==study){
        if(node instanceof Element&&node.scrollHeight>node.clientHeight+3){
          const overflow=getComputedStyle(node).overflowY;
          const canScroll=/(auto|scroll)/.test(overflow)&&
           (event.deltaY<0?node.scrollTop>1:node.scrollTop+node.clientHeight<node.scrollHeight-1);
          if(canScroll)return;
        }
        node=node.parentElement;
      }
      const factor=event.deltaMode===1?18:event.deltaMode===2?study.clientHeight:1;
      study.scrollTop+=event.deltaY*factor;
      if(event.cancelable)event.preventDefault();
      schedule();
    };
    const pointerSeek=event=>{
      const rect=track.getBoundingClientRect();
      const travel=Math.max(1,rect.height-thumb.getBoundingClientRect().height);
      const relative=(event.clientY-rect.top-thumb.getBoundingClientRect().height/2)/travel;
      study.scrollTop=Math.max(0,Math.min(1,relative))*Math.max(0,study.scrollHeight-study.clientHeight);
      schedule();
    };
    track.addEventListener('pointerdown',event=>{
      dragging=true;try{track.setPointerCapture(event.pointerId)}catch{}
      pointerSeek(event);event.preventDefault()
    });
    track.addEventListener('pointermove',event=>{if(dragging)pointerSeek(event)});
    track.addEventListener('pointerup',()=>{dragging=false});
    track.addEventListener('pointercancel',()=>{dragging=false});
    track.addEventListener('keydown',event=>{
      const h=study.clientHeight;
      const steps={ArrowDown:65,ArrowUp:-65,PageDown:h*.85,PageUp:-h*.85};
      if(event.key==='Home')study.scrollTop=0;
      else if(event.key==='End')study.scrollTop=study.scrollHeight;
      else if(event.key in steps)study.scrollTop+=steps[event.key];
      else return;
      event.preventDefault();schedule()
    });
    study.addEventListener('wheel',handleWheel,{capture:true,passive:false});
    study.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    if('ResizeObserver' in window){resize=new ResizeObserver(schedule);resize.observe(study)}
    if('MutationObserver' in window){mutation=new MutationObserver(schedule);mutation.observe(study,{childList:true,subtree:true})}
    settingsScroll152={dispose(){
      study.removeEventListener('wheel',handleWheel,true);
      study.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
      resize?.disconnect();mutation?.disconnect();
      if(raf)cancelAnimationFrame(raf);
      track.remove()
    },update:schedule};
    schedule();requestAnimationFrame(schedule);
  }
  function removeSettingsScroll152(){
    settingsScroll152?.dispose();
    settingsScroll152=null;
  }
  function openSettings(){if(layer||closing)return;tickTime();persist();stop();const view=capture(),study=$('study'),rect=study.getBoundingClientRect();layer={view,study:document.createDocumentFragment(),bottom:document.createDocumentFragment(),nav:document.createDocumentFragment(),overflow:document.body.style.overflow};while(study.firstChild)layer.study.append(study.firstChild);while($('bottom').firstChild)layer.bottom.append($('bottom').firstChild);while($('nav').firstChild)layer.nav.append($('nav').firstChild);let placeholder=document.createElement('div');placeholder.id='settings-placeholder105';placeholder.style.height=Math.max(0,rect.height)+'px';study.before(placeholder);let shade=document.createElement('div');shade.id='settings-shade105';shade.onclick=()=>closeSettings();document.querySelector('main').append(shade);document.body.appendChild(study);study.classList.add('settings-screen105');document.body.style.overflow='hidden';mode='settings';state=null;bankOnly=false;baseRender();study.scrollTop=0;installSettingsScroll152(study);study.setAttribute('tabindex','-1');study.setAttribute('role','dialog');study.setAttribute('aria-modal','true');study.setAttribute('aria-label',tr('Ajustes del viajero','Traveler settings'));applyLayout95();$('settings95').setAttribute('aria-expanded','true');animateSettings(true);requestAnimationFrame(()=>{if(layer&&study.classList.contains('settings-screen105'))study.focus({preventScroll:true})});}
  function restoreLayer(){if(!layer)return;removeSettingsScroll152();const saved=layer;layer=null;const placeholder=$('settings-placeholder105');if(placeholder)placeholder.replaceWith($('study'));const sameOwner=!saved.view.owner||saved.view.owner===scope();if(sameOwner)restoreModel(saved.view);else{mode='home';state=null;category='all';bankOnly=false;navStack.length=0;}let study=$('study');study.classList.remove('settings-screen105','settings-page104');study.removeAttribute('tabindex');study.removeAttribute('role');study.removeAttribute('aria-modal');study.removeAttribute('aria-label');study.replaceChildren(...(sameOwner?[saved.study]:[]));$('bottom').replaceChildren(...(sameOwner?[saved.bottom]:[]));$('nav').replaceChildren(...(sameOwner?[saved.nav]:[]));$('settings-placeholder105')?.remove();$('settings-shade105')?.remove();document.body.style.overflow=saved.overflow;const mustRender=!sameOwner||settings.lang!==saved.view.lang||mode==='home'||mode==='route'||mode==='flash'&&state?.answered;if(mustRender){baseRender();if(sameOwner)restoreFields(saved.view)}else applyLayout95();$('bottom').querySelectorAll('[data-auto-clicked]').forEach(e=>delete e.dataset.autoClicked);$('settings95').setAttribute('aria-expanded','false');scrollTo({top:saved.view.scroll,behavior:'instant'});dispatchEvent(new Event('hyrule:settings-closed'));}
  async function closeSettings(immediate=false){if(!layer||closing)return;closing=true;if(!immediate)await animateSettings(false);restoreLayer();closing=false;}
  start=function(m,reset=false,review=null,only=false){if(m==='settings'){if(!layer)openSettings();else baseStart(m,reset,review,only);return}if(layer)restoreLayer();if(!restoring&&(m!==mode||only!==bankOnly)){navStack.push(capture());if(navStack.length>30)navStack.shift()}return baseStart(m,reset,review,only)};
  render=function(){return baseRender()};
  applySettings=function(){settings.roundSize=Math.max(1,Math.min(100,Number(settings.roundSize)||10));store('hyrule96:round-size',settings.roundSize);store('hyrule96:daily-mode',settings.dailyMode||'weighted');store('hyrule10:particle-style',settings.particleStyle||'snow');localStorage.setItem('hyrule96:auto-advance',String(settings.quizAuto!==false));localStorage.setItem('hyrule10:listening-auto-advance',String(settings.listeningAuto!==false));document.body.dataset.particles105=settings.particleStyle||'snow';baseApply();dispatchEvent(new Event('hyrule:preferences'));};
  dailyWord=function(){let policy=settings.dailyMode||'weighted',key=policy==='fixed'?day():String(performance.timeOrigin);if(dailyPick?.policy===policy&&dailyPick.key===key)return dailyPick.word;let word;if(policy==='fixed')word=words[Number(day().replace(/-/g,''))%words.length];else{const fresh=words.filter(w=>!learned(w)),review=words.filter(learned),pool=fresh.length&&review.length?(Math.random()<.2?review:fresh):fresh.length?fresh:review;word=pool[Math.floor(Math.random()*pool.length)]||words[0]}dailyPick={policy,key,word};return word;};
  function back(){if(layer){closeSettings();return}
    if(mode==='code' && window.Academy159.back())return;
    if(mode==='wiki' && document.querySelector('#study .wiki-frame129')?.contentWindow?.backToWikiIndex158?.())return;
    let previous=navStack.pop();while(previous?.owner&&previous.owner!==scope())previous=navStack.pop();if(!previous){if(mode!=='home')baseStart('home');return}restoring=true;stop();restoreModel(previous);baseRender();restoreFields(previous);scrollTo({top:previous.scroll,behavior:'instant'});restoring=false;}
  $('settings95').onclick=()=>{closeDrawer95();if(layer)closeSettings();else openSettings()};
  $('settings95').setAttribute('aria-controls','study');$('settings95').setAttribute('aria-expanded','false');
  $('back10').onclick=back;
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&layer){event.preventDefault();closeSettings();return}if((event.key==='Delete'||event.key==='Backspace')&&!event.altKey&&!event.ctrlKey&&!event.metaKey&&!event.target.closest('input,textarea,select,[contenteditable=true]')&&$('overlay').hidden){event.preventDefault();back()}});
  function renderRoute(root){const size=settings.roundSize,route=load(scope()+':route10',null);el('h2',tr('Ruta de dominio','Mastery route'),root);let panel=el('section','',root,'panel accent quest-board10');el('p',tr('Tu próxima misión: ','Your next mission: ')+size+' '+tr('palabras','words'),panel,'tag');el('p',tr('Aventura → Flashcards → Escritura → Escucha','Adventure → Flashcards → Writing → Listening'),panel);let filter=categorySelect128(el('select','',panel),words,category);filter.setAttribute('aria-label',tr('Categoría de la misión','Mission category'));filter.onchange=()=>{category=filter.value};btn(tr('Comenzar nueva misión','Start new mission')+' · '+size,()=>{category=filter.value;start('quiz',true)},panel,'primary');if(route?.words?.length){let saved=el('section','',root,'panel');el('h3',route.finishedAt?tr('Última misión completada','Last mission completed'):tr('Misión guardada','Saved mission'),saved);meter(saved,Object.values(route.stages||{}).filter(Boolean).length*25);el('p',route.words.length+' '+tr('palabras · tu progreso se conserva','words · your progress is saved'),saved);const stages=['quiz','flash','writing','listening'];const stage=stages.find(s=>!route.stages?.[s])||'listening';if(route.finishedAt)btn(tr('Repetir estas palabras','Repeat these words'),repeatRoute10,saved,'secondary');else btn(tr('Continuar misión guardada','Continue saved mission'),()=>{category=route.category||'all';start(stage)},saved,'secondary');if(route.words.length!==size)el('p',tr('La misión guardada mantiene su cantidad. La nueva misión usará ','The saved mission keeps its length. The new mission will use ')+size+' '+tr('palabras.','words.'),saved,'muted')}}
  window.HYRULE_ROUTE105={render:renderRoute,open:()=>start('route')};
  window.HYRULE_SETTINGS105={open:openSettings,close:closeSettings,isOpen:()=>!!layer,reset:()=>{navStack.length=0;if(layer)restoreLayer();baseStart('home')}};
  applySettings();if(mode==='home')baseRender();
})();
