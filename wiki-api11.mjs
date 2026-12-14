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
  if(!r.ok)throw Error('Wiki HTTP '+r.status);
  return r;
 }
 async page(table,params={},signal){
  const q=new URLSearchParams(params);
  return (await this.request('/rest/v1/'+table+'?'+q,signal)).json();
 }
 async all(table,params={},signal){
  let result=[];const size=500;
  for(let offset=0;;offset+=size){
   const rows=await this.page(table,{...params,limit:String(size),offset:String(offset)},signal);
   result.push(...rows);if(rows.length<size)return result;
  }
 }
 catalog(signal){return this.all('hyrule_wiki_articles',{select:'slug,title,summary,category,branch,games,source_url,license,body_path,body_bytes,body_sha256',approved:'eq.true',order:'slug.asc'},signal);}
 assets(signal){return this.all('hyrule_wiki_assets',{select:'sha256,object_path,mime,bytes',approved:'eq.true',order:'sha256.asc'},signal);}
 relations(signal){return this.all('hyrule_wiki_article_assets',{select:'slug,sha256,alt',order:'slug.asc,sha256.asc'},signal);}
 async object(path,signal){
  if(!/^(articles|assets)\/[a-zA-Z0-9_.\/-]+$/.test(path)||path.split('/').includes('..'))throw Error('Invalid object path');
  const url='/storage/v1/object/authenticated/hyrule-wiki/'+path.split('/').map(encodeURIComponent).join('/');
  return (await this.request(url,signal)).blob();
 }
 async article(meta,signal){
  const blob=await this.object(meta.body_path,signal);
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
  if(hash!==meta.body_sha256)throw Error('Article integrity mismatch');
  return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).json();
 }
}
