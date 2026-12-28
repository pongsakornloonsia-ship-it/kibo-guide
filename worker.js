// runs one program of the reader in the background: Python (Brython) + the robot simulator
importScripts('py.js','pylib.js','sim.js','rt.js');
let sent=0,buf=[],last=0;
const flush=()=>{if(buf.length)postMessage({log:buf});buf=[];last=Date.now()};
// a program file opened from the reader's own device may bring a compiled part (wasm), its own maps and Python set-up; nothing of it leaves the device
const bytes=t=>{const b=atob(t),d=new Uint8Array(b.length);for(let i=0;i<b.length;i++)d[i]=b.charCodeAt(i);return d};
async function extras(B){self.PRE=B?.pre||'';if(!B?.wasm)return;const imp=new Proxy({},{get:()=>()=>0}),X=(await WebAssembly.instantiate(bytes(B.wasm),{wasi_snapshot_preview1:imp,env:imp})).instance.exports;X._initialize?.();
 self.BLOB=bytes(B.blob||'');let base=X.xalloc(1<<20);const put=(K,a,p)=>{(K==='i'?new Int32Array(X.memory.buffer,p,a.length):new Float64Array(X.memory.buffer,p,a.length)).set(a)};
 self.WASM=(name,sig,v)=>{let p=base,k=0;const arg=[],back=[];for(const s of sig){if(s==='d'||s==='i'){arg.push(Number(v[k++]));continue}const K=v[k++],a=Array.from(v[k++],Number);put(K,a,p);arg.push(p);if(s==='o')back.push([K,p,a.length]);p+=Math.ceil(a.length*(K==='i'?4:8)/8)*8+8}
  const ret=X[name](...arg);return[ret===undefined?0:ret,...back.map(([K,q,n])=>Array.from(K==='i'?new Int32Array(X.memory.buffer,q,n):new Float64Array(X.memory.buffer,q,n)))]};
 self.WASMMAP=(a,b,c,o,s)=>{const p=X.xalloc(self.BLOB.length);new Uint8Array(X.memory.buffer,p,self.BLOB.length).set(self.BLOB);const q=X.xalloc(24);put('d',Array.from(o,Number),q);X.vx_map(p,a,b,c,q,s);return 0}}
self.onmessage=async e=>{const m=e.data;
 if(m.warm){__BRYTHON__.runPythonSource('import sys, types, json, math\n','warm');postMessage({warm:1});return}
 const D=m.data,g=D.grid,b=atob(g.d),d=new Uint8Array(b.length);for(let i=0;i<b.length;i++)d[i]=b.charCodeAt(i);
 const Bn=m.bundle;try{await extras(Bn)}catch(x){postMessage({log:[[0,'ERR','the compiled part of this file does not start: '+x.message]]});postMessage({end:1,result:null});return}
 const map=(Bn?.maps||D.maps)[m.map];self.CODE=m.code;self.MODE=m.mode;let lines=0;
 self.LOG=(k,x)=>{if(++lines>4000){if(lines===4001)buf.push([SIM.t,'SIM','... log is full, the rest is not shown']);return}buf.push([SIM.t,k,String(x)]);if(Date.now()-last>150)flush()};
 const S=self.SIM=new Sim({map,grid:{...g,d},seed:m.seed,pushes:m.push?(Bn?.pushes?.[m.map]||makePushes(m.seed)):[],late:m.push?(Bn?.late?.[m.map]||[1+m.seed%5,1.6+(m.seed*7%5)/10]):null,log:(k,x)=>LOG(k,x),
  onTrack(){postMessage({track:S.track.slice(sent),ev:S.events,t:S.t});sent=S.track.length;flush()}});
 self.DONE=()=>S.ended!==null&&S.t>S.ended+.3;
 self.TIMER=(dt,cb)=>{const t={dt,cb,next:S.t+dt,on:true};S.timers.push(t);return t};
 self.NAV=cb=>S.navcb.push(n=>cb(n[0],n[1],n[2],n[3],n[4]));
 self.WRENCH=(...a)=>S.wrench(a);self.COMMAND=(x,y,z,a,b2,c,w)=>S.command([x,y,z],[a,b2,c,w]);self.STOPCMD=()=>S.stop();self.NOTIFY=i=>S.notify(i);
 self.START=()=>{if(S.started!==null)return false;S.started=S.t;return true};self.FINISH=()=>{if(S.started===null)return false;S.finish();return true};
 self.STOPS=()=>JSON.stringify({success:true,checkpoint_count:map.checkpoints.length,...map});self.BADLINE=n=>postMessage({bad:n});
 // plain print() goes to the same log
 const src=RT;try{__BRYTHON__.runPythonSource(src,'rt')}catch(x){LOG('ERR',x.message||String(x))}
 S.onTrack();flush();postMessage({end:1,result:m.mode==='robot'?S.result():null})};
