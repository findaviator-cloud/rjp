/* 🔠 अरेंज: lamba/paste text auto-wrap, font bada/chhota, chaudai, jagah badalna, auto-arrange, board zoom */
(function(){
'use strict';
const SB=window.SB,$=id=>document.getElementById(id);
const send=m=>SB.send(m);
const prev=SB.onBar;
let step=60;
function sendLong(text,opt){
 text=String(text||'').trim();if(!text)return false;opt=opt||{};
 send({t:'text',text,color:$('col')?$('col').value:'#000000',size:opt.size||0,style:SB.textStyle?SB.textStyle():'plain',auto:true});
 if(SB.setTool)SB.setTool('sel');return true}
SB.pasteText=sendLong;
SB.onBar=function(){
 if(prev)prev();
 const st=document.createElement('style');st.textContent='#pn-lay textarea{width:100%;background:var(--p2);color:var(--tx);border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;font-size:16px;min-height:64px}#pn-lay .row{display:flex;gap:8px;width:100%;flex-wrap:wrap;align-items:center}#pn-lay .row>*{flex:1 1 110px}#pn-lay .row.g button{min-height:46px}';document.head.appendChild(st);
 const pn=SB.addPanel('lay','🔠 अरेंज',`
  <div class="hint w100">🔠 <b>टेक्स्ट अरेंज</b> — लंबा / कॉपी-पेस्ट किया टेक्स्ट अपने आप डिब्बे में बँटकर, पूरे बोर्ड में फिट होकर आता है। फिर उसे <b>पकड़कर</b> खींचिए: कोना = बड़ा/छोटा, किनारा = चौड़ाई, ⟳ = घुमाओ।</div>
  <textarea id="lyT" rows="3" placeholder="यहाँ टेक्स्ट चिपकाएँ (Paste) या लिखें…"></textarea>
  <div class="row"><button id="lyPaste" class="w100">📋 क्लिपबोर्ड से चिपकाओ</button><button id="lySend" class="w100 on">📤 बोर्ड पर भेजो (ऑटो-अरेंज)</button></div>
  <div class="row"><label class="fld"><span class="lbl">अक्षर का आकार</span><select id="lySz"><option value="0">🪄 ऑटो (पूरे बोर्ड में फिट)</option><option value="36">छोटा 36</option><option value="52">मध्यम 52</option><option value="72">बड़ा 72</option><option value="100">बहुत बड़ा 100</option></select></label></div>
  <div class="lbl w100">✋ चुने हुए टेक्स्ट को (पहले 👆 चुनो से छुएँ)</div>
  <div class="row g"><button data-a="fs-">A− छोटा</button><button data-a="fs+">A+ बड़ा</button><button data-a="tw-">⇤ पतला</button><button data-a="tw+">⇥ चौड़ा</button></div>
  <div class="row g"><button data-a="al-l">◧ बाएँ</button><button data-a="al-c">▣ बीच</button><button data-a="al-r">◨ दाएँ</button><button data-a="fit">🪄 पूरे पेज में फिट</button></div>
  <div class="lbl w100">🧭 जगह बदलें</div>
  <div class="row g"><button data-a="n-u">⬆ ऊपर</button><button data-a="n-d">⬇ नीचे</button><button data-a="n-l">⬅ बाएँ</button><button data-a="n-r">➡ दाएँ</button></div>
  <div class="row g"><label class="fld"><span class="lbl">हर बार कितना खिसके</span><select id="lyStep"><option value="20">थोड़ा</option><option value="60" selected>मध्यम</option><option value="160">ज़्यादा</option></select></label><button data-a="below">↵ अगली लाइन में</button><button data-a="beside">⇢ बगल में</button></div>
  <div class="lbl w100">🧹 पूरे पन्ने का सारा टेक्स्ट</div>
  <div class="row g"><button data-a="flow">🧹 ऑटो अरेंज (ऊपर से नीचे)</button><button data-a="spread">⇕ बराबर दूरी</button><button data-a="center">⬌ सब बीच में</button></div>
  <div class="lbl w100">🔍 बोर्ड जूम (2 उंगली से भी: पिंच = जूम, खिसकाना = इधर-उधर देखना)</div>
  <div class="row g"><button data-a="z+">🔍＋ पास</button><button data-a="z-">🔍－ दूर</button><button data-a="zsel">🎯 चुने पर जूम</button><button data-a="zr">⟲ पूरा बोर्ड</button></div>
  <div class="row g"><button data-a="p-l">◀ बाएँ देखो</button><button data-a="p-u">▲ ऊपर देखो</button><button data-a="p-d">▼ नीचे देखो</button><button data-a="p-r">▶ दाएँ देखो</button></div>`);
 const ACT={'fs-':()=>send({t:'fs',f:1/1.12}),'fs+':()=>send({t:'fs',f:1.12}),'tw-':()=>send({t:'tw',f:1/1.15}),'tw+':()=>send({t:'tw',f:1.15}),
  'al-l':()=>send({t:'al',v:'l'}),'al-c':()=>send({t:'al',v:'c'}),'al-r':()=>send({t:'al',v:'r'}),fit:()=>send({t:'fitsel'}),
  'n-u':()=>send({t:'nudge',dx:0,dy:-step}),'n-d':()=>send({t:'nudge',dx:0,dy:step}),'n-l':()=>send({t:'nudge',dx:-step,dy:0}),'n-r':()=>send({t:'nudge',dx:step,dy:0}),
  below:()=>send({t:'below'}),beside:()=>send({t:'beside'}),flow:()=>send({t:'arrange',mode:'flow'}),spread:()=>send({t:'arrange',mode:'spread'}),center:()=>send({t:'arrange',mode:'center'}),
  'z+':()=>send({t:'vz',f:1.4,c:[.5,.5]}),'z-':()=>send({t:'vz',f:1/1.4,c:[.5,.5]}),zsel:()=>send({t:'vzsel'}),zr:()=>send({t:'vreset'}),
  'p-l':()=>send({t:'vz',f:1,c:[.5,.5],d:[.12,0]}),'p-r':()=>send({t:'vz',f:1,c:[.5,.5],d:[-.12,0]}),'p-u':()=>send({t:'vz',f:1,c:[.5,.5],d:[0,.12]}),'p-d':()=>send({t:'vz',f:1,c:[.5,.5],d:[0,-.12]})};
 const NEEDS_SEL=/^(fs|tw|al|n-|fit|below|beside|zsel)/;
 pn.querySelectorAll('button[data-a]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.a;if(NEEDS_SEL.test(a)&&(typeof selInfo!=='undefined')&&!selInfo.has&&a!=='zsel'){SB.toast('पहले टेक्स्ट को 👆 चुनो से छुएँ',2200);}ACT[a]()}));
 $('lyStep').onchange=()=>{step=+$('lyStep').value};
 const go=()=>{const t=$('lyT').value;if(sendLong(t,{size:+$('lySz').value})){$('lyT').value='';SB.closeSheet();SB.toast('✅ बोर्ड पर अरेंज होकर आ गया — कोने पकड़कर बड़ा/छोटा कीजिए',3200)}};
 $('lySend').onclick=go;
 $('lyPaste').onclick=async()=>{try{const t=await navigator.clipboard.readText();if(t){$('lyT').value=t;go()}else SB.toast('क्लिपबोर्ड खाली है',2000)}catch(e){SB.toast('ब्राउज़र ने रोका — ऊपर वाले डिब्बे में दबाकर रखें → Paste, फिर "भेजो"',4500);$('lyT').focus()}};
 // quick buttons on selection sub-bar
 const row=$('sb-sel');if(row){const mk=(t,fn,ti)=>{const b=document.createElement('button');b.textContent=t;b.title=ti||'';b.onclick=fn;row.insertBefore(b,row.children[1]||null);return b};
  [['🔠',()=>SB.openPanel('lay'),'अरेंज'],['🎯',()=>send({t:'vzsel'}),'जूम'],['A+',()=>send({t:'fs',f:1.12}),'font बड़ा'],['A−',()=>send({t:'fs',f:1/1.12}),'font छोटा']].forEach(x=>mk(...x))}
 // ✨ style panel: likhe hue text par Smart / koi bhi style baad me lagana
 const SY=SB.styles||{};const gradOf=k=>{const g=SY[k]&&SY[k].g;return g?'linear-gradient(90deg,'+g.join(',')+')':'#444'};
 const sp=SB.addPanel('sty','✨ स्टाइल',`
  <div class="hint w100">✨ <b>स्टाइल</b> — पहले टेक्स्ट को 👆 चुनो से छुएँ (या कलम में उस पर उंगली दबाकर रखें), फिर नीचे कोई स्टाइल दबाइए। बाद में कभी भी बदल सकते हैं।</div>
  <div class="row"><button id="syOne" class="on">☝ सिर्फ़ चुना हुआ</button><button id="syAll">📄 पूरे पन्ने का टेक्स्ट</button></div>
  <button id="sySmart" class="w100" style="min-height:50px">✨ Smart स्टाइल लगाओ (जो Smart पैनल में चुना है)</button>
  <div class="grid" id="syGrid"></div>`);
 let scope='one';const sg=$('syGrid');
 const add=(k,label,bg,fg)=>{const b=document.createElement('button');b.textContent=label;b.style.cssText='min-height:54px;font-weight:700;border:0;background:'+bg+';color:'+fg+';text-shadow:0 1px 2px #0008';b.onclick=()=>applyStyle(k);sg.appendChild(b)};
 add('plain','Aa Plain','#2a2f55','#fff');Object.keys(SY).forEach(k=>add(k,SY[k].n,gradOf(k),'#fff'));
 function applyStyle(k){
  if(scope==='one'){if(typeof selInfo!=='undefined'&&!(selInfo.has&&selInfo.k==='t')){SB.toast('पहले टेक्स्ट को 👆 चुनो से छुएँ',2500);return}send({t:'upd',patch:{style:k}})}
  else send({t:'styleall',style:k});
  SB.toast('✅ '+(k==='plain'?'Plain':(SY[k]&&SY[k].n)||k)+' लग गया',1500)}
 $('syOne').onclick=()=>{scope='one';$('syOne').classList.add('on');$('syAll').classList.remove('on')};
 $('syAll').onclick=()=>{scope='all';$('syAll').classList.add('on');$('syOne').classList.remove('on')};
 $('sySmart').onclick=()=>{const v=$('smS')&&$('smS').value;applyStyle(v&&SY[v]?v:'royal')};
 const row2=$('sb-sel');if(row2){const b=document.createElement('button');b.textContent='✨ स्टाइल';b.onclick=()=>SB.openPanel('sty');row2.insertBefore(b,row2.children[1]||null)}
 // ⚡ quick rail: eraser + zoom hamesha paas me (tap -> khulta, kuch der baad apne aap chhup jaata)
 if(typeof role!=='undefined'&&role==='phone'){
  const st2=document.createElement('style');st2.textContent=`#qTab{position:fixed;left:0;top:38%;z-index:36;width:30px;height:76px;border:0;border-radius:0 16px 16px 0;background:linear-gradient(135deg,#7c5cff,#4f8dff);color:#fff;font-size:18px;opacity:.55;padding:0;box-shadow:0 4px 14px #0008}
  #qBox{position:fixed;left:6px;top:20%;z-index:37;display:none;flex-direction:column;gap:6px;background:#171b36ee;border:1px solid var(--line);border-radius:20px;padding:8px;box-shadow:0 10px 30px #000a}
  #qBox.on{display:flex;animation:up .15s ease-out}#qBox button{width:58px;min-height:52px;border-radius:14px;font-size:22px;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0}
  #qBox button small{font-size:10px;color:var(--mu)}#qBox button.on{background:linear-gradient(135deg,var(--ac),#4f8dff);color:#fff}`;document.head.appendChild(st2);
  const tab=document.createElement('button');tab.id='qTab';tab.textContent='⚡';document.body.appendChild(tab);
  const box=document.createElement('div');box.id='qBox';document.body.appendChild(box);
  const Q=[['qE','🧽','मिटाओ'],['qH','✋','खिसकाओ'],['qZ','🔍','पास'],['qO','🔎','दूर'],['qF','⟲','पूरा'],['qU','↶','पीछे'],['qR','↷','आगे']];
  Q.forEach(([id,i,l])=>{const b=document.createElement('button');b.id=id;b.innerHTML=i+'<small>'+l+'</small>';box.appendChild(b)});
  let hideT=0;const hide=()=>box.classList.remove('on'),touch=()=>{clearTimeout(hideT);hideT=setTimeout(hide,4500)};
  const place=()=>{const ph=$('ph'),land=ph&&ph.classList.contains('land'),d=$('dock');tab.style.left=(land&&d?d.offsetWidth+16:0)+'px';box.style.left=(land&&d?d.offsetWidth+22:36)+'px'};
  const cur=()=>typeof tool!=='undefined'?tool:'pen';
  const mark=()=>{$('qE').classList.toggle('on',cur()==='eraser'||cur()==='oerase');$('qH').classList.toggle('on',cur()==='pan')};
  tab.onclick=()=>{place();mark();box.classList.toggle('on');touch()};
  const back=()=>{const p=SB.prevTool&&!['eraser','oerase','pan'].includes(SB.prevTool)?SB.prevTool:'pen';SB.setTool(p)};
  $('qE').onclick=()=>{if(cur()==='eraser'||cur()==='oerase')back();else{SB.prevTool=cur();SB.setTool('eraser')}mark();touch()};
  $('qH').onclick=()=>{if(cur()==='pan')back();else{SB.prevTool=cur();SB.setTool('pan')}mark();touch()};
  $('qZ').onclick=()=>{send({t:'vz',f:1.4,c:[.5,.5]});touch()};$('qO').onclick=()=>{send({t:'vz',f:1/1.4,c:[.5,.5]});touch()};
  $('qF').onclick=()=>{send({t:'vreset'});touch()};$('qU').onclick=()=>{send({t:'undo'});touch()};$('qR').onclick=()=>{send({t:'redo'});touch()};
  addEventListener('resize',place);place();setInterval(place,1000);
  // eraser sub-options ko bhi rail me dikhao: size slider upar-neeche karne ki zarurat nahi
 }
 // Ctrl+V / long-press paste anywhere (input box ke bahar)
 document.addEventListener('paste',e=>{const t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT')return;
  const tx=e.clipboardData&&e.clipboardData.getData('text');if(tx&&tx.trim()){e.preventDefault();sendLong(tx);SB.toast('📋 चिपकाया गया — अपने आप अरेंज हुआ',2500)}});
 $('lyT').addEventListener('paste',()=>{setTimeout(()=>{const l=$('lyT').value.length;if(l>0)$('lySend').textContent='📤 बोर्ड पर भेजो ('+l+' अक्षर)'},50)});
};
})();
