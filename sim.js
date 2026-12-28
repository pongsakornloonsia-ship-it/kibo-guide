// Int-Ball2 in the Kibo module: fans, drift, pushes, walls, the slow ready-made pilot and the judge. Teaching simulator, not the official one.
'use strict';
const WP=[[0,0,0,0,0,7.3257],[0,.6027,0,19.8198,0,0],[0,.6027,.4911,0,13.1935,0],[0,0,.4911,19.8198,13.1935,7.3257],[.3315,0,.4911,19.8198,0,0],[.3315,0,0,0,13.1935,0],[.3315,.6027,0,19.8198,13.1935,7.3257],[.3315,.6027,.4911,0,0,7.3257]],
WM=[[.3315,.6027,.4911,19.8198,13.1935,0],[.3315,0,.4911,0,13.1935,7.3257],[.3315,0,0,19.8198,0,7.3257],[.3315,.6027,0,0,0,0],[0,.6027,0,0,13.1935,7.3257],[0,.6027,.4911,19.8198,0,7.3257],[0,0,.4911,0,0,0],[0,0,0,19.8198,13.1935,0]],
POS=[[.045,.07,.0555],[.045,-.07,.0555],[.045,-.07,-.0555],[.045,.07,-.0555],[-.045,.07,-.0555],[-.045,.07,.0555],[-.045,-.07,.0555],[-.045,-.07,-.0555]],
A=.754180198,Bv=.414799109,Cv=.509071634,VEC=[[-A,-Bv,-Cv],[-A,Bv,-Cv],[-A,Bv,Cv],[-A,-Bv,Cv],[A,-Bv,Cv],[A,-Bv,-Cv],[A,Bv,-Cv],[A,Bv,Cv]];
const DT=.005,MASS=3.216,J=[.014,.0145,.0135],HFS=.95,KJ=4.082482905,FMAX=.06,RB=.1,NLAG=.1,CDEL=.02,DOCK=[.2118,.0046,-.0218],BIAS=[-.006,-.006,-.006],VB=[-.005,-.004,0],PB=[-.002,-.002,0],DEG=180/Math.PI;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.sqrt(dot(a,a)),sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mulS=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const qmul=([ax,ay,az,aw],[bx,by,bz,bw])=>[aw*bx+bw*ax+ay*bz-az*by,aw*by+bw*ay+az*bx-ax*bz,aw*bz+bw*az+ax*by-ay*bx,aw*bw-ax*bx-ay*by-az*bz],qconj=q=>[-q[0],-q[1],-q[2],q[3]],qnorm=q=>{const n=Math.hypot(...q);return q.map(c=>c/n)};
const qrot=(q,v)=>{const t=mulS(cross(q,v),2),c=cross(q,t);return[v[0]+q[3]*t[0]+c[0],v[1]+q[3]*t[1]+c[1],v[2]+q[3]*t[2]+c[2]]};
const qlog=q=>{const s=len(q),k=q[3]<0?-1:1;return s<1e-9?mulS(q,2*k):mulS(q,2*Math.atan2(s,k*q[3])/s*k)},qexp=r=>{const a=len(r);return a<1e-12?[r[0]/2,r[1]/2,r[2]/2,1]:[...mulS(r,Math.sin(a/2)/a),Math.cos(a/2)]};
function fans(y){let f=WP.map((p,i)=>{let s=0;for(let k=0;k<6;k++)s+=y[k]>0?p[k]*y[k]:-WM[i][k]*y[k];return s});const m=Math.min(...f);let w=f.map(c=>KJ*Math.sqrt(c-m));if(w.filter(c=>c>1).length>=4){const top=[0,1,2,3,4,5,6,7].sort((a,b)=>w[b]-w[a]).slice(0,4);w=w.map((_,i)=>top.includes(i)?1:0)}else w=w.map(c=>Math.min(1,c));return w.map(c=>Math.min((c/KJ)**2,FMAX))}
class Rand{constructor(s){this.s=(s*2654435761)>>>0||1}u(){let t=this.s+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}n(){return Math.sqrt(-2*Math.log(1-this.u()))*Math.cos(2*Math.PI*this.u())}g(){if(!this.tab)this.tab=Float64Array.from({length:8192},()=>this.n());return this.tab[(this.i=(this.i|0)+1+(this.u()*3|0))&8191]}}
function makePushes(seed){const r=new Rand(seed+77),o=[];let t=4+r.u()*14;while(t<900){const strong=r.u()<.28,f=(strong?.115+.025*r.u():.01+.05*r.u())*(r.u()<.5?-1:1),d=strong?2+Math.floor(r.u()*4):3+Math.floor(r.u()*4),k=Math.floor(r.u()*3),v=[0,0,0];v[k]=f;o.push([t,t+d,v]);t+=d+6+r.u()*26}return o}
class Sim{
 constructor(o){Object.assign(this,{t:0,p:[...DOCK],v:[0,0,0],q:[0,0,0,1],w:[0,0,0],uq:[],user:null,cmd:null,navq:[],timers:[],nav:null,navcb:[],nextNav:0,judge:[],level:{},hits:0,hard:0,inWall:false,minc:9,track:[],calls:0,started:null,ended:null,events:[]});
  this.map=o.map;this.grid=o.grid;this.r=new Rand(o.seed||7);this.push=o.pushes||[];this.lateAt=o.late?o.late[0]:0;this.lateT=o.late?o.late[1]:0;this.log=o.log||(()=>{});this.onTrack=o.onTrack;this.k=0;
  this.cp={};for(const c of o.map.checkpoints)this.cp[c.checkpoint_id]={p:c.position,q:qnorm(c.attitude.quaternion),m:c.marker_pose.position};this.nav=this.read()}
 read(){const g=()=>this.r.g();return[this.t,this.p.map((c,i)=>c+g()*.0007+PB[i]),this.q,this.v.map((c,i)=>c+g()*.0013+VB[i]),this.w.map(c=>c+g()*.0013*.25)]}
 clear(p){const G=this.grid,x=(p[0]-G.o[0])/G.s,y=(p[1]-G.o[1])/G.s,z=(p[2]-G.o[2])/G.s,i=Math.max(0,Math.min(G.n[0]-2,Math.floor(x))),j=Math.max(0,Math.min(G.n[1]-2,Math.floor(y))),k=Math.max(0,Math.min(G.n[2]-2,Math.floor(z))),a=x-i,b=y-j,c=z-k;let s=0;for(let u=0;u<8;u++)s+=(u&4?a:1-a)*(u&2?b:1-b)*(u&1?c:1-c)*G.d[((i+(u>>2))*G.n[1]+j+(u>>1&1))*G.n[2]+k+(u&1)];return s*G.q+G.b}
 pilot(){const c=this.cmd;if(this.t-c.t0<=4.5)return[0,0,0,0,0,0];
  const lim=(u,L)=>1/(Math.abs(u[0])/L[0]+Math.abs(u[1])/L[1]+Math.abs(u[2])/L[2]+1e-9),FL=[.18,.099,.122],TL=[.0031,.0046,.0082];
  const inv=qconj(this.q);if(!c.dec){const u=sub(c.p,this.p),d=len(u)||1,r=qlog(qmul(c.q,inv)),a=len(r)||1;c.dec=Math.max(.0023,.35*lim(qrot(inv,mulS(u,1/d)),FL)/MASS);c.adec=Math.max(.014,.35*lim(qrot(inv,mulS(r,1/a)),TL)/.0145)}
  const e=sub(c.p,this.p),d=len(e),sp=d>1e-6?Math.min(.12,Math.sqrt(2*c.dec*Math.max(d-.003,0)),.6*d)/d:0,f=qrot(inv,[0,1,2].map(i=>MASS*1.2*(e[i]*sp-this.v[i])));
  const b=qrot(inv,qlog(qmul(c.q,inv))),th=len(b),wd=th>1e-6?Math.min(.8,Math.sqrt(2*c.adec*Math.max(th-.002,0)),1.2*th)/th:0;let tq=[0,1,2].map(i=>.0145*2.5*(b[i]*wd-this.w[i]));
  const use=(v,L)=>Math.abs(v[0])/L[0]+Math.abs(v[1])/L[1]+Math.abs(v[2])/L[2],ut=use(tq,TL);if(ut>1)tq=mulS(tq,1/ut);const uf=use(f,FL),room=Math.max(0,1-Math.min(1,ut)),k=uf>room?room/uf:1;
  if(d<.015&&th*DEG<1&&len(this.v)<.01){c.done=true;c.ok=true}return[...mulS(f,k),...tq]}
 step(){const t=this.t;while(this.uq.length&&this.uq[0][0]<=t)this.user=this.uq.shift()[1];
  let y=null;if(this.cmd&&!this.cmd.done)y=this.pilot();else if(this.user)y=this.user;
  if(y!==this.ly){this.ly=y;this.fan=y?fans(y):null}
  let ff=[0,0,0],tt=[0,0,0];if(this.fan)for(let i=0;i<8;i++){const a=Math.max(0,this.fan[i]*(1+.2*this.r.g())),F=mulS(VEC[i],a),T=cross(POS[i],F);for(let k=0;k<3;k++){ff[k]+=HFS*F[k];tt[k]+=T[k]}}
  const fw=qrot(this.q,ff);for(let i=0;i<3;i++)fw[i]+=BIAS[i];for(const d of this.push)if(d[0]<=t&&t<d[1])for(let i=0;i<3;i++)fw[i]+=d[2][i];
  for(let i=0;i<3;i++){this.v[i]+=fw[i]/MASS*DT;this.p[i]+=this.v[i]*DT;this.w[i]+=tt[i]/J[i]*DT}
  this.q=qnorm(qmul(this.q,qexp(mulS(this.w,DT))));if(this.k%2===0)this.wall();
  if(this.k%4===0){this.navq.push(this.read());while(this.navq.length&&this.navq[0][0]<t-NLAG)this.nav=this.navq.shift()}
  if(this.k%20===0){this.track.push([+t.toFixed(2),...this.p.map(c=>+c.toFixed(3)),...qrot(this.q,[1,0,0]).map(c=>+c.toFixed(2))])}
  this.k++;this.t+=DT}
 wall(){const c=this.clear(this.p);if(c<this.minc)this.minc=c;if(c>=RB){this.inWall=false;return}
  const h=.02,g=[0,1,2].map(i=>{const a=[...this.p],b=[...this.p];a[i]+=h;b[i]-=h;return this.clear(a)-this.clear(b)}),n=len(g)||1,u=mulS(g,1/n),vn=dot(this.v,u);
  if(vn<0){const jn=-1.3*vn,vt=sub(this.v,mulS(u,vn)),nt=len(vt);for(let i=0;i<3;i++)this.v[i]+=jn*u[i];let L=[0,0,0];if(nt>1e-6){const th=mulS(vt,1/nt),dv=Math.min(nt,.3*jn);for(let i=0;i<3;i++)this.v[i]-=dv*th[i];L=mulS(cross(u,th),RB*MASS*dv)}
   const rv=[this.r.g(),this.r.g(),this.r.g()],nr=len(rv);for(let i=0;i<3;i++)L[i]+=.03*MASS*jn*rv[i]/nr;const w=qrot(qconj(this.q),L);for(let i=0;i<3;i++)this.w[i]+=w[i]/J[i];
   if(!this.inWall&&this.t-(this.lastHit??-9)>1){this.hits++;this.events.push(['hit',+this.t.toFixed(1)]);this.log('SIM','touched the wall at '+(-vn*100).toFixed(1)+' cm/s')}this.lastHit=this.t}
  this.inWall=true;for(let i=0;i<3;i++)this.p[i]+=(RB-c)*u[i]}
 look(id){const c=this.cp[id],p=this.nav[1],q=qnorm(this.nav[2]),d=len(sub(p,c.p)),to=sub(c.m,p),va=mulS(to,1/len(to)),cam=qrot(q,[1,0,0]),cen=Math.acos(Math.max(-1,Math.min(1,dot(cam,va))))*DEG;
  const tw=([x,y,z,w])=>{const s=w<0?-1:1;return 2*Math.atan2(s*(x*va[0]+y*va[1]+z*va[2]),s*w)*DEG},r=tw(q)-tw(c.q),roll=Math.abs(((r+180)%360+360)%360-180);let lv=3;for(const[v,b]of[[d,[.1,.2,.3]],[cen,[10,20,30]],[roll,[10,20,30]]])lv=Math.min(lv,v<=b[0]?3:v<=b[1]?2:v<=b[2]?1:0);return[lv,d,cen,roll]}
 notify(id){const j={id,done:false,ok:false,lv:3,next:0};if(!this.cp[id]||this.started===null){j.at=this.t+.3;j.bad=1}else{const l=++this.calls===this.lateAt?this.lateT:0;if(l)this.log('SIM','(the judge starts looking late this time)');j.from=this.t+l;j.to=j.from+.78;j.at=j.from+.85}this.judge.push(j);return j}
 command(p,q){if(this.cmd)this.cmd.done=true;return this.cmd={p,q:qnorm(q),t0:this.t,done:false,ok:false}}
 stop(){if(this.cmd)this.cmd.done=true;return{done:true,ok:true}}
 wrench(a){this.uq.push([this.t+CDEL,a])}
 advance(s){const end=this.t+s;while(this.t<end-1e-9){this.step();
   if(this.t>=this.nextNav){this.nextNav+=.02;for(const c of this.navcb)c(this.nav)}
   for(const j of[...this.judge]){if(!j.bad&&this.t>=j.from&&this.t<=j.to&&this.t>=j.next){j.next=this.t+1/30;const l=this.look(j.id);if(l[0]<j.lv){j.lv=l[0];j.why=l}}
    if(this.t>=j.at){this.judge.splice(this.judge.indexOf(j),1);j.done=true;if(j.bad)j.lv=0;j.ok=j.lv>0;if(!j.bad)this.level[j.id]=j.lv;this.events.push(['cp',+this.t.toFixed(1),j.id,j.lv]);if(j.lv<3&&!j.bad)this.log('SIM',`cp ${j.id} got Lv${j.lv}: off ${(j.why[1]*100).toFixed(1)} cm, camera ${j.why[2].toFixed(1)} deg, roll ${j.why[3].toFixed(1)} deg`)}}
   for(const m of this.timers)if(m.on&&this.t>=m.next){m.next+=m.dt;m.cb()}
   if(this.onTrack&&this.k%2000===0)this.onTrack()}}
 finish(){this.ended=this.t;const g=this.map.goalpoint_id;if(g in this.level)this.level[g]=Math.min(this.level[g],this.look(g)[0])}
 result(){const ids=Object.keys(this.cp).map(Number),lv=ids.map(i=>this.level[i]||0),T=this.started===null?0:(this.ended??this.t)-this.started,all=lv.every(l=>l>0)&&this.ended!==null,pts=lv.reduce((s,l)=>s+[0,5,8,10][l],0)+(all?30:0);return{ids,lv,T:+T.toFixed(1),all,ended:this.ended!==null,score:+(pts*Math.max(0,2-T/300)*(this.ended!==null?1:0)).toFixed(1),hits:this.hits,near:+this.minc.toFixed(3)}}
}
if(typeof module!=='undefined')module.exports={Sim,makePushes};
