// P-023 and P-022. Only parsed numbers and fixed labels enter SVG markup.
import { paperContent as data } from '../../../data/mathPractice/dataAnalysis/catalog'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const svg=(view,label,body,cls,caption='')=>'<figure class="'+cls+'"><svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" fill="#18334d" role="img" aria-label="'+esc(label)+'">'+body+'</svg><figcaption>'+caption+'</figcaption></figure>';
const line=(x1,y1,x2,y2,c='#18344d',s=1)=>'<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" fill="none" stroke="'+c+'" stroke-width="'+s+'"/>';
const tx=(x,y,t,s=15,c='#18344d')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+s+'">'+esc(t)+'</text>';
export function temperature(state){
  const {raw,classes,freq}=data.book;
  const intervals=classes.map(s=>s.replaceAll('℃',''));
  const label=i=>intervals[i]+'（℃）';
  const value=s=>/^\d{1,3}(?:\.0{1,3})?$/.test(s.normalize('NFKC').trim())?Number(s.normalize('NFKC').trim()):NaN;
  const max=Math.max(...raw.map(Number)),top=4+2*(Math.floor((max-4)/2)+1);
  const target=n=>Math.floor((Number(raw[n])-4)/2);
  const chosen=()=>state.rows.filter(x=>x>=0).length;
  const code=n=>(n+1)+'日目　'+raw[n]+'℃';
  function endpoint(){
   const x=value(state.end);
   if(!state.end.trim())return 'いちばん高い気温も入るように、最後の階級の上端を考えよう。';
   if(Number(state.end.normalize('NFKC').trim())===max)return '最高の記録をそのまま区切りにできるかな。4℃から順に区切ってみよう。';
   if(!Number.isFinite(x)||x%2)return '4℃から2℃ずつ進んだ所にある境目を、数だけで書こう。';
   if(x<top)return 'その上端で止めると、そこに入らない記録がないかな。最大の値を探そう。';
   if(x>top)return '最後の階級には記録があるかな。最大の値を含むところまでで止めよう。';
   return ''
  }
  function review(){
   const j=state.rows.findIndex((r,i)=>r!==-1&&r!==target(i));
   if(j!==-1){
    const row=state.rows[j],temp=Number(raw[j]);
    return (chosen()===30?'合計は30日です。':'')+code(j)+'を「'+intervals[row]+'」に置いています。'+(temp===6+2*row?'右端の値は「未満」に含まれるかな。':temp===4+2*target(j)?'境目と等しい値を含むのはどちらの行かな。':'気温がその行の下端以上、上端未満か確かめよう。')
   }
   const same=raw.findIndex((s,i)=>state.rows[i]===-1&&raw.some((t,j)=>t===s&&state.rows[j]!==-1));
   if(same!==-1)return code(same)+'はまだ数えていません。同じ気温の日がほかにあるときはどう数えるかな。';
   if(chosen()<30)return 'あと'+(30-chosen())+'日分です。印のない日も一つずつ数えよう。';
   return '30日分がそれぞれ該当する階級に入りました。合計だけでは見つけられない数え違いを、一つ説明してみよう。'
  }
  function chart(edit){
   let body=tx(28,17,'日',16),desc=[];
   for(let n=0;n<=10;n+=2)body+=line(36,210-n*18,356,210-n*18,n?'#aec5ce':'#18344d',n?1:2)+tx(18,215-n*18,n,16);
   for(let i=0;i<=8;i++){
    const x=36+i*40;
    body+=line(x,30,x,213,i?'#d6e2e9':'#18344d',i?1:2)+tx(x,232,4+i*2,16);
    if(i===8)break;
    const v=value(state.bars[i]);
    if(!Number.isFinite(v)||v>10)continue;
    desc.push(intervals[i]+'は'+v+'日');
    body+='<rect data-height="'+i+'" x="'+x+'" y="'+(210-18*v)+'" width="40" height="'+(v*18)+'" stroke="#006455" stroke-width="2" fill="#ade3d8" fill-opacity=".75"/>';
    if(!v)body+=tx(x+20,204,'0',15)
   }
   body+=tx(196,257,'最低気温（℃）',16);
   return svg('0 0 386 266','自分のヒストグラム。'+(desc.join('、')||'柱は未記入'),body,'myBars',edit?'図を押すか、下の欄で高さを指定します。':'')
  }
  function examine(){
   const vals=state.bars.map(value);
   for(const [i,x] of vals.entries()){
    const name=intervals[i]+'の柱。';
    if(!state.bars[i].trim())return name+'高さを決めよう。';
    if(!Number.isFinite(x))return name+'日数は単位を付けずに、0以上の整数で書こう。';
    if(x===freq[i])continue;
    if(i&&x===freq.slice(0,i+1).reduce((a,b)=>a+b,0))return name+'そこまでの日数を足していないかな。この階級だけの日数を表で見よう。';
    if(x>10)return name+'縦軸の範囲を超えています。表の行と日数を読み直そう。';
    if((i===1||i===2)&&x===freq[1]+freq[2])return name+'隣と同じ高さのときも、8℃の境目で区切ってそれぞれの日数を取ろう。';
    if(x===freq[i]*2||x*2===freq[i])return name+'縦の1目盛り分が何日かを確認しよう。';
    if(freq[i]%2&&Math.abs(freq[i]-x)===1)return name+'奇数の日数なら、隣り合う目盛線の間のどこに上端がくるかな。';
    return name+'横軸の両端を表で探し、その行の日数と上端の高さを比べよう。'
   }
   return '8本の柱が表の各行に対応しています。8℃の左右に柱が何本あるか、横軸を使って説明してみよう。'
  }
  return {endpoint, review, examine, chart, intervals, value}
}

export function boxes(two,entries){
  const labels=['左のひげの先','箱の左端','中央値','箱の右端','右のひげの先','外れ値'];
  const bands=two?['A地点','B地点']:['データ'];
  const target=two?[[40,53,60,71,80,134],[52,62,72,80,90,null]]:[[11,40,50,64,95,3]];
  const limits=two?[[26,98],[35,107]]:[[4,100]];
  const base=two?40:0,axis=two?165:102,x=v=>44+(v-base)*3.55;
  function parse(raw,j){
   const s=raw.normalize('NFKC').trim();
   if(!s)return undefined;
   if(j===5&&s==='なし')return null;
   if(!/^[0-9]{1,4}(?:\.[0-9]{1,5})?$/.test(s))return NaN;
   return Number(s)
  }
  const onAxis=v=>Number.isFinite(v)&&v>=base&&v<=base+100;
  function figure(){
   let grid='',info=[];
   for(let k=0;k<=100;k+=5){
    const u=x(k+base);
    grid+=line(u,15,u,axis,k%10===0?'#bccdda':'#e2e9ec',.8);
    if(k%10===0)grid+=tx(u,axis+21,k+base,16)
   }
   grid+=line(44,axis,405,axis);
   if(two)grid+=tx(425,axis+21,'人',15);
   entries.forEach((row,i)=>{
    const y=53+69*i,vals=row.map(parse);
    if(two)grid+=tx(18,y+5,i?'B':'A',17);
    const [a,b,c,d,e,h]=vals;
    const names=vals.map((v,j)=>onAxis(v)?labels[j]+v:v===null?'外れ値なし':'').filter(Boolean);
    info.push(bands[i]+'。'+(names.join('、')||'未記入'));
    const hasBox=onAxis(b)&&onAxis(d)&&b<=d;
    if(hasBox)grid+='<rect x="'+x(b)+'" y="'+(y-17)+'" width="'+(x(d)-x(b))+'" height="34" stroke="#006558" stroke-width="2" fill="#dff3ed"/>';
    else for(const v of [b,d])if(onAxis(v))grid+=line(x(v),y-17,x(v),y+17,'#006558',2);
    if(onAxis(c))grid+=line(x(c),y-17,x(c),y+17,'#12354b',2.6);
    if(onAxis(a)&&onAxis(b)&&a<=b)grid+=line(x(a),y,x(b),y,'#18344d',1.8);
    if(onAxis(e)&&onAxis(d)&&d<=e)grid+=line(x(d),y,x(e),y,'#18344d',1.8);
    for(const v of [a,e])if(onAxis(v))grid+=line(x(v),y-11,x(v),y+11,'#18344d',1.8);
    if(onAxis(h))grid+='<circle cx="'+x(h)+'" cy="'+y+'" r="5" stroke="#18344d" fill="#fff" stroke-width="2"/>'
   });
   return svg('0 0 441 '+(axis+30),'自分の箱ひげ図。'+info.join('。'),grid,'ownBox',two?'歩行者数（人）':'')
  }
  function issue(i){
   const values=entries[i].map(parse),goal=target[i],other=target[1-i];
   const fail=(j,text)=>({i,j,text:bands[i]+'　'+text});
   for(const [j,v] of values.entries()){
    if(v===undefined)return fail(j,labels[j]+'を記入しよう。'+(j===5?'ないと考えたら「なし」を押そう。':''));
    if(Number.isNaN(v))return fail(j,labels[j]+'は、単位を付けずに数値を入力しよう。');
    if(v===null)continue;
    if(limits[i].includes(v)&&[0,4,5].includes(j))return fail(j,'外れ値を判定する境界と、実際に記録された値を区別しよう。');
    if(!onAxis(v))return fail(j,labels[j]+'の値が横軸の外です。元の記録と目盛を確かめよう。')
   }
   const [a,b,c,d,e,h]=values;
   if(two&&values.slice(0,5).every((x,j)=>x===other[j]))return fail(0,'もう一方の地点の欄を見ていないかな。地点名と記録を照らし合わせよう。');
   if((!two&&c===51.5)||(two&&i===0&&c===58))return fail(2,'白丸の記録を先に除いていないかな。箱の位置を決めるときの記録は全部でいくつだったかな。');
   if(c!==goal[2]&&b<d&&2*c===b+d)return fail(2,'箱の両端の中点と、記録を並べたときの中央の値は同じとは限らないよ。');
   if(goal[5]!==null&&(a===goal[5]||e===goal[5]))return fail(a===goal[5]?0:4,'外れ値もひげの先に含めていないかな。白丸で表す記録を区別しよう。');
   for(let j=1;j<5;j++)if(values[j]<values[j-1])return fail(values[j-1]===goal[j-1]?j:j-1,labels[j-1]+'と'+labels[j]+'の左右の順を見直そう。');
   for(const j of [1,3])if(values[j]!==goal[j])return fail(j,labels[j]+'を決めるために、全記録を並べて'+(j===1?'前半':'後半')+'の中央を探そう。');
   if(c!==goal[2])return fail(2,two?'日数は偶数だね。中央を挟む二つの記録を使ったかな。':'記録の個数は奇数だね。中央の値の前後に同じ個数が残るかな。');
   if(h!==goal[5])return fail(5,h===null?'両方の端の記録を、それぞれの外れ値の境界と比べよう。':'白丸の位置は実際の記録にあるかな。その値は下の境界以下か、上の境界以上かな。');
   for(const j of [0,4])if(values[j]!==goal[j])return fail(j,'白丸で表す記録を除き、実際の記録のうち'+(j?'最大':'最小')+'のものまでひげを伸ばしたかな。')
  }
  const bad=issue(0)||(two&&issue(1));
  const text=bad?bad.text:'図の位置が合っています。'+(two?'共通の横軸で散らばりと分布の位置を比べ、根拠を記述しよう。':'ひげの先をどの記録に決めたか、理由を記述しよう。')
  return {figure, bands, labels, bad, text}
}
