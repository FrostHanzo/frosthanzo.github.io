// Park layout and collision surface. Heights are in metres, y is up.
export const SIN=.985,COS=Math.sqrt(1-SIN*SIN);
export let BX=36,BZ=27,LV=0,MW=78,START;let CIRC=null;export let WT={e:3.6,w:3.6,s:3.6,n:3.6};
const P=Math.PI;
// u runs "up" the shape along (sin a, cos a); v runs across it.
export const prims=[],rails=[];
function add(t,x,z,a,w,L,h,o={}){const p={t,x,z,a,w,L,h,y:0,ux:Math.sin(a),uz:Math.cos(a),vx:Math.cos(a),vz:-Math.sin(a),...o};
 if(t=='quarter'){p.R=h;p.lip=h*SIN;p.h=h*(1-COS);p.L=p.lip+L}prims.push(p);return p}
export const loc=(p,x,z)=>[(x-p.x)*p.ux+(z-p.z)*p.uz,(x-p.x)*p.vx+(z-p.z)*p.vz];
export const wor=(p,u,v)=>[p.x+p.ux*u+p.vx*v,p.z+p.uz*u+p.vz*v];
const pt=(p,u,v,y)=>{const[x,z]=wor(p,u,v);return[x,y,z]};
function rail(pts,kind,name,closed=false){const s=[0];const n=pts.length;for(let i=1;i<n+(closed?1:0);i++){const a=pts[i-1],b=pts[i%n];s.push(s[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]))}
 const r={pts,kind,name,closed,s,len:s[s.length-1]};rails.push(r);return r}
export function railAt(r,d){if(r.closed)d=((d%r.len)+r.len)%r.len;d=Math.max(0,Math.min(r.len,d));let i=0;while(i<r.s.length-2&&d>r.s[i+1])i++;
 const a=r.pts[i],b=r.pts[(i+1)%r.pts.length],l=r.s[i+1]-r.s[i],t=(d-r.s[i])/l;
 return{p:a.map((q,k)=>q+(b[k]-q)*t),d:a.map((q,k)=>(b[k]-q)/l)}}
export function railNear(x,y,z,max){let best=null,bd=max;for(const r of rails){const n=r.s.length-1;for(let i=0;i<n;i++){const a=r.pts[i],b=r.pts[(i+1)%r.pts.length];
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l2=dx*dx+dy*dy+dz*dz;let t=((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/l2;t=Math.max(0,Math.min(1,t));
 const d=Math.hypot(a[0]+dx*t-x,(a[1]+dy*t-y)*.8,a[2]+dz*t-z);if(d<bd){bd=d;best={r,d:r.s[i]+t*Math.sqrt(l2)}}}}return best}
function quarter(x,z,a,w,R,deck,o){const p=add('quarter',x,z,a,w,deck?deck+.45:0,R,o);rail([pt(p,p.lip,-w/2,p.y+p.h),pt(p,p.lip,w/2,p.y+p.h)],'coping','Coping').w=[-p.ux,0,-p.uz];return p}
function ledge(x,z,a,w,L,h,o={}){const p=add('box',x,z,a,w,L,h,o),t=p.y+h;
 rail([pt(p,0,-w/2,t),pt(p,L,-w/2,t)],'ledge','Ledge');rail([pt(p,0,w/2,t),pt(p,L,w/2,t)],'ledge','Ledge');return p}
function lido(){
// perimeter
quarter(-14,-21.85,P,30,3.2,2);quarter(6,21.85,0,36,3.2,2);quarter(-30.85,0,-P/2,26,3.2,2);
// upper sun deck with its own quarter pipe
add('box',25,0,P/2,28,11.45,1.7,{m:'deck'});quarter(30.85,0,P/2,22,3.2,2,{y:1.7});
rail([[25,1.7,-14],[25,1.7,-6.2]],'ledge','Sun deck edge');rail([[25,1.7,6.2],[25,1.7,14]],'ledge','Sun deck edge');
add('wedge',21,0,P/2,9,4,1.7,{m:'stairs'});add('wedge',20.6,9.7,P/2,6.5,4.4,1.7);add('wedge',20.6,-9.7,P/2,6.5,4.4,1.7);
for(const s of[-1,1]){const p=add('wedge',21,s*4.85,P/2,.7,4,1.7,{y:.5,m:'hubba'});rail([pt(p,4,-s*.35,2.2),pt(p,0,-s*.35,.5)],'ledge','Hubba')}
rail([[25.6,2.55,0],[24.9,2.5,0],[20.9,.8,0],[20,.8,0]],'rail','Lifeguard rail');
// funbox
prims.push({t:'fun',x:9,z:0,hx:3,hz:2,s:3.2,h:1.3,y:0});rail([[4.6,1.75,0],[13.4,1.75,0]],'rail','Funbox rail');
// slipway gap
add('wedge',1.4,-12.5,P/2,4.5,3.4,1.15);add('wedge',14.6,-12.5,-P/2,4.5,3.4,1.15);
// north-east bank
add('wedge',14,-20.6,P,18,3.4,1.5);add('box',14,-24,P,18,3.45,1.5,{m:'deck'});rail([[5,1.5,-24],[23,1.5,-24]],'ledge','Bank edge');
add('wedge',-7.8,-5.75,0,2.8,2.5,.8); // launch ramp over the deep end
// ledges, manual pads, planters
ledge(-11,12.5,P/2,.9,9,.5);ledge(4,11,P/2,.9,9,.5);ledge(-26,18.5,P/2,4,8,.42,{m:'pad'});
for(const[x,z]of[[17.5,-17],[17.8,16],[-2.2,-17.5]]){ledge(x-1.2,z,P/2,2.4,2.4,.55,{m:'plant'});add('box',x-.2,z,P/2,.4,.4,5,{m:'none'})}
add('box',29,23,P/2,8,7,3.2,{m:'none',k:'kiosk'});add('box',28.5,-22.5,P/2,2.6,7.5,2.6,{m:'none',k:'crate'});
// rails
rail([[-3,.55,16.8],[8,.55,16.8]],'rail','Flat rail');
{const a=[];for(let i=0;i<=48;i++){const t=i/48;a.push([-29+t*17,.62,-14+Math.sin(t*P*3)*1.9])}rail(a,'rail','Breaker rail')}
for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])posts.push([-32+a*1.1,-20+b*1.1,.17,0,11]);for(const[x,z]of[[-34,20],[34,-22],[28,-24]])posts.push([x,z,.07,0,7]);
}
// ---- Boathouse No. 4: a long dry dock down the middle, a loading deck at one end, ramps on every wall
function boathouse(){const T=1-COS,lp=R=>R*SIN,RD=2.4/T;
 quarter(-30+1.4+lp(3.6),0,-P/2,32,3.6,1.4);                      // tall ramp under the sea doors
 quarter(-9,21-1.6-lp(3.2),0,34,3.2,1.6);                          // south wall
 add('wedge',-8,-15.6,P,32,3.4,1.7);add('box',-8,-19,P,32,2.45,1.7,{m:'deck'});rail([[-24,1.7,-19],[8,1.7,-19]],'ledge','Tide bank edge');
 add('box',20,0,P/2,42.9,10.45,2.4,{m:'deck'});                         // loading deck
 for(const z of[12.7,-12.7])quarter(20-lp(RD),z,P/2,16.4,RD,0);
 add('wedge',12.8,0,P/2,9,7.2,2.4);rail([[20.9,2.95,0],[20,2.93,0],[12.8,.56,0],[11.8,.56,0]],'rail','Loading rail');
 quarter(30-1-lp(2.6),0,P/2,30,2.6,1,{y:2.4});
 quarter(9.5-lp(2.4),-9.5,P/2,7.4,2.4,0);quarter(9.5+lp(2.4),-9.5,-P/2,7.4,2.4,0); // twin-sided spine
 ledge(5.6,8.6,P/2,1,7.5,.5);ledge(7,13.2,P/2,2.6,6,.3,{m:'pad'});ledge(-24.6,9.6,P/2,.9,5.6,.5);
 rail([[-6,.62,-6.6],[-6,.62,6.6]],'rail','Towline');
 {const a=[];for(let i=0;i<=44;i++){const t=i/44;a.push([-11.4+t*15.4,.6,-7.6-2.2*Math.sin(t*P)])}rail(a,'rail','Keel rail')}
 add('wedge',-14,-8.3,0,3,2.5,.8);add('wedge',-14,8.3,P,3,2.5,.8);   // launch ramps over the dock
 rail([[-24,.5,12.6],[-14,.5,12.6]],'rail','Oar rail');posts.push([-29.3,17.9,.55,2.9,4.6],[-29.2,18.95,.45,2.9,3.8])}
// ---- Quayside Market: an upper street, a wide flight of steps, and a harbour square with a drained fountain
function market(){const lp=R=>R*SIN,U=1.8;
 add('box',0,-9.6,P,73,17.9,U,{m:'street'});
 add('wedge',0,-4.9,P,10,4.7,U,{m:'stairs'});for(const s of[-1,1]){const p=add('wedge',s*5.35,-4.9,P,.7,4.7,U,{y:.5,m:'hubba'});rail([pt(p,4.7,0,2.3),pt(p,0,0,.5)],'ledge','Step wall')}
 rail([[0,2.35,-10.5],[0,2.33,-9.6],[0,.55,-4.9],[0,.55,-4.0]],'rail','Step rail');
 add('wedge',-22,-4.6,P,9,5,U);add('wedge',22,-4.6,P,9,5,U);
 for(const[a,b]of[[-36,-26.5],[-17.5,-5.7],[5.7,17.5],[26.5,36]])rail([[a,U,-9.6],[b,U,-9.6]],'ledge','Street edge');
 for(const s of[-1,1])quarter(s*(36-.9-lp(2.6)),-19,s*P/2,16,2.6,.9,{y:U});
 quarter(-(36-1-lp(3.2)),9,-P/2,27,3.2,1);
 add('wedge',30,9,P/2,27,4,2);add('box',34,9,P/2,27,2.45,2,{m:'deck'});rail([[34,2,-4.5],[34,2,22.5]],'ledge','Ferry bank edge');
 add('wedge',0,1.5,0,3,2.4,.8);
 for(const[a,b]of[[-24,-3.5],[3.5,24]])rail([[a,.8,23.4],[b,.8,23.4]],'rail','Harbour rail');
 ledge(-15.5,1.2,P/2,.8,5.5,.45,{m:'bench'});ledge(9.5,1.2,P/2,.8,5.5,.45,{m:'bench'});ledge(-14.5,18.2,P/2,.8,6,.45,{m:'bench'});ledge(8.5,18.6,P/2,.8,6,.45,{m:'bench'});
 for(const[x,z]of[[-24.5,2.5],[-22,17.5],[18.8,3.2],[17,20.2]]){ledge(x-1,z,P/2,2,2,.5,{m:'plant'});posts.push([x,z,.16,.4,6])}
 add('box',20.9,10,0,2.1,5,2.1,{m:'none',k:'van'});add('wedge',13.4,12.5,P/2,3,3.6,1.2);add('wedge',28.6,12.5,-P/2,3,3.6,1.2);
 for(const x of[-27,-19,-11,7.5,15.5]){ledge(x,-23.6,P/2,1.1,4.6,.85,{y:U,m:'stall'});for(const a of[.1,4.5])for(const z of[-24.4,-22.8])posts.push([x+a,z,.035,U,U+2.5])}
 prims.push({t:'fun',x:0,z:-16.2,hx:1.4,hz:.9,s:2.4,h:.8,y:U});
 rail([[9,2.35,-14.5],[18,2.35,-14.5]],'rail','Tram rail');rail([[-18,2.35,-14.5],[-9,2.35,-14.5]],'rail','Tram rail');
 for(const[x,z,y]of[[-16,-10.6,U],[16,-10.6,U],[-28,21.6,0],[27.5,24.6,0],[-7.6,-2.4,0],[7.6,-2.4,0]])posts.push([x,z,.075,y,y+5.2])}
// ---- Old Spillway: a drainage channel under a dam. One sloped bank, one curved wall, and a step in the floor
function spillway(){const lp=R=>R*SIN;
 add('wedge',0,7,0,74.9,5.2,3,{m:'bank'});add('box',0,12.2,0,74.9,13.25,3,{m:'top'});rail([[-36,3,12.2],[36,3,12.2]],'ledge','Bank edge');
 quarter(0,-7,P,74.9,3.6,25-7-lp(3.6),{m:'bank'});
 add('box',13.5,-.3,P/2,18.76,24,1.2,{m:'top'});add('wedge',9,-.3,P/2,18.76,4.5,1.2,{m:'bank'});
 quarter(37-1.2-lp(3.4),-.3,P/2,17,3.4,1.2,{y:1.2,m:'bank'});quarter(-(37-1.2-lp(3.2)),0,-P/2,13.6,3.2,1.2,{m:'bank'});
 ledge(-4,-3,P/2,1.1,6.5,.5);ledge(-13,3.2,P/2,1.1,6.5,.5);ledge(0,3.4,P/2,1.1,6,.45);
 prims.push({t:'fun',x:-20,z:0,hx:1.2,hz:1.2,s:2.9,h:1,y:0});
 rail([[17.5,1.78,0],[28.5,1.78,0]],'rail','Float line');
 rail([[-28,3.72,15.6],[8,3.72,15.6]],'rail','Guardrail');rail([[-30,3.6,20],[-6,3.6,20]],'rail','Pipeline');rail([[-20,3.55,-15],[4,3.55,-15]],'rail','Fence rail');
 ledge(12,-15,P/2,1.1,8,.5,{y:2.979});
 add('wedge',28,15.2,P,3.6,3,.9,{y:3});
 add('box',13.5,20,P/2,5,8,3.2,{y:3,m:'none',k:'pump'});
 for(const[x,z]of[[-33,17],[33.6,18],[-28,-19],[24,-19]])posts.push([x,z,.09,3,10.5])}
// ---- Rooftop Nine: a small flat roof at night with a raised penthouse deck
function roofs(){const lp=R=>R*SIN,U=1.6,RU=U/(1-COS);
 quarter(-(21-.9-lp(2.8)),2,-P/2,20,2.8,.9);quarter(1,15-.9-lp(2.8),0,22,2.8,.9);
 add('box',9.5,-9.5,P/2,11.9,11.95,U,{m:'deck'});add('wedge',5.7,-10,P/2,7,3.8,U);quarter(16,-3.55+lp(RU),P,8,RU,0);
 rail([[9.5,U,-6.4],[9.5,U,-3.6]],'ledge','Penthouse edge');rail([[9.5,U,-3.55],[12,U,-3.55]],'ledge','Penthouse edge');
 quarter(21-.8-lp(2),-9.5,P/2,10,2,.8,{y:U});
 prims.push({t:'fun',x:2,z:2.2,hx:1.3,hz:1.3,s:2.3,h:.9,y:0,m:'sky'});
 add('wedge',-7.5,9,P/2,2.6,3,1);add('wedge',7.3,9,-P/2,2.6,3,1);add('box',-1.6,9,P/2,1.8,3.2,1.05,{m:'none',k:'unit'});
 ledge(-8.5,-9.6,P/2,1.3,5.5,.55,{m:'unit'});ledge(-13.2,-2.6,P/2,1.1,5,.45,{m:'unit'});
 rail([[-8,.55,-5.4],[3.6,.55,-5.4]],'rail','Vent pipe');rail([[11.5,U+.5,-12.6],[17.4,U+.5,-12.6]],'rail','Neon rail');
 add('box',-20.6,-11.8,P/2,5,6,2.6,{m:'none',k:'hut'});
 for(const a of[-1.2,1.2])for(const b of[-1.2,1.2])posts.push([16.6+a,5.4+b,.1,0,3.5]);posts.push([16.6,5.4,1.75,3.4,7])}
// ---- Lantern Street Station: two long platforms either side of a filled-in track bed, and a ticket hall up the escalators
function station(){const lp=R=>R*SIN,Y=1.1,H=3.3,T=1-COS;
 for(const s of[-1,1]){add('wedge',0,s*2,s>0?0:P,97,2.4,Y,{m:'bank'});add('box',0,s*4.4,s>0?0:P,97,9.05,Y,{m:'plat'});rail([[-44,Y,s*4.4],[28,Y,s*4.4]],'ledge','Platform edge');
  quarter(-(48-.9-lp(2.4)),s*8.9,-P/2,8,2.4,.9,{y:Y});
  add('wedge',28.4,s*8,P/2,4,5.6,H-Y,{y:Y,m:'esc'});for(const e of[-1,1])rail([[27.4,Y+.55,s*8+e*2.2],[28.4,Y+.55,s*8+e*2.2],[34,H+.55,s*8+e*2.2],[34.9,H+.55,s*8+e*2.2]],'rail','Escalator rail');
  for(let x=-34;x<=22;x+=8)posts.push([x,s*10.4,.3,Y,8]);
  for(const x of[-31,-15,9])ledge(x,s*11.6,P/2,.8,5,.45,{y:Y,m:'bench'});
  add('wedge',-6,s*7.2,s>0?P:0,3,2.7,.8,{y:Y});
  rail([[-24,Y+.5,s*6.6],[-13,Y+.5,s*6.6]],'rail','Queue rail')}
 quarter(-(48-1-lp(3.2)),0,-P/2,8.8,3.2,1);
 add('box',34,0,P/2,27,14.45,H,{m:'plat'});quarter(34-lp(H/T),0,P/2,8.8,H/T,0);
 quarter(48-.9-lp(2.4),0,P/2,20,2.4,.9,{y:H});
 rail([[37,H+.5,-4.4],[42.4,H+.5,-4.4]],'rail','Ticket rail');rail([[37,H+.5,4.4],[42.4,H+.5,4.4]],'rail','Ticket rail');
 rail([[-34,.45,0],[-18,.45,0]],'rail','Track rail');
 add('wedge',2.4,0,P/2,3,3,.95);add('box',7,0,P/2,1.7,2.6,1.05,{m:'none',k:'trolley'});add('wedge',14.2,0,-P/2,3,3,.95)}
// ---- Red Rock Quarry: wide cut-stone terraces, a round pit, and a parked dump truck
function quarry(){const lp=R=>R*SIN,A=3.2,B=6,T=1-COS,RA=A/T;
 add('box',0,-28,P,133,18.5,A,{m:'top'});
 add('wedge',-44,-21,P,34,7,A,{m:'bank'});add('wedge',14,-21,P,40,7,A,{m:'bank'});quarter(-16.5,-28+lp(RA),P,21,RA,0,{m:'bank'});quarter(50,-28+lp(RA),P,32,RA,0,{m:'bank'});
 rail([[-61,A,-28],[-27,A,-28]],'ledge','Terrace edge');rail([[-6,A,-28],[34,A,-28]],'ledge','Terrace edge');
 add('box',-66.4,-37.5,P/2,17.9,40,B,{m:'top'});add('wedge',-19.4,-38,-P/2,14,7,B-A,{y:A,m:'bank'});rail([[-66,B,-28.55],[-26.4,B,-28.55]],'ledge','Top terrace edge');
 quarter(66-1.2-lp(3.6),6,P/2,60,3.6,1.2,{m:'bank'});add('wedge',-57,10,-P/2,62,7,2.6,{m:'bank'});add('box',-64,10,-P/2,62,2.45,2.6,{m:'top'});
 quarter(18,46-1.2-lp(3.4),0,60,3.4,1.2,{m:'bank'});
 add('wedge',-42.6,8.3,0,2,3,.95);add('wedge',-42.6,25.7,P,2,3,.95);
 prims.push({t:'fun',x:2,z:8,hx:3.6,hz:2.6,s:4.6,h:1.8,y:0});
 add('box',34.6,11,P/2,3.4,6,2.4,{m:'none',k:'truck'});add('wedge',24.5,11,P/2,5,6.4,2);add('wedge',47.2,11,-P/2,5,6.4,2);
 for(const[x,z,l,w,h]of[[20,-8,8,1.6,.55],[31,-13,6,2.2,.85],[-10,24,9,1.6,.5],[-48,-8,7,1.8,.6],[8,27,7,2,.7],[-14,-9,6,1.4,.5]])ledge(x,z,P/2,w,l,h,{m:'stone'});
 rail([[25.6,A+.55,-31],[25.6,A+.5,-28],[25.6,.6,-12.5],[25.6,.6,-5]],'rail','Conveyor');rail([[-16,.6,34],[-36,.6,34]],'rail','Water pipe');rail([[-14,.6,17.6],[-14,.6,3]],'rail','Drill rail');
 rail([[36,A+.5,-36],[58,A+.5,-36]],'rail','Site rail');add('wedge',-6,-33,P/2,3,3,.8,{y:A});
 for(const[x,z,h]of[[60,-40,9],[-60,42,7],[12,-41,8]])posts.push([x,z,.12,surf(x,z).h,surf(x,z).h+h])}
// ---- Lighthouse Hill: one long street falling fourteen metres to the harbour
const HP=[[-84.5,14],[-70,14],[-42,10],[-34,10],[-8,6.3],[0,6.3],[28,2.3],[36,2.3],[50,0]];
export const hillY=x=>{if(x<=HP[0][0])return 14;for(let i=1;i<HP.length;i++)if(x<=HP[i][0]){const a=HP[i-1],b=HP[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return 0};
function hill(){const lp=R=>R*SIN,W=35;
 for(let i=1;i<HP.length;i++){const[a,ya]=HP[i-1],[b,yb]=HP[i];if(ya==yb)add('box',a,0,P/2,W,b-a,ya,{m:'road'});else add('wedge',b,0,-P/2,W,b-a,ya-yb,{y:yb,m:'road'})}
 // walls and rails that follow the slope
 const wall=(x0,x1,z,w)=>{const y0=hillY(x0),y1=hillY(x1),p=add('wedge',x1,z,-P/2,w,x1-x0,y0-y1,{y:y1+.5,m:'hubba'});for(const s of[-1,1])rail([pt(p,p.L,s*w/2,y0+.5),pt(p,0,s*w/2,y1+.5)],'ledge','Garden wall')},
  bar=(x0,x1,z,n,h=.6)=>{const r=[];for(const x of[x0,...HP.map(q=>q[0]).filter(x=>x>x0&&x<x1),x1])r.push([x,hillY(x)+h,z]);rail(r,'rail',n)};
 wall(-65,-47,6.4,.8);wall(-29,-13,-7,.8);wall(5,23,7,.8);bar(-66,-46,-5.4,'Hill rail');bar(-31,-5,5.6,'Long handrail');bar(3,27,-5.6,'Harbour handrail');
 for(const[x,z]of[[-37.4,0],[-3.4,0],[32.6,0]])add('wedge',x,z,P/2,4,3.2,.95,{y:hillY(x+1)});
 quarter(-(84-1-lp(2.8)),0,-P/2,26,2.8,1,{y:14});quarter(84-1-lp(3.3),0,P/2,33,3.3,1);
 for(const[x,z]of[[-39,-9.6],[-39,10.4],[-4.6,-10],[32,10.2]])add('box',x-2.2,z,P/2,1.8,4.4,1.4,{y:hillY(x),m:'none',k:'car'});
 ledge(53,11.5,P/2,.9,8,.5);ledge(53,-11.5,P/2,.9,8,.5);rail([[52,.55,8.4],[62,.55,8.4]],'rail','Finish rail');rail([[52,.55,-8.4],[62,.55,-8.4]],'rail','Finish rail');
 for(let x=-76;x<=76;x+=19)for(const s of[-1,1])posts.push([x+(s>0?0:9),s*13.6,.08,hillY(x+(s>0?0:9)),hillY(x+(s>0?0:9))+5.4])}
// drained pool: the lido has two blended circles, the boathouse a long dock with rounded ends
export const bowl={R:3.4,D:3.4*(1-COS)};const C=[[-17.5,-1,6.4],[-11.5,2.5,5.6]],DK=[-6,0,11,5,4.2];
export function inPool(x,z){if(CIRC)return CIRC[2]-Math.hypot(x-CIRC[0],z-CIRC[1]);if(LV>1)return-99;if(LV){const q=Math.abs(x-DK[0])-DK[2]+DK[4],w=Math.abs(z-DK[1])-DK[3]+DK[4];return DK[4]-Math.hypot(Math.max(q,0),Math.max(w,0))-Math.min(Math.max(q,w),0)}const[a,b]=C.map(c=>Math.hypot(x-c[0],z-c[1])-c[2]),k=2,h=Math.max(k-Math.abs(a-b),0)/k;return-(Math.min(a,b)-h*h*k/4)} // >0 inside
export function poolGrad(x,z){const e=.01,gx=inPool(x+e,z)-inPool(x-e,z),gz=inPool(x,z+e)-inPool(x,z-e),l=Math.hypot(gx,gz)||1;return[gx/l,gz/l]}
export function poolY(d){const q=Math.max(0,bowl.R*SIN-d);return-bowl.D+bowl.R-Math.sqrt(bowl.R**2-q*q)}
export const lip=[];function edge(name){[bowl.cx,bowl.cz]=CIRC||[[-14.2,.95],[DK[0],DK[1]]][LV];const N=LV==1?168:120;for(let i=0;i<N;i++){const t=i/N*P*2,c0=Math.cos(t)*(LV==1?2.0:1),s0=Math.sin(t),l=Math.hypot(c0,s0),c=c0/l,s=s0/l;let lo=0,hi=14;for(let k=0;k<40;k++){const m=(lo+hi)/2;inPool(bowl.cx+c*m,bowl.cz+s*m)>0?lo=m:hi=m}lip.push([bowl.cx+c*lo,0,bowl.cz+s*lo])}
rail(lip,'coping',name,true)}
// direction from a coping line into its ramp
export function copingIn(r,p){if(r.w)return r.w;const[a,b]=poolGrad(p[0],p[2]);return[a,0,b]}
// nearest upright wall face: w points away from it, off is how far past the rider's limit the face sits
export function wallNear(x,y,z,m){let b=null,bd=m;const t=(d,w,top,off,id)=>{if(d<bd&&y<top-.25){bd=d;b={w,top,off,d,id}}};
 t(BX-x,[-1,0,0],WT.e,.46,'e');t(BX+x,[1,0,0],WT.w,.46,'w');t(BZ-z,[0,0,-1],WT.s,.46,'s');t(BZ+z,[0,0,1],WT.n,.46,'n');
 for(const p of prims){if(p.t!='box'||p.h<1.4||p.w<1)continue;const[u,v]=loc(p,x,z),top=p.y+p.h;if(Math.abs(v)<p.w/2){if(u<=.02)t(-u,[-p.ux,0,-p.uz],top,0,p);if(u>=p.L-.02)t(u-p.L,[p.ux,0,p.uz],top,0,p)}if(u>0&&u<p.L){const s=Math.sign(v),d=Math.abs(v)-p.w/2;if(d>=-.02)t(d,[p.vx*s,0,p.vz*s],top,0,p)}}return b}
// surface query
const S={h:0,x:0,y:1,z:0,p:null};
export function inside(p,x,z){if(p.t=='fun')return Math.abs(x-p.x)<p.hx+p.s&&Math.abs(z-p.z)<p.hz+p.s;const[u,v]=loc(p,x,z);return u>=0&&u<=p.L&&Math.abs(v)<=p.w/2}
export function surf(x,z){let h=0,nx=0,ny=1,nz=0,bp=null;const d=inPool(x,z);
 if(d>0){h=poolY(d);const q=Math.max(0,bowl.R*SIN-d)/bowl.R;const[gx,gz]=poolGrad(x,z);nx=gx*q;nz=gz*q;ny=Math.sqrt(1-q*q);bp=bowl}
 for(const p of prims){if(!inside(p,x,z))continue;let y=p.y,a=0,b=1,c=0;
  if(p.t=='fun'){const ex=(p.hx+p.s-Math.abs(x-p.x))/p.s,ez=(p.hz+p.s-Math.abs(z-p.z))/p.s,m=Math.min(ex,ez,1);y+=p.h*m;if(m<1){const l=Math.hypot(p.h,p.s);b=p.s/l;if(ex<ez)a=Math.sign(x-p.x)*p.h/l;else c=Math.sign(z-p.z)*p.h/l}}
  else{const u=loc(p,x,z)[0];if(p.t=='box')y+=p.h;
   else if(p.t=='wedge'){y+=p.h*u/p.L;const l=Math.hypot(p.h,p.L);b=p.L/l;a=-p.ux*p.h/l;c=-p.uz*p.h/l}
   else if(u<p.lip){const q=u/p.R;b=Math.sqrt(1-q*q);y+=p.R*(1-b);a=-p.ux*q;c=-p.uz*q}else y+=p.h}
  if(y>h||(bp===null&&y>=h)){h=y;nx=a;ny=b;nz=c;bp=p}}
 S.h=h;S.x=nx;S.y=ny;S.z=nz;S.p=bp;return S}
// ---- solid things. posts: upright cylinders [x,z,radius,bottom,top]
export const posts=[];
const topAt=(p,u)=>p.y+(p.t=='box'?p.h:p.t=='wedge'?p.h*u/p.L:u<p.lip?p.R-Math.sqrt(p.R*p.R-u*u):p.h);
// Push a body of radius r, standing at height y, out of anything taller than step. Returns the new spot, the direction away from the surface and how tall it was.
export function collide(x,y,z,r,step,tall=1.6,from=null){let out=null;
 for(let pass=0;pass<3;pass++){let best=null,bd=1e-4;
  for(const p of prims){if(p.t=='fun')continue;const[u,v]=loc(p,x,z),hw=p.w/2;if(u<-r||u>p.L+r||v<-hw-r||v>hw+r)continue;if(p.y+p.h-y<=step||p.y>y+tall)continue;if(from&&inside(p,from[0],from[2]))continue;
   const cu=Math.max(0,Math.min(p.L,u)),cv=Math.max(-hw,Math.min(hw,v)),du=u-cu,dv=v-cv,d=Math.hypot(du,dv);let nu,nv,pen,top;
   if(d>1e-6){if(d>=r)continue;nu=du/d;nv=dv/d;pen=r-d;top=topAt(p,cu)}
   else{const s=[[p.L-u,1,0],[hw-v,0,1],[hw+v,0,-1]];if(p.t=='box')s.push([u,-1,0]);s.sort((a,b)=>a[0]-b[0]);if(s[0][0]>.7)continue;[pen,nu,nv]=s[0];pen+=r;top=topAt(p,u)}
   if(top-y<=step)continue;
   // a face buried by the next ramp along is not a wall
   const[ox,oz]=wor(p,cu+nu*(d>1e-6?.004:s0(p,cu,nu)),cv+nv*(d>1e-6?.004:s1(hw,cv,nv)));if(surf(ox,oz).h>top-step)continue;
   if(pen>bd){bd=pen;best={nx:p.ux*nu+p.vx*nv,nz:p.uz*nu+p.vz*nv,pen,top,p}}}
  for(const c of posts){if(c[4]<y+step||c[3]>y+tall)continue;const dx=x-c[0],dz=z-c[1],d=Math.hypot(dx,dz),R=c[2]+r*.8;if(d<R&&R-d>bd){bd=R-d;best={nx:d?dx/d:1,nz:d?dz/d:0,pen:R-d,top:c[4],post:1}}}
  if(!best)break;x+=best.nx*best.pen;z+=best.nz*best.pen;if(!out)out=best;out.x=x;out.z=z}return out}
const s0=(p,u,n)=>n>0?p.L-u+.004:n<0?u+.004:0,s1=(h,v,n)=>n>0?h-v+.004:n<0?h+v+.004:0;
// Flat bars at shin to chest height block the way. Returns the nearest one between o and n.
export function barHit(x,y,z,r,lo,hi){let b=null,bd=r;for(const q of rails){if(q.kind!='rail')continue;const n=q.s.length-1;for(let i=0;i<n;i++){const a=q.pts[i],c=q.pts[i+1],dx=c[0]-a[0],dz=c[2]-a[2],l=dx*dx+dz*dz;let t=((x-a[0])*dx+(z-a[2])*dz)/l;t=Math.max(0,Math.min(1,t));const ry=a[1]+(c[1]-a[1])*t-y;if(ry<lo||ry>hi)continue;const ex=x-a[0]-dx*t,ez=z-a[2]-dz*t,d=Math.hypot(ex,ez);if(d<bd){bd=d;b={d,x:a[0]+dx*t,z:a[2]+dz*t,tx:dx/Math.sqrt(l),tz:dz/Math.sqrt(l),top:ry+y}}}}return b}
export let floats,conch,gulls;
const all=h=>({e:h,w:h,s:h,n:h});
export const LEVELS=8;
export function setLevel(n){LV=n=n>=0&&n<LEVELS?n|0:0;prims.length=rails.length=lip.length=posts.length=0;CIRC=[,,[0,9.5,5.2],,,,[-34,17,9.5],[69,0,6.6]][n]||null;MW=[78,78,78,78,54,110,150,190][n];bowl.R=n==2?2.5:n==7?2.9:3.4;bowl.D=bowl.R*(1-COS);
 if(n==0){BX=36;BZ=27;WT=all(3.6);lido();edge('Pool coping');START={p:[-2,0,8],f:[0,0,1],menu:[-3,0,9.5]};
  floats=[[-17.5,3.4,-8.4],[7,3.1,-12.5],[9,3.3,0],[33,6.6,4],[-20.5,2.0,-13.6]];conch=[-33.6,6.4,6];gulls=[[-6,14.8],[20,-3],[26.5,9],[-24,-10],[12,18],[24,-17],[-20,14]]}
 if(n==1){BX=30;BZ=21;WT=all(8);boathouse();edge('Dock coping');START={p:[23.2,2.4,0],f:[-1,0,0],menu:[8.8,0,2.6]};
  floats=[[-10,2.5,4.7],[9.5,3.6,-9.5],[16.4,2.7,0],[28.8,6.2,9],[-8,3.0,-17.6]];conch=[-28.4,5.8,-9];gulls=[[-22,8],[9,5],[-20,-10],[23,10],[23,-9],[2,-9],[12,14]]}
 if(n==2){BX=36;BZ=27;WT={e:9,w:9,n:9,s:0};market();edge('Fountain coping');START={p:[0,1.8,-24.5],f:[0,0,1],menu:[-9.5,0,-1]};
  floats=[[0,3.3,-6.6],[4.9,2.6,9.5],[20.9,4.0,12.5],[-34.7,5.9,-19],[-14,2.1,23.4]];conch=[34.7,6.2,-21];gulls=[[-6,14],[7,21],[-20,8],[26,2],[-12,-18],[13,-18],[-29,-13]]}
 if(n==3){BX=37;BZ=25;WT={e:11,w:0,n:0,s:0};spillway();START={p:[28,3,22],f:[0,0,-1],menu:[-9,0,-1]};
  floats=[[28,5.1,9.4],[-20,3.0,0],[0,5.2,-10.2],[35.4,6.2,0],[-12,5.1,15.6]];conch=[-35.4,5.0,2.5];gulls=[[-26,-3],[4,-1],[20,4],[-10,18],[-8,-18],[20,-16],[-30,3]]}
 if(n==4){BX=21;BZ=15;WT=all(0);roofs();START={p:[-10,0,.5],f:[1,0,0],menu:[-5,0,6]};
  floats=[[-20,5.0,2],[2,2.9,2.2],[0,3.1,9],[14.4,3.9,-12.6],[-2,1.9,-5.4]];conch=[19.9,5.3,-8];gulls=[[-10,5],[4,-8],[12,2],[-15,-6],[12.5,-6.5],[8,5.4],[-3,-12]]}
 if(n==5){BX=48;BZ=13;WT=all(6);station();START={p:[37.5,3.3,0],f:[-1,0,0],menu:[-2,1.1,9]};
  floats=[[0,3.2,0],[-26,1.9,0],[-4.5,3.3,3.2],[46.8,6.8,5],[31.2,3.9,10.2]];conch=[-46.7,5.4,-8.9];gulls=[[-20,1],[14,9],[-28,-8],[40,8],[-10,-8.6],[22,-1],[-38,8]]}
 if(n==6){BX=66;BZ=46;WT=all(0);quarry();edge('Pit coping');START={p:[-2,3.2,-36],f:[.35,0,1],menu:[-10,0,14]};
  floats=[[-34,2.4,26.3],[37.6,4.5,11],[2,4.0,8],[25.6,3.0,-20],[-46,7.8,-30]];conch=[64.6,6.2,-10];gulls=[[-4,30],[14,-4],[-50,20],[40,28],[-20,-34],[-52,-40],[50,-4]]}
 if(n==7){BX=84;BZ=17;WT=all(8);hill();edge('Finish bowl');START={p:[-79,14,0],f:[1,0,0],menu:[-36,10,5]};
  floats=[[-30,12.0,0],[4,8.4,0],[39.5,4.4,0],[69,2.3,-6.4],[82.6,5.6,8]];conch=[-82.8,18.9,6];gulls=[[-72,-6],[-50,1],[-20,1],[-2,8],[15,-1],[44,4],[58,1]]}}
setLevel(0);
