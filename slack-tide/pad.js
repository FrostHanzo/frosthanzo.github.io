// Game controllers: finds the pad in use, reads it once a frame, names its buttons, remembers changes to the layout.
export const ACTIONS=[['ollie','Ollie'],['flip','Flip'],['grab','Grab'],['grind','Grind, wallride, lip trick'],['spinL','Spin left'],['spinR','Spin right'],['nollie','Nollie, leave ramp in the air'],['rev','Revert, transfer, acid drop'],['man','Quick manual'],['pause','Pause'],['song','Next song'],['restart','Restart run']];
const DEF={ollie:0,grab:1,flip:2,grind:3,spinL:4,spinR:5,nollie:6,rev:7,restart:8,pause:9,man:10,song:11};
export const cfg={b:{...DEF},rumble:true};
try{const s=JSON.parse(localStorage.getItem('slacktide-pad')||'{}');cfg.b={...DEF,...s.b};cfg.rumble=s.rumble!==false}catch{}
export const store=()=>{try{localStorage.setItem('slacktide-pad',JSON.stringify(cfg))}catch{}};
export const reset=()=>{cfg.b={...DEF};store()};
const N={x:['A','B','X','Y','LB','RB','LT','RT','View','Menu','Left stick click','Right stick click','D-pad up','D-pad down','D-pad left','D-pad right','Home'],
 p:['Cross','Circle','Square','Triangle','L1','R1','L2','R2','Share','Options','L3','R3','D-pad up','D-pad down','D-pad left','D-pad right','PS'],
 n:['B','A','Y','X','L','R','ZL','ZR','Minus','Plus','Left stick click','Right stick click','D-pad up','D-pad down','D-pad left','D-pad right','Home']};
let kind='x',id=-1,prev=[],actPrev={},wait=null,armed=false,isBlocked=false,cur=null;const last={};
export const state={x:0,y:0,rx:0,ry:0,a:{},hit:{},raw:[],name:'',joined:false,left:false,used:false};
export const label=k=>{const i=cfg.b[k];return i<0?'none':N[kind][i]??'Button '+(i+1)};
export const blocked=()=>isBlocked,binding=()=>!!wait;
export function listen(k,done){wait={k,done,t:performance.now()};armed=false}
export const eat=()=>{state.raw=[];state.hit={}};
// round dead zone, then stretch so that a light push steers gently and the edge gives full turn
export function stick(x,y,dz=.18){const l=Math.hypot(x,y);if(l<dz)return[0,0];const k=Math.min(1,(l-dz)/(.95-dz))**1.25/l;return[x*k,y*k]}
export function poll(){const S=state;S.joined=S.left=S.used=false;S.hit={};S.raw=[];let L=[];try{L=[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected!==false)}catch{isBlocked=true}
 const on=(p,i)=>!!p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.4);
 // the pad that was touched last is the one in charge
 let p=L.find(q=>q.index===id);for(const q of L)if(q!==p){const any=q.buttons.some((b,i)=>on(q,i));if(any&&!last[q.index]||!p){p=q}last[q.index]=any}
 if(!p){if(id>=0){S.left=true;id=-1;S.name='';if(wait){const d=wait.done;wait=null;d()}}cur=null;S.x=S.y=S.rx=S.ry=0;S.a={};prev=[];actPrev={};return S}
 cur=p;if(p.index!==id){id=p.index;S.joined=true;const n=p.id||'';kind=/054c|playstation|dualsense|dualshock/i.test(n)?'p':/057e|nintendo|switch|joy-con/i.test(n)?'n':'x';S.name=kind=='p'?'PlayStation controller':kind=='n'?'Nintendo controller':/xbox|045e|xinput/i.test(n)?'Xbox controller':'Controller';prev=p.buttons.map((b,i)=>on(p,i))}
 const now=p.buttons.map((b,i)=>on(p,i)),ax=i=>p.axes[i]||0,std=p.mapping=='standard';
 let[x,y]=stick(ax(0),ax(1));y=-y;let dx=(now[15]?1:0)-(now[14]?1:0),dy=(now[12]?1:0)-(now[13]?1:0);
 if(!std&&p.axes.length>9){const h=ax(9);if(h>=-1.01&&h<=1.01){const a=Math.round((h+1)*3.5);dx=[0,1,1,1,0,-1,-1,-1][a]||0;dy=[1,1,0,-1,-1,-1,0,1][a]||0}} // hat switch on older pads
 if(dx||dy){const l=Math.hypot(dx,dy);x=dx/l;y=dy/l}S.x=x;S.y=y;[S.rx,S.ry]=stick(ax(2),ax(std?3:5));
 S.raw=now.map((v,i)=>v&&!prev[i]);
 if(wait){if(!now.some(Boolean))armed=true;const i=armed?S.raw.findIndex(Boolean):-1;const out=performance.now()-wait.t>8000;if(i>=0||out){const{k,done}=wait;if(i>=0&&!(i>=12&&i<=15)){const o=Object.keys(cfg.b).find(q=>cfg.b[q]===i);if(o&&o!==k)cfg.b[o]=cfg.b[k];cfg.b[k]=i;store()}wait=null;S.raw=[];prev=now;S.a={};actPrev={};for(const q in cfg.b)actPrev[q]=!!now[cfg.b[q]];done();return S}prev=now;S.x=S.y=0;S.a={};return S}
 S.a={};for(const k in cfg.b){S.a[k]=!!now[cfg.b[k]];S.hit[k]=S.a[k]&&!actPrev[k];actPrev[k]=S.a[k]}
 S.used=S.raw.some(Boolean)||Math.hypot(x,y)>.5||Math.hypot(S.rx,S.ry)>.5;prev=now;return S}
export function rumble(big,small,ms){if(!cfg.rumble||!cur||!state.name)return;try{const a=cur.vibrationActuator;(a?.playEffect?a.playEffect('dual-rumble',{duration:ms,strongMagnitude:big,weakMagnitude:small}):a?.pulse?.(Math.max(big,small),ms))?.catch?.(()=>{})}catch{}}
