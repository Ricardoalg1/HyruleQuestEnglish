const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage(),errors=[];
 p.setDefaultTimeout(10000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.goto(process.argv[2],{waitUntil:'domcontentloaded'});
 async function academia(){
 await p.waitForSelector('#nav button');
 const menu=p.locator('#menuToggle95');
 if(await menu.isVisible()&&await menu.getAttribute('aria-expanded')==='false')await menu.click();
 await p.locator('#nav [aria-label="Programación"]').click();
 await p.waitForSelector('.browser49 input');
 }
 await academia();
 assert.equal(await p.locator('#versionTrigger141').textContent(),'v10.36.49');
 let d=await Promise.all([p.waitForEvent('download'),p.locator('.lab159 a').first().click()]);
 assert(fs.readFileSync(await d[0].path()).equals(fs.readFileSync('mercado-hyrule-10.36.49.zip')));
 const ids=await p.evaluate(()=>window.Curso49.misiones.map(m=>m.id));
 for(let id of ids){
  if(id==='M03')await p.setViewportSize({width:375,height:810});
  if(id==='M04')await p.setViewportSize({width:1280,height:800});
  await p.evaluate(id=>{
   const m=window.Aula49.byId.get(id);
   const input=document.querySelector('.browser49 input[type=search]');input.value=id;input.dispatchEvent(new Event('input'));
   const btn=[...document.querySelectorAll('.browser49 button')].find(n=>n.textContent.startsWith(id+' ·'));
   if(!btn)throw Error('buscador '+id);btn.click();
   const page=document.querySelector('.academy159');
   if(!page.textContent.includes(m.ruta)||!page.textContent.includes(m.solucion))throw Error('taller '+id);
   const control=page.querySelector('.answers159');
   if(m.opciones)control.children[m.respuesta].click();
   else{const field=control.querySelector('input');field.value=m.respuesta;control.querySelector('button').click()}
   if(!document.querySelector('.continue159'))throw Error('respuesta '+id);
  },id);
  if(['M01','M03'].includes(id)){
    await p.waitForTimeout(250);
    await p.screenshot({path:'/tmp/'+id+'49.png'});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id+' overflow');
  }
  await p.evaluate(()=>document.querySelector('.forge159 button').click());
 }
 console.log('navegación y respuestas',ids.length);
 await p.evaluate(async()=>{await navigator.serviceWorker.ready});
 await p.context().setOffline(true);await p.reload({waitUntil:'domcontentloaded'});await academia();
 assert(await p.evaluate(()=>Aula49.read('M03').teoria===true));
 assert.deepEqual(errors,[]);
 console.log('OK móvil, progreso, ZIP y offline');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
