// Skating rules: movement, tricks, balance, combos. No drawing in here.
import{rails,collide,barHit,copingIn,wallNear,surf,inside,loc,wor,railAt,railNear,inPool,poolGrad,bowl,BX,BZ,LV,START}from'./park.js';
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},flat=(a,n)=>{const d=dot(a,n);return[a[0]-n[0]*d,a[1]-n[1]*d,a[2]-n[2]*d]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const rot=(v,k,t)=>{const c=Math.cos(t),s=Math.sin(t),x=cross(k,v),d=dot(k,v)*(1-c);return[0,1,2].map(i=>v[i]*c+x[i]*s+k[i]*d)};
// order: none, up, up-right, right, down-right, down, down-left, left, up-left.  [name, points, roll turns, yaw turns, pitch turns, seconds]
export const FLIPS=[['Kickflip',100,1,0,0,.38],['Impossible',200,0,0,1,.46],['Inward Heelflip',350,-1,-.5,0,.48],['Heelflip',100,-1,0,0,.38],['360 Shove-It',300,0,1,0,.46],['Pop Shove-It',100,0,.5,0,.34],['Varial Kickflip',300,1,.5,0,.46],['Kickflip',100,1,0,0,.38],['Hardflip',300,1,-.5,0,.46]];
export const GRABS=[['Indy',200],['Nosegrab',200],['Rocket Air',300],['Indy',200],['Stalefish',300],['Tailgrab',200],['Airwalk',350],['Melon',200],['Method',350]];
export const GRINDS=[['50-50',100,0,0],['Nosegrind',150,0,.3],['Crooked Grind',200,.45,.25],['Boardslide',150,1.57,0],['Smith Grind',200,-.35,-.2],['5-0 Grind',150,0,-.3],['Feeble Grind',200,.35,-.2],['Lipslide',200,-1.57,0],['Overcrook',200,-.45,.25]];
export const SPECIALS=[['Undertow',2200,3,1,0,.8],['Spring Tide',2600,0,2,1,.85],['Riptide',2400,-2,2,0,.8]];
export const LIPS=[['Axle Stall',250,0],['Nose Stall',350,1],['Rock to Fakie',300,1],['Axle Stall',250,0],['Tail Stall',350,-1],['Tail Stall',350,-1],['Tail Stall',350,-1],['Axle Stall',250,0],['Rock to Fakie',300,1]];
// each rider's own specials: two directions, a button, then the trick. Grab rows end with the pose to use.
export const MOVES=[
 [['L','R','flip',['Undertow',2200,3,1,0,.8]],['U','D','grab',['Lighthouse',2600,'Method']],['R','R','grind',['Harbour Wall',1200,.8,.42]]],
 [['U','D','flip',['Spring Tide',2600,0,2,1,.85]],['L','R','grab',['Gull Wing',2400,'Airwalk']],['D','U','grind',['Low Water',1250,-.6,-.42]]],
 [['R','L','flip',['Riptide',2400,-2,2,0,.8]],['D','U','grab',['Message in a Bottle',2700,'Rocket Air']],['L','L','grind',['Driftwood',1300,1.57,.3]]]];
export const STATS=['speed','ollie','air','spin','balance'];
export const GAPSETS=[[{n:'Slipway Gap',p:900,f:(a,b)=>a[2]<-9&&a[2]>-16&&b[2]<-9&&b[2]>-16&&((a[0]<5.5&&a[0]>0&&b[0]>10.4)||(a[0]>10.4&&a[0]<16&&b[0]<5.5))},
 {n:'Off the Sun Deck',p:700,f:(a,b)=>a[1]>1.5&&a[0]>24&&a[0]<27&&b[0]<21&&b[1]<.6},
 {n:'Over the Deep End',p:1800,pool:1,f:()=>true},{n:'Funbox Flyover',p:600,f:(a,b)=>Math.abs(a[2])<6&&Math.abs(b[2])<6&&((a[0]<6.2&&a[0]>2&&b[0]>12)||(a[0]>11.8&&a[0]<16&&b[0]<6))}],
[{n:'Over the Dry Dock',p:1800,pool:1,f:()=>true},{n:'Keel to Keel',p:700,f:(a,b)=>a[2]<-5.5&&a[2]>-13.5&&b[2]<-5.5&&b[2]>-13.5&&((a[0]>7&&a[0]<9.7&&b[0]>9.6&&b[0]<13)||(a[0]<12&&a[0]>9.3&&b[0]<9.4&&b[0]>6))},{n:'Off the Loading Deck',p:900,f:(a,b)=>a[1]>2.1&&a[0]>18.5&&a[0]<21.5&&b[0]<13.5&&b[1]<.5}],
[{n:'The Fish Steps',p:900,f:(a,b)=>a[1]>1.6&&Math.abs(a[0])<6&&a[2]<-8.4&&b[2]>-5.1&&b[1]<.4},{n:'Fountain Leap',p:1700,pool:1,f:()=>true},{n:'Van Vault',p:1300,f:(a,b)=>Math.abs(a[2]-12.5)<2.5&&Math.abs(b[2]-12.5)<3&&((a[0]>15&&a[0]<18&&b[0]>23.6)||(a[0]>23.8&&a[0]<27&&b[0]<18.2))}],
[{n:'Step Down',p:700,f:(a,b)=>a[0]>12.4&&a[0]<16&&a[1]>1&&b[0]<9&&b[1]<1.2},{n:'Bank Drop',p:1100,f:(a,b)=>a[1]>2.8&&a[2]>11.4&&a[2]<13&&b[2]<8&&b[1]<1.9},{n:'Weir Hop',p:800,f:(a,b)=>Math.abs(b[2])<5&&Math.abs(a[0]+20)<4.4&&a[1]>.3&&((a[0]>-20&&b[0]<-23)||(a[0]<-20&&b[0]>-17))}],
[{n:'Skylight Leap',p:800,f:(a,b)=>Math.abs(a[0]-2)<3.8&&Math.abs(a[2]-2.2)<3.8&&a[1]>.3&&(Math.abs(b[0]-2)>3.7||Math.abs(b[2]-2.2)>3.7)&&((a[0]-2)*(b[0]-2)+(a[2]-2.2)*(b[2]-2.2)<0)},{n:'Vent Vault',p:1100,f:(a,b)=>Math.abs(a[2]-9)<2&&Math.abs(b[2]-9)<2.6&&((a[0]>-6&&a[0]<-3.8&&b[0]>3.2)||(a[0]<5.8&&a[0]>3.6&&b[0]<-3))},{n:'Penthouse Drop',p:800,f:(a,b)=>a[1]>1.5&&a[0]>9&&b[1]<.2&&(b[0]<6||b[2]>-1.2)}],
[{n:'Track Leap',p:1500,f:(a,b)=>a[1]>1.3&&Math.abs(a[2])<6.4&&Math.abs(b[2])>3.6&&a[2]*b[2]<0},{n:'Trolley Hop',p:1100,f:(a,b)=>Math.abs(a[2])<2.4&&Math.abs(b[2])<2.6&&((a[0]>4&&a[0]<6.6&&b[0]>10.4)||(a[0]>10&&a[0]<12.6&&b[0]<6))},{n:'Ticket Hall Drop',p:900,f:(a,b)=>a[1]>3.1&&a[0]>33&&a[0]<37&&b[0]<28.5&&b[1]<1.3}],
[{n:'Truck Jump',p:2000,f:(a,b)=>Math.abs(a[2]-11)<3.4&&Math.abs(b[2]-11)<4&&((a[0]>28&&a[0]<33&&b[0]>41.5)||(a[0]>42&&a[0]<47&&b[0]<33.5))},{n:'Pit Crossing',p:2200,pool:1,f:()=>true},{n:'Terrace Drop',p:1000,f:(a,b)=>a[1]>3&&a[2]<-26.5&&b[2]>-23&&b[1]<1.4}],
[{n:'First Drop',p:900,f:(a,b)=>a[0]>-37&&a[0]<-33&&a[1]>10.3&&b[0]>-27},{n:'Middle Drop',p:1100,f:(a,b)=>a[0]>-3&&a[0]<1&&a[1]>6.6&&b[0]>7},{n:'Harbour Drop',p:1300,f:(a,b)=>a[0]>33&&a[0]<37&&a[1]>2.6&&b[0]>43}]];
export function dirIx(x,y){if(Math.hypot(x,y)<.45)return 0;return((Math.round(Math.atan2(x,y)/(Math.PI/4))+8)%8)+1}
export const PHYS={real:{G:12.5,cruise:8.9,crouch:11,push:8.6,olA:3.2,olB:1.7,vert:.5,grip:13.5,turn:2.85,spin:5.6,snap:.8,drag:.045,rail:.55,ledge:1.5,minG:1.2,hard:15},arcade:{G:18,cruise:11,crouch:13.5,push:7.5,olA:5.2,olB:3,vert:.52,grip:99,turn:2.5,spin:5.8,snap:1.15,drag:.05,rail:.3,ledge:.3,minG:3.5,hard:19}};
export function makeSim(ev=()=>{}){let Y=PHYS.real,G=Y.G,real=true;
const g={p:[-2,0,8],v:[0,0,0],f:[0,0,1],n:[0,1,0],sw:false,st:'ground',t:0,charge:0,pushing:false,flip:null,grab:null,grind:null,man:null,bal:0,bv:0,vert:null,spin:0,air:0,
 score:0,special:0,best:0,combo:null,grace:0,bailT:0,safe:[-2,0,8],safeF:[0,0,1],landT:9,used:{},tap:[],stats:{grind:0},inp:{x:0,y:0,ollie:0,flip:0,grab:0,grind:0,man:0,rev:0,nollie:0,spin:0},buf:{},stat:{speed:1,ollie:1,air:1,spin:1,balance:1},rider:0,lean:0,spinV:0,pushPh:0,hit:0,sl:[0,0,0],dirs:[],lip:null,wall:null};
g.setMode=m=>{Y=PHYS[m]||PHYS.real;G=Y.G;real=Y!==PHYS.arcade};let lastDir=0,last={},railCd=0,lastRail=null,railT=0,wallCd=0,launch=null,overPool=false,hadY=0,seed=1;
const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647-.5;
g.reset=(p=[-2,0,8],f=[0,0,1])=>{Object.assign(g,{p:[...p],v:f.map(q=>q*4),f:[...f],n:[0,1,0],sw:false,st:'ground',flip:null,grab:null,grind:null,man:null,vert:null,lip:null,wall:null,xf:null,spin:0,combo:null,grace:0,charge:0,dirs:[],sl:[0,0,0],pend:0,lean:0,spinV:0,pushOn:true});g.safe=[...p];g.safeF=[...f];last={...g.inp}};
g.newRun=()=>{g.score=0;g.special=0;g.best=0;g.used={};g.reset(START.p,START.f)};
function trick(name,pts,mult=1){if(!g.combo)g.combo={list:[],base:0,mult:0};const c=g.combo,k=g.used[name]||0;g.used[name]=k+1;const q=Math.round(pts*Math.max(.25,1-.15*k));c.base+=q;c.mult+=mult;c.list.push(name);ev('trick',name)}
g.trick=trick;
function bank(){const c=g.combo;if(!c)return;g.combo=null;g.used={};const s=Math.round(c.base*c.mult);if(s<=0)return;g.score+=s;g.best=Math.max(g.best,s);g.special=Math.min(1,g.special+s/9000);ev('land',{s,c})}
g.bank=bank;
function bail(why){if(g.st=='bail')return;const c=g.combo;g.combo=null;g.used={};g.special=0;g.st='bail';g.bailT=real?2.3:1.5;g.flip=g.grab=g.grind=g.man=g.vert=g.xf=null;ev('bail',{c,why})}
g.bail=bail;
const recent=(b,t)=>g.t-(g.buf[b]??-9)<t;
function special(b){if(g.special<1)return null;const d=g.dirs.filter(q=>g.t-q.t<.75).slice(-2);if(d.length<2)return null;for(const m of MOVES[g.rider])if(m[2]==b&&m[0]==d[0].d&&m[1]==d[1].d){g.dirs=[];return m[3]}return null}
const baseY=()=>{const q=surf(g.p[0],g.p[2]).p;return q===bowl?-bowl.D:q?.y||0};
function lipPop(a){const m=real?Math.sqrt(2*G*3.1*g.stat.air):99;g.v[1]=Math.max(g.v[1],Math.min(g.v[1]+a,m))}
function toAir(vert){g.xf=null;g.st='air';g.air=0;g.spin=0;g.vert=vert||null;g.man=null;launch=[...g.p];overPool=false}
function ollie(b=1){let j=(Y.olA+Y.olB*Math.min(1,g.charge/.45))*b*g.stat.ollie;g.charge=0;ev('ollie');if(g.st=='ground'){const u=g.dirs.filter(q=>q.d=='U'&&g.t-q.t<.55).length;if(u>1){trick('Boneless',250);j*=1.2;g.plant=g.t;g.dirs=[]}else if(u==1&&g.t-g.dirs[g.dirs.length-1].t<.25){trick('No Comply',100);g.plant=g.t}else if(g.inp.nollie){trick('Nollie',100);g.nol=g.t}}return j}
function startLip(q,a){const w=copingIn(q.r,a.p),T=LIPS[dirIx(g.inp.x,g.inp.y)];g.st='lip';g.lip={w,T,t:0,at:a.p,off:g.p.map((k,i)=>k-a.p[i])};g.v=[0,0,0];g.vert=null;g.flip=g.grab=null;g.pend=0;launch=null;spinScore();g.n=nrm([w[0]*.25,1,w[2]*.25]);g.f=nrm(flat(T[2]?w.map(k=>-k*T[2]):a.d,g.n));g.bal=rnd()*.12;g.bv=0;trick(T[0],T[1]);ev('grind')}
function lipStep(dt,rel){const L=g.lip,I=g.inp;L.t+=dt;L.off=L.off.map(k=>k*Math.exp(-15*dt));g.p=L.at.map((k,i)=>k+L.off[i]);g.combo.base+=dt*420;g.stats.lip=Math.max(g.stats.lip||0,L.t);if(balance(dt,I.x,.8+L.t*.16))return bail('Lost the stall');if(!rel&&(I.grind||L.t<.3))return;
 const w=L.w;g.lip=null;railCd=.35;if(I.y>.6||recent('nollie',.3)){g.p=g.p.map((q,i)=>q-w[i]*.3);g.p[1]+=.05;g.v=[-w[0]*2.6,1.8,-w[2]*2.6];g.n=nrm([w[0]*.2,1,w[2]*.2]);g.f=nrm(flat(w.map(k=>-k),g.n));g.buf.nollie=-9;toAir();launch=null;return}g.p=g.p.map((q,i)=>q+w[i]*.16);g.p[1]+=.05;g.v=[0,rel?ollie(.8):.4,0];g.n=nrm([w[0]*.97,.24,w[2]*.97]);g.f=nrm(flat([0,1,0],g.n));const pr=surf(g.p[0],g.p[2]).p;toAir({p:pr,w,b:true})}
// time left in the air before dropping back to height y
const fallT=(v,h)=>(v+Math.sqrt(Math.max(0,v*v+2*G*Math.max(0,h))))/G;
const lipY=V=>V.p===bowl?0:V.p?V.p.y+V.p.h:g.p[1];
// Leave a ramp from the air: drift back over the lip and set down on the deck, level.
function leave(){if(g.vert.p!==bowl&&twin(g.vert))return transfer();const V=g.vert,w=V.w,pool=V.p===bowl,h=g.p[1]-lipY(V);if(!V.p)return false;let T=fallT(g.v[1],h);if(T<.42){if(h<-.05||g.v[1]<-6)return false;g.v[1]=Math.max(g.v[1],2.4);T=fallT(g.v[1],h)}
 const deck=pool?2.2:Math.max(.7,Math.min(1.7,(V.p.L-V.p.lip)*.62)),out=Math.max((deck+.16)/T,pool?3:.8),d=dot(g.v,w);g.v=g.v.map((q,i)=>i==1?q:q-w[i]*(d+out));g.vert=null;g.xf=null;g.buf.nollie=g.buf.rev=-9;g.out=g.t;ev('leave');return true}
// A second ramp back to back with this one, close enough to come down
function twin(V){const w=V.w;for(const d of[.3,.6,1,1.5,2.1]){const x=g.p[0]-w[0]*(.16+d),z=g.p[2]-w[2]*(.16+d),q=surf(x,z).p;if(!q||q===V.p)continue;if(q===bowl){const[a,b]=poolGrad(x,z),k=inPool(x,z);return{p:bowl,w:[a,0,b],x:x+a*(.16-k),z:z+b*(.16-k)}}if(q.t!='quarter'||-(q.ux*w[0]+q.uz*w[2])>-.7)continue;const v=loc(q,x,z)[1],[X,Z]=wor(q,q.lip-.16,cl(v,-q.w/2+.1,q.w/2-.1));if(Math.abs(q.y+q.h-lipY(V))<1.6)return{p:q,w:[-q.ux,0,-q.uz],x:X,z:Z}}return null}
// Carry the rider across to another lip, turning the board over to face down it
function carry(N,T,name,pts){const n1=nrm([N.w[0]*.97,.24,N.w[2]*.97]),ax=cross(g.n,n1),l=len(ax);if(l<1e-3)return false;const a=ax.map(q=>q/l),tn=nrm([-N.w[2],0,N.w[0]]),k=dot(g.v,tn);
 g.xf={t:0,T,k:0,dx:N.x-g.p[0],dz:N.z-g.p[2],tv:tn.map(q=>q*k),a,ang:Math.acos(cl(dot(g.n,n1),-1,1)),n1};g.v=[0,g.v[1],0];g.vert={p:N.p,w:N.w,b:true};g.buf.rev=g.buf.nollie=-9;trick(name,pts);ev('transfer');return true}
function transfer(){const N=twin(g.vert);if(!N)return false;const h=g.p[1]-lipY(N);g.v[1]=Math.max(g.v[1],3.4);const T=fallT(g.v[1],h);return carry(N,Math.min(.75,T*.8),'Transfer',250)}
// From open air, drop into the nearest ramp or bowl
function acid(){let b=null,bd=2.1;const hv=nrm([g.v[0],0,g.v[2]]);for(const r of rails){if(r.kind!='coping')continue;const n=r.pts.length;for(let i=0;i<n-(r.closed?0:1);i++){const a=r.pts[i],c=r.pts[(i+1)%n],dx=c[0]-a[0],dz=c[2]-a[2],l=dx*dx+dz*dz,t=cl(((g.p[0]-a[0])*dx+(g.p[2]-a[2])*dz)/l,0,1),x=a[0]+dx*t,z=a[2]+dz*t;if(a[1]>g.p[1]-.1||g.p[1]-a[1]>7)continue;const ex=x-g.p[0],ez=z-g.p[2],d=Math.hypot(ex,ez)*(ex*hv[0]+ez*hv[2]<-.3?1.6:1);if(d<bd){bd=d;b={r,x,y:a[1],z}}}}
 if(!b)return false;const w=copingIn(b.r,[b.x,b.y,b.z]),q=surf(b.x+w[0]*.3,b.z+w[2]*.3).p;if(q!==bowl&&q?.t!='quarter')return false;const h=g.p[1]-b.y,sp=Math.hypot(g.v[0],g.v[2]);let T=fallT(g.v[1],h);if(T<.34){g.v[1]=Math.max(g.v[1],1.9);T=fallT(g.v[1],h)}
 if(!carry({p:q,w,x:b.x+w[0]*.16,z:b.z+w[2]*.16},Math.min(.55,T*.85),'Acid Drop',250))return false;g.xf.boost=sp*.55;return true}
function slide(o){g.sl=g.sl.map((k,i)=>k+o[i]-g.p[i])}
function startWall(q){const w=q.w,d=dot(g.v,w);g.v=g.v.map((k,i)=>k-w[i]*d);const h=Math.hypot(g.v[0],g.v[2]);if(h<4)return false;spinScore();g.v[1]=cl(g.v[1],1.2,4.5);{const o=g.p;g.p=o.map((k,i)=>k-w[i]*(q.d+q.off-.03));slide(o)}g.st='wall';g.wall={w,top:q.top,off:q.off,id:q.id,t:0};g.flip=g.grab=null;g.vert=null;trick('Wallride',200);ev('grind');return true}
function wallStep(dt,rel){const W=g.wall,w=W.w;W.t+=dt;g.combo.base+=dt*300;g.v[1]-=G*.42*dt;const o=g.p;g.p=o.map((q,i)=>q+g.v[i]*dt);let blk=false;{const c=surf(g.p[0]+w[0]*(W.off+.12),g.p[2]+w[2]*(W.off+.12));if(c.h>g.p[1]+.02){blk=c.h-o[1]>.3;if(blk){g.p=o;g.v=[-g.v[0]*.4,g.v[1],-g.v[2]*.4]}}}g.n=nrm([w[0],.12,w[2]]);g.f=nrm(flat(g.v,g.n));
 const near=wallNear(...g.p.map((q,i)=>q+w[i]*(W.off+.05)),.4),s=surf(g.p[0]+w[0]*(W.off+.1),g.p[2]+w[2]*(W.off+.1)),off=(a,b)=>{const o0=g.p;g.p=g.p.map((q,i)=>q+w[i]*(W.off+.32));{const c=collide(g.p[0],g.p[1],g.p[2],BR,.1);if(c){g.p[0]=cl(c.x,-BX,BX);g.p[2]=cl(c.z,-BZ,BZ)}const h=surf(g.p[0],g.p[2]).h;if(g.p[1]<h)g.p[1]=h+.02}slide(o0);g.v=g.v.map((q,i)=>q+w[i]*a);if(b)g.v[1]=b;g.wall=null;wallCd=.5;g.buf.grind=-9;toAir();launch=null;g.f=nrm(flat(g.v,g.n))};
 if(rel){const j=ollie(.95);off(4.2,j);trick('Wallie',150);ev('wallie');return}if(blk||W.t>1.5||!near||near.id!==W.id||g.p[1]<s.h+.05)off(1.6)}
function startGrind(q){const a=railAt(q.r,q.d);if(q.r.kind=='coping'&&Math.abs(dot(nrm(g.v),a.d))<.32)return startLip(q,a);const s=dot(g.v,a.d),sp=real?Math.max(Math.abs(s),len(g.v)*.6,2.6):Math.max(Math.abs(s),len(g.v)*.8,5);if(g.vert==null&&g.st=='air')spinScore();
 const cs=nrm(g.v),side=Math.abs(dot([cs[0],0,cs[2]],nrm([a.d[0],0,a.d[2]])));let ix=dirIx(g.inp.x,g.inp.y);if(!ix&&side<.5)ix=3;const X=special('grind'),T=X||GRINDS[ix];if(X)ev('special',X[0]);
 g.grind={r:q.r,d:q.d,dir:s>=0?1:-1,s:Math.min(sp,14),T,len:0};g.st='grind';g.flip=g.grab=null;g.vert=null;g.grind.off=g.p.map((k,i)=>k-a.p[i]);g.bal=rnd()*.12;g.bv=0;g.f=a.d.map(k=>k*g.grind.dir);g.n=nrm(flat([0,1,0],g.f));
 checkGap(g.p);trick(T[0],T[1]);railT=0;ev('grind')}
function spinScore(){const k=Math.floor((Math.abs(g.spin)*180/Math.PI+40)/180);if(k>0&&(g.combo||k>1)){trick(k*180+'°',k*150,1)}g.spin=0}
function checkGap(to){if(!launch)return;for(const q of GAPSETS[LV]){if(q.pool){if(overPool&&inPool(launch[0],launch[2])<0&&inPool(to[0],to[2])<0&&Math.hypot(to[0]-launch[0],to[2]-launch[2])>6){trick(q.n,q.p);ev('gap',q.n)}}else if(q.f(launch,to)){trick(q.n,q.p);ev('gap',q.n)}}launch=null}
function land(s){g.xf=null;g.sl[1]=cl(g.sl[1],-.3,.3);g.pend=0;const n=[s.x,s.y,s.z],vn=dot(g.v,n),wasV=g.vert,sp0=len(g.v);
 if(g.flip&&g.flip.t/g.flip.T[5]<(real?.74:.86))return bail('Board still flipping');if(g.grab&&g.air>.25&&g.inp.grab&&g.grab.t>.15)return bail('Let go of the grab before landing');
 g.hit=-vn;if(-vn>Y.hard)return bail('Too hard a landing');
 let v=flat(g.v,n);if(wasV||s.y<.6){const l=len(v)||1,k=(wasV?sp0*.97:sp0*.55+l*.42)/l;v=v.map(q=>q*k)}
 const vd=len(v),f=nrm(flat(g.f,n));if(vd>1.5){const c=dot(f,v)/vd;const calm=Math.abs(g.spin)<.6;if(Math.abs(c)<.5&&!calm)return bail('Landed sideways');if(real&&!calm){const k=.55+.45*Math.sqrt(Math.min(1,Math.abs(c)*1.04));v=v.map(q=>q*k*(1-Math.min(.12,Math.max(0,-vn-3)*.014)))}if(c<0)g.sw=!g.sw}
 spinScore();g.spinV=0;g.flip=g.grab=null;g.vert=null;g.v=v;g.n=n;g.f=vd>.3?nrm(v):f;g.st='ground';g.landT=0;g.vland=!!wasV;checkGap(g.p);ev('touch',-vn);
 g.grace=wasV?.38:.14;if(recent('man',.45))startMan()}
function startMan(){if(g.man||g.st!='ground')return;g.man={s:g.inp.y>0?-1:1,t:0};g.bal=rnd()*.15;g.bv=0;trick(g.man.s>0?'Manual':'Nose Manual',100)}
function balance(dt,inp,k){k/=g.stat.balance;g.bv+=(g.bal*2*k+rnd()*4*k+inp*4.2)*dt;g.bv*=1-1.6*dt;g.bal+=g.bv*dt;return Math.abs(g.bal)>1}
g.step=dt=>{const I=g.inp;g.t+=dt;{const e=Math.exp(-13*dt);g.sl=g.sl.map(k=>k*e)}for(const k of['ollie','flip','grab','grind','man','rev','nollie'])if(I[k]&&!last[k])g.buf[k]=g.t;
 const dn=Math.hypot(I.x,I.y)<.6?0:Math.abs(I.x)>Math.abs(I.y)?(I.x>0?'R':'L'):(I.y>0?'U':'D');if(dn&&dn!=lastDir)g.dirs.push({d:dn,t:g.t})&&g.dirs.length>4&&g.dirs.shift();lastDir=dn;
 const yd=I.y>.6?1:I.y<-.6?-1:0;if(yd&&yd!=hadY){if(g.tapD==-yd&&g.t-g.tapT<.32)g.buf.man=g.t;g.tapD=yd;g.tapT=g.t}hadY=yd;
 const rel=last.ollie&&!I.ollie;if(rel)g.relT=g.t;if(I.ollie)g.charge+=dt;else if(!rel)g.charge=0;railCd-=dt;wallCd-=dt;g.landT+=dt;g.pushing=false;
 if(g.st=='bail'){g.bailT-=dt;if(I.ollie&&!last.ollie&&g.bailT<(real?1.5:1.2))g.bailT-=.22;g.v[1]-=G*dt;for(let i=0;i<3;i++)g.p[i]+=g.v[i]*dt;g.p[0]=cl(g.p[0],-BX,BX);g.p[2]=cl(g.p[2],-BZ,BZ);const c=collide(g.p[0],g.p[1],g.p[2],.3,.25);if(c){g.p[0]=c.x;g.p[2]=c.z;const d=g.v[0]*c.nx+g.v[2]*c.nz;if(d<0){g.v[0]-=c.nx*d*1.2;g.v[2]-=c.nz*d*1.2}}const s=surf(g.p[0],g.p[2]);if(g.p[1]<s.h){g.p[1]=s.h;g.v=[g.v[0]*(1-3*dt),Math.abs(g.v[1])>2?-g.v[1]*.25:0,g.v[2]*(1-3*dt)]}
  if(g.bailT<=0){const p=g.safe,f=g.safeF;g.reset(p,f);ev('respawn')}}
 else if(g.st=='grind')grindStep(dt,rel);else if(g.st=='lip')lipStep(dt,rel);else if(g.st=='wall')wallStep(dt,rel);else for(let i=0;i<2;i++){if(g.st=='ground')ground(dt/2,rel&&i==0);else if(g.st=='air')airStep(dt/2)}
 if(g.combo&&g.st=='ground'&&!g.man){g.grace-=dt;if(g.grace<=0)bank()}
 last={...I}};
const BR=.28; // body radius
function wall(o,nx){ // moves nx out of anything solid; true if something was touched
 let hitAny=false;
 if(Math.abs(nx[0])>BX||Math.abs(nx[2])>BZ){const w=Math.abs(nx[0])>BX?[-Math.sign(nx[0]),0,0]:[0,0,-Math.sign(nx[2])];nx[0]=cl(nx[0],-BX,BX);nx[2]=cl(nx[2],-BZ,BZ);if(hit(w,9))return true;hitAny=true}
 const air=g.st=='air',c=collide(nx[0],Math.max(o[1],nx[1]),nx[2],BR,air?.22:.14,1.6,o);
 if(c){nx[0]=cl(c.x,-BX,BX);nx[2]=cl(c.z,-BZ,BZ);if(hit([c.nx,0,c.nz],c.top-o[1]))return true;hitAny=true}
 if(!(I_().grind||recent('grind',.35))&&!g.vert){const b=barHit(nx[0],nx[1],nx[2],.2,air?(g.v[1]>2.2?.38:.12):.2,1.35);if(b){let ex=o[0]-b.x,ez=o[2]-b.z,sd=ex*-b.tz+ez*b.tx;const s=sd<0?-1:1,w=[-b.tz*s,0,b.tx*s];nx[0]=b.x+w[0]*.21+(nx[0]-b.x)*Math.abs(b.tx)*0+b.tx*((nx[0]-b.x)*b.tx+(nx[2]-b.z)*b.tz);nx[2]=b.z+w[2]*.21+b.tz*((nx[0]-b.x-w[0]*.21)*0+((nx[2]-b.z)*b.tz));if(hit(w,b.top-o[1],1))return true;hitAny=true}}
 return hitAny}
const I_=()=>g.inp;
// Bounce, scrape along, or fall. tall is how high the thing stands above the wheels.
function hit(w,tall,bar){const d=dot(g.v,w);if(d>=0)return false;const into=-d,sp=len(g.v);
 if(real&&into>(bar?4.2:tall<.75?5:7.2)&&into>sp*.55&&!g.vert){g.v=g.v.map((q,i)=>(q-w[i]*d*(tall<1?.55:1.12))*(tall<1?.8:.5));bail(bar?'Clipped the rail':tall<.75?'Hung up on the ledge':'Hit the wall');ev('bump',into);return true}
 const e=real?.12:.35,f=real?Math.min(.35,.05*into):0;g.v=g.v.map((q,i)=>(q-w[i]*d*(1+e))*(i==1?1:1-f*.5));if(into>1.6&&g.t-(g.bmpT||0)>.12){g.bmpT=g.t;ev('bump',into)}
 const h=[g.v[0],0,g.v[2]];if(g.st=='ground'){if(len(h)>.9)g.f=nrm(flat(h,g.n));else{const t=g.f.map((q,i)=>q-w[i]*dot(g.f,w)),l=len(t);g.f=nrm(flat(l>.12?t.map((q,i)=>q/l+w[i]*.45):w,g.n));g.v=g.f.map(q=>q*1.1)}}if(into>5&&g.man){bail('Hit a wall');return true}return false}
function ground(dt,rel){const I=g.inp;let n=g.n,sp=len(g.v);
 const gt=flat([0,-G,0],n);g.v=g.v.map((q,i)=>q+gt[i]*dt);
 g.lean+=((g.man?I.x*.4:I.x)-g.lean)*Math.min(1,(real?10:30)*dt);const cruise=(I.ollie?Y.crouch:Y.cruise)*g.stat.speed;if(!g.man){if(I.y<-.6&&!I.ollie&&Math.abs(I.x)<.6&&g.landT>.5&&n[1]>.9){const k=Math.max(0,1-2.6*dt);g.v=g.v.map(q=>q*k)}else if(n[1]>.85&&sp<cruise){if(real){if(sp<cruise*.84)g.pushOn=true;if(I.ollie){const a=2.6*dt;g.v=g.v.map((q,i)=>q+g.f[i]*a)}else if(g.pushOn&&g.landT>.25){g.pushing=true;g.pushPh+=dt*6.9;const a=Y.push*Math.max(0,Math.sin(g.pushPh))*dt;g.v=g.v.map((q,i)=>q+g.f[i]*a)}}else{g.pushing=!I.ollie&&sp<10;g.pushPh+=dt*6.9;const a=(I.ollie?6:7.5)*dt;g.v=g.v.map((q,i)=>q+g.f[i]*a)}}else if(I.ollie&&n[1]<.9&&(real?sp*sp/2+G*(g.p[1]-baseY())<Y.crouch**2*.54*g.stat.speed**2:sp<17*g.stat.speed)){g.v=g.v.map(q=>q*(1+(real?.55:.35)*dt))}}
 if(I.y>.6&&!g.man&&n[1]<.985&&surf(g.p[0],g.p[2]).p===bowl){const need=Math.sqrt(2*G*Math.max(0,-g.p[1])+9);if(g.v[1]>-1.2){const u=nrm([-n[0]*n[1],1-n[1]*n[1],-n[2]*n[1]]),d=g.v.map(q=>q/Math.max(sp,.01)),up=dot(d,u),a=sp<need?15*dt:0,k=Math.abs(I.x)<.3&&up<.97?Math.min(1,3.2*dt):0;let v=g.v.map((q,i)=>q+(sp<1.2||up<.5?u[i]:d[i])*a);if(k){const l=len(v),w=v.map((q,i)=>q+u[i]*l*k);const m=l/(len(w)||1);v=w.map(q=>q*m)}g.v=v}}
 if(sp>=cruise*.97&&Math.sin(g.pushPh)<.1){g.pushOn=false}g.v=g.v.map(q=>q*(1-(sp>14?.25:Y.drag)*dt));
 const hard=I.y<-.5&&!g.man,tr=Math.min((g.man?1.1:hard?Y.turn*1.45:Y.turn)*(n[1]>.5?1:.6),Y.grip*(hard?1.7:1)/Math.max(1,sp)),L=g.lean;if(Math.abs(L)>.03){g.v=rot(g.v,n,-L*tr*dt);if(real&&hard&&sp>3)g.v=g.v.map(q=>q*(1-Math.abs(L)*1.15*dt));if(sp<1)g.f=rot(g.f,n,-L*tr*dt)}
 sp=len(g.v);if(sp>.4){const d=g.v.map(q=>q/sp);if(dot(d,g.f)<-.2)g.sw=!g.sw;g.f=d}
 if(g.man){g.man.t+=dt;g.combo&&(g.combo.base+=dt*160);const inp=-(I.y)*g.man.s;if(balance(dt,cl(inp,-1,1),.75+g.man.t*.1))return bail('Lost the manual');if(n[1]<.72)g.man=null;if(sp<1.2){g.man=null;g.grace=.1}}
 else if(recent('man',.1)&&n[1]>.75)startMan();
 if(g.combo&&g.vland&&g.landT<.38&&recent('rev',.4)){g.vland=false;g.buf.rev=-9;trick('Revert',100);g.sw=!g.sw;g.grace=.5;g.revT=g.t;ev('revert');if(recent('man',.5))startMan()}
 if(rel||(recent('ollie',.05)&&false)){const q0=surf(...[g.p[0],g.p[2]]).p,steep=n[1]<.8&&g.v[1]>1&&(q0===bowl||q0?.t=='quarter'),j=ollie();if(steep)g.pend=j*Y.vert*g.stat.air;else{const up=[n[0]*.35,1,n[2]*.35];g.v=g.v.map((q,i)=>q+up[i]*j);if(g.v[1]<j*.8)g.v[1]=j*.8;g.p[1]+=.03;toAir();return}}
 const o=g.p,nx=o.map((q,i)=>q+g.v[i]*dt);if(wall(o,nx)){g.p=nx;if(g.st=='bail')return;const s=surf(nx[0],nx[2]);if(nx[1]-s.h>.3){toAir();return}g.p[1]=s.h;g.n=[s.x,s.y,s.z];g.v=flat(g.v,g.n);return}
 let s=surf(nx[0],nx[2]),nn=[s.x,s.y,s.z],vn=dot(g.v,nn);
 const spine=s.p?.t=='quarter'&&n[0]*nn[0]+n[2]*nn[2]<-.5;if(n[1]<.42&&g.v[1]>0&&(nn[1]>.9||spine)){ // over the lip
  if((g.inp.grind||recent('grind',.3))&&railCd<0){const q=railNear(...o,1.2);if(q){g.p=nx;return startGrind(q)}}
  const h=Math.hypot(n[0],n[2]),w=[n[0]/h,0,n[2]/h];g.p=nx;
  if((I.y>.6||recent('nollie',.25))&&surf(o[0],o[2]).p===bowl){const pr=bowl,b=!!g.pend;g.p=nx.map((q,i)=>i==1?q+.02:q+w[i]*.16);g.v=g.v.map((q,i)=>i==1?Math.max(q,3):q);lipPop(g.pend||0);toAir({p:pr,w,b:true});g.pend=0;g.vn=n;leave();return}
  if(g.inp.rev){const pr=surf(o[0]+w[0]*.06,o[2]+w[2]*.06).p,v0=g.v,p0=g.p;g.vert={p:pr,w};if(twin(g.vert)&&pr){g.p=nx.map((q,i)=>i==1?q:q+w[i]*.16);const out=dot(g.v,w);g.v=g.v.map((q,i)=>i==1?Math.hypot(q,out):q-w[i]*out);lipPop(g.pend||0);g.pend=0;toAir({p:pr,w,b:true});if(transfer())return}g.vert=null;g.v=v0;g.p=p0;g.v=g.v.map((q,i)=>i==1?Math.max(q,5):q*.6-w[i]*5);g.p[1]+=.05;toAir();return}
  const pr=surf(o[0]+w[0]*.06,o[2]+w[2]*.06).p;const out=dot(g.v,w);g.v=g.v.map((q,i)=>i==1?Math.hypot(q,out):q-w[i]*out);
  g.p=nx.map((q,i)=>i==1?q:q+w[i]*.16);lipPop(g.pend||0);toAir({p:pr,w,b:!!g.pend});g.pend=0;g.vn=n;ev('vert');return}
 if(vn>1&&nx[1]>s.h-.02||nx[1]-s.h>.35){g.p=nx;toAir();return}
 const sp1=len(g.v);let v=flat(g.v,nn);const l=len(v)||1;if(l/sp1>.55)v=v.map(q=>q*sp1/l);g.v=v;
 const gap=(nx[1]-s.h)*nn[1];g.p=[nx[0]-nn[0]*gap,0,nx[2]-nn[2]*gap];s=surf(g.p[0],g.p[2]);if(Math.abs(s.h-nx[1])>.6){g.p[0]=nx[0];g.p[2]=nx[2];s=surf(nx[0],nx[2])}g.p[1]=s.h;g.n=[s.x,s.y,s.z];g.f=nrm(flat(g.f,g.n));
 if((!s.p||(s.p!==bowl&&s.y>.985&&(s.p.t=='box'||s.p.t=='wedge')&&(s.p.w>8&&s.p.L>5)))&&g.landT>.6&&Math.abs(g.p[0])<BX-3&&Math.abs(g.p[2])<BZ-3&&inPool(g.p[0],g.p[2])<-1&&!collide(g.p[0],g.p[1],g.p[2],1,.2)){g.safe=[...g.p];g.safeF=nrm([g.f[0],0,g.f[2]])}}
function airStep(dt){const I=g.inp;g.air+=dt;g.v[1]-=G*dt;if(g.relT===g.t&&g.vert&&!g.vert.b&&g.air<.18){g.vert.b=true;lipPop(ollie()*Y.vert*g.stat.air)}
 const sx=cl(I.x+(I.spin||0),-1,1),sr=(real?(g.grab?6.4:Y.spin):(g.grab?4.6:5.8))*g.stat.spin,tv=Math.abs(sx)>.25?-sx*sr:0;g.spinV+=(tv-g.spinV)*(real?Math.min(1,(tv?8:4.5)*dt):1);if(Math.abs(g.spinV)>.05){const a=g.spinV*dt;g.spin+=a;g.f=rot(g.f,g.n,a)}
 if(!g.vert){const k=Math.min(1,5*dt);g.n=nrm(g.n.map((q,i)=>q+((i==1?1:0)-q)*k));g.f=nrm(flat(g.f,g.n))}
 // tricks
 if(g.flip){g.flip.t+=dt;if(recent('grab',.12)&&g.special>=1&&g.flip.t<.15&&!g.flip.S){const T=SPECIALS[Math.floor(Math.abs(I.x)>.4?2:I.y>.4?1:0)];g.combo.list.pop();g.combo.base-=g.flip.pts;g.combo.mult--;g.flip={T,t:0,S:1};g.buf.grab=-9;trick(T[0],T[1]);ev('special',T[0])}else if(!g.flip.S&&(g.flip.c||1)<3&&g.flip.t>.09&&recent('flip',.05)&&dirIx(I.x,I.y)==g.flip.ix){const F=g.flip,B=F.B||F.T,c=(F.c||1)+1,ez=x=>x*x*(3-2*x),T=[(c==2?'Double ':'Triple ')+B[0],B[1]*c,B[2]*c,B[3]*c,B[4]*c,B[5]*(1+.62*(c-1))];const at=(F.c||1)*ez(F.t/F.T[5])/c;let lo=0,hi=1;for(let i=0;i<20;i++){const m=(lo+hi)/2;ez(m)<at?lo=m:hi=m}g.buf.flip=-9;g.combo.list.pop();g.combo.base-=F.pts;g.combo.mult--;const b=g.combo.base;trick(T[0],T[1]);g.flip={T,B,c,ix:F.ix,t:lo*T[5],pts:g.combo.base-b}}
  else if(g.flip.t>=g.flip.T[5])g.flip=null}
 if(!g.flip&&!g.grab){if(recent('flip',.18)){g.buf.flip=-9;const X=special('flip'),ix=dirIx(I.x,I.y),T=X||FLIPS[ix];const b=g.combo?.base||0;trick(T[0],T[1]);g.flip={T,ix,t:0,pts:g.combo.base-b,S:X?1:0};if(X)ev('special',X[0])}
  else if(recent('grab',.18)&&g.air>.06){g.buf.grab=-9;const X=special('grab'),i=dirIx(I.x,I.y),T=X||GRABS[i];trick(T[0],T[1]);if(X)ev('special',X[0]);g.grab={T,i,t:0}}}
 if(g.grab){g.grab.t+=dt;g.combo&&(g.combo.base+=dt*420);if(!I.grab&&g.grab.t>.18)g.grab=null}

 if(!g.xf){if(g.vert&&(recent('nollie',.12)||(recent('rev',.12)&&g.v[1]>0&&g.vert.p===bowl&&!twin(g.vert)))){if(leave())return}else if(g.vert&&recent('rev',.12)&&g.v[1]>-2.5){transfer()}else if(!g.vert&&recent('rev',.12)&&g.air>.08&&g.t-(g.out||-9)>.3)acid()}
 if(g.xf){const X=g.xf;X.t+=dt;const e=x=>x*x*(3-2*x),k=e(Math.min(1,X.t/X.T)),d=k-X.k;X.k=k;g.p=g.p.map((q,i)=>q+(i==1?g.v[1]*dt:X.tv[i]*dt+(i?X.dz:X.dx)*d));g.n=nrm(rot(g.n,X.a,X.ang*d));g.f=nrm(flat(rot(g.f,X.a,X.ang*d),g.n));if(k>=1){g.n=X.n1;g.f=nrm(flat(g.f,g.n));g.v=[X.tv[0],g.v[1]-(X.boost||0)*.5,X.tv[2]];g.xf=null}const s=surf(g.p[0],g.p[2]);if(g.p[1]<=s.h){if(X.t/X.T>.55){g.p[1]=s.h;g.v=[X.tv[0],g.v[1],X.tv[2]];land(s)}else{g.p[1]=s.h+.01;g.v[1]=Math.max(g.v[1],1)}}return}
 const o=g.p,nx=o.map((q,i)=>q+g.v[i]*dt);
 if(inPool(nx[0],nx[2])>.6&&!g.vert)overPool=true;
 if((I.grind||recent('grind',.35))&&(railCd<0)&&g.v[1]<3.5&&g.air>.08&&!(g.flip&&g.flip.S)){const q=railNear(nx[0],nx[1],nx[2],Y.snap);if(q&&(q.r!==lastRail||g.t-railT>.45)&&(q.r.kind!='coping'||g.v[1]<1)){g.p=nx;return startGrind(q)}}
 if(!g.vert&&(I.grind||recent('grind',.3))&&wallCd<0&&g.air>.08){const q=wallNear(nx[0],nx[1],nx[2],.55);if(q&&dot(g.v,q.w)<.5&&nx[1]>surf(o[0],o[2]).h+.35){g.p=nx;if(startWall(q))return}}
 if(g.vert){const V=g.vert;if(V.p===bowl){const[gx,gz]=poolGrad(nx[0],nx[2]),d=inPool(nx[0],nx[2]);nx[0]+=gx*(.16-d);nx[2]+=gz*(.16-d);const k=g.v[0]*gx+g.v[2]*gz;g.v[0]-=gx*k;g.v[2]-=gz*k;
    const nn=[gx*.97,.24,gz*.97],l=len(nn);g.n=nn.map(q=>q/l);g.f=nrm(flat(g.f,g.n))}
   else if(V.p&&V.p.t!='quarter')g.vert=null;else if(V.p){let[u,v]=loc(V.p,nx[0],nx[2]);if(Math.abs(v)>V.p.w/2)g.vert=null;else{const w=wor(V.p,V.p.lip-.16,v);nx[0]=w[0];nx[2]=w[1]}}}
 if(wall(o,nx)){g.vert=null;if(g.st=='bail'){g.p=nx;return}}
 g.p=nx;const s=surf(nx[0],nx[2]);if(nx[1]<=s.h){if(s.h-nx[1]>.05)g.sl[1]-=s.h-nx[1];g.p[1]=s.h;land(s)}}
function grindStep(dt,rel){const q=g.grind,I=g.inp,r=q.r;const a0=railAt(r,q.d);q.s=cl(q.s-a0.d[1]*q.dir*G*(real?.9:.6)*dt-(q.r.kind=='rail'?Y.rail:Y.ledge)*dt,Y.minG,16);q.d+=q.s*q.dir*dt;q.len+=q.s*dt;g.combo.base+=dt*260;g.stats.grind=Math.max(g.stats.grind,q.len);
 const end=!r.closed&&(q.d<=0||q.d>=r.len),a=railAt(r,q.d),ez=Math.exp(-15*dt);q.off=q.off.map(k=>k*ez);g.p=a.p.map((k,i)=>k+q.off[i]);g.f=a.d.map(k=>k*q.dir);g.n=nrm(flat([0,1,0],g.f));g.v=g.f.map(k=>k*q.s);
 const out=(j)=>{const right=cross(g.f,[0,1,0]);let sx=I.x*2.2;g.v=g.v.map((k,i)=>k+right[i]*sx);if(r.kind=='coping'&&Math.abs(I.x)<.3){const c=copingIn(r,g.p),m=[c[0],c[2]];g.v[0]+=m[0]*1.6;g.v[2]+=m[1]*1.6}
  g.v[1]=Math.max(0,g.v[1])+j;g.p[1]+=.06;lastRail=r;railT=g.t;railCd=.12;g.buf.grind=-9;g.grind=null;toAir();if(r.kind=='rail')launch=null};
 {const c=collide(g.p[0],g.p[1],g.p[2],.16,.35,1.5);if(c&&q.len>.6)return bail('Hit something on the rail')}if(end)return out(real?1.3:2.2);if(real&&q.s<=Y.minG+.01)return out(.5);if(rel)return out(ollie(.85));
 if(balance(dt,I.x,.7+q.len*.012))return bail('Slipped off the rail')}
return g}
