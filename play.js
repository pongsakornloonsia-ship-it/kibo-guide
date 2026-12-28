// ภาพกดเล่น: ทุกภาพใช้โครงเดียวกัน  code = โค้ดที่รันจริง, s = ทีละขั้น {l: บรรทัดที่กำลังทำ, v: ภาพ, o: ข้อความบนจอ, t: คำอธิบาย 1 ประโยค}
window.PLAY=(()=>{
const box=(k,v,n,c='')=>`<div class="pb ${c}" data-k="${k}"><b>${v}</b>${n?`<small>${n}</small>`:''}</div>`;
const row=(...x)=>`<div class="pr">${x.join('')}</div>`,you='<span class="you" data-k="you">คุณอยู่ที่นี่</span>',say=t=>`<p class="ps" data-k="say">${t}</p>`;
const fold=(at,open)=>{const F=[['/home/name','name','โฟลเดอร์บ้าน เขียนย่อว่า ~'],['krpc','krpc',''],['sim','krpc7th-simulator','']];return '<div class="pt">'+F.slice(0,open).map(([k,n,s],i)=>`<div class="pf ${at===i?'on':''}" style="margin-left:${i*22}px" data-k="${k}"><b>${n}</b>${s?`<small>${s}</small>`:''}${at===i?you:''}</div>`).join('')+'</div>'};
const file=(k,n,ok,c='')=>`<div class="pd ${ok?'':'bad'} ${c}" data-k="${k}"><b>${n}</b><small>${ok?'โค้ดที่ใช้ได้':'โค้ดที่พัง'}</small></div>`;
const LS='README.md  build.sh  docker  docker-compose.replay.yaml  docker-compose.yaml  docs  replay.sh  rootfs  rviz  simulation.sh  users';
const list=(a,hi,c)=>row(...a.map((v,i)=>box('i'+i,v,'ช่อง '+i,hi===i?'on':'')),...(c||[]));
const map=(at,done)=>{const X={7:22,1:50,6:78};return `<div class="pm">${[7,1,6].map(n=>`<i class="${done.includes(n)?'ok':''}" style="left:${X[n]}%">${n}</i>`).join('')}<span class="bot" data-k="bot" style="left:${at?X[at]:4}%">หุ่น</span></div>`};
const gate=e=>`<div class="pg"><div class="z3">ไม่เกิน 0.1</div><div class="z2">ไม่เกิน 0.2</div><div class="z1">ไกลกว่านั้น</div><span class="bot" data-k="bot" style="left:${Math.min(94,e/.3*100)}%">${e}</span></div>`;
const ifc=(e,r,n)=>{const L=['if error <= 0.1','elif error <= 0.2'],s=[{l:0,v:gate(e),t:`หุ่นอยู่ห่างจากจุด ${e} เมตร`}];s.push({l:1,v:gate(e)+say(`${e} ไม่เกิน 0.1 ไหม → ${e<=.1?'ใช่':'ไม่ใช่'}`),t:'คอมพิวเตอร์ถามคำถามแรกก่อนเสมอ'});if(e>.1)s.push({l:3,v:gate(e)+say(`${e} ไม่เกิน 0.2 ไหม → ${e<=.2?'ใช่':'ไม่ใช่'}`),t:'ข้อแรกไม่ใช่ จึงถามข้อถัดไป (elif)'});s.push({l:n,v:gate(e),o:r,t:e<=.1?'ได้คำตอบแล้ว จึงข้ามข้อที่เหลือทั้งหมด':e<=.2?'ข้อสองใช่ จึงทำบรรทัดที่อยู่ข้างใน':'ไม่ใช่สักข้อ จึงทำตาม else'});return {n:'ห่าง '+e,code:`error = ${e}\nif error <= 0.1:\n    print('Lv3')\nelif error <= 0.2:\n    print('Lv2')\nelse:\n    print('fly closer')`,s}};
const brk=(w)=>{const c=w==='continue',code=`for stop in [7, 1, 6]:\n    if stop == 1:\n        ${w}\n    print('fly to', stop)`;return {n:w,code,s:[{l:0,v:map(0,[]),t:'จุดมี 3 จุด แต่เราไม่อยากไปจุด 1'},{l:3,v:map(7,[7]),o:'fly to 7',t:'รอบแรกได้จุด 7 จึงบินไปตามปกติ'},{l:2,v:map(7,[7])+say(c?'จุด 1: ข้าม':'จุด 1: เลิกทั้งวง'),o:'fly to 7',t:c?'continue แปลว่าข้ามจุดนี้ แล้วไปจุดถัดไป':'break แปลว่าหยุดวนทันที จุดที่เหลือก็ไม่ไป'},c?{l:3,v:map(6,[7,6]),o:'fly to 7\nfly to 6',t:'หุ่นไปจุด 6 ต่อ โดยไม่ผ่านจุด 1'}:{l:-1,v:map(7,[7])+say('จบแล้ว'),o:'fly to 7',t:'หุ่นไม่ได้ไปจุด 6 เพราะเลิกวนไปแล้ว'}]}};
const V=(n)=>row(...[['checkpoint_id','7','เลขจำนวนเต็ม'],['distance','1.64','เลขทศนิยม'],['name',"'Int-Ball2'",'ข้อความ'],['passed','True','จริง']].slice(0,n).map(([k,v,s],i)=>box(k,v,k,i===n-1?'on':'')));
const P=['1.43','-0.50','0.66'],D=(a,b)=>`<div class="pr">${box('id','1','checkpoint_id',a?'on':'')}<div class="pb wide ${b?'on':''}" data-k="pos"><div class="pr in">${P.map((v,i)=>box('p'+i,v,'ช่อง '+i,b===2&&i===0?'on':'')).join('')}</div><small>position</small></div></div>`;
const cnt=n=>row(...[1,2,3].map(i=>box('c'+i,i<=n?'●':'○','',i<=n?'on':'')),box('left',n,'left'));
const fn=(a,tot,out)=>`<div class="pr">${box('a','start','ส่งเข้าเป็น a')}${box('b','จุด 1','ส่งเข้าเป็น b')}<span class="ar">→</span><div class="pb wide on" data-k="fn"><b>distance</b><small>${a}</small><b class="tot">total = ${tot}</b></div>${out?`<span class="ar">→</span>${box('out',out,'คำตอบ','on')}`:''}</div>`;
const rb=(has,v,at)=>`<div class="pr">${has?`<div class="pb wide on" data-k="robot"><b>robot</b><div class="pr in">${v.length?v.map(n=>box('v'+n,n,'','ok')).join(''):'<span class="em">ว่าง</span>'}</div><small>self.visited</small></div>`:`<div class="pb wide dash" data-k="plan"><b>แบบแปลน Robot</b><small>ยังไม่มีหุ่นจริง</small></div>`}</div>`;
const TB=['Traceback (most recent call last):','  File "/home/name/try.py", line 3, in <module>','    print(positon[0])','          ^^^^^^^',"NameError: name 'positon' is not defined. Did you mean: 'position'?"],tb=h=>`<pre class="tb">${TB.map((x,i)=>`<span class="${h.includes(i)?'on':''}">${x.replace(/</g,'&lt;')}</span>`).join('')}</pre>`;
return {
nav:{h:'ภาพกดเล่น: เดินไปมาในโฟลเดอร์',sh:1,code:'pwd\nls\ncd krpc\ncd krpc7th-simulator\nls\ncd ..\npwd',s:[
 {l:-1,v:fold(0,1),t:'เปิด Terminal มา คุณจะยืนอยู่ในโฟลเดอร์บ้านเสมอ'},
 {l:0,v:fold(0,1),o:'/home/name',t:'pwd ถามว่า “ตอนนี้ฉันอยู่ไหน” เครื่องตอบเป็นที่อยู่เต็มๆ'},
 {l:1,v:fold(0,2),o:'krpc',t:'ls แปลว่า “ในนี้มีอะไรบ้าง” เครื่องตอบว่ามี krpc'},
 {l:2,v:fold(1,2),o:'',t:'cd krpc คือเดินเข้าไปในโฟลเดอร์ krpc และไม่มีข้อความขึ้นถ้าสำเร็จ'},
 {l:3,v:fold(2,3),o:'',t:'cd อีกครั้ง คือเดินลึกเข้าไปอีกชั้น'},
 {l:4,v:fold(2,3),o:LS,t:'ls ใช้ดูของในโฟลเดอร์ที่เรายืนอยู่ตอนนี้'},
 {l:5,v:fold(1,3),o:'',t:'cd .. คือถอยออกมาหนึ่งชั้น'},
 {l:6,v:fold(1,3),o:'/home/name/krpc',t:'pwd ยืนยันว่าเราถอยออกมาอยู่ที่ krpc แล้ว'}]},
cp:{h:'ภาพกดเล่น: คัดลอกไฟล์',sh:1,w:'ถ้าชื่อปลายทางมีไฟล์อยู่แล้ว cp จะเขียนทับทันทีโดยไม่ถาม และเอาไฟล์เก่ากลับมาไม่ได้',code:'cp try.py try_backup.py\n# แก้ try.py แล้วทำพัง\ncp try_backup.py try.py',opt:[
 {n:'ใช้ถูก: กู้ไฟล์คืน',code:'cp try.py try_backup.py\n# แก้ try.py แล้วทำพัง\ncp try_backup.py try.py',s:[
  {l:-1,v:row(file('a','try.py',1)),t:'มีไฟล์เดียว และโค้ดข้างในใช้ได้'},
  {l:0,v:row(file('a','try.py',1),file('b','try_backup.py',1,'on')),o:'',t:'cp สร้างไฟล์ใหม่ที่เหมือนเดิมทุกอย่าง ไฟล์เดิมยังอยู่'},
  {l:1,v:row(file('a','try.py',0),file('b','try_backup.py',1)),t:'เราแก้ try.py จนพัง แต่ไฟล์สำรองยังดีอยู่'},
  {l:2,v:row(file('a','try.py',1,'on'),file('b','try_backup.py',1)),o:'',t:'คัดลอกตัวสำรองทับตัวที่พัง ก็ได้โค้ดดีกลับมา'}]},
 {n:'ใช้ผิด: ทับไฟล์สำรอง',code:'cp try.py try_backup.py\n# แก้ try.py แล้วทำพัง\ncp try.py try_backup.py',s:[
  {l:-1,v:row(file('a','try.py',1)),t:'เริ่มเหมือนเดิม มีไฟล์ดีหนึ่งไฟล์'},
  {l:0,v:row(file('a','try.py',1),file('b','try_backup.py',1,'on')),o:'',t:'สำรองไว้แล้ว ตอนนี้ปลอดภัย'},
  {l:1,v:row(file('a','try.py',0),file('b','try_backup.py',1)),t:'แก้ try.py จนพัง'},
  {l:2,v:row(file('a','try.py',0),file('b','try_backup.py',0,'on')),o:'',t:'สลับต้นทางกับปลายทาง ไฟล์สำรองตัวดีจึงโดนทับหายไป'}]}]},
var:{h:'ภาพกดเล่น: เก็บของลงกล่อง',code:"checkpoint_id = 7\ndistance = 1.64\nname = 'Int-Ball2'\npassed = True\nprint(name, 'to stop', checkpoint_id)\nprint(distance * 100)",s:[
 {l:0,v:V(1),t:'สร้างกล่องชื่อ checkpoint_id แล้วใส่เลข 7 ลงไป'},{l:1,v:V(2),t:'กล่องที่สองเก็บเลขทศนิยม 1.64'},{l:2,v:V(3),t:'ข้อความต้องมีเครื่องหมายคำพูดครอบ'},{l:3,v:V(4),t:'True แปลว่าจริง ใช้จำว่าผ่านจุดแล้วหรือยัง'},
 {l:4,v:V(4),o:'Int-Ball2 to stop 7',t:'print เปิดกล่องแล้วเอาของข้างในมาแสดงบนจอ'},{l:5,v:V(4),o:'Int-Ball2 to stop 7\n164.0',t:'เครื่องหมาย * คือคูณ จึงได้ 1.64 × 100'}]},
list:{h:'ภาพกดเล่น: ของหลายชิ้นเรียงกัน',code:'position = [1.43, -0.50, 0.66]\nprint(position[0])\nprint(position[-1])\nprint(len(position))\nstops = [7, 1, 6]\nstops.append(9)\nprint(stops + [12])',s:[
 {l:0,v:list(P),t:'list คือกล่องหลายช่องเรียงกัน และช่องแรกคือช่อง 0'},{l:1,v:list(P,0),o:'1.43',t:'[0] แปลว่าหยิบของในช่องแรก'},{l:2,v:list(P,2),o:'1.43\n0.66',t:'[-1] แปลว่าหยิบช่องสุดท้าย'},{l:3,v:list(P)+say('นับได้ 3 ช่อง'),o:'1.43\n0.66\n3',t:'len ใช้นับว่ามีกี่ช่อง'},
 {l:4,v:list([7,1,6]),o:'1.43\n0.66\n3',t:'สร้าง list ใหม่ เก็บเลขของจุดที่จะไป'},{l:5,v:list([7,1,6,9],3),o:'1.43\n0.66\n3',t:'append คือเติมของต่อท้าย'},{l:6,v:list([7,1,6,9,12],4),o:'1.43\n0.66\n3\n[7, 1, 6, 9, 12]',t:'เครื่องหมาย + ต่อ list สองอันเข้าด้วยกันแล้วแสดงบนจอ'}]},
dict:{h:'ภาพกดเล่น: ของที่มีป้ายชื่อ',code:"target = {'checkpoint_id': 1, 'position': [1.43, -0.50, 0.66]}\nprint(target['checkpoint_id'])\nprint(target['position'][0])",s:[
 {l:0,v:D(0,0),t:'dict คือกล่องที่แปะป้ายชื่อไว้ จึงหยิบด้วยชื่อแทนเลขช่อง'},{l:1,v:D(1,0),o:'1',t:'หยิบกล่องที่มีป้าย checkpoint_id'},{l:2,v:D(0,1),o:'1',t:'หยิบกล่องป้าย position ก่อน ข้างในเป็น list'},{l:2,v:D(0,2),o:'1\n1.43',t:'แล้วหยิบช่อง 0 ของ list นั้นอีกที'}]},
if:{h:'ภาพกดเล่น: ถ้า…ก็…',opt:[ifc(.08,'Lv3',2),ifc(.15,'Lv2',4),ifc(.25,'fly closer',6)]},
loop:{h:'ภาพกดเล่น: ทำซ้ำ',code:"for stop in [7, 1, 6]:\n    print('fly to', stop)\nleft = 3\nwhile left > 0:\n    left = left - 1\nprint('left', left)",s:[
 {l:0,v:map(0,[]),t:'for จะหยิบเลขทีละตัวจาก list มาทำจนครบ'},{l:1,v:map(7,[7]),o:'fly to 7',t:'รอบที่ 1 ได้เลข 7'},{l:1,v:map(1,[7,1]),o:'fly to 7\nfly to 1',t:'รอบที่ 2 ได้เลข 1 ใช้โค้ดบรรทัดเดิม'},{l:1,v:map(6,[7,1,6]),o:'fly to 7\nfly to 1\nfly to 6',t:'รอบที่ 3 ได้เลข 6 แล้วเลขหมด จึงจบ'},
 {l:2,v:cnt(3),o:'fly to 7\nfly to 1\nfly to 6',t:'ต่อไปลอง while โดยเริ่มจากเลข 3'},{l:4,v:cnt(2),o:'fly to 7\nfly to 1\nfly to 6',t:'3 มากกว่า 0 จริง จึงลดลง 1'},{l:4,v:cnt(1),o:'fly to 7\nfly to 1\nfly to 6',t:'2 ยังมากกว่า 0 จึงลดลงอีก'},{l:4,v:cnt(0),o:'fly to 7\nfly to 1\nfly to 6',t:'1 ยังมากกว่า 0 จึงลดลงเหลือ 0'},{l:5,v:cnt(0),o:'fly to 7\nfly to 1\nfly to 6\nleft 0',t:'0 ไม่มากกว่า 0 แล้ว while จึงหยุด'}]},
brk:{h:'ภาพกดเล่น: break กับ continue ต่างกันยังไง',opt:[brk('continue'),brk('break')]},
fn:{h:'ภาพกดเล่น: เครื่องคำนวณระยะ',code:'def distance(a, b):\n    total = 0\n    for i in range(3):\n        total = total + (a[i] - b[i]) ** 2\n    return total ** 0.5\n\nstart = [0.21, 0.0, -0.02]\nprint(round(distance(start, [1.43, -0.50, 0.66]), 2))',s:[
 {l:0,v:`<div class="pr"><div class="pb wide dash" data-k="fn"><b>distance</b><small>สร้างเครื่องไว้ แต่ยังไม่ทำงาน</small></div></div>`,t:'def คือสร้างเครื่องและตั้งชื่อให้ มันจะยังไม่ทำงานจนกว่าจะมีคนเรียก'},{l:7,v:fn('รับของสองอย่าง','0'),t:'เรียกชื่อเครื่อง แล้วส่งจุดเริ่มกับจุดปลายทางเข้าไป'},{l:3,v:fn('แกน x: ต่างกัน 1.22','1.49'),t:'รอบแรกคิดแกน x แล้วบวกเก็บไว้ (ปัดเหลือ 2 ตำแหน่ง)'},{l:3,v:fn('แกน y: ต่างกัน 0.50','1.74'),t:'รอบสองบวกแกน y เพิ่ม'},{l:3,v:fn('แกน z: ต่างกัน 0.68','2.20'),t:'รอบสามบวกแกน z เพิ่ม'},{l:4,v:fn('ถอดราก','2.20','1.48'),t:'return คือส่งคำตอบออกจากเครื่อง'},{l:7,v:fn('ทำงานเสร็จ','2.20','1.48'),o:'1.48',t:'สองจุดนี้ห่างกัน 1.48 เมตร'}]},
cls:{h:'ภาพกดเล่น: หุ่นที่จำได้ว่าไปไหนมาแล้ว',code:"class Robot:\n    def __init__(self):\n        self.visited = []\n\n    def visit(self, stop):\n        self.visited.append(stop)\n        print('visited', self.visited)\n\nrobot = Robot()\nrobot.visit(7)\nrobot.visit(1)",s:[
 {l:0,v:rb(0,[]),t:'class คือแบบแปลน บอกว่าหุ่นมีอะไรและทำอะไรได้'},{l:8,v:rb(1,[]),t:'Robot() สร้างหุ่นจริงหนึ่งตัวจากแบบแปลน'},{l:2,v:rb(1,[]),t:'__init__ ทำงานเองตอนสร้าง หุ่นจึงมีสมุดจดเปล่าๆ ติดตัว'},{l:5,v:rb(1,[7]),o:'visited [7]',t:'สั่ง visit(7) หุ่นจดเลข 7 ลงสมุดของตัวเอง'},{l:5,v:rb(1,[7,1]),o:'visited [7]\nvisited [7, 1]',t:'สั่ง visit(1) เลข 7 ยังอยู่ เพราะ self คือของที่ติดตัวหุ่นไปตลอด'}]},
err:{h:'ภาพกดเล่น: อ่าน error จากล่างขึ้นบน',code:"position = [1.43, -0.50, 0.66]\nprint('start')\nprint(positon[0])",err:1,s:[
 {l:1,v:say('บรรทัด 1 และ 2 ทำงานได้'),o:'start',t:'โปรแกรมทำทีละบรรทัดจากบนลงล่าง'},{l:2,v:tb([]),o:'start',t:'บรรทัด 3 พัง เครื่องจึงพิมพ์ข้อความยาวออกมา ไม่ต้องตกใจ'},{l:2,v:tb([4]),o:'start',t:'อ่านบรรทัดล่างสุดก่อน มันบอกว่าไม่รู้จักชื่อ positon'},{l:2,v:tb([1]),o:'start',t:'แล้วดูข้างบน มันบอกว่าอยู่บรรทัดที่ 3'},{l:2,v:tb([2,3]),o:'start',t:'เครื่องหมาย ^ ชี้ตรงคำที่ผิด: ขาดตัว i ไปหนึ่งตัว'}]}
}})();
if(typeof document!=='undefined'){const st=matchMedia('(prefers-reduced-motion:reduce)');
for(const f of document.querySelectorAll('figure[data-play]')){
 const C=PLAY[f.dataset.play],O=C.opt||[C],esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;'),mk=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};let o=0,i=0,tm=0;
 f.classList.add('pv');const h=mk('p','ph');h.textContent=C.h;f.append(h);
 if(C.w){const w=mk('p','pw');w.innerHTML='<b>ระวัง ไฟล์อาจหาย:</b> '+C.w;f.append(w)}
 const tabs=mk('div','bt pk');if(O.length>1){O.forEach((x,k)=>{const b=mk('button');b.type='button';b.textContent=x.n;b.onclick=()=>{stop();o=k;i=0;code();draw()};tabs.append(b)});f.append(tabs)}
 const cd=mk('pre','pc'),sg=mk('div','pst'),ol=mk('p','lab'),ou=mk('pre','res po'),ca=mk('p','pcap'),bt=mk('div','bt pbt');ol.textContent='บนจอจะเห็น';ca.setAttribute('aria-live','polite');cd.tabIndex=0;
 const B=n=>{const b=mk('button');b.type='button';b.textContent=n;bt.append(b);return b},bp=B('เล่น'),bn=B('ทีละขั้น'),br=B('เริ่มใหม่'),pg=mk('span','pn2');bt.append(pg);f.append(cd,sg,ol,ou,ca,bt);bp.classList.add('go');
 const code=()=>{cd.innerHTML=O[o].code.split('\n').map(x=>`<span>${C.sh&&x[0]!=='#'?'<i>$ </i>':''}${esc(x)||' '}</span>`).join('');[...tabs.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===o))};
 const draw=()=>{const S=O[o].s,x=S[i],was={};for(const e of sg.querySelectorAll('[data-k]'))was[e.dataset.k]=e.getBoundingClientRect();const y0=sg.getBoundingClientRect();
  [...cd.children].forEach((e,k)=>e.classList.toggle('on',k===x.l));const L=cd.children[x.l];if(L&&cd.scrollHeight>cd.clientHeight)cd.scrollTop=L.offsetTop-cd.clientHeight/2;
  sg.innerHTML=x.v;ou.textContent=x.o||(x.o===''?'(ไม่มีข้อความ แปลว่าสำเร็จ)':'(ยังไม่มีอะไร)');ou.classList.toggle('mu',!x.o);ca.textContent=x.t;pg.textContent=`ขั้น ${i+1} จาก ${S.length}`;bn.disabled=i===S.length-1;
  if(!st.matches&&y0.width){const y1=sg.getBoundingClientRect();for(const e of sg.querySelectorAll('[data-k]')){const a=was[e.dataset.k],b=e.getBoundingClientRect();if(!a)e.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});else{const dx=a.left-b.left-(y0.left-y1.left),dy=a.top-b.top-(y0.top-y1.top);if(Math.abs(dx)+Math.abs(dy)>1){const t=getComputedStyle(e).transform;e.animate([{transform:`translate(${dx}px,${dy}px)${t==='none'?'':' '+t}`},{transform:t}],{duration:600,easing:'ease-in-out'})}}}}};
 const stop=()=>{clearTimeout(tm);tm=0;bp.textContent='เล่น'},run=()=>{tm=setTimeout(()=>{if(!f.offsetParent)return stop();i++;draw();i<O[o].s.length-1?run():stop()},2600)};
 bp.onclick=()=>{if(tm)return stop();if(i===O[o].s.length-1)i=0,draw();else i++,draw();if(i<O[o].s.length-1){bp.textContent='หยุดพัก';run()}};bn.onclick=()=>{stop();if(i<O[o].s.length-1)i++;draw()};br.onclick=()=>{stop();i=0;draw()};code();draw()}}
