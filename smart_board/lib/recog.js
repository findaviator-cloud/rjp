/* recog.js — offline, instant stroke recognizer ($P point-cloud matcher on font-skeleton templates)
   Pure JS, no dependencies. Works in browser (window.SBRecog) and Node (module.exports). */
(function(root){
let N=32;
const rad=d=>d*Math.PI/180;
function norm(P){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;P.forEach(p=>{if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]});
 const s=Math.max(x1-x0,y1-y0)||1,cx=(x0+x1)/2,cy=(y0+y1)/2;return P.map(p=>[(p[0]-cx)/s*1000,(p[1]-cy)/s*1000])}
function rot(P,a){const c=Math.cos(a),s=Math.sin(a);return P.map(p=>[p[0]*c-p[1]*s,p[0]*s+p[1]*c])}
function shear(P,k){return P.map(p=>[p[0]+k*p[1],p[1]])}
/* strokes: array of arrays of [x,y] -> N-point cloud (length-proportional) */
function cloudFrom(strokes){
 const segs=strokes.map(s=>{let L=0;for(let i=1;i<s.length;i++)L+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);return{s,L}}).filter(o=>o.s.length);
 if(!segs.length)return null;let tot=segs.reduce((a,o)=>a+o.L,0);
 if(tot<1e-6){return norm(segs.map(o=>o.s[0]).concat(Array(N).fill(segs[0].s[0])).slice(0,N))}
 let alloc=segs.map(o=>Math.max(1,Math.round(N*o.L/tot)));
 let sum=alloc.reduce((a,b)=>a+b,0);
 while(sum>N){let k=alloc.indexOf(Math.max(...alloc));if(alloc[k]<=1)break;alloc[k]--;sum--}
 while(sum<N){let best=0,bv=-1;segs.forEach((o,i)=>{const v=o.L/alloc[i];if(v>bv){bv=v;best=i}});alloc[best]++;sum++}
 const out=[];
 segs.forEach((o,si)=>{const n=alloc[si],s=o.s;
  if(n==1||o.L<1e-6){out.push(s[Math.floor(s.length/2)]);return}
  // cumulative
  const cum=[0];for(let i=1;i<s.length;i++)cum.push(cum[i-1]+Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]));
  let j=1;for(let k=0;k<n;k++){const t=o.L*k/(n-1);while(j<s.length-1&&cum[j]<t)j++;
   const a=s[j-1],b=s[j],d=cum[j]-cum[j-1]||1,u=Math.min(1,Math.max(0,(t-cum[j-1])/d));out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}});
 return norm(out)}
const GR=6;
function desc(C){const d=new Float32Array(GR*GR);C.forEach(p=>{const x=Math.min(GR-1,Math.max(0,Math.floor((p[0]+500)/1000*GR))),y=Math.min(GR-1,Math.max(0,Math.floor((p[1]+500)/1000*GR)));d[y*GR+x]+=1});
 // light blur so neighbouring cells are tolerant
 const o=new Float32Array(GR*GR);for(let y=0;y<GR;y++)for(let x=0;x<GR;x++){const v=d[y*GR+x];if(!v)continue;o[y*GR+x]+=v;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<GR&&Y<GR)o[Y*GR+X]+=v*.35}}return o}
function cloudDist(a,b,start){const n=a.length,m=new Uint8Array(n);let sum=0,i=start;
 do{let mn=1e18,idx=-1;const ax=a[i][0],ay=a[i][1];
  for(let j=0;j<n;j++){if(m[j])continue;const dx=ax-b[j][0],dy=ay-b[j][1],d=dx*dx+dy*dy;if(d<mn){mn=d;idx=j}}
  m[idx]=1;const w=1-((i-start+n)%n)/n;sum+=w*Math.sqrt(mn);i=(i+1)%n}while(i!=start);
 return sum}
function greedy(a,b,step){let mn=1e18;for(let i=0;i<a.length;i+=step){mn=Math.min(mn,cloudDist(a,b,i),cloudDist(b,a,i))}return mn}
/* ---- template store ---- */
const SETS={};
function load(glyphs,opts){opts=opts||{};const rots=opts.rots||[-9,0,9],shears=opts.shears||[0];
 for(const set in glyphs){const arr=[];
  glyphs[set].forEach(([ch,flat])=>{const P=[];for(let i=0;i<flat.length;i+=2)P.push([flat[i],flat[i+1]]);
   rots.forEach(r=>shears.forEach(k=>{let Q=P;if(r)Q=rot(Q,rad(r));if(k)Q=shear(Q,k);{const c=norm(Q);arr.push({ch,c,d:desc(c)})}}))});
  SETS[set]=arr}}
/* returns {ch,d1,d2,alts:[ch..]} */
function classify(strokes,set,opts){
 const T=SETS[set];if(!T)return null;const C=cloudFrom(strokes);if(!C)return null;
 // pass 0: cheap grid-descriptor prefilter
 const dc=desc(C),M=Math.min(T.length,opts&&opts.cand||160);
 const pre=T.map((t,i)=>{let s=0;for(let k=0;k<dc.length;k++)s+=Math.abs(dc[k]-t.d[k]);return{i,d:s}});
 pre.sort((a,b)=>a.d-b.d);
 // pass 1: single start on candidates
 const sc=pre.slice(0,M).map(o=>({i:o.i,d:Math.min(cloudDist(C,T[o.i].c,0),cloudDist(T[o.i].c,C,0))}));
 sc.sort((a,b)=>a.d-b.d);
 // pass 2: refine top K with multi-start
 const K=Math.min(opts&&opts.k||14,sc.length),step=Math.max(4,Math.round(Math.sqrt(C.length))),ref=[];
 for(let k=0;k<K;k++){const t=T[sc[k].i];ref.push({ch:t.ch,d:greedy(C,t.c,step)})}
 ref.sort((a,b)=>a.d-b.d);
 const best={};ref.forEach(r=>{if(!(r.ch in best)||r.d<best[r.ch])best[r.ch]=r.d});
 const bias=opts&&opts.bias;
 const list=Object.keys(best).map(ch=>({ch,d:best[ch]*(bias?bias(ch):1)})).sort((a,b)=>a.d-b.d);
 return{ch:list[0].ch,d1:list[0].d,d2:list[1]?list[1].d:list[0].d*3,alts:list.slice(0,4).map(o=>o.ch),list}}
/* ---- segmentation: strokes -> rows -> chars ---- */
function bbox(s){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;s.forEach(p=>{if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]});return{x0,y0,x1,y1,w:x1-x0,h:y1-y0,cx:(x0+x1)/2,cy:(y0+y1)/2}}
function segment(strokes){
 const items=strokes.map(s=>({s,b:bbox(s)}));if(!items.length)return[];
 const hs=items.map(o=>o.b.h).sort((a,b)=>a-b),medH=Math.max(hs[Math.floor(hs.length*.75)]||1,1);
 // rows: strokes whose vertical ranges overlap (or nearly touch) share a row
 const H0=Math.max(medH,1);
 items.sort((a,b)=>a.b.cy-b.b.cy);let rows=[];
 items.forEach(o=>{let r=null;for(let k=rows.length-1;k>=0&&k>=rows.length-3;k--){const q=rows[k];
   const ov=Math.min(o.b.y1,q.y1)-Math.max(o.b.y0,q.y0);
   if(ov>=-0.12*H0){r=q;break}}
  if(r){r.items.push(o);r.y1=Math.max(r.y1,o.b.y1);r.y0=Math.min(r.y0,o.b.y0);r.h=r.y1-r.y0}
  else rows.push({items:[o],y0:o.b.y0,y1:o.b.y1,h:o.b.h})});
 // flat strokes stacked & x-overlapping (= sign) belong together
 const flat=items.filter(o=>o.b.h<0.25*Math.max(o.b.w,1));
 const pairOf=new Map();flat.forEach(o=>flat.forEach(q=>{if(o!==q){const ox=Math.min(o.b.x1,q.b.x1)-Math.max(o.b.x0,q.b.x0),mw=Math.min(o.b.w,q.b.w),gap=Math.abs(o.b.cy-q.b.cy);
  if(ox>=0.5*mw&&gap<=0.8*Math.max(o.b.w,q.b.w))pairOf.set(o,q)}}));
 const rowOf=o=>rows.find(r=>r.items.includes(o));
 pairOf.forEach((q,o)=>{const A=rowOf(o),B=rowOf(q);if(A&&B&&A!==B){A.items=A.items.concat(B.items);A.y0=Math.min(A.y0,B.y0);A.y1=Math.max(A.y1,B.y1);A.h=A.y1-A.y0;rows.splice(rows.indexOf(B),1)}});
 for(let again=true;again;){again=false;rows.sort((a,b)=>a.y0-b.y0);
  for(let i=0;i<rows.length-1;i++){const A=rows[i],B=rows[i+1];if(Math.min(A.y1,B.y1)-Math.max(A.y0,B.y0)>=-0.12*H0){A.items=A.items.concat(B.items);A.y0=Math.min(A.y0,B.y0);A.y1=Math.max(A.y1,B.y1);A.h=A.y1-A.y0;rows.splice(i+1,1);again=true;break}}}
 rows.sort((a,b)=>a.y0-b.y0);
 const out=[];
 rows.forEach((r,ri)=>{r.items.sort((a,b)=>a.b.x0-b.b.x0);
  const rh=Math.max(r.h,1),tol=0.07*rh,chars=[];
  r.items.forEach(o=>{const c=chars[chars.length-1];if(c&&o.b.x0<=c.x1+tol){c.strokes.push(o.s);c.x1=Math.max(c.x1,o.b.x1);c.y0=Math.min(c.y0,o.b.y0);c.y1=Math.max(c.y1,o.b.y1)}
   else chars.push({strokes:[o.s],x0:o.b.x0,x1:o.b.x1,y0:o.b.y0,y1:o.b.y1})});
  out.push({row:ri,chars,h:rh,y0:r.y0,y1:r.y1})});
 return out}
/* ---- full recognition ---- */
const CONF={en:'I1,O0,S5,B8,Z2,G6',enl:'l1,o0,s5,z2,g9',all:'I1,l1,O0,o0,S5,s5,B8,Z2,z2,G6'};
const CASEP='cC,oO,sS,uU,vV,wW,xX,zZ,kK,pP'.split(',');
const isDev=ch=>/[ऀ-ॿ]/.test(ch),isAlnum=ch=>/^[A-Za-z0-9]$/.test(ch);
/* returns {text,worst,minMargin,single,alts,rows} */
function recognize(strokes,set,opts){
 opts=opts||{};const rows=segment(strokes);if(!rows.length)return null;
 const res=[];let worst=0,minMargin=9;
 rows.forEach((r,ri)=>{const row=[];
  const rowH=Math.max(r.h,opts.refH||0);
  r.chars.forEach((c,ci)=>{
   const w=c.x1-c.x0,h=c.y1-c.y0,mx=Math.max(w,h);
   // dot / comma
   const multi=r.chars.length>1||rows.length>1;
   if((multi&&mx<0.2*rowH)||(!multi&&mx<(opts.dotPx||45))){row.push({c,cl:{ch:'.',d1:0,d2:1e4,alts:['.',',']},ch:(h>1.6*w&&mx>0)?',':'.',dot:true});return}
   const cl=classify(c.strokes,set,opts);if(!cl)return;worst=Math.max(worst,cl.d1);minMargin=Math.min(minMargin,cl.d2/Math.max(cl.d1,1e-6));
   row.push({c,cl,ch:cl.ch,h})});
  // spaces
  const chs=row.filter(o=>!o.dot).map(o=>o.c.y1-o.c.y0).sort((a,b)=>a-b),mh=chs[Math.floor(chs.length/2)]||1;
  row.forEach((o,k)=>{o.sp=k>0&&(o.c.x0-row[k-1].c.x1)>0.6*mh&&!o.dot});
  // upper/lower case by relative height ("all" mode)
  if(set=='all'&&row.length>=2){const L=row.filter(o=>!o.dot&&/^[A-Za-z]$/.test(o.ch));
   if(L.length){const refH=Math.max(...L.map(o=>o.h||0),1),small=L.filter(o=>o.h<0.7*refH).length;
    L.forEach(o=>{const up=o.ch.toUpperCase(),lo=o.ch.toLowerCase();
     if(!small)o.ch=up;                       // sab barabar ऊँचाई => CAPITAL
     else if(o.h<0.78*refH)o.ch=lo;           // chhota => small
     else if(!'bdfhklt'.includes(lo))o.ch=up})}}
  // context correction (digits vs letters)
  if(row.length>=2&&CONF[set]){const pairs=CONF[set].split(',').map(p=>[p[0],p[1]]);const isD=ch=>/[0-9]/.test(ch);
   const amb=new Set();pairs.forEach(p=>{amb.add(p[0]);amb.add(p[1])});
   const firm=row.filter(o=>isAlnum(o.ch)&&!amb.has(o.ch));const nd=firm.filter(o=>isD(o.ch)).length,nl=firm.length-nd;
   if(firm.length&&(nd==0||nl==0)){const wantDigit=nd>0;
    row.forEach(o=>{pairs.forEach(([l,d])=>{if(wantDigit&&o.ch==l)o.ch=d;else if(!wantDigit&&o.ch==d)o.ch=l})})}}
  if(set=='all')row.forEach((o,k)=>{if((o.ch=='x'||o.ch=='X')&&k>0&&k<row.length-1&&/[0-9]/.test(row[k-1].ch)&&/[0-9]/.test(row[k+1].ch))o.ch='×';else if((o.ch=='t'||o.ch=='T')&&k>0&&k<row.length-1&&/[0-9]/.test(row[k-1].ch)&&/[0-9]/.test(row[k+1].ch))o.ch='+'});
  res.push(row)});
 const text=res.map(row=>row.map((o,k)=>(o.sp?' ':'')+o.ch).join('')).join('\n');
 const single=res.length==1&&res[0].length==1;
 return{text,worst,minMargin,single,alts:single?res[0][0].cl.alts:null,rows:res}}
function fixMath(t){return t.replace(/([0-9=+×])[Ss](?![A-Za-z])/g,'$15').replace(/([0-9])\s?[xX]\s?(?=[0-9])/g,'$1×').replace(/([0-9])\s?[tT]\s?(?=[0-9])/g,'$1+')}
function ctxFix(prefix,ch,set){const P=CONF[set];if(!P||!prefix)return ch;const pairs=P.split(',').map(p=>[p[0],p[1]]),amb=new Set();pairs.forEach(p=>{amb.add(p[0]);amb.add(p[1])});
 const firm=[...prefix.replace(/\s/g,'')].filter(c=>/^[A-Za-z0-9]$/.test(c)&&!amb.has(c)),nd=firm.filter(c=>/[0-9]/.test(c)).length,nl=firm.length-nd;if(!firm.length||(nd&&nl))return ch;
 for(const[l,d]of pairs){if(nl&&ch==d)return l;if(nd&&ch==l)return d}return ch}
const api={fixMath,ctxFix,setN:n=>{N=n},cloudFrom,classify,segment,recognize,load,SETS,norm,rot,shear,N};
if(typeof module!='undefined'&&module.exports)module.exports=api;else root.SBRecog=api;
})(typeof window!='undefined'?window:globalThis);
