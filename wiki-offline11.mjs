/* Hyrule Wiki v11: device-local offline repository. */
export class WikiOffline {
  constructor(){this.db=null;}
  async open(){
    if(this.db)return this.db;
    this.db=await new Promise((resolve,reject)=>{
      const r=indexedDB.open('hyrule-wiki-v11',1);
      r.onupgradeneeded=()=>{for(const n of ['articles','assets','catalog'])r.result.createObjectStore(n);};
      r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
    });return this.db;
  }
  async op(store,mode,fn){
    const db=await this.open();return new Promise((resolve,reject)=>{
      const tx=db.transaction(store,mode),r=fn(tx.objectStore(store));
      tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Aborted'));
    });
  }
  get(store,key){return this.op(store,'readonly',s=>s.get(key));}
  put(store,key,value){return this.op(store,'readwrite',s=>s.put(value,key));}
  keys(store){return this.op(store,'readonly',s=>s.getAllKeys());}
  remove(store,key){return this.op(store,'readwrite',s=>s.delete(key));}
  async clear(){for(const s of ['articles','assets','catalog'])await this.op(s,'readwrite',o=>o.clear());}
  async estimate(){return navigator.storage?.estimate?.()||{};}
  async persist(){return navigator.storage?.persist?.()||false;}
  async download({articles,assets,fetchObject,onProgress=()=>{},signal}){
    const uniqueAssets=[...new Map(assets.map(x=>[x.sha256,x])).values()];
    const tasks=[...articles.map(x=>({store:'articles',key:x.slug,path:x.body_path,hash:x.body_sha256,size:x.body_bytes,meta:x})),...uniqueAssets.map(x=>({store:'assets',key:x.sha256,path:x.object_path,hash:x.sha256,size:x.bytes,meta:x}))];
    if(tasks.some(t=>!t.key||!t.path||!t.hash||!Number.isFinite(Number(t.size))))throw new Error('Invalid manifest');
    let completed=0,bytes=0;
    const totalBytes=tasks.reduce((n,t)=>n+Number(t.size),0);
    for(const t of tasks){
      if(signal?.aborted)throw new DOMException('Paused','AbortError');
      const old=await this.get(t.store,t.key);
      if(old?.hash!==t.hash||!(old.blob instanceof Blob)){
        const blob=await fetchObject(t.path,signal);
        const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
        if(hash!==t.hash)throw new Error('Integrity error: '+t.key);
        if(signal?.aborted)throw new DOMException('Paused','AbortError');
        await this.put(t.store,t.key,{blob,hash,meta:t.meta});
      }
      completed++;bytes+=Number(t.size);
      onProgress({completed,total:tasks.length,bytes,totalBytes});
    }
    return {completed,bytes};
  }
  async read(slug){
    const record=await this.get('articles',slug);
    if(!record)return null;
    const stream=record.blob.stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).json();
  }
}
