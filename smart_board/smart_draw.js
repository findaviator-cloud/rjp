/* 🎨 Guruji चित्रकला कक्षा — step-by-step drawing lessons (shapes), साथ-साथ बनाओ, जादुई रंग (magic fill) */
(function(){
'use strict';
const SB=window.SB;if(!SB)return;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const OUT='#263238',HI='#e53935',BX=170,BY=190; // design box 1000x620 -> board
/* ---- primitive helpers (design coords) ---- */
const E=(x,y,w,h,o)=>Object.assign({t:'ellipse',x,y,w,h},o||{});
const C=(x,y,r,o)=>E(x,y,2*r,2*r,o);
const R=(x,y,w,h,o)=>Object.assign({t:'rect',x,y,w,h},o||{});
const RR=(x,y,w,h,o)=>Object.assign({t:'rrect',x,y,w,h},o||{});
const T=(x,y,w,h,o)=>Object.assign({t:'tri',x,y,w,h},o||{});
const Z=(x,y,w,h,o)=>Object.assign({t:'trap',x,y,w,h},o||{});
const D=(x,y,w,h,o)=>Object.assign({t:'diamond',x,y,w,h},o||{});
const ST=(x,y,s,o)=>Object.assign({t:'star',x,y,w:s,h:s},o||{});
const HT=(x,y,s,o)=>Object.assign({t:'heart',x,y,w:s,h:s*.9},o||{});
const RT=(x,y,w,h,o)=>Object.assign({t:'rtri',x,y,w,h},o||{});
const L=(x1,y1,x2,y2,o)=>Object.assign({t:'line',x:(x1+x2)/2,y:(y1+y2)/2,w:Math.abs(x2-x1),h:Math.abs(y2-y1),fx:x2<x1?-1:1,fy:y2<y1?-1:1},o||{});
const P=(pts,o)=>Object.assign({t:'curve',pts},o||{});
const arc=(cx,cy,rx,ry,a0,a1,n)=>{const p=[];n=n||14;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;p.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)])}return p};
const wave=(x0,x1,y,amp,n)=>{const p=[];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;p.push([x,y+amp*Math.sin(i*Math.PI/ (n/ (4)))])}return p};
const PI=Math.PI;

/* ---- lessons ---- */
const SH=[ // आकार पहचानो: har step me ek aakaar grid me
 ['ellipse','गोला (Circle)','गोल','🌕 चाँद, ⚽ गेंद, 🍪 बिस्कुट',160,'#ffb300'],
 ['rect','वर्ग (Square)','चार बराबर भुजाएँ','🎲 पासा, 🧊 बर्फ़ का टुकड़ा',160,'#43a047'],
 ['rect','आयत (Rectangle)','दो लंबी और दो छोटी भुजाएँ','🚪 दरवाज़ा, 📱 फ़ोन',0,'#1e88e5'],
 ['tri','त्रिकोण (Triangle)','तीन भुजाएँ','⛺ तंबू, 🏔 पहाड़',160,'#e53935'],
 ['ellipse','अंडाकार (Oval)','अंडे जैसा','🥚 अंडा, 🍉 तरबूज़',0,'#8e24aa'],
 ['heart','दिल (Heart)','दिल जैसा','❤️ प्यार',160,'#ec407a'],
 ['star','तारा (Star)','पाँच कोने','⭐ तारा',160,'#fdd835'],
 ['diamond','हीरा (Diamond)','चार कोने, तिरछा','💎 हीरा, 🪁 पतंग',160,'#00acc1']];
const shapeLesson=()=>{const steps=[],fills=[],cols=4;
 SH.forEach((a,i)=>{const cx=130+(i%cols)*247,cy=140+Math.floor(i/cols)*300,sz=a[4]||(a[1].includes('आयत')?0:0);
  let pr;const k=a[0];
  if(k=='ellipse'&&a[1].includes('Oval'))pr=E(cx,cy,100,150);
  else if(k=='ellipse')pr=C(cx,cy,75);
  else if(k=='rect'&&a[1].includes('आयत'))pr=R(cx,cy,190,110);
  else if(k=='rect')pr=R(cx,cy,140,140);
  else if(k=='star')pr=ST(cx,cy,170);
  else if(k=='heart')pr=HT(cx,cy,160);
  else if(k=='diamond')pr=D(cx,cy,120,160);
  else pr=T(cx,cy,160,140);
  steps.push({say:'अब बनाओ '+a[1]+'। यह '+a[2]+' होता है। जैसे '+a[3]+'।',cap:a[1]+' — '+a[2],ops:[pr,{t:'label',x:cx,y:cy+110,text:a[1].split(' ')[0],size:42}],noAuto:1});
  fills.push([cx,cy,a[5]])});
 return{id:'shapes',ic:'🔷',hi:'आकार पहचानो',en:'Shapes',steps,fills}};
const LESSONS=[
 shapeLesson(),
 {id:'house',ic:'🏠',hi:'घर बनाओ',en:'House',steps:[
  {say:'सबसे पहले घर की दीवार बनाओ।',ops:[R(500,420,360,260)]},
  {say:'अब ऊपर छत बनाओ।',ops:[T(500,220,440,140)]},
  {say:'दीवार के बीच में दरवाज़ा बनाओ।',ops:[R(500,480,90,140)]},
  {say:'अब दो खिड़कियाँ बनाओ।',ops:[R(400,370,70,70),R(600,370,70,70)]},
  {say:'छत पर चिमनी बनाओ।',ops:[R(610,185,40,80)]},
  {say:'नीचे ज़मीन की सीधी रेखा खींचो।',ops:[L(230,550,770,550)]}],
  fills:[[500,250,'#e53935'],[340,500,'#ffd54f'],[500,520,'#8d6e63'],[400,370,'#81d4fa'],[600,370,'#81d4fa'],[610,160,'#bf360c']]},
 {id:'sun',ic:'☀️',hi:'सूरज बनाओ',en:'Sun',steps:[
  {say:'बीच में एक बड़ा गोला बनाओ — यह सूरज है।',ops:[C(500,310,110)]},
  {say:'अब चारों तरफ़ सीधी किरणें बनाओ।',ops:[0,1,2,3,4,5,6,7].map(i=>{const a=i*PI/4;return L(500+135*Math.cos(a),310+135*Math.sin(a),500+215*Math.cos(a),310+215*Math.sin(a))})},
  {say:'दो छोटे गोले — आँखें बनाओ।',ops:[C(455,280,14),C(545,280,14)]},
  {say:'अब टेढ़ी रेखा से मुस्कान बनाओ।',ops:[P(arc(500,320,55,40,.25,PI-.25))]}],
  fills:[[500,235,'#ffeb3b'],[455,280,'#37474f'],[545,280,'#37474f']]},
 {id:'flower',ic:'🌸',hi:'फूल बनाओ',en:'Flower',steps:[
  {say:'बीच में एक छोटा गोला बनाओ।',ops:[C(500,250,50)]},
  {say:'अब चारों तरफ़ पत्तियों के गोले बनाओ।',ops:[0,1,2,3,4,5,6,7].map(i=>{const a=i*PI/4;return C(500+95*Math.cos(a),250+95*Math.sin(a),42)})},
  {say:'नीचे लंबी सीधी रेखा — डंठल बनाओ।',ops:[L(500,345,500,600,{lw:10})]},
  {say:'डंठल के दोनों तरफ़ हरी पत्तियाँ बनाओ।',ops:[E(430,490,110,48),E(570,440,110,48)]}],
  fills:[[500,250,'#ffc107'],...[0,1,2,3,4,5,6,7].map(i=>{const a=i*PI/4;return[500+122*Math.cos(a),250+122*Math.sin(a),'#f06292']}),[430,490,'#66bb6a'],[570,440,'#66bb6a']]},
 {id:'fish',ic:'🐟',hi:'मछली बनाओ',en:'Fish',steps:[
  {say:'एक अंडाकार बनाओ — यह मछली का शरीर है।',ops:[E(450,310,300,180)]},
  {say:'अब पीछे त्रिकोण की पूँछ बनाओ।',ops:[T(655,310,140,120,{rot:-PI/2})]},
  {say:'ऊपर छोटा त्रिकोण — पंख बनाओ।',ops:[T(450,195,100,70)]},
  {say:'आगे एक छोटा गोला — आँख बनाओ।',ops:[C(370,285,18)]},
  {say:'पानी के बुलबुले बनाओ।',ops:[C(250,200,14),C(215,150,10),C(270,130,8)]}],
  fills:[[470,350,'#ff9800'],[665,310,'#ffb74d'],[450,190,'#ffb74d'],[370,285,'#37474f'],[250,200,'#b3e5fc'],[215,150,'#b3e5fc'],[270,130,'#b3e5fc']]},
 {id:'tree',ic:'🌳',hi:'पेड़ बनाओ',en:'Tree',steps:[
  {say:'पहले पेड़ का तना बनाओ।',ops:[R(500,480,80,240)]},
  {say:'ऊपर एक बड़ा गोला — पत्तियाँ बनाओ।',ops:[C(500,240,120)]},
  {say:'अब दोनों तरफ़ दो छोटे गोले बनाओ।',ops:[C(400,320,90),C(600,320,90)]},
  {say:'तीन छोटे लाल सेब बनाओ।',ops:[C(430,265,14),C(560,200,14),C(520,305,14)]}],
  fills:[[500,180,'#43a047'],[370,385,'#43a047'],[635,385,'#43a047'],[440,300,'#66bb6a'],[560,300,'#66bb6a'],[500,540,'#8d6e63'],[430,265,'#e53935'],[560,200,'#e53935'],[520,305,'#e53935']]},
 {id:'boat',ic:'⛵',hi:'नाव बनाओ',en:'Boat',steps:[
  {say:'नाव का नीचे का हिस्सा बनाओ।',ops:[Z(500,470,400,110,{rot:PI})]},
  {say:'बीच में सीधी रेखा — मस्तूल बनाओ।',ops:[L(500,150,500,415)]},
  {say:'अब उस पर त्रिकोण पाल बनाओ।',ops:[RT(600,285,200,240)]},
  {say:'नीचे टेढ़ी रेखा से लहरें बनाओ।',ops:[P(wave(100,900,560,14,16)),P(wave(140,860,595,12,14))]},
  {say:'ऊपर कोने में सूरज बनाओ।',ops:[C(180,150,60)]}],
  fills:[[500,480,'#8d6e63'],[600,360,'#fff59d'],[180,150,'#ffeb3b']]},
 {id:'car',ic:'🚗',hi:'गाड़ी बनाओ',en:'Car',steps:[
  {say:'पहले गाड़ी का लंबा आयत बनाओ।',ops:[R(500,385,560,90)]},
  {say:'ऊपर समलंब — गाड़ी की छत बनाओ।',ops:[Z(500,285,300,110)]},
  {say:'छत में दो खिड़कियाँ बनाओ।',ops:[R(440,290,80,55),R(560,290,80,55)]},
  {say:'नीचे दो बड़े गोले — पहिए बनाओ।',ops:[C(360,430,50),C(640,430,50)]},
  {say:'आगे छोटा गोला — हेडलाइट बनाओ।',ops:[C(740,370,14)]},
  {say:'नीचे सड़क की रेखा खींचो।',ops:[L(100,490,900,490)]}],
  fills:[[500,390,'#e53935'],[500,290,'#ef5350'],[440,290,'#81d4fa'],[560,290,'#81d4fa'],[360,405,'#37474f'],[360,455,'#37474f'],[640,405,'#37474f'],[640,455,'#37474f'],[740,370,'#fff176']]},
 {id:'rocket',ic:'🚀',hi:'रॉकेट बनाओ',en:'Rocket',steps:[
  {say:'लंबा गोल कोनों वाला आयत बनाओ — यह रॉकेट का शरीर है।',ops:[RR(500,330,150,300)]},
  {say:'ऊपर त्रिकोण — नोक बनाओ।',ops:[T(500,120,150,120)]},
  {say:'बीच में गोल खिड़की बनाओ।',ops:[C(500,300,40)]},
  {say:'दोनों तरफ़ पंख बनाओ।',ops:[T(395,445,80,120,{rot:-.35}),T(605,445,80,120,{rot:.35})]},
  {say:'नीचे उल्टा त्रिकोण — आग बनाओ।',ops:[T(500,540,90,110,{rot:PI})]},
  {say:'आसमान में तारे बनाओ।',ops:[ST(200,150,60),ST(800,220,60),ST(250,450,50),ST(780,480,50)]}],
  fills:[[500,400,'#eceff1'],[500,130,'#e53935'],[500,300,'#81d4fa'],[395,455,'#e53935'],[605,455,'#e53935'],[500,525,'#ff9800'],[200,150,'#fdd835'],[800,220,'#fdd835'],[250,450,'#fdd835'],[780,480,'#fdd835']]},
 {id:'cat',ic:'🐱',hi:'बिल्ली बनाओ',en:'Cat',steps:[
  {say:'एक बड़ा गोला बनाओ — बिल्ली का चेहरा।',ops:[C(500,330,160)]},
  {say:'ऊपर दो त्रिकोण — कान बनाओ।',ops:[T(390,170,110,130),T(610,170,110,130)]},
  {say:'दो अंडाकार — आँखें बनाओ।',ops:[E(440,300,50,60),E(560,300,50,60),C(440,308,12),C(560,308,12)]},
  {say:'बीच में छोटा उल्टा त्रिकोण — नाक बनाओ।',ops:[T(500,370,50,35,{rot:PI})]},
  {say:'टेढ़ी रेखाओं से मुँह बनाओ।',ops:[P(arc(475,392,25,20,0,PI*.8,8)),P(arc(525,392,25,20,PI*.2,PI,8))]},
  {say:'दोनों तरफ़ सीधी रेखाओं से मूँछें बनाओ।',ops:[L(340,330,230,300),L(338,360,225,360),L(342,390,235,420),L(660,330,770,300),L(662,360,775,360),L(658,390,765,420)]}],
  fills:[[500,250,'#ffb74d'],[390,150,'#ffb74d'],[610,150,'#ffb74d'],[440,308,'#37474f'],[560,308,'#37474f'],[500,372,'#f48fb1']]},
 {id:'apple',ic:'🍎',hi:'सेब बनाओ',en:'Apple',steps:[
  {say:'एक बड़ा गोला बनाओ — यह सेब है।',ops:[C(500,370,170)]},
  {say:'ऊपर छोटा आयत — डंडी बनाओ।',ops:[R(500,150,16,60)]},
  {say:'डंडी के पास अंडाकार — पत्ती बनाओ।',ops:[E(575,150,110,48,{rot:-.4})]},
  {say:'सेब पर चमक का छोटा अंडाकार बनाओ।',ops:[E(410,300,50,28,{rot:-.6})]}],
  fills:[[420,430,'#e53935'],[500,150,'#6d4c41'],[580,145,'#43a047'],[410,300,'#ffffff']]},
 {id:'smile',ic:'😊',hi:'स्माइली बनाओ',en:'Smiley',steps:[
  {say:'एक बहुत बड़ा गोला बनाओ।',ops:[C(500,320,200)]},
  {say:'अब दो छोटी आँखें बनाओ।',ops:[C(430,270,25),C(570,270,25)]},
  {say:'दोनों गाल बनाओ।',ops:[C(360,370,30),C(640,370,30)]},
  {say:'टेढ़ी रेखा से बड़ी मुस्कान बनाओ।',ops:[P(arc(500,330,110,80,.25,PI-.25,18),{lw:8})]}],
  fills:[[500,180,'#ffeb3b'],[430,270,'#37474f'],[570,270,'#37474f'],[360,370,'#f48fb1'],[640,370,'#f48fb1']]}
];

/* ---- explanation helpers ---- */
function nameOf(p){const w=p.w,h=p.h;switch(p.t){
 case'ellipse':return Math.abs(w-h)<4?'गोला (Circle)':'अंडाकार (Oval)';
 case'rect':return Math.abs(w-h)<4?'वर्ग (Square)':'आयत (Rectangle)';
 case'rrect':return'गोल कोनों वाला आयत (Rounded rectangle)';case'tri':case'rtri':return'त्रिकोण (Triangle)';case'trap':return'समलंब (Trapezium)';
 case'diamond':return'हीरा (Diamond)';case'star':return'तारा (Star)';case'heart':return'दिल (Heart)';case'line':return'सीधी रेखा (Line)';case'curve':return'टेढ़ी रेखा (Curve)'}return''}
const sizeOf=p=>{const m=p.t=='curve'?300:Math.max(p.w||0,p.h||0);return m>=250?'बड़ा':m<=90?'छोटा':'मध्यम'};
function describe(step){const seen=[],out=[];(step.ops||[]).forEach(p=>{if(p.t=='label')return;const n=nameOf(p);if(!n||seen.includes(n))return;seen.push(n);
  const cnt=step.ops.filter(q=>q.t!='label'&&nameOf(q)==n).length;out.push(cnt>1?cnt+' '+n:'एक '+sizeOf(p)+' '+n)});return out}
const hiName=n=>n.split(' (')[0];

/* ---- TV conversion ---- */
const X=x=>BX+x,Y=y=>BY+y;
function toOps(prims,color,tg,lw){const ops=[];prims.forEach(p=>{
 if(p.t=='label'){ops.push({o:'t',text:p.text,x:X(p.x),y:Y(p.y),size:p.size||42,color:'#37474f',w:240,al:'c',tg:p.tg||undefined});return}
 if(p.t=='curve'){ops.push({o:'p',pts:p.pts.map(q=>[X(q[0]),Y(q[1])]),color,lw:(p.lw||6)+(tg=='cur'?2:0),tg});return}
 const o={o:'s',type:p.t=='trap'||p.t=='rtri'||p.t=='star'||p.t=='heart'||p.t=='diamond'?p.t:p.t,x:X(p.x),y:Y(p.y),w:p.w,h:p.h,color,lw:p.lw||(p.t=='line'?6:6)+(tg=='cur'?2:0),tg,rot:p.rot||0};
 if(p.t=='line'){o.fx=p.fx;o.fy=p.fy}ops.push(o)});return ops}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const send=m=>SB.send(m);
const DS={id:0,cmd:null,wake:null,mode:'watch',lesson:null,i:0,state:'idle'};
function ctl(){return new Promise(r=>{DS.wake=r})}
function fire(c){DS.cmd=c;if(DS.wake){const w=DS.wake;DS.wake=null;w()}}
const alive=my=>{if(DS.id!==my)throw 0};
const title=(l,i,n)=>[{o:'t',text:l.ic+' '+l.hi,x:670-130+130,y:70,size:62,color:'#37474f',style:'royal',w:1200,al:'c',tg:'ttl'},{o:'t',text:'',x:670,y:860,size:44,color:'#1565c0',w:1250,al:'c',tg:'cap'}];
const capText=(l,i)=>'स्टेप '+(i+1)+'/'+l.steps.length+': '+(l.steps[i].cap||describe(l.steps[i]).join(' + '));

async function say(t){try{if(SB.say)await SB.say(t)}catch(e){}}
function fullDraw(l,upto){ // upto: steps < upto normal, step upto highlighted
 const ops=title(l,upto,l.steps.length);
 for(let k=0;k<upto;k++)ops.push(...toOps(l.steps[k].ops,OUT,'o'+k));
 return ops}
function setCap(txt){send({t:'tdraw',nh:true,ops:[{o:'set',tg:'cap',patch:{text:txt}}]})}
async function runLesson(l,mode){
 SB.school&&SB.school.stop&&SB.school.stop();
 const my=++DS.id;DS.lesson=l;DS.mode=mode;DS.state='run';DS.i=0;ui();SB.closeSheet&&SB.closeSheet();
 const who=SB.school&&SB.school.prof?SB.school.prof():{name:'बेटा'};
 try{
  send({t:'tdraw',nh:true,page:true,bg:'white',ops:title(l,0,l.steps.length)});
  if(mode=='mix'||mode=='together'){try{window.setTool&&window.setTool('pen')}catch(e){}}
  await say(who.name+', आज हम '+l.hi+' सीखेंगे! '+(mode=='together'?'मैं बनाता हूँ, फिर तुम भी अपने फ़ोन पर बनाओ।':'ध्यान से देखो।'));alive(my);
  let i=0,redraw=false;
  while(i<l.steps.length){
   alive(my);DS.i=i;ui();const st=l.steps[i];
   if(redraw){send({t:'tdraw',nh:true,clear:true,bg:'white',ops:[...fullDraw(l,i)]});redraw=false}
   else if(i>0)send({t:'tdraw',nh:true,ops:[{o:'set',tg:'cur',patch:{color:OUT,lw:6}}]});
   send({t:'tdraw',nh:true,ops:[...toOps(st.ops,HI,'cur')]});
   setCap(capText(l,i));
   const dsc=st.noAuto?[]:describe(st);
   await say(st.say+(dsc.length?' यह '+dsc.join(' और ')+' है।':''));alive(my);
   DS.cmd=null;
   if(mode=='together'){ // bachcha bhi banaye
    await say('अब तुम भी बनाओ, फिर आगे का बटन दबाओ।');alive(my);
    while(!DS.cmd){await ctl();alive(my)}
   }else{await Promise.race([sleep(1400),ctl()]);alive(my)}
   const c=DS.cmd;DS.cmd=null;
   if(c=='prev'){i=Math.max(0,i-1);redraw=true;continue}
   if(c=='again'){redraw=true;continue}
   if(c=='stop')throw 0;
   i++}
  // sab outline poore — ab rang
  send({t:'tdraw',nh:true,ops:[{o:'set',tg:'cur',patch:{color:OUT,lw:6}}]});setCap('🎨 अब जादुई रंग भरने का समय!');
  DS.i=l.steps.length;DS.state='color';ui();
  if(mode=='together'){try{window.setTool&&window.setTool('fill')}catch(e){}
   await say('अब तुम रंग भरो! नीचे 🪣 रंग भरो चुनो, रंग चुनो और किसी आकार के अंदर टैप करो। मैं भी जादू दिखाऊँ तो आगे दबाओ।');alive(my);DS.cmd=null;while(!DS.cmd){await ctl();alive(my)}if(DS.cmd=='stop')throw 0;DS.cmd=null}
  await say('देखो जादू!');alive(my);
  for(const f of l.fills){alive(my);send({t:'tfill',x:X(f[0]),y:Y(f[1]),c:f[2]});await sleep(650)}
  setCap('🌟 वाह! '+l.hi.replace(' बनाओ','')+' तैयार!');send({t:'tfx',k:'confetti'});
  if(SB.school&&SB.school.award)SB.school.award(2);
  await say('शाबाश '+who.name+'! तुमने बहुत सुंदर चित्र बनाया! दो सितारे तुम्हारे।');alive(my);
 }catch(e){if(e!==0)console.error(e)}
 if(DS.id===my){DS.state='idle';ui()}}
function stopDraw(){DS.id++;DS.state='idle';DS.lesson=null;fire('stop');ui();try{SB.school&&SB.school.stop&&SB.school.stop()}catch(e){}}

/* ---- phone UI ---- */
let selMode='watch';
function ui(){const b=$('dBar');if(!b)return;const on=DS.state!='idle';b.style.display=on?'flex':'none';
 if(on){$('dTxt').textContent=DS.lesson?DS.lesson.ic+' '+DS.lesson.hi+(DS.state=='color'?' · 🎨 रंग':' · '+(DS.i+1)+'/'+DS.lesson.steps.length):'';
  $('dNx').textContent=DS.state=='color'?'🪄 जादू':'▶ अगला'}}
function build(){
 const pn=SB.addPanel('draw','🎨 चित्रकला','');
 pn.innerHTML='<div style="font-size:14px;margin-bottom:6px">🐻 गुरुजी स्टेप-बाय-स्टेप चित्र बनाना सिखाते हैं — आकार, नाम और साइज़ बताकर, फिर <b>🪣 जादुई रंग</b> से एक टैप में रंग भरते हैं।</div>'+
 '<div class="row" id="dMode"><button data-m="watch" class="on">👀 पहले देखो</button><button data-m="together">✍️ साथ-साथ बनाओ</button></div>'+
 '<div id="dGrid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0"></div>'+
 '<div class="row"><button id="dFill" class="on">🪣 जादुई रंग भरो (खुद)</button><button id="dPaper">🧻 खाली कागज़</button></div>'+
 '<div style="font-size:12px;color:var(--mu);margin-top:6px">टिप: रंग भरने से पहले आकार पूरी तरह बंद होना चाहिए। गलती हो तो ↩️ पीछे दबाएँ। साथ-साथ मोड में ✨ स्मार्ट से आपकी टेढ़ी लाइनें सीधे आकार बन जाती हैं।</div>'+
 '<style>#dGrid button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;font-size:13px}#dGrid i{font-style:normal;font-size:30px}#dBar{position:fixed;left:8px;right:8px;bottom:152px;z-index:60;display:none;align-items:center;gap:6px;background:#1b2a41ee;border:1px solid #ffffff30;border-radius:16px;padding:6px 8px;color:#fff;font-size:14px}#dBar button{border:0;border-radius:12px;padding:9px 10px;background:#37474f;color:#fff;font-size:15px}#dBar #dNx{background:#7c4dff;font-weight:700}@media(orientation:landscape){#dBar{left:auto;right:8px;bottom:10px;max-width:60vw}}#dTxt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}</style>';
 const g=pn.querySelector('#dGrid');LESSONS.forEach(l=>{const b=document.createElement('button');b.innerHTML='<i>'+l.ic+'</i>'+esc(l.hi.replace(' बनाओ',''));b.onclick=()=>runLesson(l,selMode);g.appendChild(b)});
 pn.querySelectorAll('#dMode button').forEach(b=>b.onclick=()=>{selMode=b.dataset.m;pn.querySelectorAll('#dMode button').forEach(x=>x.classList.toggle('on',x===b))});
 pn.querySelector('#dFill').onclick=()=>{try{setTool('fill')}catch(e){}SB.closeSheet()};
 pn.querySelector('#dPaper').onclick=()=>{SB.send({t:'newpage'});SB.send({t:'bg',v:'white'});SB.closeSheet()};
 const bar=document.createElement('div');bar.id='dBar';bar.innerHTML='<span id="dTxt"></span><button id="dPv" title="पीछे">◀</button><button id="dAg" title="फिर से">🔁</button><button id="dNx">▶ अगला</button><button id="dSt" title="बंद">⏹</button>';document.body.appendChild(bar);
 $('dPv').onclick=()=>fire('prev');$('dAg').onclick=()=>fire('again');$('dNx').onclick=()=>fire('next');$('dSt').onclick=stopDraw;
 // school panel me shortcut
 const sp=document.getElementById('pn-school');if(sp&&!$('sDrawBtn')){sp.insertAdjacentHTML('afterbegin','<div class="row" style="margin-bottom:8px"><button id="sDrawBtn" class="on" style="width:100%">🎨 चित्रकला कक्षा (स्टेप-बाय-स्टेप + जादुई रंग)</button></div>');$('sDrawBtn').onclick=()=>SB.openPanel('draw')}}
const pb=SB.onBar;SB.onBar=function(){const r=pb&&pb.apply(this,arguments);if(!$('pn-draw'))build();return r};
SB.draw={lessons:LESSONS,run:runLesson,stop:stopDraw,state:DS};
})();
