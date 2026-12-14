/* Read-only Wiki transport. Uses publishable key, never service credentials. */
export class WikiAPI {
 constructor({url,publishableKey,accessToken=()=>null}){
  this.url=url.replace(/\/$/,'');this.key=publishableKey;this.accessToken=accessToken;
  if(!this.key||this.key.startsWith('sb_secret_'))throw Error('Public key required');
 }
 async request(path,signal){
  const headers={apikey:this.key};const token=await this.accessToken();
  if(token)headers.Authorization='Bearer '+token;
  const r=await fetch(this.url+path,{headers,signal,cache:'no-store'});
  if(!r.ok){
   let detail='';try{detail=(await r.text()).slice(0,220)}catch{}
   throw Error('Wiki HTTP '+r.status+(detail?' · '+detail:''));
  }
  return r;
 }
 async page(table,params={},signal){
  const q=new URLSearchParams(params);
  return (await this.request('/rest/v1/'+table+'?'+q,signal)).json();
 }
 async all(table,params={},signal,size=500){
  let result=[];
  for(let offset=0;;offset+=size){
   const rows=await this.page(table,{...params,limit:String(size),offset:String(offset)},signal);
   result.push(...rows);if(rows.length<size)return result;
  }
 }
 catalog(signal){return this.all('hyrule_wiki_articles',{select:'slug,title,summary,category,branch,games,source_url,license,body_path,body_bytes,body_sha256',approved:'eq.true',order:'slug.asc'},signal);}
 assets(signal){return this.all('hyrule_wiki_assets',{select:'sha256,object_path,mime,bytes,source_url,license',approved:'eq.true',order:'sha256.asc'},signal);}
 relationsForAsset(sha256,signal,limit=60){
  return this.page('hyrule_wiki_article_assets',{select:'slug,sha256,alt',sha256:'eq.'+sha256,order:'slug.asc',limit:String(limit)},signal);
 }
 relationsForArticle(slug,signal,limit=80){
  return this.page('hyrule_wiki_article_assets',{select:'slug,sha256,alt',slug:'eq.'+slug,order:'sha256.asc',limit:String(limit)},signal);
 }
 assetsByHashes(hashes,signal){
  const clean=[...new Set((hashes||[]).filter(x=>/^[a-f0-9]{64}$/i.test(x)))];
  if(!clean.length)return Promise.resolve([]);
  return this.page('hyrule_wiki_assets',{
   select:'sha256,object_path,mime,bytes,source_url,license',
   approved:'eq.true',
   sha256:'in.('+clean.join(',')+')',
   order:'bytes.desc'
  },signal);
 }
 async object(path,signal){
  if(!/^(articles|assets)\/[a-zA-Z0-9_.\/-]+$/.test(path)||path.split('/').includes('..'))throw Error('Invalid object path');
  const url='/storage/v1/object/authenticated/hyrule-wiki/'+path.split('/').map(encodeURIComponent).join('/');
  return (await this.request(url,signal)).blob();
 }
 async article(meta,signal){
  const blob=await this.object(meta.body_path,signal);
  const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
  const hash=Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('');
  if(meta.body_sha256&&hash!==meta.body_sha256)throw Error('Article integrity check failed');
  const ds=new DecompressionStream('gzip');
  return new Response(blob.stream().pipeThrough(ds)).json();
 }
}