/* Hyrule animated fairy and optional ambient particle layers. */
const root=document.body, styleKey='hyrule:particle-style139',fairyKey='hyrule:fairies139';
const allowed=['forest','stardust','fireflies','petals','classic'];
const loadPref=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
let style=loadPref(styleKey,'forest'),fairies=loadPref(fairyKey,true)!==false,visible=true,activeFairy=null,timer=null;
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const layer=document.createElement('div');layer.id='hyrule-ambient139';layer.setAttribute('aria-hidden','true');root.append(layer);
const motes=document.createElement('div');motes.className='hyrule-ambient-motes139';layer.append(motes);
for(let i=0;i<28;i++){
 const dot=document.createElement('i');dot.className='hyrule-ambient-mote139';
 dot.style.cssText='--x:'+(Math.random()*100).toFixed(2)+'%;--y:'+(Math.random()*100).toFixed(2)+'%;--size:'+(2+Math.random()*6).toFixed(1)+'px;--speed:'+(7+Math.random()*13).toFixed(1)+'s;--delay:-'+(Math.random()*18).toFixed(2)+'s;--shift:'+(Math.random()*100-50).toFixed(0)+'px';
 motes.append(dot);
}
const fairySVG=[
'<svg viewBox="0 0 240 214" xmlns="http://www.w3.org/2000/svg" role="presentation">',
'<defs><radialGradient id="hcore139"><stop offset="0%" stop-color="#fffef1"/><stop offset="28%" stop-color="#fff8c9"/><stop offset="60%" stop-color="#ffda91" stop-opacity=".95"/><stop offset="100%" stop-color="#ffad65" stop-opacity="0"/></radialGradient>',
'<linearGradient id="hwing139" x1="0" y1="1" x2=".6" y2="0"><stop offset="0%" stop-color="#f9fff9" stop-opacity=".8"/><stop offset="48%" stop-color="#f9ffff" stop-opacity=".88"/><stop offset="100%" stop-color="#3ed19a" stop-opacity=".78"/></linearGradient>',
'<radialGradient id="hhalo139"><stop stop-color="#fff6aa" stop-opacity=".64"/><stop offset="100%" stop-color="#ffdaaa" stop-opacity="0"/></radialGradient>',
'<filter id="hblur139"><feGaussianBlur stdDeviation="12"/></filter><filter id="hglow139"><feGaussianBlur stdDeviation="4"/></filter></defs>',
'<ellipse cx="106" cy="119" rx="87" ry="73" fill="url(#hhalo139)" filter="url(#hblur139)"/>',
'<g class="hyrule-fairy-wings139">',
'<path d="M111 121 Q92 65 135 25 Q157 7 159 18 Q160 53 138 99Z" fill="url(#hwing139)" stroke="#cfffe3" stroke-width="1.5"/>',
'<path d="M121 120 Q149 51 182 34 Q197 26 191 49 Q181 99 140 126Z" fill="url(#hwing139)" stroke="#d9fff0" stroke-width="1.2"/>',
'<path d="M110 128 Q137 116 184 136 Q207 148 190 165 Q163 183 120 147Z" fill="url(#hwing139)" stroke="#afffdb" stroke-width="1.3"/>',
'<path d="M104 131 Q91 148 112 180 Q132 197 148 174 Q149 158 119 136Z" fill="url(#hwing139)" stroke="#a7f6d7" stroke-width="1.3"/>',
'<path d="M120 116 L148 36 M122 128 L186 147" stroke="#fefffb" stroke-width="3" opacity=".72" fill="none"/>',
'</g><circle cx="105" cy="127" r="42" fill="#ffe5b5" opacity=".42" filter="url(#hblur139)"/>',
'<circle cx="103" cy="125" r="34" fill="url(#hcore139)"/>',
'<circle cx="102" cy="122" r="15" fill="#fffce6" filter="url(#hglow139)"/>',
'<circle cx="102" cy="122" r="12" fill="#fffff0"/>',
'<g fill="#fff7c8"><circle cx="34" cy="79" r="3"/><circle cx="66" cy="55" r="4"/><circle cx="201" cy="119" r="2"/><circle cx="47" cy="161" r="4"/><circle cx="178" cy="191" r="2"/><circle cx="164" cy="10" r="3"/></g></svg>'
].join('');
function setStyle(value){
 style=allowed.includes(value)?value:'forest';layer.dataset.style=style;
 root.dataset.particles105=({forest:'aura',fireflies:'aura',stardust:'sparkle',petals:'snow',classic:'snow'})[style];
}
function settingsParticles(){try{return JSON.parse(localStorage.getItem('hyrule8:settings')||'{}').particles!==false}catch{return true}}
function applyVisibility(v){
 visible=v!==false;
 layer.hidden=!visible||reduce.matches||root.classList.contains('reduce');
 if(!visible){activeFairy?._hyruleFlight140?.cancel();activeFairy?._hyruleFlight140?.cancel();activeFairy?.remove();activeFairy=null}
}
function spawnFairy(){
 if(activeFairy||!fairies||!visible||document.hidden||reduce.matches||root.classList.contains('reduce'))return;
 const node=document.createElement('div');node.className='hyrule-fairy139';node.innerHTML=fairySVG;
 node.style.left='0px';node.style.top='0px';
 layer.append(node);activeFairy=node;
 const width=innerWidth,height=innerHeight;
 const size=Math.min(218,Math.max(140,width*.18));
 const cx=width*(.29+Math.random()*.42);
 const cy=height*(.29+Math.random()*.37);
 const rx=Math.min(95,Math.max(28,width*(.08+Math.random()*.065)));
 const ry=Math.min(80,Math.max(24,height*(.045+Math.random()*.055)));
 const angle=Math.random()*Math.PI*2;
 const direction=Math.random()>.5?1:-1;
 const turns=1.5+Math.floor(Math.random()*3)*.5; // 1.5, 2, or 2.5 turns.
 const drift=(Math.random()-.5)*90;
 const sides=['left','right','top','bottom'];
 const entrance=sides[Math.floor(Math.random()*4)];
 const exits=sides.filter(x=>x!==entrance);
 const exit=exits[Math.floor(Math.random()*exits.length)];
 const boundary=side=>({
  left:{x:-size*1.25,y:height*(.1+Math.random()*.8)},
  right:{x:width+size*.25,y:height*(.1+Math.random()*.8)},
  top:{x:width*(.1+Math.random()*.8),y:-size*1.25},
  bottom:{x:width*(.1+Math.random()*.8),y:height+size*.25}
 })[side];
 const start=boundary(entrance),out=boundary(exit);
 const lerp=(a,b,t)=>a+(b-a)*t;
 const ease=t=>t*t*(3-2*t);
 const orbit=u=>{
  const theta=angle+direction*u*turns*Math.PI*2;
  return {
   x:cx+rx*Math.cos(theta)+drift*u,
   y:cy+ry*Math.sin(theta)-35*u+Math.sin(u*Math.PI*4)*7
  };
 };
 const first=orbit(0),last=orbit(1);
 const frames=[];
 const count=160;
 for(let i=0;i<count;i++){
  const t=i/(count-1);
  let point;
  if(t<.18){
   const u=ease(t/.18);
   point={x:lerp(start.x,first.x,u),y:lerp(start.y,first.y,u)};
  }else if(t<.81){
   point=orbit((t-.18)/.63);
  }else{
   const u=ease((t-.81)/.19);
   point={x:lerp(last.x,out.x,u),y:lerp(last.y,out.y,u)};
  }
  // Scale and turn gently while circling Hyrule; no fixed or repeated path.
  const rotation=direction*(Math.sin(t*turns*Math.PI*2)*7)+(Math.sin(t*Math.PI*5)*4);
  const scale=.78+.16*Math.sin(Math.PI*Math.min(1,t/.18))+.08*Math.sin(t*Math.PI*4);
  const opacity=Math.min(1,t/.15,(1-t)/.12)*.95;
  frames.push({
   offset:t,
   transform:'translate3d('+(point.x-size*.5).toFixed(1)+'px,'+(point.y-size*.5).toFixed(1)+'px,0) rotate('+rotation.toFixed(1)+'deg) scale('+scale.toFixed(2)+')',
   opacity:Math.max(0,opacity).toFixed(3)
  });
 }
 const duration=10500+Math.floor(Math.random()*6500);
 const flight=node.animate(frames,{duration,easing:'linear',fill:'forwards'});
 flight.finished.catch(()=>{}).finally(()=>{node.remove();if(activeFairy===node)activeFairy=null});
 node._hyruleFlight140=flight;
}
function scheduleFairy(delay=15000){
 clearTimeout(timer);
 timer=setTimeout(()=>{spawnFairy();scheduleFairy(42000+Math.random()*54000)},delay);
}
addEventListener('hyrule:particle-style139',e=>setStyle(e.detail));
addEventListener('hyrule:fairies139',e=>{fairies=e.detail!==false;if(!fairies){activeFairy?.remove();activeFairy=null}});
addEventListener('hyrule:particle-visibility139',e=>applyVisibility(e.detail));
addEventListener('visibilitychange',()=>{if(document.hidden){activeFairy?.remove();activeFairy=null}});
reduce.addEventListener?.('change',()=>applyVisibility(visible));
setStyle(style);applyVisibility(settingsParticles());
new MutationObserver(()=>applyVisibility(settingsParticles())).observe(root,{attributes:true,attributeFilter:['class']});
scheduleFairy(8000+Math.random()*13000);
window.HYRULE_FAIRIES139={spawn:spawnFairy,setStyle,hide:()=>applyVisibility(false)};
