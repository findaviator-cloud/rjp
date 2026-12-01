/* Guruji math engine — fully offline. solve(text,lang) -> lesson | null
   lesson = {kind,title,steps:[{board:[{text,color,size,style,gap}],say}],answer,practice?}  */
(function(root){
'use strict';
const C={t:'#ffd54f',n:'#ffffff',s:'#7be0ff',a:'#7CFC9A',w:'#ff9e9e',h:'#ffb74d'};
/* ---------- rational numbers (BigInt) ---------- */
const big=x=>BigInt(x),babs=a=>a<0n?-a:a;
const gcd=(a,b)=>{a=babs(a);b=babs(b);while(b){[a,b]=[b,a%b]}return a};
function R(n,d=1n){n=big(n);d=big(d);if(d<0n){n=-n;d=-d}const g=gcd(n,d)||1n;return{n:n/g,d:d/g}}
const isR=v=>v&&typeof v.n==='bigint';
const toF=v=>isR(v)?Number(v.n)/Number(v.d):v.f;
function add(a,b){return isR(a)&&isR(b)?R(a.n*b.d+b.n*a.d,a.d*b.d):{f:toF(a)+toF(b)}}
function sub(a,b){return isR(a)&&isR(b)?R(a.n*b.d-b.n*a.d,a.d*b.d):{f:toF(a)-toF(b)}}
function mul(a,b){return isR(a)&&isR(b)?R(a.n*b.n,a.d*b.d):{f:toF(a)*toF(b)}}
function div(a,b){if(toF(b)===0)throw new Error('div0');return isR(a)&&isR(b)?R(a.n*b.d,a.d*b.n):{f:toF(a)/toF(b)}}
function pow(a,b){if(isR(b)&&b.d===1n&&isR(a)){const e=Number(b.n);if(Math.abs(e)<=64){let r=R(1n);const base=e<0?R(a.d,a.n):a;if(e<0&&a.n===0n)throw new Error('div0');for(let i=0;i<Math.abs(e);i++)r=mul(r,base);return r}}
 const f=Math.pow(toF(a),toF(b));if(!isFinite(f))throw new Error('big');return{f}}
function isqrtBig(n){if(n<2n)return n;let x=BigInt(Math.floor(Math.sqrt(Number(n))));while(x*x>n)x--;while((x+1n)*(x+1n)<=n)x++;return x}
function sqrt(a){if(toF(a)<0)throw new Error('neg');if(isR(a)){const sn=isqrtBig(a.n),sd=isqrtBig(a.d);if(sn*sn===a.n&&sd*sd===a.d)return R(sn,sd)}return{f:Math.sqrt(toF(a))}}
const isZero=v=>toF(v)===0,isInt=v=>isR(v)&&v.d===1n;
function fmt(v){
 if(!isR(v)){let f=v.f;if(!isFinite(f))return '?';let s=(+f.toFixed(4)).toString();return (Number.isInteger(f)?'':'≈')+s}
 if(v.d===1n)return v.n.toString();
 let d=v.d;while(d%2n===0n)d/=2n;while(d%5n===0n)d/=5n;
 if(d===1n&&!FRM){const f=Number(v.n)/Number(v.d);return (+f.toFixed(10)).toString()}
 return v.n.toString()+'/'+v.d.toString()}
let FRM=false;
const fmtNeg=v=>{const s=fmt(v);return s[0]==='-'?'('+s+')':s};
/* ---------- tokenizer / parser ---------- */
function tokenize(src){
 const out=[];let i=0;
 while(i<src.length){const ch=src[i];
  if(/\s/.test(ch)){i++;continue}
  if(/[0-9.]/.test(ch)){let j=i;while(j<src.length&&/[0-9.]/.test(src[j]))j++;const t=src.slice(i,j);if((t.match(/\./g)||[]).length>1||t==='.')throw new Error('num');out.push({t:'n',v:t});i=j;continue}
  if(/[a-zA-Z]/.test(ch)){out.push({t:'v',v:ch.toLowerCase()});i++;continue}
  if('+-*/^()%!'.includes(ch)){out.push({t:ch});i++;continue}
  if(ch==='√'){out.push({t:'√'});i++;continue}
  throw new Error('ch')}
 return out}
function parseDec(t){const k=t.indexOf('.');if(k<0)return R(BigInt(t));const f=t.slice(k+1);return R(BigInt(t.slice(0,k)||'0')*10n**BigInt(f.length)+BigInt(f||'0'),10n**BigInt(f.length))}
function parse(src){
 const T=tokenize(src);let p=0;const peek=()=>T[p]&&T[p].t,eat=t=>{if(peek()===t){p++;return true}return false};
 function expr(){let l=term();while(peek()==='+'||peek()==='-'){const op=T[p++].t;const r=term();l={t:'bin',op,l,r}}return l}
 function startsAtom(){const k=peek();return k==='n'||k==='v'||k==='('||k==='√'}
 function term(){let l=unary();for(;;){const k=peek();
   if(k==='*'||k==='/'){p++;const r=unary();l={t:'bin',op:k,l,r}}
   else if(startsAtom()){const r=unary();l={t:'bin',op:'*',l,r,imp:true}}   // implicit: 2x, 3(…), (a)(b)
   else break}return l}
 function unary(){if(peek()==='-'){p++;return{t:'neg',x:unary()}}if(peek()==='+'){p++;return unary()}return power()}
 function power(){let b=post();if(peek()==='^'){p++;const e=unary();return{t:'bin',op:'^',l:b,r:e}}return b}
 function post(){let a=atom();while(peek()==='%'){p++;a={t:'bin',op:'/',l:a,r:{t:'num',v:R(100n)},pct:true}}return a}
 function atom(){const k=peek();
  if(k==='n'){const tk=T[p++].v;
   if(FRM&&/^\d+$/.test(tk)&&peek()==='/'&&T[p+1]&&T[p+1].t==='n'&&/^\d+$/.test(T[p+1].v)&&!(T[p+2]&&T[p+2].t==='^')){p++;const d=T[p++].v;if(BigInt(d)!==0n)return{t:'num',v:R(BigInt(tk),BigInt(d)),fr:1};p-=2}
   return{t:'num',v:parseDec(tk)}}
  if(k==='v'){return{t:'var',v:T[p++].v}}
  if(k==='√'){p++;const x=peek()==='('?atom():post();return{t:'sqrt',x}}
  if(k==='('){p++;const e=expr();if(!eat(')'))throw new Error('paren');return{t:'par',x:e}}
  throw new Error('syntax')}
 const e=expr();if(p<T.length)throw new Error('trail');return e}
/* ---------- printing ---------- */
const PREC={'+':1,'-':1,'*':2,'/':2,'^':3};
const SYM={'+':'+','-':'−','*':'×','/':'÷','^':'^'};
function show(n,mark){
 const s=(()=>{switch(n.t){
  case 'num':return fmtNeg(n.v).replace(/^\(-/,'(−').replace(/^-/,'−');
  case 'var':return n.v;
  case 'neg':return '−'+show(n.x,mark);
  case 'sqrt':return '√'+(n.x.t==='num'||n.x.t==='par'?show(n.x,mark):'('+show(n.x,mark)+')');
  case 'par':return '('+show(n.x,mark)+')';
  case 'bin':{if(n.pct)return show(n.l,mark)+'%';
   if(n.imp&&n.r.t!=='num'&&(n.l.t==='num'||n.l.t==='var'))return show(n.l,mark)+show(n.r,mark);
   return show(n.l,mark)+' '+SYM[n.op]+' '+show(n.r,mark)}}})();
 return s}
const sayNum=(v,lang)=>{const s=fmt(v).replace(/^-/,lang==='en'?'minus ':'ऋण ');return s.replace('/',lang==='en'?' by ':' बटा ').replace('≈',lang==='en'?'approximately ':'लगभग ')};
const OPW={hi:{'+':'जमा','-':'घटा','*':'गुणा','/':'भाग','^':'घात'},en:{'+':'plus','-':'minus','*':'times','/':'divided by','^':'to the power'}};
/* ---------- evaluation with steps ---------- */
function evalNode(n){switch(n.t){
 case 'num':return n.v;case 'par':return evalNode(n.x);case 'neg':{const v=evalNode(n.x);return isR(v)?R(-v.n,v.d):{f:-v.f}}
 case 'sqrt':return sqrt(evalNode(n.x));
 case 'bin':{const a=evalNode(n.l),b=evalNode(n.r);return n.op==='+'?add(a,b):n.op==='-'?sub(a,b):n.op==='*'?mul(a,b):n.op==='/'?div(a,b):pow(a,b)}
 default:throw new Error('var')}}
const isVal=n=>n.t==='num'||(n.t==='par'&&isVal(n.x));
const valOf=n=>n.t==='num'?n.v:valOf(n.x);
function clone(n){return JSON.parse(JSON.stringify(n,(k,v)=>typeof v==='bigint'?{__b:v.toString()}:v),(k,v)=>v&&v.__b!==undefined?BigInt(v.__b):v)}
function findStep(n,depth,best,path){
 // collect reducible nodes (all children are plain numbers)
 const here=(pr)=>{const c={n,depth,pr,path:path.slice()};if(!best.c||c.depth>best.c.depth||(c.depth===best.c.depth&&c.pr>best.c.pr))best.c=c};
 switch(n.t){
  case 'par':if(isVal(n.x)){here(9)}else findStep(n.x,depth+1,best,path.concat('x'));break;
  case 'neg':if(isVal(n.x))here(4);else findStep(n.x,depth,best,path.concat('x'));break;
  case 'sqrt':if(isVal(n.x))here(4);else findStep(n.x,depth,best,path.concat('x'));break;
  case 'bin':if(isVal(n.l)&&isVal(n.r))here(n.pct?5:PREC[n.op]);else{findStep(n.l,depth,best,path.concat('l'));findStep(n.r,depth,best,path.concat('r'))}break}}
function at(root,path){let n=root;for(const k of path)n=n[k];return n}
function setAt(root,path,v){if(!path.length)return v;let n=root;for(let i=0;i<path.length-1;i++)n=n[path[i]];n[path[path.length-1]]=v;return root}
function lcm(a,b){return a/gcd(a,b)*b}
function arithSteps(ast,lang,src){
 const L=lang==='en'?1:0,T=(h,e)=>L?e:h;
 const steps=[];let cur=clone(ast);let guard=0;
 steps.push({board:[{text:show(cur),color:C.n,size:64}],say:T('यह सवाल है: '+show(cur).replace(/×/g,' गुणा ').replace(/÷/g,' भाग ').replace(/−/g,' घटा ').replace(/\+/g,' जमा '),'The question is: '+show(cur))});
 if(cur.t==='num')return{steps,value:cur.v};
 while(!(cur.t==='num')&&guard++<40){
  const best={c:null};findStep(cur,0,best,[]);if(!best.c)break;
  const node=at(cur,best.c.path);let v,why,say;
  if(node.t==='par'){v=valOf(node.x);why=null}
  else v=evalNode(node);
  if(node.t==='bin'){const a=valOf(node.l),b=valOf(node.r),op=node.op;
   const A=fmt(a),B=fmt(b),V=fmt(v);
   if(node.pct){why=T(`${A}% का मतलब ${A} ÷ 100 = ${V}`,`${A}% means ${A} ÷ 100 = ${V}`);say=why}
   else{why=`${A} ${SYM[op]} ${B} = ${V}`;
    const ow=T({'+':'जोड़ो','-':'घटाओ','*':'गुणा करो','/':'भाग दो','^':'घात निकालो'}[op],{'+':'Add','-':'Subtract','*':'Multiply','/':'Divide','^':'Raise to power'}[op]);
    const fr=(op==='+'||op==='-')&&(a.d!==1n||b.d!==1n)&&isR(a)&&isR(b);
    if(fr){const l=lcm(a.d,b.d);const an=a.n*(l/a.d),bn=b.n*(l/b.d);
     why=T(`हर का LCM = ${l}  →  ${an}/${l} ${SYM[op]} ${bn}/${l} = ${V}`,`LCM of denominators = ${l}  →  ${an}/${l} ${SYM[op]} ${bn}/${l} = ${V}`);
     say=T(`हरों का LCM ${l} लो। ${an} बटा ${l} ${OPW.hi[op]} ${bn} बटा ${l} बराबर ${sayNum(v,'hi')}`,`Take the LCM of denominators, ${l}. ${an} over ${l} ${OPW.en[op]} ${bn} over ${l} equals ${sayNum(v,'en')}`)}
    else say=T(`${sayNum(a,'hi')} ${OPW.hi[op]} ${sayNum(b,'hi')} बराबर ${sayNum(v,'hi')}`,`${sayNum(a,'en')} ${OPW.en[op]} ${sayNum(b,'en')} equals ${sayNum(v,'en')}`);
    const pre={'^':T('पहले घात','First the power'),'*':T('अब गुणा/भाग','Now multiply/divide'),'/':T('अब गुणा/भाग','Now multiply/divide'),'+':T('अब जोड़/घटाव','Now add/subtract'),'-':T('अब जोड़/घटाव','Now add/subtract')}[op];
    say=(best.c.depth>0?T('पहले कोष्ठक का हल: ','Inside brackets first: '):pre+': ')+say;
    void ow}}
  else if(node.t==='sqrt'){const a=valOf(node.x);why=`√${fmt(a)} = ${fmt(v)}`;say=T(`${sayNum(a,'hi')} का वर्गमूल ${sayNum(v,'hi')}`,`Square root of ${sayNum(a,'en')} is ${sayNum(v,'en')}`)}
  else if(node.t==='neg'){why=null;say=null}
  const rep={t:'num',v};setAt(cur,best.c.path,rep);if(!best.c.path.length)cur=rep;
  // remove redundant parens around bare numbers
  const norm=n=>{if(n.t==='par'&&isVal(n.x)&&!(n.x.t==='num'&&isR(n.x.v)&&n.x.v.n<0n&&false))return n.x.t==='num'?n.x:n.x;for(const k of ['l','r','x'])if(n[k]&&typeof n[k]==='object')n[k]=norm(n[k]);return n};
  cur=norm(cur);
  const board=[];if(why&&node.t!=='par'&&node.t!=='neg')board.push({text:why,color:C.s,size:40,gap:6});
  if(cur.t!=='num'||true)board.push({text:'= '+show(cur),color:cur.t==='num'?C.a:C.n,size:60});
  if(node.t==='par'||node.t==='neg')say=null;
  if(say||node.t!=='par'&&node.t!=='neg')steps.push({board,say:say||T('= '+show(cur),'equals '+show(cur))});
  else steps.push({board,say:T('अब यह बना: '+show(cur),'Now we have '+show(cur))})}
 const value=cur.t==='num'?cur.v:evalNode(cur);
 return{steps,value}}
/* ---------- polynomial helpers (deg<=3) for equations ---------- */
function P0(v){return{0:v}}
function padd(a,b,sg=1){const r={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k]||R(0n),y=b[k]||R(0n);r[k]=sg>0?add(x,y):sub(x,y)}return r}
function pmul(a,b){const r={};for(const i in a)for(const j in b){const k=+i+ +j;if(k>3)throw new Error('deg');r[k]=add(r[k]||R(0n),mul(a[i],b[j]))}return r}
function peval(n,vname){switch(n.t){
 case 'num':return P0(n.v);
 case 'var':if(vname&&n.v!==vname)throw new Error('2vars');return{1:R(1n)};
 case 'par':return peval(n.x,vname);
 case 'neg':return padd({},peval(n.x,vname),-1);
 case 'bin':{const a=peval(n.l,vname),b=peval(n.r,vname);
  if(n.op==='+')return padd(a,b);if(n.op==='-')return padd(a,b,-1);if(n.op==='*')return pmul(a,b);
  if(n.op==='/'){if(Object.keys(b).some(k=>k!='0'&&!isZero(b[k]))||!b[0])throw new Error('divvar');const r={};for(const k in a)r[k]=div(a[k],b[0]);return r}
  if(n.op==='^'){const e=peval(n.r,vname);if(!isZero(e[0]||R(0n))&&Object.keys(e).every(k=>k=='0'||isZero(e[k]))){const k=Number(e[0].n);if(e[0].d===1n&&k>=0&&k<=3){let r=P0(R(1n));for(let i=0;i<k;i++)r=pmul(r,a);return r}}throw new Error('pow')}
  break}
 default:throw new Error('poly')}}
const co=(p,k)=>p[k]||R(0n);
function polyStr(p,v,hideZero=true){
 const parts=[];for(const k of [3,2,1,0]){const c=co(p,k);if(isZero(c)&&hideZero)continue;
  const neg=toF(c)<0,a=neg?(isR(c)?R(-c.n,c.d):{f:-c.f}):c;
  let body=k===0?fmt(a):((isR(a)&&a.n===1n&&a.d===1n)?'':fmt(a))+v+(k>1?(k===2?'²':'³'):'');
  if(k>0&&isR(a)&&a.d!==1n)body='('+fmt(a)+')'+v+(k>1?(k===2?'²':'³'):'');
  parts.push({neg,body})}
 if(!parts.length)return '0';
 return parts.map((x,i)=>(i===0?(x.neg?'−':''):(x.neg?' − ':' + '))+x.body).join('')}
function eqSteps(lhsN,rhsN,vname,lang,srcL,srcR){
 const L=lang==='en'?1:0,T=(h,e)=>L?e:h;
 const pl=peval(lhsN,vname),pr=peval(rhsN,vname),v=vname;
 const diff=padd(pl,pr,-1);let deg=0;for(const k of [3,2,1])if(!isZero(co(diff,k))){deg=k;break}
 const steps=[];const orig=srcL+' = '+srcR;
 steps.push({board:[{text:orig,color:C.n,size:64}],say:T('समीकरण है: '+orig,'The equation is: '+orig)});
 const simp=polyStr(pl,v)+' = '+polyStr(pr,v);
 if(simp.replace(/\s/g,'')!==orig.replace(/\s/g,'').replace(/-/g,'−')&&deg<=2&&simp!==orig)steps.push({board:[{text:T('सरल करो:','Simplify:'),color:C.t,size:38,gap:4},{text:simp,color:C.n,size:56}],say:T('पहले दोनों तरफ़ को सरल करते हैं: '+simp,'First simplify both sides: '+simp)});
 if(deg===0){const same=isZero(co(diff,0));
  steps.push({board:[{text:same?T('दोनों तरफ़ बराबर — हर '+v+' सही है','Both sides are equal — every '+v+' works'):T('दोनों तरफ़ बराबर नहीं हो सकते — कोई हल नहीं','Sides can never be equal — no solution'),color:C.a,size:50}],say:same?T('दोनों तरफ़ बराबर हैं, इसलिए हर संख्या हल है','Both sides are equal, so every number is a solution'):T('दोनों तरफ़ कभी बराबर नहीं होंगे, इसलिए कोई हल नहीं','The sides can never be equal, so there is no solution')});
  return{steps,answer:null,roots:[]}}
 if(deg===1){
  const a1=co(pl,1),b1=co(pl,0),a2=co(pr,1),b2=co(pr,0);let A=a1,B=b2,curL=polyStr(pl,v),curR=polyStr(pr,v);
  if(!isZero(a2)){A=sub(a1,a2);steps.push({board:[{text:T(`दोनों तरफ़ से ${polyStr({1:a2},v)} घटाओ`,`Subtract ${polyStr({1:a2},v)} from both sides`),color:C.s,size:38,gap:4},{text:polyStr({1:A,0:b1},v)+' = '+fmt(b2),color:C.n,size:56}],say:T(`ताकि ${v} वाले पद एक तरफ़ आ जाएँ, दोनों तरफ़ से ${polyStr({1:a2},v)} घटाओ`,`Move the ${v} terms to one side: subtract ${polyStr({1:a2},v)} from both sides`)})}
  if(!isZero(b1)){B=sub(b2,b1);steps.push({board:[{text:T(`दोनों तरफ़ से ${fmt(isR(b1)&&b1.n<0n?R(-b1.n,b1.d):b1)} ${toF(b1)>0?'घटाओ':'जोड़ो'}`,`${toF(b1)>0?'Subtract':'Add'} ${fmt(isR(b1)&&b1.n<0n?R(-b1.n,b1.d):b1)} ${toF(b1)>0?'from':'to'} both sides`),color:C.s,size:38,gap:4},{text:polyStr({1:A},v)+' = '+fmt(B),color:C.n,size:56}],say:T(`अब संख्या को दूसरी तरफ़ ले जाओ: ${toF(b1)>0?'घटाओ':'जोड़ो'} ${fmt(isR(b1)&&b1.n<0n?R(-b1.n,b1.d):b1)}`,`Move the constant across: ${toF(b1)>0?'subtract':'add'} ${fmt(isR(b1)&&b1.n<0n?R(-b1.n,b1.d):b1)} on both sides`)})}
  if(isZero(A)){steps.push({board:[{text:isZero(B)?T('हर '+v+' सही है','Every '+v+' works'):T('कोई हल नहीं','No solution'),color:C.a,size:56}],say:isZero(B)?T('हर संख्या हल है','Every number works'):T('इसका कोई हल नहीं','There is no solution')});return{steps,answer:null,roots:[]}}
  const x=div(B,A);
  if(!(isR(A)&&A.n===1n&&A.d===1n))steps.push({board:[{text:T(`दोनों तरफ़ ${fmt(A)} से भाग दो`,`Divide both sides by ${fmt(A)}`),color:C.s,size:38,gap:4},{text:`${v} = ${fmt(B)} ÷ ${fmtNeg(A)} = ${fmt(x)}`,color:C.a,size:64}],say:T(`अब दोनों तरफ़ ${sayNum(A,'hi')} से भाग दो। ${v} बराबर ${sayNum(x,'hi')}`,`Divide both sides by ${sayNum(A,'en')}. So ${v} equals ${sayNum(x,'en')}`)});
  else{const ls=steps[steps.length-1];ls.board[ls.board.length-1].color=C.a;ls.board[ls.board.length-1].size=64;ls.say+=T(`। यानी ${v} बराबर ${sayNum(x,'hi')}`,`. So ${v} equals ${sayNum(x,'en')}`)}
  const lv=add(mul(a1,x),b1),rv=add(mul(a2,x),b2);
  steps.push({board:[{text:T('जाँच: ','Check: ')+`${v} = ${fmt(x)} रखने पर`.replace('रखने पर',L?'':'रखने पर'),color:C.t,size:36,gap:4},{text:`${T('बायाँ','LHS')} = ${fmt(lv)},  ${T('दायाँ','RHS')} = ${fmt(rv)}  ${toF(lv)===toF(rv)?'✔':'≈'}`,color:C.n,size:48}],say:T(`जाँच करो: ${v} की जगह ${sayNum(x,'hi')} रखने पर दोनों तरफ़ ${sayNum(lv,'hi')} आता है`,`Check: putting ${sayNum(x,'en')} for ${v} gives ${sayNum(lv,'en')} on both sides`)});
  return{steps,answer:`${v} = ${fmt(x)}`,roots:[x]}}
 if(deg===2){
  const a=co(diff,2),b=co(diff,1),c=co(diff,0);
  steps.push({board:[{text:T('सबको एक तरफ़ लाओ:','Bring everything to one side:'),color:C.t,size:38,gap:4},{text:polyStr(diff,v)+' = 0',color:C.n,size:60}],say:T('सबको एक तरफ़ लाकर शून्य के बराबर लिखो: '+polyStr(diff,v)+' बराबर 0','Move everything to one side: '+polyStr(diff,v)+' equals 0')});
  steps.push({board:[{text:`a = ${fmt(a)},  b = ${fmt(b)},  c = ${fmt(c)}`,color:C.s,size:50},{text:T('सूत्र: D = b² − 4ac','Formula: D = b² − 4ac'),color:C.t,size:44,gap:6}],say:T(`यहाँ a ${sayNum(a,'hi')}, b ${sayNum(b,'hi')}, c ${sayNum(c,'hi')} है। विवेचक D बराबर b वर्ग घटा 4 a c`,`Here a is ${sayNum(a,'en')}, b is ${sayNum(b,'en')}, c is ${sayNum(c,'en')}. The discriminant D is b squared minus 4ac`)});
  const D=sub(mul(b,b),mul(R(4n),mul(a,c)));
  steps.push({board:[{text:`D = ${fmtNeg(b)}² − 4×${fmtNeg(a)}×${fmtNeg(c)} = ${fmt(D)}`,color:C.n,size:48}],say:T(`D बराबर ${sayNum(D,'hi')}`,`D equals ${sayNum(D,'en')}`)});
  const roots=[];let ans;
  if(toF(D)<0){steps.push({board:[{text:T('D ऋणात्मक है ⇒ कोई वास्तविक मूल नहीं','D is negative ⇒ no real roots'),color:C.w,size:50}],say:T('D ऋणात्मक है, इसलिए इसके कोई वास्तविक हल नहीं हैं','D is negative, so there are no real roots')});ans=T('कोई वास्तविक मूल नहीं','No real roots')}
  else{const sd=sqrt(D),two=mul(R(2n),a);
   steps.push({board:[{text:`${v} = (−b ± √D) ÷ 2a`,color:C.t,size:52},{text:`${v} = (${fmt(isR(b)?R(-b.n,b.d):{f:-b.f})} ± ${fmt(sd)}) ÷ ${fmt(two)}`,color:C.n,size:52}],say:T(`सूत्र: ${v} बराबर ऋण b प्लस माइनस रूट D, भाग 2 a`,`Formula: ${v} equals minus b plus or minus root D, over 2a`)});
   const nb=isR(b)?R(-b.n,b.d):{f:-b.f};const x1=div(add(nb,sd),two),x2=div(sub(nb,sd),two);
   if(toF(D)===0){roots.push(x1);steps.push({board:[{text:`${v} = ${fmt(x1)}  (${T('दोहरा मूल','double root')})`,color:C.a,size:64}],say:T(`D शून्य है, इसलिए एक ही मूल है: ${sayNum(x1,'hi')}`,`D is zero, so there is one root: ${sayNum(x1,'en')}`)});ans=`${v} = ${fmt(x1)}`}
   else{roots.push(x1,x2);steps.push({board:[{text:`${v} = ${fmt(x1)}   ${T('या','or')}   ${v} = ${fmt(x2)}`,color:C.a,size:64}],say:T(`इसलिए ${v} बराबर ${sayNum(x1,'hi')}, या ${v} बराबर ${sayNum(x2,'hi')}`,`So ${v} equals ${sayNum(x1,'en')}, or ${v} equals ${sayNum(x2,'en')}`)});ans=`${v} = ${fmt(x1)}, ${fmt(x2)}`}}
  return{steps,answer:ans,roots}}
 throw new Error('deg')}
/* ---------- text normalisation ---------- */
const DEV='०१२३४५६७८९';
const HIN='शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सरसठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पंचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे'.split(' ');
const HALT={'पांच':5,'छः':6,'छ':6,'पन्द्रह':15,'अठाईस':28,'सौ':100,'हज़ार':1000,'हजार':1000};
const ENW='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const ENT={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
function numWords(t){
 const tk=t.split(/\s+/);const out=[];
 for(const w of tk){let v=null;const hi=HIN.indexOf(w);if(hi>=0)v=hi;else if(HALT[w]!==undefined)v=HALT[w];else if(ENW.indexOf(w)>=0)v=ENW.indexOf(w);else if(ENT[w])v=ENT[w];else if(w==='hundred')v=100;else if(w==='thousand')v=1000;
  out.push(v===null?w:{n:v})}
 const res=[];for(let i=0;i<out.length;i++){const o=out[i];
  if(o&&o.n!==undefined){let n=o.n;
   // "twenty five", "two hundred", "दो सौ पचास"
   while(true){const nx=out[i+1];if(!nx||nx.n===undefined)break;
    if(nx.n===100||nx.n===1000){n*=nx.n;i++;continue}
    if(n>=20&&n%10===0&&n<100&&nx.n<10&&nx.n>0){n+=nx.n;i++;continue}
    if(n>=100&&nx.n<n&&String(n).length>String(nx.n).length&&!(n%Math.pow(10,String(nx.n).length))){n+=nx.n;i++;continue}
    break}
   res.push(String(n))}else res.push(o)}
 return res.join(' ')}
function norm(t){
 t=String(t||'').toLowerCase().trim().replace(/[०-९]/g,c=>DEV.indexOf(c)).replace(/[²]/g,'^2').replace(/[³]/g,'^3').replace(/[‘’“”"]/g,'').replace(/[−–—]/g,'-').replace(/[×✕✖]/g,'*').replace(/÷/g,'/').replace(/ /g,' ');
 t=t.replace(/[?।!,]+$/g,'').trim();t=numWords(t);return t}
function wordsToMath(t){
 return t
 .replace(/(\d+(?:\.\d+)?)\s*(?:का|की|के)\s*(?:वर्गमूल|square root|root)/g,'√$1')
 .replace(/(?:square root|वर्गमूल|root)\s*(?:of|का)?\s*(\d+(?:\.\d+)?)/g,'√$1')
 .replace(/(?:square of|वर्ग)\s*(\d+(?:\.\d+)?)/g,'($1)^2').replace(/(\d+(?:\.\d+)?)\s*(?:का|की|के)\s*(?:वर्ग|square)/g,'($1)^2')
 .replace(/(?:cube of|घन)\s*(\d+(?:\.\d+)?)/g,'($1)^3').replace(/(\d+(?:\.\d+)?)\s*(?:का|की|के)\s*(?:घन|cube)/g,'($1)^3')
 .replace(/\bis equal to\b|\bequals?\b|बराबर/g,' = ')
 .replace(/\bplus\b|जमा|जोड़ो?|जोड़|\badd\b/g,' + ').replace(/\bminus\b|घटा(?:ओ|या)?|\bsubtract\b/g,' - ')
 .replace(/\bmultiplied by\b|\btimes\b|\binto\b|गुणा|\bgun\b/g,' * ').replace(/\bdivided by\b|\bby\b|भाग|\bdivide\b/g,' / ')
 .replace(/\bpower\b|\bto the\b|घात/g,' ^ ')
 .replace(/(?<=\d)\s*x\s*(?=\d)/g,' * ')
 .replace(/\b(?:what is|whats|calculate|solve|find|compute|answer|है|हैं|कितना|कितने|कितनी|होगा|होंगे|बताओ|बताइए|निकालो|निकालिए|हल करो|हल|क्या|कीजिए|करो|please|the|value of|\bis\b)\b/g,' ')
 .replace(/=\s*$/,'').replace(/\s+/g,' ').trim()}
const nums=t=>(t.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
/* ---------- topic solvers ---------- */
function L2(lang){return{L:lang==='en'?1:0,T:(h,e)=>lang==='en'?e:h}}
const mkStep=(board,say)=>({board,say});
function primeFactors(n){const f=[];let m=n;for(let p=2;p*p<=m;p++)while(m%p===0){f.push(p);m=m/p}if(m>1)f.push(m);return f}
function expo(f){const o={};f.forEach(x=>o[x]=(o[x]||0)+1);return Object.keys(o).map(k=>o[k]>1?k+'^'+o[k]:k).join(' × ')}
const sup=n=>String(n);
function solveHcfLcm(t,lang,isLcm){
 const {T}=L2(lang);const ns=nums(t).filter(x=>x>0&&Number.isInteger(x));if(ns.length<2||ns.length>4||ns.some(x=>x>1e9))return null;
 const steps=[mkStep([{text:(isLcm?'LCM':'HCF')+T(' निकालो: ',' of ')+ns.join(', '),color:C.n,size:60}],T((isLcm?'ल. स. ':'म. स. ')+'निकालते हैं: '+ns.join(' और '),(isLcm?'Find the LCM of ':'Find the HCF of ')+ns.join(' and ')))];
 const fs=ns.map(primeFactors);
 fs.forEach((f,i)=>steps.push(mkStep([{text:`${ns[i]} = ${f.length?expo(f):'1'}`,color:C.s,size:52}],T(`${ns[i]} के अभाज्य गुणनखंड: ${f.join(' गुणा ')||'1'}`,`Prime factors of ${ns[i]}: ${f.join(' times ')||'1'}`))));
 let g=ns[0],l=ns[0];for(let i=1;i<ns.length;i++){g=Number(gcd(BigInt(g),BigInt(ns[i])));l=l/g0(l,ns[i])*ns[i]}
 function g0(a,b){return Number(gcd(BigInt(a),BigInt(b)))}
 const val=isLcm?l:g;
 steps.push(mkStep([{text:T(isLcm?'सभी गुणनखंड (सबसे बड़ी घात के साथ) गुणा करो':'साझा गुणनखंड (सबसे छोटी घात) गुणा करो',isLcm?'Multiply all factors (highest powers)':'Multiply the common factors (lowest powers)'),color:C.t,size:38,gap:4},{text:`${isLcm?'LCM':'HCF'} = ${val}`,color:C.a,size:72}],T(`${isLcm?'लघुत्तम समापवर्त्य':'महत्तम समापवर्तक'} बराबर ${val}`,`The ${isLcm?'LCM':'HCF'} is ${val}`)));
 if(ns.length===2)steps.push(mkStep([{text:T('जाँच: ','Check: ')+`HCF × LCM = ${g0(ns[0],ns[1])} × ${ns[0]*ns[1]/g0(ns[0],ns[1])} = ${ns[0]*ns[1]} = ${ns[0]}×${ns[1]}  ✔`,color:C.n,size:40}],T('जाँच: दोनों संख्याओं का गुणनफल HCF गुणा LCM के बराबर होता है','Check: the product of the two numbers equals HCF times LCM')));
 return{kind:isLcm?'lcm':'hcf',title:(isLcm?'LCM':'HCF'),steps,answer:String(val)}}
function solveFactors(t,lang){
 const {T}=L2(lang);const ns=nums(t);if(ns.length!==1||!Number.isInteger(ns[0])||ns[0]<2||ns[0]>1e12)return null;const n=ns[0];
 const f=primeFactors(n),isP=f.length===1;
 const steps=[mkStep([{text:T(`${n} के अभाज्य गुणनखंड`,`Prime factors of ${n}`),color:C.n,size:58}],T(`${n} के अभाज्य गुणनखंड निकालते हैं। छोटी अभाज्य संख्याओं से भाग देते जाओ।`,`Let us find the prime factors of ${n}. Keep dividing by the smallest primes.`))];
 let m=n;const lines=[];for(const p of f){lines.push(`${m} ÷ ${p} = ${m/p}`);m=m/p}
 lines.forEach((ln,i)=>steps.push(mkStep([{text:ln,color:C.s,size:50}],T(`${ln.split(' ÷ ')[0]} को ${f[i]} से भाग दो, मिला ${lines[i].split('= ')[1]}`,`Divide ${ln.split(' ÷ ')[0]} by ${f[i]} to get ${lines[i].split('= ')[1]}`))));
 steps.push(mkStep([{text:`${n} = ${expo(f)}`,color:C.a,size:70},{text:isP?T(`${n} एक अभाज्य (prime) संख्या है`,`${n} is a prime number`):T(`${n} भाज्य (composite) संख्या है`,`${n} is a composite number`),color:C.t,size:44}],T(`इसलिए ${n} बराबर ${f.join(' गुणा ')}। `+(isP?`${n} अभाज्य संख्या है`:`${n} अभाज्य नहीं है`),`So ${n} equals ${f.join(' times ')}. `+(isP?`${n} is prime`:`${n} is not prime`))));
 return{kind:'factors',title:T('अभाज्य गुणनखंड','Prime factors'),steps,answer:expo(f)}}
function solveTable(t,lang){
 const {T}=L2(lang);const ns=nums(t);if(!ns.length)return null;const n=ns[0];if(!(n>0&&n<=1000))return null;
 const steps=[mkStep([{text:T(`${n} का पहाड़ा`,`Table of ${n}`),color:C.t,size:64,style:null}],T(`${n} का पहाड़ा सुनो और दोहराओ`,`Listen and repeat the table of ${n}`))];
 for(let i=1;i<=10;i++)steps.push(mkStep([{text:`${n} × ${i} = ${n*i}`,color:i%2?C.n:C.s,size:48,gap:8}],T(`${n} ${i === 1 ? 'एकम' : i+'ं'} ${n*i}`.replace(/(\d+) (\d+)ं/,'$1 $2 गुणा'),`${n} times ${i} is ${n*i}`)));
 return{kind:'table',title:T('पहाड़ा','Table'),steps,answer:`${n}×1…10`}}
function solvePercent(t,lang){
 const {T}=L2(lang);let m;
 let pm=null,p,b;
 if((m=t.match(/(\d+(?:\.\d+)?)\s*%\s*(?:of|का|की|के)\s*(\d+(?:\.\d+)?)/))){p=+m[1];b=+m[2];pm=1}
 else if((m=t.match(/(\d+(?:\.\d+)?)\s*(?:का|की|के|of)\s*(\d+(?:\.\d+)?)\s*%/))){b=+m[1];p=+m[2];pm=1}
 if(pm){
  const P=parseDec(String(p)),B=parseDec(String(b)),v=div(mul(P,B),R(100n));
  return{kind:'percent',title:T('प्रतिशत','Percentage'),answer:fmt(v),steps:[
   mkStep([{text:`${p}% ${T('का','of')} ${b}`,color:C.n,size:64}],T(`${p} प्रतिशत का ${b} निकालना है`,`Find ${p} percent of ${b}`)),
   mkStep([{text:T('प्रतिशत = सैकड़े में','Percent means "out of 100"'),color:C.t,size:40,gap:4},{text:`${p}% = ${p}/100`,color:C.s,size:56}],T(`${p} प्रतिशत यानी ${p} बटा 100`,`${p} percent means ${p} over 100`)),
   mkStep([{text:`${p}/100 × ${b} = ${fmt(mul(P,B))}/100`,color:C.n,size:52},{text:`= ${fmt(v)}`,color:C.a,size:72}],T(`${p} बटा 100 गुणा ${b} बराबर ${sayNum(v,'hi')}`,`${p} over 100 times ${b} equals ${sayNum(v,'en')}`))]}}
 if((m=t.match(/(\d+(?:\.\d+)?)\s*(?:is what|कितना|what percent is|kitna)\s*(?:%|percent)?\s*(?:of|का|की)?\s*(\d+(?:\.\d+)?)/))||(m=t.match(/what\s*%\s*(?:is)?\s*(\d+(?:\.\d+)?)\s*of\s*(\d+(?:\.\d+)?)/))){
  const a=+m[1],b=+m[2];if(!b)return null;const v=div(mul(parseDec(String(a)),R(100n)),parseDec(String(b)));
  return{kind:'percent2',title:T('प्रतिशत','Percentage'),answer:fmt(v)+'%',steps:[
   mkStep([{text:T(`${a}, ${b} का कितना प्रतिशत?`,`${a} is what percent of ${b}?`),color:C.n,size:56}],T(`${a} कुल ${b} का कितना प्रतिशत है?`,`${a} is what percent of ${b}?`)),
   mkStep([{text:T('प्रतिशत = (भाग ÷ कुल) × 100','Percent = (part ÷ whole) × 100'),color:C.t,size:46}],T('प्रतिशत बराबर भाग भाग कुल, गुणा 100','Percent equals part divided by whole, times 100')),
   mkStep([{text:`(${a} ÷ ${b}) × 100 = ${fmt(v)}%`,color:C.a,size:64}],T(`इसलिए उत्तर ${sayNum(v,'hi')} प्रतिशत`,`So the answer is ${sayNum(v,'en')} percent`))]}}
 return null}
function solveInterest(t,lang){
 const {T}=L2(lang);const ns=nums(t);if(ns.length<3)return null;const [P,r,y]=ns;
 const SI=div(mul(mul(parseDec(String(P)),parseDec(String(r))),parseDec(String(y))),R(100n));const A=add(parseDec(String(P)),SI);
 return{kind:'interest',title:T('साधारण ब्याज','Simple interest'),answer:'SI = '+fmt(SI),steps:[
  mkStep([{text:`P = ${P},  R = ${r}%,  T = ${y}`,color:C.n,size:56}],T(`मूलधन ${P}, दर ${r} प्रतिशत, समय ${y} साल`,`Principal ${P}, rate ${r} percent, time ${y} years`)),
  mkStep([{text:'SI = (P × R × T) ÷ 100',color:C.t,size:56}],T('साधारण ब्याज बराबर मूलधन गुणा दर गुणा समय भाग 100','Simple interest equals principal times rate times time over 100')),
  mkStep([{text:`SI = (${P} × ${r} × ${y}) ÷ 100 = ${fmt(SI)}`,color:C.a,size:56}],T(`ब्याज बराबर ${sayNum(SI,'hi')}`,`The interest is ${sayNum(SI,'en')}`)),
  mkStep([{text:`${T('कुल रकम','Amount')} = ${P} + ${fmt(SI)} = ${fmt(A)}`,color:C.s,size:52}],T(`कुल रकम ${sayNum(A,'hi')}`,`Total amount is ${sayNum(A,'en')}`))]}}
function solveGeometry(t,lang){
 const {T}=L2(lang);const ns=nums(t);const per=/perimeter|परिमाप|circumference|परिधि|घेरा/.test(t);
 const pi227=(r)=>r%7===0;
 if(/circle|वृत्त|गोल|radius|त्रिज्या/.test(t)&&ns.length>=1){
  let r=ns[0];if(/diameter|व्यास/.test(t))r=r/2;const usePi=pi227(r)?R(22n,7n):parseDec('3.14');const piS=pi227(r)?'22/7':'3.14';const R_=parseDec(String(r));
  if(per){const v=mul(mul(R(2n),usePi),R_);return{kind:'geo',title:T('वृत्त की परिधि','Circle circumference'),answer:fmt(v),steps:[
   mkStep([{text:T(`वृत्त, त्रिज्या r = ${r}`,`Circle, radius r = ${r}`),color:C.n,size:56}],T(`वृत्त की त्रिज्या ${r} है`,`The circle has radius ${r}`)),
   mkStep([{text:T('परिधि = 2πr','Circumference = 2πr'),color:C.t,size:58},{text:`π = ${piS}`,color:C.s,size:44}],T('परिधि बराबर 2 पाई आर','Circumference equals 2 pi r')),
   mkStep([{text:`= 2 × ${piS} × ${r} = ${fmt(v)}`,color:C.a,size:64}],T(`परिधि ${sayNum(v,'hi')}`,`Circumference is ${sayNum(v,'en')}`))]}}
  const v=mul(mul(usePi,R_),R_);return{kind:'geo',title:T('वृत्त का क्षेत्रफल','Circle area'),answer:fmt(v),steps:[
   mkStep([{text:T(`वृत्त, त्रिज्या r = ${r}`,`Circle, radius r = ${r}`),color:C.n,size:56}],T(`वृत्त की त्रिज्या ${r} है`,`The circle has radius ${r}`)),
   mkStep([{text:T('क्षेत्रफल = πr²','Area = πr²'),color:C.t,size:58},{text:`π = ${piS}`,color:C.s,size:44}],T('क्षेत्रफल बराबर पाई आर वर्ग','Area equals pi r squared')),
   mkStep([{text:`= ${piS} × ${r} × ${r} = ${fmt(v)}`,color:C.a,size:64}],T(`क्षेत्रफल ${sayNum(v,'hi')} वर्ग इकाई`,`Area is ${sayNum(v,'en')} square units`))]}}
 if(/rectangle|आयत|length|लंबाई/.test(t)&&ns.length>=2){const[l,b]=ns;const v=per?2*(l+b):l*b;
  return{kind:'geo',title:per?T('आयत का परिमाप','Rectangle perimeter'):T('आयत का क्षेत्रफल','Rectangle area'),answer:String(v),steps:[
   mkStep([{text:T(`आयत: लंबाई ${l}, चौड़ाई ${b}`,`Rectangle: length ${l}, breadth ${b}`),color:C.n,size:54}],T(`आयत की लंबाई ${l} और चौड़ाई ${b} है`,`Rectangle with length ${l} and breadth ${b}`)),
   mkStep([{text:per?T('परिमाप = 2 × (l + b)','Perimeter = 2 × (l + b)'):T('क्षेत्रफल = l × b','Area = l × b'),color:C.t,size:56}],per?T('परिमाप बराबर 2 गुणा लंबाई जमा चौड़ाई','Perimeter equals 2 times length plus breadth'):T('क्षेत्रफल बराबर लंबाई गुणा चौड़ाई','Area equals length times breadth')),
   mkStep([{text:per?`= 2 × (${l} + ${b}) = ${v}`:`= ${l} × ${b} = ${v}`,color:C.a,size:70}],T(`उत्तर ${v}`,`The answer is ${v}`))]}}
 if(/square|वर्ग\b|side|भुजा/.test(t)&&ns.length>=1&&!/root|मूल/.test(t)){const s=ns[0];const v=per?4*s:s*s;
  return{kind:'geo',title:per?T('वर्ग का परिमाप','Square perimeter'):T('वर्ग का क्षेत्रफल','Square area'),answer:String(v),steps:[
   mkStep([{text:T(`वर्ग: भुजा ${s}`,`Square: side ${s}`),color:C.n,size:58}],T(`वर्ग की भुजा ${s} है`,`A square with side ${s}`)),
   mkStep([{text:per?T('परिमाप = 4 × भुजा','Perimeter = 4 × side'):T('क्षेत्रफल = भुजा × भुजा','Area = side × side'),color:C.t,size:56}],per?T('परिमाप बराबर 4 गुणा भुजा','Perimeter equals 4 times side'):T('क्षेत्रफल बराबर भुजा गुणा भुजा','Area equals side times side')),
   mkStep([{text:per?`= 4 × ${s} = ${v}`:`= ${s} × ${s} = ${v}`,color:C.a,size:70}],T(`उत्तर ${v}`,`The answer is ${v}`))]}}
 if(/triangle|त्रिभुज/.test(t)&&ns.length>=2){const[b,h]=ns;const v=mul(R(1n,2n),mul(parseDec(String(b)),parseDec(String(h))));
  return{kind:'geo',title:T('त्रिभुज का क्षेत्रफल','Triangle area'),answer:fmt(v),steps:[
   mkStep([{text:T(`त्रिभुज: आधार ${b}, ऊँचाई ${h}`,`Triangle: base ${b}, height ${h}`),color:C.n,size:54}],T(`त्रिभुज का आधार ${b} और ऊँचाई ${h}`,`Triangle with base ${b} and height ${h}`)),
   mkStep([{text:T('क्षेत्रफल = ½ × आधार × ऊँचाई','Area = ½ × base × height'),color:C.t,size:54}],T('क्षेत्रफल बराबर आधा गुणा आधार गुणा ऊँचाई','Area equals half times base times height')),
   mkStep([{text:`= ½ × ${b} × ${h} = ${fmt(v)}`,color:C.a,size:68}],T(`उत्तर ${sayNum(v,'hi')}`,`The answer is ${sayNum(v,'en')}`))]}}
 return null}
/* ---------- main entry ---------- */
function splitVar(t){const m=t.match(/[a-z]/g)||[];const s=[...new Set(m)];return s}
function solve(raw,lang){
 lang=lang==='en'?'en':'hi';const {T}=L2(lang);let t=norm(raw);if(!t)return null;
 try{
  if(/\bhcf\b|\bgcd\b|महत्तम|म\.?\s?स\.?\s?प/.test(t))return solveHcfLcm(t,lang,false);
  if(/\blcm\b|लघुत्तम|ल\.?\s?स\.?\s?प/.test(t))return solveHcfLcm(t,lang,true);
  if(/prime|अभाज्य|गुणनखंड|factor|factori[sz]e/.test(t))return solveFactors(t,lang);
  if(/\btable\b|पहाड़ा|पहाडा|pahada|tables/.test(t))return solveTable(t,lang);
  if(/interest|ब्याज|byaj/.test(t))return solveInterest(t,lang);
  t=t.replace(/प्रतिशत|percent|pratishat|per cent|फ़ीसदी|फीसदी|प्रतिसत/g,'%');
  if(/%/.test(t)&&/(of|का|की|के|what|कितना|kitna)/.test(t)){const r=solvePercent(t,lang);if(r)return r}
  if(/circle|वृत्त|rectangle|आयत|triangle|त्रिभुज|perimeter|परिमाप|area|क्षेत्रफल|square of side|वर्ग.*भुजा|side/.test(t)){const r=solveGeometry(t,lang);if(r)return r}
  t=wordsToMath(t);
  // equation?
  if(t.includes('=')){
   const parts=t.split('=');if(parts.length!==2)return null;let [l,r]=parts.map(x=>x.trim());
   if(!r||r==='?')return null;const vs=splitVar(l+r);if(vs.length!==1)return null;
   const lh=parse(l),rh=parse(r);const res=eqSteps(lh,rh,vs[0],lang,show(lh),show(rh));
   return{kind:'equation',title:T('समीकरण हल','Solve the equation'),steps:res.steps,answer:res.answer,roots:res.roots,vname:vs[0]}}
  // plain arithmetic
  if(/^[\d\s.+\-*/^()√%]+$/.test(t)&&/[+\-*/^√%]/.test(t)){
   FRM=((t.match(/\d+\s*\/\s*\d+/g)||[]).length>=2&&/[+\-*]/.test(t.replace(/\d+\s*\/\s*\d+/g,'')));
   t=t.replace(/(\d+)\s*\/\s*(\d+)/g,(m0,a,b2)=>FRM?a+'/'+b2:m0);
   const ast=parse(t);let res;try{res=arithSteps(ast,lang,t)}finally{}
   if(res.steps.length<2)return null;
   const ans=fmt(res.value);FRM=false;
   res.steps.push({board:[{text:T('उत्तर = ','Answer = ')+ans,color:C.a,size:84,style:'royal'}],say:T('इसलिए उत्तर है '+sayNum(res.value,'hi'),'So the answer is '+sayNum(res.value,'en'))});
   return{kind:'arith',title:T('हिसाब','Calculation'),steps:res.steps,answer:ans,expr:t}}
 }catch(e){return null}
 return null}
/* ---------- practice questions ---------- */
function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function practice(kind,lang){
 const en=lang==='en';let q,a;
 switch(kind){
  case 'equation':{const x=rnd(-9,12),m=rnd(2,9),c=rnd(-15,20);q=`${m}x ${c<0?'-':'+'} ${Math.abs(c)} = ${m*x+c}`;a=String(x);break}
  case 'percent':case 'percent2':{const p=[10,20,25,40,50,5,15][rnd(0,6)],b=rnd(2,40)*20;q=en?`${p}% of ${b}`:`${b} का ${p}%`;a=String(p*b/100);break}
  case 'table':{const n=rnd(2,19),i=rnd(3,10);q=`${n} × ${i}`;a=String(n*i);break}
  case 'hcf':case 'lcm':case 'factors':{const g=rnd(2,9),x=rnd(2,7),y=rnd(2,7);q=`HCF ${g*x}, ${g*y}`;a=String(Number(gcd(BigInt(g*x),BigInt(g*y))));break}
  case 'interest':{const P=rnd(2,20)*500,r=rnd(2,12),y=rnd(1,5);q=en?`simple interest ${P} ${r}% ${y} years`:`साधारण ब्याज ${P} ${r}% ${y} साल`;a=String(P*r*y/100);break}
  case 'geo':{const l=rnd(3,15),b=rnd(2,12);q=en?`area of rectangle ${l} by ${b}`:`आयत लंबाई ${l} चौड़ाई ${b} क्षेत्रफल`;a=String(l*b);break}
  default:{const a1=rnd(2,20),b1=rnd(2,15),c1=rnd(2,9);q=`${a1} + ${b1} * ${c1}`;a=String(a1+b1*c1)}}
 return{q,a}}
function checkAnswer(user,right){
 const norm1=s=>String(s).replace(/[०-९]/g,c=>DEV.indexOf(c)).replace(/[^0-9.\-/]/g,'');
 const u=norm1(user),r=norm1(right);if(!u)return false;
 const num=s=>{if(s.includes('/')){const[p,q]=s.split('/');return +p/+q}return +s};
 return Math.abs(num(u)-num(r))<1e-6}
const API={solve,practice,checkAnswer,norm,wordsToMath,fmt,parse,show};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.SBMath=API;
})(typeof window!=='undefined'?window:globalThis);
