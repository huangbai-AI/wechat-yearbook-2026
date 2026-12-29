// 所有图版、字体均内嵌在本地文件中，直接双击打开也可以导出画布。
function printScroll(card){
 const canvas=document.createElement('canvas'),W=1080,c=canvas.getContext('2d');
 const red='#ae2619',ink='#302319',gold='#bd8640',brown='#67492e',pale='#fff2d9';
 const wish=wishes[Math.max(0,fortune)];
 function text(s,x,y,size,color=ink,align='center',max=920){
  c.font='700 '+size+'px Song,"Songti SC",serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(String(s),x,y,max)
 }
 function rule(y,x=85,r=995,color=gold,width=2){
  c.fillStyle=color;c.fillRect(x,y,r-x,width)
 }
 function rows(str,y,size=36,width=840,color=ink,center=false){
  c.font='700 '+size+'px Song,"Songti SC",serif';
  let line='',lines=[];
  for(const ch of String(str||'')){
   if(c.measureText(line+ch).width>width&&!/[。，！、”）？]/.test(ch)){lines.push(line);line=''}
   line+=ch
  }
  if(line)lines.push(line);
  for(const row of lines){text(row,center?540:(W-width)/2,y,size,color,center?'center':'left',width+24);y+=size*1.58}
  return y
 }
 function mark(x,y,t1,t2){
  c.save();c.translate(x,y);c.rotate(.075);c.strokeStyle=red;
  for(let i=0;i<2;i++){c.lineWidth=i?2:5;c.beginPath();c.roundRect(-64+i*8,-65+i*8,128-i*16,130-i*16,9);c.stroke()}
  text(t1,0,-26,46,red);text(t2,0,23,46,red);c.restore()
 }
 function chapter(name,y){
  rule(y,100,300);rule(y,780,980);text(name,540,y,56,red,'center',450);return y+99
 }
 function table(items,key,unit,left,y){
  items.forEach((it,i)=>{
   text(two(i+1),left,y,27,red,'left');text(it[key],left+55,y,36,ink,'left',213);
   text(num(it.count)+unit,left+404,y,31,brown,'right',146);rule(y+34,left,left+404,'#dcbf91',1.6);y+=74
  });return y
 }
 function mountain(y){
  const points=ridgeData().map(([x,h])=>[88+x*1.51,h==null?null:y+2.25*h]);
  let last=null;
  for(let i=0;i<points.length;i++){
   const [x,h]=points[i],m=year.months[i];
   if(h!=null&&last){
    const paint=c.createLinearGradient(0,y+32,0,y+265);paint.addColorStop(0,'#c18b42a1');paint.addColorStop(1,'#dbb66b16');
    c.fillStyle=paint;c.beginPath();c.moveTo(...last);c.lineTo(x,h);c.lineTo(x,y+260);c.lineTo(last[0],y+260);c.closePath();c.fill();
    c.beginPath();c.moveTo(...last);c.lineTo(x,h);c.strokeStyle=red;c.lineWidth=4;c.stroke()
   }
   if(h!=null){
    c.beginPath();c.arc(x,h,8,0,Math.PI*2);c.fillStyle=red;c.fill();
    text(toneText(i),x,y+296,24,red,'center',72)
   }
   text(m.month+'月',x,y+343,26,brown);text(num(m.sent),x,y+387,22,ink,'center',70);
   last=h==null?null:[x,h]
  }
  text('山峰是用词占比，月份下方是我发出的消息条数。',540,y+453,29,brown);
  return y+568
 }
 function compose(){
  let y=0;
  if(!card){
   text('黄白的微信年历',540,145,50);mark(895,152,'黄白','私印');
   text('2026',540,322,213,ink);rule(467);
   text('我的年度称号',540,540,39,brown);text(year.persona,540,681,136,red,'center',868);
   text('我发了 '+num(year.sent)+' 条消息，'+num(year.activeDays)+' 天有信。',540,832,45);
   text('最常发消息的时段　'+two(year.peakHour)+':00 — '+two((year.peakHour+1)%24)+':00',540,910,34,brown);
   rule(987);
   text('常说的话',303,1073,50,red);text('匿名私聊排行',772,1073,50,red);
   y=Math.max(table(year.words,'word','次',100,1172),table(year.top,'alias','条',575,1172));
   c.save();c.globalCompositeOperation='multiply';c.drawImage(inkPlates.flowers,...floralCuts[0],716,1544,124,182);c.restore();
   text('私聊排行按双方消息合计，名字均为代号。',540,y+9,30,brown);
   y=chapter('全年笑语',y+145);
   text('每月含笑声或正向词的本人文本占比，仅反映用词。',540,y-8,31,brown);
   y=mountain(y+55);
   y=chapter('四季小记',y);
   for(const [i,s] of year.seasons.entries()){
    const origin=y;
    text(s.name+' · '+s.title,128,y,45,red,'left',625);
    const [x0,y0,w,h]=floralCuts[i];
    c.save();c.globalCompositeOperation='multiply';c.drawImage(inkPlates.flowers,x0,y0,w,h,769,y-25,174,230);c.restore();
    function storyField(value,size,color){
     c.font='700 '+size+'px Song,serif';let row='';
     for(const ch of String(value||'')){
      if(c.measureText(row+ch).width>688&&!/[。，！、”）？]/.test(ch)){text(row,128,y,size,color,'left',622);y+=size*1.53;row=''}
      row+=ch
     }
     if(row){text(row,128,y,size,color,'left',622);y+=size*1.53}
    }
    y+=72;storyField(s.story,35,ink);y+=7;storyField(s.detail,30,brown);
    y=Math.max(origin+232,y+10);rule(y,120,960,'#d5b47c',1.5);y+=71
   }
   y=chapter('翻到这一年',y+50);y=rows(year.surprise,y,39,814,ink,true)+76
  }else{
   text('黄白的微信年历 · 二〇二六',540,123,42,brown);
   y=240
  }
  c.fillStyle=red;c.fillRect(94,y,892,148);c.strokeStyle='#ecc57a';c.lineWidth=2;c.strokeRect(108,y+13,864,122);
  text('2027 · 上 上 签',540,y+72,57,pale);
  y+=288;text(wish[0],540,y,118,red);y+=142;
  y=rows(wish[1],y,42,770,ink,true)+62;
  if(card){
   c.save();c.globalCompositeOperation='multiply';c.drawImage(inkPlates.cup,425,y-25,230,345);c.restore();
   mark(832,y+189,'上上','吉签');return y+501
  }
  mark(540,y+42,'上上','吉签');y+=184;
  text(year.period,540,y,31,brown);
  y=rows(year.scope,y+60,26,850,brown,true);
  return y+181
 }
 canvas.width=W;canvas.height=1;
 const height=Math.ceil(compose());canvas.height=height;
 c.fillStyle='#fbefda';c.fillRect(0,0,W,height);
 const land=inkPlates.land;
 function margin(bottom){
  c.save();const y=bottom?height-540:0;c.beginPath();c.rect(0,bottom?height-195:0,W,bottom?195:165);c.clip();c.globalAlpha=.72;c.drawImage(land,0,y,1080,540);c.restore()
 }
 margin(false);margin(true);
 c.strokeStyle=gold;c.lineWidth=3;c.strokeRect(38,38,W-76,height-76);c.lineWidth=1.35;c.strokeRect(49,49,W-98,height-98);
 compose();
 c.globalCompositeOperation='multiply';c.globalAlpha=.1;c.fillStyle=c.createPattern(texture,'repeat');c.fillRect(0,0,W,height);
 return canvas
}
let saving=false,tipTimer;
function notify(msg){
 clearTimeout(tipTimer);$('#status').textContent=msg;tipTimer=setTimeout(()=>$('#status').textContent='',2400)
}
async function savePrint(card){
 if(saving||!year)return;saving=true;
 try{
  await Promise.all([document.fonts.ready,...Object.values(inkPlates).map(img=>img.decode())]);
  const output=printScroll(card);
  const blob=await new Promise(resolve=>output.toBlob(resolve,'image/png'));
  if(!blob)throw new Error('无法生成长图');
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=card?'黄白的2027上上签.png':'黄白的2026微信年历.png';
  if(/iP(hone|od|ad)|MicroMessenger/i.test(navigator.userAgent)){
   $('dialog img').src=a.href;$('dialog').showModal();$('dialog').onclose=()=>URL.revokeObjectURL(a.href)
  }else{
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
   notify(card?'签卡已生成':'完整长图已生成')
  }
 }catch(e){notify('图片生成失败，请重新打开年历再试。');console.error(e)}
 finally{saving=false}
}
