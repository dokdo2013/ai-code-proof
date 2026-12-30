// Headless smoke test: load app.js against a tiny DOM stub and scan a real repo.
import fs from 'node:fs';
const els = {};
function mk(id){ return els[id] ??= { id, value:'', style:{}, textContent:'', innerHTML:'', disabled:false, listeners:{}, addEventListener(t,f){this.listeners[t]=f}, onclick:null, scrollIntoView(){}, appendChild(){}, click(){}, remove(){} }; }
globalThis.document = { documentElement:{ getAttribute:()=> 'light', setAttribute(){} }, getElementById:mk, addEventListener(t,f){ if(t==='DOMContentLoaded') globalThis.__ready=f; }, createElement:()=>({click(){},remove(){},style:{}}) };
globalThis.localStorage = { getItem:()=>null, setItem(){} };
Object.defineProperty(globalThis, "navigator", { value: {}, configurable: true });
globalThis.btoa = s => Buffer.from(s,'binary').toString('base64');
const src = fs.readFileSync('./dist/app.js','utf8');
new Function(src)();
globalThis.__ready();
mk('repo').value = 'anthropics/claude-code';
mk('scan').listeners.click();
await new Promise(r=>setTimeout(r,4000));
console.log('ERR:', mk('err').textContent, '| display', mk('err').style.display);
const out = mk('result').innerHTML;
console.log('result shown:', mk('result').style.display, 'html len', out.length);
console.log(out.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0, 900));
