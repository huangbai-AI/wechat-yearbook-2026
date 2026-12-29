const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const num=n=>n.toLocaleString('zh-CN'),txt=(sel,str)=>$(sel).textContent=str;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const fiber=document.createElement('canvas');fiber.width=fiber.height=192;
const ctx=fiber.getContext('2d'),bits=ctx.createImageData(192,192);
for(let i=0;i<bits.data.length;i+=4){let g=50+Math.random()*205;bits.data.set([g,g,g,225],i)}
ctx.putImageData(bits,0,0);document.body.style.setProperty('--fiber','url('+fiber.toDataURL()+')');
const images=photos.map(url=>{let i=new Image();i.src=url;return i});
$('.phone img').src=photos[0];
let audio,enabled=true,timer;
function sound(type='paper'){
 if(!enabled||!(window.AudioContext||window.webkitAudioContext))return;
 audio??=new (window.AudioContext||window.webkitAudioContext)();
 if(audio.state==='suspended')audio.resume();
 const punch=type==='punch',tear=type==='tear',len=punch?.17:tear?.31:.23;
 const buff=audio.createBuffer(1,Math.ceil(audio.sampleRate*len),audio.sampleRate),out=buff.getChannelData(0);
 let lo=0;
 for(let i=0;i<out.length;i++){
   const t=i/audio.sampleRate,k=t/len,r=Math.random()*2-1;lo+=.29*(r-lo);
   const e=punch?Math.exp(-t*52)+.58*Math.exp(-Math.abs(t-.079)*151):Math.sin(Math.PI*k)**1.4*(.53+.26*Math.sin(t*119)+.17*Math.sin(t*194));
   out[i]=e*(punch?.37*lo+.24*Math.sin(790*t):tear?.18*(r-lo)*(.56+.44*Math.sin(471*t)):.14*lo+.035*(r-lo));
 }
 const source=audio.createBufferSource();source.buffer=buff;source.connect(audio.destination);source.start();
}
$('#sound').onclick=()=>{enabled=!enabled;$('#sound').setAttribute('aria-pressed',enabled);$('#sound').setAttribute('aria-label',enabled?'静音':'打开声音');txt('#sound span',enabled?'纸声':'静音');sound()};
function toast(str){clearTimeout(timer);txt('.toast',str);$('.toast').hidden=false;timer=setTimeout(()=>$('.toast').hidden=true,2200)}
function go(i){
 if(!window.YEAR&&i>0)return toast('等待本机年度数据');
 sound();all('.page').forEach((p,j)=>p.hidden=i!==j);
 all('nav button').forEach((b,j)=>i===j?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 window.scrollTo(0,0)
}
all('nav button').forEach((b,i)=>b.onclick=()=>go(i));
function drag(el,fn){
 let start;
 el.onpointerdown=e=>{if(e.button!==0)return;start=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(!start||reduced.matches)return;const diff=e.clientX-start[0],dy=e.clientY-start[1];el.style.translate=Math.max(-50,Math.min(diff,80))+'px '+Math.max(-40,Math.min(dy,48))+'px'};
 el.onpointercancel=el.onlostpointercapture=()=>{start=null;el.style.translate=''};
 let dragged=0;
 el.onpointerup=e=>{
   if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])<14)return;
   dragged=performance.now();fn()
 };
 el.onclick=e=>{if(!e.detail||!dragged||performance.now()-dragged>450)fn()}
}
let busy=false;
function tear(){
 if(busy)return;
 busy=true;sound('tear');$('#tear').classList.add('torn');
 setTimeout(()=>{$('.rank').classList.remove('locked');$('#gate').hidden=true;
 if(!$('.cover').hidden)go(1);sound('punch');$('#tear').classList.remove('torn');busy=false},reduced.matches?0:370)
}
drag($('#tear'),tear);drag($('#gate'),tear);$('#start').onclick=tear;
drag($('#pull'),()=>{sound('paper');$('.spread').classList.remove('folded');$('#pull').disabled=true;$('#graph').inert=false;$('#pull').setAttribute('aria-hidden','true')});
$('#next').onclick=()=>go(2);
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}};d.onclose=()=>sound()});
function make(tag,target,content,cls){const e=document.createElement(tag);e.textContent=content;e.className=cls||'';target.append(e);return e}
function formatDates(s){return s.replace(/2026[.年\/-]/g,'').replace(/[月\/-](?=\d)/g,'.').replace(/日/g,'').replace(/至|~|—|–/g,' — ')}
if(window.YEAR)build(window.YEAR);
else{txt('.ticketmain strong','黄白的微信年报');txt('#persona','年度特刊');txt('#dates','2026')}
function build(y){
 const {top,months,words,seasons}=y;
 txt('#ticketNum',num(y.sent));txt('#dates',formatDates(y.period));txt('#persona',y.wbti||y.persona);
 txt('#role',y.wbti?'黄白 · WBTI':'黄白的微信年报 · 自制年度称号');
 if($('#persona').textContent.length>=9)$('#persona').style.fontSize=Math.min(2.8,28/$('#persona').textContent.length)+'cqw';
 $('.postal').onclick=()=>{sound('punch');toast('黄白在 '+y.activeDays+' 天里发过消息。')};
 $('.rank').classList.add('locked');$('.spread').classList.add('folded');
 words.slice(0,3).forEach(w=>{
   const b=make('button',$('.words'),w.word,'word');b.setAttribute('aria-label','揭开胶带');b.setAttribute('aria-expanded',false);
   if(w.word.length>3)b.style.fontSize=10.9/w.word.length+'cqw';
   make('small',b,'× '+num(w.count));b.onclick=()=>{if(b.classList.contains('show'))return;sound('tear');b.classList.add('show');b.removeAttribute('aria-label');b.setAttribute('aria-expanded',true);if(all('.word.show').length===3)txt('.hint','我说了 '+num(words[0].count)+' 次「'+words[0].word+'」，也打了 '+num(words[1].count)+' 次「'+words[1].word+'」。')}
 });
 top.slice(0,3).forEach((a,i)=>{const row=make('div',$('.rows'),'','row');make('b',row,'0'+(i+1));make('div',row,a.alias);make('i',make('span',row,''),'').style.width=100*a.count/top[0].count+'%';make('strong',row,num(a.count))});
 const h=y.peakHour;
 $('.metrics').innerHTML='<span>我发了 <b>'+num(y.sent)+'</b> 条</span><span>活跃 <b>'+y.activeDays+'</b> 天</span><span>最常在 <b>'+h+'</b> 点</span>';
 const chart=$('#graph');chart.inert=true;const series=months.filter(m=>m.tone!=null),peak=series.reduce((a,b)=>b.tone>a.tone?b:a,series[0]);
 const max=Math.max(...series.map(m=>m.tone),1)*1.12;
 const X=i=>25+i*50,Y=n=>208-n/max*169;
 let d='',dots='',move=true;
 months.forEach(({tone},i)=>{if(tone==null){move=true;return}const x=X(i),t=Y(tone);d+=(move?'M':'L')+x+' '+t+' ';move=false;dots+='<circle cx="'+x+'" cy="'+t+'" r="6" fill="'+(tone===peak.tone?'#ee4915':'#164bcb')+'"/>'});
 chart.innerHTML='<svg viewBox="0 0 600 246" aria-hidden="true"><g stroke="#5045373a" stroke-dasharray="4 4"><path d="M0 42H600M0 97H600M0 152H600"/></g><path d="M0 208H600" stroke="#221f1a" stroke-width="2"/><path d="'+d+'" fill="none" stroke="#164bcb" stroke-linejoin="round" stroke-width="4"/>'+dots+(peak?'<text x="'+X(peak.month-1)+'" y="'+(Y(peak.tone)-14)+'" fill="#d53900" text-anchor="middle" font-weight="bold" font-size="19">'+peak.tone+'%</text>':'')+'</svg>';
 months.forEach((m,i)=>{const b=make('button',chart,m.month+'月');b.style.cssText='left:'+i/12*100+'%;width:8.333%';b.onclick=()=>{sound();select(m)}});
 function select(m){all('#graph button').forEach((el,i)=>el.setAttribute('aria-pressed',i+1===m.month));txt('#readout',m.month+'月 · 我发了 '+num(m.sent)+' 条'+(m.tone==null?'':'　笑声或正向词 '+m.tone+'%'))}
 select(peak||months[0]);
 let current=0;
 function view(i){
  sound();current=(i+4)%4;const s=seasons[current];const back=$('.back');back.replaceChildren();
  make('small',back,'2026  ／  '+s.name);make('h2',back,s.title);make('p',back,s.story);make('p',back,s.detail);
  all('.photo')[current].classList.add('read');
  if(!$('#viewer').open)$('#viewer').showModal();else if(!reduced.matches)back.animate([{opacity:0,transform:'rotateY(70deg)'},{opacity:1,transform:'none'}],{duration:350});
 }
 for(let i=0;i<5;i++)make('i',$('.rings'),'');
 seasons.forEach((s,i)=>{
  const tab=make('button',$('.tabs'),s.name.slice(0,1));const ph=make('button',$('.snaps'),'','photo');make('i',ph,'','tape'+(i%2?' red':''));ph.append(images[i+2]);images[i+2].alt='';make('span',ph,'2026 · '+s.name+'　↻');ph.onclick=tab.onclick=()=>view(i)
 });
 $('#prevSeason').onclick=()=>view(current-1);$('#nextSeason').onclick=()=>view(current+1);
 txt('.prize h2',y.wbti||y.persona);txt('.prize p',y.surprise);
 $('#stamp').onclick=()=>{sound('punch');$('#final').showModal()};
 $('#save').onclick=async()=>{
  sound('punch');$('#save').disabled=true;
  try{
   await document.fonts.ready;await Promise.all(images.map(i=>i.decode()));
   const url=printIssue(y,images,fiber);
   const pic=new Image();pic.alt='黄白的 2026 微信互动年报长图';pic.src=url;$('#printout').replaceChildren(pic);
   const a=document.createElement('a');a.download='黄白的2026-年度人生特刊.png';a.href=url;a.click();txt('#feedback','已生成长图。手机上也可以长按下图保存。')
  }catch(e){txt('#feedback','长图生成失败，请重新打开本机预览后再试。');console.error(e)}
  finally{$('#save').disabled=false}
 }
}
