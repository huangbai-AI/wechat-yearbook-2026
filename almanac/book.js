'use strict';
const $=s=>document.querySelector(s), stage=$('#stage'), year=window.YEAR;
const num=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2}), two=n=>String(n).padStart(2,'0');
const esc=v=>String(v??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const floralCuts=[[10,160,402,600],[417,160,417,600],[854,160,432,600],[1300,160,474,600]];
const inkPlates={};
for(const [key,src] of Object.entries(plates)){
 const img=new Image();img.src=src;inkPlates[key]=img;
 document.documentElement.style.setProperty('--'+key,'url('+src+')');
}
function paperTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=260;
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(260,260);
 for(let i=0;i<img.data.length;i+=4){
  const shade=Math.floor(Math.random()*116+129);
  img.data.set([shade,shade,shade,255],i);
 }
 ctx.putImageData(img,0,0);
 document.documentElement.style.setProperty('--grain','url('+canvas.toDataURL()+')');
 return canvas;
}
const texture=paperTexture();
const corners=['tl','tr','bl','br'].map(k=>'<svg class="edge '+k+'" viewBox="0 0 32 32" aria-hidden="true"><use href="#corner"/></svg>').join('');
const seal=(a,b)=>'<span class="seal">'+a+'<br>'+b+'</span>';
const action=(name,attr,arrow=true)=>'<button class="action" '+attr+'>'+name+(arrow?'<b aria-hidden="true">→</b>':'')+'</button>';
const divider='<div class="divider" aria-hidden="true">◇❖◇</div>';
let page=0,locked=false,muted=false,audio,bus,fortune=-1,stamped=false,season=0,month=-1;
const wishes=[
 ['趁热吃饭','明年再碰上饭点剪片，我先点保存。你看，片子能接着剪，面可不等人。'],
 ['开头有戏','明年拍片，我先把开头的三秒放给你看。你要是想看下一秒，这个开头就留了。'],
 ['早点回家','下次点完导出，我就给家里发个消息。今天回家吃饭，给我留双筷子。']
];
const calendar=[
 ['2026','笑着改稿<br>按时吃饭','只顾剪片<br>放凉了饭'],
 ['常说','说声辛苦<br>再笑两声','只顾催稿<br>忘了道谢'],
 ['常聊','聊完导出<br>聊聊回家','忙完再说<br>一拖再拖'],
 ['四季','拾起小事<br>慢慢翻看','只剩数字<br>忘了故事']
];
function soundReady(){
 if(muted)return;
 try{
  if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();bus=audio.createGain();bus.connect(audio.destination)}
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function sound(kind){
 if(muted||!audio)return;
 const now=audio.currentTime;
 function tick(at,len,frequency,level,quality){
  const n=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter();
  const b=audio.createBuffer(1,Math.ceil(audio.sampleRate*len),audio.sampleRate),v=b.getChannelData(0);
  for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;
  f.type='bandpass';f.frequency.value=frequency;f.Q.value=quality;
  n.buffer=b;n.connect(f);f.connect(g);g.connect(bus);
  g.gain.setValueAtTime(0,now+at);g.gain.linearRampToValueAtTime(level,now+at+.004);g.gain.exponentialRampToValueAtTime(.0001,now+at+len);
  n.start(now+at)
 }
 if(kind==='paper'){tick(0,.42,2100,.22,.7);for(let i=0;i<21;i++)tick(i*.012,.048,1300+Math.random()*3500,.15+Math.random()*.09,.85)}
 else if(kind==='stamp'){tick(0,.2,180,1.2,.7);tick(.012,.1,750,.29,1)}
 else if(kind==='shake'){for(let i=0;i<9;i++)tick(i*.06,.14,530+Math.random()*700,.95,11)}
 else tick(0,.12,920,.42,5)
}
$('#sound').onclick=e=>{
 muted=!muted;if(!muted){soundReady();if(bus)bus.gain.value=1;sound('soft')}else if(bus)bus.gain.value=0;
 const btn=e.currentTarget;btn.classList.toggle('mute',muted);btn.title=muted?'开启声音':'关闭声音';btn.setAttribute('aria-label',btn.title)
};
function leaf(n){
 const [head,yes,no]=calendar[n];
 return '<span class="'+(n?'bigword':'large')+'">'+head+'</span><span class="rules"><div><i>宜</i><p>'+yes+'</p></div><div><i>忌</i><p>'+no+'</p></div></span><span class="curl"></span>'
}
function pad(n){
 return '<div class="pad"><div class="binding"><i class="pin"></i><span>微信年历 · '+year.activeDays+' 天有信</span></div><div class="padBase"><div class="stubs">'+('<i></i>'.repeat(12))+'</div><div aria-hidden="true" class="paper">'+leaf(n+1)+'</div><button class="paper leaf" aria-label="下拉或点击撕下一页">'+leaf(n)+'</button></div><button class="hint" data-advance><b>↓</b> 下拉撕一页</button></div>'
}
function records(n){
 const list=n===1?year.words:year.top;
 return '<ol class="list '+(n===1?'words':'')+'">'+list.map((x,i)=>'<li><i>'+two(i+1)+'</i>'+esc(n===1?x.word:x.alias)+'<span></span><b>'+num(x.count)+'</b>'+(n===1?'次':'条')+'</li>').join('')+'</ol>'
}
function right(n){
 let panel='';
 if(n===0){
  const name=year.persona;
  panel=seal('黄白','私印')+'<div class="eyebrow">微信年报</div><h1 class="label">黄白的年度称号</h1><p class="title" style="--size:'+Math.min(5.4,26/[...name].length)+'em">'+esc(name)+'</p>'+divider+'<p class="total">我发出了 <strong>'+num(year.sent)+'</strong> 条消息</p>';
 }else if(n===1){
  panel='<h2 class="eyebrow">我的口头禅</h2>'+records(n)+divider+'<p class="note">这一年，'+two(year.peakHour)+' 点到 '+two((year.peakHour+1)%24)+' 点，我发的消息最多。</p>'
 }else{
  panel='<h2 class="eyebrow">私聊往来排行</h2>'+records(n)+divider+'<p class="note">按双方消息合计，名字都换成了代号。</p>'
 }
 return '<div class="rcol"><article class="panel">'+corners+panel+'</article>'+action(['看我的口头禅','看看常聊的人','展开四季回忆'][n],'data-advance')+'</div>'
}
function attachTear(){
 const el=$('.leaf');let start=null;
 el.onpointerdown=e=>{
  if(e.button!==0||locked)return;
  soundReady();el.setPointerCapture(e.pointerId);start=e.clientY;el.style.transition='none'
 };
 el.onpointermove=e=>{
  if(start===null||reduce.matches)return;
  const p=Math.max(0,Math.min(.48,(e.clientY-start)/el.offsetHeight));
  el.style.transform='translateY('+p*68+'%) rotateX('+(-30*p)+'deg) rotate('+(-7*p)+'deg)';
  el.lastElementChild.style.width=(24+58*p)+'%'
 };
 function reset(){el.style.transition='';el.style.transform='';el.lastElementChild.style.width='';start=null}
 el.onpointercancel=reset;
 el.onpointerup=e=>{
  if(start===null)return;
  const d=e.clientY-start;start=null;
  if(d>Math.min(56,el.offsetHeight*.15)||Math.abs(d)<7)advance();else reset()
 };
 el.onclick=e=>{if(!e.detail)advance()}
}
function advance(){
 if(locked||page>=4)return;
 soundReady();sound('paper');
 if(page>=3||reduce.matches){show(page+1);return}
 locked=true;
 const el=$('.leaf');el.style.setProperty('--from',el.style.transform||'translateY(0)');el.classList.add('leafout');
 document.body.classList.add('tearing');
 setTimeout(()=>{locked=false;document.body.classList.remove('tearing');show(page+1)},590)
}
function blossoms(i){
 const [x,y,w,h]=floralCuts[i];
 return '<svg class="botanical" aria-hidden="true" viewBox="'+[x,y,w,h].join(' ')+'"><image href="'+plates.flowers+'" width="1774" height="887"/></svg>'
}
function ridgeData(){
 const valid=year.months.filter(m=>m.tone!=null).map(m=>m.tone);
 const top=Math.max(...valid,1),bottom=Math.min(...valid,top),range=Math.max(top-bottom,1);
 return year.months.map((m,i)=>[25+i*50,m.tone==null?null:102-((m.tone-bottom)/range)*75])
}
function ridges(){
 const points=ridgeData();let path='',first=true,area='',labels='';
 for(let i=0;i<points.length;i++){
  const [x,y]=points[i];
  labels+='<text x="'+x+'" y="141">'+(i+1)+'</text>';
  if(y==null){first=true;continue}
  path+=(first?'M':'L')+x+' '+y+' ';
  if(!first)area+='M'+(x-50)+' 117V'+points[i-1][1]+'L'+x+' '+y+'V117Z';
  first=false
 }
 const hills='<g opacity=".58" stroke-width="1" stroke="#bd873d">'+Array.from({length:8},(_,i)=>'<path d="'+path+'" transform="translate(0 '+(18+i*13)+') scale(1 '+(.84-.091*i)+')"/>').join('')+'</g>';
 return '<div class="graph"><svg viewBox="0 0 600 150" aria-hidden="true"><defs><linearGradient id="slope" x2="0" y2="1"><stop stop-color="#cfa558" stop-opacity=".6"/><stop offset="1" stop-color="#d1aa65" stop-opacity=".07"/></linearGradient></defs><path fill="url(#slope)" stroke="none" d="'+area+'"/>'+hills+'<path id="ridge" d="'+path+'"/>'+labels+'</svg>'+points.map(([x,y],i)=>'<button data-month="'+i+'" class="peak '+(y==null?'blank ':'')+(i===month?'chosen':'')+'" style="left:'+x/6+'%;--y:'+(y??117)/1.5+'%" aria-label="'+(i+1)+'月 '+toneText(i)+'"></button>').join('')+'</div>'
}
function toneText(i){const t=year.months[i].tone;return t==null?'暂无记录':num(t)+'%'}
function almanac(){
 return '<div class="seasons"><div class="folds">'+year.seasons.map((s,i)=>'<button class="folio '+(i===season?'picked':'')+'" data-season="'+i+'" aria-pressed="'+(season===i)+'"><span class="serial">0'+(i+1)+'　'+['梅','荷','银杏','松'][i]+'</span><em>'+esc(s.name)+'</em>'+blossoms(i)+'<strong><span>'+esc(s.title.slice(0,i===2?4:3))+'<br class="phoneBreak">'+esc(s.title.slice(i===2?4:3))+'</span></strong></button>').join('')+'</div><div class="panel side">'+corners+'<h2>一年里的笑语</h2>'+ridges()+'<p class="readout"></p><p class="note">每月含笑声或正向词的本人文本占比，仅反映用词。</p>'+divider+'<div class="story" aria-live="polite"></div></div><div class="seasonBottom"><span>点花木翻四季，点山峰看月份</span>'+action('抽一支新年签','data-advance')+'</div></div>'
}
function seasonStory(){
 const s=year.seasons[season];
 $('.story').innerHTML='<h3>'+esc(s.name)+' · '+esc(s.title)+'</h3><p>'+esc(s.story)+'</p><small>'+esc(s.detail)+'</small>';
 $('.readout').textContent=(month+1)+' 月　'+toneText(month)+'　·　我发了 '+num(year.months[month].sent)+' 条';
 document.querySelectorAll('[data-season]').forEach((el,i)=>{el.classList.toggle('picked',season===i);el.setAttribute('aria-pressed',season===i)});
 document.querySelectorAll('[data-month]').forEach((el,i)=>el.classList.toggle('chosen',month===i))
}
function drawPage(){
 const revealed=fortune>=0;
 return '<div class="lot"><button id="cup" aria-label="摇签筒抽签"><img src="'+plates.cup+'" draggable="false" alt="竹签筒"><span>'+(revealed?'轻点签筒，换一签':'轻点或左右摇动签筒')+'</span></button><div class="lotRight"><article class="fortune"><div class="fortuneHead">2027 · '+(revealed?'上上签':'新年签')+'</div><div class="fortuneBody">'+(revealed?'<h2>'+wishes[fortune][0]+'</h2>'+divider+'<p>'+wishes[fortune][1]+'</p><div class="extra"><b>签里藏了个小发现</b><p>'+esc(year.surprise)+'</p></div><button class="mark '+(stamped?'stamped':'')+'" id="mark" aria-label="盖朱印">'+(stamped?seal('上上','吉签'):'盖印')+'</button>':'<h2>今日宜抽签</h2>'+divider+'<p>这一年，我在微信里留下了什么小习惯？</p><p>摇一摇，签里藏着答案。</p>'+seal('丙午','岁末'))+'</div></article><div class="lotActions">'+(revealed?action(stamped?'保存签卡':'盖印存卡','id="stamp"',false)+'<button class="outline" data-save>导出完整长图</button>':action('摇签筒','id="shake"',false))+'</div></div></div>'
}
function shake(){
 if(locked)return;locked=true;soundReady();sound('shake');
 $('#cup').classList.add('shaking');
 setTimeout(()=>{
  fortune=(fortune+1)%wishes.length;stamped=false;locked=false;
  show(4);$('.fortune').classList.add('rise')
 },reduce.matches?0:610)
}
function stamp(save){
 soundReady();
 if(!stamped){stamped=true;sound('stamp');$('#mark').classList.add('stamped');$('#mark').innerHTML=seal('上上','吉签');$('#stamp').textContent='保存签卡'}
 if(save)savePrint(true)
}
function attachCup(){
 const cup=$('#cup');let x=null;
 cup.onpointerdown=e=>{x=e.clientX;soundReady();cup.setPointerCapture(e.pointerId)};
 cup.onpointermove=e=>{if(x!==null&&Math.abs(x-e.clientX)>24){x=null;shake()}};
 cup.onpointercancel=cup.onpointerup=()=>{x=null};
 cup.onclick=shake;
 if($('#shake'))$('#shake').onclick=shake;
 if($('#mark'))$('#mark').onclick=()=>stamp(false);
 if($('#stamp'))$('#stamp').onclick=()=>stamp(true)
}
function show(n){
 if(locked||n<0||n>4)return;
 page=n;
 document.querySelectorAll('nav [data-page]').forEach(btn=>{
  const active=Number(btn.dataset.page)===(page===2?1:page);btn.classList.toggle('active',active);
  if(active)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current')
 });
 if(n<3){stage.innerHTML='<div class="spread">'+pad(n)+right(n)+'</div>';attachTear()}
 else if(n===3){if(month<0)month=year.months.reduce((best,m,i)=>(m.tone??-1)>(year.months[best].tone??-1)?i:best,0);season=Math.floor(month/3);stage.innerHTML=almanac();seasonStory()}
 else {stage.innerHTML=drawPage();attachCup()}
 if(n>2)stage.firstElementChild.classList.add('fade');else if(n) $('.rcol').classList.add('fade');
 $('#foot').innerHTML='<button data-page="'+(n?n-1:4)+'">'+(n?'← 上一页':'去抽签')+'</button><span class="pages">'+['总览','常说的话','聊天排行','四季回忆','新年签'].map((s,i)=>'<button aria-label="'+s+'" data-page="'+i+'" class="'+(i===n?'on':'')+'"></button>').join('')+'</span><button data-page="'+(n===4?0:n+1)+'">'+(n===4?'回到开头':'下一页 →')+'</button>';
 window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||locked)return;
 const d=b.dataset;
 if('advance' in d)return advance();
 if('page' in d){
  if(Number(d.page)===page+1)return advance();
  soundReady();sound('paper');show(+d.page)
 }
 if('season' in d||'month' in d){
  soundReady();sound('soft');
  if('season' in d){season=+d.season;month=season*3;for(let i=1;i<3;i++){const j=season*3+i;if((year.months[j].tone??-1)>(year.months[month].tone??-1))month=j}}
  else{month=+d.month;season=Math.floor(month/3)}
  seasonStory()
 }
 if('save' in d)savePrint(false)
});
document.addEventListener('keydown',e=>{
 if(locked||$('dialog').open||e.repeat)return;
 if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();if(page<4)advance();else shake()}
 if(e.key==='ArrowLeft'&&page>0){e.preventDefault();soundReady();sound('paper');show(page-1)}
});
$('#export').onclick=()=>savePrint(false);
$('.close').onclick=()=>$('dialog').close();
if(year)show(0);else stage.textContent='年报数据还没放好，请保留同目录下的共享文件夹。';
