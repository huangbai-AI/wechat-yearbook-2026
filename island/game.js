'use strict';
const $=s=>document.querySelector(s), map=$('#map'), terrain=$('#terrain'), screenBox=$('#screen'), scene=$('#scene'), walker=$('#walker');
const y=window.YEAR, num=n=>Number(n).toLocaleString('zh-CN'), esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const textures={};
for(const [key,src] of Object.entries(art)){
 document.documentElement.style.setProperty('--'+key,'url("'+src+'")');
 textures[key]=new Image(); textures[key].src=src;
}
const narrow=matchMedia('(max-aspect-ratio:11/10)'), still=matchMedia('(prefers-reduced-motion:reduce)');
const names=['暖灯酒馆','熔火山谷','金穗城堡','极光雪峰'], seasons=Array.from('春夏秋冬'), lootNames=['春樱','焰晶','金冠','冰花'];
const icon=i=>'<span class="item i'+i+'" aria-hidden="true"></span>';
const glyph=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
function heading(text,tag='h2'){
 return '<div class="royal"><'+tag+' class="sign title" '+(tag==='h2'?'id="heading"':'')+'>'+esc(text)+'<i>'+glyph('star')+'</i><i>'+glyph('star')+'</i></'+tag+'><div class="crest">'+glyph('wing')+glyph('star')+glyph('wing')+'</div></div>';
}
$('h1').outerHTML=heading($('h1').innerText,'h1');
const set=new Set();
const collectedAll=()=>set.size===names.length;
const awardName='忙里有笑';
const beforeAward=()=> '还差 '+(names.length-set.size)+' 件就能解锁隐藏成就。';
const monthNote=months=>'占我当月发出文字消息的比例，只看用词，不代表心情。'+(months.some(m=>m.tone==null)?'缺失月份留空。':'');
let here=-1, selected=0, walking=false, trip=0, mode='map', audioOn=true, ctx, master;
const guide=$('#guide');
const pins=names.map((name,i)=>{
 const el=document.createElement('button'); el.className='stop';
 el.innerHTML='<span class="seal">0'+(i+1)+'</span><span class="sign"><b>'+seasons[i]+'</b>·'+name+'</span>';
 el.onclick=()=>go(i);
 el.onfocus=()=>select(i);
 $('#stops').append(el);return el;
});
function select(n){selected=n;pins.forEach((p,i)=>p.classList.toggle('chosen',i===n))}
function update(){
 pins.forEach((p,i)=>{
  p.classList.toggle('found',set.has(i)); p.firstChild.textContent=set.has(i)?'✓':'0'+(i+1);
  p.setAttribute('aria-label',seasons[i]+'季，'+names[i]+(set.has(i)?'，已收集':'，前往'));
 });
 $('#progress').textContent=set.size+'/4';
 guide.textContent=set.size===4?'四季集齐，去成就墙看彩蛋':set.size?'还差 '+(4-set.size)+' 件道具，点下一站出发':'点击地标出发，收集年度用词';
 select([0,1,2,3].find(i=>!set.has(i))??0);
}
function sound(kind='open'){
 if(!audioOn||!(window.AudioContext||window.webkitAudioContext))return;
 try{
 if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination)}
 if(ctx.state==='suspended')ctx.resume();
 master.gain.value=1;
 const notes={open:[520,740],step:[130],find:[660,990,1320],wall:[740,1110,1480,2220],back:[580,380],tick:[840]}[kind];
 notes.forEach((hz,k)=>{
  const t=ctx.currentTime+k*.077,o=ctx.createOscillator(),g=ctx.createGain(),life=kind==='step'?.045:kind==='tick'?.065:.16;
  o.type=kind==='step'?'triangle':'sine';o.frequency.setValueAtTime(hz,t);
  o.frequency.exponentialRampToValueAtTime(hz*(kind==='step'?.36:1.06),t+life);
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.087,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+life);
  o.connect(g).connect(master);o.start(t);o.stop(t+life+.01);
 });
 }catch{}
}
$('#sound').onclick=()=>{
 audioOn=!audioOn;
 if(master)master.gain.value=audioOn?1:0;
 $('#sound').classList.toggle('off',!audioOn);
 $('#sound').setAttribute('aria-pressed',String(audioOn));
 $('#sound').setAttribute('aria-label',audioOn?'关闭音效':'开启音效');if(audioOn)sound();
};
// 路点依次为码头、酒馆、火山、城堡、雪峰，按横竖屏原画分别描出小径。
const wide={
 pins:[[16,49],[34.5,34],[62,56],[81,29]],hot:[[22,60],[35,23],[62,41],[81,17]],
 nodes:[[23.6,87],[26,70.5],[38.3,31.5],[57,51.5],[79.5,25]],
 curves:['C20 85 18 77 21 74Q22 72 26 70.5','C30 69 32 66 38 65C46 65 47 60 41 58S30 50 41 46S48 40 39 39S35 34 38.3 31.5','C40 34 44 34 46 39S50 52 57 51.5','C65 52 72 47 72 36S84 34 79.5 25'],
 lights:[[16.5,64],[18,64],[23,59],[23.7,66],[23,85],[59,44],[34.5,19],[81,13]],
 falls:[[52.8,72,13],[71.6,69,12],[89.3,55,11]],water:89
};
const tall={
 pins:[[22,55],[24,39],[69,54],[73,27]],hot:[[32,66],[27,33],[67,45],[76,21]],
 nodes:[[36,81],[39,71],[35,38.5],[54,53.6],[71,26]],
 curves:['C24 79 23 74 39 71','C59 69 62 66 47 64S53 59 39 57S21 52 36 49S37 45 29 43S26 40 35 38.5','C54 41 39 48 54 53.6','C91 52 87 38 70 36S58 33 68 32S62 27 71 26'],
 lights:[[22,67],[24,67],[33,64],[32,78],[40,79],[61,47],[27,31],[76,20]],
 falls:[[68,68,10],[81,65,9],[89,40,6]],water:84
};
let layout,paths,W,H;
const canvas=$('#weather'),g=canvas.getContext('2d'),sprite=walker.firstChild.getContext('2d');
function place([x,z]){walker.style.left=x+'%';walker.style.top=z+'%'}
function resize(){
 layout=narrow.matches?tall:wide;
 W=canvas.width=terrain.offsetWidth; H=canvas.height=terrain.offsetHeight;
 pins.forEach((p,i)=>{p.style.left=layout.pins[i][0]+'%';p.style.top=layout.pins[i][1]+'%'});
 paths=layout.curves.map((d,i)=>{
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');
  p.setAttribute('d','M'+layout.nodes[i].join(' ')+d);return p;
 });
 if(!walking)place(layout.nodes[here+1]);paint(0);
}
const palette={k:'#21132a',b:'#5c3025',h:'#a45826',s:'#ffcf93',w:'#fff1bb',r:'#e87820',y:'#ffc12c',n:'#213965',u:'#4d78b3'};
const body=[
 '         kk  kk','       kkbbkkbk','     kkbkhhbbbk kk','    kbhhhbbhbbbkbbk','    kbhhbbbbbbhbbk','   kbbbbhbbbbbbhhbk','  kbbkbbbkbbsbkbkbbk','   kbbkbksksskskbkk','   kbkkswsssssswsk','    kksssksssskskk','    ksssskssssksk','     ksrssssssrrk','      kksswwsskk','    kbbkyyyyyyyk','   kbhbkyrrrrrkyyk','   kbkkknuyyunkkyyyk','   kbhkunukkunukkryyk','   kbbkssknnnksk kkrk','    kkksskyyyksk   kk','      kkkbbbbkkk','       knnkkunnk'];
function drawHero(frame=0,left=false){
 sprite.clearRect(0,0,24,26);sprite.save();
 if(left){sprite.translate(24,0);sprite.scale(-1,1)}
 const rows=body.concat(frame===1?['      knnk  knnk','     kbbbk  kbbk','     kkkkk  kbbbk','            kkkkk']:frame===2?['       kunnk knnk','      kbbbk  kbbbk','     kbbbbk  kkkkk','     kkkkkk']:['       knnk knnk','      kbbbk kbbbk','      kbbbk kbbbk','      kkkkk kkkkk']);
 rows.forEach((r,j)=>Array.from(r).forEach((c,i)=>{if(palette[c]){sprite.fillStyle=palette[c];sprite.fillRect(i,j+(frame===0&&j<20?1:0),1,1)}}));
 sprite.restore();
}
function go(n){
 if(walking||n<0||n>3)return;
 if(screenBox.open)screenBox.close();
 mode='map';select(n);sound('tick');
 const seq=[],dir=n>here?1:-1;
 for(let i=here;i!==n;i+=dir)seq.push(dir===1?i+1:i);
 const token=++trip;
 const arrive=()=>{here=n;walking=false;place(layout.nodes[n+1]);drawHero();visit(n)};
 if(!seq.length||still.matches)return arrive();
 walking=true;const start=performance.now(),duration=420+seq.length*305;let last=-1;
 function walk(t){
  if(token!==trip)return;
  let u=Math.max(0,(t-start)/duration)*seq.length;
  if(u>=seq.length)return arrive();
  const p=paths[seq[Math.floor(u)]],len=p.getTotalLength(),d=(dir===1?u%1:1-u%1)*len,a=p.getPointAtLength(d),b=p.getPointAtLength(d+dir*.3);
  place([a.x,a.y]);const frame=Math.floor((t-start)/113);drawHero(1+frame%2,b.x<a.x);
  if(frame!==last&&frame%2===0)sound('step');last=frame;requestAnimationFrame(walk);
 }
 requestAnimationFrame(walk);
}
function stopWalk(){trip++;walking=false;place(layout.nodes[here+1]);drawHero()}
terrain.onclick=e=>{
 if(e.target.closest('button'))return;
 const r=terrain.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,z=(e.clientY-r.top)/r.height*100;
 const n=layout.hot.findIndex(([a,b])=>Math.abs(a-x)<(narrow.matches?20:10)&&Math.abs(b-z)<10);
 if(n>=0)go(n);
};
function halo(x,z,s,c){
 const grad=g.createRadialGradient(x,z,0,x,z,s);grad.addColorStop(0,c);grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(x-s,z-s,2*s,2*s);
}
function paint(ms){
 const t=ms/1000,scale=Math.max(1.1,Math.min(W,H)/520);
 g.clearRect(0,0,W,H);
 g.save();g.scale(W/100,H/100);
 g.globalAlpha=.13;
 for(let i=0;i<3;i++)halo((t*2+i*38)%140-20,37+i*15,21,'#081846');
 g.restore();
 g.save();g.scale(W/100,H/100);
 g.lineCap='round';g.setLineDash([.04,narrow.matches?2:1.35]);g.lineDashOffset=-t*.6;
 paths.forEach((p,i)=>{
  const path=new Path2D(p.getAttribute('d'));g.shadowColor='#ff8218';g.shadowBlur=scale*6;
  g.strokeStyle='#fdbb3a';g.lineWidth=.64;g.stroke(path);g.strokeStyle='#ffffbd';g.lineWidth=.37;g.stroke(path);
 });g.restore();
 g.globalCompositeOperation='lighter';
 for(let i=0;i<66;i++){
  const x=((i*71.235)%100)*W/100,z=((i*13.12)%(narrow.matches?20:14))*H/100,r=(1+Math.sin(t*2+i*17))*scale;
  g.fillStyle='#d0ecffbe';g.fillRect(x-r,z-r/4,2*r,r/2);g.fillRect(x-r/4,z-r,r/2,2*r);
 }
 layout.lights.forEach(([x,z],i)=>{halo(x*W/100,z*H/100,scale*(13+3*Math.sin(4*t+i)+Math.sin(8*t+i)),i===7?'#5cffffa0':'#ff91268a')});
 for(let i=0;i<98;i++){
  const x=(i*19.126+Math.sin(t+i)*.7)%100,z=layout.water+(i*13.18)%(100-layout.water);
  g.fillStyle='rgba(109,211,255,'+(.23+.22*Math.sin(2*t+i*3))+')';
  g.fillRect(x*W/100,z*H/100,scale*(i%8+2),scale);
 }
 layout.falls.forEach(([x,z,h])=>{
  for(let i=0;i<19;i++){
   g.fillStyle='#b8e7ff54';g.fillRect((x+Math.sin(i*47)*1.1)*W/100,(z+(t*16+i*13.4)%h)*H/100,scale,scale*(i%6+1));
  }
 });
 g.globalCompositeOperation='source-over';
}
let lastPaint=0;
function tick(t){if(!screenBox.open&&!still.matches&&t-lastPaint>40){paint(t);lastPaint=t}requestAnimationFrame(tick)}
new ResizeObserver(resize).observe(terrain);resize();drawHero();update();requestAnimationFrame(tick);
const btn=(action,label,bright=false)=>'<button class="sign'+(bright?' primary':'')+'" data-action="'+action+'">'+label+'</button>';
const actions=(...arr)=>'<div class="actions">'+arr.join('')+'</div>';
const page=html=>'<div class="paper"><div class="pages" tabindex="0">'+html+'</div></div>';
const word=i=>y.words[i], prize=i=>word(i)?'「'+word(i).word+'」':lootNames[i];
function show(kind,title,html){
 stopWalk();mode=kind;
 screenBox.className=kind;
 scene.innerHTML=heading(title)+html;
 if(!screenBox.open)screenBox.showModal();
 const target=scene.querySelector('.pages')||scene.querySelector('.actions .primary')||scene.querySelector('button');
 target?.focus({preventScroll:true});
 scene.getAnimations().forEach(a=>a.cancel());if(!still.matches)scene.animate([{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:220});
}
function back(){stopWalk();screenBox.close();mode='map';update();sound('back')}
screenBox.oncancel=e=>{e.preventDefault();back()};
function help(){
 sound(); show('help','冒险指南',page('<h3>从码头出发</h3><p>点地标或路牌，小人会走过去。用键盘时，方向键选站，回车出发，按 Esc 回到地图。</p><h3>四件道具，四个词</h3><p>每到一站，你就能拾起一个年度用词。集齐四件，去星空成就墙揭晓隐藏成就。</p><h3>想一口气看完？</h3><p>直接打开年度战报，往下翻就能看完整年，随时能看玩家卡、保存长图。</p>')+actions(btn('report','看战报'),btn('go0','去暖灯酒馆',true)));
}
$('#help').onclick=help;
function details(i){
 const s=y.seasons[i];return '<h3>'+esc(s.title)+'</h3><p>'+esc(s.story)+'</p>'+(s.detail?'<p>'+esc(s.detail)+'</p>':'');
}
function visit(i){
 if(!y)return missing();
 const found=set.has(i);set.add(i);update();sound(found?'open':'find');
 const next=[1,2,3].map(k=>(i+k)%4).find(k=>!set.has(k));
 const unlock=collectedAll()&&!found;
 const ribbon=unlock?'<div class="unlock" role="status">✦ 四季集齐 · 隐藏成就已解锁 ✦</div>':'';
 show('visit',seasons[i]+' · '+names[i],page(ribbon+details(i)+'<div class="loot"><div class="tile">'+icon(i)+'<div><small>'+(found?'已收藏':'拾取')+' · '+lootNames[i]+'</small><br><b>'+esc(prize(i))+'</b>'+(word(i)?' × '+num(word(i).count):'')+'</div></div></div>')+actions(btn('report','战报卷轴'),collectedAll()?btn('wall',unlock?'揭晓隐藏成就':'重看隐藏成就',true):btn('go'+next,'去'+names[next]+' ›',true)));
}
function missing(){show('empty','战报尚未装入',page('<p>请将年度数据与网页放在同一个年报文件夹中，再重新打开。</p>')+actions(btn('back','回到地图',true)))}
function monthRows(){
 return Array.from({length:12},(_,j)=>y.months.find(m=>m.month===j+1)||{month:j+1,tone:null});
}
function toneStory(){
 const m=monthRows().filter(m=>Number.isFinite(m.tone));
 if(!m.length)return '可统计的月份暂缺。';
 const peak=m.reduce((a,b)=>a.tone>=b.tone?a:b);
 return peak.month+' 月，我发出的文字里，有 '+peak.tone+'% 带着笑声或积极用词。';
}
function clockLabel(){return String(y.peakHour).padStart(2,'0')+':00'}
function overview(){return '我最常按下发送键的时间，是 '+y.peakHour+' 点到 '+((y.peakHour+1)%24)+' 点。'+(y.words[1]?'这一年，「'+y.words[0].word+'」比「'+y.words[1].word+'」还多了 '+num(y.words[0].count-y.words[1].count)+' 次。':'')}
function report(){
 if(!y)return missing();
 sound();
 const stats=[['我发出的消息',num(y.sent)+' 条'],['发消息天数',num(y.activeDays)+' 天'],['最常发送时段',clockLabel()+' 起']];
 const list=monthRows(), max=Math.max(1,...list.map(m=>m.tone||0));
 const content='<section><h3>黄白的微信足迹 <span class="period">'+esc(y.period)+'</span></h3><div class="stats">'+stats.map(([l,v])=>'<div class="tile"><small>'+l+'</small><b>'+v+'</b></div>').join('')+'</div><p>'+esc(overview())+'</p></section>'+
 '<section><h3>我总把这些词挂在嘴边</h3><div class="words">'+y.words.map(w=>'<span>'+esc(w.word)+' × '+num(w.count)+'</span>').join('')+'</div></section>'+
 '<section><h3>和谁聊得最多？</h3>'+y.top.map((a,i)=>'<div class="rank"><span>'+(i+1)+' · '+esc(a.alias)+'</span><em><i style="width:'+a.count/y.top[0].count*100+'%"></i></em><b>'+num(a.count)+' 条</b></div>').join('')+'<div class="note">匿名私聊榜，按双方收发的消息总数排名。</div></section>'+
 '<section><h3>每月的笑声与积极用词</h3><p>'+esc(toneStory())+'</p><div class="bars">'+list.map(m=>'<div title="'+m.month+'月 '+(m.tone==null?'':m.tone+'%')+'"><small>'+(m.tone==null?'':+m.tone.toFixed(1))+'</small><i style="height:'+(m.tone==null?0:Math.max(1,m.tone/max*55))+'%"></i><span>'+m.month+'</span></div>').join('')+'</div><div class="note">1 至 12 月（%）。'+monthNote(list)+'</div></section>'+
 y.seasons.map((s,i)=>'<section><div class="note">'+seasons[i]+' · '+names[i]+'</div>'+details(i)+'</section>').join('')+
 '<section><h3>自制年度称号 · '+esc(y.persona)+'</h3><p>'+(collectedAll()?'隐藏成就「'+awardName+'」 · '+esc(y.surprise):beforeAward())+'</p><div class="note">'+esc(y.period)+'<br>'+esc(y.scope)+'</div></section>';
 show('report','2026 年度冒险战报',page(content)+actions(btn('wall','看玩家卡'),btn('export','导出完整长图',true)));
}
function wall(){
 if(!y)return missing();
 const full=collectedAll();
 sound(full?'wall':'open');
 const items=names.map((name,i)=>{
  const has=set.has(i);
  const title=has?word(i)?.word||lootNames[i]:'未拾取';
  const detail=has&&word(i)?num(word(i).count)+' 次':name;
  return '<button data-action="go'+i+'" class="'+(has?'':'empty')+'">'+icon(i)+'<span class="sign">'+esc(title)+'</span><small>'+esc(detail)+'</small></button>';
 }).join('');
 const reward=full
  ? '<div class="award" role="status">✦ 隐藏成就 · '+awardName+' ✦</div><p>'+esc(y.surprise)+'</p>'
  : '<p>'+beforeAward()+'</p>'+btn('go'+names.findIndex((_,i)=>!set.has(i)),'继续探索 ›');
 const card='<div class="card '+(full?'earned':'basic')+'"><div class="hero"></div><h3>黄白 · LV.2026</h3><div class="persona">自制称号 · '+esc(y.persona)+'</div>'+reward+'</div>';
 show('wall','星空成就墙 '+set.size+'/'+names.length,'<div class="hall"><div class="plinths">'+items+'</div>'+card+'</div>'+actions(btn('report','战报卷轴'),btn('export','导出完整长图',true)));
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-action]')?.dataset.action;if(!a)return;
 if(a.startsWith('go'))return go(+a.slice(2));
 ({back,report,wall,export:()=>savePoster(e.target.closest('button'))})[a]?.();
});
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||screenBox.open)return;
 if(e.key==='Escape'){stopWalk();return}
 if(walking)return;
 if(e.key.startsWith('Arrow')){
  e.preventDefault();let n=(selected+(['ArrowRight','ArrowUp'].includes(e.key)?1:3))%4;
  pins[n].focus({preventScroll:true});sound('tick');
 }else if((e.key==='Enter'||e.key===' ')&&!e.target.closest('button')){e.preventDefault();go(selected)}
 else if('1234'.includes(e.key)&&e.key.length===1)go(+e.key-1);
});
