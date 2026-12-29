'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const Y=window.YEAR, names=['春','夏','秋','冬','年度精选辑'], sides=['A1','A2','B1','B2','✦'], order=[0,1,4,2,3];
const short=n=>String(n).padStart(2,'0'), fmt=n=>n==null?'—':n.toLocaleString('zh-CN'), pct=n=>n==null?'—':n+'%', hour=n=>short(n)+':00';
const song=$('#song'), drop=$('#drop'), paper=$('#paper'), progress=$('#progress'), volume=$('#volume');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
const icons={play:'M5 2L22 12 5 22Z',pause:'M5 3H10V21H5ZM14 3H19V21H14Z',prev:'M3 4H6V20H3ZM20 4L7 12 20 20Z',next:'M18 4H21V20H18ZM4 4L17 12 4 20Z',sound:'M2 8H7L13 3V21L7 16H2ZM16 8Q20 12 16 16L15 14Q17 12 15 10ZM19 4Q26 12 19 20L18 18Q23 12 18 6Z',silent:'M2 8H7L13 3V21L7 16H2ZM16 8L19 11 22 8 23.5 9.5 20.5 12 23.5 15 22 16 19 13 16 16 14.5 15 17.5 12 14.5 9.5Z'};
let center=2,track=0,tab=0,word=0,month=0,revealed=false,transition,drag,preventTap=false,noticeTimer;
function notify(text){clearTimeout(noticeTimer);$('#notice').textContent=text;$('#notice').hidden=false;noticeTimer=setTimeout(()=>$('#notice').hidden=true,2700)}
function active(selector,index){all(selector).forEach((e,i)=>{e.classList.toggle('on',i===index);e.setAttribute('aria-pressed',String(i===index))})}
function page(n){
 clearTimeout(transition);$('.extract')?.classList.remove('extract');
 all('main>section').forEach((e,i)=>e.hidden=i!==n);active('nav button',n);
 if(n!==1){song.pause();drop.pause()}
 window.scrollTo(0,0);
}
all('nav button').forEach((e,i)=>e.onclick=()=>page(i));
$('.logo').onclick=()=>{arrange(2);page(0)};
const months=Y?.months||[], most=months.filter(m=>m.sent!=null).sort((a,b)=>b.sent-a.sent)[0];
month=most?most.month-1:0;
function arrange(i){
 center=(i+5)%5;
 all('.slot').forEach((item,j)=>{
 const d=(j-center+7)%5-2;
 item.dataset.pos=d;
 item.style.setProperty('--x',d?'calc(var(--size) * '+Math.sign(d)*(.9+.76*(Math.abs(d)-1))+')':'0px');
 item.classList.toggle('center',!d);
 item.setAttribute('aria-label',(d?'选择':'播放')+names[order[j]]+(order[j]===4?'':'季唱片'));
 });
 $('.listen span').textContent=center===2?'抽出唱片，落针播放':'播放'+names[order[center]]+'季唱片';
}
function listen(){
 if(!Y)return notify('还没有读取到年报数据');
 clearTimeout(transition);$('.center').classList.add('extract');
 select(center===2?0:order[center],true);
 transition=setTimeout(()=>page(1),reduced.matches?0:410);
}
order.forEach((i,j)=>{
 const el=document.createElement('button');el.className='slot';
 const face=i===4?'<span class="hits"><b>2026</b>年度精选辑</span><span class="band"><strong>黄白的微信</strong><small>SIDE A · B</small></span>':'<span class="season">'+names[i]+'</span><span class="number">SIDE '+sides[i]+'</span>';
 el.innerHTML='<span class="vinyl"></span><span class="jacket" style="background-image:url('+sleeves[i]+')">'+face+'</span>';
 el.onclick=()=>{if(!preventTap)j===center?listen():arrange(j)};$('.slots').append(el);
});
arrange(2);
const slots=$('.slots');
slots.onpointerdown=e=>{
 if(e.button!==0)return;
 preventTap=false;drag={x:e.clientX,y:e.clientY,id:e.pointerId};
};
slots.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 let dx=e.clientX-drag.x;
 if(Math.abs(dx)>8){preventTap=true;slots.setPointerCapture(e.pointerId);slots.classList.add('moving');slots.style.setProperty('--pull',Math.max(-115,Math.min(115,dx*.67))+'px')}
};
function release(e){
 if(!drag)return;
 const dx=e.clientX-drag.x;
 slots.classList.remove('moving');slots.style.removeProperty('--pull');drag=null;
 if(e.type==='pointerup'&&Math.abs(dx)>33)arrange(center-Math.sign(dx));
 setTimeout(()=>preventTap=false,90)
}
slots.onpointerup=slots.onpointercancel=release;
$('.browse button').onclick=()=>arrange(center-1);$('.browse button:last-child').onclick=()=>arrange(center+1);$('.listen').onclick=listen;
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,button'))return;
 if(!$('#rack').hidden){if(e.key==='ArrowLeft')arrange(center-1);if(e.key==='ArrowRight')arrange(center+1);if(e.key==='Enter')listen()}
 if(!$('#player').hidden&&e.code==='Space'){e.preventDefault();toggle()}
});
for(let i=0;i<12;i++){
 const b=document.createElement('button');b.textContent=short(i+1);b.setAttribute('aria-label',(i+1)+'月');
 b.onclick=()=>{if(Y){month=i;select(Math.floor(i/3),false);inner(3);page(1);showPage()}};
 $('.months').insertBefore(b,$('.months i:last-child'));
}
active('.months button',most?month:-1);
const title=i=>i===4?'留在片尾的声音':Y.seasons[i].title;
const stats=()=>'<div class="stats"><div><b>'+fmt(Y.sent)+'</b>条消息由我发出</div><div><b>'+fmt(Y.activeDays)+' 天</b>发过消息</div><div><b>'+hour(Y.peakHour)+'</b>发消息最多的时段</div></div>';
function showPage(){
 if($("article").getBoundingClientRect().top>innerHeight*.38||$("article").getBoundingClientRect().top<0)
 $("article").scrollIntoView({block:"start",behavior:reduced.matches?"instant":"smooth"});
}
function inner(n){
 tab=n; active('.tabs button',tab);
 if(!Y){paper.textContent='还没有读取到年报数据';return}
 let out='';
 if(!n){
 const s=Y.seasons[track];
 out=track===4?'<h2>隐藏曲 · '+(revealed?'拆开了！':'再听一会儿')+'</h2><p>'+(revealed?Y.surprise:'唱针走过三秒，看看这一年藏着什么。')+'</p><button class="pill" id="gift">打开限定收藏卡 →</button>':
 '<h2>'+s.name+' · '+s.title+'</h2><p>'+s.story+'</p><div class="fine">'+s.detail+'</div>';
 out+='<div class="tracks">'+sides.map((side,i)=>'<button><b>'+side+'</b>'+(i===4?(revealed?title(i):'隐藏曲 · ？'):names[i]+'　'+title(i))+'<span>'+(i===track&&!song.paused?'Ⅱ':'▶')+'　'+(i===4?'0:13':'0:26')+'</span></button>').join('')+'</div>';
 out+='<p class="fine">黄白的微信精选辑　·　'+Y.period+'</p>';
 }else if(n===1){
 const w=Y.words[word];
 out=stats()+'<h2>我常把哪句话挂在嘴边？</h2><div class="words">'+Y.words.map(w=>'<button>'+w.word+'</button>').join('')+'</div><h2>「'+w.word+'」　'+fmt(w.count)+' 次</h2><p>'+(word===0?"这一年，我说「辛苦」的次数，比「哈哈」还多。":"这一年，这几个字在我的短消息里排第 "+(word+1)+"。")+'</p><div class="fine">'+Y.scope+'</div>';
 }else if(n===2){
 out='<h2>我和谁聊得最多？</h2><p>这一年，我和「'+Y.top[0].alias+'」一来一回，聊了 '+fmt(Y.top[0].count)+' 条消息。</p><div class="rank">'+Y.top.map((r,i)=>'<div style="--pct:'+r.count/Y.top[0].count*100+'%"><b>'+short(i+1)+'</b>'+r.alias+'<span>'+fmt(r.count)+' 条</span></div>').join('')+'</div><p class="fine">仅统计私聊，按双方消息合计排序。聊天对象已化名。</p>';
 }else{
 const m=months[month],high=Math.max(1,...months.map(x=>x.tone||0)),lo=Math.min(...months.filter(x=>x.tone!=null).map(x=>x.tone),high-1);
 let line='',points='';
 months.forEach((m,i)=>{if(m.tone==null)return;let x=25+i*50,y=162-(m.tone-lo)/(high-lo)*130;
 line+=(months[i-1]?.tone!=null?'L':'M')+x+' '+y;
 points+='<circle cx="'+x+'" cy="'+y+'" r="'+(i===month?10:5)+'" fill="'+(i===month?'#ef5c16':'#fff2d9')+'" stroke="#dd5306" stroke-width="3"/>'});
 out='<h2>笑声和好话，落在哪几个月？</h2><svg class="chart" viewBox="0 0 600 188">'+months.map((_,i)=>'<path stroke="#27452135" stroke-dasharray="5 4" d="M'+(i*50+25)+' 15v170"/>').join('')+'<path d="'+line+'" stroke="#e95509" stroke-width="4" fill="none"/>'+points+'</svg><div class="ticks">'+months.map(m=>'<button>'+short(m.month)+'</button>').join('')+'</div><h2>'+m.month+' 月 · '+fmt(m.sent)+' 条消息</h2><p>'+(m.tone!=null?'我发的文字里，有 '+pct(m.tone)+' 带着笑声或积极用词。':'这个月没有可用的用词比例。')+'</p><div class="fine">折线只记录用词变化，不代表心情。空白处没有数据。</div>'+stats();
 }
 paper.innerHTML=out;
 if(n===0){active('.tracks button',track);all('.tracks button').forEach((b,i)=>b.onclick=()=>{i===track?toggle():select(i,true);showPage()});if($('#gift'))$('#gift').onclick=()=>page(2)}
 if(n===1){active('.words button',word);all('.words button').forEach((b,i)=>b.onclick=()=>{word=i;inner(1);showPage()})}
 if(n===3){active('.ticks button',month);active('.months button',month);all('.ticks button').forEach((b,i)=>b.onclick=()=>{month=i;inner(3);showPage()})}
}
all('.tabs button').forEach((b,i)=>b.onclick=()=>{inner(i);showPage()});
function audioLevel(){
 song.volume=+volume.value/100;drop.volume=song.volume*.44;drop.muted=song.muted;
 const quiet=song.muted||song.volume===0;
 $('#mute').innerHTML=icon(quiet?icons.silent:icons.sound);$('#mute').setAttribute('aria-label',quiet?'取消静音':'静音');
 volume.style.setProperty('--v',volume.value+'%')
}
volume.oninput=()=>{song.muted=false;audioLevel()};
$('#mute').onclick=()=>{if(+volume.value===0){volume.value=65;song.muted=false}else song.muted=!song.muted;audioLevel()};
function start(){
 drop.currentTime=0;drop.play().catch(()=>{});
 song.play().catch(e=>{if(e.name!=='AbortError')notify('请点唱片继续播放')});
}
function toggle(){if(song.paused)start();else{song.pause();drop.pause()}}
function select(i,play,keepPage=false){
 track=(i+5)%5;
 song.src=track+'.mp3';
 $('.playing img').src=sleeves[track===4?5:track];
 $('.playing b').textContent=title(track);
 $('.playing small').textContent=track===4?'隐藏曲 · 加演':'第 '+(track+1)+' 首　/　'+names[track]+'季 · '+sides[track];
 $('#rpm').textContent=(track===4?'✦':sides[track])+'  ·  33⅓ RPM';
 $('.plat').style.setProperty('--label',['#ee6514','#119888','#e78d0f','#6096a3','#d19739'][track]);
 if(play)start();
 if(!keepPage)inner(0);state();
}
function state(){
 const running=!song.paused;
 $('#deck').classList.toggle('running',running);$('#play').innerHTML=icon(running?icons.pause:icons.play);$('#play').setAttribute('aria-label',running?'暂停':'播放');
 if(!tab&&Y)inner(0);
 tick();
}
function tick(){
 const d=song.duration||(track===4?13:26),t=song.currentTime||0,f=Math.min(1,t/d);
 progress.value=f*1000;progress.style.setProperty('--v',f*100+'%');
 $('time').textContent='0:'+short(Math.floor(t))+' / 0:'+short(Math.round(d));
 $('#needle').style.transform='rotate('+(song.paused?-12:4+f*18)+'deg)';
 $('.plat .label').style.transform=reduced.matches?'none':'rotate('+(t*200)+'deg)';
 if(track===4&&!revealed&&t>=3&&!song.paused){revealed=true;if(!tab)inner(0);else notify('隐藏曲已解锁，回到曲目看看吧')}
}
let frame;function animate(){cancelAnimationFrame(frame);tick();if(!song.paused&&!reduced.matches)frame=requestAnimationFrame(animate)}
progress.oninput=()=>{if(song.duration)song.currentTime=song.duration*progress.value/1000;tick()};
song.onplay=state;song.onplaying=animate;song.onpause=state;song.ontimeupdate=song.onloadedmetadata=tick;
song.onended=()=>{if(track<4)select(track+1,true,tab!==0);else if(!$('#player').hidden&&!tab)page(2)};
$('#play').onclick=$('.plat').onclick=toggle;
$('#prev').innerHTML=icon(icons.prev);$('#next').innerHTML=icon(icons.next);
$('#prev').onclick=()=>select(track-1,true);$('#next').onclick=()=>select(track+1,true);
$('#flip').onclick=()=>{
 const platter=$('.plat');platter.classList.remove('flip');void platter.offsetWidth;platter.classList.add('flip');
 select(track<2?track+2:track===4?0:track-2,true);
};
audioLevel();
if(Y){
 $(".intro small").textContent="我在 "+fmt(Y.activeDays)+" 天里，发出了 "+fmt(Y.sent)+" 条消息。";
 select(0,false);
 $('.limited').style.backgroundImage='url('+sleeves[5]+')';
 $('.limited strong').textContent=Y.persona;$('.limited strong').style.fontSize=Math.min(8.2,63/Y.persona.length)+'cqw';
 $('#collect h2').textContent='黄白的 2026 · '+Y.persona;
 $('#collect p').textContent='我在 '+fmt(Y.activeDays)+' 天里发出了 '+fmt(Y.sent)+' 条消息。最常说的，是「'+Y.words[0].word+'」。';
}
