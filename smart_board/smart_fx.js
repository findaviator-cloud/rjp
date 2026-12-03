/* 🎉 TV effects: confetti, taare, ring, emoji barish + khushi/udaas awaaz (WebAudio) — Guruji School ke liye */
(function(){
'use strict';
const SB=window.SB;if(!SB)return;
let cv=null,cx=null,parts=[],run=false,ac=null;
function init(){if(cv)return;cv=document.createElement('canvas');cv.id='sbFx';cv.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:39;pointer-events:none';document.body.appendChild(cv);cx=cv.getContext('2d');sz();addEventListener('resize',sz)}
function sz(){if(!cv)return;const d=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)}
function boardPt(x,y){const t=document.getElementById('tvc');if(!t)return[innerWidth/2,innerHeight/2];const r=t.getBoundingClientRect();return[r.left+(x+130)/1600*r.width,r.top+y/900*r.height]}
const COL=['#ff5252','#ffd54f','#69f0ae','#40c4ff','#e040fb','#ff9100','#ffffff'];
function add(p){parts.push(p);if(!run){run=true;last=performance.now();requestAnimationFrame(tick)}}
let last=0;
function tick(t){const dt=Math.min(.05,(t-last)/1000);last=t;cx.clearRect(0,0,innerWidth,innerHeight);
 parts=parts.filter(p=>{p.life-=dt;if(p.life<=0)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt;p.r+=(p.vr||0)*dt;
  const a=Math.min(1,p.life/.6);cx.save();cx.globalAlpha=a;cx.translate(p.x,p.y);
  if(p.k=='c'){cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6)}
  else if(p.k=='e'){cx.rotate(p.r);cx.font=p.s+'px serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(p.e,0,0)}
  else if(p.k=='o'){const q=1-p.life/p.L;cx.strokeStyle=p.c;cx.lineWidth=8*(1-q)+2;cx.beginPath();cx.arc(0,0,p.s*(.3+q*.9),0,7);cx.stroke()}
  cx.restore();return true});
 if(parts.length)requestAnimationFrame(tick);else{run=false;cx.clearRect(0,0,innerWidth,innerHeight)}}
function confetti(n,emoji){init();for(let i=0;i<n;i++){const x=Math.random()*innerWidth;add({k:emoji&&i%3==0?'e':'c',e:emoji&&emoji[i%emoji.length],c:COL[i%COL.length],s:emoji?34+Math.random()*26:10+Math.random()*10,x,y:-20-Math.random()*innerHeight*.4,vx:(Math.random()-.5)*160,vy:120+Math.random()*260,g:120,r:Math.random()*6,vr:(Math.random()-.5)*9,life:2.6+Math.random()*1.6,L:3})}}
function burst(x,y,emo,n){init();const[px,py]=boardPt(x,y);for(let i=0;i<n;i++){const a=Math.random()*6.283,v=160+Math.random()*320;add({k:'e',e:emo[i%emo.length],s:28+Math.random()*30,x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,g:420,r:0,vr:(Math.random()-.5)*6,life:1.2+Math.random()*.8,L:1.5})}}
function ring(x,y,r,c){init();const[px,py]=boardPt(x,y),t=document.getElementById('tvc'),k=t?t.getBoundingClientRect().width/1600:1;add({k:'o',x:px,y:py,s:(r||200)*k*1.2,c:c||'#00e676',vx:0,vy:0,life:.9,L:.9})}
/* ---- awaaz ---- */
function A(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ac&&ac.state=='suspended')ac.resume().catch(()=>{});return ac}
function tone(f,t0,d,type,v){const a=A();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type||'triangle';o.frequency.value=f;o.connect(g);g.connect(a.destination);const T=a.currentTime+t0;g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v||.18,T+.02);g.gain.exponentialRampToValueAtTime(.001,T+d);o.start(T);o.stop(T+d+.05)}
const SFX={ok(){[523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.28))},win(){[523,659,784,659,784,1047,1319].forEach((f,i)=>tone(f,i*.11,.35,'triangle',.2))},bad(){tone(260,0,.25,'sawtooth',.1);tone(190,.18,.35,'sawtooth',.1)},star(){tone(1319,0,.2,'sine');tone(1760,.1,.3,'sine')},bell(){tone(880,0,.8,'sine',.2);tone(1320,0,.6,'sine',.1)}};
SB.fx={confetti,burst,ring,sfx:k=>{try{SFX[k]&&SFX[k]()}catch(e){}}};
SB.msg.tfx=(c,m)=>{if(typeof role!=='undefined'&&role!=='tv')return true;
 switch(m.k){
  case 'confetti':confetti(110,['🎉','⭐','🎈','🌟','🍬']);SFX.win();break;
  case 'ring':ring(m.x,m.y,m.r,m.c);SFX.ok();break;
  case 'stars':burst(m.x==null?670:m.x,m.y==null?400:m.y,['⭐','🌟','✨','💛'],22);SFX.star();break;
  case 'bad':SFX.bad();break;
  case 'bell':SFX.bell();break;
  case 'party':confetti(80,['🐻','🐼','🐥','🦉','🐰','🎈']);SFX.win();break}
 return true};
})();
