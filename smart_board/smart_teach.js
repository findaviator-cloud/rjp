/* 🎓 गुरुजी (Teacher mode): sawaal -> offline math solver ya AI -> board par step-by-step likhna + phone par bolna */
(function(){
'use strict';
const SB=window.SB,$=id=>document.getElementById(id);
const CFG0={lang:'hi',mode:'auto',voice:true,speed:0.95,newpage:true,bg:true,ai:'none',aiFirst:false,url:'',key:'',model:''};
let cfg=Object.assign({},CFG0);
try{Object.assign(cfg,JSON.parse(localStorage.getItem('sbTeachCfg')||'{}'))}catch(e){}
const saveCfg=()=>{try{localStorage.setItem('sbTeachCfg',JSON.stringify(cfg))}catch(e){}};
const T=(h,e)=>cfg.lang==='en'?e:h;
const AIDEF={anthropic:{url:'https://api.anthropic.com',model:'claude-haiku-4-5'},openai:{url:'https://api.openai.com/v1',model:'gpt-4o-mini'},ollama:{url:'http://localhost:11434',model:'llama3.1'}};
/* ---------- speech out ---------- */
let voices=[];const loadV=()=>{try{voices=speechSynthesis.getVoices()||[]}catch(e){voices=[]}};
if('speechSynthesis' in window){loadV();speechSynthesis.onvoiceschanged=loadV}
let warnedVoice=false;
function pickVoice(l){const pre=l==='en'?['en-IN','en-GB','en-US','en']:['hi-IN','hi'];for(const p of pre){const v=voices.find(v=>v.lang&&v.lang.replace('_','-').toLowerCase().startsWith(p.toLowerCase()));if(v)return v}return null}
function speak(text,gen){
 return new Promise(res=>{
  if(!cfg.voice||!('speechSynthesis' in window)||!text){res();return}
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text.replace(/[→✔≈×÷−]/g,m=>({'→':'','✔':'','≈':'लगभग ','×':' गुणा ','÷':' भाग ','−':' घटा '}[m]||'')));
   u.lang=cfg.lang==='en'?'en-IN':'hi-IN';const v=pickVoice(cfg.lang);if(v)u.voice=v;else if(!warnedVoice&&cfg.lang==='hi'){warnedVoice=true;SB.toast('🔈 फ़ोन में हिंदी आवाज़ न मिले तो Settings > Text-to-speech में Hindi डाउनलोड करें',4500)}
   u.rate=cfg.speed;u.pitch=1.05;let done=false;const fin=()=>{if(!done){done=true;clearTimeout(tm);res()}};
   u.onend=fin;u.onerror=fin;const tm=setTimeout(fin,Math.max(2500,text.length*130/cfg.speed+1500));
   speechSynthesis.speak(u)}catch(e){res()}})}
const stopSpeak=()=>{try{speechSynthesis.cancel()}catch(e){}};
/* ---------- lesson player ---------- */
const P={run:0,paused:false,skip:false,step:-1,lesson:null,wait:null};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function bar(show,cap,prog){const b=$('gBar');if(!b)return;b.style.display=show?'flex':'none';if(cap!=null)$('gCap').textContent=cap;if(prog!=null)$('gProg').textContent=prog}
async function boardStep(st,first){
 (st.board||[]).forEach((l,i)=>{SB.send({t:'tline',text:l.text,color:l.color||'#ffffff',size:l.size||54,style:l.style||undefined,gap:l.gap,center:l.center,reset:first&&i===0})})}
async function waitIf(){while(P.paused&&P.run)await sleep(150)}
async function play(lesson,opts){
 opts=opts||{};const id=++P.run;P.lesson=lesson;P.paused=false;stopSpeak();
 if(cfg.newpage&&!opts.noNew){SB.send({t:'newpage'});if(cfg.bg)SB.send({t:'bg',v:'green'})}
 SB.send({t:'tline',text:lesson.title||'',color:'#ffd54f',size:70,center:true,gap:22,reset:true,style:lesson.titleStyle});
 SB.closeSheet();bar(true,lesson.title,'');
 const n=lesson.steps.length;
 for(let i=0;i<n;i++){
  if(P.run!==id)return;await waitIf();if(P.run!==id)return;
  P.step=i;const st=lesson.steps[i];P.skip=false;
  bar(true,st.say||'',(i+1)+'/'+n);await boardStep(st,false);
  await Promise.race([speak(st.say),new Promise(r=>{P.wait=r;const tk=setInterval(()=>{if(P.skip||P.run!==id){clearInterval(tk);r()}},120)})]);
  if(P.run!==id)return;stopSpeak();
  if(cfg.mode==='tap'&&i<n-1){bar(true,T('▶ अगला स्टेप: बटन दबाइए','▶ Tap Next to continue'),(i+1)+'/'+n);P.paused=true;await waitIf()}
  else await sleep(cfg.voice?350:Math.max(1200,(st.say||'').length*55))}
 if(P.run===id){bar(true,T('✅ पूरा हुआ — "समझ आया?" 🎯 अभ्यास करें','✅ Done — try a 🎯 practice question'),'');lastDone();setTimeout(()=>{if(P.run===id)bar(false)},9000)}}
function stopLesson(){P.run++;P.paused=false;stopSpeak();bar(false)}
/* ---------- AI connector ---------- */
const SYS=l=>`You are "Guruji", a warm, patient school teacher for children (class 1-10) in India. Explain step by step in simple words with a daily-life example when useful. Language of "say" and "board": ${l==='en'?'simple English':'simple Hindi in Devanagari (English technical words allowed)'}.
Reply with ONLY valid JSON (no markdown) in this shape:
{"title":"short topic title (max 6 words)","steps":[{"board":["short line to WRITE on the blackboard (max 38 characters)","optional second line"],"say":"1-2 friendly spoken sentences explaining this step"}],"answer":"final short answer"}
Use 4 to 8 steps. For maths show every calculation step with plain symbols (+ - × ÷ =). Keep content safe and age-appropriate; if the question is not educational, politely steer back to learning.`;
function parseAI(txt,q){
 let t=String(txt||'').replace(/```json|```/g,'').trim();const a=t.indexOf('{'),b=t.lastIndexOf('}');
 try{const j=JSON.parse(t.slice(a,b+1));if(Array.isArray(j.steps)&&j.steps.length){
  const colors=['#ffffff','#7be0ff','#ffb74d','#c5e1a5'];
  const steps=j.steps.slice(0,12).map((s,i)=>({board:(Array.isArray(s.board)?s.board:[s.board||'']).filter(Boolean).slice(0,3).map((x,k)=>({text:String(x).slice(0,70),color:colors[(i+k)%colors.length],size:50,gap:8})),say:String(s.say||(Array.isArray(s.board)?s.board.join('. '):''))}));
  if(j.answer)steps.push({board:[{text:String(j.answer).slice(0,60),color:'#7CFC9A',size:70,style:'royal'}],say:T('इसलिए उत्तर: ','So the answer: ')+String(j.answer)});
  return{kind:'ai',title:String(j.title||q).slice(0,60),steps,answer:j.answer||''}}}catch(e){}
 // plain text fallback
 const sents=t.split(/(?<=[।.!?])\s+/).filter(x=>x.trim()).slice(0,10);if(!sents.length)return null;
 return{kind:'ai',title:q.slice(0,40),steps:sents.map((s,i)=>({board:[{text:s.slice(0,70),color:i%2?'#7be0ff':'#ffffff',size:46}],say:s})),answer:''}}
async function askAI(q){
 const p=cfg.ai;if(p==='none')throw new Error('noai');
 const d=AIDEF[p],base=(cfg.url||d.url).replace(/\/+$/,''),model=cfg.model||d.model,sys=SYS(cfg.lang);
 const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),60000);let r,j,txt;
 try{
  if(p==='anthropic'){
   r=await fetch(base+'/v1/messages',{method:'POST',signal:ctl.signal,headers:{'content-type':'application/json','x-api-key':cfg.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model,max_tokens:1800,system:sys,messages:[{role:'user',content:q}]})});
   j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||r.status);txt=(j.content||[]).map(x=>x.text||'').join('')}
  else if(p==='ollama'){
   r=await fetch(base+'/api/chat',{method:'POST',signal:ctl.signal,headers:{'content-type':'application/json'},body:JSON.stringify({model,stream:false,format:'json',messages:[{role:'system',content:sys},{role:'user',content:q}]})});
   j=await r.json();if(!r.ok)throw new Error(j.error||r.status);txt=j.message&&j.message.content}
  else{
   r=await fetch(base+'/chat/completions',{method:'POST',signal:ctl.signal,headers:{'content-type':'application/json',...(cfg.key?{authorization:'Bearer '+cfg.key}:{})},body:JSON.stringify({model,temperature:.3,messages:[{role:'system',content:sys},{role:'user',content:q}]})});
   j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||r.status);txt=j.choices&&j.choices[0]&&j.choices[0].message.content}
 }finally{clearTimeout(to)}
 const les=parseAI(txt,q);if(!les)throw new Error('empty');return les}
/* ---------- ask flow ---------- */
let busy=false,last={q:'',kind:''},prac=null,wrong=0;
function setStatus(m){const s=$('gStat');if(s)s.textContent=m||''}
async function ask(q){
 q=String(q||'').trim();if(!q||busy)return;busy=true;setStatus(T('🤔 सोच रहा हूँ…','🤔 Thinking…'));
 try{
  let les=null;const M=window.SBMath;
  if(!cfg.aiFirst||cfg.ai==='none')les=M&&M.solve(q,cfg.lang);
  if(!les&&cfg.ai!=='none'){setStatus(T('🌐 AI गुरुजी से पूछ रहा हूँ…','🌐 Asking AI Guruji…'));try{les=await askAI(q)}catch(e){setStatus('⚠️ AI: '+(e.message==='noai'?'':e.message));if(cfg.aiFirst&&M)les=M.solve(q,cfg.lang);if(!les){SB.toast('⚠️ AI जवाब नहीं दे पाया: '+e.message,4000)}}}
  if(!les&&cfg.ai!=='none'&&cfg.aiFirst===false&&M&&!les)les=null;
  if(!les&&SB.school&&SB.school.noData){setStatus('');SB.school.noData(q);return}
  if(!les){
   const msg=cfg.ai==='none'?T('यह सवाल मैं बिना AI के नहीं समझा सकता। गणित (जैसे 2x+5=17, 20% of 450, HCF, पहाड़ा, क्षेत्रफल) चलेगा। दूसरे विषयों के लिए 🎓 पैनल में "AI जोड़ें" करें।','I can solve maths offline (e.g. 2x+5=17, 20% of 450, HCF, tables, area). For other subjects, connect an AI in the Guruji panel.'):T('माफ़ कीजिए, जवाब नहीं बन पाया। सवाल दोबारा लिखें।','Sorry, I could not answer. Please rephrase.');
   setStatus(msg);SB.toast(msg,5000);speak(msg);return}
  last={q,kind:les.kind};prac=null;wrong=0;setStatus('');
  $('gPracRow')&&($('gPracRow').style.display='none');
  await play(les)}
 finally{busy=false}}
function lastDone(){const ok=['equation','arith','percent','percent2','table','hcf','lcm','factors','interest','geo'].includes(last.kind);const b=$('gPrac');if(b)b.style.display=ok?'':'none'}
/* ---------- practice ---------- */
async function startPractice(){
 const M=window.SBMath;if(!M||!last.kind)return;const p=M.practice(last.kind,cfg.lang);prac=p;wrong=0;
 setStatus('');$('gPracRow').style.display='flex';$('gAns').value='';
 const lines=[{text:T('🎯 अभ्यास — अब तुम हल करो','🎯 Practice — your turn!'),color:'#ffd54f',size:68,center:true,gap:24},{text:p.q,color:'#ffffff',size:84,gap:20},{text:T('जवाब फ़ोन पर लिखो या बोलो','Type or say the answer on the phone'),color:'#7be0ff',size:40}];
 stopLesson();if(cfg.newpage){SB.send({t:'newpage'});if(cfg.bg)SB.send({t:'bg',v:'green'})}
 lines.forEach((l,i)=>SB.send({t:'tline',...l,reset:i===0}));
 SB.closeSheet();openTeach();
 await speak(T('अब तुम करो। सवाल है: '+p.q.replace(/\*/g,' गुणा ').replace(/\+/g,' जमा '),'Your turn! The question is: '+p.q.replace(/\*/g,' times ')))}
async function checkPractice(){
 const M=window.SBMath;if(!prac)return;const v=$('gAns').value;if(!v.trim())return;
 if(M.checkAnswer(M.norm(v),prac.a)){
  SB.send({t:'tline',text:'✔ '+v+'  — '+T('शाबाश! सही जवाब','Well done! Correct'),color:'#7CFC9A',size:64,style:'royal',gap:14});
  SB.toast(T('🎉 शाबाश! सही जवाब','🎉 Well done!'),2500);await speak(T('शाबाश! बिल्कुल सही जवाब।','Well done! That is correct.'));prac=null;$('gPracRow').style.display='none'}
 else{wrong++;SB.toast(T('फिर से कोशिश करो 🙂','Try again 🙂'),2000);
  if(wrong>=2){const les=M.solve(prac.q.replace(/^HCF /,'hcf '),cfg.lang);SB.send({t:'tline',text:T('सही उत्तर: ','Right answer: ')+prac.a,color:'#ffb74d',size:60,gap:10});await speak(T('कोई बात नहीं। सही उत्तर है '+prac.a+'। आइए समझते हैं।','No worries. The answer is '+prac.a+'. Let us see how.'));prac=null;$('gPracRow').style.display='none';if(les)await play(les,{noNew:false})}
  else speak(T('थोड़ा और सोचो, फिर से कोशिश करो।','Think a little more and try again.'))}}
/* ---------- speech in ---------- */
let rec=null,recOn=false,target='gQ';
function mic(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){SB.toast(T('इस ब्राउज़र में आवाज़ पहचान नहीं है — Chrome (Android) इस्तेमाल करें','Voice input needs Chrome on Android'),4000);return}
 if(recOn){try{rec.stop()}catch(e){}return}
 stopSpeak();rec=new SR();rec.lang=cfg.lang==='en'?'en-IN':'hi-IN';rec.interimResults=true;rec.maxAlternatives=1;
 const el=$(document.activeElement&&document.activeElement.id==='gAns'?'gAns':'gQ');target=el.id;let fin='';
 rec.onstart=()=>{recOn=true;$('gMic').classList.add('on');$('gMic').textContent=T('🎙 सुन रहा हूँ… (रोकें)','🎙 Listening… (stop)')};
 rec.onresult=e=>{let it='';fin='';for(let i=0;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)fin+=r[0].transcript;else it+=r[0].transcript}el.value=(fin+it).trim()};
 rec.onerror=e=>{SB.toast('🎤 '+(e.error==='not-allowed'?T('माइक की अनुमति दें','Allow microphone'):e.error==='network'?T('आवाज़ पहचान को इंटरनेट चाहिए','Voice recognition needs internet'):e.error),3500)};
 rec.onend=()=>{recOn=false;$('gMic').classList.remove('on');$('gMic').textContent=T('🎤 बोलकर पूछो','🎤 Ask by voice');const v=el.value.trim();if(v){if(target==='gQ')ask(v);else checkPractice()}};
 try{rec.start()}catch(e){}}
/* ---------- UI ---------- */
function openTeach(){SB.openPanel('teach')}
const EX=[['2x+5=17','2x+5=17'],['(12+8)÷4−3','(12+8)÷4-3'],['½+⅓','1/2+1/3'],['20% of 450','20% of 450'],['x²−5x+6=0','x^2-5x+6=0'],['HCF 12,18','HCF of 12 and 18'],['7 का पहाड़ा','7 का पहाड़ा'],['वृत्त r=7','area of circle radius 7'],['ब्याज','simple interest 5000 8% 3 years'],['प्रकाश संश्लेषण?','प्रकाश संश्लेषण क्या है?']];
const prev=SB.onBar;
SB.onBar=function(){
 if(prev)prev();
 const st=document.createElement('style');st.textContent=`
 #gBar{position:fixed;left:8px;right:8px;bottom:calc(var(--uih,120px) + 10px);z-index:60;display:none;align-items:center;gap:8px;background:linear-gradient(135deg,#2a1f6b,#1c3a7a);border:1px solid #7c5cff;border-radius:16px;padding:8px 10px;box-shadow:0 6px 24px #0008;color:#fff}
 #gBar .cap{flex:1;min-width:0;font-size:14px;line-height:1.35;max-height:4.1em;overflow:auto}
 #gBar button{min-width:44px;min-height:44px;border-radius:12px;font-size:20px;padding:0 8px}
 #gBar .pg{font-size:12px;opacity:.8;white-space:nowrap}
 #pn-teach .ex{display:flex;flex-wrap:wrap;gap:6px;width:100%}#pn-teach .ex button{min-height:38px;font-size:14px;padding:0 10px;border-radius:19px}
 #pn-teach textarea,#pn-teach input[type=text],#pn-teach input[type=password],#pn-teach input:not([type]){width:100%;background:var(--p2);color:var(--tx);border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;font-size:16px}
 #pn-teach textarea{min-height:64px;resize:vertical}#pn-teach details{width:100%;background:#ffffff08;border:1px solid var(--line);border-radius:12px;padding:8px 10px}
 #pn-teach summary{cursor:pointer;font-size:14px}#pn-teach .row{display:flex;gap:8px;width:100%;flex-wrap:wrap;align-items:center}#pn-teach .row>*{flex:1 1 130px}
 #gStat{font-size:13px;color:var(--mu);min-height:18px;width:100%}#gMic.on{background:#e53935!important;animation:gp 1s infinite}@keyframes gp{50%{opacity:.6}}`;
 document.head.appendChild(st);
 const bar=document.createElement('div');bar.id='gBar';bar.innerHTML='<div class="cap" id="gCap"></div><span class="pg" id="gProg"></span><button id="gRep" title="Repeat">🔁</button><button id="gPau" title="Pause">⏸</button><button id="gNxt" title="Next">⏭</button><button id="gStp" title="Stop">⏹</button>';document.body.appendChild(bar);
 const pn=SB.addPanel('teach','🎓 गुरुजी',`
  <div class="hint w100">🎓 <b>गुरुजी</b> — सवाल पूछिए (बोलकर या लिखकर)। गुरुजी <b>बोर्ड पर स्टेप-दर-स्टेप लिखेंगे</b> और <b>फ़ोन से बोलकर समझाएँगे</b>। गणित बिना इंटरनेट के भी हल होता है।</div>
  <textarea id="gQ" rows="2" placeholder="जैसे: 3x − 7 = 2x + 4   या   20% of 450   या   7 का पहाड़ा"></textarea>
  <div class="row"><button id="gMic" class="w100" style="min-height:52px;font-size:17px">🎤 बोलकर पूछो</button><button id="gAsk" class="w100 on" style="min-height:52px;font-size:17px">🎓 समझाओ</button></div>
  <div id="gStat"></div>
  <div class="ex" id="gEx"></div>
  <div class="row" id="gPracRow" style="display:none"><input id="gAns" type="text" inputmode="decimal" placeholder="तुम्हारा जवाब…"><button id="gChk" class="on">✅ जाँचो</button></div>
  <button id="gPrac" class="w100" style="display:none;min-height:48px">🎯 अभ्यास सवाल दो (समझ आया?)</button>
  <div class="row">
   <label class="fld"><span class="lbl">भाषा / Language</span><select id="gLang"><option value="hi">हिंदी</option><option value="en">English</option></select></label>
   <label class="fld"><span class="lbl">कैसे चले</span><select id="gMode"><option value="auto">▶ अपने आप (आवाज़ के साथ)</option><option value="tap">👆 हर स्टेप पर मैं ⏭ दबाऊँगा</option></select></label>
   <label class="fld"><span class="lbl">बोलने की गति</span><select id="gSpd"><option value="0.75">धीमी</option><option value="0.95">सामान्य</option><option value="1.15">तेज़</option></select></label>
  </div>
  <div class="row">
   <button id="gVoice" class="on">🔊 आवाज़: ON</button><button id="gNew" class="on">📄 नए पन्ने पर लिखो: ON</button><button id="gBg" class="on">🟩 हरा बोर्ड: ON</button>
  </div>
  <details id="gAI"><summary>🤖 AI जोड़ें (गणित के अलावा हर विषय के लिए) — वैकल्पिक</summary>
   <div class="row" style="margin-top:8px"><label class="fld"><span class="lbl">कौन सा AI</span><select id="gAip"><option value="none">कोई नहीं (सिर्फ़ ऑफ़लाइन गणित)</option><option value="anthropic">Claude (Anthropic API key)</option><option value="openai">OpenAI / Groq / Gemini (OpenAI-compatible)</option><option value="ollama">Ollama (अपने कंप्यूटर पर, फ्री)</option></select></label></div>
   <div class="row"><input id="gUrl" type="text" placeholder="Server URL (खाली = डिफ़ॉल्ट)"><input id="gModel" type="text" placeholder="Model (खाली = डिफ़ॉल्ट)"></div>
   <div class="row"><input id="gKey" type="password" placeholder="API key (सिर्फ़ इस फ़ोन में सेव होगी)"></div>
   <div class="row"><button id="gAF" class="w100">🧠 AI पहले, गणित बाद में: OFF</button><button id="gTest" class="w100">🔌 AI जाँचो</button></div>
   <div class="hint">⚠️ API key इसी फ़ोन के ब्राउज़र में रहती है — बच्चों के फ़ोन में अपनी key न डालें; शिक्षक वाले फ़ोन से ही चलाएँ। Ollama के लिए कंप्यूटर पर <code>OLLAMA_ORIGINS=* OLLAMA_HOST=0.0.0.0 ollama serve</code> चलाएँ और URL में <code>http://कंप्यूटर-का-IP:11434</code> डालें।</div>
  </details>`);
 const ex=$('gEx');EX.forEach(([lab,q])=>{const b=document.createElement('button');b.textContent=lab;b.onclick=()=>{$('gQ').value=q;ask(q)};ex.appendChild(b)});
 const upd=()=>{$('gLang').value=cfg.lang;$('gMode').value=cfg.mode;$('gSpd').value=String(cfg.speed);$('gAip').value=cfg.ai;$('gUrl').value=cfg.url;$('gModel').value=cfg.model;$('gKey').value=cfg.key;
  $('gVoice').textContent='🔊 आवाज़: '+(cfg.voice?'ON':'OFF');$('gVoice').classList.toggle('on',cfg.voice);
  $('gNew').textContent='📄 नए पन्ने पर लिखो: '+(cfg.newpage?'ON':'OFF');$('gNew').classList.toggle('on',cfg.newpage);
  $('gBg').textContent='🟩 हरा बोर्ड: '+(cfg.bg?'ON':'OFF');$('gBg').classList.toggle('on',cfg.bg);
  $('gAF').textContent='🧠 AI पहले, गणित बाद में: '+(cfg.aiFirst?'ON':'OFF');$('gAF').classList.toggle('on',cfg.aiFirst);
  $('gUrl').placeholder='URL: '+((AIDEF[cfg.ai]||{}).url||'—');$('gModel').placeholder='Model: '+((AIDEF[cfg.ai]||{}).model||'—');
  $('gMic').textContent=recOn?$('gMic').textContent:T('🎤 बोलकर पूछो','🎤 Ask by voice')};
 upd();
 const bind=(id,fn)=>$(id).addEventListener('change',()=>{fn();saveCfg();upd()});
 bind('gLang',()=>cfg.lang=$('gLang').value);bind('gMode',()=>cfg.mode=$('gMode').value);bind('gSpd',()=>cfg.speed=+$('gSpd').value);
 bind('gAip',()=>{cfg.ai=$('gAip').value;cfg.url='';cfg.model=''});
 ['gUrl','gModel','gKey'].forEach(id=>$(id).addEventListener('input',()=>{cfg.url=$('gUrl').value.trim();cfg.model=$('gModel').value.trim();cfg.key=$('gKey').value.trim();saveCfg()}));
 const tog=(id,k)=>$(id).onclick=()=>{cfg[k]=!cfg[k];saveCfg();upd()};tog('gVoice','voice');tog('gNew','newpage');tog('gBg','bg');tog('gAF','aiFirst');
 $('gMic').onclick=mic;$('gAsk').onclick=()=>ask($('gQ').value);
 $('gQ').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask($('gQ').value)}});
 $('gAns').addEventListener('keydown',e=>{if(e.key==='Enter')checkPractice()});
 $('gChk').onclick=checkPractice;$('gPrac').onclick=startPractice;
 $('gTest').onclick=async()=>{setStatus('🔌 …');try{const l=await askAI('2+2?');setStatus('✅ AI जुड़ गया: '+(l.title||'OK'))}catch(e){setStatus('❌ '+e.message)}};
 $('gPau').onclick=()=>{P.paused=!P.paused;$('gPau').textContent=P.paused?'▶':'⏸';if(P.paused)stopSpeak();else if(cfg.mode==='tap')P.skip=true};
 $('gNxt').onclick=()=>{P.skip=true;P.paused=false;$('gPau').textContent='⏸';stopSpeak()};
 $('gRep').onclick=async()=>{const l=P.lesson;if(l&&P.step>=0){const s=l.steps[P.step];stopSpeak();await speak(s.say)}};
 $('gStp').onclick=()=>{stopLesson();$('gPau').textContent='⏸'};
 SB.ask=ask;SB.teach={play,stop:stopLesson,ask,cfg,askAI,parseAI};
 // chips ko dock ke "teach" button se jodna hota hai (html me DOCK me ['teach'])
};
})();
