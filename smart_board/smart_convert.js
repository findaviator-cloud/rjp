/* smart_convert.js — Smart add-on (OFFLINE)
   1) Handwriting -> typed text  (Tesseract.js offline, Hindi + English; Google online optional)
   2) Shape snap: haath se bana circle/rect/triangle/line... apne aap saaf shape ban jaata hai
   3) Fancy Hindi text styles (Temple, Royal, Neon, Rainbow, Saffron, Tiranga, Fire, Ice, Emerald, Chrome, Chalk)
   smart_board.html me </body> se pehle already jud chuka hai. */
(function(){
const SB=window.SB;if(!SB)return;
const W=SB.W,H=SB.H;
const BASE=location.origin+location.pathname.replace(/[^/]*$/,'');
const GAPI='https://inputtools.google.com/request?app=demopage&itc=';

/* ================= STYLES ================= */
const STYLES={
 temple:{n:'🛕 Temple',f:'Yatra One',w:400,g:['#fff3b0','#ffb300','#e65100','#8d1c00'],o:'#4a0e00',sh:'#ff9800',ow:.09,orn:1},
 royal:{n:'👑 Royal',f:'Rozha One',w:400,g:['#fff9c4','#ffd54f','#7b1fa2'],o:'#1a0033',sh:'#ce93d8',ow:.08},
 neon:{n:'💡 Neon',f:'Noto Sans Devanagari',w:800,g:['#b2ff59','#00e5ff','#2979ff'],o:'#001b3a',sh:'#00e5ff',ow:.07},
 rainbow:{n:'🌈 Rainbow',f:'Noto Sans Devanagari',w:800,g:['#ff1744','#ff9100','#ffea00','#00e676','#2979ff','#d500f9'],o:'#222',sh:'#000',ow:.07},
 saffron:{n:'🧡 Kesariya',f:'Amita',w:700,g:['#ffe0b2','#ff9933','#e65100'],o:'#5d2400',sh:'#ff9933',ow:.08},
 tiranga:{n:'🇮🇳 Tiranga',f:'Noto Sans Devanagari',w:800,g:['#ff9933','#ff9933','#ffffff','#ffffff','#138808','#138808'],o:'#0b1a4a',sh:'#1a237e',ow:.08},
 fire:{n:'🔥 Agni',f:'Rozha One',w:400,g:['#fff59d','#ffca28','#ff6d00','#d50000','#4a0000'],o:'#2b0000',sh:'#ff3d00',ow:.07},
 ice:{n:'❄️ Barf',f:'Noto Sans Devanagari',w:800,g:['#ffffff','#b3e5fc','#4fc3f7','#0277bd'],o:'#01263f',sh:'#80d8ff',ow:.07},
 emerald:{n:'💚 Panna',f:'Rozha One',w:400,g:['#e8f5e9','#69f0ae','#00897b','#004d40'],o:'#00251a',sh:'#1de9b6',ow:.08},
 chrome:{n:'🪙 Chrome',f:'Noto Sans Devanagari',w:800,g:['#ffffff','#9e9e9e','#eeeeee','#616161','#cfd8dc'],o:'#101820',sh:'#90a4ae',ow:.07},
 chalk:{n:'🖍 Chalk',f:'Kalam',w:700,g:['#ffffff','#f5f5f5'],o:'#00000000',sh:'#ffffff',ow:0,flat:1}
};
SB.styles=STYLES;
SB.fontOf=i=>{const s=STYLES[i.style]||STYLES.temple;return s.w+' '+i.size+'px "'+s.f+'","Noto Sans Devanagari","Mukta",sans-serif'};
SB.drawFancy=function(ctx,i,bg,m){
 const s=STYLES[i.style]||STYLES.temple,sz=i.size,lines=m.lines,lh=m.lh;
 ctx.font=SB.fontOf(i);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 lines.forEach((ln,n)=>{
  const y=(n-(lines.length-1)/2)*lh;
  const gr=ctx.createLinearGradient(0,y-sz/2,0,y+sz/2);s.g.forEach((c,k)=>gr.addColorStop(k/(s.g.length-1),c));
  if(!s.flat){ctx.save();ctx.shadowColor=s.sh;ctx.shadowBlur=sz*.25;ctx.lineWidth=sz*s.ow*1.1;ctx.strokeStyle=s.o;ctx.strokeText(ln,0,y);ctx.restore()}
  ctx.fillStyle=gr;ctx.fillText(ln,0,y);
  if(!s.flat){ctx.lineWidth=sz*.015;ctx.strokeStyle='#ffffffaa';ctx.strokeText(ln,0,y-sz*.02)}
  if(s.orn&&n==0){ // mandir-shikhar
   const w=ctx.measureText(ln).width/2+sz*.15,yy=y-sz*.62;
   ctx.fillStyle='#ffb300';ctx.strokeStyle=s.o;ctx.lineWidth=sz*.02;
   ctx.beginPath();ctx.moveTo(-w*.5,yy+sz*.1);ctx.lineTo(0,yy-sz*.12);ctx.lineTo(w*.5,yy+sz*.1);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.arc(0,yy-sz*.16,sz*.04,0,7);ctx.fill()}})};

/* ================= PER-USER SETTINGS (TV side) ================= */
const cfgOf=u=>u.smart||(u.smart={on:false,snap:false,style:'temple',lang:'en',engine:'off',delay:450});
SB.msg.smart=(c,m,u)=>{const s=cfgOf(u);if('on' in m)s.on=!!m.on;if('snap' in m)s.snap=!!m.snap;
 if(m.style&&(m.style=='plain'||STYLES[m.style]))s.style=m.style;if(m.lang)s.lang=m.lang;if(m.engine)s.engine=m.engine;if(m.delay)s.delay=Math.max(150,Math.min(3000,+m.delay||450));if(s.on)setTimeout(()=>{try{initRecog()}catch(e){}},30);return true};
SB.msg.ss=(c,m,u)=>{clearTimeout(u.rtm);if(u.autoSel&&m.tool!='sel'){u.sel=null;u.autoSel=false;tell(c.peer,{t:'alts',list:[]})}return false};
const tell=(uk,m)=>{if(uk=='local'){SB.phoneMsg(m);return}const c=conns.find(x=>x.peer==uk);if(c)c.send(m)};
SB.phoneMsg=m=>{if(m.t=='rec')SB.toast(m.s,m.ms||2500);else if(m.t=='alts')showAlts(m)};

/* ================= SHAPE RECOGNITION (offline, own algorithm) ================= */
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function resample(P,n){let L=0;for(let i=1;i<P.length;i++)L+=dist(P[i-1],P[i]);if(L<1)return P.slice();const step=L/(n-1);let D=0;const out=[P[0]];let p=P.map(q=>q.slice());
 for(let i=1;i<p.length;i++){const d=dist(p[i-1],p[i]);if(D+d>=step&&d>0){const t=(step-D)/d,q=[p[i-1][0]+t*(p[i][0]-p[i-1][0]),p[i-1][1]+t*(p[i][1]-p[i-1][1])];out.push(q);p.splice(i,0,q);D=0}else D+=d}
 while(out.length<n)out.push(p[p.length-1]);return out}
function dp(pts,eps){if(pts.length<3)return pts;let mx=0,ix=0;const a=pts[0],b=pts[pts.length-1];
 for(let i=1;i<pts.length-1;i++){const d=ptSeg(pts[i],a,b);if(d>mx){mx=d;ix=i}}
 if(mx>eps){const l=dp(pts.slice(0,ix+1),eps),r=dp(pts.slice(ix),eps);return l.slice(0,-1).concat(r)}return[a,b]}
function ptSeg(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy;if(!l2)return dist(p,a);let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l2;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-(a[0]+t*dx),p[1]-(a[1]+t*dy))}
function angAt(a,b,c){const v1=[a[0]-b[0],a[1]-b[1]],v2=[c[0]-b[0],c[1]-b[1]];const d=(v1[0]*v2[0]+v1[1]*v2[1])/(Math.hypot(...v1)*Math.hypot(...v2)||1);return Math.acos(Math.max(-1,Math.min(1,d)))*180/Math.PI}
/* returns shape item (without id) or null. pts in px */
function detectShape(raw,color,lw){
 if(raw.length<8)return null;
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,L=0;raw.forEach((p,i)=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);if(i)L+=dist(raw[i-1],p)});
 const bw=x1-x0,bh=y1-y0,diag=Math.hypot(bw,bh);if(diag<50||L<60)return null;
 const a=raw[0],b=raw[raw.length-1],gap=dist(a,b),cx=(x0+x1)/2,cy=(y0+y1)/2;
 const mk=(type,extra)=>Object.assign({k:'sh',type,x:cx,y:cy,w:Math.max(bw,8),h:Math.max(bh,8),color,lw:Math.max(3,lw),fill:0,rot:0,fx:1,fy:1},extra||{});
 /* ---- line ---- */
 if(gap/L>.88&&diag>90){
  const dx=b[0]-a[0],dy=b[1]-a[1];let ex=b[0],ey=b[1],sx=a[0],sy=a[1];
  if(Math.abs(dy)<Math.abs(dx)*.1){ey=sy=(a[1]+b[1])/2}else if(Math.abs(dx)<Math.abs(dy)*.1){ex=sx=(a[0]+b[0])/2}
  const s=mk('line',{x:(sx+ex)/2,y:(sy+ey)/2,w:Math.abs(ex-sx),h:Math.abs(ey-sy),fx:ex<sx?-1:1,fy:ey<sy?-1:1});return s}
 const closed=gap<L*.22||gap<diag*.18;
 if(!closed)return null;
 /* ---- ellipse test ---- */
 const a2=bw/2,b2=bh/2;if(a2<20||b2<20)return null;
 const rr=raw.map(p=>Math.hypot((p[0]-cx)/a2,(p[1]-cy)/b2)),mean=rr.reduce((s,v)=>s+v,0)/rr.length,sd=Math.sqrt(rr.reduce((s,v)=>s+(v-mean)*(v-mean),0)/rr.length);
 const R=resample(raw,64),eps=diag*.06;let simp=dp(R.concat([R[0]]),eps);
 if(dist(simp[0],simp[simp.length-1])<diag*.12)simp=simp.slice(0,-1);
 let nv=simp.length;
 /* sharp corners only */
 const corners=simp.filter((p,i)=>{const pr=simp[(i+nv-1)%nv],nx=simp[(i+1)%nv];return angAt(pr,p,nx)<155});
 const n=corners.length;
 if(sd<.1&&mean>.8&&mean<1.25&&n>=6){return mk('ellipse')}
 /* ---- polygons ---- */
 const norm=P=>P.map(p=>[(p[0]-cx)/(bw||1),(p[1]-cy)/(bh||1)]);
 if(n==3){return mk('poly',{lp:norm(corners)})}
 if(n==4){
  const near=(p,q)=>Math.abs(p[0]-q[0])<bw*.2&&Math.abs(p[1]-q[1])<bh*.2;
  const mids=[[cx,y0],[x1,cy],[cx,y1],[x0,cy]],cs=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const dm=corners.filter(p=>mids.some(q=>near(p,q))).length,dc=corners.filter(p=>cs.some(q=>near(p,q))).length;
  if(dm>=3&&dc<3)return mk('diamond');
  if(dc>=3)return mk(Math.random()<0?'rect':'rect');
  return mk('poly',{lp:norm(corners)})}
 if(n==5){return mk('pent')}
 if(n==6){return mk('hex')}
 if(n>=8&&n<=12){ // star?
  const rad=corners.map(p=>Math.hypot(p[0]-cx,p[1]-cy)),mx=Math.max(...rad),mn=Math.min(...rad);
  if(mn/mx<.65)return mk('star')}
 if(sd<.16&&n>=5)return mk('ellipse');
 return null}
SB.detectShape=detectShape;

/* ================= HANDWRITING -> TEXT ================= */
/* Order: (1) INSTANT local recogniser (font-skeleton templates, ~5ms) -> (2) Google (only if Auto+online & unsure)
          -> (3) Tesseract offline (slow, last resort) */
let tessP=null;const workers={};
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('script '+src));document.head.appendChild(s)})}
async function getWorker(lang){
 if(!window.Tesseract){if(!tessP)tessP=loadScript(BASE+'lib/tess/tesseract.min.js');await tessP}
 if(!workers[lang]){
  workers[lang]=(async()=>{
   const w=await Tesseract.createWorker(lang=='hi'?'hin':(lang=='all'?'hin+eng':'eng'),1,{workerPath:BASE+'lib/tess/worker.min.js',corePath:BASE+'lib/tess',langPath:BASE+'lib/lang',gzip:true,workerBlobURL:true,logger:()=>{}});
   await w.setParameters({user_defined_dpi:'300',preserve_interword_spaces:'1'});return w})();
  workers[lang].catch(()=>{delete workers[lang]})}
 return workers[lang]}
function renderInk(strokes,bbox){
 const pad=26,bw=bbox.x1-bbox.x0,bh=bbox.y1-bbox.y0,TH=96;
 let sc=Math.max(.12,Math.min(3,TH/Math.max(bh,20)));
 if(bw*sc>2600)sc=2600/bw;
 const c=document.createElement('canvas');c.width=Math.ceil(bw*sc)+pad*2;c.height=Math.ceil(bh*sc)+pad*2;const x=c.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#000';x.lineCap=x.lineJoin='round';x.lineWidth=Math.max(5,Math.min(9,TH/12));
 strokes.forEach(s=>{x.beginPath();s.pts.forEach((p,n)=>{const X=(p[0]*W-bbox.x0)*sc+pad,Y=(p[1]*H-bbox.y0)*sc+pad;n?x.lineTo(X,Y):x.moveTo(X,Y)});if(s.pts.length==1)x.lineTo((s.pts[0][0]*W-bbox.x0)*sc+pad+.1,(s.pts[0][1]*H-bbox.y0)*sc+pad);x.stroke()});
 return c}
const clean=(t,lang)=>{t=(t||'').replace(/[\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim();if(lang!='hi')t=t.replace(/[|]/g,'I');return t};
async function recOffline(strokes,bbox,lang){
 const lg=lang=='hi'?'hi':(lang=='all'?'all':'en'),w=await getWorker(lg),img=renderInk(strokes,bbox);
 const bw=bbox.x1-bbox.x0,bh=bbox.y1-bbox.y0;
 const wl=lg=='en'?'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-=()?!.,:%/':'';
 const tries=(strokes.length<=3&&bw/bh<1.7)?['10','8','7']:['7','6'];
 let best={text:'',conf:0};
 for(const psm of tries){
  await w.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:wl});
  const r=await w.recognize(img),t=clean(r.data.text,lg),cf=r.data.confidence||0;
  if(t&&(cf>best.conf||!best.text))best={text:t,conf:cf};
  if(t&&cf>=70)break}
 return best}
async function recGoogle(strokes,lang){
 const lg=lang=='hi'?'hi':'en';
 const ink=strokes.map(s=>{const d=Math.max(1,(s.t1||0)-(s.t0||0))/s.pts.length;return[s.pts.map(p=>Math.round(p[0]*W)),s.pts.map(p=>Math.round(p[1]*H)),s.pts.map((_,k)=>Math.round((s.t0||0)+k*d))]});
 const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),3500);
 try{const r=await fetch(GAPI+lg+'-t-i0-handwrit',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctl.signal,
  body:JSON.stringify({options:'enable_pre_space',requests:[{writing_guide:{writing_area_width:W,writing_area_height:H},ink,language:lg}]})});
  const j=await r.json();if(j[0]!='SUCCESS')return null;const t=j[1][0][1][0];return t?{text:t,conf:90}:null}
 catch(e){return null}finally{clearTimeout(to)}}

/* ---- instant local recogniser ---- */
function initRecog(){if(initRecog.done)return initRecog.ok;initRecog.done=true;
 if(!window.SBRecog||!window.SB_GLYPHS){initRecog.ok=false;return false}
 const G=SB_GLYPHS,sy=G.sy||[];SBRecog.setN(48);
 SBRecog.load({en:G.up.concat(G.dg),enl:G.lo.concat(G.dg),hi:G.hi,all:G.up.concat(G.lo,G.dg,G.hi,sy)});initRecog.ok=true;return true}
const isDevCh=ch=>/[ऀ-ॿ]/.test(ch),isLatCh=ch=>/[A-Za-z0-9]/.test(ch);
function localRec(group,lang,ctxText){
 if(!initRecog())return null;
 const set=lang=='hi'?'hi':(lang=='enl'?'enl':(lang=='all'?'all':'en'));
 const arr=group.map(g=>g.pts.map(p=>[p[0]*W,p[1]*H]));
 let bias=null;
 if(set=='all'){const last=(ctxText||'').replace(/\s/g,'').slice(-1),cs=last?(isDevCh(last)?'dev':(isLatCh(last)?'lat':'')):'';
  bias=ch=>{const dv=isDevCh(ch);return cs=='dev'?(dv?1:1.12):(cs=='lat'?(dv?1.12:1):(dv?1.06:1))}}
 const r=SBRecog.recognize(arr,set,{cand:set=='all'?240:160,bias});if(!r||!r.text)return null;
 const ok=set=='hi'?(r.single&&r.worst<1350):r.worst<(set=='all'?1300:1250);
 return{text:r.text,alts:r.alts,single:r.single,ok,confident:ok&&r.minMargin>=1.06,conf:ok?90:0,worst:r.worst}}
SB.localRec=localRec;

const pend=[]; // {uk,pg,item}
SB.hooks.strokeEnd=function(uk,L,pg){
 const u=SB.users()[uk],s=cfgOf(u);
 if(s.snap&&L.pts.length>8){
  const sh=detectShape(L.pts.map(p=>[p[0]*W,p[1]*H]),L.color,L.size);
  if(sh){sh.id=SB.nid();const k=pg.items.indexOf(L);if(k>=0){pg.items[k]=sh}u.selShape=sh.id;tell(uk,{t:'rec',s:'🔷 आकार बन गया',ms:1200});return}}
 if(s.on){pend.push({uk,pg,item:L});clearTimeout(u.rtm);u.rtm=setTimeout(()=>runRec(uk),s.delay||450)}};

async function runRec(uk){
 const u=SB.users()[uk];if(!u)return;
 const mine=pend.filter(p=>p.uk==uk);if(!mine.length)return;
 for(let i=pend.length-1;i>=0;i--)if(pend[i].uk==uk)pend.splice(i,1);
 const pg=mine[0].pg,group=mine.map(p=>p.item).filter(it=>pg.items.includes(it));if(!group.length)return;
 const s=cfgOf(u);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 group.forEach(g=>g.pts.forEach(p=>{x0=Math.min(x0,p[0]*W);x1=Math.max(x1,p[0]*W);y0=Math.min(y0,p[1]*H);y1=Math.max(y1,p[1]*H)}));
 const bbox={x0,y0,x1,y1},bh=Math.max(1,y1-y0),bw=Math.max(1,x1-x0);
 let res=null,src='local',alts=null;
 const online=navigator.onLine&&s.engine=='auto';
 try{
  const ctxText=(u.lastConv&&Date.now()-u.lastConv.t<9000)?u.lastConv.item.text:'';
  const lr=localRec(group,s.lang,ctxText);
  if(lr&&lr.ok&&(lr.confident||!online)){res=lr;alts=lr.single?lr.alts:null}
  if(!res&&online){tell(uk,{t:'rec',s:'⏳ …',ms:1200});const g=await recGoogle(group,s.lang);if(g){res=g;src='online'}}
  if(!res&&lr&&lr.ok){res=lr;alts=lr.single?lr.alts:null}
  if(!res){tell(uk,{t:'rec',s:'⏳ गहरी जाँच (offline)…',ms:5000});res=await recOffline(group,bbox,s.lang);src='tesseract';if(res&&res.conf<25)res=null}
 }catch(e){console.warn('recognition failed',e);tell(uk,{t:'rec',s:'⚠️ पहचान इंजन नहीं चला (node server.js से खोलें)',ms:4000});return}
 if(!res||!res.text){tell(uk,{t:'rec',s:'🤔 पहचान नहीं हुई — साफ़ और बड़ा लिखें',ms:2200});return}
 const alive=group.filter(it=>pg.items.includes(it));if(!alive.length)return;
 let text=res.text;const lines=text.split('\n').length;
 const isAll=s.lang=='all';
 const hasPrev=()=>{const pv=u.lastConv;return pv&&pv.pg===pg&&pg.items.includes(pv.item)&&Date.now()-pv.t<9000};
 if(isAll&&alts&&text.length==1&&/^[a-z]$/.test(text)&&!hasPrev()){const U=text.toUpperCase();if(alts.includes(U)){text=U;alts=[U].concat(alts.filter(x=>x!=U))}}
 const col=group[0].color||'#000000',st=s.style,fancy=st&&st!='plain'&&STYLES[st];
 const fct=s.lang=='en'?.72:(s.lang=='enl'?.85:(s.lang=='all'?.8:.9));
 let sz=Math.max(24,Math.min(500,bh/lines/fct));
 if(fancy)sz=Math.max(70,sz);
 const it={k:'t',text,x:(x0+x1)/2,y:(y0+y1)/2,size:sz,rot:0,color:col,ink:{x0,y0,x1,y1,h:bh}};
 if(fancy){it.fancy=true;it.style=st}
 /* akshar-par-akshar likhne par pichhle converted text se jod do (shabd banta hai) */
 let prev=u.lastConv,remove=alive.slice(),prefix='';
 if(prev&&prev.pg===pg&&pg.items.includes(prev.item)&&Date.now()-prev.t<9000&&prev.item.style==it.style&&prev.item.color==it.color&&!/\n/.test(text)&&!/\n/.test(prev.item.text)){
  const pi=prev.item.ink,gap=x0-pi.x1,hh=Math.max(pi.h,bh),vOv=Math.min(y1,pi.y1)-Math.max(y0,pi.y0);
  if(gap>-.35*hh&&gap<2.2*hh&&vOv>-0.2*hh){
   prefix=prev.item.text+(gap>.9*hh?' ':'');
   if(window.SBRecog&&!/\s/.test(text)&&text.length==1){const f=SBRecog.ctxFix(prefix,text,s.lang=='hi'?'hi':(s.lang=='enl'?'enl':(s.lang=='all'?'all':'en')));if(f!=text){alts=alts?[f].concat(alts.filter(x=>x!=f)):alts;text=f}}
   if(isAll&&text.length==1&&/^[A-Za-z]$/.test(text)&&/[A-Za-z]/.test(prefix.slice(-1))){const ref=pi.h,lo=text.toLowerCase(),up=text.toUpperCase();
    const prefLower=/[a-z]/.test(prefix);
    if(bh<0.78*ref)text=lo;else if(!'bdfhklt'.includes(lo)||!prefLower)text=up}
   it.text=prefix+text;it.size=prev.item.size;it.ink={x0:pi.x0,y0:Math.min(pi.y0,y0),x1:Math.max(pi.x1,x1),y1:Math.max(pi.y1,y1),h:Math.max(pi.h,bh)};
   if(isAll&&window.SBRecog)it.text=SBRecog.fixMath(it.text);
   const w=SB.textMetrics(it).w;it.x=pi.x0+w/2;it.y=(it.ink.y0+it.ink.y1)/2;remove.push(prev.item)}}
 SB.replace(pg,remove,[it]);
 u.lastConv={pg,item:it,t:Date.now()};
 if(alts&&alts.length>1){u.sel=it.id;u.autoSel=true;SB.request(false,true);
  tell(uk,{t:'sel',has:true,k:'t',text:it.text,style:it.style});
  tell(uk,{t:'alts',list:alts.slice(0,4),prefix})}
 tell(uk,{t:'rec',s:'✅ '+it.text+(src=='online'?'  (online)':''),ms:1200})}

/* ---- tap-to-correct chips ---- */
function showAlts(m){
 let el=document.getElementById('altStrip');
 if(!el){el=document.createElement('div');el.id='altStrip';document.body.appendChild(el)}
 clearTimeout(showAlts.t);
 if(!m.list||m.list.length<2){el.style.display='none';return}
 el.innerHTML='<span>ये भी हो सकता है:</span>';
 m.list.forEach((ch,i)=>{const b=document.createElement('button');b.textContent=ch;if(i==0)b.className='cur';b.onclick=()=>{SB.send({t:'upd',patch:{text:(m.prefix||'')+ch}});el.style.display='none'};el.appendChild(b)});
 el.style.display='flex';showAlts.t=setTimeout(()=>{el.style.display='none'},9000)}

/* ================= UI ================= */
SB.onBar=function(){
 const $=id=>document.getElementById(id);
 const opts=Object.keys(STYLES).map(k=>`<option value="${k}">${STYLES[k].n}</option>`).join('');
 SB.addPanel('smart','✨ स्मार्ट',`
  <button id="bSm" class="w100" style="min-height:52px;font-size:17px">✨ Smart: OFF — हाथ की लिखावट → टाइप्ड टेक्स्ट</button>
  <label class="fld"><span class="lbl">क्या लिखेंगे</span><select id="smL"><option value="all">🌐 सब कुछ — हिंदी + English + 0-9 + गणित (+ − × ÷ = √ π)</option><option value="en">A-Z / 0-9 (capital)</option><option value="enl">a-z / 0-9 (small)</option><option value="hi">हिंदी अक्षर — स्वर, व्यंजन, अंक (अ आ क ख ग…)</option></select></label>
  <label class="fld"><span class="lbl">टेक्स्ट का स्टाइल</span><select id="smS"><option value="plain">Plain (सादा)</option>${opts}</select></label>
  <label class="fld"><span class="lbl">कितनी देर में बदले</span><select id="smD"><option value="300">⚡ तुरंत (0.3 सेकंड)</option><option value="450" selected>सामान्य (0.45 सेकंड)</option><option value="900">धीरे (0.9 सेकंड)</option></select></label>
  <label class="fld"><span class="lbl">पहचान का तरीका</span><select id="smE"><option value="off">Offline (बिना इंटरनेट)</option><option value="auto">Auto (इंटरनेट हो तो Google से जाँच)</option></select></label>
  <button id="bSn" class="w100" style="min-height:48px">🔷 Shape snap: OFF — हाथ से बनी आकृति → सीधा आकार</button>
  <label class="fld"><span class="lbl">कीबोर्ड / आवाज़ से लिखे टेक्स्ट का स्टाइल</span><select id="tyS"><option value="auto">✨ Smart वाला ही (अपने आप)</option><option value="plain">Plain (सादा)</option>${opts}</select></label>
  <div class="hint w100">💡 "सब कुछ" मोड में हिंदी, English (A-Z, a-z), अंक और गणित के चिह्न (+ − × ÷ = √ π ( ) % …) सब पहचाने जाते हैं। 2x3 जैसे में बीच का x अपने आप × बनता है। अक्षर एक-एक करके या पूरा शब्द लिखें; रुकते ही टाइप हो जाता है और अक्षर आपस में जुड़ते जाते हैं। गलत अक्षर बना तो नीचे आए विकल्पों में से सही पर टैप करें। बड़ा और साफ़ लिखने पर सबसे सही पहचान होती है।</div>`);
 const smS=$('smS'),smL=$('smL'),smE=$('smE'),smD=$('smD'),bSm=$('bSm'),bSn=$('bSn'),tyS=$('tyS');smS.value='temple';
 let on=false,snap=false;
 const push=()=>SB.send({t:'smart',on,snap,style:smS.value,lang:smL.value,engine:smE.value,delay:+smD.value});
 const chip=()=>{const c=$('smChip');if(c)c.textContent='✨ '+({all:'सब',en:'A-Z',enl:'a-z',hi:'हिंदी'}[smL.value])+(snap?' · 🔷':'')};
 bSm.onclick=()=>{on=!on;bSm.textContent='✨ Smart: '+(on?'ON ✅':'OFF')+' — हाथ की लिखावट → टाइप्ड टेक्स्ट';bSm.classList.toggle('on',on);SB.smartUI(on);chip();push();if(on){SB.closeSheet();SB.toast('✨ लिखिए — रुकते ही टाइप हो जाएगा',2500)}};
 bSn.onclick=()=>{snap=!snap;bSn.textContent='🔷 Shape snap: '+(snap?'ON ✅':'OFF')+' — हाथ से बनी आकृति → सीधा आकार';bSn.classList.toggle('on',snap);chip();push();if(snap){SB.closeSheet();SB.toast('🔷 गोला, डिब्बा, त्रिकोण, लाइन बनाइए — साफ़ आकार बन जाएगा',2800)}};
 smS.onchange=smL.onchange=smE.onchange=smD.onchange=()=>{chip();push()};
 SB.textStyle=()=>{const v=tyS.value;return v=='auto'?(on?smS.value:'plain'):v};
 const ed=$('edS');if(ed)ed.insertAdjacentHTML('beforeend',opts);
 SB.resendSmart=push;setTimeout(push,800);
 setInterval(()=>{if(on||snap)push()},20000)};
})();
