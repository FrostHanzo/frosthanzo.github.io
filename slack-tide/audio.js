// Skate sounds are synthesised; the songs are recordings by the artists named below.
let ac,mix,out,mus,noise,roll,grindN;export const opt={music:true};let tag=null;
export function start(){if(ac){ac.resume();return}ac=new(window.AudioContext||window.webkitAudioContext)();mix=ac.createDynamicsCompressor();mix.connect(ac.destination);out=ac.createGain();out.gain.value=pl.sfx*pl.sfx*1.56;out.connect(mix);
 mus=ac.createGain();mus.gain.value=opt.music?pl.vol*pl.vol*.75:0;mus.connect(mix);tag=new Audio();tag.playsInline=true;ac.createMediaElementSource(tag).connect(mus);tag.onended=()=>next();
 // a silent blip inside the tap, so that phones allow songs to start later
 tag.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';tag.play().catch(()=>{});const n=ac.sampleRate*2;noise=ac.createBuffer(1,n,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 const loop=(f,q)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(out);s.start();return{b,g}};
 roll=loop(420,.7);grindN=loop(2600,2.5);if(opt.music)next()}

function env(g,t,a,d){g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.001,t+d)}
function hiss(t,f,a,d,to=out,type='highpass'){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type=type;b.frequency.value=f;env(g,t,a,d);s.connect(b).connect(g).connect(to);s.start(t,Math.random());s.stop(t+d)}
function tone(t,f,a,d,type,to,f2){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,a,d);o.connect(g).connect(to);o.start(t);o.stop(t+d)}
// ---- songs: public-domain (CC0) recordings, loaded one at a time
export const SONGS=[['skatefast','Skate Fast, Stay in School','3xBlast'],['waterpark','Now This Is A Waterpark!','3xBlast'],['ghostsurf','Ghost Surf Rock','Loyalty Freak Music'],['babe','Babe, You Look Poggers Tonight!','3xBlast'],['friends',"That's What Friends Do",'3xBlast'],['garage','Garage','Monplaisir'],['olive',"Let's Go, Olive Boy!",'3xBlast'],['keepgoing','The Best Move Is To Keep Going','3xBlast'],['nextweek',"I'll Blast You To Next Week",'3xBlast'],['jellyfish','A Band of Jellyfish','3xBlast'],['believe',"If You're Thinking About Giving Up, Think Again",'3xBlast'],['thanks','Thanks For Listening!','3xBlast']];
export const pl={off:{},vol:.7,sfx:.8,cur:-1,own:null,onsong:null,err:false};
try{const q=JSON.parse(localStorage.getItem('slacktide-music')||'{}');opt.music=q.on!==false;pl.off=q.off||{};if(q.vol>=0)pl.vol=q.vol;if(q.sfx>=0)pl.sfx=q.sfx}catch{}
const keep=()=>{try{localStorage.setItem('slacktide-music',JSON.stringify({on:opt.music,off:pl.off,vol:pl.vol,sfx:pl.sfx}))}catch{}};
let order=[],ask=0,hushed=false,fails=0;const files={};
const gain=()=>{if(mus)mus.gain.setTargetAtTime(opt.music?pl.vol*pl.vol*.75:0,ac.currentTime,.03)};
const go=()=>{if(opt.music&&!hushed&&tag?.src)tag.play().catch(()=>{})};
export async function play(i){const me=++ask;pl.cur=i;pl.own=null;pl.onsong?.(i<0?null:SONGS[i]);try{const n=SONGS[i][0];const url=files[n]??=await fetch('./m_'+n+'.mp3').then(r=>{if(!r.ok)throw new Error();return r.blob()}).then(b=>URL.createObjectURL(b));for(const k in files)if(k!=n){URL.revokeObjectURL(files[k]);delete files[k]}if(me!=ask)return;tag.loop=false;tag.src=url;fails=0;pl.err=false;go()}catch{if(me!=ask)return;pl.err=true;if(++fails<3)setTimeout(next_,800)}}
const next_=()=>next();
export function next(){const L=SONGS.map((_,i)=>i).filter(i=>!pl.off[SONGS[i][0]]);if(!L.length){ask++;pl.cur=-1;tag?.pause();return}order=order.filter(i=>L.includes(i));if(!order.length){order=[...L];for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}if(order[0]==pl.cur&&order.length>1)order.push(order.shift())}play(order.shift())}
export function toggle(i){const n=SONGS[i][0];pl.off[n]?delete pl.off[n]:pl.off[n]=1;keep();if(!pl.own&&(pl.cur==i&&pl.off[n]||pl.cur<0))next()}
export function volume(v){pl.vol=Math.max(0,Math.min(1,v));keep();gain()}
export function sfxVolume(v){pl.sfx=Math.max(0,Math.min(1,v));keep();if(out)out.gain.setTargetAtTime(pl.sfx*pl.sfx*1.56,ac.currentTime,.02)}
export function setMusic(v){opt.music=v;keep();gain();if(!tag)return;if(v){if(pl.cur<0&&!pl.own)next();else go()}else tag.pause()}
export function own(file){start();ask++;pl.own=file.name;pl.cur=-1;opt.music=true;keep();gain();tag.src=URL.createObjectURL(file);tag.loop=true;return tag.play()}
export function motion(st,sp,rail){if(!ac)return;const t=ac.currentTime;roll.g.gain.setTargetAtTime(st=='ground'?Math.min(.22,sp*.016):0,t,.04);roll.b.frequency.setTargetAtTime(260+sp*34,t,.05);grindN.g.gain.setTargetAtTime(st=='grind'?.3:0,t,.02);grindN.b.frequency.setTargetAtTime(rail?3300:1300,t,.02)}
export function fx(n){if(!ac)return;const t=ac.currentTime;({ollie(){hiss(t,900,.7,.06,out,'bandpass');tone(t,320,.4,.05,'triangle',out,120)},touch(){hiss(t,300,.8,.1,out,'lowpass');tone(t,120,.5,.1,'sine',out,60)},grind(){tone(t,1900,.12,.25,'square',out,1500);hiss(t,3000,.4,.08,out)},land(){tone(t,660,.12,.12,'triangle',out);tone(t+.08,990,.12,.2,'triangle',out)},bail(){for(let i=0;i<3;i++)hiss(t+i*.13,400,.8-.2*i,.14,out,'lowpass')},get(){[784,988,1318].forEach((f,i)=>tone(t+i*.07,f,.16,.25,'sine',out))},revert(){hiss(t,1200,.5,.22,out,'bandpass')},gull(){for(let i=0;i<3;i++)tone(t+i*.16,1500,.07,.14,'sawtooth',out,900)}})[n]?.()}
export function hush(v){hushed=v;if(!ac)return;if(v){ac.suspend();tag.pause()}else{ac.resume();go()}}
export const probe=end=>{if(end&&tag)tag.currentTime=tag.duration-.3;return tag&&{playing:!tag.paused,t:tag.currentTime,dur:tag.duration,ac:ac?.state,mus:mus?.gain.value,sfx:out?.gain.value}};
