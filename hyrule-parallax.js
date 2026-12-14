(() => {
  'use strict';
  if (document.getElementById('hyrule-parallax')) return;
  const layer = document.createElement('div');
  layer.id = 'hyrule-parallax';
  layer.setAttribute('aria-hidden','true');
  layer.innerHTML = '<div class="hyrule-art"></div><div class="hyrule-veil"></div>';
  document.body.prepend(layer);
  document.body.classList.add('hyrule-parallax-on');
  const art = layer.firstElementChild;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');
  let px=0,py=0,scroll=0,x=0,y=0,frame=0;
  const cap=(n,min,max)=>Math.max(min,Math.min(max,n));
  function request(){if(!frame&&!reduce.matches)frame=requestAnimationFrame(render);}
  function render(){
    frame=0;
    const tx=px,ty=cap(py-scroll*.14,-Math.min(45,innerHeight*.035),Math.min(45,innerHeight*.035));
    x+=(tx-x)*.12;y+=(ty-y)*.12;
    art.style.setProperty('--hq-x',`${x.toFixed(2)}px`);
    art.style.setProperty('--hq-y',`${y.toFixed(2)}px`);
    if(Math.abs(tx-x)+Math.abs(ty-y)>.12)request();
  }
  function onScroll(e){const target=e?.target;scroll=target&&target!==document&&target!==window&&typeof target.scrollTop==='number'?target.scrollTop:window.scrollY;request();}
  function onPointer(e){if(!fine.matches)return;px=(e.clientX/Math.max(1,innerWidth)-.5)*Math.min(32,innerWidth*.045);py=(e.clientY/Math.max(1,innerHeight)-.5)*Math.min(24,innerHeight*.035);request();}
  function reset(){px=py=0;request();}
  function motionChange(){if(reduce.matches){if(frame)cancelAnimationFrame(frame);frame=0;x=y=0;art.style.setProperty('--hq-x','0px');art.style.setProperty('--hq-y','0px');}else onScroll();}
  window.addEventListener('scroll',onScroll,{passive:true,capture:true});
  window.addEventListener('pointermove',onPointer,{passive:true});
  document.documentElement.addEventListener('pointerleave',reset,{passive:true});
  window.addEventListener('resize',reset,{passive:true});
  if(reduce.addEventListener)reduce.addEventListener('change',motionChange);
  motionChange();
})();
