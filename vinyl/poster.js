'use strict';
// 封套插画以本地内嵌资源载入，双击网页也能在离线状态安全导出。
async function poster(){
 await document.fonts.ready;
 const art=await Promise.all(sleeves.map(async src=>{const pic=new Image();pic.src=src;await pic.decode();return pic}));
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const green='#153c30',cream='#fff0d4',orange='#ef6017',gray='#495c4e',W=1120,margin=68;
 const font=(size,heavy)=>{ctx.font=(heavy?'400 '+size+'px HB,':'600 '+size+'px ')+'"PingFang SC","Microsoft YaHei",sans-serif'};
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
 const dot=(x,y,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()};
 const txt=(str,x,y,size,color=green,heavy=false,align='left',width=984)=>{
 font(size,heavy);ctx.textAlign=align;ctx.fillStyle=color;ctx.textBaseline='middle';ctx.fillText(str,x,y,width)
 };
 const block=(str,x,y,width,size=32,color=green)=>{
 font(size,false);let line='';
 for(const ch of str){
 if(ctx.measureText(line+ch).width>width||ch==='\n'){txt(line,x,y,size,color);line='';y+=size*1.57}
 if(ch!=='\n')line+=ch
 }
 if(line)txt(line,x,y,size,color);
 return y+size*1.57;
 };
 const section=(number,label,y)=>{
 rect(margin,y,W-2*margin,3,green);txt(number,margin,y+67,42,orange,true);txt(label,margin+95,y+67,51,green,true);return y+150
 };
 const draw=()=>{
 rect(0,0,W,canvas.height,'#f6ead4');
 rect(0,0,W,840,green);
 dot(105,85,35,cream);dot(105,85,12,orange);dot(105,85,4,green);
 txt('VINYL 2026',165,85,44,cream,true);txt('黄白的微信年度精选辑',1052,85,36,cream,true,'right');
 rect(68,147,984,2,'#f8e8cd88');
 ctx.save();ctx.translate(722,492);
 const hue=ctx.createConicGradient(0,0,0);
 ['#0d0c0b','#171616','#544f49','#131312','#080808','#2d2b28','#141313','#0d0c0b'].forEach((color,i)=>hue.addColorStop(i/7,color));
 dot(0,0,282,hue);for(let i=114;i<281;i+=3){ctx.strokeStyle='#fff2';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(0,0,i,0,Math.PI*2);ctx.stroke()}
 dot(0,0,105,orange);dot(0,0,10,green);ctx.restore();
 ctx.save();ctx.shadowColor='#0007';ctx.shadowOffsetX=12;ctx.shadowOffsetY=7;ctx.shadowBlur=26;ctx.drawImage(art[5],226,202,484,580);ctx.restore();
 rect(135,202,164,580,orange);txt('年度称号',217,250,30,green,true,'center');
 const chars=Array.from(Y.persona),h=Math.min(67,365/chars.length);
 chars.forEach((ch,i)=>txt(ch,217,487+(i-(chars.length-1)/2)*h,h*.91,green,true,'center'));
 rect(160,693,114,2,green);txt('2026',217,733,39,green,true,'center');
 txt('限 定 珍 藏 版',672,737,24,cream,false,'right');
 let y=916;
 txt('黄白的 2026',68,y,62,green,true);txt(Y.period,1052,y,29,gray,false,'right',515);
 y+=107;
 [[fmt(Y.sent),'我发出的消息（条）'],[fmt(Y.activeDays),'发过消息的天数'],[hour(Y.peakHour),'发消息最多的时段']].forEach(([v,l],i)=>{
 const x=[68,464,782][i];txt(v,x,y,62,orange,true,'left',315);txt(l,x,y+69,28);
 });
 y=block(Y.scope,68,y+139,984,26,gray)+32;
 y=section('01','这一年，我常说',y);
 const rows=(arr,key,unit)=>{
 arr.forEach((item,i)=>{
 const x=68+i%2*508,yy=y+Math.floor(i/2)*83;
 txt(short(i+1),x,yy,25,orange,true);txt(item[key],x+59,yy,31,green,false,'left',232);
 txt(fmt(item.count)+unit,x+460,yy,28,green,false,'right',162);
 rect(x,yy+39,460,2,'#23473630')
 });
 y+=Math.ceil(arr.length/2)*83+34
 };
 rows(Y.words,'word',' 次');
 y=section('02','我和谁聊得最多？',y);
 rows(Y.top,'alias',' 条');
 y=block('仅统计私聊，按双方消息合计排序。聊天对象已化名。',68,y-13,984,26,gray)+32;
 y=section('03','每个月的笑声和好话',y);
 txt('我发的文字中，含笑声或积极用词的比例',68,y,30,green);
 y+=59;
 const high=Math.max(...months.map(m=>m.tone||0),1),low=Math.min(...months.filter(m=>m.tone!=null).map(m=>m.tone),high-1);
 let last;
 months.forEach((m,i)=>{
 const x=110+i*81,py=y+192-(m.tone-low)/(high-low)*151;
 rect(x,y,1,224,'#25453233');
 if(m.tone!=null){
 if(last){ctx.strokeStyle=orange;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(...last);ctx.lineTo(x,py);ctx.stroke()}
 last=[x,py];dot(x,py,10,orange);txt(pct(m.tone),x,py-28,21,green,false,'center',78);
 }else last=null;
 txt(short(m.month)+'月',x,y+264,25,green,true,'center');txt(fmt(m.sent),x,y+309,23,gray,false,'center',79)
 });
 y=block('下排是每月发出的消息条数。折线只记录用词变化，不代表心情。',68,y+378,984,26,gray)+42;
 y=section('04','四季里的四首歌',y);
 Y.seasons.forEach((s,i)=>{
 const start=y;
 ctx.drawImage(art[i],68,start-12,264,264);txt(names[i],85,start+16,41,green,true);
 txt(sides[i]+'   '+s.title,370,start+16,40,green,true,'left',675);
 y=block(s.story,370,start+81,675,30,green);
 y=block(s.detail,370,y+5,675,26,gray);
 y=Math.max(start+298,y+23);rect(68,y,984,1,'#23473655');y+=46
 });
 rect(0,y,W,canvas.height-y,green);
 txt('✦   隐藏曲',68,y+81,49,cream,true);
 y=block(Y.surprise,68,y+165,984,34,cream)+29;
 rect(68,y,984,2,'#f9efdc88');txt('黄白 · 2026 限定黑胶',68,y+62,29,cream);txt('年度称号为自制',1052,y+62,26,cream,false,'right');
 return Math.ceil(y+129);
 };
 canvas.width=W;canvas.height=8;canvas.height=draw();draw();
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('无法生成图片')),'image/png'))
}
$('#download').onclick=async function(){
 this.disabled=true;
 try{
 const blob=await poster(),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='黄白的2026微信年报-限定黑胶.png';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),120000);
 notify('已生成完整长图，请在下载中查看');
 }catch(e){console.error(e);notify('未能生成长图，请重新打开网页再试')}
 finally{this.disabled=false}
}
