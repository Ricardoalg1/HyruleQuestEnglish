/* Piper is optional: reader133.js always has a local-device speech fallback. */
const voiceId='en_US-hfc_female-medium';
let loader=null,queue=Promise.resolve();
async function engine(){
 if(!loader)loader=import('https://esm.sh/@mintplex-labs/piper-tts-web@1.0.5?bundle').catch(error=>{loader=null;throw error});
 return loader;
}
self.onmessage=event=>{
 const {id,text}=event.data||{};
 queue=queue.catch(()=>{}).then(async()=>{
  try{
   if(typeof text!=='string'||!text.trim())throw Error('Empty speech text');
   self.postMessage({id,progress:'Piper · loading model'});
   const tts=await engine();
   const wav=await tts.predict({text,voiceId});
   if(!(wav instanceof Blob)||wav.size<44)throw Error('Invalid audio output');
   self.postMessage({id,result:wav});
  }catch(error){self.postMessage({id,error:String(error?.message||error)})}
 });
};
