'use strict';
(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const data=window.NIGHT, sum=a=>a.reduce((x,y)=>x+y,0), max=a=>Math.max(...a), peak=a=>a.indexOf(max(a));
const fmt=n=>n.toLocaleString('en-US'), two=n=>String(n).padStart(2,'0');
const months=data.months.map((m,i)=>data.days.filter((_,j)=>new Date(Date.UTC(2026,0,j+1)).getUTCMonth()===i));
const hottest=peak(months.map(max)), topDay=peak(months[hottest]),hour=peak(data.hours);
const stations=[1,4,2,0,3].map(i=>data.groups[i]), station=stations.findIndex(s=>s.alias==='深夜面馆'),group=stations[station];
const changed=data.months.findIndex(m=>m.friend!==data.months[0].friend);
const last=data.months[changed], dawn=new Image();dawn.src=window.DAWN;
const names=['灯绳','挂历','旧钟','收音机','底片','显影盘','年度照片'];
const lines=['雨还没停。今晚，洗出今年最后一张照片。','灯亮了。挂历上有一天，光比别处更浓。','日戳里掉出一枚发条。试试墙上的旧钟。','钟摆敲响，收音机里传来一阵沙沙声。','收音机吐出一卷底片。看看哪一格变了。','红灯亮了。把刚曝光的相纸放进显影盘。','雨停了。天亮之前，收好这张照片。'];
const actions=['拉下灯绳','走近挂历','装上发条','调谐收音机','查看底片','去显影','取回照片'];
const notes=[
 ['开灯','我每天都发过消息。<em>'+data.active+'</em> 天里，共发出 <em>'+fmt(data.sent)+'</em> 条。'],
 ['日戳',`我发消息最多的一天是 <em>${hottest+1} 月 ${topDay+1} 日</em>，发出了 <em>${max(data.days)}</em> 条。前一天也有 ${data.days[peak(data.days)-1]} 条。`],
 ['走时',`把每天相同的时段叠在一起，<em>${hour}:00 至 ${hour}:59</em> 最忙。这个小时里，我累计发了 <em>${fmt(max(data.hours))}</em> 条。`],
 ['回声',`<em>${group.alias}</em> 最热闹的那天是 3 月 7 日。全群发了 <em>${sum(group.wave)}</em> 条，其中我发了 ${group.byMe} 条。这段统计期内，全群共 ${fmt(group.total)} 条，我发了 ${group.me} 条。`],
 ['换片',`前 11 个月，私聊消息最多的都是小麦。<em>12 月</em> 换成了 <em>${last.friend}</em>，双方合计 ${fmt(last.count)} 条。12 月只统计到 28 日。`],
 ['显影',`有 <em>${data.together} 天</em>，我在短消息里既打过「哈哈」，也说过「辛苦」。${data.winter}`]
];
const hints=[
 ['仔细看暖灯旁边，垂着一根细绳。','向下拉动绳头，或轻点它。也可以用下方的「拉下灯绳」。'],
 ['每张月签上标的，是当月单日最高条数。先选数字最大的月签。','在那个月里，找颜色最深的一天。点日期能看到条数。','选 7 月，再点 1 日。547 条，盖下日戳。'],
 ['这是一只走一整天才转一圈的钟。长短不同的光柱代表各小时发出的条数。','拖动指针，找外圈最长的光柱。可以用左右键微调。','最长的一根在 15 时，共 4,841 条。对准后上紧发条。'],
 ['红色实线是正在收听的群，黑色虚线是要找的声音。每道波形对应一个群最热闹的那天。','慢慢拖动调谐针，找下午三点到五点连续隆起、中间最高的波形。','移到第四个刻度「深夜面馆」，两条波形重合后按下录音键。'],
 ['一格底片代表一个月。画面里是当月私聊双方合计条数最多的人，用图案和化名标记。','向左拉胶卷，把和 1 月图案不同的那一格放进取景框。','12 月变成了阿澈。把第 12 格移到中间，按下曝光杆。'],
 ['把相纸拖到盘中央，或先点相纸，再点显影盘。','相纸入水后，按指示交替压低盘沿三次，让药水漫过相纸。'],
 ['点「取回照片」可以重新保存。手记里能回看所有发现，也能重新开始。']
];
let step=0,scene=0,hint=0,timer,muted=false,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let ctx,bus,noise,staticGain,started=false;
function hiss(type,hz,level,loop,duration,delay=0){
 const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime+delay;
 s.buffer=noise;s.loop=loop;f.type=type;f.frequency.value=hz;
 s.connect(f).connect(g).connect(bus);g.gain.value=level;s.start(t,loop?0:Math.random()*2);
 if(!loop){g.gain.setValueAtTime(level,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);s.stop(t+duration)}
 return g;
}
function start(){
 if(muted||!window.AudioContext)return;
 if(ctx){ctx.resume().catch(()=>{});return}
 ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=.65;bus.connect(ctx.destination);
 noise=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate);const a=noise.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 hiss('lowpass',850,.19,true);hiss('bandpass',3500,.026,true);staticGain=hiss('highpass',3100,0,true);
 setInterval(()=>{if(muted||document.hidden||step===6)return;
   if(step>=2&&step<4)fx('tick');
   hiss('bandpass',1500+Math.random()*2700,.02+Math.random()*.04,false,.12,Math.random()*.8)
 },1000);
}
function fx(kind='tap'){
 if(!ctx||muted)return;
 const [hz,duration,level]=({tick:[2300,.045,.105],tap:[1000,.075,.19],lever:[430,.19,.36],water:[330,.68,.42],shutter:[1250,.12,.42],paper:[3500,.18,.09]})[kind];
 hiss('bandpass',hz,level,false,duration);
 if(['lever','shutter','water'].includes(kind))hiss('bandpass',hz*1.7,level*.7,false,duration*.9,.095);
}
function audioState(){
 $('#sound use').setAttribute('href',muted?'#quiet':'#audio');
 $('#sound').title=muted?'打开声音':'静音';$('#sound').setAttribute('aria-label',$('#sound').title);
 $('#sound').setAttribute('aria-pressed',muted);
 if(bus)bus.gain.setTargetAtTime(muted||document.hidden?0:step===6?.12:.65,ctx.currentTime,.04)
}
function motionState(){
 document.body.classList.toggle('still',reduced);$('#less').setAttribute('aria-pressed',reduced);
 $('#less').title=reduced?'恢复动效':'减少动效';$('#less').setAttribute('aria-label',$('#less').title)
}
document.addEventListener('click',e=>{if(!started&& !e.target.closest('#sound')){started=true;start()}},{capture:true});
document.addEventListener('visibilitychange',audioState);
document.addEventListener('pointerdown',()=>$('#toast').classList.remove('on'),true);
$('#sound').onclick=()=>{muted=!muted;if(!muted){started=true;start()}audioState();toast(muted?'已静音':'已开启声音')};
$('#less').onclick=()=>{reduced=!reduced;motionState();toast(reduced?'已减少动效':'已恢复动效')};
function toast(text){clearTimeout(timer);$('#toast').textContent=text;$('#toast').classList.add('on');timer=setTimeout(()=>$('#toast').classList.remove('on'),2850)}
function bindDrag(el,down,move,end){
 let id=null;el.onpointerdown=e=>{if(id!==null||e.button!==0)return;el.setPointerCapture(id=e.pointerId);if(!started){started=true;start()}down(e)};
 el.onpointermove=e=>{if(e.pointerId===id)move(e)};
 el.onlostpointercapture=e=>{if(e.pointerId===id){id=null;end(e)}};
}
const view=$('#view'),room=$('#room'),detail=$('#detail'),sheet=$('#sheet');
const spots=[
 [25.8,35,6,23],[18.6,44.5,16.8,26],[75.5,40.5,13,23],[47,65,25,24],[14,85,24,11],[81,82,34,19],
 [47,30,25,40],[83.5,19,9,20],[65,15,11,16],[92,48,12,36],[12,69,15,16]];
const labels=[...names.slice(0,6),'雨窗','晾晒的底片','相片','放大机','药瓶'];
const clue=['窗外的灯还亮着。天快亮时，记得再来看一眼。','这是已经冲洗好的。没洗的那一卷，在桌子左下角。','照片上的桥，窗外好像也有一座。','先找到变了图案的底片，才能给相纸曝光。','瓶上写着，药水要均匀流过相纸。'];
function explore(i){
 if(step===6&&(i===5||i===6))return ending();
 if(i===7&&step===4)i=4;
 if(i>=6){fx('paper');toast(clue[i-6]);return}
 if(i===step)return enter();
 if(i<step)return journal(i);
 fx();toast(['灯还没有拉亮。','先给最忙的一天盖上日戳。','把旧钟调好，电路才会接通。','底片盒还锁在收音机里。','还没有给相纸曝光。'][step])
}
spots.forEach(([x,y,w,h],i)=>{
 let b=document.createElement('button');b.className='spot';b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
 b.setAttribute('aria-label',labels[i]);b.innerHTML=(i===0?'<span class="rope"></span>':'')+'<i></i><span class="label">'+labels[i]+'</span>';
 $('#spots').appendChild(b);b.onclick=()=>explore(i)
});
const cord=$('.spot');let startY,drop=0;
bindDrag(cord,e=>{startY=e.clientY;drop=0},e=>{drop=Math.min(85,Math.max(0,e.clientY-startY));cord.style.setProperty('--drop',drop+'px')},()=>{
 cord.style.setProperty('--drop','0px');if(drop>18&&!step)enter()
});
cord.onclick=()=>{if(!step)enter()};
$('#rain').innerHTML=Array.from({length:70},()=>`<i style="left:${Math.random()*100}%;animation-duration:${1+Math.random()*3}s;animation-delay:-${Math.random()*4}s"></i>`).join('');
function pan(smooth=true){
 const active=spots[Math.min(step,5)];
 view.scrollTo({left:room.clientWidth*(step?active[0]:31)/100-view.clientWidth/2,behavior:smooth&&!reduced?'smooth':'instant'})
}
window.addEventListener('resize',()=>pan(false));
function home(){
 if(staticGain)staticGain.gain.value=0;
 scene=0;detail.onkeydown=null;detail.hidden=true;detail.replaceChildren();document.body.classList.remove('inspect');$('#backBtn').hidden=true;
 room.dataset.step=step;cord.disabled=step>0;
 $$('.spot').forEach((b,i)=>{b.classList.toggle('lit',i===Math.min(5,step));b.classList.toggle('found',i<step)});
 $('#marks').innerHTML=notes.map((_,i)=>`<i class="${i<step?'done':i===step?'at':''}"></i>`).join('');
 $('#marks').setAttribute('aria-label','已经完成 '+step+' / 6');
 $('#line').innerHTML=(step?'<span class="discovery">'+notes[step-1][1]+'</span>':'')+lines[step];
 $('#action').textContent=actions[step]+'　→';
 $('#toast').classList.remove('on');audioState();pan()
}
function solved(){
 fx(step===4?'shutter':'lever');step++;hint=0;home();
 if(step===6)ending();
}
function enter(){
 if(step===0){cord.classList.remove('tug');void cord.offsetWidth;cord.classList.add('tug');solved();return}
 if(step===6)return ending();
 fx('paper');scene=step;detail.hidden=false;document.body.classList.add('inspect');$('#backBtn').hidden=false;
 detail.innerHTML='<article class="puzzle p'+step+'"><div id="intro"></div><div id="object"></div><div id="controls"></div></article>';
 [null,calendar,clock,radio,film,tray][step]();detail.scrollTop=0;
}
function title(name,goal){
 $('#intro').innerHTML='<small>暗室记录　/　0'+(step+1)+'</small><h2>'+name+'</h2><p>'+goal+'</p>'
}
function controls(text,button,fn,arrows=false){
 $('#controls').innerHTML=`<p id="reading" aria-live="polite">${text}</p><div class="row">${arrows?'<button id="prev" aria-label="向前一格">−</button>':''}<button class="brass" id="commit">${button}</button>${arrows?'<button id="next" aria-label="向后一格">＋</button>':''}</div>`;
 $('#commit').onclick=fn;
}
function retry(msg){fx();toast(msg);const ob=$('#object');ob.classList.remove('wrong');void ob.offsetWidth;ob.classList.add('wrong')}
function arrows(fn){
 $('#prev').onclick=()=>fn(-1);$('#next').onclick=()=>fn(1);
 detail.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();fn(e.key==='ArrowLeft'?-1:1)};
}
function popup(html){
 sheet.innerHTML='<button class="close" aria-label="关闭">×</button>'+html;$('.close').onclick=()=>sheet.close();
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;fx('paper')
}
function journal(index){
 popup(`<small>雨夜照相馆　/　2026</small><h2>冲洗手记</h2><p>暗室故事与照片均为虚构。数字来自本机可读的微信统计，人名、群名均为化名。</p>
 ${notes.slice(0,step).map(([n,v],i)=>`<p id="note${i}" class="entry"><b>0${i+1}　${n}</b>${v}</p>`).join('')}
 ${step<6?'<p>下一步　'+actions[step]+'</p>':''}<p class="scope">统计起点为 2026 年 1 月 1 日。${data.scope}</p>
 ${step?'<button class="brass" id="restart">重新开始</button>':''}`);
 if(step)$('#restart').onclick=restart;
 if(typeof index==='number')$('#note'+index)?.scrollIntoView({block:'center'})
}
function restart(){
 popup('<h2>再洗一次？</h2><p>将从拉灯绳开始，已保存的照片不会受影响。</p><div class="row"><button id="no">取消</button><button class="brass" id="yes">重新开始</button></div>');
 $('#no').onclick=()=>sheet.close();$('#yes').onclick=()=>{sheet.close();step=0;hint=0;home()}
}
function help(){
 const list=hints[step];
 popup(`<small>线索　${hint+1} / ${list.length}</small><h2>${names[step]}</h2><p>${list[hint]}</p><div class="row">${hint?'<button id="fewer">上一条</button>':''}<button class="brass" id="more">${hint===list.length-1?'知道了':'再给点提示'}</button></div>`);
 $('#more').onclick=()=>{if(hint===list.length-1)return sheet.close();hint++;help()};
 if(hint)$('#fewer').onclick=()=>{hint--;help()}
}
$('#help').onclick=help;$('#log').onclick=()=>journal();$('#backBtn').onclick=home;$('#action').onclick=enter;
document.addEventListener('keydown',e=>{
 if(sheet.open)return;
 if(!started){started=true;start()}
 if(e.key==='Escape'&&scene)home();
 if(e.key==='?'||e.key==='？')help();
 if(e.key==='Enter'&&(e.target===document.body||e.target===detail))scene?$('#commit')?.click():enter();
 if(scene>=2&&scene<=4&&!detail.contains(e.target)&&detail.onkeydown)detail.onkeydown(e);
});
function calendar(){
 title('最浓的一格','翻看月签上的单日最高条数，给我发消息最多的那天盖戳。');
 let m=0,d=-1;
 $('#object').innerHTML='<div class="paper"><div id="months"></div><div id="days"></div></div>';
 function paint(){
 $('#months').innerHTML=months.map((days,j)=>`<button class="${j===m?'selected':''}">${j+1}月<b>${max(days)}</b></button>`).join('');
 $$('#months button').forEach((b,i)=>b.onclick=()=>{m=i;d=-1;fx('paper');paint();$('#reading').textContent=(m+1)+' 月　·　颜色越深，发得越多'});
 $('#days').innerHTML=months[m].map((n,i)=>`<button aria-label="${m+1} 月 ${i+1} 日" style="--v:${n/max(data.days)};color:${n>=285?'#fff9e9':'#220f04'}">${i+1}</button>`).join('');
 $$('#days button').forEach((b,i)=>b.onclick=()=>{fx();d=i;$$('#days button').forEach(x=>x.classList.toggle('selected',x===b));$('#reading').textContent=`${m+1} 月 ${d+1} 日　·　我发了 ${months[m][d]} 条`})
 }
 controls('月签下方是当月单日最高条数','盖下日戳',()=>{if(m===hottest&&d===topDay)solved();else retry(d<0?'先点选一个日期。':m!==hottest?'其他月份还有更高的单日数字。':'日期还差一点，再找找更深的一格。')});
 paint()
}
function clock(){
 title('多走一圈的钟','一圈 24 小时。光柱越长，我发的消息越多。把指针转到最长的一根。');
 let h=8;
 $('#object').innerHTML=`<div id="dial" tabindex="0" role="slider" aria-label="时针" aria-valuemin="0" aria-valuemax="23">
 <svg viewBox="-160 -160 320 320">${data.hours.map((v,i)=>`<g transform="rotate(${i*15})"><line class="bar" y1="-44" y2="-${46+v/max(data.hours)*76}"/><text y="5" text-anchor="middle" transform="translate(0 -140) rotate(${-i*15})">${i}</text></g>`).join('')}<g id="hand"><path d="M0 -122L5 -10L3 24L-3 24L-5 -10Z" fill="#ff6a38"/><circle r="10" fill="#c88337" stroke="#ffe7ab" stroke-width="2"/></g></svg></div>`;
 const dial=$('#dial');
 function set(n){n=(n+24)%24;if(h!==n)fx('tick');h=n;$('#hand').setAttribute('transform','rotate('+h*15+')');dial.setAttribute('aria-valuenow',h);
 $$('.bar').forEach((b,i)=>b.classList.toggle('chosen',h===i));
 $('#reading').textContent=`${two(h)}:00 — ${two(h)}:59　·　我发了 ${fmt(data.hours[h])} 条`}
 function turn(e){const r=$('#dial svg').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.hypot(x,y)>18)set(Math.round(Math.atan2(x,-y)*12/Math.PI))}
 controls('','上紧发条',()=>h===hour?solved():retry('还有更长的光柱。试试旁边的刻度。'),true);
 arrows(dir=>set(h+dir));bindDrag(dial,turn,turn,()=>{});set(h)
}
function radio(){
 title('寻找同一段回声','拖动调谐针，让全群消息的实线和钟里藏着的虚线重合。');
 let chan=0;
 const path=g=>g.wave.map((v,i)=>(i?'L':'M')+(i*20+10)+','+(94-v/max(g.wave)*84)).join(' ');
 $('#object').innerHTML=`<div class="receiver"><div id="tube"><svg viewBox="0 0 480 110" preserveAspectRatio="none"><path id="signal"/><path class="trace" d="${path(group)}"/></svg></div>
 <button class="knob left" aria-label="逆时针调谐"></button><button class="knob right" aria-label="顺时针调谐"></button>
 <div class="scale"><input id="tuner" min="0" max="100" step="1" type="range" value="10" aria-label="调谐针"></div></div>`;
 const input=$('#tuner');
 function tune(val){
 input.value=val;
 let x=+input.value,n=Math.min(4,Math.floor(x/20)),diff=Math.abs(x-n*20-10);
 if(chan!==n)fx('tick');chan=n;
 const g=stations[n];$('#signal').setAttribute('d',path(g));$('#signal').style.opacity=1-diff*.065;
 $('#tube').style.setProperty('--shift',((x-n*20-10)*1.4)+'%');
 if(staticGain)staticGain.gain.value=.005+diff*.006;
 $$('.knob').forEach(b=>b.style.transform='rotate('+(x*2.4-120)+'deg)');
 $('#reading').textContent=`${g.alias}　·　${g.date}　全群 ${sum(g.wave)} 条`;
 }
 function lock(){tune(chan*20+10);fx()}
 controls('','按下录音键',()=>{lock();if(chan===station)solved();else retry('波形没有重合，再调一格试试。')},true);
 input.oninput=()=>tune(input.value);input.onchange=lock;
 arrows(dir=>tune(((chan+dir+5)%5)*20+10));
 $('.knob.left').onclick=$('#prev').onclick;$('.knob.right').onclick=$('#next').onclick;tune(10)
}
function film(){
 title('底片里换了人','每格是当月私聊条数最多的人。拉动胶卷，找出和 1 月图案不同的那一格。');
 let i=0,x0=0,origin=0,dist=0;
 const emblems=['<path d="M20 77Q60 58 65 20M54 50Q70 27 82 36Q70 51 54 50M43 59Q30 44 42 30Q49 44 43 59M55 45Q45 26 57 20Q64 32 55 45M35 64Q25 60 23 43Q36 44 35 64M42 61Q62 50 70 55Q64 66 42 61M30 70Q51 65 57 73Q37 80 30 70M63 34Q61 15 76 10Q77 23 63 34Z"/>','<path d="M60 15A33 33 0 1 0 84 61A34 34 0 0 1 60 15Z"/><path d="M72 21L75 31L85 34L75 37L72 47L69 37L59 34L69 31Z"/>'];
 $('#object').innerHTML=`<div id="gate" role="slider" tabindex="0" aria-label="月份底片" aria-valuemin="1" aria-valuemax="12"><div id="reel">${data.months.map((m,n)=>`<div class="frame"><small>26　·　${two(n+1)}</small><svg viewBox="0 0 100 90">${emblems[+(n===changed)]}</svg><strong>${m.friend}</strong></div>`).join('')}</div></div><input id="filmRange" type="range" min="1" max="12" value="1" aria-label="月份">`;
 const gate=$('#gate'),track=$('#reel'),slider=$('#filmRange');
 function set(n){
 n=Math.max(0,Math.min(11,n));if(i!==n)fx('tap');i=n;
 track.style.transform=`translateX(-${100*i}%)`;slider.value=i+1;
 gate.setAttribute('aria-valuenow',i+1);$('#reading').textContent=`${i+1} 月　${data.months[i].friend}　·　双方合计 ${fmt(data.months[i].count)} 条`
 }
 controls('','压下曝光杆',()=>i===changed?solved():retry('还是和 1 月一样的麦穗，再往后找。'),true);
 arrows(dir=>set(i+dir));slider.oninput=()=>set(+slider.value-1);
 bindDrag(gate,e=>{origin=i;x0=e.clientX;dist=0;track.classList.add('pulling')},e=>{dist=x0-e.clientX;set(origin+Math.round(dist/(track.clientWidth*.48)))},e=>{track.classList.remove('pulling');if(Math.abs(dist)<5){const r=gate.getBoundingClientRect();set(i+Math.sign(x0-r.x-r.width/2))}});set(0)
}
function tray(){
 title('让光留下来','把相纸拖进显影盘，或点选相纸，再点盘中的药水。');
 $('#object').innerHTML='<div id="bath"><button id="liquid" aria-label="显影盘中央"><img alt="" src="'+window.DAWN+'"></button></div><button id="print">银盐相纸<br>2026</button>';
 const paper=$('#print'),bath=$('#bath'),liquid=$('#liquid');let wet=false,stage=0,dx,dy,picked=false,moved=false;
 controls('相纸还在盘外。','拿起相纸',pick);
 function pick(){if(wet)return;picked=true;fx('paper');paper.classList.add('picked');$('#reading').textContent='相纸已拿起，点一下盘中央。';$('#commit').textContent='放进显影盘';$('#commit').onclick=immerse}
 function immerse(){
 if(wet)return;wet=true;paper.hidden=true;fx('water');liquid.classList.add('wet');$('#intro p').textContent='交替压低左右盘沿，让药水漫过整张相纸。';
 $('#controls').innerHTML='<p id="reading" aria-live="polite">先压左边　·　0 / 3</p><div class="row"><button id="l" class="brass">压左沿</button><button id="r" class="brass">压右沿</button></div>';
 $('#l').onclick=()=>tip(0);$('#r').onclick=()=>tip(1)
 }
 function tip(side){
 if(stage===3)return;
 if(side!==stage%2)return retry('换到另一边，让药水流过去。');
 stage++;fx('water');bath.style.transform='rotate('+(side?3:-3)+'deg)';liquid.style.setProperty('--show',[0,.15,.5,1][stage]);
 $('#reading').textContent=stage===3?'有 '+data.together+' 天，「哈哈」和「辛苦」都出现了。':(stage===1?'再压右边':'最后压左边')+'　·　'+stage+' / 3';
 if(stage===3){$('#reading').classList.add('revealed');$('#controls .row').innerHTML='<button class="brass" id="commit">取出照片</button>';$('#commit').onclick=solved;bath.style.transform='none'}
 }
 liquid.onclick=e=>{if(!wet)return picked?immerse():retry('先拿起相纸。');const r=liquid.getBoundingClientRect();tip(+(e.clientX>r.left+r.width/2))};
 paper.onclick=e=>{if(!moved||!e.detail)pick()};
 bindDrag(paper,e=>{dx=e.clientX;dy=e.clientY;moved=false},e=>{
 const x=e.clientX-dx,y=e.clientY-dy;if(Math.hypot(x,y)>6)moved=true;
 paper.style.transform=`translate(${x}px,${y}px) rotate(-4deg)`
 },()=>{const r=paper.getBoundingClientRect(),b=bath.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;paper.style.transform='';
 if(moved&&x>b.x+.1*b.width&&x<b.right-.15*b.width&&y>b.y+.1*b.height&&y<b.bottom-.1*b.height)immerse();else if(moved)retry('还没碰到药水，再往盘中央放一点。')});
}
function souvenir(){
 const c=document.createElement('canvas');c.width=1680;c.height=1570;const g=c.getContext('2d');
 g.fillStyle='#efe6d4';g.fillRect(0,0,c.width,c.height);g.drawImage(dawn,72,72,1536,1024);
 const write=(str,x,y,size,color='#422f22',font='Songti SC, STSong, serif')=>{g.fillStyle=color;g.font=size+'px '+font;g.fillText(str,x,y)};
 write('第 362 夜',78,1240,92);write('2026.01.01  —  12.28',1095,1216,40,'#8b432d','Georgia');
 write('有 '+data.together+' 天，我既说了「辛苦」，也笑出了「哈哈」。',80,1355,55);
 write('本人发出 '+fmt(data.sent)+' 条微信消息　 /　 '+data.active+' 天　 /　 短消息同日用词统计',82,1450,36);
 write('雨夜照相馆　 ·　 虚构影像',1200,1510,28,'#80634f');
 return c.toDataURL('image/png')
}
function ending(){
 scene=6;detail.hidden=false;document.body.classList.add('inspect');$('#backBtn').hidden=false;fx('shutter');
 detail.innerHTML=`<article class="ending"><div class="photo"><img alt="天亮了，猫在窗边看着雨后的街巷"></div><div class="farewell"><small>雨夜照相馆　/　冲洗完成</small><h2>天亮了。</h2><p>有 <em>${data.together} 天</em>，我在短消息里<br>既打过「哈哈」，也说过「辛苦」。</p><p>这一年，我发出了 ${fmt(data.sent)} 条消息。<br>这张照片，留给忙完还能笑的自己。</p><div class="row"><a id="save" class="brass" download="第362夜-2026.png">保存年度照片</a><button id="again">再玩一次</button></div><small id="saved">照片为虚构场景　·　长按图片也可保存</small></div></article>`;
 $('#again').onclick=restart;detail.scrollTop=0;
 const photo=$('.photo img'),link=$('#save');
 function ready(){const url=souvenir();photo.src=url;link.href=url;link.onclick=()=>{fx('shutter');$('#saved').textContent='已请求保存。若未下载，可长按照片保存。'}}
 if(dawn.complete)ready();else dawn.onload=ready
}
motionState();home();pan(false)
})();
