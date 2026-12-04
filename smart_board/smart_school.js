/* 🐻 भालू गुरुजी स्कूल: तनिष्का (LKG) और त्रिशिका (Class 1) के लिए पूरा टीचर —
   पाठ पढ़ाना (चित्र/आकार/टेक्स्ट बोर्ड पर), आवाज़ TV + फ़ोन दोनों पर, क्विज़, बोलकर जवाब/सवाल,
   इनाम (⭐ 🔥), और "डेटा नहीं है" पर कॉपी-पेस्ट सेक्शन. */
(function(){
'use strict';
const SB=window.SB,GD=window.GURU_DATA;if(!SB||!GD)return;
const $=id=>document.getElementById(id);
const R=()=>typeof role!=='undefined'?role:'';
const AM=GD.audio||{};
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const sleepRaw=ms=>new Promise(r=>setTimeout(r,ms));
const hasDev=s=>/[ऀ-ॿ]/.test(s);
const lg=s=>hasDev(s)?'hi':'en';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- md5 (Hindi clip ke naam hi_<md5[:8]>.mp3 predict karne ke liye) ---------- */
function md5(str){const b=new TextEncoder().encode(str),n=b.length,w=[];for(let i=0;i<n;i++)w[i>>2]|=b[i]<<((i%4)*8);w[n>>2]|=0x80<<((n%4)*8);const L=(((n+8)>>6)+1)*16;for(let i=0;i<L;i++)w[i]=w[i]|0;w[L-2]=n*8;
 const K=[],S=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)|0;
 let a0=1732584193,b0=-271733879,c0=-1732584194,d0=271733878;
 for(let o=0;o<L;o+=16){let A=a0,B=b0,C=c0,D=d0;for(let i=0;i<64;i++){let F,g;if(i<16){F=(B&C)|(~B&D);g=i}else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}else if(i<48){F=B^C^D;g=(3*i+5)%16}else{F=C^(B|~D);g=(7*i)%16}
  F=(F+A+K[i]+w[o+g])|0;A=D;D=C;C=B;const s=S[(i>>4)*4+(i%4)];B=(B+((F<<s)|(F>>>(32-s))))|0}
  a0=(a0+A)|0;b0=(b0+B)|0;c0=(c0+C)|0;d0=(d0+D)|0}
 const hx=x=>{let r='';for(let i=0;i<4;i++)r+=((x>>(i*8))&255).toString(16).padStart(2,'0');return r};return hx(a0)+hx(b0)+hx(c0)+hx(d0)}
const slug=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'');
const pid=t=>hasDev(t)||!slug(t)?'hi_'+md5(t).slice(0,8):'en_'+slug(t);
const clipOf=(t,id)=>id?id:AM[t];
SB.md5=md5;SB.pid=pid;

/* ---------- missing audio list ---------- */
const MISS=new Map(Object.entries(LS.get('sbSchoolMiss',{})));
const saveMiss=()=>LS.set('sbSchoolMiss',Object.fromEntries(MISS));
function noteMiss(t,note){if(!t||t.length<2||MISS.has(t))return;MISS.set(t,note||'Guruji school line');saveMiss();updMiss()}
function missCSV(){let s='﻿file_name,language,text_to_speak,note\n';MISS.forEach((n,t)=>{s+=pid(t)+'.mp3,'+lg(t)+',"'+t.replace(/"/g,'""')+'",'+n+'\n'});return s}

/* ---------- audio play (phone aur TV dono ke liye same) ---------- */
const FAIL=new Set();let CUR=null,vcs=[];
const loadV=()=>{try{vcs=speechSynthesis.getVoices()||[]}catch(e){vcs=[]}};
if('speechSynthesis' in window){loadV();speechSynthesis.onvoiceschanged=loadV}
const voiceFor=l=>{const p=l=='en'?['en-in','en-gb','en']:['hi-in','hi'];for(const x of p){const v=vcs.find(v=>v.lang&&v.lang.replace('_','-').toLowerCase().startsWith(x));if(v)return v}return null};
function playHere(it){
 return new Promise(res=>{
  let done=false,tm;const fin=()=>{if(!done){done=true;clearTimeout(tm);res()}};
  const tts=()=>{try{if(!('speechSynthesis' in window)||!it.text)return fin();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(it.text.replace(/[→✔≈×÷−=]/g,m=>({'→':'','✔':'','≈':' ','×':' गुणा ','÷':' भाग ','−':' घटा ','=':' बराबर '}[m])));u.lang=it.lang=='en'?'en-IN':'hi-IN';const v=voiceFor(it.lang);if(v)u.voice=v;u.rate=.9;u.pitch=1.15;u.onend=fin;u.onerror=fin;clearTimeout(tm);tm=setTimeout(fin,it.text.length*230+2500);speechSynthesis.speak(u)}catch(e){fin()}};
  tm=setTimeout(fin,22000);
  if(it.src&&!FAIL.has(it.src)&&location.protocol!='file:'){
   try{const a=CUR=new Audio(it.src);a.preload='auto';a.onloadedmetadata=()=>{clearTimeout(tm);tm=setTimeout(fin,(a.duration||4)*1000+1800)};a.onended=fin;
    a.onerror=()=>{FAIL.add(it.src);if(it.miss)noteMiss(it.text,it.note);tts()};
    const p=a.play();if(p&&p.catch)p.catch(e=>{if(!e||e.name!=='NotAllowedError'){FAIL.add(it.src);if(it.miss)noteMiss(it.text,it.note)}tts()})}catch(e){tts()}}
  else{if(it.miss)noteMiss(it.text,it.note);tts()}})}
function stopHere(){try{if(CUR){CUR.pause();CUR=null}}catch(e){}try{speechSynthesis.cancel()}catch(e){}}
SB.playHere=playHere;

/* ---------- भालू SVG ---------- */
const BEAR='<svg viewBox="0 0 200 200" class="bsv"><g class="bb"><circle cx="45" cy="52" r="26" fill="#8d5a2b"/><circle cx="155" cy="52" r="26" fill="#8d5a2b"/><circle cx="45" cy="52" r="14" fill="#e8b98a"/><circle cx="155" cy="52" r="14" fill="#e8b98a"/><ellipse cx="100" cy="112" rx="70" ry="66" fill="#a8703a"/><ellipse cx="100" cy="134" rx="38" ry="28" fill="#f1d3a8"/><circle cx="72" cy="100" r="9" fill="#222"/><circle cx="128" cy="100" r="9" fill="#222"/><circle cx="75" cy="97" r="3" fill="#fff"/><circle cx="131" cy="97" r="3" fill="#fff"/><circle cx="72" cy="100" r="18" fill="none" stroke="#333" stroke-width="3"/><circle cx="128" cy="100" r="18" fill="none" stroke="#333" stroke-width="3"/><path d="M90 100h20" stroke="#333" stroke-width="3"/><ellipse cx="100" cy="122" rx="11" ry="7" fill="#3b2412"/><path d="M82 138Q100 154 118 138" stroke="#3b2412" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse class="mt" cx="100" cy="143" rx="13" ry="4" fill="#7a1f1f"/><circle cx="52" cy="124" r="9" fill="#ff8a80" opacity=".5"/><circle cx="148" cy="124" r="9" fill="#ff8a80" opacity=".5"/><path d="M36 62L100 34L164 62L100 86Z" fill="#222"/><rect x="82" y="78" width="36" height="14" rx="3" fill="#333"/><path d="M164 62v28" stroke="#ffd54f" stroke-width="4"/><circle cx="164" cy="94" r="6" fill="#ffd54f"/></g></svg>';
const BEARCSS=`.bsv{width:100%;height:100%;display:block;overflow:visible}.bsv .mt{transform-box:fill-box;transform-origin:center;transform:scaleY(.25)}.talk .bsv .mt{animation:bmt .22s infinite alternate}@keyframes bmt{to{transform:scaleY(2.8)}}.cheer .bsv{animation:bjp .5s 4}@keyframes bjp{50%{transform:translateY(-14%) rotate(-6deg)}}.sad .bsv{transform:rotate(-8deg) translateY(4%)}.think .bsv{transform:rotate(6deg)}`;

/* ---------- TV taraf: bhaalu overlay, caption, sound unlock, effects ---------- */
let tvReady=false,tvInit=false;
function tvUI(){
 if(tvInit||R()!=='tv')return;tvInit=true;
 const st=document.createElement('style');st.textContent=BEARCSS+`#sbBear{position:fixed;right:1.2vw;bottom:1vh;width:15vw;max-width:240px;aspect-ratio:1;z-index:40;display:none;pointer-events:none;filter:drop-shadow(0 6px 12px #0008)}#sbBear.on{display:block}
 #sbCap{position:fixed;left:3vw;right:19vw;bottom:2.2vh;z-index:41;display:none;background:#000b;color:#fff;border-radius:16px;padding:1.1vh 1.6vw;font-size:clamp(18px,2.6vw,44px);line-height:1.3;text-align:center;border:2px solid #ffd54f}#sbCap.on{display:block}
 #sbUnlock{position:fixed;left:2vw;top:2vh;z-index:60;font-size:clamp(16px,2vw,32px);padding:1vh 1.6vw;border-radius:40px;border:0;background:#ff9800;color:#000;font-weight:700;cursor:pointer;box-shadow:0 4px 14px #0008}#sbUnlock.ok{background:#22c55e;opacity:.85}`;
 document.head.appendChild(st);
 const b=document.createElement('div');b.id='sbBear';b.innerHTML=BEAR;document.body.appendChild(b);
 const c=document.createElement('div');c.id='sbCap';document.body.appendChild(c);
 const u=document.createElement('button');u.id='sbUnlock';u.textContent='🔊 आवाज़ चालू करने के लिए दबाइए';document.body.appendChild(u);
 const unlock=()=>{if(tvReady)return;tvReady=true;try{const a=new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');a.play().catch(()=>{});speechSynthesis.speak(new SpeechSynthesisUtterance(' '))}catch(e){}
  u.textContent='🔊 TV आवाज़ चालू ✓';u.classList.add('ok');setTimeout(()=>{u.style.display='none'},2500);SB.bcast({t:'tready',on:true})};
 u.onclick=unlock;['pointerdown','keydown'].forEach(e=>document.addEventListener(e,unlock,{once:false,passive:true}));
 SB.tvUnlock=unlock}
setInterval(tvUI,800);
const bearEl=()=>$('sbBear');
let capT=0;
SB.msg.tping=(c,m)=>{tvUI();SB.bcast({t:'tready',on:tvReady});return true};
SB.msg.tbear=(c,m)=>{tvUI();const b=bearEl();if(!b)return true;if('on' in m)b.classList.toggle('on',!!m.on);['cheer','sad','think'].forEach(k=>b.classList.toggle(k,m.mood==k));if('talk' in m)b.classList.toggle('talk',!!m.talk);if(m.on===false){$('sbCap').classList.remove('on')}return true};
SB.msg.tav=(c,m)=>{tvUI();const b=bearEl(),cp=$('sbCap');if(b){b.classList.add('on','talk')}if(cp&&m.text&&m.cap!==false){cp.textContent=m.text;cp.classList.add('on');clearTimeout(capT)}
 playHere(m).then(()=>{if(b)b.classList.remove('talk');if(cp){clearTimeout(capT);capT=setTimeout(()=>cp.classList.remove('on'),1400)}SB.bcast({t:'tavend',k:m.k})});return true};
SB.msg.tavstop=()=>{stopHere();const b=bearEl();if(b)b.classList.remove('talk');return true};
SB.msg.tsfx=(c,m)=>true;

/* ---------- phone taraf: state ---------- */
const PROF={
 tan:{id:'tan',name:'तनिष्का',cls:'LKG',sub:'tan',ok:['ph_tok1'],sahi:'ph_sahi_tan',galat:'ph_galat_tan',speak:'ph_tspeak',great:'ph_tgreat',win:'ph_twin',hello:null,emoji:'👧'},
 tri:{id:'tri',name:'त्रिशिका',cls:'Class 1',sub:'tri',ok:['ph_ok1','ph_ok2','ph_ok3'],sahi:'ph_sahi_tri',galat:'ph_galat_tri',speak:'ph_speak',great:'ph_great',win:'ph_win',hello:'ph_hello',emoji:'👩‍🎓'}};
const S=Object.assign({prof:'tri',out:'auto',tv:false,stars:{tan:0,tri:0},streak:{tan:{d:'',n:0},tri:{d:'',n:0}},prog:{tan:{},tri:{}},log:[],att:{tan:{},tri:{}},les:{tan:0,tri:0},wrong:{tan:{},tri:{}},readOpts:true,all:false,rounds:6},LS.get('sbSchool',{}));
const saveS=()=>LS.set('sbSchool',{prof:S.prof,out:S.out,stars:S.stars,streak:S.streak,prog:S.prog,log:S.log.slice(-600),att:S.att,les:S.les,wrong:S.wrong,readOpts:S.readOpts,rounds:S.rounds});
const P=()=>PROF[S.prof]||PROF.tri;
const today=()=>new Date().toISOString().slice(0,10);
function markAtt(){(S.att[S.prof]||(S.att[S.prof]={}))[today()]=1;saveS()}
const itKey=it=>String(it.t)+'|'+String(it.q||'');
function logQ(sum,q,ok,tries){const c=sum.ctx||[],ch=c[0]||{},sj=c[1]||{};S.log.push({d:today(),p:S.prof,s:sj.name||sj.id||'?',c:ch.hi||ch.en||'',k:String(q.it.t).slice(0,30),ok:ok?1:0,r:tries?1:0});if(S.log.length>700)S.log.splice(0,S.log.length-600);
 const w=S.wrong[S.prof]||(S.wrong[S.prof]={});const k=itKey(q.it);
 if(!ok){const it=q.it;w[k]={it:{id:it.id,t:it.t,g:it.g,q:it.q,m:it.m,ic:it.ic,d:it.d,alt:it.alt},n:((w[k]&&w[k].n)||0)+1,s:sj.name||'',d:today()}}
 else if(w[k]&&!tries){delete w[k]}
 saveS()}
let NOTES=LS.get('sbSchoolNotes',[]);const saveNotes=()=>LS.set('sbSchoolNotes',NOTES);
const ASKED=LS.get('sbSchoolAsked',[]);
const RUN={id:0,paused:false,answer:null,state:'idle'};
let waiters=new Set(),tavWait={},tavSeq=0,rec=null;
const outMode=()=>S.out=='auto'?(S.tv?'tv':'phone'):S.out;

function uiCap(t){const e=$('sCap');if(e)e.textContent=t||''}
function uiBear(on,mood,talk){const b=$('sBearBox');if(!b)return;if(on!=null)b.parentElement.classList.toggle('on',on);['cheer','sad','think'].forEach(k=>b.classList.toggle(k,mood==k));if(talk!=null)b.classList.toggle('talk',!!talk)}
function tvBear(m){if(R()=='phone')SB.send(Object.assign({t:'tbear'},m))}

function tvSay(it){return new Promise(res=>{const k=++tavSeq;let f=setTimeout(()=>{delete tavWait[k];res()},(it.text||'').length*230+7000);tavWait[k]=()=>{clearTimeout(f);res()};SB.send(Object.assign({t:'tav',k},it))})}
function race(p){return Promise.race([p,new Promise(r=>{const f=()=>r();waiters.add(f);p.then(()=>waiters.delete(f),()=>waiters.delete(f))})])}
function skipNow(){stopHere();SB.send({t:'tavstop'});[...waiters].forEach(f=>f());waiters.clear();Object.values(tavWait).forEach(f=>f())}
async function say(text,o={}){
 if(!text)return;const my=RUN.id;uiCap(text);
 const id=clipOf(text,o.id);const it={src:'../audio/'+(id||pid(text))+'.mp3',text,lang:o.lang||lg(text),miss:!id,note:o.note,cap:o.cap};
 const m=outMode(),jobs=[];uiBear(true,null,true);tvBear({on:true,talk:true});
 if(m!='tv')jobs.push(playHere(it));if(m!='phone')jobs.push(tvSay(it));
 await race(Promise.all(jobs));uiBear(null,null,false);tvBear({talk:false});
 if(RUN.id!==my&&o.guard)throw 0}
SB.say=(t,o)=>say(t,o);

/* ---------- board scenes ---------- */
const STY=['rainbow','royal','neon','saffron','emerald','fire'];
const draw=(ops,o={})=>SB.send(Object.assign({t:'tdraw',nh:true,ops:ops.filter(Boolean)},o));
const tx=(text,x,y,size,color,o={})=>Object.assign({o:'t',text,x,y,size,color:color||'#fff'},o);
const sh=(type,x,y,w,h,color,o={})=>Object.assign({o:'s',type,x,y,w,h,color,lw:6},o);
const CX=670;
const EMO=['🍎','⭐','🎈','🐟','🍓','🚗','🌸','🐥'];
function emojiRows(n,e,y,size){const ops=[];const per=10,rows=Math.ceil(n/per);for(let r=0;r<rows;r++){const k=Math.min(per,n-r*per);ops.push(tx(e.repeat(k),CX,y+r*(size*1.15),size,'#fff'))}return ops}
function mathVisual(q,ans){
 let m=q.match(/^\s*(\d+)\s*([+\-−×x*÷])\s*(\d+)\s*=\s*\?/);if(!m)return null;const a=+m[1],b=+m[3],op=m[2];const e=EMO[(a+b)%EMO.length];
 if(op=='+'&&a<=10&&b<=10)return{eq:a+' + '+b+' = '+ans,ops:[tx(e.repeat(a),CX-300,500,a>6?62:80),tx('➕',CX,500,80),tx(e.repeat(b),CX+300,500,b>6?62:80)]};
 if((op=='-'||op=='−')&&a<=12&&b<=a)return{eq:a+' − '+b+' = '+ans,ops:[tx(e.repeat(a-b)+'❌'.repeat(b),CX,500,a>8?64:84)]};
 if((op=='×'||op=='x'||op=='*')&&a<=10&&b<=10&&a*b<=60){const ops=[];for(let r=0;r<a;r++)ops.push(tx(e.repeat(b),CX,430+r*(a>5?44:62),a>5?44:58));return{eq:a+' × '+b+' = '+ans,ops}}
 return null}
function sceneTitle(subj,chap,who){
 return[tx(subj.icon||'📚',CX,300,300),tx(chap.hi&&hasDev(chap.hi)?chap.hi:chap.en,CX,560,96,'#ffd54f',{w:1200,al:'c',style:'royal',fit:200}),tx(chap.en&&chap.en!==chap.hi?chap.en:'',CX,700,52,'#bde0fe',{w:1200,al:'c'}),sh('star',150,150,110,110,'#ffd54f',{fill:2}),sh('star',1230,170,80,80,'#ff80ab',{fill:2}),sh('star',1180,620,60,60,'#69f0ae',{fill:2}),tx(who,CX,830,40,'#9fb3c8')]}
function sceneItem(chap,it,i,n,idx){
 const ops=[tx('📖 '+(chap.hi&&hasDev(chap.hi)?chap.hi:chap.en)+'   ·   '+(i+1)+' / '+n,CX,64,38,'#9fb3c8',{w:1200,al:'c'})];
 const a=String(it.g||it.t),mv=it.q&&mathVisual(it.q,it.t);
 if(mv){ops.push(tx(mv.eq,CX,210,150,'#ffd54f',{style:STY[idx%STY.length],w:1250,al:'c',fit:240}),...mv.ops);}
 else{
  if(it.read&&(String(it.t).length>22||it.body)){const body=it.body?String(it.t)+': '+it.body:String(it.t);ops.push(tx(it.ic||'📖',CX,190,190),tx(body,CX,520,76,'#fff',{w:1200,al:'c',fit:100,mh:430}))}
  else if(it.pron){ops.push(tx(it.ic||'⭐',260,300,230),tx(String(it.t),920,270,170,'#fff',{w:820,al:'c',style:STY[idx%STY.length],fit:230}),sh('line',920,420,640,0,'#ffd54f',{lw:8}),tx('🗣 '+it.pron,920,500,72,'#bde0fe',{w:820,al:'c',fit:90}),it.note?tx('⚠️ '+it.note,CX,780,44,'#ffcc80',{w:1200,al:'c',fit:60}):null)}
  else ops.push(tx(it.ic||'⭐',420,330,300),tx(String(it.t),980,330,170,'#fff',{w:700,al:'c',style:STY[idx%STY.length],fit:300}),sh('line',980,480,560,0,'#ffd54f',{lw:8}));
  if(/^\d+$/.test(String(it.t))&&+it.t>0&&+it.t<=20)ops.push(...emojiRows(+it.t,EMO[+it.t%EMO.length],540,70))}
 const meaning=it.m&&it.m!==it.t?it.m:'';
 if(meaning)ops.push(tx(meaning,CX,mv?700:(/^\d+$/.test(String(it.t))?730:640),58,'#c8f7c5',{w:1200,al:'c',fit:150}));
 return ops}
function sceneQuiz(q,i,n){
 const cols=['#e53935','#1e88e5','#43a047'],ops=[tx('❓ सवाल '+(i+1)+' / '+n,CX,64,38,'#9fb3c8',{w:1200,al:'c'}),tx(q.q,CX,230,84,'#fff',{w:1200,al:'c',fit:260,style:'chalk'})];
 if(q.it.ic)ops.push(tx(q.it.ic,CX,120,70));
 q.opts.forEach((o,k)=>{const x=250+k*400;ops.push(sh('rrect',x,560,360,210,cols[k],{fill:2,lw:6,tg:'c'+k}),tx('ABC'[k],x-140,490,60,'#ffffffcc',{tg:'l'+k}),tx(o,x,575,100,'#fff',{w:320,al:'c',fit:150,tg:'o'+k}))});
 return ops}

/* ---------- curriculum helpers ---------- */
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const SUBJ=()=>{const base=GD.tri.subjects.slice();const notes=NOTES.length?[{id:'notes',icon:'📋',name:'मेरे पाठ',for:'all',chapters:NOTES}]:[];return base.concat(notes)};
const subjFor=p=>SUBJ().filter(s=>S.all||s.for==p.sub||s.for=='all');
const findChap=id=>{for(const s of SUBJ()){const c=s.chapters.find(c=>c.id==id);if(c)return[s,c]}return[]};
function mkQ(it,chap,subj){
 if(it.read||!it.q)return null;const ans=String(it.g||it.t);let d=(it.d||[]).map(String).filter(x=>x&&x!==ans).slice(0,2);
 if(d.length<2){const pool=[];chap.items.forEach(x=>{if(x.read)return;const a=String(x.g||x.t);if(a!==ans&&!pool.includes(a))pool.push(a)});
  if(pool.length<2)subj.chapters.forEach(c=>c.items.forEach(x=>{if(x.read)return;const a=String(x.g||x.t);if(a!==ans&&!pool.includes(a)&&pool.length<40)pool.push(a)}));
  shuffle(pool).forEach(a=>{if(d.length<2&&!d.includes(a))d.push(a)})}
 if(d.length<1)return null;const opts=shuffle([ans,...d]);return{it,ans,opts,ix:opts.indexOf(ans),q:it.q}}

/* ---------- run control ---------- */
const alive=my=>{if(RUN.id!==my)throw 0};
async function gate(my){while(RUN.paused){await sleepRaw(200);alive(my)}alive(my)}
async function wait(ms,my){const t0=Date.now();while(Date.now()-t0<ms){await sleepRaw(80);alive(my);if(RUN.skip){RUN.skip=false;return}}await gate(my)}
function stopAll(){RUN.id++;RUN.paused=false;RUN.skip=false;RUN.answer=null;RUN.state='idle';skipNow();stopListen();hideBar();tvBear({on:false,talk:false});uiBear(false)}
function showBar(on){const b=$('sBar');if(b)b.style.display=on?'flex':'none'}
function hideBar(){showBar(false);const o=$('sOpts');if(o)o.innerHTML=''}
function stars(n){S.stars[S.prof]=(S.stars[S.prof]||0)+n;const t=new Date().toISOString().slice(0,10),s=S.streak[S.prof]||(S.streak[S.prof]={d:'',n:0});
 if(s.d!==t){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);s.n=s.d===y?s.n+1:1;s.d=t}saveS();updHead()}
const rank=n=>n>=100?'🏆':n>=60?'🥇':n>=30?'🥈':n>=10?'🥉':'🌱';

/* ---------- quiz ---------- */
const norm=s=>String(s).toLowerCase().replace(/[.,!?'"।\-]/g,' ').replace(/\s+/g,' ').trim();
const LET={a:0,'ए':0,'ऐ':0,'a.':0,b:1,'बी':1,'bee':1,'be':1,c:2,'सी':2,'see':2,'sea':2};
function matchVoice(alts,q){
 for(const a of alts){const t=norm(a);if(!t)continue;
  for(let k=0;k<q.opts.length;k++){const o=norm(q.opts[k]);if(o&&(t==o||(o.length>1&&(' '+t+' ').includes(' '+o+' '))))return k}
  if(q.it.alt&&q.it.alt.some(x=>norm(x)==t||(norm(x).length>1&&(' '+t+' ').includes(' '+norm(x)+' '))))return q.ix;
  if(t in LET)return LET[t]}
 return -1}
function stopListen(){try{rec&&rec.stop()}catch(e){}rec=null;const b=$('sMic');if(b)b.classList.remove('on')}
function listen(lang,cb,errCb){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){SB.toast('🎤 इस ब्राउज़र में आवाज़ पहचान नहीं है — Chrome में खोलें',4000);errCb&&errCb();return}
 stopListen();stopHere();const r=rec=new SR();r.lang=lang;r.interimResults=false;r.maxAlternatives=5;let got=false;
 r.onstart=()=>{const b=$('sMic');if(b)b.classList.add('on');uiCap('🎙 सुन रहा हूँ…')};
 r.onresult=e=>{got=true;const al=[];for(const x of e.results[0])al.push(x.transcript);cb(al)};
 r.onerror=e=>{SB.toast('🎤 '+(e.error=='not-allowed'?'माइक की अनुमति दें':e.error=='network'?'आवाज़ पहचान को इंटरनेट चाहिए':e.error),3500);errCb&&errCb()};
 r.onend=()=>{const b=$('sMic');if(b)b.classList.remove('on');if(!got&&errCb)errCb()};
 try{r.start()}catch(e){errCb&&errCb()}}
function getAnswer(my,q){
 return new Promise(res=>{RUN.answer=v=>{RUN.answer=null;res(v)};
  const mic=$('sMic');if(mic)mic.onclick=()=>{listen(hasDev(q.ans)?'hi-IN':'en-IN',al=>{const k=matchVoice(al,q);if(k>=0)RUN.answer&&RUN.answer(k);else{SB.toast('🤔 समझ नहीं आया ("'+al[0]+'") — बटन दबाइए',3500)}})}})}
async function quizOne(my,q,i,n,sum){
 const P0=P();draw(sceneQuiz(q,i,n),{clear:true,bg:'green'});tvBear({mood:null});
 const ob=$('sOpts');ob.innerHTML='';q.opts.forEach((o,k)=>{const b=document.createElement('button');b.className='qo q'+k;b.innerHTML='<b>'+'ABC'[k]+'</b> '+esc(o);b.onclick=()=>RUN.answer&&RUN.answer(k);ob.appendChild(b)});
 showBar(true);let tries=0;
 const ask=async()=>{await say(q.it.qs&&!hasDev(q.q)&&hasDev(q.it.qs)?q.it.q:q.q,{guard:1});if(S.readOpts)for(let k=0;k<q.opts.length;k++){if(RUN.answer===null)break;await say(q.opts[k],{guard:1});alive(my)}};
 ask().catch(()=>{});
 for(;;){
  const k=await getAnswer(my,q);alive(my);skipNow();
  if(k=='skip'){return 'skip'}if(k=='repeat'){ask().catch(()=>{});continue}
  const ctr=250+k*400;
  if(k==q.ix){
   draw([{o:'set',tg:'c'+k,patch:{color:'#00c853'}},...[0,1,2].filter(z=>z!=k).map(z=>({o:'set',tg:'c'+z,patch:{color:'#455a64'}}))]);
   SB.send({t:'tfx',k:'confetti'});SB.send({t:'tfx',k:'ring',x:ctr,y:560,r:200,c:'#00e676'});SB.send({t:'tfx',k:'stars',x:ctr,y:560});
   tvBear({mood:'cheer'});uiBear(true,'cheer');stars(tries?1:2);sum.ok++;sum.pts+=tries?1:2;logQ(sum,q,true,tries);
   await say(P0.ok[Math.floor(Math.random()*P0.ok.length)]?'':'',{}).catch(()=>{});
   const clip=P0.ok[(i)%P0.ok.length];await say(P0.id=='tan'?'शाबाश तनिष्का!':'शाबाश त्रिशिका!',{id:clip,guard:1});
   await say(q.ans,{guard:1});await wait(700,my);return 'ok'}
  tries++;
  draw([{o:'set',tg:'c'+k,patch:{color:'#455a64'}}]);tvBear({mood:'sad'});uiBear(true,'sad');
  const ob2=ob.children[k];if(ob2){ob2.disabled=true;ob2.style.opacity=.4}
  if(tries>=2){
   draw([{o:'set',tg:'c'+q.ix,patch:{color:'#00c853'}}]);SB.send({t:'tfx',k:'ring',x:250+q.ix*400,y:560,r:180,c:'#ffeb3b'});
   await say(P0.galat?(P0.id=='tan'?'गलत तनिष्का!':'गलत त्रिशिका!'):'गलत!',{id:P0.galat,guard:1});await say('सही जवाब है: ',{guard:1});await say(q.ans,{guard:1});await wait(900,my);logQ(sum,q,false,tries);return 'miss'}
  await say(P0.id=='tan'?'कोई बात नहीं तनिष्का, फिर कोशिश करो!':'',{id:P0.id=='tri'?'ph_try':undefined,guard:1}).catch(()=>{});
  if(P0.id=='tri')uiCap('कोई बात नहीं त्रिशिका, फिर कोशिश करो!');
  tvBear({mood:null});uiBear(true,null)}}
async function runQuiz(my,items,chap,subj,sum){sum.ctx=[chap,subj];
 const qs=items.map(it=>mkQ(it,chap,subj)).filter(Boolean);if(!qs.length)return;
 for(let i=0;i<qs.length;i++){alive(my);await gate(my);const r=await quizOne(my,qs[i],i,qs.length,sum);sum.n++;if(r=='skip')sum.skip++}hideBar()}

/* ---------- teaching ---------- */
async function teachItems(my,chap,subj,items,first,mode){
 const P0=P();
 for(let i=0;i<items.length;i++){
  alive(my);await gate(my);const it=items[i];
  draw(sceneItem(chap,it,i,items.length,i),first&&i==0?{page:true,bg:'green'}:{clear:true,bg:'green'});
  tvBear({mood:null});showBar(true);$('sOpts').innerHTML='';
  const word=String(it.t);
  if(it.read){if(it.sp&&it.sp.length){for(const z of it.sp){await say(z,{guard:1});alive(my)}}else await say(word,{guard:1});await wait(600,my);continue}
  if(it.sp&&it.sp.length){for(const z of it.sp){await say(z,{guard:1});alive(my);await wait(250,my)}}
  else{await say(word,{guard:1});alive(my);
  if(it.m&&it.m!==word){await say(it.m,{guard:1})}}
  alive(my);
  await say('अब तुम बोलो '+(P0.name)+'!',{id:P0.speak,guard:1});await wait(2600,my);
  await say(P0.id=='tan'?'बहुत अच्छा बोला तनिष्का!':'बहुत अच्छा बोला त्रिशिका!',{id:P0.great,guard:1});await wait(400,my)}}
async function recap(my,chap,items){
 const ops=[tx('🔁 दोहराते हैं',CX,70,60,'#ffd54f',{style:'royal'})];const n=items.length,cols=n>6?4:3,rw=Math.ceil(n/cols);
 items.forEach((it,k)=>{const c=k%cols,r=Math.floor(k/cols),x=CX-((cols-1)*150)+c*300,y=260+r*(rw>2?170:220);ops.push(tx(it.ic||'⭐',x,y,rw>2?90:120),tx(String(it.t),x,y+(rw>2?85:110),rw>2?44:56,'#fff',{w:280,al:'c',fit:70}))});
 draw(ops,{clear:true,bg:'green'});await say('चलो, एक बार फिर देखते हैं!',{guard:1});await wait(1800+n*350,my)}
function resultScene(sum,name,total){
 const ratio=total?sum.ok/total:1,st=ratio>=.8?3:ratio>=.5?2:1;
 draw([tx('🏅',CX,200,230),tx('शाबाश '+name+'!',CX,420,110,'#ffd54f',{style:'rainbow',w:1200,al:'c'}),tx('⭐'.repeat(st)+'☆'.repeat(3-st),CX,560,120),tx('सही: '+sum.ok+' / '+total+'   ·   ⭐ '+sum.pts,CX,690,60,'#c8f7c5',{w:1200,al:'c'}),tx('कुल ⭐ '+S.stars[S.prof]+'  '+rank(S.stars[S.prof]),CX,780,50,'#9fb3c8',{w:1200,al:'c'})],{clear:true,bg:'green'});
 SB.send({t:'tfx',k:'confetti'});tvBear({mood:'cheer'});uiBear(true,'cheer');return st}
async function chapterFlow(my,subj,chap,mode,first){
 markAtt();const P0=P(),items=chap.items.slice(),R6=Math.max(3,S.rounds|0||6),sum={ok:0,n:0,pts:0,skip:0};let total=0;
 draw(sceneTitle(subj,chap,P0.name+' ('+P0.cls+')'),first?{page:true,bg:'green'}:{clear:true,bg:'green'});
 showBar(true);
 if(first){await say(P0.id=='tri'?'नमस्ते त्रिशिका! चलो आज कुछ नया सीखते हैं।':'नमस्ते तनिष्का! चलो आज कुछ नया सीखते हैं।',{id:P0.hello,guard:1})}
 await say(hasDev(chap.hi||'')?chap.hi:chap.en,{guard:1});await wait(500,my);
 for(let a=0;a<items.length;a+=R6){
  const part=items.slice(a,a+R6);
  if(mode!='quiz'){await teachItems(my,chap,subj,part,first&&a==0,mode);if(part.length>2&&mode!='teach')await recap(my,chap,part)}
  else draw([],{clear:true,bg:'green'});
  if(mode!='teach'){await say('अब क्विज़ टाइम!',{guard:1});const before=sum.n;await runQuiz(my,part,chap,subj,sum);total+=sum.n-before}}
 if(mode=='teach'){draw([tx('✅',CX,300,300),tx('पाठ पूरा!',CX,600,110,'#ffd54f',{style:'royal'})],{clear:true,bg:'green'});SB.send({t:'tfx',k:'stars'});await say('पाठ पूरा हुआ। शाबाश!',{guard:1});return sum}
 if(total){const st=resultScene(sum,P0.name,total);stars(st);S.les[S.prof]=(S.les[S.prof]||0)+1;const pr=S.prog[S.prof];pr[chap.id]=Math.max(pr[chap.id]||0,Math.round(sum.ok/total*100));saveS();
  await say(P0.id=='tri'?'शाबाश त्रिशिका! तुमने सारे जवाब सही दिए!':'शाबाश तनिष्का! तुमने सारे जवाब सही दिए!',{id:sum.ok==total?P0.win:undefined,guard:1});await wait(1500,my);renderChaps()}
 return sum}
function flatSubj(){const sj=subjFor(P()),ch=[];sj.forEach(x=>x.chapters.forEach(c=>ch.push(c)));return{id:'all',name:'सब',icon:'🎲',chapters:ch}}
async function startPseudo(chap,mode){stopAll();const my=++RUN.id;RUN.state='run';SB.closeSheet();tvPing();
 try{await chapterFlow(my,flatSubj(),chap,mode||'quiz',true)}catch(e){if(e!==0)console.error(e)}
 if(RUN.id==my){hideBar();tvBear({talk:false});RUN.state='idle'}}
function startRevision(){const w=Object.values(S.wrong[S.prof]||{});if(!w.length){SB.toast('🎉 कोई गलत सवाल बाकी नहीं!',3000);return}
 const items=shuffle(w).slice(0,6).map(x=>Object.assign({},x.it));startPseudo({id:'rev',en:'Revision',hi:'दोहराई',items},'both')}
function startDaily(){const pool=[];subjFor(P()).forEach(x=>x.chapters.forEach(c=>c.items.forEach(i=>{if(i.q&&!i.read)pool.push(i)})));
 if(!pool.length){SB.toast('कोई सवाल नहीं मिला',3000);return}
 startPseudo({id:'daily'+today(),en:'Daily Challenge',hi:'रोज़ का चैलेंज',items:shuffle(pool).slice(0,5)},'quiz')}
async function startChapter(subjId,chapId,mode){
 const[subj,chap]=findChap(chapId);if(!subj)return;stopAll();const my=++RUN.id;RUN.state='run';SB.closeSheet();tvPing();
 try{await chapterFlow(my,subj,chap,mode||'both',true)}catch(e){if(e!==0)console.error(e)}
 if(RUN.id==my){hideBar();tvBear({talk:false});RUN.state='idle'}}
/* ---------- aaj ka school (poori routine) ---------- */
async function startDay(){
 stopAll();const my=++RUN.id;RUN.state='run';SB.closeSheet();tvPing();const P0=P();
 const days=['रविवार','सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार'],d=new Date();
 try{
  draw([tx('🏫',CX,230,260),tx('भालू गुरुजी स्कूल',CX,470,100,'#ffd54f',{style:'royal',w:1250,al:'c'}),tx(days[d.getDay()]+' · '+d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear(),CX,600,56,'#bde0fe',{w:1200,al:'c'}),tx(P0.name+' ('+P0.cls+')',CX,700,60,'#fff',{w:1200,al:'c',style:'rainbow'})],{page:true,bg:'green'});
  showBar(true);SB.send({t:'tfx',k:'confetti'});
  await say(P0.id=='tri'?'नमस्ते त्रिशिका! चलो आज कुछ नया सीखते हैं।':'नमस्ते तनिष्का! चलो स्कूल शुरू करते हैं।',{id:P0.hello,guard:1});
  await say('आज '+days[d.getDay()]+' है।',{guard:1});await wait(500,my);
  const subs=subjFor(P0).filter(s=>s.id!='notes'),pick=[];const seed=d.getDate()+d.getMonth()*31;
  for(let k=0;k<3&&subs.length;k++){const s=subs[(seed+k*2)%subs.length];const pr=S.prog[S.prof];const ch=s.chapters.find(c=>!(pr[c.id]>=80))||s.chapters[0];if(ch&&!pick.find(p=>p[1].id==ch.id))pick.push([s,ch])}
  for(let k=0;k<pick.length;k++){
   alive(my);draw([tx('🔔',CX,250,260),tx('पीरियड '+(k+1),CX,520,110,'#ffd54f',{style:'royal',w:1200,al:'c'}),tx(pick[k][0].icon+' '+pick[k][0].name,CX,670,80,'#fff',{w:1200,al:'c'})],{clear:true,bg:'green'});
   await say('पीरियड '+(k+1)+' शुरू!',{guard:1});await wait(800,my);
   const small=Object.assign({},pick[k][1],{items:pick[k][1].items.slice(0,4)});
   await chapterFlow(my,pick[k][0],small,'both',false);
   if(k<pick.length-1){draw([tx('🍎🥪🧃',CX,280,200),tx('ब्रेक टाइम!',CX,540,120,'#ffd54f',{style:'rainbow',w:1200,al:'c'})],{clear:true,bg:'green'});SB.send({t:'tfx',k:'stars'});await say('ब्रेक टाइम! थोड़ा पानी पी लो।',{guard:1});await wait(2500,my)}}
  draw([tx('🎒',CX,220,240),tx('आज की छुट्टी!',CX,470,110,'#ffd54f',{style:'royal',w:1200,al:'c'}),tx('कुल ⭐ '+S.stars[S.prof]+'  '+rank(S.stars[S.prof])+'   🔥 '+(S.streak[S.prof].n||0)+' दिन',CX,620,64,'#c8f7c5',{w:1200,al:'c'}),tx('कल फिर आना '+P0.name+'!',CX,740,56,'#bde0fe',{w:1200,al:'c'})],{clear:true,bg:'green'});
  SB.send({t:'tfx',k:'confetti'});tvBear({mood:'cheer'});await say('आज का स्कूल खत्म। कल फिर मिलेंगे। टाटा!',{guard:1});await wait(1500,my)
 }catch(e){if(e!==0)console.error(e)}
 if(RUN.id==my){hideBar();tvBear({talk:false});RUN.state='idle'}}

/* ---------- sawaal poochna: curriculum se dhundhna / data nahi hai ---------- */
function findItem(q){
 const t=norm(q);if(!t)return null;const toks=t.split(' ').filter(x=>x.length>0);let best=null,bs=0;
 SUBJ().forEach(s=>s.chapters.forEach(c=>c.items.forEach(it=>{
  const keys=[it.t,it.g,...(it.alt||[])].filter(Boolean).map(x=>norm(String(x)));let sc=0;
  keys.forEach(k=>{if(!k)return;if(k==t)sc=Math.max(sc,10);else if(k.length>=2&&(' '+t+' ').includes(' '+k+' '))sc=Math.max(sc,5+k.length/10);else if(toks.includes(k))sc=Math.max(sc,4)});
  if(it.q&&norm(it.q)==t)sc=Math.max(sc,9);
  if(sc>bs){bs=sc;best=[s,c,it]}})));
 return bs>=4?best:null}
async function showOne(found,q){
 const[s,c,it]=found;stopAll();const my=++RUN.id;tvPing();SB.closeSheet();
 try{draw(sceneItem(c,it,0,1,0),{page:true,bg:'green'});showBar(true);await say(String(it.t),{guard:1});if(it.m)await say(it.m,{guard:1});await wait(800,my)}catch(e){if(e!==0)console.error(e)}
 if(RUN.id==my){hideBar();tvBear({talk:false})}}
function noData(q){
 if(q&&!ASKED.includes(q)){ASKED.unshift(q);ASKED.length=Math.min(ASKED.length,12);LS.set('sbSchoolAsked',ASKED)}
 const msg='यह डेटा अभी मेरे पास नहीं है। यहाँ कॉपी-पेस्ट कीजिए, फिर मैं समझाता हूँ।';tvPing();
 draw([tx('🐻📋',CX,280,230),tx('यह डेटा अभी मेरे पास नहीं है',CX,520,80,'#ffd54f',{w:1250,al:'c',style:'royal',fit:220}),tx('पाठ कॉपी-पेस्ट कीजिए, फिर मैं समझाऊँगा',CX,700,50,'#bde0fe',{w:1200,al:'c'})],{page:true,bg:'green'});
 tvBear({on:true,mood:'think'});say(msg,{note:'Guruji: data nahi hai'}).then(()=>{tvBear({talk:false})});
 SB.toast('📋 '+msg,6000);openSchool();const t=$('sPasteT');if(t&&q)t.value=q;const d=$('sPasteD');if(d)d.open=true;setTimeout(()=>{const a=$('sPasteA');if(a)a.focus()},300);return true}
function statsOf(p){const L=S.log.filter(x=>x.p==p),n=L.length,ok=L.filter(x=>x.ok&&!x.r).length,okAny=L.filter(x=>x.ok).length;
 const bySub={};L.forEach(x=>{const b=bySub[x.s]||(bySub[x.s]={n:0,ok:0});b.n++;if(x.ok)b.ok++});
 const weak=Object.entries(bySub).filter(([k,v])=>v.n>=3).map(([k,v])=>[k,Math.round(v.ok/v.n*100)]).sort((a,b)=>a[1]-b[1]).filter(a=>a[1]<80).slice(0,3);
 const days=[];for(let i=6;i>=0;i--){const d=new Date(Date.now()-i*864e5).toISOString().slice(0,10);days.push([d,L.filter(x=>x.d==d).length,!!(S.att[p]||{})[d]])}
 return{n,ok,okAny,pct:n?Math.round(okAny/n*100):0,weak,days,wrong:Object.values(S.wrong[p]||{}).sort((a,b)=>b.n-a.n).slice(0,5),att:Object.keys(S.att[p]||{}).length,les:S.les[p]||0,stars:S.stars[p]||0,streak:(S.streak[p]||{}).n||0}}
function reportText(p){const P1=PROF[p]||{},t=statsOf(p);
 return '📒 '+P1.name+' ('+P1.cls+') — रिपोर्ट '+today()+'\n⭐ '+t.stars+'  🔥 '+t.streak+' दिन  📅 हाज़िरी '+t.att+' दिन  📖 पाठ '+t.les+'\n❓ क्विज़: '+t.okAny+'/'+t.n+' सही ('+t.pct+'%)'+
 (t.weak.length?'\n⚠️ कमज़ोर: '+t.weak.map(a=>a[0]+' '+a[1]+'%').join(', '):'')+(t.wrong.length?'\n🔁 दोहराने लायक: '+t.wrong.map(x=>x.it.t).join(', '):'')+'\n7 दिन: '+t.days.map(d=>d[1]).join(' · ')}
function renderRep(){const g=$('sRep');if(!g)return;g.innerHTML='';
 ['tan','tri'].forEach(p=>{const t=statsOf(p),P1=PROF[p],mx=Math.max(3,...t.days.map(d=>d[1]));const d=document.createElement('div');d.className='rp';
  d.innerHTML='<b>'+P1.emoji+' '+P1.name+'</b> <span style="opacity:.7">'+P1.cls+'</span><div>⭐ '+t.stars+' · 🔥 '+t.streak+' · 📅 '+t.att+' दिन · 📖 '+t.les+' पाठ</div><div>❓ '+t.okAny+'/'+t.n+' सही ('+t.pct+'%)</div>'+
  '<div class="bars">'+t.days.map(x=>'<i title="'+x[0]+'" style="height:'+(6+x[1]/mx*34)+'px;opacity:'+(x[2]?1:.35)+'"></i>').join('')+'</div>'+
  (t.weak.length?'<div>⚠️ कमज़ोर: '+esc(t.weak.map(a=>a[0]+' '+a[1]+'%').join(', '))+'</div>':'')+(t.wrong.length?'<div>🔁 '+esc(t.wrong.map(x=>x.it.t).join(', '))+'</div>':'');g.appendChild(d)})}
function reportTV(){const p=S.prof,t=statsOf(p),P1=PROF[p];
 draw([tx('📒 '+P1.name+' की रिपोर्ट',CX,90,80,'#ffd54f',{style:'royal',w:1250,al:'c'}),tx('⭐ '+t.stars+'   🔥 '+t.streak+' दिन   📖 '+t.les+' पाठ   📅 '+t.att+' दिन',CX,250,70,'#fff',{w:1250,al:'c'}),tx('❓ सही जवाब  '+t.okAny+' / '+t.n+'  ('+t.pct+'%)',CX,400,76,'#c8f7c5',{w:1250,al:'c'}),
  tx(t.weak.length?'⚠️ और मेहनत: '+t.weak.map(a=>a[0]).join(', '):'🌟 सब बढ़िया चल रहा है!',CX,560,60,'#ffab91',{w:1250,al:'c'}),tx(rank(t.stars),CX,730,150)],{page:true,bg:'green'});SB.send({t:'tfx',k:'stars'});
 say(P1.name+', तुमने अब तक '+t.okAny+' सवाल सही किए हैं। बहुत बढ़िया!').catch(()=>{})}
SB.school={award:n=>{markAtt();S.les[S.prof]=(S.les[S.prof]||0)+1;stars(n);return S.prof},prof:()=>P(),report:reportText,stats:statsOf,revision:startRevision,daily:startDaily,start:startChapter,day:startDay,stop:stopAll,find:findItem,showOne,noData,fallback:q=>{const f=findItem(q);if(f){showOne(f,q);return true}return noData(q)},state:S,notes:()=>NOTES,missing:()=>MISS};

/* ---------- paste lesson parser ---------- */
const JUNK=/(क्या आप चाहते हैं|क्या आप चाहें|would you like|do you want me|वीडियो देख|यह वीडियो|watch (this|the) video|मैं .{0,25}(क्विज़|क्विज|quiz)|आगे बताऊँ|और बताऊँ|लूँ\?|लूं\?|सिखाऊँ|सिखाऊं)/i;
const HDR=/^(english|spelling|word|शब्द|अंग्रेज|उच्चारण|pronunciation|हिंदी|हिन्दी|अर्थ|meaning)/i;
function cleanLine(l){return l.replace(/\[\d+\]/g,'').replace(/\(?\s*https?:\/\/\S+\s*\)?/gi,'').replace(/\*\*|__|`/g,'').replace(/[​‎‏]/g,'').trim()}
function splitCols(l){let c=null;if(l.includes('\t'))c=l.split(/\t+/);else if(l.includes('|'))c=l.split('|').filter((x,i,a)=>!(x.trim()===''&&(i==0||i==a.length-1)));else if(/\S {2,}\S/.test(l))c=l.split(/ {2,}/);
 if(!c)return null;c=c.map(x=>x.trim()).filter(x=>x!=='');return c.length>=2&&c.length<=5&&!c.every(x=>/^[-:\s]+$/.test(x))?c:null}
function parsePaste(title,text){
 const raw=text.split(/\r?\n/).map(cleanLine).filter(Boolean),items=[];let pq=null,k=0,roles=null,sec='',intro='';
 const add=o=>items.push(Object.assign({id:'n'+(k++)},o));
 const mainOf=x=>x.replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+/g,' ').trim()||x;
 const parOf=x=>{const m=x.match(/\((.*?)\)/);return m?m[1].trim():''};
 raw.forEach(l0=>{
  if(JUNK.test(l0))return;
  const bullet=/^[•●▪◦*\-–—]\s+|^\d+[.)]\s+/.test(l0);let l=l0.replace(/^[•●▪◦*#>\-–—]+\s*/,'').replace(/^#+\s*/,'').trim();if(!l)return;
  let m=l.match(/^(?:Q|प्र|प्रश्न|सवाल)\s*\d*\s*[:.)\-]\s*(.+)$/i);if(m){pq=m[1];return}
  m=l.match(/^(?:A|उ|उत्तर|जवाब|Ans)\s*\d*\s*[:.)\-]\s*(.+)$/i);if(m&&pq){add({t:m[1],g:m[1],q:pq,m:m[1],ic:'❓'});pq=null;return}
  const cols=bullet?null:splitCols(l);
  if(cols){
   if(cols.length>=2&&cols.slice(0,3).filter(c=>HDR.test(c)).length>=2){ // header row
    roles={};cols.forEach((c,i)=>{if(/उच्चारण|pronun/i.test(c))roles.p=i;else if(/अर्थ|meaning|हिंदी|हिन्दी|hindi/i.test(c)&&roles.m==null)roles.m=i});return}
   let wi=0,pi=-1,mi=cols.length-1;
   if(roles&&roles.m!=null&&roles.m<cols.length){mi=roles.m;pi=roles.p!=null&&roles.p<cols.length?roles.p:-1}
   else if(cols.length>=3){pi=1;mi=2}
   const w=cols[wi],mean=cols[mi],pr=pi>=0?cols[pi]:'';
   if(w&&mean){const g=mainOf(mean),en=parOf(mean),prm=mainOf(pr),note=parOf(pr);
    const wDev=hasDev(w),q=wDev?w+' को English में क्या कहते हैं?':w+' का हिंदी में क्या अर्थ है?';
    add({t:w,g:wDev?(en||g):g,pron:prm,note,m:wDev?(en||g):g,q,ic:'📝',sp:[w,prm?'उच्चारण: '+prm:'',(wDev?'इंग्लिश में: ':'हिंदी में: ')+g+(en&&!wDev?'':''),note?'ध्यान रखना: '+note:''].filter(Boolean)});return}}
  m=!bullet&&l.length<=90&&l.match(/^(.{1,40}?)\s*(?:=|:|–|—|→|->|\s-\s)\s*(.{1,60})$/);
  if(m&&m[1].trim().split(/\s+/).length<=4&&!/[।.]$/.test(m[1])){const w=m[1].trim(),g=m[2].trim();add({t:w,g,m:w+' = '+g,q:w+(hasDev(w)?' का मतलब क्या है?':' means?'),ic:'📝'});return}
  // heading ya tip / padhne wali line
  if(/:$/.test(l)&&l.length<120){sec=l.replace(/:$/,'');if(!items.length&&!intro){intro=sec}else add({t:'💡 '+sec,m:'',ic:'📖',read:true});return}
  if(bullet){const mm=l.match(/^(.{2,45}?)[:：]\s*(.+)$/);add({t:mm?mm[1].trim():l,m:'',ic:'💡',read:true,sp:mm?[mm[1].trim(),mm[2].trim()]:null,body:mm?mm[2].trim():''});return}
  if(!items.length&&!intro&&l.length>25){intro=l;return}
  add({t:l,m:'',ic:'📖',read:true})});
 if(intro&&!title)title=intro.replace(/\s*(नीचे|अंग्रेजी|हिंदी|हिन्दी).*$/,'').replace(/[:।.]+$/,'').trim().slice(0,50);
 if(intro)items.unshift({id:'n_intro',t:intro.replace(/[:：]\s*$/,''),m:'',ic:'📖',read:true});
 return{id:'u'+Date.now().toString(36),en:title||'मेरा पाठ',hi:title||'मेरा पाठ',items}}

/* ---------- phone UI ---------- */
function tvPing(){if(R()=='phone')SB.send({t:'tping'})}
function updHead(){const h=$('sHead');if(!h)return;const p=P(),n=S.stars[S.prof]||0,st=S.streak[S.prof]||{n:0};h.innerHTML='<b>'+p.emoji+' '+p.name+'</b> <span style="opacity:.75">'+p.cls+'</span> &nbsp; ⭐ '+n+' '+rank(n)+' &nbsp; 🔥 '+(st.n||0)+' दिन';
 document.querySelectorAll('#pn-school .pf').forEach(b=>b.classList.toggle('on',b.dataset.p==S.prof));renderSubs()}
function updOut(){const e=$('sTv');if(e)e.textContent=S.tv?'📺 TV आवाज़ चालू ✓':'📺 TV की आवाज़ बंद — TV स्क्रीन पर एक बार क्लिक/OK दबाइए';const o=$('sOut');if(o)o.value=S.out}
function updMiss(){const e=$('sMissN');if(e)e.textContent=MISS.size}
let selSub=null,selChap=null;
function renderSubs(){const g=$('sSubs');if(!g)return;g.innerHTML='';const list=subjFor(P());if(!selSub||!list.find(s=>s.id==selSub))selSub=list[0]&&list[0].id;
 list.forEach(s=>{const b=document.createElement('button');b.className=s.id==selSub?'on':'';b.innerHTML=(s.icon||'📚')+'<small>'+esc(s.name)+'</small>';b.onclick=()=>{selSub=s.id;selChap=null;renderSubs()};g.appendChild(b)});renderChaps()}
function renderChaps(){const g=$('sChaps');if(!g)return;g.innerHTML='';const s=SUBJ().find(x=>x.id==selSub);if(!s)return;const pr=S.prog[S.prof]||{};
 s.chapters.forEach(c=>{const b=document.createElement('button');const sc=pr[c.id];b.className=(selChap==c.id?'on ':'')+(sc>=80?'done':'');b.innerHTML=(sc>=80?'✅ ':sc>=0&&sc!=null&&sc!==undefined?'⭐ ':'')+esc((hasDev(c.hi||'')?c.hi:c.en)||c.id)+(sc!=null?' <small>'+sc+'%</small>':'')+(c.items.length?' <small>('+c.items.length+')</small>':'');b.onclick=()=>{selChap=c.id;renderChaps()};g.appendChild(b)});
 const a=$('sAct');a.style.display=selChap?'flex':'none';if(selChap){a.dataset.c=selChap;a.dataset.s=selSub}}
function renderNotes(){const g=$('sNotes');if(!g)return;g.innerHTML='';NOTES.forEach(n=>{const d=document.createElement('div');d.className='nt';d.innerHTML='<span>📋 '+esc(n.en)+' ('+n.items.length+')</span>';const p=document.createElement('button');p.textContent='▶';p.onclick=()=>startChapter('notes',n.id,'both');const x=document.createElement('button');x.textContent='🗑';x.onclick=()=>{NOTES=NOTES.filter(z=>z.id!=n.id);saveNotes();renderNotes();renderSubs()};d.append(p,x);g.appendChild(d)});
 const ak=$('sAsked');ak.innerHTML='';ASKED.forEach(q=>{const b=document.createElement('button');b.textContent='❔ '+q;b.onclick=()=>{$('sPasteT').value=q;$('sPasteA').focus()};ak.appendChild(b)})}
function openSchool(){SB.openPanel('school');tvPing();updHead();updOut();updMiss()}
const prevBar=SB.onBar;
SB.onBar=function(){
 if(prevBar)prevBar();
 const st=document.createElement('style');st.textContent=BEARCSS+`
 #sBar{position:fixed;left:8px;right:8px;bottom:calc(var(--uih,120px) + 10px);z-index:61;display:none;align-items:center;gap:8px;background:linear-gradient(135deg,#3b2a12,#5a3d17);border:2px solid #ffd54f;border-radius:16px;padding:6px 8px;color:#fff;box-shadow:0 8px 24px #0009;flex-wrap:wrap}
 #sBar .bx{width:54px;height:54px;flex:none}#sBar .sc{flex:1;min-width:140px}#sCap{font-size:14px;line-height:1.3;max-height:3.9em;overflow:auto}
 #sOpts{display:flex;gap:6px;margin-top:4px}#sOpts .qo{flex:1;min-height:52px;font-size:20px;border-radius:12px;border:0;color:#fff;font-weight:700;padding:4px}#sOpts .q0{background:#e53935}#sOpts .q1{background:#1e88e5}#sOpts .q2{background:#43a047}
 #sBar .sb{display:flex;gap:4px}#sBar .sb button{min-width:42px;min-height:42px;border-radius:12px;font-size:19px;padding:0 6px}#sMic.on{background:#e53935!important}
 #pn-school{flex-direction:column}#pn-school .hd{width:100%;display:flex;align-items:center;gap:10px;background:linear-gradient(135deg,#3b2a12,#6b4a1e);border:1px solid #ffd54f;border-radius:14px;padding:8px 10px}#pn-school .hd .bx{width:62px;height:62px;flex:none}
 #pn-school .row{display:flex;gap:8px;width:100%;flex-wrap:wrap}#pn-school .row>*{flex:1 1 120px}
 #pn-school .pf{min-height:56px;font-size:17px;border-radius:14px}#pn-school .pf.on{outline:3px solid #ffd54f;background:#6b4a1e}
 #sSubs,#sChaps{display:flex;flex-wrap:wrap;gap:6px;width:100%}#sSubs button{flex:1 1 86px;min-height:62px;font-size:26px;display:flex;flex-direction:column;align-items:center;border-radius:14px}#sSubs button small{font-size:12px}#sSubs button.on,#sChaps button.on{outline:3px solid #ffd54f}
 #sChaps button{flex:1 1 140px;min-height:44px;font-size:14px;border-radius:12px;text-align:left}#sChaps button.done{background:#14532d}
 #sAct{display:none;gap:6px;width:100%;flex-wrap:wrap}#sAct button{flex:1 1 110px;min-height:50px;font-size:15px;border-radius:12px}
 #pn-school input,#pn-school textarea,#pn-school select{width:100%;background:var(--p2);color:var(--tx);border:1px solid var(--line);border-radius:12px;padding:8px;font-size:15px}#pn-school textarea{min-height:110px}
 #pn-school details{width:100%;background:#ffffff08;border:1px solid var(--line);border-radius:12px;padding:8px 10px}#pn-school summary{cursor:pointer;font-size:15px}
 #sNotes .nt,#sAsked{display:flex;gap:6px;align-items:center;margin:4px 0;flex-wrap:wrap}#sNotes .nt span{flex:1}#sAsked button{min-height:34px;font-size:13px;border-radius:17px}
 #sTv,#sHead{font-size:14px}`;document.head.appendChild(st);
 const bar=document.createElement('div');bar.id='sBar';bar.innerHTML='<div class="bx"><div id="sBearBoxWrap" style="width:100%;height:100%"><div id="sBearBox" style="width:100%;height:100%">'+BEAR+'</div></div></div><div class="sc"><div id="sCap"></div><div id="sOpts"></div></div><div class="sb"><button id="sPau" title="Pause">⏸</button><button id="sRep" title="Repeat">🔁</button><button id="sNxt" title="Next">⏭</button><button id="sMic" title="बोलकर जवाब">🎤</button><button id="sStp" title="Stop">⏹</button></div>';document.body.appendChild(bar);
 const pn=SB.addPanel('school','🐻 स्कूल',`
 <div class="hd"><div class="bx" id="sHdBear">${BEAR}</div><div><div id="sHead"></div><div id="sTv" style="margin-top:3px"></div></div></div>
 <div class="row"><button class="pf" data-p="tan">👧 तनिष्का (LKG)</button><button class="pf" data-p="tri">👩‍🎓 त्रिशिका (Class 1)</button></div>
 <div class="row"><button id="sDay" class="on" style="min-height:58px;font-size:18px">🏫 आज का स्कूल शुरू करो</button></div>
 <details open><summary>📚 विषय और पाठ चुनो</summary><div id="sSubs" style="margin-top:8px"></div><div id="sChaps" style="margin-top:8px"></div><div id="sAct" style="margin-top:8px"><button id="sGo" class="on">📖 पाठ + ❓ क्विज़</button><button id="sQz">❓ सिर्फ़ क्विज़</button><button id="sTe">📖 सिर्फ़ पाठ</button></div><div style="margin-top:6px"><label style="font-size:13px"><input type="checkbox" id="sAll" style="width:auto"> दूसरी क्लास के विषय भी दिखाओ</label></div></details>
 <details><summary>🎤 गुरुजी से कुछ भी पूछो</summary><div style="margin-top:8px" class="row"><input id="sQ" type="text" placeholder="जैसे: A से क्या? / 7 का पहाड़ा / 2x+5=17"><button id="sMicQ" style="min-height:48px">🎤 बोलो</button><button id="sAskB" class="on" style="min-height:48px">पूछो</button></div><div style="font-size:12px;color:var(--mu);margin-top:4px">पहले किताब का डेटा, फिर गणित, फिर AI (अगर चालू) — कुछ न मिला तो गुरुजी कॉपी-पेस्ट माँगेंगे।</div></details>
 <details id="sPasteDet"><summary>📋 पाठ जोड़ो (कॉपी-पेस्ट)</summary><div style="margin-top:8px"><div style="font-size:13px;color:var(--mu);margin-bottom:6px">हर लाइन में <b>शब्द = मतलब</b> लिखें, या <b>Q: सवाल</b> और <b>A: जवाब</b>। बाकी लाइनें पढ़कर सुनाई जाएँगी।</div><input id="sPasteT" type="text" placeholder="पाठ का नाम"><textarea id="sPasteA" placeholder="यहाँ कॉपी-पेस्ट कीजिए…\nSun = सूरज\nMoon = चाँद\nQ: भारत की राजधानी?\nA: दिल्ली"></textarea><div class="row" style="margin-top:6px"><button id="sSave">💾 सेव करो</button><button id="sSaveGo" class="on">▶ सेव करके पढ़ाओ</button><button id="sSaveAI">🤖 AI से समझाओ</button></div><div id="sNotes"></div><div style="font-size:13px;color:var(--mu);margin-top:6px">अनुत्तरित सवाल (टैप करके नाम भरें):</div><div id="sAsked"></div></div></details>
 <details><summary>🔊 आवाज़ और सेटिंग</summary><div style="margin-top:8px">
  <label style="font-size:13px">आवाज़ कहाँ चले?</label><select id="sOut"><option value="auto">ऑटो (TV चालू हो तो TV, वरना फ़ोन)</option><option value="both">TV + फ़ोन दोनों</option><option value="phone">सिर्फ़ फ़ोन</option><option value="tv">सिर्फ़ TV</option></select>
  <div class="row" style="margin-top:6px"><button id="sTest">🔔 आवाज़ टेस्ट</button><button id="sAi">🧮 गणित/AI गुरुजी सेटिंग</button></div>
  <label style="font-size:13px;margin-top:8px;display:block"><input type="checkbox" id="sRO" style="width:auto"> क्विज़ में विकल्प भी पढ़कर सुनाओ</label>
  <label style="font-size:13px;margin-top:6px;display:block">एक राउंड में कितने शब्द: <input id="sRound" type="number" min="3" max="12" style="width:80px;display:inline-block"></label>
  <div class="row" style="margin-top:8px"><button id="sCsv">⬇ बिना ऑडियो वाली लाइनें (<span id="sMissN">0</span>) CSV</button><button id="sCsvClr">🗑 सूची साफ़</button></div>
  <div style="font-size:12px;color:var(--mu);margin-top:4px">CSV को <b>audio_list.csv</b> जैसा ही फ़ॉर्मेट है — make_audio_fast.py से mp3 बनाकर audio/ फ़ोल्डर में डाल दें, गुरुजी अपने-आप उन्हें बोलने लगेंगे।</div></div></details>`);
 document.querySelectorAll('#pn-school .pf').forEach(b=>b.onclick=()=>{S.prof=b.dataset.p;saveS();selChap=null;updHead()});
 $('sDay').onclick=startDay;
 $('sGo').onclick=()=>startChapter($('sAct').dataset.s,$('sAct').dataset.c,'both');$('sQz').onclick=()=>startChapter($('sAct').dataset.s,$('sAct').dataset.c,'quiz');$('sTe').onclick=()=>startChapter($('sAct').dataset.s,$('sAct').dataset.c,'teach');
 $('sAll').checked=S.all;$('sAll').onchange=e=>{S.all=e.target.checked;renderSubs()};
 const askQ=q=>{q=(q||$('sQ').value).trim();if(!q)return;const M=window.SBMath;let math=null;try{math=M&&M.solve(q,'hi')}catch(e){}if(!math){const f=findItem(q);if(f){showOne(f,q);return}}if(SB.ask)SB.ask(q);else SB.school.fallback(q)};
 $('sAskB').onclick=()=>askQ();$('sQ').onkeydown=e=>{if(e.key=='Enter')askQ()};
 $('sMicQ').onclick=()=>listen('hi-IN',al=>{$('sQ').value=al[0];askQ(al[0])});
 const savePaste=go=>{const t=$('sPasteT').value.trim(),a=$('sPasteA').value;if(!a.trim()){SB.toast('पहले ऊपर पाठ चिपकाइए',2500);return}const ch=parsePaste(t,a);NOTES.push(ch);saveNotes();$('sPasteA').value='';$('sPasteT').value='';renderNotes();renderSubs();SB.toast('✅ पाठ सेव हो गया: '+ch.en,2500);if(go)startChapter('notes',ch.id,'both')};
 $('sSave').onclick=()=>savePaste(false);$('sSaveGo').onclick=()=>savePaste(true);
 $('sSaveAI').onclick=async()=>{const a=$('sPasteA').value.trim();if(!a){SB.toast('पहले ऊपर पाठ चिपकाइए',2500);return}
  const T=SB.teach;if(!T||!T.cfg||T.cfg.ai==='none'){SB.toast('🤖 AI अभी चालू नहीं — "गणित/AI गुरुजी सेटिंग" में जोड़ें। तब तक "सेव करके पढ़ाओ" चलेगा।',5000);return}
  SB.toast('🤖 गुरुजी पाठ समझने जा रहे हैं…',3000);SB.closeSheet();stopAll();tvPing();
  try{const les=await T.askAI('इस पाठ को '+P().name+' ('+P().cls+') को सरल हिंदी में, छोटे-छोटे चरणों में, उदाहरण के साथ समझाओ:\n'+a.slice(0,3000));await T.play(les)}catch(e){SB.toast('⚠️ AI: '+(e.message||e),4000)}};
 $('sOut').onchange=e=>{S.out=e.target.value;saveS()};
 $('sTest').onclick=()=>{tvPing();say('नमस्ते! मैं भालू गुरुजी हूँ।',{cap:true})};
 $('sAi').onclick=()=>SB.openPanel('teach');
 $('sRO').checked=S.readOpts;$('sRO').onchange=e=>{S.readOpts=e.target.checked;saveS()};
 $('sRound').value=S.rounds;$('sRound').onchange=e=>{S.rounds=Math.max(3,Math.min(12,+e.target.value||6));saveS()};
 $('sCsv').onclick=()=>{if(!MISS.size){SB.toast('सभी लाइनों का ऑडियो मौजूद है 👍',2500);return}const blob=new Blob([missCSV()],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='audio_missing_guruji.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};
 $('sCsvClr').onclick=()=>{MISS.clear();saveMiss();updMiss()};
 $('sPau').onclick=()=>{RUN.paused=!RUN.paused;$('sPau').textContent=RUN.paused?'▶':'⏸';if(RUN.paused){stopHere();SB.send({t:'tavstop'})}};
 $('sNxt').onclick=()=>{RUN.paused=false;$('sPau').textContent='⏸';if(RUN.answer)RUN.answer('skip');RUN.skip=true;skipNow()};
 $('sRep').onclick=()=>{if(RUN.answer){RUN.answer('repeat')}};
 $('sStp').onclick=()=>{stopAll();$('sPau').textContent='⏸'};
 const pm=SB.phoneMsg;SB.phoneMsg=m=>{if(m.t=='tready'){S.tv=!!m.on;updOut();return}if(m.t=='tavend'){const f=tavWait[m.k];if(f){delete tavWait[m.k];f()}return}if(pm)pm(m)};

 pn.insertAdjacentHTML('beforeend','<details id="sRepDet"><summary>📊 रिपोर्ट · रिवीज़न · चैलेंज</summary><div style="margin-top:8px"><div class="row"><button id="sDaily" class="on">🎲 रोज़ का चैलेंज (5)</button><button id="sRev">🔁 गलत सवाल दोहराओ</button></div><div id="sRep"></div><div class="row" style="margin-top:6px"><button id="sRepTV">📺 TV पर रिपोर्ट</button><button id="sRepShare">📤 पैरेंट रिपोर्ट</button></div></div></details>'+
  '<style>#sRep .rp{background:#0003;border-radius:12px;padding:8px 10px;margin:6px 0;font-size:14px;line-height:1.5}#sRep .bars{display:flex;gap:5px;align-items:flex-end;height:44px;margin:4px 0}#sRep .bars i{flex:1;background:#ffd54f;border-radius:3px 3px 0 0;min-height:6px}</style>');
 $('sDaily').onclick=startDaily;$('sRev').onclick=startRevision;$('sRepTV').onclick=reportTV;
 $('sRepShare').onclick=()=>{const t=reportText('tan')+'\n\n'+reportText('tri');try{if(navigator.share){navigator.share({title:'Smart Board रिपोर्ट',text:t});return}}catch(e){}try{navigator.clipboard.writeText(t);SB.toast('📋 रिपोर्ट कॉपी हो गई',2500)}catch(e){prompt('कॉपी करें',t)}};
 $('sRepDet').addEventListener('toggle',renderRep);
 renderNotes();updHead();updOut();updMiss();tvPing();
 // dock ka 🎓 button ab school kholta hai (html me openPanel('school'))
};
})();
