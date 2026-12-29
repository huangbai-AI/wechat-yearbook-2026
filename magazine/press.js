// Reprint the issue at poster resolution. All six photographs are embedded for offline export.
function printIssue(y,images,fiber){
 const cv=document.createElement('canvas'),c=cv.getContext('2d');
 cv.width=1080;cv.height=6600;
 const ink='#211e1a',blue='#194acc',red='#ec490d',paper='#fffaf0';
 const fmt=v=>Number(v).toLocaleString('zh-CN');
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function line(x,y,a,b,col=ink,w=2){c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 function label(t,x,y,n,col=ink,width=980,fancy=false,align='left'){
  c.fillStyle=col;c.textAlign=align;c.font=fancy?'900 '+n+'px Press,"Songti SC",serif':'bold '+n+'px "Helvetica Neue","PingFang SC",sans-serif';
  c.fillText(t,x,y,width)
 }
 function lines(t,x,y,n,w,col=ink){
  c.font='500 '+n+'px "PingFang SC",sans-serif';c.fillStyle=col;c.textAlign='left';let s='';
  for(const a of t){if(a==='\n'||c.measureText(s+a).width>w&&!'。，、！？；：」）'.includes(a)){c.fillText(s,x,y);s='';y+=n*1.52}if(a!=='\n')s+=a}
  if(s)c.fillText(s,x,y);return y+n*1.52
 }
 function photo(idx,x,z,w,r){c.save();c.translate(x,z);c.rotate(r);c.shadowColor='#4b352a45';c.shadowOffsetY=7;c.shadowBlur=13;box(-15,-15,w+30,w+65,paper);c.shadowColor='transparent';c.drawImage(images[idx],0,0,w,w);box(w*.3,-29,w*.42,42,idx%2?'#ff8443d9':'#295acace');c.restore()}
 function seal(x,z){c.save();c.translate(x,z);c.rotate(-.23);c.strokeStyle=red;c.lineWidth=6;for(const r of [81,71]){c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke()}label('2026',0,-14,31,red,120,true,'center');label('★',0,24,32,red,100,false,'center');label('黄白藏',0,51,21,red,105,false,'center');c.restore()}
 box(0,0,1080,6600,'#f6eedf');for(let i=0;i<6600;i+=24)line(0,i,1080,i,'#82654115',1);for(let i=0;i<1080;i+=24)line(i,0,i,6600,'#82654115',1);
 label('✳   黄白的微信年报',56,77,34,ink,550,true);label(y.period,1020,76,27,ink,480,false,'right');line(56,102,1024,102);
 c.save();c.translate(46,169);c.rotate(-.04);box(0,0,640,377,paper);
 label('20',14,212,239,blue,290,true);label('26',296,212,239,ink,302,true);label('年度人生特刊',24,346,93,ink,556,true);c.restore();
 photo(0,707,170,288,.09);c.save();c.translate(501,557);c.rotate(-.115);box(0,0,516,129,red);label('我发了 '+fmt(y.sent)+' 条',30,85,62,paper,460,true);c.restore();
 box(52,598,456,139,blue);label(y.wbti?'黄白 · WBTI':'黄白 · 自制年度称号',79,641,24,paper);label(y.wbti||y.persona,77,708,48,paper,392,true);seal(900,734);
 label('01    /    这一年，我发出去的消息',60,854,47,ink,926,true);
 const metrics=[[fmt(y.sent)+' 条','我发出的消息'],[y.activeDays+' 天','我发过消息的日子'],[y.peakHour+' 点','我最常发消息的时段']];
 metrics.forEach(([v,k],i)=>{let x=63+i*326;label(v,x,968,62,blue,296,true);label(k,x,1024,29,ink,310)});
 box(51,1096,976,320,paper);label('我的口头禅',90,1166,41,red,850,true);line(89,1193,975,1193,red,2);
 y.words.slice(0,3).forEach((w,i)=>{let x=92+i*309;label(w.word,x,1286,62,ink,264,true);label('× '+fmt(w.count),x,1360,41,blue,246)});
 box(51,1474,976,84,blue);label('私聊前三名  ／  双方消息合计',86,1531,39,paper);
 y.top.slice(0,3).forEach(({alias,count},i)=>{const z=1640+i*90;label('0'+(i+1),74,z,33,blue);label(alias,157,z,38,ink,255);box(446,z-32,363*count/y.top[0].count,29,i===2?red:blue);label(fmt(count)+' 条',997,z,35,ink,178,false,'right')});
 line(60,1875,1020,1875);label('02    /    笑声与正向词',58,1985,49,ink,960,true);
 label('含笑声或正向词的本人文本占比，仅反映用词。',60,2052,30);
 const max=Math.max(...y.months.map(m=>m.tone||0),1);let last;
 line(69,2474,1017,2474);for(let i=1;i<4;i++)line(69,2474-i*91,1017,2474-i*91,'#8d765346');
 y.months.forEach((m,i)=>{const x=101+i*79;label(m.month+'月',x,2519,24,ink,69,false,'center');if(m.tone==null){last=null;return}
 const z=2474-m.tone/max*300;if(last)line(...last,x,z,blue,5);last=[x,z];
 c.beginPath();c.arc(x,z,9,0,2*Math.PI);c.fillStyle=m.tone===max?red:blue;c.fill();label(m.tone+'%',x,z-26,24,m.tone===max?red:ink,76,false,'center')});
 box(54,2568,970,86,paper);label('每月我发出的消息  ／  条',86,2624,32);
 y.months.forEach((m,i)=>{const x=72+(i%6)*162,z=2725+Math.floor(i/6)*135;label(m.month+'月',x,z,28,blue);label(fmt(m.sent),x,z+51,39,ink,141,true)});
 line(59,2968,1025,2968);label('03    /    四季影集',56,3072,53,ink,966,true);
 let y0=3142;
 y.seasons.forEach((s,i)=>{
   const left=i%2===0,x=left?468:61;photo(i+2,left?76:671,y0+47,321,left?-.065:.065);
   label('2026   /   '+s.name,x,y0+57,30,red);label(s.title,x,y0+140,48,ink,559,true);
   let end=lines(s.story,x,y0+211,34,543);if(s.detail)end=lines(s.detail,x,end+12,28,543,'#61584e');
   y0=Math.max(y0+480,end+59);line(56,y0-18,1023,y0-18,'#4235266b')
 });
 y0+=45;photo(1,760,y0+26,230,.04);label('最后一枚章  /  年度彩蛋',60,y0+46,37,blue);label(y.wbti||y.persona,60,y0+138,65,ink,620,true);
 y0=Math.max(y0+388,lines(y.surprise,61,y0+210,37,625)+45);seal(887,y0-49);
 line(53,y0+58,1027,y0+58);y0=lines(y.scope,59,y0+121,27,952,'#625349');
 label('黄白  ·  2026 年度人生特刊',60,y0+68,32,ink,680,true);label('VOL. 01    ✳',1016,y0+68,29,blue,228,false,'right');
 const out=document.createElement('canvas');out.width=cv.width;out.height=Math.ceil(y0+128);
 const ctx=out.getContext('2d');ctx.drawImage(cv,0,0);ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.085;ctx.fillStyle=ctx.createPattern(fiber,'repeat');ctx.fillRect(0,0,out.width,out.height);
 return out.toDataURL('image/png');
}
