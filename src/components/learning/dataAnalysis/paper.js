import { paperContent, intermediatePaper, previousPaper, priorPracticePaper, byCode, questionKey, currentRevision, exerciseFor, writtenRevision } from '../../../data/mathPractice/dataAnalysis/catalog'
// P-005の表示関数にP-009を適用。旧版との検査では元の1文字のみ戻す。
export function createPaper(data){
const modern=data===paperContent||data===priorPracticePaper||data===intermediatePaper;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const qs=data.questions, draft=data.book;
const byID=Object.fromEntries(qs.map(q=>[q.id,q]));
const letters='アイウエオカキクケコ';
const circ='①②③④⑤⑥⑦⑧⑨⑩';
const ref={};
for(const q of qs)for(const n of q.nodes)ref[n.id]=n;
const activeState=()=>({k:0,wrong:null,marks:[],partial:false});
function frac(top,bottom){
 return '<span class="frac" role="math" aria-label="'+esc(top)+'割る'+esc(bottom)+'"><span>'+math(top)+'</span><span>'+math(bottom)+'</span></span>';
}
function math(text,slot){
 // Keep short relations on the same line, including their vertical fractions.
 const compact=/(T ＝ 10（x − m）÷ s ＋ 50|d ＝ b − a ＞ 0|[ab]\s*−\s*m\s*＝\s*−?\d?d\/5|s\s*＝\s*2d\/5|[uv]＝[xy]−\d\d|[uv]{1,2}＝−?\d{1,3}(?![0-9.])|√11 × √44 ＝ 22|[ab]\s*＜\s*[bd]|c\s*＜\s*d|[ab]\s点の生徒|[ab]\s点では|₁₀Cᵣ（1\/2）ʳ（1\/2）¹⁰⁻ʳ)/gu;
 return String(text).split(compact).map((str,j)=>j%2?'<span class="keep">'+mathPieces(str,slot)+'</span>':mathPieces(str,slot)).join('');
}
function mathPieces(text,slot){
 // The exponent belongs to the whole parenthesized fraction.
 const re=/(（−?(?:\d+(?:[a-z]²?)?|[a-z]²?)\/\d+）[⁰¹²³⁴-⁹ʳ⁺⁻]*|（[a-z0-9−＋.]{1,12}）[²³]|（−?\d+(?:\.\d+)?，−?\d+(?:\.\d+)?）)/gu;
 return String(text).split(re).map((part,k)=>{
  if(k%2===0)return maths(part,slot);
  if(!part.startsWith('（')||!part.includes('/'))return '<span class="keep">'+maths(part,slot)+'</span>';
  const end=part.indexOf('）'),inner=part.slice(1,end),exp=part.slice(end+1).normalize('NFKC');
  return '<span class="bracket">'+
    '<span class="brace">(</span>'+maths(inner,slot)+'<span class="brace">)</span>'+
    (exp?'<sup>'+esc(exp)+'</sup>':'')+'</span>';
 }).join('');
}
// A quantity with a numeric prefix already carries its unit. Here the
// marker can instead be a slot, a parenthesis or an explicit unit label.
function unitLabel(s){return '<span class="unit da-measure">'+esc(s)+'</span>';}
function maths(text,slot){
 if(modern&&/(?:kg|cm)/u.test(text)){
  const unit=/((?<=（|単位は|何|□ )(?:kg|cm)(?![a-z]))/gu;
  return String(text).split(unit).map((s,i)=>i%2?unitLabel(s):tokens(s,slot)).join('');
 }
 return tokens(text,slot);
}
function tokens(text,slot){
 // Keep units, decimal values and powers together on every surface.
 return String(text).split(/(□|▧|₁₀C[₀-₉ᵣ]+|√(?:\d+(?:\.\d+)?|[a-z])|(?:\d+(?:\.\d+)?[a-z]?²?|[a-z]²?)\/(?:\d+(?:\.\d+)?)|\d+(?:\.\d+)?[²³⁰¹⁴-⁹]+|\d+(?:\.\d+)?(?:[〜～]\d+(?:\.\d+)?)?(?: ?(?:km|cm|kg|m走|℃|％|ポイント|通り|番目|番|個|人|組|点|日|号|分|回|円|セット|倍|列目|列|問|段階|人分|本|位|か月))?|[a-z][₀-₉]?[²³]?|[⁰¹²³⁴-⁹ʳ⁻]+|[＝＋−÷×≧≦＜＞±])/gu).map((s,i)=>{
  if(!s)return '';
  if(i%2===0)return esc(s);
  if(s==='□')return slot||'□';
  if(s==='▧')return '<span class="pending" role="img" aria-label="次の空欄"></span>';
  if(s.includes('/'))return frac(...s.split('/'));
  if(s.startsWith('₁₀C'))return '<span class="comb"><sub>10</sub><i>C</i><sub>'+s.slice(3).normalize('NFKC')+'</sub></span>';
  if(s[0]==='√')return '<span class="root"><em>√</em><b>'+math(s.slice(1))+'</b></span>';
  if('＝＋−÷×≧≦＜＞±'.includes(s))return '<span class="operator">'+({'＝':'=','＋':'+','＜':'<','＞':'>','≧':'≥','≦':'≤'}[s]||s).replace('<','&lt;')+'</span>';
  if(/^[⁰¹²³⁴-⁹ʳ⁻]+$/.test(s))return '<span class="power"><sup>'+s.normalize('NFKC')+'</sup></span>';
  let base=s.match(/^(?:\d+(?:\.\d+)?(?:[〜～]\d+(?:\.\d+)?)?|[a-z])/u)[0];
  let rest=s.slice(base.length);
  let sub=(rest.match(/^[₀-₉]+/)||[''])[0];rest=rest.slice(sub.length);
  let sup=(rest.match(/^[⁰¹²³⁴-⁹]+/)||[''])[0];rest=rest.slice(sup.length);
  const t='<span class="'+(/[a-z]/.test(base)?'var':'num')+'">'+base+(sub?'<sub>'+sub.normalize('NFKC')+'</sub>':'')+(sup?'<sup>'+sup.normalize('NFKC')+'</sup>':'')+'</span>';
  return rest?'<span class="keep">'+t+'<span class="unit">'+esc(rest)+'</span></span>':t;
 }).join('');
}
function multiFeedback(n,s){
 const marked=n.options.filter(o=>s.marks.includes(o.value));
 const countTip=n.pick&&marked.length!==n.pick?'指定は'+n.pick+'個です。今は'+marked.length+'個選んでいます。':'';
 if(!marked.length)return countTip+'候補を選んでください。'+n.options.find(o=>o.checked).ifWrong;
 const wrong=marked.find(o=>!o.checked);
 if(wrong)return countTip+wrong.value+'　'+wrong.ifWrong;
 const missed=n.options.find(o=>o.checked&&!s.marks.includes(o.value));
 if(missed)return countTip+missed.ifWrong;
 return '';
}
function renderPaper(currentId, index, width, open, wrongIndex, selections, checkSelection) {
const narrow=()=>width<=485||width>=901&&width<=1070;
function eq(parts,num,slot){
 const left=parts[0],rows=parts.slice(1);
 return '<div class="formula"><span class="lhs">'+math(left,slot)+'</span>'+rows.map((v,j)=>{
  const pieces=[];let token='';
  for(const c of v){
   if(/[＋−×÷]/u.test(c)&&token&&!/[（＝＋−×÷]$/u.test(token)){pieces.push(token);token='';}
   token+=c;
  }
  if(token)pieces.push(token);
  let rhs=pieces.map(p=>'<span class="term">'+math(p,slot)+'</span>').join('');
  return '<span class="eqsign">=</span><span class="rhs">'+rhs+'</span>'+(j===rows.length-1&&num?'<span class="eqno">('+num+')</span>':'');
 }).join('')+'</div>';
}
function rowList(arr){
 return '<div class="values">'+arr.map(t=>'<span>'+math(t)+'</span>').join('')+'</div>';
}
// The completed paragraph can move a short equality together with its unit.
// Never match across a blank, or reformat a previous edition.
function completedMath(text){
 const relation=/((?:a＋b＋c＝|a＝)?(?:（\d+＋\d+）|\d+)(?:[＋−×÷]\d+)+＝\d+(?:\.\d+)?(?: ?(?:番目|人|通り|回|分|点|ポイント|％))?)/gu;
 return text.split(relation).map((part,i)=>i%2?'<span class="keep da-equality">'+math(part)+'</span>':math(part)).join('');
}
// Protect short runs in authored prose only. Keep the existing math renderer
// responsible for the fraction bars, exponents, answer slots and escaping.
function reading(text,render=math){
 if(!modern)return render(text);
 const units=/((?:第)?[A-Za-z0-9₀-₉ᵣ²³⁰¹⁴-⁹ʳ⁻√.＝＋−×÷≧≦＜＞±％/〜～（），]+(?: +[A-Za-z0-9₀-₉ᵣ²³⁰¹⁴-⁹ʳ⁻√.＝＋−×÷≧≦＜＞±％/〜～（），]+)*(?: ?(?:四分位数|ポイント|セット|か月|か所|店舗|走|列目|点では|点の生徒|番目|人分|日分|個分|通り|人|問|日|月|組|番|年|台|個|着|分|点|号|本|円|枚|回|列|位|倍|乗|℃))?[。、」！？]?)/gu;
 const keep=s=>'<span class="keep da-bound">'+render(s)+'</span>';
 return text.split(units).map((s,i,parts)=>{
  // The reading group starts after the label, outside its math fragment.
  if(i%2&&parts[i-1].endsWith('単位は')&&/^(?:kg|cm)[。、]?$/u.test(s))
   return '<span class="keep da-bound">'+unitLabel(s.slice(0,2))+esc(s.slice(2))+'</span>';
  if(!s||i%2===0||s.length===1)return render(s);
  // These sums are wider than the narrowest column. Keep a leading
  // operator on the continuation, together with the next complete term.
  if(s.startsWith('（a＋b＋c）²＝a²＋b²＋c²＋2（')){
   const cut=s.indexOf('＋2（');
   return keep(s.slice(0,cut))+keep(s.slice(cut));
  }
  if(s.startsWith('（−1）＋（−5）＋（−1）＝')){
   const cut=s.lastIndexOf('＋');
   return keep(s.slice(0,cut))+keep(s.slice(cut));
  }
  return keep(s);
 }).join('');
}
function textBlock(x,slot,compact=false,wrap=false){
 if(x.startsWith('$'))return rowList(x.slice(1).trim().split(/[　]+/));
 if(x[0]==='=')return eq(x.slice(1).split('='),null,slot);
 if(/^[①-⑩]/.test(x))return x.split(/　+(?=[①-⑩])/).map(z=>'<div class="listItem"><b>'+z[0]+'</b><span>'+(wrap?reading:math)(z.slice(1).trim())+'</span></div>').join('');
 return '<p>'+(wrap?reading(x,compact?completedMath:math):math(x,slot))+'</p>';
}
function table(rows,caption,top=false,mark=null,cls=''){
 let body='';
 for(let i=0;i<rows.length;i++){
  body+='<tr>';
  for(let j=0;j<rows[i].length;j++){
   const hd=top?i===0:j===0;
   const value=rows[i][j];
   const tag=hd?'th':'td';
   const special=typeof value==='object'&&value!=null?value:null;
   const gripUnit=modern&&currentId==='349'&&hd&&!top&&(value==='右手（kg）'||value==='左手（kg）');
   const cell=gripUnit?esc(value.slice(0,2))+'<span class="keep da-unit-group">（kg）</span>':
     special?special.html:value===null?'<span aria-label="未記入">·</span>':math(typeof value==='number'&&value<0?'−'+(-value):value);
   body+='<'+tag+(hd?' scope="'+(top?'col':'row')+'"':'')+(special?' class="in"'+(special.span?' colspan="'+special.span+'"':''):mark&&mark(i,j)?' class="ht"':'')+'>'+cell+'</'+tag+'>';
  }
  body+='</tr>';
 }
 return '<table class="'+cls+'">'+(caption?'<caption>'+esc(caption)+'</caption>':'')+'<tbody>'+body+'</tbody></table>';
}
function splitTable(rows,caption,mark,key){
 const n=rows[0].length-1;
 let max=narrow()?5:8;
 if(['puzzle','products','ab','kanji','grip','s1','s2'].includes(key))max=5;
 if(key==='dev'||key==='yes')max=narrow()?3:6;
 if(key==='sizes'&&!narrow())max=7;
 if(key==='score')max=narrow()?3:6;
 if(['coins','star','dice','vote'].includes(key))max=width<380?6:8;
 let total=['計','平均','合計','和'].includes(rows[0].at(-1))&&n>max&&n%max===1;
 let size=total?max:Math.ceil(n/Math.ceil(n/max)),t='';
 for(let i=1;i<=n;i+=size){
  const end=total&&i+size===n?n+1:i+size;
  const sub=rows.map(r=>[r[0],...r.slice(i,end)]);
  t+=table(sub,i===1?caption:'',false,mark?(r,j)=>j>0&&mark(r,j+i-1):null,'sourceTable');
  if(end>=n+1)break;
 }
 return t;
}
function displayTable(key,emphasize=null,excerpt=''){
 if(key==='dev')return devTable(7,null);
 if(key==='products')return productTable(24);
 let t='',tab=data.tables[key];
 if(['coins','dice','vote','star'].includes(key)){
  const groups=key==='coins'?[tab.slice(0,2),tab.slice(2)]:[tab];
  groups.forEach((g,j)=>{
   if(excerpt&&excerpt!==['ta','tb'][j])return;
   const caption=key==='coins'?['A　40回中、表は24回','B　80回中、表は48回'][j]+'　実験1000セット':data.labels[key]+'　計'+({vote:1000,dice:500,star:800})[key]+'セット';
   let rows=g[0].rows.map((r,i)=>[r[0],...g.flatMap(b=>b.rows[i].slice(1))]);
   t+=splitTable(rows,caption,emphasize,key);
  });
  return t;
 }
 for(const a of tab)t+=a.byColumn?table(a.rows,'',true,emphasize):splitTable(a.rows,'',emphasize,key);
 return t;
}
function picture(key){
 const wide=['342','345','333a','B39','329','331'].includes(key);
 return '<figure style="max-width:'+(wide?'550':'330')+'px"><button class="zoom" data-fig="'+esc(key)+'" aria-label="'+esc(data.labels[key])+'を拡大"><img src="'+esc(data.images[key])+'" alt="'+esc(data.labels[key])+'"><span>図を拡大</span></button></figure>';
}
function sections(str,num={v:0},mark=null,compact=false,wrap=false){
 return str.split('~').map(s=>{
  if(!s||s==='_')return '';
  if(s.startsWith('='))return eq(s.slice(1).split('='),++num.v);
  if(s[0]!==':')return textBlock(s,undefined,compact,wrap);
  const key=s.slice(1);
  if(data.images[key])return picture(key);
  if(key.startsWith('plot'))return scatter(Number(key.at(-1)),10);
  if(key.startsWith('box'))return box(key,99);
  return displayTable(key,mark);
 }).join('');
}

function plot(type,n,emphasis=[],stage=0){
 const t=type==='temp',data=t?draft.freq:draft.grip;
 const L=39,R=315,B=176,K=14.7,w=(R-L)/data.length;
 const unit=t?'日':'人',u=t?'℃':'kg',min=t?4:32,inc=t?2:4;
const tag=t?'最低気温と日数':'握力と人数';
 const showRank=type==='grip'&&currentId==='317.3'&&stage>0;
 const box=showRank?'0 -17 360 222':'0 0 360 205';
 let body='',heights=[];
 for(let j=0;j<=10;j+=2){
  let y=B-j*K;
  body+='<path d="M'+L+' '+y+' H'+(R+6)+'" stroke="#899ca2" stroke-width=".85" stroke-dasharray="4 3"/><text x="28" y="'+(y+4.8)+'" text-anchor="end">'+j+'</text>';
 }
 for(let j=0;j<data.length;j++){
  let x=L+j*w,hi=K*data[j],focus=emphasis.includes(j);
  if(j<n){
   heights.push((min+j*inc)+'以上'+(min+(j+1)*inc)+'未満は'+data[j]+unit);
   body+='<rect x="'+x+'" y="'+(B-hi)+'" width="'+w+'" height="'+hi+'" fill="'+(focus?'#9bdace':'#d9e8ee')+'" fill-opacity=".76" stroke="'+(focus?'#00675d':'#24495d')+'" stroke-width="'+(focus?2.1:1.45)+'"/>';
  }else if(j==n){
   body+='<rect x="'+x+'" y="'+(B-10*K)+'" width="'+w+'" height="'+(10*K)+'" fill="#dceff8" fill-opacity=".6"/>';
  }
 }
 for(let j=0;j<=data.length;j++){
  let x=L+j*w;
  body+='<path d="M'+x+' '+B+' v4" stroke="#254b5d"/><text x="'+x+'" y="197" text-anchor="middle">'+(min+inc*j)+'</text>';
 }
 body+='<path d="M'+L+' 18 V'+B+' H327" fill="none" stroke="#182e43" stroke-width="1.5"/><text x="18" y="16" text-anchor="middle">'+unit+'</text><text x="332" y="198">'+u+'</text>';
 let note='';
 if(type==='grip'&&currentId==='317.1'&&stage>=2)body+='<path d="M39 '+(B-6*K)+' H'+(L+3*w)+'" stroke="#00645D" stroke-width="1.8" stroke-dasharray="5 3"/>';
 if(showRank){
  body+='<text x="181" y="0" text-anchor="middle" font-size="15" fill="#00645D">握力の大きい方から数える</text><path d="M312 10 H48 M55 6 L48 10 L55 14" stroke="#00645D" stroke-width="1.6" fill="none"/>';
  if(stage>=4)note='<span>6〜11番目　44 kg以上48 kg未満</span>';
  if(stage>=6)note+='<span>12〜20番目　40 kg以上44 kg未満</span>';
 }
 return '<figure><svg viewBox="'+box+'" role="img" aria-label="'+tag+'のヒストグラム。'+heights.join('、')+'" font-size="15.5" fill="#162d40" font-family="Arial, Yu Gothic UI, sans-serif">'+body+'</svg>'+(note?'<figcaption class="fig-note">'+note+'</figcaption>':'')+'</figure>';
}
function optionPlot(h){
 let parts='';
 for(let j=0;j<=10;j+=2)parts+='<path d="M20 '+(125-j*11)+' H60" stroke="#8097a2" stroke-dasharray="3 2"/><text x="16" y="'+(129-j*11)+'" font-size="12" text-anchor="end">'+j+'</text>';
 return '<svg viewBox="0 0 64 135" aria-hidden="true">'+parts+'<path d="M20 9 V125 H60" stroke="#345461" fill="none"/><rect x="24" y="'+(125-h*11)+'" height="'+(h*11)+'" width="32" fill="#c4dfe5" fill-opacity=".75" stroke="#17556a" stroke-width="1.5"/></svg>'
}
function ftable(cap,focus=-1){
 return '<table class="freq"><caption>'+cap+'</caption><thead><tr><th>階級（℃）</th><th>度数（日）</th></tr></thead><tbody>'+draft.freq.map((n,i)=>'<tr'+(i===focus?' class="active"':'')+'><td>'+draft.classes[i].replaceAll('℃',' ')+'</td><td>'+n+'</td></tr>').join('')+'<tr><th>合計</th><td>30</td></tr></tbody></table>';
}

const svg=(view,label,body,cls,caption='')=>'<figure class="'+cls+'"><svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" fill="#18334d" role="img" aria-label="'+esc(label)+'">'+body+'</svg><figcaption>'+caption+'</figcaption></figure>';
const line=(x1,y1,x2,y2,c='#18344d',s=1)=>'<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" fill="none" stroke="'+c+'" stroke-width="'+s+'"/>';
const tx=(x,y,t,s=15,c='#18344d')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+s+'">'+esc(t)+'</text>';
function scatter(id,done,node=null,show=false){
 let t='',tables=data.tables['s'+id][0].rows,start=id;
 const L=35,D=330,scale=59,X=x=>L+(x-start)*scale,Y=y=>D-(y-start-2)*scale;
 for(let j=0;j<=50;j++){
  const u=L+j*scale/10,v=D-j*scale/10,S=j%10===0?1:j%5===0?.82:.62,C=j%10===0?'#859dae':j%5===0?'#acbfcc':'#d8e1e8';
  t+=line(u,D,u,D-295,C,S)+line(L,v,L+295,v,C,S);
  if(j%10===0)t+=tx(u,D+21,id+j/10,17)+tx(L-16,v+5,id+2+j/10,17);
 }
 t+=line(L,D,L+305,D)+line(L,D,L,D-305)+tx(L,17,'y',19)+tx(349,D+6,'x',19);
 const donePts=[];
 for(let j=1;j<=done;j++){
  const x=tables[0][j],y=tables[1][j];
  donePts.push('（'+x+'，'+y+'）');
  t+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="4.4" fill="#006256" stroke="#fff" stroke-width="1.2"/>';
 }
 if(node&&show){
  const pos=node.coord.map(([x,y])=>[X(x),Y(y)]);
  for(let i=0;i<pos.length;i++){
   let [u,v]=pos[i];
   let offsets=[[13,-12],[13,14],[-14,-12],[-14,14],[0,18],[0,-18],[19,0],[-19,0]];
   let [dx,dy]=offsets.find(([a,b])=>u+a>43&&u+a<340&&v+b<326&&v+b>26&&donePts.every((_,k)=>Math.hypot(X(tables[0][k+1])-u-a,Y(tables[1][k+1])-v-b)>16))||[13,-12];
   t+='<circle cx="'+u+'" cy="'+v+'" r="5" stroke="#124f85" fill="#fff" stroke-width="2.6"/><circle cx="'+(u+dx)+'" cy="'+(v+dy)+'" r="10" fill="#154f80"/>'+tx(u+dx,v+dy+5,letters[i],14,'#fff');
  }
 }
 const caption='大きい目盛は1、小さい目盛は0.1。'+(show?'<span class="keep">青の○が候補。</span>':'')+(done?'<span class="keep">緑の●は確定した点。</span>':'');
 return svg('0 0 365 359','散布図。横軸は x、縦軸は y。記入した'+done+'点。'+donePts.join('、'),t,'scatter',caption);
}
function box(key,n){
 const two=key==='boxA38',base=two?40:0,axis=two?165:102,x=v=>44+(v-base)*3.55;
 let t='',alt=[];
 for(let k=0;k<=100;k+=5){
  const u=x(k+base);
  t+=line(u,15,u,axis,k%10===0?'#bccdda':'#e2e9ec',.8);
  if(k%10===0)t+=tx(u,axis+21,k+base,16);
 }
 t+=line(44,axis,405,axis);
 if(two)t+=tx(425,axis+21,'人',15);
 (two?[[40,53,60,71,80,134],[52,62,72,80,90,null]]:[[11,40,50,64,95,3]]).forEach(([a,b,c,d,e,h],i)=>{
  const y=53+69*i,stage=n-i*3;
  if(two)t+=tx(18,y+5,i?'B':'A',17);
  if(stage>=1){
   t+='<rect x="'+x(b)+'" y="'+(y-17)+'" width="'+(x(d)-x(b))+'" height="34" stroke="#006558" stroke-width="2" fill="#dff3ed"/>'+line(x(c),y-17,x(c),y+17,'#12354b',2);
   alt.push('箱の左端、中央の線、右端は'+[b,c,d].join('、'));
  }
  if(stage>=2){
   t+=line(x(a),y,x(b),y,'#18344d',1.8)+line(x(d),y,x(e),y,'#18344d',1.8);
   for(const v of [a,e])t+=line(x(v),y-11,x(v),y+11,'#18344d',1.8);
   alt.push('ひげの先は'+a+'と'+e);
  }
  if(stage>=3&&h!==null){
   t+='<circle cx="'+x(h)+'" cy="'+y+'" r="5" stroke="#18344d" fill="#fff" stroke-width="2"/>';
   alt.push(h+'に白丸');
  }
 });
 return svg('0 0 441 '+(axis+30),'箱ひげ図。'+alt.join('。'),t,'box',two?'歩行者数（人）':'');
}
function devTable(k,slot){
 const rows=data.tables.dev[0].rows.map(r=>r.slice());
 const got=[1,2,3,4,5,6].map(i=>i===1?[1,2]:[i+1,i+1]);
 for(let j=1;j<=6;j++)for(let i=1;i<=2;i++){
  const req=got[j-1][i-1];
  if(k<req)rows[i][j]=req===k+1&&(j===1||i===1)?{html:slot}:null;
 }
 // On a narrow screen a vertical layout keeps each person's entries together.
 const out=[['出演者','x','偏差','偏差の2乗']];
 for(let j=1;j<=6;j++)out.push([j,...rows.map(r=>r[j])]);
 if(k>=2&&k<7){out[k][2]={html:slot,span:2};out[k].pop();}
 return table(out,'YESの個数と平均からのずれ',true,null,'workTable');
}
function ratesTable(k){
 const rows=data.tables.rates[0].rows.map(r=>r.slice());
 rows[1][3]=k>=1?'20％':null;rows[2][3]=k>=2?'60％':null;
 return table(rows,'使用別に整理した割合',true);
}
function tails(k,stage){
 const a=['A','144','1000','14.4％'],b=['B','43','1000','4.3％'];
 const ready=stage===3?7:k;
 const col=(row,req)=>row.map((v,j)=>req[j]<=ready?v:null);
 return table([['コイン','該当数','全体','割合'],col(a,[0,2,5,6]),col(b,[0,4,5,7])],'実験ごとの集計（単位はセット）',true);
}
function productTable(k){
 const rows=data.tables.products[0].rows.map(r=>r.slice());
 const top=['番号','u','v','u²','v²','uv'],z=[top];
 for(let j=1;j<=Math.min(11,1+Math.floor(k/2));j++)z.push(rows.map((r,i)=>{
  const step=j===11?20+[0,1,1,2,3,4][i]:j*2-(i<5?1:0);
  return !i||k>=step?r[j]:null;
 }));
 return table(z,'同じ人の左右の偏差と積',true,(i,j)=>k<20?i===1+Math.floor(k/2)&&(k%2?j===5:j===1||j===2):i===11&&(k===20?(j===1||j===2):j===k-18),'workTable');
}
function pilotArt(q,k){
 const selected=q.id==='317.1'&&k>=1?[3]:q.id==='317.2'&&k>=1?[0,1,2]:q.id==='317.3'&&k>=6?[2,3]:q.id==='317.3'&&k>=4?[3]:[];
 if(q.reference==='temp')return '<div class="minor">最低気温（℃）</div><div class="temps">'+draft.raw.map(x=>'<span>'+x+'</span>').join('')+'</div>';
 if(q.reference==='grip')return plot('grip',6,selected,k);
 return ftable('316（1）より　H市の最低気温',q.id==='321'&&k>0?4:-1);
}
function records(k,slot){
 const num=k-2;
 let t='<table><thead><tr><th>階級（℃）</th><th class="recordColumn">記録（℃）</th><th>度数（日）</th></tr></thead><tbody>';
 for(let i=0;i<8;i++)t+='<tr'+(i===num?' class="active"':'')+'><td>'+draft.classes[i].replaceAll('℃',' ')+'</td><td class="recordColumn">'+(i<num?draft.groups[i].map(v=>'<span class="keep">'+esc(v)+'</span>').join('　<wbr>'):'')+'</td><td>'+(i<num?draft.freq[i]:i===num?slot:'')+'</td></tr>';
 t+=(num===8?'<tr><th>合計</th><td class="recordColumn"></td><td>30</td></tr>':'')+'</tbody></table>';
 if(num>0)t+='<details><summary>数えた記録を確かめる</summary>'+draft.groups.slice(0,num).map((v,j)=>'<p>'+draft.classes[j]+'　'+(num===8?reading(v.join('、'),esc):v.join('、'))+'</p>').join('')+'</details>';
 return t;
}

function relocated(){
 const X=x=>38+(x-10)*7.15,Y=y=>313-(y-5)*7.15;
 const pts=[[13,7],[17,14],[20,12],[23,15],[28,20],[34,25],[36,25],[44,40],[45,38]];
 let t='';
 for(let i=0;i<=8;i++){
  const x=10+5*i,y=5+5*i;
  t+=line(X(x),Y(5),X(x),Y(45),'#b7c9d4',1)+line(X(10),Y(y),X(50),Y(y),'#b7c9d4',1);
  t+=tx(X(x),334,x,16)+tx(20,Y(y)+5,y,16);
 }
 t+=line(38,27,38,313)+line(38,313,324,313)+tx(43,16,'y（点）',15)+tx(310,356,'x（点）',15);
 for(const [x,y] of pts)t+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="4.4" fill="#1c344d"/>';
 const u=X(40),v=Y(32),b=Y(13);
 t+=line(u,b-8,u,v+11,'#00665c',2.3)+line(u,v+10,u-5,v+19,'#00665c',2.3)+line(u,v+10,u+5,v+19,'#00665c',2.3);
 t+='<circle cx="'+u+'" cy="'+b+'" r="6" fill="#fff" stroke="#173e5c" stroke-width="2.6"/><circle cx="'+u+'" cy="'+v+'" r="6" stroke="#fff" stroke-width="1" fill="#00665c"/>';
 t+=tx(u-32,v-9,'訂正後',16,'#00554a')+tx(u-32,b+5,'訂正前',16);
 return svg('0 0 353 363','訂正前の白丸（40，13）から訂正後の点（40，32）へ真上に移す。残りの9点は共通。',t,'scatter corrected','読みは40点のまま。書き取りを13点から32点へ直す。');
}

function material(q,k){
 if(q.pilot)return (q.material?'<p>'+reading(q.material,esc)+'</p>':'')+pilotArt(q,k);
 return sections(q.given,undefined,null,false,true);
}
function prior(q){
 if(!q.refs.length)return '';
 return '<div class="context">'+q.refs.map(([id,brief])=>{
  const p=byID[id];
  return '<div class="row">'+(p?'<button data-prior="'+id+'">'+p.label+' の解き方</button>':'')+(q.pilot?'':'<span class="sub">'+math(brief)+'</span>')+'</div>';
 }).join('')+'</div>';
}
function slotMarkup(s){
 return '<button data-slot aria-controls="da-options" class="slot'+(s.wrong!==null?' failed':'')+'" aria-expanded="'+open+'">'+(s.wrong!==null?'もう一度':'選択')+'</button>';
}
function chunk(html){
 return '<span class="keep da-chunk">'+html+'</span>';
}
// Preserve the math renderer and any existing slot group. Only break a
// long sum before an entire term, and keep the unit next to the button.
function answerText(text,slot,render=s=>math(s,slot)){
 if(!modern)return render(text);
 const runs=/([abc] ＜ [bd]|(?:第|「)?(?:（[a-z0-9＋−/，.]+）[²³⁰¹⁴-⁹]*|[a-zA-Z0-9₀-₉²³√.＝＋−×÷≧≦＜＞±％/〜～□])+(?: ?(?:（点）|（分）|四分位数|ポイント|セット|か月|か所|列目|番目|人分|日分|個分|通り|段階|店舗|m走|点の生徒|点では|kg|cm|人|問|日|月|組|番|年|台|個|着|分|点|号|本|円|枚|回|列|位|倍|乗|℃|店))?[。、」！？]?)/gu;
 const keep=s=>chunk(render(s));
 return text.split(runs).map((s,i)=>{
  if(!s||i%2===0||s.length===1)return render(s);
  const parts=s.split(/(?=＝□)/u);
  if(!parts[0]||parts[0].length<9)return keep(s);
  const left=parts[0],tail=parts.slice(1).join('');
  if(left.length>=16&&/^[0-9＋.＝]+$/u.test(left)){
   return left.split(/(?=＋)/u).map(keep).join('')+(tail?keep(tail):'');
  }
  if(left.length>=16&&left.includes('＝')){
   return left.split(/(?=＝)/u).map(keep).join('')+(tail?keep(tail):'');
  }
  return keep(left)+(tail?keep(tail):'');
 }).join('');
}
function hintText(text){
 if(!modern)return math(text);
 return text.split(/(第[13]四分位数|\d+(?:人分|乗))/gu).map((s,i)=>i%2?chunk(math(s)):math(s)).join('');
}
function choiceText(text){
 if(modern){
  if(/^\d+(?:，\d+){3,}$/u.test(text))return text.split(/(?<=，)/u).map(t=>chunk(math(t))).join('');
  if(/^\d+×\d+(?:＋\d+×\d+){2,}$/u.test(text))return text.split(/(?=＋)/u).map(t=>chunk(math(t))).join('');
 }
 return math(text);
}
function formText(str,slot){
 if(str[0]==='=')return eq(str.slice(1).split('='),null,slot);
 const end=slot&&str.match(/^(.*?)([a-z]{1,2}[₀-₉²]?\s*＝\s*□(?:。| kg。|点。|％。)?)$/u);
 if(!slot)return math(str);
 const render=s=>{
  if(!end||!s.endsWith(end[2]))return math(s,slot);
  return math(s.slice(0,-end[2].length))+'<span class="keep">'+math(end[2],slot)+'</span>';
 };
 if(end&&/\s/u.test(end[2]))return render(str);
 return answerText(str,slot,render);
}
// Only use facts settled at the displayed step, including during an ungraded replay.
function recallFor(id,step){
 if(!modern)return;
 if(id==='317.3'&&step>=7)return {lines:['10番目　44 kg以上48 kg未満','20番目　40 kg以上44 kg未満']};
 if(id==='334.1'&&step>=14)return {lines:['出演者は6人。偏差をそのまま足すと0になる。']};
 if(id==='349'&&step>=29)return {foldPast:true,lines:[[
   '10人分の偏差の積の和は164。',
   '10人分の偏差の2乗の和は、右手が110、左手が440。',
   '分散は右手が11、左手が44。',
   '共分散は16.4。二つの標準偏差の積は22。',
   '丸める前の相関係数は 0.745454…。'
 ][step-29]]};
 if(id==='352'&&step>=10)return {observed:step===12,lines:['表の確率を1/2と仮定し、観測回数以上のセットを数えた。判断の基準は5％。']};
 if(id==='A38'&&step>=15)return {foldPast:true,lines:[
   '各10日分でかいた箱の第1四分位数、中央値、第3四分位数の順に、Aは53人、60人、71人。Bは62人、72人、80人。',
   '外れ値はAの134人だけ。',
   step===15?'ひげの先はAが40人と80人、Bが52人と90人。':'外れ値を除くと範囲はAが40人、Bが38人。'
 ]};
 if(id==='B40'&&step>=10)return {foldPast:true,lines:['d ＝ b − a ＞ 0','標準偏差 s ＝ 2d/5。',
   step<=11?'a 点の偏差は −d/5。':'b 点の偏差は 4d/5。','T ＝ 10（x − m）÷ s ＋ 50']};
}
function recallBlock(earlier,info){
 return '<details class="da-earlier"><summary>途中の計算を確認する</summary>'+earlier+'</details>'+
   '<section class="da-recall"><strong>ここまでの結果</strong>'+info.lines.map(x=>'<p>'+math(x)+'</p>').join('')+'</section>';
}
function pilotSolution(q,k,s,info){
 const a=q.nodes[k],current=a?.id,slot=slotMarkup(s);
 let t='',n=0,stop=false;
 function fill(p){
  if(!a)return p.replace(/\{([A-F]\d+)\}/g,(_,id)=>ref[id].correct);
  return p.replace(/\{([A-F]\d+)\}/g,(_,id)=>{
   if(id===current){stop=true;return '□';}
   if(stop)return '▧';
   return ref[id].correct;
  });
 }
 for(const block of q.flow){
  if(stop)break;
  if(info&&typeof block==='string'&&block.includes('{E10}'))t=recallBlock(t,info);
  if(Array.isArray(block)){
   let rows=[];
   for(const v of block){rows.push(fill(v));if(stop)break;}
   t+=eq(rows,++n,slot);
  }else if(block==='@grouped'){
   t+=records(k,slot);stop=k<10;
  }else if(block==='@draw'){
   let count=k-2;t+=plot('temp',count);
   if(count<8){t+='<div class="active da-draw"><span class="keep">'+esc(draft.classes[count])+'</span><span class="keep">'+esc(draft.freq[count])+'日</span>'+slot+'</div>';stop=true;}
  }else{
   const str=a&&q.preview?.[current]&&block.includes('{'+current+'}')?q.preview[current]:block;
   const f=fill(str);t+='<p'+(stop?' class="active"':'')+'>'+(a?(stop?answerText(f,slot):math(f,slot)):reading(f))+'</p>';
  }
 }
 if(current==='B2')t+=plot('temp',0);
 return t;
}
function solved(q,max=99){
 if(q.pilot)return pilotSolution(q,q.nodes.length,activeState());
 const compact=modern&&max>=q.steps.length&&
  ['323.2','325.1','330','337.1','338.2','338.4','347.1','347.2','352','A36','A37.1','A38'].includes(q.id);
 let t='',num={v:0};
 for(const [j,b] of q.steps.entries()){
  if(j>=max)break;
  t+='<h3>'+esc(b.heading)+'</h3>'+sections(b.show,num,null,compact,max>=q.steps.length);
  if(q.id==='A35.3'&&j===1)t+=relocated();
 }
 if(max>=q.steps.length)t+='<p class="result">'+reading(q.answer,compact?completedMath:math)+'</p>';
 return t;
}
function fragment(q,s,info){
 const k=s.k,n=q.nodes[k],slot=slotMarkup(s),group=n.stage,tag=n.kind;
 const previous=q.nodes.slice(0,k).filter(x=>q.wait||x.stage===group);
 let t='';
 const phrases=previous.filter(x=>!/^dev|^point|^uv/.test(x.kind));
 const past=phrases.length?'<div class="past">'+phrases.map(r=>'<p>'+formText(r.reveal)+'</p>').join('')+'</div>':'';
 if(!info?.foldPast)t+=past;
 t+='<div class="current"><h3>'+esc(n.skill)+'</h3>';
 const groupK=previous.filter(x=>x.stage===group).length;
 let inside='';
 if(tag.startsWith('dev')){
  const amount=previous.filter(x=>x.kind.startsWith('dev')).length;
  const detail=amount===0?'1番の偏差を 5−6 で求め、表に入れよう。':amount===1?'1番の偏差を2乗し、右の欄に入れよう。':(amount+'番の（偏差，偏差の2乗）を選ぼう。');
  t+='<div class="prompt">'+math(detail)+'</div>'+devTable(amount,slot);
 }else{
  if(q.id==='334.1'&&group===2&&previous.some(v=>v.kind==='dev6'))t+=devTable(7,null);
  if(tag.startsWith('point')){
   let i=Number(tag.slice(5)),num=Number(q.id.at(-1)),xy=data.tables['s'+num][0].rows;
   t+='<div class="sub">第'+i+'列　横軸 x ＝ '+xy[0][i]+'、縦軸 y ＝ '+xy[1][i]+'</div>';
   t+=scatter(num,i-1,n,open);
  }
  if(q.id==='A35.3'&&s.k>=2)t+=relocated();
  if(q.id==='352'&&(group===2||group===3))t+=tails(groupK,group);
  if(q.id==='330'&&group===3||q.id==='A38'&&group===3)t+=box(q.id==='330'?'box330':'boxA38',groupK);
  if(q.id==='347.1'&&group===3)t+=ratesTable(groupK,slot);
  if(q.id==='349'&&group===2&&tag.startsWith('uv'))t+=productTable(previous.filter(d=>d.kind.startsWith('uv')).length);
  if(info?.observed)t+='<p class="da-observed"><strong>実際の表の回数</strong> <span class="keep">'+math('A　40回中24回')+'</span>　<span class="keep">'+math('B　80回中48回')+'</span></p>';
  t+='<div class="active">'+formText(n.form,slot)+'</div>';
 }
 return {step:t+'</div>',folded:info?.foldPast?past:''};
}
function options(q,s){
 const a=q.nodes[s.k],kind=a.kind,items=a.options;
 const multi=kind==='multi',point=kind.startsWith('point'),bars=a.type==='bar';
 const long=multi||(!point&&!bars&&items.some(o=>o.value.length>6));
 const wrong=s.wrong;
 const feedback=wrong!==null?(multi?String(wrong):items[wrong].ifWrong):'';
 let h='<div class="drawer" id="da-options">';
 if(q.pilot)h+='<p class="prompt">'+math(a.question)+'</p>';
 if(a.type==='frequency'||q.pilot&&q.reference==='grip'&&!['C1','D1','E1','E7','E8','E9'].includes(a.id))h+=pilotArt(q,s.k);
 if(kind==='ta'||kind==='tb')h+=displayTable('coins',null,kind);
 if(narrow()&&a.stage===2&&['353','354','355.1'].includes(q.id))h+=displayTable(({'353':'vote','354':'dice','355.1':'star'})[q.id]);
 if(multi)h+='<p class="prompt">'+(a.pick?'該当する'+a.pick+'つを選びます。':'当てはまるものをすべて選びます。')+'選び直すにはもう一度押します。</p>';
 if(modern)h+='<button type="button" data-return-slot hidden>選択肢を閉じて解答欄へ</button>';
 if(feedback)h+='<div role="alert" class="retry">'+hintText(feedback)+'</div>';
 h+='<div class="ops'+(long?' long':bars?' bars':'')+'">';
 for(const [i,o] of items.entries()){
  const marked=s.marks.includes(o.value);
  const label=point?letters[i]:bars?letters[i]:'';
  let body=kind==='original'?'<span>'+choiceText(o.value)+'</span>':point?'<b>'+label+'</b>':bars?optionPlot(Number(o.value))+label:multi?'<small>'+(marked?'✓':'')+o.value+'</small><span>'+math(o.statement)+'</span>':a.type==='row'?'<small>'+circ[i]+'</small><span>'+choiceText(o.value)+'　'+draft.freq[i]+'日</span>':'<small>'+circ[i]+'</small><span>'+choiceText(o.value)+'</span>';
  const desc=point?'点'+letters[i]+'　'+o.value:bars?'柱'+letters[i]+'　高さ'+o.value+'日':null;
  h+='<button data-choice="'+i+'"'+(desc?' aria-label="'+esc(desc)+'"':'')+(multi?' aria-pressed="'+marked+'"':'')+(wrong===i?' class="wrong"':'')+'>'+body+'</button>';
 }
 h+='</div>';
 if(multi)h+='<div class="row"><span class="sub" role="status">'+s.marks.length+'個選択中</span><button data-judge class="solid">確定する</button></div>';
 if(point)h+='<details><summary>候補の座標を文字で見る</summary>'+items.map((o,i)=>'<div>'+letters[i]+'　'+math(o.value)+'</div>').join('')+'</details>';
 return h+'</div>';
}

 const q=byID[currentId];
 if(!q)throw new Error('該当する小問を開けません。');
 const a=q.nodes[index], done=!a;
 const s={...activeState(),k:index,wrong:wrongIndex,marks:a?.options.filter((_,i)=>selections.includes(i)).map(o=>o.value)??[]};
 if(a?.kind==='multi')s.wrong=checkSelection?(multiFeedback(a,s)||null):null;
 const context=(v,k)=>material(v,k)+'<p class="task">'+reading(v.task)+'</p>';
 const source=context(q,index), header=source+prior(q);
 const info=done?undefined:recallFor(q.id,index+1);
 const {step,folded}=!done&&!q.pilot?fragment(q,s,info):{step:'',folded:''};
 let solution=q.pilot?pilotSolution(q,index,s,info):solved(q,done?99:q.wait?0:a.stage-1);
 if(info&&!q.pilot)solution=recallBlock(solution+folded,info);
 const drawer=!done&&open?options(q,s):'';
 return {source,header,solution,step,drawer};
}

return {renderPaper,math,esc,multiFeedback};
}

const present = createPaper(paperContent)
const prior = createPaper(previousPaper)
const intermediate = createPaper(intermediatePaper)
const beforeChanges = createPaper(priorPracticePaper)
export const formatMath = present.math
export const setFeedback = present.multiFeedback
export function renderPaper(id, index, width, open, wrong, marks, checked, revision) {
  const ex = byCode.get(id)
  const key = questionKey(ex)
  const current = currentRevision(key)
  if (revision !== undefined && !exerciseFor(key, revision)) throw new Error('未対応の教材版です。')
  const paper = revision === undefined || revision === current ? present
    : revision === writtenRevision(key) ? beforeChanges
    : revision === writtenRevision(key) + 1 ? intermediate : prior
  return paper.renderPaper(id, index, width, open, wrong, marks, checked)
}
