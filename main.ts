import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const err=c=>({e:c}),isE=v=>v&&typeof v=='object'&&typeof v.e=='string';
const VD=err('#DIV/0!'),VV=err('#VALUE!'),VR=err('#REF!'),VN=err('#NAME?'),VA=err('#N/A'),VM=err('#NUM!'),VC=err('#CIRC!');
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){const ts=[];let m;TOK.lastIndex=0;while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
let i=0;const R=[];
const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];return a};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
function pct(){let a=un();while(ts[i]?.[5]=='%')i++,a=['p',a];return a}
function un(){const t=ts[i]?.[5];return t=='-'||t=='+'?['u',ts[i++][5],un()]:prim()}
function prim(){const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const s=t[3].replaceAll('$','').split(':'),a=at(s[0]),b=at(s[1]??s[0]),q=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];R.push(q);return['g',q,s[1]===undefined]}
if(t[4]){const w=t[4].toUpperCase();
if(ts[i]?.[5]=='('){const a=[];for(i++;ts[i]?.[5]!==')';ts[i]?.[5]==','&&i++)a.push(cmp());i++;return['f',w,a]}
return['l',w=='TRUE'?true:w=='FALSE'?false:['m',w]]}
const x=cmp();i++;return x}
return[cmp(),R]}
const EP=Date.UTC(1899,11,30);
function workbook(text){
const cells=new Map();
for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref};
if(s[0]=='='){const q=parse(s.slice(1));x.a=q[0];x.g=q[1]}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x)}
const FM=[...cells.values()].filter(x=>x.a);
const deps=new Map();
for(const f of FM){const out=new Set();for(const q of f.g)for(const x of FM)if(x.c>=q[0]&&x.c<=q[2]&&x.r>=q[1]&&x.r<=q[3])out.add(x);deps.set(f,[...out])}
const circ=new Set();
for(const f of FM){const s=new Set([f]),q=[...deps.get(f)];while(q.length){const w=q.pop();if(w===f){circ.add(f);break}if(!s.has(w)){s.add(w);q.push(...deps.get(w))}}}
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(circ.has(x))return VC;if(x.v===undefined)x.v=ev(x.a)??0;return x.v};
let M;const NUMRE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>typeof v=='number'?v:v===null?0:isE(v)?v:typeof v=='boolean'?(v?1:0):(M=NUMRE.exec(v))?M[2]?+M[1]/100:+M[1]:VV;
const toT=v=>typeof v=='string'?v:v===null?'':isE(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):String(+v.toPrecision(15));
const toB=v=>typeof v=='boolean'?v:isE(v)?v:v===null?false:typeof v=='number'?v!==0:(u=>u=='TRUE'?true:u=='FALSE'?false:VV)(v.toUpperCase());
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const bl=(v,t)=>v===null?(t==1?'':t?false:0):v;
const ord2=(a,b)=>{a=bl(a,rk(b));b=bl(b,rk(a));const r=rk(a)-rk(b);if(r)return r<0?-1:1;if(typeof a=='string'){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const same=(a,b)=>a!==null&&b!==null&&!isE(a)&&!isE(b)&&rk(a)===rk(b);
const rc=n=>n[0]=='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const n of a){const q=rc(n);if(q){for(const v of all(q)){if(isE(v))return v;if(typeof v=='number')o.push(v)}}else{const v=toN(ev(n));if(isE(v))return v;o.push(v)}}return o};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(!same(x,v))continue;const o=ord2(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
const W=n=>{const v=toN(ev(n));return isE(v)?v:Math.trunc(v)},fin=x=>Number.isFinite(x)?x:VM,cnt=(a,l,h)=>a.length>=l&&a.length<=h;
const ag=(a,f)=>{const x=nums(a);return isE(x)?x:f(x)};
const FN={
SUM:a=>ag(a,x=>fin(x.reduce((s,y)=>s+y,0))),
AVERAGE:a=>ag(a,x=>x.length?fin(x.reduce((s,y)=>s+y,0)/x.length):VD),
MIN:a=>ag(a,x=>x.reduce((m,y)=>y<m?y:m,x[0]??0)),
MAX:a=>ag(a,x=>x.reduce((m,y)=>y>m?y:m,x[0]??0)),
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of all(q))if(typeof v=='number')n++}else{const v=ev(x);if(typeof v=='number'||typeof v=='boolean')n++;else if(typeof v=='string'&&!isE(toN(v)))n++}}return n},
IF:a=>{if(!cnt(a,2,3))return VV;const c=toB(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length==3?ev(a[2]):false},
VLOOKUP:a=>{if(!cnt(a,3,4))return VV;const v=ev(a[0]);if(isE(v))return v;if(v===null)return VA;const q=rc(a[1]);if(!q)return VV;const c=W(a[2]);if(isE(c))return c;const p=a.length==4?toB(ev(a[3])):true;if(isE(p))return p;if(c<1)return VV;if(c>q[2]-q[0]+1)return VR;const k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?VA:get(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(!cnt(a,2,3))return VV;const q=rc(a[0]);if(!q)return VV;let r=W(a[1]);if(isE(r))return r;let c=1;if(a.length==3){c=W(a[2]);if(isE(c))return c}else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return VV;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return VR;return get(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{if(!cnt(a,2,3))return VV;const v=ev(a[0]);if(isE(v))return v;if(v===null)return VA;const q=rc(a[1]);if(!q)return VV;let t=1;if(a.length==3){t=W(a[2]);if(isE(t))return t;t=Math.sign(t)}if(q[1]!=q[3]&&q[0]!=q[2])return VA;const k=look(v,all(q),t);return k<0?VA:k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?all(q):[ev(x)]){const t=toT(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(!cnt(a,1,1))return VV;const t=toT(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{if(!cnt(a,3,3))return VV;const p=[];for(const x of a){const v=W(x);if(isE(v))return v;p.push(v)}const[y,m,d]=p;if(y<1900||y>9999)return VM;const s=(Date.UTC(y,m-1,d)-EP)/864e5;return Number.isFinite(s)&&s>=61&&s<=2958465?s:VM},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function side(a,l){if(!cnt(a,1,2))return VV;const t=toT(ev(a[0]));if(isE(t))return t;const n=a.length==2?W(a[1]):1;if(isE(n))return n;if(n<0)return VV;return l?t.slice(0,n):n?t.slice(-n):''}
function part(a,k){if(!cnt(a,1,1))return VV;let n=toN(ev(a[0]));if(isE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return VM;const d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
const CMP={'=':o=>o==0,'<>':o=>o!=0,'<':o=>o<0,'>':o=>o>0,'<=':o=>o<=0,'>=':o=>o>=0};
function ev(n){const k=n[0];
if(k=='l')return n[1];
if(k=='g')return n[2]?get(n[1][0],n[1][1]):VV;
if(k=='m')return VN;
if(k=='u'){const v=ev(n[2]);if(n[1]=='+')return v;const x=toN(v);return isE(x)?x:x==0?0:-x}
if(k=='p'){const x=toN(ev(n[1]));return isE(x)?x:x/100}
if(k=='f'){const f=FN[n[1]];return typeof f=='function'?f(n[2]):VN}
return bin(n[1],ev(n[2]),ev(n[3]))}
function bin(op,a,b){
if(op=='&'){const s=toT(a);if(isE(s))return s;const t=toT(b);return isE(t)?t:s+t}
const f=CMP[op];
if(f){if(isE(a))return a;if(isE(b))return b;return f(ord2(a,b))}
const x=toN(a);if(isE(x))return x;const y=toN(b);if(isE(y))return y;
if(op=='/')return y==0?VD:fin(x/y);
if(op=='+')return fin(x+y);if(op=='-')return fin(x-y);if(op=='*')return fin(x*y);
if(x==0&&y==0)return VM;if(x==0&&y<0)return VD;
const p=Math.pow(x,y);return Number.isNaN(p)?VM:fin(p)}
const fmt=v=>isE(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v===null?'0':String(v);
return FM.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('')}
for(const id of readdirSync(I).sort()){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',workbook(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
