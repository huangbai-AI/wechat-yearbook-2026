'use strict'
const $=q=>document.querySelector(q),Y=window.YEAR,desk=$('#desk'),base=$('#content'),modals=$('#float')
const num=n=>n.toLocaleString('zh-CN'), pad=n=>String(n).padStart(2,'0'), reduced=matchMedia('(prefers-reduced-motion: reduce)')
let level=1,stage='home',sound=true,ctx,bus,timer,printTimer,progress=0,anim=0
function now(){let d=new Date();$('time').textContent=pad(d.getHours())+':'+pad(d.getMinutes())}
now();setInterval(now,20000)
function toast(s){clearTimeout(timer);$('#notice').textContent=s;timer=setTimeout(()=>$('#notice').textContent='',2800)}
function wake(){
 if(!sound)return
 try{
 if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.gain.value=.65;bus.connect(ctx.destination)}
 if(ctx.state==='suspended')ctx.resume()
 }catch(e){sound=false;toast('这个浏览器暂时无法播放声音')}
}
function tick(freq=650,dur=.047,strength=.06,noise=false){
 if(!ctx||!sound)return
 const n=ctx.currentTime,g=ctx.createGain(),o=noise?ctx.createBufferSource():ctx.createOscillator()
 if(noise){
 const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*dur),ctx.sampleRate),samples=b.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(.4+.6*(i%135<35))
 o.buffer=b
 }else{o.type='triangle';o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.58,n+dur)}
 g.gain.setValueAtTime(strength,n);g.gain.exponentialRampToValueAtTime(.0001,n+dur)
 o.connect(g);g.connect(bus);o.start();o.stop(n+dur)
}
function head(i){tick(1200+i%4*100,.056,.072);tick(0,.07,.13,true);tick(158,.12,.09)}
$('#sound').onclick=()=>{sound=!sound;if(sound)wake();if(bus)bus.gain.value=sound?.65:0;let b=$('#sound');b.ariaPressed=!sound;b.title=b.ariaLabel=sound?'静音':'打开声音';tick();toast(sound?'声音已开启':'已静音')}
function box(id,title,body,target=base,actions=true){
 let w=document.createElement('section');w.className='window';w.id=id
 w.innerHTML='<header class="bar"><span>'+title+'</span>'+(actions?'<button aria-label="最小化">−</button><button aria-label="切换大小">□</button>':'')+'<button aria-label="关闭">×</button></header>'+body
 target.append(w);w.style.zIndex=++level
 const bar=w.firstElementChild
 w.addEventListener('pointerdown',()=>w.style.zIndex=++level)
 bar.onpointerdown=e=>{
 if(e.target.closest('button')||w.classList.contains('max'))return
 e.preventDefault()
 const r=w.getBoundingClientRect(),dx=r.left+r.width/2-e.clientX,dy=r.top+r.height/2-e.clientY
 bar.setPointerCapture(e.pointerId)
 bar.onpointermove=a=>{
 w.style.left=Math.max(r.width/2-8,Math.min(innerWidth-r.width/2+8,a.clientX+dx))+'px'
 w.style.top=Math.max(r.height/2,Math.min(Math.max(r.height/2,desk.clientHeight-r.height/2),a.clientY+dy))+'px'
 }
 bar.onlostpointercapture=()=>bar.onpointermove=null
 }
 bar.lastElementChild.onclick=()=>{if(!actions){w.remove();return}if(w.id==='main'){w.hidden=true;$('#tip')?.remove();toast('点击任务栏可恢复小票')}else w.hidden=true}
 if(actions){
 bar.children[1].onclick=()=>bar.lastElementChild.click()
 bar.children[2].onclick=()=>{w.classList.toggle('max');w.style.left=w.style.top=''}
 }
 return w
}
function dialog(title,html){
 $('#dialog')?.remove();const w=box('dialog',title,'<p>'+html+'</p><button>知道了</button>',modals,false)
 w.lastElementChild.onclick=()=>w.remove()
}
function reset(name,label){
 stage=name;clearInterval(printTimer);clearTimeout(anim);base.replaceChildren();modals.replaceChildren();$('#open span').textContent=label;$('#notice').textContent=''
}
function sparks(){
 return [[16,27,'#49e837'],[9,47,'#ffd500'],[80,21,'#ffce00'],[87,47,'#5ded41'],[69,8,'#aa5df4']].map(([x,y,c],i)=>'<i aria-hidden="true" class="spark" style="left:'+x+'%;top:'+y+'%;color:'+c+';animation-delay:-'+i*.45+'s"></i>').join('')
}
function home(){
 halt();pg=1
 reset('home','年度小票打印机')
 box('main','01 / 10　黄白的小票打印机','<div class="stage">'+sparks()+'<img class="printer" alt="微笑的热敏打印机" src="printer.webp"><div class="feeder"><div class="stub"><b>2026</b><br>人生小票<small>黄白 • 微信年报</small></div></div></div><div class="progress"><div></div></div><button id="print">打印十页 <kbd>↵</kbd><svg class="pointer" viewBox="0 0 30 40" aria-hidden="true"><path fill="white" stroke="black" stroke-width="2.5" d="M3 3V33L10 26L16 38L23 35L17 23H27Z"/></svg></button>')
 const tip=box('tip','系统提示','<p><i class="icon folder"></i>今年发出 '+num(Y.sent)+' 条！</p><button>确定</button>',base,false)
 tip.lastElementChild.onclick=()=>tip.remove()
 $('#print').onclick=print
}
function print(){
 if(stage!=='home')return
 stage='printing';wake();$('#tip')?.remove();$('#main').hidden=false
 let i=0,stub=$('.stub'),meter=$('.progress div'),btn=$('#print')
 btn.disabled=true;btn.textContent='打印中…';stub.classList.add('roll');stub.innerHTML='';meter.style.width='0%'
 const rows=['2026 年度明细','黄白的微信年报','------------','发出 '+num(Y.sent)+' 条','活跃 '+Y.activeDays+' 天',pad(Y.peakHour)+' 时最忙','------------','年度口头禅',...Y.words.slice(0,4).map(x=>x.word+' ×'+x.count),'------------','四季回忆',...Y.seasons.map(x=>x.name+' 已装订'),'------------','等待签收…']
 function feed(){
 if(i%2===0){let line=document.createElement('span');line.textContent=rows[i/2];stub.append(line)}
 stub.style.transform='translateY('+(i%2===0?'.62em':'0')+')'
 head(i);meter.style.width=100*(++i)/(rows.length*2)+'%'
 if(i===rows.length*2){clearInterval(printTimer);anim=setTimeout(()=>jump(2),240)}
 }
 if(reduced.matches){head(0);meter.style.width='100%';anim=setTimeout(()=>jump(2),200)}
 else{feed();printTimer=setInterval(feed,73)}
}
const labelTone='本人文本里带笑声或积极词的比例，只看用词。'
function drive(opened){
 reset(opened?'done':'drive',opened?'年度称号':'插入年度软盘')
 let w=box('main','10 / 10　'+(opened?'2026 • 自制年度称号':'A 盘 • 等待插入软盘'),'<div class="drive"><div class="diskMat"><button id="blue" aria-label="插入蓝色软盘"><img src="floppy.webp" alt=""><span>2026<br><b>'+(opened?Y.persona:'年度记忆')+'</b><small>黄白 · 微信年报</small></span></button></div><div class="reveal">'+(opened?'<h2>'+Y.persona+'</h2><p>'+Y.surprise+'</p><small>根据本机微信记录</small>':'<h2>还有一份惊喜</h2><div id="slot"><div></div><i></i></div><p>拖入或点一下蓝色软盘<br>解锁我的年度称号</p>')+'</div></div><div class="actions">'+(opened?'<button id="save"><i class="icon disk"></i>保存完整长图</button><button id="again">再看小票</button>':'<button id="insert">插入软盘　↵</button>')+'</div>')
 w.insertAdjacentHTML('beforeend',foot(10))
 const b=$('#blue')
 if(opened){const card=document.createElement('div');card.id='blue';card.className='result';card.innerHTML=b.innerHTML;b.replaceWith(card);$('#again').onclick=home;$('#save').onclick=()=>saveTenPoster(gi,fi);tick(1350,.24,.12);return}
 function insert(){
 if(stage!=='drive')return
 wake();stage='reading';$('#insert').disabled=true;$('#insert').textContent='读取中…';tick(180,.16,.18)
 const a=b.getBoundingClientRect(),s=$('#slot').getBoundingClientRect()
 b.style.transition=reduced.matches?'none':'transform .52s steps(12),opacity .2s .38s'
 b.style.transform='translate('+(s.left+s.width/2-a.left-a.width/2)+'px,'+(s.top+s.height/2-a.top-a.height/2)+'px) scale(.74,.02)';b.style.opacity='0'
 anim=setTimeout(()=>drive(true),reduced.matches?120:720)
 }
 $('#insert').onclick=b.onclick=$('#slot').onclick=insert
 b.onpointerdown=e=>{
 const a=b.getBoundingClientRect(),sx=e.clientX,sy=e.clientY
 b.setPointerCapture(e.pointerId)
 b.onpointermove=f=>b.style.translate=(f.clientX-sx)+'px '+(f.clientY-sy)+'px'
 b.onlostpointercapture=f=>{b.onpointermove=null;b.style.translate='';if(stage==='drive'&&Math.hypot(f.clientX-sx,f.clientY-sy)>a.width*.3)insert()}
 }
}
function restore(){
 if($('#main')){$('#main').hidden=false;$('#main').style.zIndex=++level}
 if($('#chart')){$('#chart').hidden=false;$('#backChart').hidden=true}
}
$('#open').onclick=restore
$('#start').onclick=home
$('#folder').onclick=()=>dialog('年度文件夹 • 统计说明',Y.period+'<br>'+Y.scope+'<br><br>口头禅按含词文本条数统计。<br>'+labelTone)
$('#archive').onclick=()=>{if(stage==='done'||stage==='drive')restore();else toast('打印并签收小票后，即可读取软盘。')}
let lastTap=0
$('#secret').onclick=()=>{let t=Date.now();if(t-lastTap<520){lastTap=0;$('#notice').textContent='';wake();tick(950,.16);dialog('隐藏文件 • 不打烊.txt','回收站翻了个底朝天。<br>发消息最多的时段，其实是 '+pad(Y.peakHour)+' 点到 '+pad(Y.peakHour)+' 点 59 分。<br><br>回收失败，时间已经花掉啦！')}else{lastTap=t;toast('再点一下，打开隐藏文件。')}}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){$('#dialog')?.remove();return}
 if(e.key!=='Enter'||e.repeat||$('#dialog'))return
 if(document.activeElement?.tagName==='BUTTON'&&document.activeElement.matches('#print,#insert,#blue,.bar button'))return
 if(stage==='home'||stage==='drive')e.preventDefault()
 if(stage==='home')print();else if(stage==='drive')$('#insert').click()
})
window.addEventListener('resize',()=>document.querySelectorAll('.window').forEach(w=>{w.style.left=w.style.top=''}))
'use strict'
const S=window.HB_SOCIAL
let pg=0,gi=0,fi=0,month=6,hour=15,day=S.days.indexOf(Math.max(...S.days)),gh=0,word=0,autoPlay
const titles=['打印年终小票','发言日历','消息时钟','双线接线台','群聊排行榜','群聊回放机','月度通讯录','双人档案','口头禅键盘','年度存档']
let visitedFriend=false
const actions=['撕开日历','拨动时钟','接通两路','进入群聊','回放这一天','翻开通讯录','打开双人档案','敲敲键盘','签收小票','']
const total=a=>a.reduce((n,i)=>n+i,0), peak=a=>a.indexOf(Math.max(...a))
const person=(i)=>S.friends[i], group=()=>S.groups[gi]
const fmtDay=i=>{let d=new Date(Date.UTC(2026,0,i+1));return (d.getUTCMonth()+1)+' 月 '+d.getUTCDate()+' 日'}
const face=i=>'<i class="face f'+i+'"><b></b></i>'
const heading=(s,t)=>'<div class="lede"><h1>'+s+'</h1><p>'+t+'</p></div>'
const screen=(s,cls='')=>'<div class="monitor '+cls+'">'+s+'</div>'
const row=(html)=>'<div class="caption">'+html+'</div>'
const button=(action,i,content,selected=false,css='')=>'<button data-'+action+'="'+i+'" class="'+(selected?'on':'')+'" style="'+css+'">'+content+'</button>'
const graph=(arr,action,sel,labels,detail)=>'<div class="sticks">'+arr.map((v,i)=>button(action,i,'<i style="height:'+Math.max(v?2:0,100*v/Math.max(...arr))+'%">'+(detail?detail(i):'')+'</i><small>'+labels(i)+'</small>',i===sel)).join('')+'</div>'
const tabs=(arr,type,sel)=>'<div class="tabs">'+arr.map((g,i)=>button(type,i,g.alias,i===sel)).join('')+'</div>'
function pageInner(){
 const g=group(), f=person(fi),mm=S.monthly[month]
 switch(pg){
 case 2:
 return heading('每天，都有一格亮着。','从元旦到 12 月 28 日，连续 '+Y.activeDays+' 天发过消息。')+
 screen('<div class="heat">'+S.days.map((n,i)=>button('day',i,'',i===day,'--val:'+Math.ceil(Math.sqrt(n/Math.max(...S.days))*5))).join('')+'</div><div class="legend">1 月<span>少 ░ ▒ ▓ █ 多</span>12 月</div>','calendar')+
 row(button('day',Math.max(0,day-1),'‹')+'<strong>'+fmtDay(day)+'　'+num(S.days[day])+' 条</strong>'+button('day',Math.min(day+1,361),'›'))+button('day',peak(S.days),'定位最忙的一天')
 case 3:
 return heading('下午三点，键盘最忙。','这一小时里，我发了 '+num(S.hours[15])+' 条。点一下，换个时间听听。')+
 '<div class="dial"><div class="dialface">'+S.hours.map((n,i)=>button('hour',i,pad(i),hour===i,'--a:'+i*15+'deg;--len:'+Math.round(n/Math.max(...S.hours)*60)+'%')).join('')+
 '<div class="readout">'+pad(hour)+':00<small>'+num(S.hours[hour])+' 条</small></div></div></div>'
 case 4:
 return heading('两条线，两个高峰。','7 月私聊发得最多，9 月群里发得最多。')+
 screen('<div class="leg">■ 私聊 '+num(total(S.monthly.map(a=>a.private)))+'　<b>■ 群聊 '+num(total(S.monthly.map(a=>a.group)))+'</b></div>'+graph(S.monthly.map(a=>a.sent),'mon',month,i=>i+1,i=>'<u style="height:'+100*S.monthly[i].group/S.monthly[i].sent+'%"></u>'),'switch')+row('<strong>'+(month+1)+' 月</strong>　私聊 '+num(mm.private)+' · 群聊 '+num(mm.group)+' 条')
 case 5:
 return heading('我在哪个群话最多？','按我的发言条数排行 · 人名、群名均为化名')+
 '<div class="rank">'+S.groups.map((a,i)=>button('group',i,'<span>'+pad(i+1)+'　'+a.alias+'</span><i style="width:'+a.me/S.groups[0].me*100+'%"></i><b>'+a.me+' 条</b>',i===gi)).join('')+'</div>'+
 row(g.alias+' · 发言 '+g.days+' 天<br>'+g.members+' 人发过言，我排第 '+g.rank+'，占全群 '+num(g.total)+' 条的 '+(100*g.me/g.total).toFixed(1)+'%')
 case 6:
 return heading(g.alias+' · 最热闹的一天',g.peakDate+'　全群 '+total(g.peakHours)+' 条，我发 '+total(g.myHours)+' 条')+
 screen('<div class="leg">'+pad(gh)+':00　全群 '+g.peakHours[gh]+' 条　<b>我 '+g.myHours[gh]+' 条</b></div>'+graph(g.peakHours,'gh',gh,i=>i%3?'':pad(i),i=>'<u style="height:'+100*g.myHours[i]/(g.peakHours[i]||1)+'%;bottom:0"></u>'),'replay')+
 row(button('play',0,autoPlay?'Ⅱ 暂停':'▶ 回放')+' 峰值 '+peak(g.peakHours)+' 时 · '+Math.max(...g.peakHours)+' 条')
 case 7:
 return heading('前 11 个月，都是同一个人。','每月往来最多的好友 · 点月份打开双人档案')+
 '<div class="orbit"><div class="hub"><b>11 个月</b>'+face(0)+'<span>'+S.monthly[0].friend+'</span></div>'+S.monthly.map((m,i)=>button('book',i,face(S.friends.findIndex(f=>f.alias===m.friend))+'<span>'+(i+1)+'月</span><small>'+num(m.count)+'</small>',i===11,'left:'+(50+40*Math.sin((i+1)*Math.PI/6))+'%;top:'+(50-40*Math.cos((i+1)*Math.PI/6))+'%')).join('')+'</div>'+row('12 月换成了 <strong>'+S.monthly[11].friend+'</strong> · '+num(S.monthly[11].count)+' 条')
 case 8:{
 const max=Math.max(...f.months.flat())
 return heading('我和'+f.alias+'，'+num(f.me+f.other)+' 条消息。','有消息的日子 '+f.days+' 天，最长连续 '+f.streak+' 天。')+
 tabs(S.friends,'friend',fi)+
 screen('<div class="mirror">'+f.months.map(([a,b],i)=>button('mon',i,'<i style="height:'+44*a/max+'%"></i><b>'+(i+1)+'</b><u style="height:'+44*b/max+'%"></u>',i===month)).join('')+'</div><div class="leg">'+(month+1)+' 月 · 我发 '+num(f.months[month][0])+'　<b>'+f.alias+'发 '+num(f.months[month][1])+'</b></div>','twins')+
 row('双方都发言的 '+f.bothDays+' 天里<br>我先开口 '+f.meFirst+' 天，'+f.alias+'先开口 '+f.otherFirst+' 天。')}
 case 9:
 return heading('看看哪个键先掉漆？','点选口头禅。每条消息，同一个词只计一次。')+
 screen('<div class="typed">› '+Y.words[word].word+'<b>_</b>　× '+num(Y.words[word].count)+'</div>','type')+
 '<div class="keys">'+Y.words.map((o,i)=>button('word',i,o.word,i===word)).join('')+'</div>'+row(Y.surprise)+button('seasons',0,'四季回忆和用词占比')
 }
}
function halt(){clearInterval(autoPlay);autoPlay=null}
function repaint(){
 const body=$('#spread')
 if(!body)return
 const src=document.activeElement, prev=src?.closest('[data-day],[data-mon],[data-friend],[data-group],[data-hour],[data-gh],[data-word],[data-play]')
 const target=prev?Object.entries(prev.dataset)[0]:null
 body.innerHTML=pageInner()
 body.querySelectorAll('[data-day]').forEach((el,i)=>{el.ariaLabel=fmtDay(+el.dataset.day)+' '+S.days[el.dataset.day]+' 条';if(el.closest('.heat')){el.title=el.ariaLabel;el.tabIndex=i===day?0:-1}})
 if(target)body.querySelector('[data-'+target[0]+'="'+target[1]+'"]')?.focus({preventScroll:true})
}
function jump(n){
 halt();wake();head(n);let back=n<pg;pg=n
 if(n<=1){home();return}
 if(n===8)visitedFriend=true
 if(n>=10){drive(false);return}
 reset('reading',titles[n-1])
 const w=box('main',pad(n)+' / 10　'+titles[n-1],'<div id="spread" class="page'+n+'"></div>'+foot(n))
 w.classList.add('reader',back?'back':'forward');repaint()
}
function foot(n){
 return '<div class="trail">'+button('to',n-1,'‹ 上一页')+'<select aria-label="选择页码">'+titles.map((s,i)=>'<option '+(n===i+1?'selected':'')+' value="'+(i+1)+'">'+pad(i+1)+' / 10　'+s+'</option>').join('')+'</select>'+(n<10?button('to',n+1,actions[n-1]+' ›'):'')+'</div>'
}
base.addEventListener('change',e=>{if(e.target.matches('.trail select'))jump(+e.target.value)})
base.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn||!Object.keys(btn.dataset).length)return
 const [k,v]=Object.entries(btn.dataset)[0],i=+v
 wake();tick(490+i%12*63,.11,.09)
 if(k==='to'){
  if(pg===7&&i===8&&!visitedFriend){month=11;fi=S.friends.findIndex(f=>f.alias===S.monthly[month].friend)}
  if(pg===9&&i===10){
   if(stage==='signing')return
   stage='signing';$('#spread').insertAdjacentHTML('beforeend','<strong class="seal">已签收</strong>');tick(103,.3,.25)
   anim=setTimeout(()=>jump(10),reduced.matches?40:650);return
  }
  jump(i);return
 }
 if(k==='day')day=i
 if(k==='mon')month=i
 if(k==='group'){gi=i;gh=peak(group().peakHours)}
 if(k==='gh'){halt();gh=i}
 if(k==='play'){
  if(autoPlay)halt()
  else{
   gh=0;autoPlay=setInterval(()=>{if(gh===23)halt();else{gh++;if(group().peakHours[gh])tick(300+group().peakHours[gh]*4,.10)}repaint()},380)
  }
 }
 if(k==='friend')fi=i
 if(k==='book'){month=i;fi=S.friends.findIndex(f=>f.alias===S.monthly[i].friend);jump(8);return}
 if(k==='hour'){hour=i;tick(230+Math.round(740*S.hours[i]/Math.max(...S.hours)),.19,.15)}
 if(k==='word')word=i
 if(k==='seasons'){
  dialog('我的四季',Y.seasons.map(o=>o.name+' · '+o.story).join('<br>')+'<br><br>'+labelTone+'<br>'+Y.months.map(o=>o.month+'月 '+o.tone+'%').join('　'));return
 }
 repaint()
})
window.addEventListener('keydown',e=>{
 if($('#dialog')||e.target.tagName==='SELECT'||stage==='signing'||stage==='printing'||e.repeat)return
 if(e.key==='ArrowLeft'&&pg>1)jump(pg-1)
 if(e.key==='ArrowRight'&&pg<10){if(pg===1)print();else $('.trail [data-to]:last-child')?.click()}
})
gh=peak(group().peakHours)
let startTouch
base.addEventListener('touchstart',e=>{startTouch=e.target.closest('#spread')?e.touches[0]:null},{passive:true})
base.addEventListener('touchend',e=>{
 if(!startTouch||stage!=='reading')return
 const t=e.changedTouches[0],dx=t.clientX-startTouch.clientX,dy=t.clientY-startTouch.clientY
 startTouch=null
 if(Math.abs(dx)>64&&Math.abs(dx)>1.5*Math.abs(dy)){
  e.preventDefault();$('.trail button:'+(dx<0?'last':'first')+'-child')?.click()
 }
},{passive:false})
if(Y&&S)home()
else dialog('数据未就绪','请将网页与共用数据放在一起，再重新打开。')
