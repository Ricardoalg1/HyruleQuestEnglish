// Programming progress uses the existing authenticated, durable cloud queue.
window.AcademySync165=(()=>{
  const slot='academy165|', lab='market165|';
  const read=(suffix)=>{const v=load(scope()+':'+suffix,[]);return Array.isArray(v)?v:[]};
  const save=(suffix,v)=>store(scope()+':'+suffix,v);
  const valid=(v)=>typeof v==='string'&&/^\d{1,2}-\d{1,2}$/.test(v)&&validPosition(v);
  function validPosition(id){
    const [route,index]=id.split('-').map(Number);
    const size=route<17?6:window.Expansion166?.[route-17]?.lessons.length;
    return index<size||Array.from(window.Aula49?.byId.values()||[]).some(m=>m.route===route&&m.index===index);
  }
  const number=v=>Number.isInteger(v)&&v>=1&&v<=160;
  function record(id,value,isLab=false){
    if(!profile||localFile||applyingCloud104)return;
    queue((isLab?lab:slot)+id,value);
  }
  function receive(key,value){
    if(key.startsWith('aula49|')){
      const id=key.slice(7);
      if(window.Aula49?.valid(id,value))window.Aula49.save(id,value,'cloud');
      return true;
    }
    const isLab=key.startsWith(lab), id=key.slice((isLab?lab:slot).length);
    if(isLab){
      const n=Number(id);if(!number(n)||typeof value!=='boolean')return true;
      const set=new Set(read('market164').filter(number));value?set.add(n):set.delete(n);
      save('market164',[...set]);
    }else{
      if(!valid(id)||value!==true)return true;
      const set=new Set(read('academy159').filter(valid));set.add(id);save('academy159',[...set]);
    }
    return true;
  }
  function handles(key){return key.startsWith('aula49|')||key.startsWith(slot)||key.startsWith(lab)}
  function migrate(){
    if(!profile||localFile)return;
    const flag=scope()+':academy165Migrated';
    if(load(flag,false))return;
    for(const id of read('academy159').filter(valid))record(id,true);
    for(const id of read('market164').filter(number))record(id,true,true);
    store(flag,true);
  }
  return {record,receive,handles,migrate};
})();
