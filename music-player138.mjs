/* Hyrule English Quest: persistent player (v10.36.13).
 * The shared #localMusic audio element lives outside the route renderer.
 * A playing track therefore survives internal Hyrule navigation.
 */
const CLIENT_URL='https://esm.sh/@supabase/supabase-js@2.49.4';
const BUCKET='hyrule-private-media';
const KEY='hyrule:music-player138';

function h(tag,parent,cls,text){
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(text!==undefined)n.textContent=String(text);
 parent?.append(n);return n;
}
function button(label,parent,callback,cls=''){
 const n=h('button',parent,cls,label);
 n.type='button';n.addEventListener('click',callback);return n;
}
const trimTitle=s=>String(s||'Sin título').replace(/\.[^.]+$/,'').slice(0,120);
const initials=s=>trimTitle(s).slice(0,44);
const fmtTime=n=>{
 if(!Number.isFinite(n)||n<0)return '0:00';
 return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
};
class HyrulePersistentPlayer{
 constructor(){
  this.audio=document.getElementById('localMusic');
  this.audio.loop=false;
  this.audio.preload='metadata';
  let startingVolume=.3;
  try{startingVolume=Number(JSON.parse(localStorage.getItem('hyrule8:settings')||'{}')?.volume??.3)}catch{}
  this.audio.volume=Math.min(1,Math.max(0,Number.isFinite(startingVolume)?startingVolume:.3));
  this.tracks=[];this.globalTracks=[];this.privateTracks=[];this.didAutoplay140=false;this.autoplayBlocked140=false;
  this.current=null;this.user=null;this.client=null;this.objectUrl=null;
  this.busy=false;this.serial=0;this.refreshPending=null;this.settingsSlot=null;this.warning='';
  this.minimized=false;
  try{this.minimized=!!JSON.parse(localStorage.getItem(KEY)||'{}').minimized}catch{}
  this.createDock();
  this.bindAudioEvents();
  window.addEventListener('hyrule:personal-media-updated',()=>{this.refresh().catch(()=>{})});
  window.addEventListener('hyrule:sync',()=>{
   clearTimeout(this.refreshPending);
   this.refreshPending=setTimeout(()=>this.refresh().catch(()=>{}),500);
  });
  window.addEventListener('storage',e=>{if(e.key?.includes('auth-token'))this.refresh().catch(()=>{})});
  document.addEventListener('keydown',e=>{
   if(e.altKey&&e.code==='Space'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)){
    e.preventDefault();this.toggle();
   }
  });
  this.showStatus();
 }
 createDock(){
  const dock=h('aside',document.body,'hyrule-music-dock138');
  dock.id='hyrule-music-dock138';
  dock.setAttribute('aria-label','Reproductor musical de Hyrule');
  const top=h('div',dock,'hyrule-music-head138');
  h('span',top,'hyrule-music-symbol138','♫');
  const names=h('div',top,'hyrule-music-names138');
  this.heading=h('strong',names,null,'Hyrule Music');
  this.subheading=h('small',names,null,'Selecciona un disco');
  this.equalizer=h('div',top,'hyrule-music-eq138');
  this.equalizer.setAttribute('aria-label','Indicador de reproducción');
  for(let i=0;i<5;i++)h('span',this.equalizer,'hyrule-music-eq-bar138');
  this.expand=button('⌃',top,()=>this.toggleMinimize(),'hyrule-music-collapse138');
  this.expand.title='Contraer o expandir reproductor';
  this.expand.setAttribute('aria-label','Contraer o expandir reproductor');
  const controls=h('div',dock,'hyrule-music-controls138');
  this.prev=button('⏮',controls,()=>this.previous(),'hyrule-music-skip138');
  this.prev.setAttribute('aria-label','Disco anterior');this.prev.title='Anterior';
  this.play=button('▶',controls,()=>this.toggle(),'hyrule-music-play138');
  this.play.setAttribute('aria-label','Reproducir');this.play.title='Reproducir o pausar';
  this.nextButton=button('⏭',controls,()=>this.next(),'hyrule-music-skip138');
  this.nextButton.setAttribute('aria-label','Disco siguiente');this.nextButton.title='Siguiente';
  const times=h('div',dock,'hyrule-music-timeline138');
  this.clock=h('span',times,null,'0:00');
  this.seek=h('input',times,'hyrule-music-seek138');
  this.seek.type='range';this.seek.min='0';this.seek.max='1000';this.seek.value='0';this.seek.step='1';
  this.seek.setAttribute('aria-label','Posición de reproducción');
  this.seek.addEventListener('change',()=>{
   if(Number.isFinite(this.audio.duration)&&this.audio.duration>0)this.audio.currentTime=Number(this.seek.value)*this.audio.duration/1000;
  });
  this.duration=h('span',times,null,'0:00');
  this.dock=dock;this.updateMinimize();this.updateControls();
 }
 toggleMinimize(){
  this.minimized=!this.minimized;
  try{localStorage.setItem(KEY,JSON.stringify({minimized:this.minimized}))}catch{}
  this.updateMinimize();
 }
 updateMinimize(){
  this.dock.classList.toggle('is-minimized138',this.minimized);
  this.expand.textContent=this.minimized?'⌄':'⌃';
  this.expand.setAttribute('aria-expanded',String(!this.minimized));
 }
 bindAudioEvents(){
  for(const e of ['play','pause','waiting','playing','loadedmetadata','durationchange','timeupdate','error','ended']){
   this.audio.addEventListener(e,()=>{if(e==='ended'){this.next(true);return}if(e==='play')this.warning='';this.updateControls()});
  }
  if('mediaSession' in navigator){
   try{
    for(const [name,fn] of [['play',()=>this.resume()],['pause',()=>this.pause()],
     ['previoustrack',()=>this.previous()],['nexttrack',()=>this.next()],
     ['stop',()=>this.pause()],
     ['seekto',d=>{if(Number.isFinite(d.seekTime))this.audio.currentTime=d.seekTime}]]){
      navigator.mediaSession.setActionHandler(name,fn);
    }
   }catch{}
  }
 }
 updateControls(){
  const playing=!this.audio.paused&&!this.audio.ended;
  this.dock.classList.toggle('is-playing138',playing);
  this.dock.classList.toggle('is-buffering138',this.busy||(playing&&this.audio.readyState<3));
  this.play.textContent=playing?'❚❚':'▶';
  this.play.title=playing?'Pausar':'Reproducir';
  this.play.setAttribute('aria-label',playing?'Pausar':'Reproducir');
  this.clock.textContent=fmtTime(this.audio.currentTime);
  this.duration.textContent=fmtTime(this.audio.duration);
  this.seek.value=String(Number.isFinite(this.audio.duration)&&this.audio.duration>0?Math.floor((this.audio.currentTime/this.audio.duration)*1000):0);
  this.heading.textContent=initials(this.current?.title||'Hyrule Music');
  this.subheading.textContent=this.busy?'Preparando música…':this.warning|| (this.current?.kind==='local'?'Archivo local':this.current?.kind==='global'?'Lista de Hyrule · para todos':this.current?'Tu biblioteca privada':'Selecciona un disco');
  const canStep=!!this.tracks.length;
  this.prev.disabled=!canStep;this.nextButton.disabled=!canStep;
  if('mediaSession' in navigator){
   try{navigator.mediaSession.playbackState=playing?'playing':'paused'}catch{}
  }
 }
 updateMediaSession(){
  if(!('mediaSession' in navigator)||!('MediaMetadata' in window))return;
  try{
   navigator.mediaSession.metadata=new MediaMetadata({
    title:this.current?.title||'Hyrule Music',artist:'Mi biblioteca Hyrule',
    album:'Hyrule English Quest',
    artwork:[{src:location.origin+'/icon192.png',sizes:'192x192',type:'image/png'}]
   });
  }catch{}
 }
 async setupClient(){
  if(this.client)return this.client;
  const {createClient}=await import(CLIENT_URL);
  const D=window.HYRULE;
  if(!D?.url||!D?.key)throw Error('Supabase aún no está configurado.');
  this.client=createClient(D.url,D.key);
  this.client.auth.onAuthStateChange((event)=>{
   if(event==='SIGNED_IN'||event==='SIGNED_OUT'||event==='TOKEN_REFRESHED'){
    setTimeout(()=>this.refresh().catch(()=>{}),100);
   }
  });
  return this.client;
 }
 async refresh(){
  if(this.refreshing)return this.refreshing;
  this.refreshing=(async()=>{
   try{
    const client=await this.setupClient();
    // Curated global playlist is readable by anonymous visitors without a login.
    const globalResult=await client.from('hyrule_global_music')
     .select('id,title,storage_path,sort_order').eq('enabled',true)
     .order('sort_order',{ascending:true});
    if(globalResult.error)console.warn('Hyrule global playlist:',globalResult.error.message);
    this.globalTracks=(globalResult.data||[]).map(t=>({...t,kind:'global'}));
    let user=null;
    try{
     const result=await client.auth.getUser();
     user=result.data?.user||null;
    }catch{}
    this.user=user;
    this.privateTracks=[];
    if(user){
     const result=await client.from('hyrule_personal_media')
      .select('id,kind,title,storage_path,mime,bytes,created_at')
      .eq('user_id',user.id).eq('kind','audio')
      .order('created_at',{ascending:true});
     if(result.error)console.warn('Hyrule private music:',result.error.message);
     else this.privateTracks=(result.data||[]).map(t=>({...t,kind:'remote'}));
    }
    this.tracks=this.globalTracks.length?this.globalTracks:this.privateTracks;
    if(this.current?.kind==='remote'&&!this.privateTracks.some(t=>t.id===this.current.id)){
     this.pause();this.audio.removeAttribute('src');this.audio.load();this.current=null;
    }
    if(this.current?.kind==='global'&&!this.globalTracks.some(t=>t.id===this.current.id)){
     this.pause();this.audio.removeAttribute('src');this.audio.load();this.current=null;
    }
    this.updateControls();this.updateSettings();
    if(this.globalTracks.length&&!this.current&&!this.didAutoplay140){
     this.didAutoplay140=true;
     // Browsers may reject unmuted autoplay; allow activation at first user gesture.
     setTimeout(()=>this.playUploadedTrack(this.globalTracks[0]),0);
    }
   }catch(error){console.warn('Hyrule music playlist:',error?.message||error)}
   finally{this.refreshing=null}
  })();
  return this.refreshing;
 }
 async playUploadedTrack(track){
  if(!track)return;
  const serial=++this.serial;
  const global=track.kind==='global'||this.globalTracks.some(t=>t.id===track.id);
  this.busy=true;this.current={...track,kind:global?'global':'remote'};this.updateControls();
  try{
   const client=await this.setupClient();
   if(!global){
    if(!this.user)await this.refresh();
    if(!this.user||!track.storage_path.startsWith(this.user.id+'/'))throw Error('Inicia sesión para reproducir tu disco privado.');
   }
   const {data,error}=await client.storage.from(BUCKET).createSignedUrl(track.storage_path,global?7200:3600);
   if(error||!data?.signedUrl)throw error||new Error('URL de audio no disponible.');
   if(serial!==this.serial)return;
   window.HYRULE_DISABLE_AMBIENT138?.();
   this.clearLocalObject();
   this.audio.src=data.signedUrl;this.audio.preload='metadata';
   this.updateMediaSession();
   await this.audio.play();
  }catch(e){if(serial===this.serial){this.autoplayBlocked140=e?.name==='NotAllowedError';this.warning=e?.name==='NotAllowedError'?'Pulsa ▶ para activar la música':String(e?.message||'No se pudo reproducir').slice(0,120);console.warn('Hyrule audio:',e)}}
  finally{if(serial===this.serial){this.busy=false;this.updateControls()}}
 }
 clearLocalObject(){
  if(this.objectUrl){URL.revokeObjectURL(this.objectUrl);this.objectUrl=null}
 }
 playLocalFile(file){
  if(!file||(!file.type.startsWith('audio/')&&!/\.mp3$/i.test(file.name)))return;
  this.serial++;this.busy=false;
  window.HYRULE_DISABLE_AMBIENT138?.();
  this.pause();
  this.clearLocalObject();
  this.objectUrl=URL.createObjectURL(file);
  this.current={id:null,title:trimTitle(file.name),kind:'local'};
  this.audio.src=this.objectUrl;this.updateMediaSession();this.updateControls();
  this.audio.play().catch(error=>{console.warn('Local audio:',error);this.updateControls()});
 }
 async resume(){
  if(this.busy)return;
  if(!this.audio.src&&this.tracks.length){await this.playUploadedTrack(this.tracks[0]);return}
  if(!this.audio.src)return;
  window.HYRULE_DISABLE_AMBIENT138?.();
  try{await this.audio.play()}catch(e){console.warn('Audio playback requires tap:',e)}
  this.updateControls();
 }
 pause(){this.audio.pause();this.updateControls()}
 toggle(){if(this.audio.paused)this.resume();else this.pause()}
 async next(auto=false){
  if(!this.tracks.length){this.pause();return}
  const i=this.tracks.findIndex(t=>t.id===this.current?.id);
  await this.playUploadedTrack(this.tracks[i<0?0:(i+1)%this.tracks.length]);
 }
 async previous(){
  if(Number.isFinite(this.audio.currentTime)&&this.audio.currentTime>4){this.audio.currentTime=0;return}
  if(!this.tracks.length)return;
  const i=this.tracks.findIndex(t=>t.id===this.current?.id);
  await this.playUploadedTrack(this.tracks[i<0?this.tracks.length-1:(i-1+this.tracks.length)%this.tracks.length]);
 }
 setVolume(v){this.audio.volume=Math.min(1,Math.max(0,Number(v)||0))}
 showStatus(){this.updateControls()}
 mountSettings(slot,openLibrary){
  if(!slot)return;
  this.settingsSlot=slot;this.openLibrary=openLibrary||this.openLibrary;
  this.updateSettings();
  this.refresh().catch(()=>{});
 }
 updateSettings(){
  const slot=this.settingsSlot;
  if(!slot?.isConnected)return;
  slot.replaceChildren();
  const title=h('div',slot,'hyrule-music-settings-title138','Música de Hyrule · lista para todos');
  const trackrow=h('div',slot,'hyrule-music-settings-row138');
  const select=h('select',trackrow,'hyrule-music-track-select138');
  select.setAttribute('aria-label','Discos MP3 subidos');
  const available=[...this.globalTracks,...this.privateTracks.filter(p=>!this.globalTracks.some(g=>g.id===p.id))];
  if(!available.length)select.add(new Option('No hay MP3 disponibles', ''));
  else{
   for(const track of available)select.add(new Option((track.kind==='global'?'♫ ':'Privado · ')+trimTitle(track.title),track.id));
  }
  select.value=this.current?.id||available[0]?.id||'';
  const play=button('▶ Reproducir disco',trackrow,()=>{
   const track=available.find(t=>t.id===select.value);
   if(track)this.playUploadedTrack(track);
  },'hyrule-music-settings-play138');
  play.disabled=!available.length;
  const hint=h('small',slot,'hyrule-music-settings-hint138',
   'Las tres pistas de Hyrule se reproducen en secuencia y vuelven a comenzar al terminar. Los MP3 personales siguen en Mi biblioteca. El navegador puede pedir una interacción para activar el sonido.');
 }
}
const player=new HyrulePersistentPlayer();
window.HYRULE_MUSIC138=player;

/* v10.36.14: floating, movable and hideable player + continuous shuffle. */
{
 const prefs=(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{return {}}})();
 player.visible=prefs.visible!==false;
 player.shuffle=false;
 player.position=prefs.position||null;
 player.shuffleBag=[];
 player.playHistory=[];
 player.suppressHistory=false;
 const save=()=>{
  try{localStorage.setItem(KEY,JSON.stringify({
   visible:player.visible,shuffle:player.shuffle,minimized:player.minimized,position:player.position
  }))}catch{}
 };
 player.setVisible=value=>{
  player.visible=!!value;
  player.dock.hidden=!player.visible;
  const checkbox=document.querySelector('.hyrule-music-visible139');
  if(checkbox)checkbox.checked=player.visible;
  save();
 };
 player.setShuffle=value=>{
  player.shuffle=!!value;
  player.shuffleBag=[];save();updateShuffle();
 };
 const shuffle=button('⇄',player.dock.querySelector('.hyrule-music-controls138'),
  ()=>player.setShuffle(!player.shuffle),'hyrule-music-shuffle139');
 shuffle.title='Reproducción aleatoria';
 shuffle.setAttribute('aria-label','Alternar reproducción aleatoria');
 function updateShuffle(){
  shuffle.classList.toggle('is-active139',player.shuffle);
  shuffle.setAttribute('aria-pressed',String(player.shuffle));
 }
 updateShuffle();
 // Ensure the three shared tracks start in their curated order by default.
 player.setShuffle(false);
 const oldPause=player.pause.bind(player);
 player.userPaused140=false;
 player.pause=()=>{player.userPaused140=true;oldPause()};
 const oldResume=player.resume.bind(player);
 player.resume=async()=>{player.userPaused140=false;await oldResume()};
 const startOnGesture=event=>{
  // An explicit play button has its own handler; don't resume in the capture
  // phase and accidentally toggle it back to paused in the bubble phase.
  if(event?.target?.closest?.('#ambient,.hyrule-music-play138,.hyrule-music-settings-play138'))return;
  if(player.autoplayBlocked140&&!player.userPaused140){
   player.autoplayBlocked140=false;
   player.resume().catch(()=>{});
  }
 };
 document.addEventListener('pointerdown',startOnGesture,{capture:true});
 document.addEventListener('keydown',startOnGesture,{capture:true});
 const originalTrack=player.playUploadedTrack.bind(player);
 player.playUploadedTrack=async track=>{
  if(!track)return;
  if(!player.suppressHistory&&player.current?.id&&track.id!==player.current.id)
   player.playHistory.push(player.current.id);
  player.suppressHistory=false;
  player.shuffleBag=player.shuffleBag.filter(id=>id!==track.id);
  await originalTrack(track);
 };
 function nextTrack(){
  const tracks=player.tracks;
  if(!tracks.length)return null;
  if(!player.shuffle){
   let i=tracks.findIndex(t=>t.id===player.current?.id);
   return tracks[(i+1)%tracks.length];
  }
  const ids=new Set(tracks.map(t=>t.id));
  player.shuffleBag=player.shuffleBag.filter(id=>ids.has(id)&&id!==player.current?.id);
  if(!player.shuffleBag.length){
   player.shuffleBag=tracks.map(t=>t.id).filter(id=>id!==player.current?.id);
   for(let i=player.shuffleBag.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [player.shuffleBag[i],player.shuffleBag[j]]=[player.shuffleBag[j],player.shuffleBag[i]];
   }
   if(!player.shuffleBag.length)player.shuffleBag=[tracks[0].id];
  }
  const id=player.shuffleBag.shift();
  return tracks.find(t=>t.id===id)||tracks[0];
 }
 player.next=async()=>{
  const track=nextTrack();if(!track){player.pause();return}
  await player.playUploadedTrack(track);
 };
 player.previous=async()=>{
  if(player.audio.currentTime>4){player.audio.currentTime=0;return}
  let track=null;
  while(player.playHistory.length&&!track){
   const id=player.playHistory.pop();
   track=player.tracks.find(t=>t.id===id);
  }
  if(!track){
   const i=player.tracks.findIndex(t=>t.id===player.current?.id);
   track=player.tracks[(i<=0?player.tracks.length:i)-1];
  }
  if(track){player.suppressHistory=true;await player.playUploadedTrack(track)}
 };
 // Restoring a visible window should not reset the currently playing track.
 const oldMinimize=player.toggleMinimize.bind(player);
 player.toggleMinimize=()=>{oldMinimize();save()};
 const head=player.dock.querySelector('.hyrule-music-head138');
 head.classList.add('hyrule-music-drag-handle139');
 const hide=button('×',head,()=>player.setVisible(false),'hyrule-music-hide139');
 hide.title='Ocultar reproductor (mostrar desde Ajustes)';
 hide.setAttribute('aria-label','Ocultar reproductor');
 let drag=null;
 const move=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const x=Math.min(Math.max(6,drag.x+e.clientX-drag.sx),Math.max(6,innerWidth-player.dock.offsetWidth-6));
  const y=Math.min(Math.max(6,drag.y+e.clientY-drag.sy),Math.max(6,innerHeight-player.dock.offsetHeight-6));
  player.dock.style.right='auto';player.dock.style.left=x+'px';player.dock.style.top=y+'px';
  player.position={x,y};
  player.dock.classList.add('is-dragging139');
 };
 const end=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  try{head.releasePointerCapture(e.pointerId)}catch{}
  drag=null;player.dock.classList.remove('is-dragging139');save();
 };
 head.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button,input,a'))return;
  const r=player.dock.getBoundingClientRect();
  drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:r.left,y:r.top};
  try{head.setPointerCapture(e.pointerId)}catch{}
  e.preventDefault();
 });
 head.addEventListener('pointermove',move);
 head.addEventListener('pointerup',end);
 head.addEventListener('pointercancel',end);
 function restore(){
  if(!player.position)return;
  let x=Math.min(Math.max(6,Number(player.position.x)||6),Math.max(6,innerWidth-player.dock.offsetWidth-6));
  let y=Math.min(Math.max(6,Number(player.position.y)||6),Math.max(6,innerHeight-player.dock.offsetHeight-6));
  player.dock.style.right='auto';player.dock.style.left=x+'px';player.dock.style.top=y+'px';
  player.position={x,y};save();
 }
 addEventListener('resize',restore);
 player.setVisible(player.visible);restore();
 const row=h('div',player.dock,'hyrule-music-volume139');
 row.id='hyrule-volume-popover141';
 const volumeCaption=h('span',row,null,'Volumen');
 const volume=h('input',row,'hyrule-music-volume-slider139');
 volume.type='range';volume.min='0';volume.max='100';volume.step='1';
 volume.value=String(Math.round(player.audio.volume*100));
 volume.setAttribute('aria-label','Volumen de música');
 const speaker=button('',head,()=>toggleSpeaker141(),'hyrule-music-volume-toggle141');
 speaker.type='button';speaker.title='Silenciar o activar música';
 speaker.setAttribute('aria-controls',row.id);
 speaker.setAttribute('aria-expanded','false');
 speaker.setAttribute('aria-haspopup','true');
 head.insertBefore(speaker,player.expand);
 let volumeOpen141=false;
 function speakerGlyph141(mute){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24','aria-hidden':'true'}))svg.setAttribute(k,v);
  const path=document.createElementNS(ns,'path');
  path.setAttribute('d',mute?
   'M11 5 6 9H3v6h3l5 4V5Zm5 4 6 6m0-6-6 6':
   'M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m3-9a9 9 0 0 1 0 12');
  svg.append(path);return svg;
 }
 function updateSpeaker141(){
  const muted=player.audio.muted||player.audio.volume===0;
  speaker.replaceChildren(speakerGlyph141(muted));
  speaker.title=muted?'Activar sonido':'Silenciar música';
  speaker.setAttribute('aria-label',speaker.title);
  speaker.setAttribute('aria-pressed',String(muted));
  speaker.setAttribute('aria-expanded',String(volumeOpen141));
  row.classList.toggle('volume-open141',volumeOpen141);
  volume.value=String(Math.round(player.audio.volume*100));
 }
 function toggleSpeaker141(){
  // Opening the slider also toggles mute, making the crossed-out icon explicit.
  player.audio.muted=!player.audio.muted;
  volumeOpen141=true;
  updateSpeaker141();
 }
 volume.addEventListener('input',()=>{
  const v=Number(volume.value)/100;
  player.audio.muted=false;
  player.setVolume(v);
  try{
   const key='hyrule8:settings',prefs=JSON.parse(localStorage.getItem(key)||'{}');
   prefs.volume=v;localStorage.setItem(key,JSON.stringify(prefs));
  }catch{}
  updateSpeaker141();
 });
 const oldVolume=player.setVolume.bind(player);
 player.setVolume=value=>{oldVolume(value);updateSpeaker141()};
 player.audio.addEventListener('volumechange',updateSpeaker141);
 document.addEventListener('pointerdown',event=>{
  if(volumeOpen141&&!row.contains(event.target)&&!speaker.contains(event.target)){
   volumeOpen141=false;updateSpeaker141();
  }
 },{capture:true});
 player.audio.addEventListener('play',()=>{if(!player.audio.muted)updateSpeaker141()});
 updateSpeaker141();
 window.HYRULE_TOGGLE_PLAYER139=()=>player.setVisible(!player.visible);
}

player.refresh().catch(e=>console.warn('Audio init:',e));
const slot=document.querySelector('[data-hyrule-music-settings]');
if(slot)player.mountSettings(slot);
