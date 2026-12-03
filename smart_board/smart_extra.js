/* v9.1 extras: 🔍 गलती पकड़ो (maths mistake detector), ⏺ लेसन रिकॉर्डिंग/रीप्ले (TV), 💾 बैकअप/रिस्टोर (school data) */
(function(){
'use strict';
const SB=window.SB;if(!SB)return;
const $=id=>document.getElementById(id);
const R=()=>typeof role!=='undefined'?role:'';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* =============== 1. गलती पकड़ो =============== */
const EPS=1e-7;
function normExpr(s){return String(s).replace(/[×·✕]/g,'*').replace(/÷/g,'/').replace(/[−–—]/g,'-').replace(/\^/g,'**').replace(/X/g,'x').replace(/\s+/g,'')
 .replace(/(\d|\))(?=x|\()/g,'$1*').replace(/x(?=\d|x|\()/g,'x*').replace(/\)(?=\d)/g,')*')}
function fn(s){const e=normExpr(s);if(!e||!/^[0-9x+\-*/().]+$/.test(e))return null;try{const f=new Function('x','return ('+e+')');const v=f(0);if(!isFinite(v))return null;return f}catch(e){return null}}
function lin(s){const f=fn(s);if(!f)return null;const a=f(0),b=f(1),c=f(2);if(!isFinite(a+b+c)||Math.abs(c-2*b+a)>1e-6)return null;return{a:b-a,b:a}} // a*x+b
function sides(s){const p=String(s).replace(/＝/g,'=').split('=');return p.length==2&&p[0].trim()&&p[1].trim()?p:null}
function dvec(eq){const p=sides(eq);if(!p)return null;const L=lin(p[0]),Rr=lin(p[1]);if(!L||!Rr)return null;return{a:L.a-Rr.a,b:L.b-Rr.b}} // a*x+b=0
function prop(u,v){const cr=u.a*v.b-v.a*u.b;const nu=Math.abs(u.a)+Math.abs(u.b),nv=Math.abs(v.a)+Math.abs(v.b);if(nu<EPS||nv<EPS)return false;return Math.abs(cr)<=1e-6*Math.max(1,nu*nv)}
function terms(side){const t=[];let cur='',d=0,sg=1;const flush=()=>{if(cur.trim())t.push({s:sg,t:cur.trim()});cur=''};
 side=String(side).trim();for(let i=0;i<side.length;i++){const c=side[i];if(c=='(')d++;if(c==')')d--;
  if(d==0&&(c=='+'||c=='-'||c=='−')&&i>0&&cur.trim()){flush();sg=c=='+'?1:-1}else if(d==0&&(c=='+'||c=='-'||c=='−')&&!cur.trim()){sg=c=='+'?1:-1}else cur+=c}
 flush();return t}
const join=ts=>ts.length?ts.map((x,i)=>(i?(x.s>0?' + ':' − '):(x.s>0?'':'−'))+x.t).join(''):'0';
const fmt=n=>{const r=Math.round(n*1e6)/1e6;return String(r).replace('-','−')};
function simplify(d){ // a x + b = 0
 if(Math.abs(d.a)<EPS)return null;const rhs=-d.b;return{step:(Math.abs(d.a-1)<EPS?'':fmt(d.a))+'x = '+fmt(rhs),x:rhs/d.a}}
function diagnose(orig,stu){
 const o=sides(orig),st=sides(stu);
 if(!o){// arithmetic / expression check "2+3=6"
  return{err:'सवाल में "=" वाला समीकरण लिखिए, जैसे 2x + 5 = 17'}}
 const dO=dvec(orig);if(!dO)return{err:'अभी सिर्फ़ सीधे (linear) समीकरण पकड़ सकता हूँ — जैसे 2x + 5 = 17, 3x − 7 = 2x + 4'};
 if(!st)return{err:'बच्चे का step भी "=" के साथ लिखिए, जैसे 2x = 17 + 5'};
 const dS=dvec(stu);if(!dS)return{err:'बच्चे का step समझ नहीं आया — x, अंक और + − × ÷ ( ) ही लिखिए'};
 const sol=simplify(dO);const L0=terms(o[0]),R0=terms(o[1]);
 // sirf ank wala (x bina) check: "2+3=6"
 if(Math.abs(dS.a)<EPS&&Math.abs(dO.a)<EPS){}
 if(prop(dO,dS)){
  const sx=simplify(dS);
  return{ok:true,msg:'✅ बिल्कुल सही step!'+(sx&&Math.abs(dS.a)>EPS&&sx.step.startsWith('x ')?' x = '+fmt(sx.x)+' मिल गया।':''),say:'शाबाश! यह step बिल्कुल सही है।'}}
 // galat: kya kisi pad ko idhar-udhar karte waqt sign nahi badla?
 const cand=[];
 [[L0,R0],[R0,L0]].forEach(([A,B],side)=>{A.forEach((T,i)=>{
   const A2=A.filter((_,j)=>j!=i),Bw=B.concat([{s:T.s,t:T.t}]),Bc=B.concat([{s:-T.s,t:T.t}]);
   const mk=(a,b)=>side==0?join(a)+' = '+join(b):join(b)+' = '+join(a);
   const wrong=mk(A2,Bw),right=mk(A2,Bc);const dw=dvec(wrong);
   if(dw&&prop(dw,dS))cand.push({T,wrong,right})})});
 if(cand.length){const c=cand[0],pl=c.T.s>0;
  return{ok:false,msg:'❌ '+c.T.t+' को दूसरी तरफ़ ले जाने पर '+(pl?'+ की जगह −':'− की जगह +')+' हो जाता है।',
   say:'बेटा, यहाँ '+c.T.t+' को दूसरी तरफ़ ले जाने पर '+(pl?'प्लस का माइनस':'माइनस का प्लस')+' हो जाता है।',right:c.right,sol}}
 // x ka gunank/bhaag ya arithmetic slip
 const sx=simplify(dS);
 if(sol&&sx&&Math.abs(sx.x-sol.x)>1e-6){
  return{ok:false,msg:'❌ इस step के बाद x का मान '+fmt(sx.x)+' बनता है, जबकि सही मान '+fmt(sol.x)+' है — कहीं गिनती या चिह्न की गलती है।',say:'बेटा, इस step में कहीं गिनती या साइन की गलती हुई है। चलो ध्यान से दोबारा करते हैं।',right:sol.step,sol}}
 return{ok:false,msg:'❌ यह step असली समीकरण से मेल नहीं खाता।',say:'बेटा, यह step असली समीकरण से मेल नहीं खा रहा। फिर से देखो।',right:sol&&sol.step,sol}}
const TV=(text,x,y,size,color,o)=>Object.assign({o:'t',text,x,y,size,color:color||'#fff'},o||{});
function showOnTV(orig,stu,r){
 const CX=670,ok=!!r.ok,ops=[TV('🔍 गलती पकड़ो',CX,70,64,'#ffd54f',{style:'royal',w:1200,al:'c'}),
  TV('सवाल:   '+orig,CX,220,84,'#fff',{w:1250,al:'c',fit:120}),
  TV((ok?'✅  ':'❌  ')+stu,CX,370,84,ok?'#69f0ae':'#ff5252',{w:1250,al:'c',fit:120}),
  TV(r.msg.replace(/^[✅❌]\s*/,''),CX,520,54,ok?'#c8f7c5':'#ffcc80',{w:1200,al:'c',fit:80,mh:200})];
 if(!ok&&r.right)ops.push(TV('✔ सही step:   '+r.right,CX,740,70,'#69f0ae',{w:1250,al:'c',fit:100}));
 SB.send({t:'tdraw',nh:true,ops,page:true,bg:'green'});
 SB.send({t:'tfx',k:ok?'confetti':'ring',x:CX,y:370,r:260,c:ok?'#00e676':'#ff5252'});
 if(SB.say)SB.say(r.say||r.msg).catch(()=>{})}
function mistakeUI(pn){
 pn.insertAdjacentHTML('beforeend','<details id="mkDet"><summary>🔍 गलती पकड़ो (गणित)</summary><div style="margin-top:8px"><div style="font-size:13px;color:var(--mu);margin-bottom:6px">असली सवाल और बच्चे का लिखा अगला step लिखिए — गुरुजी बताएँगे गलती कहाँ हुई और सही step TV पर दिखाएँगे।</div><input id="mkQ" type="text" placeholder="सवाल: 2x + 5 = 17"><input id="mkS" type="text" placeholder="बच्चे का step: 2x = 17 + 5"><div class="row" style="margin-top:6px"><button id="mkGo" class="on">🔍 जाँचो</button></div><div id="mkR" style="margin-top:6px;font-size:15px"></div></div></details>');
 $('mkGo').onclick=()=>{const q=$('mkQ').value.trim(),s=$('mkS').value.trim();if(!q||!s){SB.toast('सवाल और step दोनों लिखिए',2500);return}
  const r=diagnose(q,s);if(r.err){$('mkR').textContent='ℹ️ '+r.err;return}
  $('mkR').innerHTML='<b>'+esc(r.msg)+'</b>'+(r.right?'<br>✔ सही step: '+esc(r.right):'');showOnTV(q,s,r)}}
SB.mistake={diagnose};

/* =============== 2. लेसन रिकॉर्डिंग (TV par) =============== */
const REC={on:false,frames:[],t0:0,sig:'',cap:'',timer:null,playing:null,cv:null};
let DB=null;
function idb(){return new Promise((res,rej)=>{if(DB)return res(DB);try{const q=indexedDB.open('sbrec',1);q.onupgradeneeded=()=>q.result.createObjectStore('r',{keyPath:'id'});q.onsuccess=()=>{DB=q.result;res(DB)};q.onerror=()=>rej(q.error)}catch(e){rej(e)}})}
const idbDo=(m,f)=>idb().then(db=>new Promise((res,rej)=>{const tx=db.transaction('r',m),st=tx.objectStore('r'),r=f(st);tx.oncomplete=()=>res(r&&r.result);tx.onerror=()=>rej(tx.error)}));
function sigOf(){try{const pg=SB.pages()[SB.cur()];return SB.cur()+'|'+pg.bg+'|'+pg.items.map(i=>i.id+':'+(i.pts?i.pts.length:0)+(i.color||'')+(i.x|0)+(i.y|0)+(i.size|0)+(i.text?i.text.length:0)).join(',')}catch(e){return''}}
function grab(){const src=$('tvc');if(!src)return;if(!REC.cv){REC.cv=document.createElement('canvas');REC.cv.width=640;REC.cv.height=360}
 const x=REC.cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,640,360);try{x.drawImage(src,0,0,640,360)}catch(e){return}
 REC.frames.push({t:Date.now()-REC.t0,d:REC.cv.toDataURL('image/jpeg',.55),c:REC.cap});if(REC.frames.length>700)REC.frames.splice(1,1)}
function recTick(){if(!REC.on)return;const s=sigOf();if(s!==REC.sig){REC.sig=s;setTimeout(()=>{if(REC.on)grab()},180)}}
function recStart(){if(REC.on)return;REC.on=true;REC.frames=[];REC.t0=Date.now();REC.sig='';REC.cap='';grab();REC.timer=setInterval(recTick,900);SB.bcast({t:'recst',on:true});SB.toast&&SB.toast('⏺ रिकॉर्डिंग शुरू',1500)}
async function recStop(name){if(!REC.on)return;REC.on=false;clearInterval(REC.timer);grab();const dur=Date.now()-REC.t0,id='r'+Date.now();
 const rec={id,name:name||('लेसन '+new Date().toLocaleString('hi-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})),ts:Date.now(),dur,frames:REC.frames};
 try{await idbDo('readwrite',st=>st.put(rec));const all=await idbDo('readonly',st=>st.getAll());all.sort((a,b)=>a.ts-b.ts);while(all.length>8){const o=all.shift();await idbDo('readwrite',st=>st.delete(o.id))}}catch(e){}
 REC.frames=[];SB.bcast({t:'recst',on:false});await sendList()}
async function sendList(){let all=[];try{all=await idbDo('readonly',st=>st.getAll())}catch(e){}
 SB.bcast({t:'reclist',on:REC.on,list:all.sort((a,b)=>b.ts-a.ts).map(r=>({id:r.id,name:r.name,n:r.frames.length,dur:r.dur,ts:r.ts}))})}
function playUI(){let o=$('sbRep');if(o)return o;o=document.createElement('div');o.id='sbRep';o.style.cssText='position:fixed;inset:0;z-index:70;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center';
 o.innerHTML='<img id="sbRepI" style="width:100vw;height:94vh;object-fit:contain;image-rendering:auto"><div id="sbRepC" style="position:absolute;left:4vw;right:4vw;bottom:6vh;text-align:center;color:#fff;background:#000a;border-radius:14px;padding:8px 14px;font-size:clamp(18px,2.4vw,40px);display:none"></div><div style="position:absolute;left:0;bottom:0;height:6px;background:#ffd54f;width:0" id="sbRepP"></div><button id="sbRepX" style="position:absolute;right:2vw;top:2vh;font-size:clamp(16px,2vw,30px);padding:8px 18px;border-radius:30px;border:0;background:#ff5252;color:#fff;cursor:pointer">⏹ बंद</button>';
 document.body.appendChild(o);$('sbRepX').onclick=playStop;return o}
function playStop(){const o=$('sbRep');if(REC.playing){clearTimeout(REC.playing.tm);REC.playing=null}if(o)o.style.display='none';SB.bcast({t:'recplay',on:false})}
async function play(id,speed){let rec;try{rec=await idbDo('readonly',st=>st.get(id))}catch(e){}if(!rec||!rec.frames.length)return;playStop();
 const o=playUI(),im=$('sbRepI'),cp=$('sbRepC'),pr=$('sbRepP');o.style.display='flex';SB.bcast({t:'recplay',on:true,id});
 const F=rec.frames,sp=speed||1;let i=0;const me=REC.playing={tm:0};
 const step=()=>{if(REC.playing!==me)return;const f=F[i];im.src=f.d;cp.textContent=f.c||'';cp.style.display=f.c?'block':'none';pr.style.width=(i/(F.length-1||1)*100)+'%';
  i++;if(i>=F.length){me.tm=setTimeout(playStop,2500);return}
  const dt=Math.min(4000,Math.max(250,(F[i].t-f.t)/sp));me.tm=setTimeout(step,dt)};step()}
function recInit(){ // TV
 const oa=SB.msg.tav;SB.msg.tav=(c,m,u)=>{if(m&&m.text&&m.cap!==false)REC.cap=m.text;return oa?oa(c,m,u):true};
 SB.msg.recstart=()=>{recStart();return true};SB.msg.recstop=(c,m)=>{recStop(m.name);return true};
 SB.msg.reclistq=()=>{sendList();return true};SB.msg.recplay=(c,m)=>{play(m.id,m.sp);return true};SB.msg.recx=()=>{playStop();return true};
 SB.msg.recdel=(c,m)=>{idbDo('readwrite',st=>st.delete(m.id)).then(sendList);return true};
 SB.msg.recren=(c,m)=>{idbDo('readonly',st=>st.get(m.id)).then(r=>{if(r){r.name=m.name;return idbDo('readwrite',st=>st.put(r))}}).then(sendList);return true}}
function recUI(pn){
 pn.insertAdjacentHTML('beforeend','<details id="rcDet"><summary>⏺ लेसन रिकॉर्डिंग / रीप्ले</summary><div style="margin-top:8px"><div style="font-size:13px;color:var(--mu);margin-bottom:6px">TV पर बोर्ड में जो भी बदलता है (लिखना, गुरुजी के सीन, आवाज़ की लाइनें) उसकी रिकॉर्डिंग TV में सेव होती है। बाद में बच्चे पूरा लेसन फिर देख सकते हैं।</div><div class="row"><button id="rcGo" class="on">⏺ रिकॉर्ड शुरू</button><button id="rcRef">🔄 सूची</button></div><div id="rcList" style="margin-top:6px"></div></div></details>');
 let on=false,list=[];
 const draw=()=>{$('rcGo').textContent=on?'⏹ रिकॉर्ड बंद + सेव':'⏺ रिकॉर्ड शुरू';$('rcGo').classList.toggle('on',!on);
  const g=$('rcList');g.innerHTML=list.length?'':'<div style="opacity:.6;font-size:13px">अभी कोई रिकॉर्डिंग नहीं (TV जुड़ा होना चाहिए)</div>';
  list.forEach(r=>{const d=document.createElement('div');d.className='row';d.style.alignItems='center';const mins=Math.max(1,Math.round(r.dur/60000));
   d.innerHTML='<span style="flex:1;font-size:14px">🎬 '+esc(r.name)+' <small style="opacity:.7">('+mins+' मिनट)</small></span>';
   const b1=document.createElement('button');b1.textContent='▶ TV';b1.onclick=()=>{SB.send({t:'recplay',id:r.id,sp:1});SB.closeSheet()};
   const b2=document.createElement('button');b2.textContent='⏩ 2x';b2.onclick=()=>{SB.send({t:'recplay',id:r.id,sp:2});SB.closeSheet()};
   const b3=document.createElement('button');b3.textContent='🗑';b3.onclick=()=>{if(confirm('यह रिकॉर्डिंग मिटाएँ?'))SB.send({t:'recdel',id:r.id})};
   d.append(b1,b2,b3);g.appendChild(d)})};
 $('rcGo').onclick=()=>{SB.send({t:on?'recstop':'recstart'});on=!on;draw()};$('rcRef').onclick=()=>SB.send({t:'reclistq'});
 $('rcDet').addEventListener('toggle',()=>{if($('rcDet').open)SB.send({t:'reclistq'})});
 const pm=SB.phoneMsg;SB.phoneMsg=m=>{if(m.t=='reclist'){list=m.list||[];on=!!m.on;draw();return}if(m.t=='recst'){on=!!m.on;draw();return}if(pm)pm(m)};draw()}

/* =============== 3. बैकअप / रिस्टोर (phone) =============== */
const KEYS=['sbSchool','sbSchoolNotes','sbSchoolMiss','sbSchoolAsked','sbTeachCfg'];
function backupUI(pn){
 pn.insertAdjacentHTML('beforeend','<details id="bkDet"><summary>💾 बैकअप / रिस्टोर (स्कूल डेटा)</summary><div style="margin-top:8px"><div style="font-size:13px;color:var(--mu);margin-bottom:6px">तारे, रिपोर्ट, गलत सवाल, मेरे पाठ और सेटिंग एक JSON फ़ाइल में। (AI की key भी इसमें होती है — फ़ाइल सँभालकर रखें।)</div><div class="row"><button id="bkSave" class="on">⬇ बैकअप फ़ाइल</button><button id="bkLoad">⬆ रिस्टोर</button></div><input id="bkFile" type="file" accept=".json,application/json" style="display:none"></div></details>');
 $('bkSave').onclick=()=>{const o={app:'smartboard-school',v:1,ts:Date.now(),data:{}};KEYS.forEach(k=>{try{const v=localStorage.getItem(k);if(v!=null)o.data[k]=v}catch(e){}});
  const b=new Blob([JSON.stringify(o)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='smartboard_school_backup_'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);SB.toast('💾 बैकअप फ़ाइल बन गई',2500)};
 $('bkLoad').onclick=()=>$('bkFile').click();
 $('bkFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(o.app!=='smartboard-school'||!o.data)throw 0;
   if(!confirm('मौजूदा स्कूल डेटा बैकअप से बदल जाएगा। ठीक है?'))return;KEYS.forEach(k=>{if(k in o.data)localStorage.setItem(k,o.data[k])});SB.toast('✅ रिस्टोर हो गया — फिर से खुल रहा है',2000);setTimeout(()=>location.reload(),900)}catch(x){SB.toast('❌ यह सही बैकअप फ़ाइल नहीं है',3000)}};r.readAsText(f);e.target.value=''}}
SB.backupKeys=KEYS;

/* ---------- start ---------- */
recInit();
const pb=SB.onBar;SB.onBar=function(){const r=pb&&pb.apply(this,arguments);const pn=document.getElementById('pn-school');if(pn&&!document.getElementById('mkDet')){mistakeUI(pn);recUI(pn);backupUI(pn)}return r};
})();
