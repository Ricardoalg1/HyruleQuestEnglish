window.glossaryActions160=(parent,word)=>{
 const actions=el('div','',parent,'glossActions160');
 const k=norm(word.english);
 const read=btn('',()=>toggle('read160'),actions);
 const known=btn('',()=>toggle('learned160'),actions);
 const points=Atlas160.find(word.english);
 if(points.length)btn('⌖ Mapa',()=>Atlas160.open(word.english),actions);
 function sync(){
  const r=stats.words[k],manual=r?.learned160,seen=!!r?.read160;
  const automatic=learned(word)&&!manual;
  known.disabled=automatic;
  known.textContent=(automatic||manual?'✓ ':'')+tr('Aprendida','Learned');
  known.title=automatic?'Aprendida en la práctica':manual?'Quitar marca manual':'Marcar como aprendida';
  known.setAttribute('aria-pressed',String(!!(manual||automatic)));
  read.textContent=(seen?'✓ ':'')+tr('Leída','Read');
  read.title=seen?'Quitar marca de lectura':'Marcar como leída';
  read.setAttribute('aria-pressed',String(seen));
 }
 function toggle(field){
  const r=stats.words[k]||={english:word.english,category:word.category,correct:0,wrong:0,streak:0};
  if(r[field])delete r[field];else r[field]=Date.now();
  if(!r.read160&&!r.learned160&&Object.keys(r).every(x=>['english','category','correct','wrong','streak'].includes(x))&&!r.correct&&!r.wrong&&!r.streak)delete stats.words[k];
  persistStats();sync();
 }
 sync();
};
