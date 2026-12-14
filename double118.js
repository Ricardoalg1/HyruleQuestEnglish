(()=>{
'use strict';
let seen=null,position=-1,word='',pending=false,epoch=0,sequence=-1;
const valid=()=>mode==='quiz'&&state&&state.pos<state.ids.length&&current()?.english;
const live=(token)=>token===epoch&&valid()&&state===seen&&state.pos===position&&speechSeq===sequence;
function halt(){epoch++;pending=false}
function pronounce(token,rate,done){
 if(token!==epoch)return;
 try{speak(word,rate);sequence=speechSeq}catch{halt();return}
 let started=Date.now(),target=null,phaseSeq=sequence,completed=false;
 const finish=()=>{if(completed||phaseSeq!==sequence)return;if(!live(token)){if(token===epoch)halt();return}done()};
 const fail=()=>{if(!completed&&phaseSeq===sequence&&token===epoch)halt()};
 function poll(){
  if(completed||phaseSeq!==sequence)return;
  if(!live(token)){if(token===epoch)halt();return}
  let a=media||utterance;
  if(a&&a!==target){target=a;a.addEventListener('ended',finish,{once:true});a.addEventListener('end',finish,{once:true});a.addEventListener('error',fail,{once:true});}
  if(Date.now()-started>18000){fail();return}
  if(a instanceof HTMLMediaElement&&a.ended&&a.currentTime>0&&Date.now()-started>350){finish();return}
  setTimeout(poll,80)
 }
 // Invalidate the previous polling loop as soon as a phase changes.
 const original=done;done=()=>{if(completed)return;completed=true;original()};
 poll();
}
function refresh(){
 if(!valid()){if(seen){halt();seen=null}return}
 if(seen===state&&position===state.pos)return;
 halt();seen=state;position=state.pos;word=current().english;
 if(state.answered)return;
 pending=true;const token=epoch;
 pronounce(token,1,()=>{setTimeout(()=>{if(!live(token)){if(token===epoch)halt();return}pronounce(token,.74,()=>{if(token===epoch)halt()})},300)});
}
window.HYRULE_DOUBLE118={busy:()=>pending&&valid()&&state===seen&&state.pos===position&&speechSeq===sequence};
new MutationObserver(refresh).observe($('study'),{childList:true,subtree:true});
refresh();
})();