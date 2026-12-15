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
  this.tracks=[];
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
  this.subheading.textContent=this.busy?'Preparando música…':this.warning|| (this.current?.kind==='local'?'Archivo local':this.current?'Tu biblioteca privada':'Selecciona un disco');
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
    const {data,error}=await client.auth.getUser();
    if(error||!data?.user){
     if(this.user&&this.current?.kind==='remote'){this.pause();this.audio.removeAttribute('src');this.audio.load();this.current=null}
     this.user=null;this.tracks=[];this.updateControls();this.updateSettings();
     return;
    }
    this.user=data.user;
    const result=await client.from('hyrule_personal_media')
     .select('id,kind,title,storage_path,mime,bytes,created_at')
     .eq('user_id',this.user.id).eq('kind','audio').order('created_at',{ascending:true});
    if(result.error)throw result.error;
    this.tracks=result.data||[];
    if(this.current?.kind==='remote'&&!this.tracks.some(t=>t.id===this.current.id)){
     this.pause();this.current=null;this.audio.removeAttribute('src');this.audio.load();
    }
    this.updateControls();this.updateSettings();
   }catch(error){console.warn('Hyrule audio list:',error?.message||error)}
   finally{this.refreshing=null}
  })();
  return this.refreshing;
 }
 async playUploadedTrack(track){
  if(!track)return;
  const serial=++this.serial;
  this.busy=true;this.current={...track,kind:'remote'};this.updateControls();
  try{
   const client=await this.setupClient();
   if(!this.user)await this.refresh();
   if(!this.user||!track.storage_path.startsWith(this.user.id+'/'))throw Error('Debes iniciar sesión para reproducir tu disco privado.');
   const {data,error}=await client.storage.from(BUCKET).createSignedUrl(track.storage_path,3600);
   if(error||!data?.signedUrl)throw error||new Error('URL de audio no disponible.');
   if(serial!==this.serial)return;
   window.HYRULE_DISABLE_AMBIENT138?.();
   this.clearLocalObject();
   this.audio.src=data.signedUrl;this.audio.preload='metadata';
   this.updateMediaSession();
   await this.audio.play();
  }catch(e){if(serial===this.serial){this.warning=e?.name==='NotAllowedError'?'Pulsa ▶ para iniciar audio':String(e?.message||'No se pudo reproducir').slice(0,120);console.warn('Hyrule audio:',e)}}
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
  const title=h('div',slot,'hyrule-music-settings-title138','Mis discos MP3 en Supabase');
  const trackrow=h('div',slot,'hyrule-music-settings-row138');
  const select=h('select',trackrow,'hyrule-music-track-select138');
  select.setAttribute('aria-label','Discos MP3 subidos');
  if(!this.tracks.length)select.add(new Option('No hay MP3 subidos', ''));
  else for(const track of this.tracks)select.add(new Option(trimTitle(track.title),track.id));
  select.value=this.current?.kind==='remote'?this.current.id||'':this.tracks[0]?.id||'';
  const play=button('▶ Reproducir disco',trackrow,()=>{
   const track=this.tracks.find(t=>t.id===select.value);
   if(track)this.playUploadedTrack(track);
  },'hyrule-music-settings-play138');
  play.disabled=!this.tracks.length;
  const manage=button('Subir y gestionar discos',slot,()=>{
   if(typeof this.openLibrary==='function')this.openLibrary();
   else window.dispatchEvent(new Event('hyrule:open-private-library'));
  },'hyrule-music-manage138');
  const hint=h('small',slot,'hyrule-music-settings-hint138',
   'Los archivos subidos se muestran aquí en todos tus dispositivos al iniciar sesión. La reproducción continúa al navegar por la aplicación.');
 }
}
const player=new HyrulePersistentPlayer();
window.HYRULE_MUSIC138=player;
player.refresh().catch(e=>console.warn('Audio init:',e));
const slot=document.querySelector('[data-hyrule-music-settings]');
if(slot)player.mountSettings(slot);
