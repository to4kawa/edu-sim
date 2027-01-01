(function(){
class PyErr extends Error{constructor(type,ln,msg){super(msg);this.type=type;this.ln=ln||1;this.pyerr=true;}}
class Ret{constructor(v){this.vl=v;}}
class Brk{}
class Cont{}
const JPM={NameError:'定義なし',TypeError:'型が違う',ValueError:'値が違う',IndexError:'範囲外',KeyError:'キーなし',ZeroDivisionError:'0で割れません',OverflowError:'大きすぎる',AttributeError:'属性がありません',SyntaxError:'書き方違い',TabError:'タブと空白が混在',IndentationError:'字下げ違い',RuntimeError:'実行停止',EOFError:'入力不足',RecursionError:'深すぎます',AssertionError:'assert条件が偽です',ImportError:'読み込めません',ModuleNotFoundError:'モジュールがありません',ArithmeticError:'計算のエラーです',LookupError:'範囲の外です'};
function fail(type,ln,msg){throw new PyErr(type,ln,msg||JPM[type]||'実行できませんでした');}
function tE(l,m){fail('TypeError',l,m);}
function vE(l,m){fail('ValueError',l,m);}
function iE(l,m){fail('IndexError',l,m);}
function sE(l,m){fail('SyntaxError',l,m);}
function uS(l,d){fail('SyntaxError',l,'この教材では使えない書き方です'+(d?'（'+d+'）':''),'unsupported');}
function isF(v){return v!==null&&typeof v==='object'&&v.t===1;}
function mF(v){return{t:1,v:v};}
function isNL(v){return typeof v==='number'||typeof v==='boolean'||isF(v);}
function rv(v){return typeof v==='number'?v:typeof v==='boolean'?(v?1:0):v.v;}
function intOf(v,l){if(typeof v==='number')return v;if(typeof v==='boolean')return v?1:0;tE(l);}
function mInt(v,l){if(!Number.isSafeInteger(v))fail('OverflowError',l);return v===0?0:v;}
function mkT(a){a.tup=1;return a;}
class Dict extends Map{}
function tru(v){
 if(v===null||v===false)return false;if(v===true)return true;
 if(typeof v==='number')return v!==0;if(typeof v==='string')return v.length>0;
 if(Array.isArray(v))return v.length>0;if(v instanceof Dict)return v.size>0;
 if(v&&v.t===1)return v.v!==0;return true;}
const EXPAR={KeyError:'LookupError',IndexError:'LookupError',LookupError:'Exception',ZeroDivisionError:'ArithmeticError',OverflowError:'ArithmeticError',ArithmeticError:'Exception',RecursionError:'RuntimeError',RuntimeError:'Exception',AssertionError:'Exception',ImportError:'Exception',ModuleNotFoundError:'ImportError',Exception:'BaseException'};
function exMatch(hn,ty){let t=ty;while(t){if(t===hn)return true;t=EXPAR[t]||(t==='BaseException'?null:'Exception');}return false;}
function encK(v,l){
 if(v===null)return'N';
 const ty=typeof v;
 if(ty==='string')return'S'+v.length+':'+v;
 if(ty==='boolean')return'n'+(v?1:0);
 if(ty==='number')return'n'+v;
 if(v&&v.t===1)return'n'+v.v;
 if(Array.isArray(v)&&v.tup)return'T('+v.map(x=>encK(x,l)).join(',')+')';
 tE(l);}
function dSet(d,k,v,l){const e=encK(k,l),cur=d.get(e);if(cur)cur[1]=v;else d.set(e,[k,v]);}
function dGetE(d,k,l){const cur=d.get(encK(k,l));return cur?cur[1]:NOARG;}
function pEq(a,b){
 if(a===b)return true;
 if(isNL(a)||isNL(b))return isNL(a)&&isNL(b)&&rv(a)===rv(b);
 if(typeof a==='string'||typeof b==='string')return false;
 if(Array.isArray(a)&&Array.isArray(b)){
  if(!!a.tup!==!!b.tup)return false;
  return a.length===b.length&&a.every((x,i)=>eqI(x,b[i]));}
 if(a instanceof Dict&&b instanceof Dict){
  if(a.size!==b.size)return false;
  for(const pair of a.values()){const cur=b.get(encK(pair[0],0));if(!cur||!pEq(pair[1],cur[1]))return false;}
  return true;}
 if(a&&b&&(a.t===9||a.t===3)&&(b.t===9||b.t===3)&&(a.t===9||b.t===9))return a.nm===b.nm;
 return false;}
function eqI(a,b){return a===b||pEq(a,b);}
function pCmp(a,b,l){
 if(isNL(a)&&isNL(b)){const x=rv(a),y=rv(b);if(Number.isNaN(x)||Number.isNaN(y))return 0;return x<y?-1:x>y?1:0;}
 if(typeof a==='string'&&typeof b==='string')return a<b?-1:a>b?1:0;
 if(Array.isArray(a)&&Array.isArray(b)&&!!a.tup===!!b.tup){
  const n=Math.min(a.length,b.length);
  for(let i=0;i<n;i++)if(!eqI(a[i],b[i]))return pCmp(a[i],b[i],l);
  return a.length<b.length?-1:a.length>b.length?1:0;}
 tE(l);}
function pLes(a,b,l){
 if(isNL(a)&&isNL(b)&&(Number.isNaN(rv(a))||Number.isNaN(rv(b))))return false;
 return pCmp(a,b,l)<0;}
function cmpO(op,a,b,l){
 if(op==='==')return pEq(a,b);
 if(op==='!=')return!pEq(a,b);
 if(isNL(a)&&isNL(b)&&(Number.isNaN(rv(a))||Number.isNaN(rv(b))))return false;
 const cc=pCmp(a,b,l);
 return op==='<'?cc<0:op==='<='?cc<=0:op==='>'?cc>0:cc>=0;}
function cs(s){return Array.from(s);}
function cLen(s){return Array.from(s).length;}

function fRep(v){
 if(Number.isNaN(v))return'nan';
 if(v===Infinity)return'inf';if(v===-Infinity)return'-inf';
 if(v===0)return Object.is(v,-0)?'-0.0':'0.0';
 const s=String(Math.abs(v));let dg='',exp=0;
 if(s.indexOf('e')>=0){const p=s.split('e');exp=parseInt(p[1],10);dg=p[0].replace('.','');}
 else if(s.indexOf('.')>=0){const p=s.split('.');
  if(p[0]!=='0'){exp=p[0].length-1;dg=p[0]+p[1];}
  else{let z=0;while(p[1][z]==='0')z++;exp=-(z+1);dg=p[1].slice(z);}}
 else{exp=s.length-1;dg=s;}
 dg=dg.replace(/^0+/,'').replace(/0+$/,'')||'0';
 let bd;
 if(exp<-4||exp>=16){bd=dg[0]+(dg.length>1?'.'+dg.slice(1):'');bd+='e'+(exp<0?'-':'+')+String(Math.abs(exp)).padStart(2,'0');}
 else{const pt=exp+1;
  if(pt<=0)bd='0.'+'0'.repeat(-pt)+dg;
  else if(pt>=dg.length)bd=dg+'0'.repeat(pt-dg.length)+'.0';
  else bd=dg.slice(0,pt)+'.'+dg.slice(pt);}
 return(v<0?'-':'')+bd;}
function pRep(v){
 if(v===null)return'None';
 if(typeof v==='boolean')return v?'True':'False';
 if(typeof v==='number')return String(v);
 if(typeof v==='string'){
  const q=(v.indexOf("'")>=0&&v.indexOf('"')<0)?'"':"'";let out=q;
  for(const ch of v){const cp=ch.codePointAt(0);
   if(ch===q||ch==='\\')out+='\\'+ch;
   else if(ch==='\n')out+='\\n';else if(ch==='\r')out+='\\r';else if(ch==='\t')out+='\\t';
   else if(cp<32||cp===127)out+='\\x'+cp.toString(16).padStart(2,'0');
   else if(ch===' '||/^[\p{L}\p{M}\p{N}\p{P}\p{S}]$/u.test(ch))out+=ch;
   else if(cp<=255)out+='\\x'+cp.toString(16).padStart(2,'0');
   else if(cp<=65535)out+='\\u'+cp.toString(16).padStart(4,'0');
   else out+='\\U'+cp.toString(16).padStart(8,'0');}
  return out+q;}
 if(v.t===1)return fRep(v.v);
 if(v.t===9)return"<class '"+v.nm+"'>";
 if(v.t===10)return"<module '"+v.nm+"' (built-in)>";
 if(Array.isArray(v)){
  if(v.tup)return v.length===0?'()':v.length===1?'('+pRep(v[0])+',)':'('+v.map(x=>pRep(x)).join(', ')+')';
  return'['+v.map(x=>pRep(x)).join(', ')+']';}
 if(v instanceof Dict)
  return'{'+[...v.values()].map(pair=>pRep(pair[0])+': '+pRep(pair[1])).join(', ')+'}';
 return String(v);}
function pStr(v){
 if(typeof v==='string')return v;
 return pRep(v);}

function fFix(av,p){
 if(p>100)return fFix(av,100)+'0'.repeat(p-100);
 if(av>=1e21){
  const s=String(av),ei=s.indexOf('e');
  let dg;
  if(ei<0)dg=s.split('.')[0];
  else{const e=+s.slice(ei+1);dg=s.slice(0,ei).replace('.','');dg=(dg+'0'.repeat(Math.max(0,e+1-dg.length))).slice(0,e+1);}
  return p?dg+'.'+'0'.repeat(p):dg;}
 let s=av.toFixed(p);
 if(p<=15){
  const sc=av*Math.pow(10,p),fl=Math.floor(sc);
  if(sc-fl===0.5&&fl%2===0){
   let dg=s.replace('.','');
   {const a=dg.split('');let i=a.length-1;while(i>=0&&a[i]==='0'){a[i]='9';i--;}if(i>=0)a[i]=String(+a[i]-1);dg=a.join('');}
   s=p?dg.slice(0,dg.length-p)+'.'+dg.slice(dg.length-p):dg;}}
 return s;}

function grp(s,sep){let o='';for(let i=0;i<s.length;i++){if(i>0&&(s.length-i)%3===0)o+=sep;o+=s[i];}return o;}
function padB(bd,w,fill,al){
 const len=cLen(bd);
 if(w===null||len>=w)return bd;
 const pad=w-len;
 if(al==='<')return bd+fill.repeat(pad);
 return fill.repeat(pad)+bd;}

function fVal(v,sc,l){
 if(sc.indexOf('%')>=0)uS(l,'% 書式');
 if(/^(.)?[<>=^]/.test(sc))uS(l,'書式の指定');
 const m=/^(0)?(\d+)?([,_])?(?:\.(\d+))?(.?)$/.exec(sc);
 if(!m)vE(l);
 const s={z:!!m[1],w:m[2]?parseInt(m[2],10):null,g:m[3]||null,p:m[4]===undefined?null:parseInt(m[4],10),t:m[5]||''};
 const numMode=isF(v)||typeof v==='number'||(typeof v==='boolean'&&!(s.t===''&&!s.z&&s.p===null));
 if(!numMode){
  if(typeof v!=='string'){if(sc==='')return pStr(v);tE(l);}
  if((s.t!=='s'&&s.t!=='')||s.g)vE(l);
  const bd=s.p===null?v:cs(v).slice(0,s.p).join('');
  return padB(bd,s.w,s.z?'0':' ','<');}
 if(s.t==='s')vE(l);
 if(s.t==='c')uS(l,'書式');
 let fill=s.z?'0':' ',al=s.z?'=':'>';
 const raw=rv(v),isf=isF(v),neg=raw<0||Object.is(raw,-0);
 const sgn=neg?'-':'';
 const av=Math.abs(raw);
 const isFT=s.t!==''&&'fFeEgG%'.indexOf(s.t)>=0||(s.t===''&&isf);
 if(!isf&&!isFT){
  if(s.p!==null)vE(l);
  if(s.t!==''&&s.t!=='d')vE(l);
  let dg=String(av);if(s.g)dg=grp(dg,s.g);
  if(s.z){const tot=cLen(sgn)+cLen(dg);return s.w===null||tot>=s.w?sgn+dg:sgn+'0'.repeat(s.w-tot)+dg;}
  return padB(sgn+dg,s.w,fill,al);}
 if(isFT){
  if(s.z)uS(l,'0 書式');
  const t=s.t===''?(s.p===null?'r':'g'):s.t;
  if(!Number.isFinite(raw)){
   let b=Number.isNaN(raw)?'nan':'inf';
   if(t==='F'||t==='E'||t==='G')b=b.toUpperCase();
   return padB(sgn+b,s.w,fill,al);}
  let core;
  if(t==='r')core=fRep(av);
  else if(t==='f'||t==='F')core=fFix(av,s.p===null?6:s.p);
  
  else uS(l,'書式');
  if(s.g){const m=/^([^.eE]+)(.*)$/.exec(core);core=grp(m[1],s.g)+m[2];}
  return padB(sgn+core,s.w,fill,al);}
 vE(l);}
function skQ(sr,k,ln){
 const q=sr[k];let j=k+1;
 while(j<sr.length){
  if(sr[j]===q)return j+1;
  if(sr[j]==='\n')sE(ln);
  if(sr[j]==='\\'){j+=2;continue;}
  j++;}
 sE(ln);}

function tk(sr,baseLn,exMode){
 const tk=[];let i=0,ln=baseLn||1,hs=false,bl=!exMode;const bst=exMode?[baseLn]:[];
 const ind=[0],indS=[''];
 function push(t,v,l2){tk.push({t:t,v:v,ln:l2});if(t!=='NL'&&t!=='IND'&&t!=='DED'&&t!=='EOF')hs=true;}
 function decE(j,sln){
  if(j+1>=sr.length)sE(sln);
  const ch=sr[j+1];
  const sm={n:'\n',t:'\t',r:'\r',a:'\x07',b:'\b',f:'\f',v:'\v','\\':'\\',"'":"'",'"':'"'};
  if(sm[ch]!==undefined)return{tx:sm[ch],nx:j+2};
  return{tx:'\\'+ch,nx:j+2};}
 function scanQ(pfx,qp,sln){
  const q=sr[qp],isBy=pfx.indexOf('b')>=0;
  let j=qp+1;
  if(pfx.indexOf('f')>=0){scanF(pfx,q,j,sln);return;}
  let ou='';
  while(j<sr.length){
   if(sr[j]===q){i=j+1;push('STR',{vl:ou,by:isBy},sln);return;}
   const ch=sr[j];
   if(ch==='\n')sE(sln);
   if(ch==='\\'){
    const d=decE(j,sln);ou+=d.tx;j=d.nx;continue;}
   ou+=ch;j++;}
  sE(sln);}
 function scanF(pfx,q,j,sln){
  const pts=[];let lt='';
  function flush(){if(lt){pts.push({lit:lt});lt='';}}
  while(j<sr.length){
   if(sr[j]===q){j++;flush();i=j;push('FSTR',{pts:pts},sln);return;}
   const ch=sr[j];
   if(ch==='\n')sE(sln);
   if(ch==='\\'){const d=decE(j,sln);lt+=d.tx;j=d.nx;continue;}
   if(ch==='{'){
    if(sr[j+1]==='{'){lt+='{';j+=2;continue;}
    flush();const fln=ln;let k=j+1,dp=0,found=false;
    while(k<sr.length){
     const ck=sr[k];
     if(ck==="'"||ck==='"'){const nk=skQ(sr,k,fln);k=nk;continue;}
     if(ck==='\n')sE(sln);
     if(ck==='{'){dp++;k++;continue;}
     if(ck==='}'){if(dp===0){found=true;break;}dp--;k++;continue;}
     k++;}
    if(!found)sE(sln);
    const fld=sr.slice(j+1,k);let dp2=0,dc3=0,exS=fld,scS=null;
    for(let q=0;q<fld.length;q++){const c2=fld[q];
     if(c2==="'"||c2==='"'){q=skQ(fld,q,fln)-1;continue;}
     if(c2==='('||c2==='[')dp2++;
     else if(c2===')'||c2===']')dp2--;
     else if(c2==='{')dc3++;
     else if(c2==='}')dc3--;
     else if(dp2===0&&dc3===0&&c2===':'){exS=fld.slice(0,q);scS=fld.slice(q+1);break;}}
    pts.push({es:exS,sc:scS,ln:fln});
    j=k+1;continue;}
   if(ch==='}'){
    if(sr[j+1]==='}'){lt+='}';j+=2;continue;}
    sE(ln);}
   lt+=ch;j++;}
  sE(sln);}
 const reNum=/0[xX][0-9a-fA-F_]+|0[oO][0-7_]+|0[bB][01_]+|(?:\d(?:_?\d)*(?:\.(?:\d(?:_?\d)*)?)?|\.\d(?:_?\d)*)(?:[eE][+-]?\d(?:_?\d)*)?j?/y;
 const reNm=/[\p{L}\p{Nl}_][\p{L}\p{N}\p{M}\p{Pc}_]*/uy;
 const reNs=/[\p{L}\p{Nl}_]/uy;
 function scanN(){
  const sln=ln;
  reNum.lastIndex=i;const raw=reNum.exec(sr)[0];i+=raw.length;
  if('xXoObB'.indexOf(raw[1])>=0){const ds=raw.slice(2);if(ds[ds.length-1]==='_'||ds.indexOf('__')>=0)sE(sln);}
  else if(!/[.eEjJ]/.test(raw)){const d=raw.replace(/_/g,'');if(d.length>1&&d[0]==='0'&&!/^0+$/.test(d))sE(sln);}
  reNs.lastIndex=i;
  if(i<sr.length&&reNs.test(sr))sE(sln);
  push('NUM',raw,sln);}
 function scanNm(){
  const sln=ln;
  reNm.lastIndex=i;const word=reNm.exec(sr)[0];i+=word.length;
  const low=word.toLowerCase();
  if(i<sr.length&&(sr[i]==="'"||sr[i]==='"')&&/^(b|f|u|br)$/.test(low)){
   if(low.indexOf('b')>=0&&low.indexOf('f')>=0)sE(sln);
   scanQ(low,i,sln);return;}
  push('NAME',word,sln);}
 const OPS=['**=','//=','<<=','>>=','...','==','!=','<=','>=','**','//','+=','-=','*=','/=','%=','&=','|=','^=','<<','>>',':=','->'];
 while(i<sr.length){
  if(bl&&!bst.length&&!exMode){
   let j=i,wd=0;
   while(sr[j]===' '||sr[j]==='\t'){if(sr[j]==='\t')wd+=8-(wd%8);else wd++;j++;}
   if(j>=sr.length){i=j;break;}
   if(sr[j]==='\n'){i=j+1;ln++;continue;}
   if(sr[j]==='#'){while(j<sr.length&&sr[j]!=='\n')j++;i=j;continue;}
   const raw=sr.slice(i,j);
   if(wd>ind[ind.length-1]){ind.push(wd);indS.push(raw);push('IND',null,ln);}
   else if(wd<ind[ind.length-1]){
    while(wd<ind[ind.length-1]){ind.pop();indS.pop();push('DED',null,ln);}
    if(wd!==ind[ind.length-1])fail('IndentationError',ln);
    if(raw!==indS[indS.length-1])fail('TabError',ln);}
   else if(raw!==indS[indS.length-1])fail('TabError',ln);
   i=j;bl=false;}
  const ch=sr[i];
  if(ch==='\n'){ln++;i++;if(!exMode&&!bst.length){if(hs){push('NL',null,ln-1);hs=false;}bl=true;}continue;}
  if(ch===' '||ch==='\t'||ch==='\r'){i++;continue;}
  if(ch==='#'){while(i<sr.length&&sr[i]!=='\n')i++;continue;}
  if(ch==='\\'&&sr[i+1]==='\n'){i+=2;ln++;continue;}
  const tl=ln;
  if(ch>='0'&&ch<='9'||ch==='.'&&sr[i+1]>='0'&&sr[i+1]<='9'){scanN();continue;}
  reNs.lastIndex=i;
  if(reNs.test(sr)){scanNm();continue;}
  if(ch==="'"||ch==='"'){scanQ('',i,tl);continue;}
  let mt=null;
  for(const op of OPS)if(sr.substr(i,op.length)===op){mt=op;break;}
  if(!mt&&'+-*/%<>=&|^~@.,:;()[]{}'.indexOf(ch)>=0)mt=ch;
  if(!mt)sE(tl);
  i+=mt.length;
  if(mt==='('||mt==='['||mt==='{')bst.push(tl);
  if(mt===')'||mt===']'||mt==='}'){if(!bst.length){if(!exMode)sE(tl);}else bst.pop();}
  push('OP',mt,tl);}
 if(!exMode&&bst.length)sE(bst[bst.length-1]);
 if(!exMode){
  if(hs)push('NL',null,ln);
  while(ind.length>1){ind.pop();push('DED',null,ln);}}
 push('EOF',null,ln);
 return tk;}
const HKW=new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not pass raise return try while with yield'.split(' '));
const AOP={'**=':'**','//=':'//','<<=':'<<','>>=':'>>','+=':'+','-=':'-','*=':'*','/=':'/','%=':'%','&=':'&','|=':'|','^=':'^'};
function mp(tk){
 let p=0,fd=0,ld=0;
 function cu(){return tk[p];}
 function nx(){return tk[p++];}
 function aOp(v){const t=cu();return t.t==='OP'&&t.v===v;}
 function aNm(v){const t=cu();return t.t==='NAME'&&t.v===v;}
 function aNL(){return cu().t==='NL';}
 function aEOF(){return cu().t==='EOF';}
 function aDED(){return cu().t==='DED';}
 function expO(v){if(!aOp(v))sE(cu().ln);nx();}
 function pMod(){
  const bo=pSL();if(!aEOF())sE(cu().ln);return bo;}
 function pSL(inline){
  const bo=[];
  for(;;){
   while(aNL())nx();
   if(aEOF()||aDED())break;
   if(cu().t==='IND')fail('IndentationError',cu().ln);
   const s=pS();bo.push(s);
   if(s.sm){
    if(aOp(';')){nx();if(inline&&(aNL()||aEOF()||aDED()))break;continue;}
    if(aNL()){nx();if(inline)break;continue;}
    if(aEOF()||aDED()){if(inline)break;continue;}
    sE(cu().ln);}
   else if(inline)break;}
  return bo;}
 function pS(){
  const t=cu();
  if(aOp('@'))uS(t.ln,'@');
  if(t.t==='NAME'){
   if(t.v==='if')return pIf();
   if(t.v==='while')return pWh();
   if(t.v==='for')return pFor();
   if(t.v==='def')return pDef();
   if(t.v==='try')return pTry();
    if(t.v==='import')return pImport();
    if(t.v==='from')return pFromImport();
   if('class with global nonlocal del raise async await'.split(' ').indexOf(t.v)>=0)uS(t.ln,t.v);}
  return pSimp();}
 function pSu(){
  if(aNL()){
   nx();
   if(cu().t!=='IND')fail('IndentationError',cu().ln);
   nx();const bo=pSL();
   if(cu().t!=='DED')sE(cu().ln);
   nx();return bo;}
  return pSL(true);}
 function pIf(){
  const st=nx(),br=[];
  let te=pE();expO(':');br.push({te:te,bo:pSu(),ln:st.ln});
  while(aNm('elif')){const el=nx();const et=pE();expO(':');br.push({te:et,bo:pSu(),ln:el.ln});}
  let elB=null;
  if(aNm('else')){nx();expO(':');elB=pSu();}
  return{t:'if',br:br,elB:elB,ln:st.ln,sm:false};}
 function pWh(){
  const st=nx(),te=pE();expO(':');
  ld++;const bo=pSu();ld--;
  if(aNm('else'))uS(cu().ln,'while-else');
  return{t:'while',te:te,bo:bo,ln:st.ln,sm:false};}
 function pFor(){
  const st=nx(),tg=pTL();
  if(!aNm('in'))sE(cu().ln);
  nx();const ir=pE();expO(':');
  ld++;const bo=pSu();ld--;
  if(aNm('else'))uS(cu().ln,'for-else');
  return{t:'for',tg:tg,ir:ir,bo:bo,ln:st.ln,sm:false};}
 function pDef(){
  const st=nx(),nt=cu();if(nt.t!=='NAME'||HKW.has(nt.v))sE(nt.ln);nx();expO('(');
  const pa=[];
  while(!aOp(')')){
   if(aOp('*')||aOp('**')||aOp('/'))uS(cu().ln);
   const pt=cu();if(pt.t!=='NAME'||HKW.has(pt.v))sE(pt.ln);nx();
      if(aOp(':'))uS(pt.ln);
   let df=null;
   if(aOp('=')){nx();df=pE();}
   pa.push({nm:pt.v,df:df,hdf:df!==null,vl:null});
   if(aOp(',')){nx();continue;}
   break;}
  expO(')');expO(':');
  const sv=ld;ld=0;fd++;
  const bo=pSu();
  fd--;ld=sv;
  return{t:'def',nm:nt.v,pa:pa,bo:bo,ln:st.ln,sm:false};}
 function pTry(){
  const st=nx();expO(':');const bo=pSu(),hnd=[];
  while(aNm('except')){
   const ht=nx();let tn=null,an=null;
   if(aOp('*'))uS(ht.ln);
   if(!aOp(':')){
    tn=pE();
    if(tn.t!=='name')uS(ht.ln);}
   if(aNm('as'))uS(ht.ln);
   expO(':');hnd.push({tn:tn,an:an,bo:pSu(),ln:ht.ln});}
  if(aNm('else')||aNm('finally'))uS(cu().ln);
  if(!hnd.length)sE(st.ln);
  return{t:'try',bo:bo,hnd:hnd,ln:st.ln,sm:false};}
 function pImpNm(){const t=cu();if(t.t!=='NAME'||HKW.has(t.v))sE(t.ln);nx();return t.v;}
 function pImpMod(){const ps=[pImpNm()];while(aOp('.')){nx();ps.push(pImpNm());}return ps;}
 function pImport(){
  const st=nx(),mds=[];
  for(;;){
   const ps=pImpMod();let al=null;
   if(aNm('as')){nx();al=pImpNm();}
   mds.push({parts:ps,alias:al});
   if(aOp(',')){nx();continue;}
   break;}
  return{t:'import',mods:mds,ln:st.ln,sm:true};}
 function pFromImport(){
  const st=nx();
  if(aOp('.'))uS(st.ln,'相対import');
  const ps=pImpMod();
  if(!aNm('import'))sE(cu().ln);
  nx();const ns=[];let par=false;
  if(aOp('(')){nx();par=true;}
  for(;;){
   if(aOp('*')){nx();ns.push({star:true});break;}
   const nm=pImpNm();let al=null;
   if(aNm('as')){nx();al=pImpNm();}
   ns.push({nm:nm,alias:al});
   if(aOp(',')){nx();if(par&&aOp(')'))break;continue;}
   break;}
  if(par)expO(')');
  return{t:'fromimport',mod:ps,names:ns,ln:st.ln,sm:true};}
 function pSimp(){
  const st=cu();
  if(st.t==='NAME'){
   if(st.v==='return'){
    nx();if(fd===0)sE(st.ln);
    let vl=null;
    if(!aNL()&&!aOp(';')&&!aEOF()&&!aDED())vl=lNode(pEL());
    return{t:'return',vl:vl,ln:st.ln,sm:true};}
   if(st.v==='break'||st.v==='continue'){
    nx();if(ld===0)sE(st.ln);
    return{t:st.v,ln:st.ln,sm:true};}
   if(st.v==='pass'){nx();return{t:'pass',ln:st.ln,sm:true};}
    if(st.v==='assert'){nx();if(aNL()||aOp(';')||aEOF()||aDED())sE(st.ln);const ex=pE();let ms=null;if(aOp(',')){nx();ms=pE();}return{t:'assert',ex:ex,ms:ms,ln:st.ln,sm:true};}
   if('elif else except finally'.split(' ').indexOf(st.v)>=0)sE(st.ln);}
  const f1=pEL();
  if(aOp('=')){
   f1.it.forEach(n=>vTgt(n,st.ln));
   nx();const rhs=pEL();
   if(!rhs.it.length)sE(st.ln);
   return{t:'assign',tgs:[f1],vl:lNode(rhs),ln:st.ln,sm:true};}
  const t=cu();
  if(t.t==='OP'&&AOP[t.v]!==undefined){
   if(f1.it.length!==1||f1.tup)sE(st.ln);
   vTgt(f1.it[0],st.ln);
   nx();const rl=pEL();
   if(!rl.it.length)sE(st.ln);
   return{t:'aug',tg:f1.it[0],op:AOP[t.v],vl:lNode(rl),ln:st.ln,sm:true};}
  return{t:'expr',vl:lNode(f1),ln:st.ln,sm:true};}
 function atLE(){
  const t=cu();
  return t.t==='NL'||t.t==='EOF'||t.t==='DED'||(t.t==='OP'&&('; ) ] } : ='.split(' ').indexOf(t.v)>=0||AOP[t.v]!==undefined));}
 function pEL(){
  const it=[];let tup=false;
  if(atLE())return{it:it,tup:false};
  it.push(pE());
  while(aOp(',')){tup=true;nx();if(atLE())break;it.push(pE());}
  return{it:it,tup:tup};}
 function lNode(ls){
  return ls.it.length===1&&!ls.tup?ls.it[0]:{t:'tuple',it:ls.it,ln:ls.it.length?ls.it[0].ln:cu().ln};}
  function vTgt(n,ln){
  if(n.t==='name'||n.t==='subscript'||n.t==='attr')return;
  if(n.t==='tuple'||n.t==='list'){n.it.forEach(x=>vTgt(x,ln));return;}
  sE(ln);}
 function pTL(){
  const it=[pPost()];
  while(aOp(',')){nx();if(aNm('in'))break;it.push(pPost());}
  const nd=it.length===1?it[0]:{t:'tuple',it:it,ln:it[0].ln};
  vTgt(nd,nd.ln);return nd;}
 const PREC={or:1,and:2,'==':4,'!=':4,'<':4,'<=':4,'>':4,'>=':4,'|':5,'^':6,'&':7,'<<':8,'>>':8,'+':9,'-':9,'*':10,'/':10,'//':10,'%':10,'@':10,'**':11};
 function pE(minP){
  minP=minP||0;
  if(aNm('lambda'))uS(cu().ln,'lambda');
  let l;
  if(aNm('not')&&minP<=3){const o=nx();l={t:'not',ex:pE(3),ln:o.ln};}
  else l=pUn();
  for(;;){
   const t=cu();let op=null,pr=0;
   if(t.t==='NAME'&&(t.v==='or'||t.v==='and')){op=t.v;pr=PREC[op];}
   else if(t.t==='NAME'&&t.v==='in'){op='in';pr=4;}
   else if(t.t==='NAME'&&t.v==='not'&&(tk[p+1]||tk[p]).t==='NAME'&&(tk[p+1]||tk[p]).v==='in'){op='not in';pr=4;}
   else if(t.t==='OP'&&PREC[t.v]!==undefined){op=t.v;pr=PREC[op];}
   if(!op||pr<minP)break;
   if(pr===4){
    const ops=[op],rs=[];let f1=l;
    for(;;){
     nx();if(op==='not in')nx();
     rs.push(pE(5));
     const t2=cu();let op2=null;
     if(t2.t==='OP'&&'== != < <= > >='.split(' ').indexOf(t2.v)>=0)op2=t2.v;
     else if(t2.t==='NAME'&&t2.v==='in')op2='in';
     else if(t2.t==='NAME'&&t2.v==='not'&&(tk[p+1]||tk[p]).t==='NAME'&&(tk[p+1]||tk[p]).v==='in')op2='not in';
     if(!op2)break;
     op=op2;ops.push(op);}
    l={t:'compare',f1:f1,ops:ops,rs:rs,ln:f1.ln};
    continue;}
   nx();
   const r=pE(op==='**'?pr:pr+1);
   l=op==='or'||op==='and'?{t:'logic',op:op,left:l,right:r,ln:t.ln}:{t:'bin',op:op,left:l,right:r,ln:t.ln};}
  if(minP<=0&&aNm('if')){
   nx();const cond=pE(0);
   if(!aNm('else'))sE(cu().ln);
   nx();l={t:'cond',a:l,c:cond,e:pE(0),ln:l.ln};}
  return l;}
 function pUn(){
  const t=cu();
  if(t.t==='OP'&&'+-~'.indexOf(t.v)>=0){nx();return{t:'unary',op:t.v,ex:pE(11),ln:t.ln};}
  return pPw();}
 function pPw(){
  const l=pPost();
  if(aOp('**')){const o=nx();return{t:'bin',op:'**',left:l,right:pE(11),ln:o.ln};}
  return l;}
 function pPost(){
  let nd=pPrim();
  for(;;){
   if(aOp('(')){nd=pCall(nd);continue;}
   if(aOp('[')){nd=pSub(nd);continue;}
   if(aOp('.')){nx();const nt=cu();if(nt.t!=='NAME')sE(nt.ln);nx();nd={t:'attr',ob:nd,nm:nt.v,ln:nt.ln};continue;}
   break;}
  return nd;}
 function pCall(cal){
  nx();const pts=[];
  while(!aOp(')')){
   if(aEOF())sE(cu().ln);
   if(cu().t==='NAME'&&!HKW.has(cu().v)&&(tk[p+1]||tk[p]).t==='OP'&&(tk[p+1]||tk[p]).v==='='){
    const kt=nx();nx();pts.push({kd:'kw',nm:kt.v,ex:pE(),ln:kt.ln});}
   else pts.push({kd:'pos',ex:pE(),ln:cal.ln});
   if(aOp(',')){nx();continue;}
   break;}
  expO(')');
  return{t:'call',cal:cal,pts:pts,ln:cal.ln};}
 function pSub(ob){
  nx();const dm=[];
  for(;;){
   if(aOp(':')||aOp(']')||aOp(','))dm.push(pSlc(null,ob.ln));
   else{const e=pE();dm.push(aOp(':')?pSlc(e,ob.ln):e);}
   if(aOp(',')){nx();if(aOp(']'))break;continue;}
   break;}
  if(!aOp(']'))sE(cu().ln);
  nx();
  return{t:'subscript',ob:ob,dm:dm,ln:ob.ln};}
 function pSlc(st,ln){
  expO(':');let sp=null,stp=null;
  if(!aOp(':')&&!aOp(',')&&!aOp(']'))sp=pE();
  if(aOp(':')){nx();if(!aOp(',')&&!aOp(']'))stp=pE();}
  return{t:'slice',sa:st,sp:sp,stp:stp,ln:ln};}
 function pItems(end){
 const it=[];let hadC=false;
 while(!aOp(end)){
  it.push(pE());
  if(aNm('for'))uS(cu().ln,'内包表記');
  if(aOp(',')){hadC=true;nx();continue;}
  break;}
 return{it:it,hadC:hadC};}
function pPrim(){
  const t=cu();
  if(t.t==='NUM'){nx();return{t:'num',raw:t.v,ln:t.ln};}
  if(t.t==='STR'||t.t==='FSTR'){
   nx();
   return t.t==='STR'?{t:'str',vl:t.v.vl,by:t.v.by,ln:t.ln}:{t:'fstr',pts:t.v.pts,ln:t.ln};}
  if(t.t==='NAME'){
   if(t.v==='True'){nx();return{t:'const',vl:true,ln:t.ln};}
   if(t.v==='False'){nx();return{t:'const',vl:false,ln:t.ln};}
   if(t.v==='None'){nx();return{t:'const',vl:null,ln:t.ln};}
   if(t.v==='lambda'||t.v==='yield'||t.v==='await')uS(t.ln,t.v);
   if(HKW.has(t.v))sE(t.ln);
   nx();return{t:'name',nm:t.v,ln:t.ln};}
  if(aOp('(')){
   const op2=nx();
   if(aOp(')')){nx();return{t:'tuple',it:[],ln:op2.ln};}
   const r=pItems(')');
   expO(')');
   return r.it.length===1&&!r.hadC&&r.it[0].t!=='star'?r.it[0]:{t:'tuple',it:r.it,ln:op2.ln};}
  if(aOp('[')){
   const op2=nx(),r=pItems(']');
   expO(']');return{t:'list',it:r.it,ln:op2.ln};}
  if(aOp('{')){
   const op2=nx();
   if(aOp('}')){nx();return{t:'dict',prs:[],ln:op2.ln};}
   const prs=[];
   for(;;){
    const k=pE();
    if(!aOp(':'))sE(cu().ln);
    nx();prs.push({k:k,vl:pE(),ln:k.ln});
    if(aNm('for'))uS(cu().ln,'内包表記');
    if(aOp(',')){nx();if(aOp('}'))break;continue;}
    break;}
   expO('}');
   return{t:'dict',prs:prs,ln:op2.ln};}
  sE(t.ln);}
 return{pMod:pMod,pE:pE};}
const DONE={done:true},NOARG={noarg:true};
const UNSB=new Set('type open set tuple frozenset bytes bytearray map filter hasattr getattr setattr delattr callable repr ascii format divmod pow'.split(' '));
function mEnv(pa,lo){return{vs:new Map(),pa:pa,lo:lo||null};}
function visV(en){
 const ou={};for(const pair of en.vs)ou[pair[0]]=pRep(pair[1]);
 return ou;}
function emT(c,en,ln){
 if(c.tr.length<c.mT)c.tr.push({line:ln,vars:visV(en),out:c.ou,call:null});}
function lkN(en,nm,ln){
 for(let e=en;e;e=e.pa){
  if(e.lo&&e.lo.has(nm)&&!e.vs.has(nm))
   fail('UnboundLocalError',ln,'「'+nm+'」は値を入れる前に使われています');
  if(e.vs.has(nm))return e.vs.get(nm);}
 if(BINS.has(nm))return BINS.get(nm);
 if(UNSB.has(nm))uS(ln,nm);
 fail('NameError',ln,'「'+nm+'」はまだ定義されていません','name is not defined');}

function iterO(v,l){
 if(Array.isArray(v)){let i=0;return{t:5,fn:()=>i<v.length?v[i++]:DONE};}
 if(typeof v==='string'){const a=cs(v);let i=0;return{t:5,fn:()=>i<a.length?a[i++]:DONE};}
 if(v instanceof Dict){const mit=v.values()[Symbol.iterator]();return{t:5,fn:()=>{const n=mit.next();return n.done?DONE:n.value[0];}};}
 tE(l);}
function toL(v,l){
 if(Array.isArray(v))return v.slice();
 const it=iterO(v,l),ou=[];
 for(;;){const n=it.fn();if(n===DONE)break;ou.push(n);}
 return ou;}
function binO(op,a,b,l){
 if(op==='&'||op==='|'||op==='^'||op==='<<'||op==='>>'||op==='@')uS(l,op);
 if(op==='*'){
  const seq=typeof a==='string'||Array.isArray(a)?a:(typeof b==='string'||Array.isArray(b)?b:null);
  if(seq){
   const cnt=seq===a?b:a;
   if(typeof cnt!=='number'&&typeof cnt!=='boolean')tE(l);
   const n=Math.max(0,intOf(cnt,l));
   if(typeof seq==='string')return seq.repeat(n);
   const ou=[];
   for(let i=0;i<n;i++)for(const x of seq)ou.push(x);
   return seq.tup?mkT(ou):ou;}}
 if(op==='+'){
  if(isNL(a)&&isNL(b))return isF(a)||isF(b)?mF(rv(a)+rv(b)):mInt(rv(a)+rv(b),l);
  if(typeof a==='string'&&typeof b==='string')return a+b;
  if(Array.isArray(a)&&Array.isArray(b)){
   if(!!a.tup!==!!b.tup)tE(l);
   const r=a.concat(b);return a.tup?mkT(r):r;}
  tE(l);}
 if(op==='%'&&typeof a==='string')uS(l,'% 書式');
 if(!isNL(a)||!isNL(b))tE(l);
 const x=rv(a),y=rv(b),xf=isF(a),yf=isF(b);
 if(op==='-')return xf||yf?mF(x-y):mInt(x-y,l);
 if(op==='*')return xf||yf?mF(x*y):mInt(x*y,l);
 if(op==='/'){if(y===0)fail('ZeroDivisionError',l);return mF(x/y);}
 if(op==='//'||op==='%'){
  if(y===0)fail('ZeroDivisionError',l);
  if(!xf&&!yf){let r=x%y;if(r!==0&&(r<0)!==(y<0))r+=y;return mInt(op==='%'?r:(x-r)/y,l);}
  let r=x%y;if(r!==0&&(r<0)!==(y<0))r+=y;
  return mF(op==='%'?r:(x-r)/y);}
 if(op==='**'){
  if(!xf&&!yf){
   if(y<0){if(x===0)fail('ZeroDivisionError',l);return mF(Math.pow(x,y));}
   if(x===0)return y===0?1:0;
   if(x===1)return 1;
   if(x===-1)return y%2===0?1:-1;
   let res=1;for(let i=0;i<y;i++){res*=x;if(!Number.isSafeInteger(res))fail('OverflowError',l);}
   return res;}
  if(x===0&&y<0)fail('ZeroDivisionError',l);
  const res=Math.pow(x,y);
  if(Number.isNaN(res)&&x<0)uS(l,'負の数の分数乗');
  if(!Number.isFinite(res)&&Number.isFinite(x)&&Number.isFinite(y)&&x!==0)fail('OverflowError',l);
  return mF(res);}
 tE(l);}
function getSl(ob,sl,l){
 let cc=null,len=0;
 if(typeof ob==='string'){cc=cs(ob);len=cc.length;}
 else if(Array.isArray(ob)){cc=ob;len=ob.length;}
 else{tE(l);return null;}
 const stp=sl.stp===null?1:sl.stp;
 if(stp===0)vE(l,'スライスの歩幅は0です。');
 const low=stp>0?0:-1,up=stp>0?len:len-1;
 function adj(v,def){if(v===null)return def;if(v<0){v+=len;if(v<low)v=low;}else if(v>up)v=up;return v;}
 const sta=adj(sl.sa,stp>0?0:len-1),sto=adj(sl.sp,stp>0?len:-1),ou=[];
 for(let i=sta;stp>0?i<sto:i>sto;i+=stp)ou.push(cc[i]);
 if(typeof ob==='string')return ou.join('');
 return ob.tup?mkT(ou):ou;}
function getIx(ob,idx,l){
 if(typeof ob==='string'||Array.isArray(ob)){
  const iv=intOf(idx,l);
  const len=typeof ob==='string'?cLen(ob):ob.length;
  let i2=iv;if(i2<0)i2+=len;
  if(i2<0||i2>=len)iE(l);
  return typeof ob==='string'?cs(ob)[i2]:ob[i2];}
 if(ob instanceof Dict){
  const cur=dGetE(ob,idx,l);
  if(cur===NOARG)fail('KeyError',l,pRep(idx)+' というキーはありません');
  return cur;}
 tE(l);}
function dmV(nd,en,c){
 const dm=nd.dm;
 if(dm.length===1&&dm[0].t==='slice'){
  const sl=dm[0];
  function one(n){if(n===null)return null;const v=rx(n,en,c);return v===null?null:intOf(v,nd.ln);}
  return{sl:{sa:one(sl.sa),sp:one(sl.sp),stp:one(sl.stp)}};}
 if(dm.some(d=>d.t==='slice'))uS(nd.ln,'スライス');
 if(dm.length===1)return{idx:rx(dm[0],en,c)};
 return{idx:mkT(dm.map(d=>rx(d,en,c)))};}
function asgR(ob,ev,vl,l){
 if(ev.sl)tE(l);
 const idx=ev.idx;
 if(Array.isArray(ob)){
  if(ob.tup)tE(l);
  let i2=intOf(idx,l);if(i2<0)i2+=ob.length;
  if(i2<0||i2>=ob.length)iE(l);
  ob[i2]=vl;return;}
 if(ob instanceof Dict){dSet(ob,idx,vl,l);return;}
 tE(l);}
function bindT(t,vl,en,c,l){
 if(t.t==='name'){en.vs.set(t.nm,vl);return;}
 if(t.t==='tuple'||t.t==='list'){
  const el=toL(vl,l);
  if(el.length!==t.it.length)vE(l,el.length>t.it.length?'値が多すぎます':'値が足りません');
  t.it.forEach((it,i)=>bindT(it,el[i],en,c,l));return;}
 if(t.t==='subscript'){
  const ob=rx(t.ob,en,c);
  asgR(ob,dmV(t,en,c),vl,l);return;}
 if(t.t==='attr')uS(l,'属性への代入');
 sE(l);}
function cmpAug(op,old,rt,l){
 if(Array.isArray(old)&&!old.tup&&op==='+'){
  for(const v of toL(rt,l))old.push(v);
  return{vl:old,mut:true};}
 if(Array.isArray(old)&&!old.tup&&op==='*'){
  const n=intOf(rt,l),snap=old.slice();
  if(n<=0)old.length=0;else for(let i=1;i<n;i++)for(const x of snap)old.push(x);
  return{vl:old,mut:true};}
 return{vl:binO(op,old,rt,l),mut:false};}
function callV(cal,ar,kw,c,l){
 if(cal&&cal.t===2)return callF(cal,ar,kw,c,l);
 if(cal&&cal.t===3)return cal.fn(c,ar,kw,l);
 if(cal&&cal.t===4)return callM(cal,ar,kw,c,l);
 tE(l,'呼べません');}
function callF(fn,ar,kw,c,l){
 if(c.cd>=1000)fail('RecursionError',l);
 const en=mEnv(fn.en,fn.lo);
 const vals=new Array(fn.pa.length).fill(NOARG);
 if(ar.length>fn.pa.length)tE(l,'引数が多すぎます');
 ar.forEach((v,i)=>{vals[i]=v;});
 for(const pair of kw){
  const idx=fn.pa.findIndex(p=>p.nm===pair[0]);
  if(idx<0)tE(l,'「'+pair[0]+'」という引数はありません');
  if(vals[idx]!==NOARG)tE(l,'引数が重なっています');
  vals[idx]=pair[1];}
 fn.pa.forEach((prm,i)=>{
  if(vals[i]!==NOARG)en.vs.set(prm.nm,vals[i]);
  else if(prm.hdf)en.vs.set(prm.nm,prm.vl);
  else tE(l,'引数が足りません');});
 c.cd++;
 try{rB(fn.bo,en,c);}
 catch(e){c.cd--;if(e instanceof Ret)return e.vl;throw e;}
 c.cd--;return null;}
function rB(bo,en,c){for(const s of bo)rS(s,en,c);}
function rS(s,en,c){
 c.ln=s.ln;c.st++;if(c.st>c.mS)fail('RuntimeError',s.ln,'回数が多すぎます。無限ループかもしれません');
 const tr=s.t==='expr'||s.t==='assign'||s.t==='aug'||s.t==='return'||s.t==='break'||s.t==='continue'||s.t==='pass'||s.t==='def'||s.t==='assert'||s.t==='import'||s.t==='fromimport';
 try{rSI(s,en,c);}
 catch(e){if(tr)emT(c,en,s.ln);throw e;}
 if(tr)emT(c,en,s.ln);}
function runLp(next,bo,en,c){
 for(;;){
  if(!next())break;
  try{rB(bo,en,c);}
  catch(e){if(e instanceof Brk)break;if(e instanceof Cont)continue;throw e;}}}
function rSI(s,en,c){
 switch(s.t){
 case'expr':rx(s.vl,en,c);return;
 case'pass':return;
  case'assert':{if(!tru(rx(s.ex,en,c))){let m='';if(s.ms){const mv=rx(s.ms,en,c);m=typeof mv==='string'?mv:pRep(mv);}fail('AssertionError',s.ln,m);}return;}
  case'import':{for(const md of s.mods){if(md.parts.length===1&&md.parts[0]==='math')en.vs.set(md.alias||'math',MATHMOD);else fail('ModuleNotFoundError',s.ln,"No module named '"+md.parts.join('.')+"'");}return;}
  case'fromimport':{if(s.mod.length!==1||s.mod[0]!=='math')fail('ModuleNotFoundError',s.ln,"No module named '"+s.mod.join('.')+"'");for(const it of s.names){if(it.star){for(const kv of MATHMOD.at)if(kv[0][0]!=='_')en.vs.set(kv[0],kv[1]);}else{if(!MATHMOD.at.has(it.nm))fail('ImportError',s.ln,"cannot import name '"+it.nm+"' from 'math'");en.vs.set(it.alias||it.nm,MATHMOD.at.get(it.nm));}}return;}
 case'break':throw new Brk();
 case'continue':throw new Cont();
 case'return':throw new Ret(s.vl?rx(s.vl,en,c):null);
 case'assign':{
  const vl=rx(s.vl,en,c);
  for(const ls of s.tgs){
   if(ls.it.length===1&&!ls.tup)bindT(ls.it[0],vl,en,c,s.ln);
   else bindT({t:'tuple',it:ls.it,ln:s.ln},vl,en,c,s.ln);}
  return;}
 case'aug':{
  if(s.tg.t==='attr')uS(s.ln,'属性への代入');
  if(s.tg.t==='name'){
   const old=lkN(en,s.tg.nm,s.ln);
   const r=cmpAug(s.op,old,rx(s.vl,en,c),s.ln);
   if(!r.mut)en.vs.set(s.tg.nm,r.vl);
   return;}
  if(s.tg.t==='subscript'){
   const ob=rx(s.tg.ob,en,c),ev=dmV(s.tg,en,c);
   const old=ev.sl?getSl(ob,ev.sl,s.ln):getIx(ob,ev.idx,s.ln);
   const r=cmpAug(s.op,old,rx(s.vl,en,c),s.ln);
   asgR(ob,ev,r.vl,s.ln);
   return;}
  uS(s.ln);}
 case'def':{
  const pa=s.pa.map(p=>({nm:p.nm,hdf:p.hdf,vl:p.hdf?rx(p.df,en,c):null}));
  const lou=new Set(pa.map(x=>x.nm));
  function tg(n){
   if(!n)return;
   if(n.t==='name')lou.add(n.nm);
   else if(n.t==='tuple'||n.t==='list')n.it.forEach(x=>tg(x));}
  function wk(n){
   if(!n||typeof n!=='object')return;
   if(Array.isArray(n)){n.forEach(wk);return;}
   if(n.t==='def'){lou.add(n.nm);return;}
   if(n.t==='assign')n.tgs.forEach(l=>l.it.forEach(tg));
   if(n.t==='aug'&&n.tg.t==='name')lou.add(n.tg.nm);
   if(n.t==='for')tg(n.tg);
   for(const k of Object.keys(n))if(k!=='t')wk(n[k]);}
  wk(s.bo);
  en.vs.set(s.nm,{t:2,nm:s.nm,pa:pa,bo:s.bo,en:en,lo:lou});
  return;}
 case'if':{
  for(const br of s.br){
   c.ln=br.ln;
   if(tru(rx(br.te,en,c))){rB(br.bo,en,c);return;}}
  if(s.elB)rB(s.elB,en,c);
  return;}
 case'while':{
  runLp(()=>tru(rx(s.te,en,c)),s.bo,en,c);
  return;}
 case'for':{
  const it=iterO(rx(s.ir,en,c),s.ln);
  runLp(()=>{const nxt=it.fn();if(nxt===DONE)return false;bindT(s.tg,nxt,en,c,s.ln);return true;},s.bo,en,c);
  return;}
 case'try':{
  const cd=c.cd;
  try{rB(s.bo,en,c);}
  catch(e){
   c.cd=cd;
   if(e instanceof RangeError)e=new PyErr('RecursionError',s.ln,JPM.RecursionError);
   if(!(e instanceof PyErr))throw e;
   let hd=null;
   for(const h of s.hnd)if(h.tn===null||exMatch(h.tn.nm,e.type)){hd=h;break;}
   if(!hd)throw e;
   rB(hd.bo,en,c);}
  return;}
 }}
function contV(lft,rt,l){
 if(typeof rt==='string'){
  if(typeof lft!=='string')tE(l);
  return rt.indexOf(lft)>=0;}
 if(Array.isArray(rt))return rt.some(x=>eqI(x,lft));
 if(rt instanceof Dict)return rt.has(encK(lft,l));
 tE(l);}
function rx(nd,en,c){
 if(nd.ln)c.ln=nd.ln;
 switch(nd.t){
 case'const':return nd.vl;
 case'num':{
  const raw=nd.raw;
  if(raw[raw.length-1]==='j')uS(nd.ln,'虚数');
  const cl=raw.replace(/_/g,'');
  if(/^0[xXbBoO]/.test(cl)){const v=Number(cl);if(!Number.isSafeInteger(v))fail('OverflowError',nd.ln);return v;}
  if(/[.eE]/.test(cl))return mF(Number(cl));
  const v=Number(cl);
  if(!Number.isSafeInteger(v))fail('OverflowError',nd.ln);
  return v;}
 case'str':if(nd.by)uS(nd.ln,'バイト文字列');return nd.vl;
 case'fstr':{let ou='';
  for(const pt of nd.pts){
   if(pt.lit!==undefined){ou+=pt.lit;continue;}
   const v=rx(mp(tk(pt.es,pt.ln,true)).pE(),en,c);
   ou+=pt.sc!==null?fVal(v,pt.sc,pt.ln):pStr(v);}
  return ou;}
 case'name':return lkN(en,nd.nm,nd.ln);
 case'list':case'tuple':{
  const it=[];
  for(const el of nd.it){
   it.push(rx(el,en,c));}
  return nd.t==='list'?it:mkT(it);}
 case'dict':{
  const d=new Dict();
  for(const pr of nd.prs){
   dSet(d,rx(pr.k,en,c),rx(pr.vl,en,c),nd.ln);}
  return d;}
 case'unary':{
  if(nd.op==='~'){rx(nd.ex,en,c);uS(nd.ln,'~');}
  const v=rx(nd.ex,en,c);
  if(!isNL(v))tE(nd.ln);
  if(nd.op==='+')return isF(v)?mF(rv(v)):mInt(rv(v),nd.ln);
  return isF(v)?mF(-rv(v)):mInt(-rv(v),nd.ln);}
 case'not':return!tru(rx(nd.ex,en,c));
 case'cond':return tru(rx(nd.c,en,c))?rx(nd.a,en,c):rx(nd.e,en,c);
 case'logic':{
  const l=rx(nd.left,en,c);
  if(nd.op==='and')return tru(l)?rx(nd.right,en,c):l;
  return tru(l)?l:rx(nd.right,en,c);}
 case'bin':return binO(nd.op,rx(nd.left,en,c),rx(nd.right,en,c),nd.ln);
 case'compare':{
  let prv=rx(nd.f1,en,c);
  for(let i=0;i<nd.ops.length;i++){
   const op=nd.ops[i],cv=rx(nd.rs[i],en,c);let res;
   if(op==='in')res=contV(prv,cv,nd.ln);
   else if(op==='not in')res=!contV(prv,cv,nd.ln);
   else res=cmpO(op,prv,cv,nd.ln);
   if(!res)return false;
   prv=cv;}
  return true;}
 case'attr':{
  const ob=rx(nd.ob,en,c),nm=nd.nm,l=nd.ln;
  const cat=typeof ob==='string'?'s':Array.isArray(ob)?(ob.tup?'t':'l'):ob instanceof Dict?'d':null;
  if(cat==='s'||cat==='l'||cat==='d'){
   const ok=cat==='s'?SOK:cat==='l'?LOK:DOK;
   if(ok.has(nm))return{t:4,ob:ob,nm:nm};
   const uns=cat==='s'?SUNS:cat==='l'?LUNS:DUNS;
   if(uns.has(nm))uS(l,'.'+nm);
   fail('AttributeError',l);}
  if(cat==='t'){
   if(nm==='count'||nm==='index')uS(l,'.'+nm);
   fail('AttributeError',l);}
  if(isNL(ob)){
   if('real imag numerator denominator bit_length to_bytes as_integer_ratio is_integer conjugate'.split(' ').indexOf(nm)>=0)uS(l,'.'+nm);
   fail('AttributeError',l);}
  if(ob&&ob.t===10){if(ob.at.has(nm))return ob.at.get(nm);fail('AttributeError',l);}
   if(ob&&typeof ob==='object'&&ob.t!==undefined&&nm.slice(0,2)==='__')uS(l,'.'+nm);
  fail('AttributeError',l);}
 case'subscript':{
  const ob=rx(nd.ob,en,c),ev=dmV(nd,en,c);
  return ev.sl?getSl(ob,ev.sl,nd.ln):getIx(ob,ev.idx,nd.ln);}
 case'call':{
  const cal=rx(nd.cal,en,c),ar=[],kw=[];
  for(const pt of nd.pts){
   if(pt.kd==='pos')ar.push(rx(pt.ex,en,c));
   else if(pt.kd==='kw')kw.push([pt.nm,rx(pt.ex,en,c)]);}
  return callV(cal,ar,kw,c,nd.ln);}
 case'slice':uS(nd.ln,'スライス');
 }
 sE(nd.ln);}
const SOK=new Set('upper lower strip split join replace find count startswith endswith isdigit'.split(' '));
const SUNS=new Set('format center isalnum ljust lstrip rjust rsplit rstrip title zfill'.split(' '));
const LOK=new Set('append pop insert remove sort reverse index count'.split(' '));
const LUNS=new Set('copy extend clear'.split(' '));
const DOK=new Set('get keys values items pop'.split(' '));
const DUNS=new Set('clear copy fromkeys setdefault update'.split(' '));
function kwM(kw,l){
 const m=new Map();
 for(const pr of kw){if(m.has(pr[0]))tE(l,'引数が重なっています');m.set(pr[0],pr[1]);}
 return m;}
function bindS(ar,kw,ps,df,l){
 if(ar.length>ps.length)tE(l,'引数が多すぎます');
 const km=kwM(kw,l),vals=ps.map((p,i)=>i<ar.length?ar[i]:NOARG);
 for(const en of km){
  const idx=ps.indexOf(en[0]);
  if(idx<0)tE(l,'「'+en[0]+'」という引数はありません');
  if(vals[idx]!==NOARG)tE(l,'引数が重なっています');
  vals[idx]=en[1];}
 ps.forEach((p,i)=>{
  if(vals[i]===NOARG){
   if(df&&i in df)vals[i]=df[i];
   else tE(l,'引数が足りません');}});
 return vals;}
function cpSl(s,a,b){return cs(s).slice(a,b).join('');}
function cpFd(s,sub,a,b){
 const seg=cpSl(s,a,b),i=seg.indexOf(sub);
 return i<0?-1:a+cLen(seg.slice(0,i));}
function bV(v,len,def,l){
 let x=v===NOARG||v===null?def:intOf(v,l);
 if(x<0)x+=len;if(x<0)x=0;if(x>len)x=len;return x;}
function callM(m,ar,kw,c,l){
 if(typeof m.ob==='string')return strM(m.ob,m.nm,ar,kw,l);
 if(Array.isArray(m.ob))return listM(m.ob,m.nm,ar,kw,c,l);
 if(m.ob instanceof Dict)return dictM(m.ob,m.nm,ar,kw,l);
 uS(l,'.'+m.nm);}
function strM(s,n,ar,kw,l){
 const noA=()=>{if(ar.length||kw.length)tE(l);};
 if(n==='upper'){noA();return s.toUpperCase();}
 if(n==='lower'){noA();return s.toLowerCase();}
 if(n==='strip'){
  bindS(ar,kw,[],{},l);
  return s.replace(/^[\s\x1c-\x1f\x85]+|[\s\x1c-\x1f\x85]+$/g,'');}
 if(n==='split'){
  const v=bindS(ar,kw,['sep'],{0:null},l);
  const sep=v[0];
  if(sep!==null&&typeof sep!=='string')tE(l);
  if(sep===null){
   const toks=[...s.matchAll(/[^\s\x1c-\x1f\x85]+/g)];
   return toks.map(m=>m[0]);}
  if(sep==='')vE(l,'区切りが空です');
  return s.split(sep);}
 if(n==='join'){
  const v=bindS(ar,kw,['it'],{},l),vals=toL(v[0],l);
  for(const x of vals)if(typeof x!=='string')tE(l);
  return vals.join(s);}
 if(n==='replace'){
  const v=bindS(ar,kw,['old','new'],{},l);
  if(typeof v[0]!=='string'||typeof v[1]!=='string')tE(l);
  const old=v[0],nw=v[1];
  if(old===''){
   const a=cs(s),na=cs(nw),ou=[];
   for(let i=0;i<=a.length;i++){
    ou.push(...na);
    if(i<a.length)ou.push(a[i]);}
   return ou.join('');}
  return s.split(old).join(nw);}
 if(n==='find'||n==='count'||n==='startswith'||n==='endswith'){
  const isF2=n==='find'||n==='count';
  const v=bindS(ar,kw,[isF2?'sub':'prefix','start','end'],{1:NOARG,2:NOARG},l);
  const len=cLen(s),sta=bV(v[1],len,0,l),en=bV(v[2],len,len,l);
  const seg=cpSl(s,sta,Math.max(sta,en));
  const one=pat=>{
   if(typeof pat!=='string')tE(l);
   if(n==='find')return pat===''?sta<=en?sta:-1:cpFd(s,pat,sta,en);
   if(n==='count'){
    if(pat==='')return cs(seg).length+1;
    let cc=0,at=0;
    while(true){const i=seg.indexOf(pat,at);if(i<0)break;cc++;at=i+pat.length;}
    return cc;}
   return n==='startswith'?seg.startsWith(pat):seg.endsWith(pat);};
  const arg=v[0];
  if(typeof arg==='string')return isF2?mInt(one(arg),l):one(arg);
  if(Array.isArray(arg)&&arg.tup&&!isF2){for(const x of arg)if(one(x))return true;return false;}
  tE(l);}
 if(n==='isdigit'){noA();return /^[\d\p{Nd}]+$/u.test(s);}
 uS(l,'.'+n);}
function sortV(a,keyV,rev,c,l){
 const en=a.map((v,i)=>({v:v,k:keyV===null?v:callV(keyV,[v],[],c,l),i:i}));
 en.sort((x,y)=>{const cc=pCmp(x.k,y.k,l);return cc!==0?(rev?-cc:cc):x.i-y.i;});
 return en.map(e=>e.v);}
function listM(ls,n,ar,kw,c,l){
 if(n==='append'){ls.push(bindS(ar,kw,['x'],{},l)[0]);return null;}
 if(n==='pop'){
  const v=bindS(ar,kw,['index'],{0:-1},l);
  if(!ls.length)iE(l,'空のリストです');
  let i=intOf(v[0],l);if(i<0)i+=ls.length;
  if(i<0||i>=ls.length)iE(l);
  return ls.splice(i,1)[0];}
 if(n==='insert'){
  const v=bindS(ar,kw,['index','x'],{},l);
  let i=intOf(v[0],l);if(i<0)i+=ls.length;i=Math.max(0,Math.min(ls.length,i));
  ls.splice(i,0,v[1]);return null;}
 if(n==='remove'){
  const v=bindS(ar,kw,['x'],{},l);
  const i=ls.findIndex(x=>eqI(x,v[0]));
  if(i<0)vE(l,pRep(v[0])+' はありません');
  ls.splice(i,1);return null;}
 if(n==='sort'){
  if(ar.length)tE(l);
  const km=kwM(kw,l);let rev=false,keyV=null;
  for(const en of km){
   if(en[0]==='reverse')rev=tru(en[1]);else if(en[0]==='key')keyV=en[1];else tE(l);}
  const sorted=sortV(ls,keyV,rev,c,l);
  ls.length=0;for(const x of sorted)ls.push(x);return null;}
 if(n==='reverse'){if(ar.length||kw.length)tE(l);ls.reverse();return null;}
 if(n==='index'||n==='count'){
  const v=bindS(ar,kw,['x'],{},l);
  if(n==='count')return mInt(ls.filter(x=>eqI(x,v[0])).length,l);
  const i=ls.findIndex(x=>eqI(x,v[0]));
  if(i<0)vE(l,pRep(v[0])+' はありません');
  return mInt(i,l);}
 uS(l,'.'+n);}
function dictM(d,n,ar,kw,l){
 if(n==='get'){
  const v=bindS(ar,kw,['key','default'],{1:null},l);
  const cur=dGetE(d,v[0],l);
  return cur===NOARG?v[1]:cur;}
 if(n==='keys'||n==='values'||n==='items'){
  if(ar.length||kw.length)tE(l);
  const prs=[...d.values()];
  return n==='keys'?prs.map(p=>p[0]):n==='values'?prs.map(p=>p[1]):prs.map(p=>mkT([p[0],p[1]]));}
 if(n==='pop'){
  if(kw.length||ar.length<1||ar.length>2)tE(l);
  const e=encK(ar[0],l);
  if(d.has(e)){const cur=d.get(e);d.delete(e);return cur[1];}
  if(ar.length===2)return ar[1];
  fail('KeyError',l,pRep(ar[0])+' というキーはありません');}
 uS(l,'.'+n);}
const BINS=new Map();

function defB(nm,fn){BINS.set(nm,{t:3,nm:nm,fn:fn});}
const MATHMOD={t:10,nm:'math',at:new Map()};
function defM(nm,v){MATHMOD.at.set(nm,v);}
function mathF(nm,fn){MATHMOD.at.set(nm,{t:3,nm:'math.'+nm,fn:fn});}
function numA(v,l){if(!isNL(v))tE(l);return rv(v);}
defM('pi',mF(Math.PI));defM('e',mF(Math.E));defM('tau',mF(Math.PI*2));
mathF('sqrt',(c,ar,kw,l)=>{const x=numA(bindS(ar,kw,['x'],{},l)[0],l);if(x<0)vE(l,'負の数の平方根は定義されていません');return mF(Math.sqrt(x));});
mathF('floor',(c,ar,kw,l)=>mInt(Math.floor(numA(bindS(ar,kw,['x'],{},l)[0],l)),l));
mathF('ceil',(c,ar,kw,l)=>mInt(Math.ceil(numA(bindS(ar,kw,['x'],{},l)[0],l)),l));
mathF('fabs',(c,ar,kw,l)=>mF(Math.abs(numA(bindS(ar,kw,['x'],{},l)[0],l))));
mathF('pow',(c,ar,kw,l)=>{const v=bindS(ar,kw,['x','y'],{},l),r=Math.pow(numA(v[0],l),numA(v[1],l));if(Number.isNaN(r)||(v[0]!==null&&numA(v[0],l)===0&&numA(v[1],l)<0))vE(l);if(!Number.isFinite(r))fail('OverflowError',l);return mF(r);});
mathF('sin',(c,ar,kw,l)=>mF(Math.sin(numA(bindS(ar,kw,['x'],{},l)[0],l))));
mathF('cos',(c,ar,kw,l)=>mF(Math.cos(numA(bindS(ar,kw,['x'],{},l)[0],l))));
mathF('tan',(c,ar,kw,l)=>mF(Math.tan(numA(bindS(ar,kw,['x'],{},l)[0],l))));
mathF('log',(c,ar,kw,l)=>{const v=bindS(ar,kw,['x','base'],{1:NOARG},l),x=numA(v[0],l);if(x<=0)vE(l,'0以下の数の対数は定義されていません');let r;if(v[1]===NOARG)r=Math.log(x);else{const b=numA(v[1],l);if(b<=0||b===1)vE(l);r=Math.log(x)/Math.log(b);}return mF(r);});
mathF('exp',(c,ar,kw,l)=>{const r=Math.exp(numA(bindS(ar,kw,['x'],{},l)[0],l));if(!Number.isFinite(r))fail('OverflowError',l);return mF(r);});
mathF('radians',(c,ar,kw,l)=>mF(numA(bindS(ar,kw,['x'],{},l)[0],l)*(Math.PI/180)));
mathF('degrees',(c,ar,kw,l)=>mF(numA(bindS(ar,kw,['x'],{},l)[0],l)*(180/Math.PI)));
mathF('gcd',(c,ar,kw,l)=>{const v=bindS(ar,kw,['a','b'],{},l);let a=Math.abs(intOf(v[0],l)),b=Math.abs(intOf(v[1],l));while(b){const t=a%b;a=b;b=t;}return mInt(a,l);});
mathF('isfinite',(c,ar,kw,l)=>Number.isFinite(numA(bindS(ar,kw,['x'],{},l)[0],l)));
mathF('isnan',(c,ar,kw,l)=>Number.isNaN(numA(bindS(ar,kw,['x'],{},l)[0],l)));
defB('print',(c,ar,kw,l)=>{
 const km=kwM(kw,l);let sep=' ',end='\n';
 for(const en of km){
  if(en[0]==='sep'){if(typeof en[1]!=='string')tE(l);sep=en[1];}
  else if(en[0]==='end'){if(typeof en[1]!=='string')tE(l);end=en[1];}
  else tE(l,'「'+en[0]+'」という引数はありません');}
 const tx=ar.map(x=>pStr(x)).join(sep)+end;c.ou+=tx;c.pr+=tx;return null;});
defB('len',(c,ar,kw,l)=>{
 const o=bindS(ar,kw,['obj'],{},l)[0];
 if(typeof o==='string')return mInt(cLen(o),l);
 if(Array.isArray(o))return mInt(o.length,l);
 if(o instanceof Dict)return mInt(o.size,l);
 tE(l);});
defB('range',(c,ar,kw,l)=>{
 if(kw.length||ar.length<1||ar.length>3)tE(l);
 const ns=ar.map(x=>intOf(x,l));
 let lo=0,hi,st1=1;
 if(ns.length===1)hi=ns[0];else{lo=ns[0];hi=ns[1];if(ns.length===3)st1=ns[2];}
 if(st1===0)vE(l,'歩幅は0です。');
 const ou=[];
 for(let x=lo;st1>0?x<hi:x>hi;x+=st1){ou.push(x);if(ou.length>2000000)uS(l,'大きすぎる範囲');}
 return ou;});
function stW(s){return s.replace(/^[\s\x1c-\x1f\x85]+|[\s\x1c-\x1f\x85]+$/g,'');}
function pIntS(s,l){
 let t=stW(s);
 if(!t)vE(l);
 let sg=1;
 if(t[0]==='+'||t[0]==='-'){if(t[0]==='-')sg=-1;t=t.slice(1);}
 if(!/^[0-9](?:_?[0-9])*$/.test(t))vE(l);
 const v=parseInt(t.replace(/_/g,''),10)*sg;
 if(!Number.isSafeInteger(v))fail('OverflowError',l);
 return v;}
defB('int',(c,ar,kw,l)=>{
 const x=bindS(ar,kw,['x'],{0:0},l)[0];
 if(typeof x==='boolean')return x?1:0;
 if(typeof x==='number')return x;
 if(isF(x)){
  if(Number.isNaN(x.v))vE(l,'数ではありません');
  if(!Number.isFinite(x.v))fail('OverflowError',l);
  return mInt(Math.trunc(x.v),l);}
 if(typeof x==='string')return mInt(pIntS(x,l),l);
 tE(l);});
defB('float',(c,ar,kw,l)=>{
 if(kw.length||ar.length>1)tE(l);
 if(!ar.length)return mF(0);
 const x=ar[0];
 if(typeof x==='boolean')return mF(x?1:0);
 if(isNL(x))return mF(rv(x));
 if(typeof x==='string'){
  const s=stW(x);if(!s)vE(l);
  let bd=s,sg=1;
  if(bd[0]==='+'||bd[0]==='-'){if(bd[0]==='-')sg=-1;bd=bd.slice(1);}
  const low=bd.toLowerCase();
  if(low==='inf'||low==='infinity')return mF(sg*Infinity);
  if(low==='nan')return mF(NaN);
  if(!bd||/__|^_|_$/.test(bd)||/^0[xXoObB]/.test(bd))vE(l);
  const num=Number(bd.replace(/_/g,''));
  if(Number.isNaN(num))vE(l);
  return mF(sg*num);}
 tE(l);});
defB('str',(c,ar,kw,l)=>{
 if(kw.length||ar.length>1)tE(l);
 return ar.length?pStr(ar[0]):'';});
defB('bool',(c,ar,kw,l)=>tru(bindS(ar,kw,['x'],{0:false},l)[0]));
defB('type',(c,ar,kw,l)=>{
 const v=bindS(ar,kw,['obj'],{},l)[0];let nm='object';
 if(v===null)nm='NoneType';
 else if(typeof v==='boolean')nm='bool';
 else if(typeof v==='number')nm='int';
 else if(typeof v==='string')nm='str';
 else if(Array.isArray(v))nm=v.tup?'tuple':'list';
 else if(v instanceof Dict)nm='dict';
 else if(v.t===1)nm='float';
 else if(v.t===2)nm='function';
 else if(v.t===3||v.t===4)nm='builtin_function_or_method';
 else if(v.t===9)nm='type';
 return{t:9,nm:nm};});
defB('abs',(c,ar,kw,l)=>{
 const o=bindS(ar,kw,['x'],{},l)[0];
 if(!isNL(o))tE(l);
 return isF(o)?mF(Math.abs(rv(o))):mInt(Math.abs(rv(o)),l);});
function minMx(isMin){
 return(c,ar,kw,l)=>{
  if(kw.length)tE(l);
  if(!ar.length)tE(l);
  const cands=ar.length===1?toL(ar[0],l):ar.slice();
  if(!cands.length)vE(l,'中身がありません');
  let best=cands[0];
  for(let i=1;i<cands.length;i++)
   if(isMin?pLes(cands[i],best,l):pLes(best,cands[i],l))best=cands[i];
  return best;};}
defB('min',minMx(true));
defB('max',minMx(false));
defB('sum',(c,ar,kw,l)=>{
 const v=bindS(ar,kw,['it','start'],{1:0},l);
 if(typeof v[1]==='string')tE(l);
 let acc=v[1];
 for(const x of toL(v[0],l))acc=binO('+',acc,x,l);
 return acc;});
defB('round',(c,ar,kw,l)=>{
 if(ar.length<1||ar.length>2)tE(l);
 if(kw.length)tE(l);
 let hasNd=ar.length===2,nd=ar.length===2?ar[1]:null;
 const x=ar[0];
 if(!isNL(x))tE(l);
 const xv=rv(x),isf=isF(x);
 if(hasNd&&nd!==null){
  const pl=intOf(nd,l);
  if(pl<0)uS(l,'丸め');
  if(!isf)return mInt(xv,l);
  if(!Number.isFinite(xv))return mF(xv);
  return mF((xv<0?-1:1)*Number(fFix(Math.abs(xv),pl)));}
 if(!isf)return mInt(xv,l);
 if(Number.isNaN(xv))vE(l,'数ではありません');
 if(!Number.isFinite(xv))fail('OverflowError',l);
 const fl=Math.floor(Math.abs(xv)),dd=Math.abs(xv)-fl;
 return mInt((xv<0?-1:1)*(dd>0.5||dd===0.5&&fl%2===1?fl+1:fl),l);});
defB('sorted',(c,ar,kw,l)=>{
 if(ar.length!==1)tE(l);
 const km=kwM(kw,l);let rev=false,keyV=null;
 for(const en of km){
  if(en[0]==='reverse')rev=tru(en[1]);else if(en[0]==='key')keyV=en[1];else tE(l);}
 return sortV(toL(ar[0],l),keyV,rev,c,l);});
defB('reversed',(c,ar,kw,l)=>{
 if(kw.length)tE(l);
 const o=bindS(ar,kw,['seq'],{},l)[0];
 if(Array.isArray(o)||typeof o==='string'||o instanceof Dict)
  return toL(o,l).reverse();
 tE(l);});
defB('list',(c,ar,kw,l)=>{
 if(kw.length||ar.length>1)tE(l);
 return ar.length?toL(ar[0],l):[];});
defB('dict',(c,ar,kw,l)=>{
 if(ar.length>1)tE(l);
 const d=new Dict();
 if(ar.length===1){
  const o=ar[0];
  if(o instanceof Dict)for(const pair of o.values())dSet(d,pair[0],pair[1],l);
  else for(const it of toL(o,l)){
   const pair=toL(it,l);
   if(pair.length!==2)vE(l);
   dSet(d,pair[0],pair[1],l);}}
 for(const pr of kw)dSet(d,pr[0],pr[1],l);
 return d;});
defB('enumerate',(c,ar,kw,l)=>{
 const v=bindS(ar,kw,['it','start'],{1:0},l);
 const sta=intOf(v[1],l);
 return toL(v[0],l).map((x,i)=>mkT([mInt(sta+i,l),x]));});
defB('zip',(c,ar,kw,l)=>{
 if(kw.length)tE(l);
 const lists=ar.map(x=>toL(x,l));
 if(!lists.length)return[];
 const n=Math.min(...lists.map(x=>x.length)),ou=[];
 for(let i=0;i<n;i++)ou.push(mkT(lists.map(x=>x[i])));
 return ou;});
defB('input',(c,ar,kw,l)=>{
 const v=bindS(ar,kw,['prompt'],{0:null},l);
 if(v[0]!==null)c.ou+=pStr(v[0]);
 if(c.ix>=c.inp.length)fail('EOFError',l);
 let x=c.inp[c.ix++];
 if(typeof x!=='string')x=pStr(x);
 return x.replace(/\r?\n$/,'');});
function runPython(src,options){
 let c=null,gE=null;
 try{
  src=src===null||src===undefined?'':String(src);
  options=options||{};
  let inp=Array.isArray(options.input)?options.input.slice():(options.input===undefined||options.input===null?[]:[options.input]);
  c={ou:'',pr:'',inp:inp,ix:0,mS:Number.isFinite(options.maxSteps)?options.maxSteps:20000,mT:Number.isFinite(options.maxTrace)?options.maxTrace:500,tr:[],st:0,ln:1,cd:0};
  gE=mEnv(null);
  const prog=mp(tk(src,1,false)).pMod();
  rB(prog,gE,c);
  return{out:c.ou,printed:c.pr,vars:visV(gE),trace:c.tr,error:null};
 }catch(e){
  let perr;
  if(e&&e.pyerr)perr={type:e.type,line:e.ln||(c?c.ln:1),message:e.message};
  else if(e instanceof RangeError)perr={type:'RecursionError',line:c?c.ln:1,message:JPM.RecursionError};
  else if(e instanceof Ret||e instanceof Brk||e instanceof Cont)perr={type:'SyntaxError',line:c?c.ln:1,message:JPM.SyntaxError};
  else perr={type:'RuntimeError',line:c?c.ln:1,message:'実行中に問題が起きました'+(e&&e.message?'（'+e.message+'）':'')};
  let vars={};
  try{vars=gE?visV(gE):{};}catch(_){vars={};}
  return{out:c?c.ou:'',printed:c?c.pr:'',vars:vars,trace:c?c.tr:[],error:perr};
 }}
globalThis.runPython=runPython;
})();
