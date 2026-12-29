'use strict';
// 所有画面均来自本地内嵌图集。先量文字高度，再绘制整张战报。
async function drawPoster(){
 await Promise.all([document.fonts.ready,...Object.values(textures).map(img=>img.decode())]);
 const c=document.createElement('canvas');c.width=1080;
 const b=c.getContext('2d'),ink='#522613',tan='#844520',gold='#ffdc79',pale='#fff4cd';
 const rect=(x,z,w,h,color)=>{b.fillStyle=color;b.fillRect(x,z,w,h)};
 const grad=(z,h,...colors)=>{const fill=b.createLinearGradient(0,z,0,z+h);colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));return fill};
 function fit(value,x,z,size,color,align='left',max=950,pixel=true){
  b.textAlign=align;b.textBaseline='middle';b.fillStyle=color;
  b.font=pixel?size+'px Fusion, sans-serif':'500 '+size+'px "PingFang SC","Microsoft Yahei",sans-serif';
  b.fillText(value,x,z,max);
 }
 function lines(text,width,size=32){
  b.font='500 '+size+'px "PingFang SC","Microsoft Yahei",sans-serif';
  let row='',rows=[];
  for(let ch of String(text||'')){
   if(ch==='\n'||(b.measureText(row+ch).width>width&&!('，。！、？”）」；'.includes(ch)))){rows.push(row);row=''}
   if(ch!=='\n')row+=ch;
  }if(row)rows.push(row);return rows;
 }
 function pane(x,z,w,h,inside='#161932'){
  const box=(a,d,color)=>{
   b.fillStyle=color;
   b.beginPath();[[a+d,a],[w-a-d,a],[w-a,a+d],[w-a,h-a-d],[w-a-d,h-a],[a+d,h-a],[a,h-a-d],[a,a+d]].forEach(([u,v])=>b.lineTo(x+u,z+v));b.closePath();b.fill();
  };
  box(0,18,'#58270d');box(3,17,grad(z,h,'#ffed94','#de8421','#ffcf64'));box(9,13,inside);
 }
 function tile(x,z,size,i){
  b.save();b.globalCompositeOperation='screen';
  const img=textures.sheet,l=img.width/4;
  b.drawImage(img,(2+i%2)*l+2,(2+Math.floor(i/2))*l+2,l-4,l-4,x,z,size,size);b.restore();
 }
 function sparkle(x,z,r){
  rect(x-r,z-2,r*2,4,gold);rect(x-2,z-r,4,r*2,gold);rect(x-5,z-5,10,10,pale);
 }
 const blocks=y.seasons.map((s,i)=>({i,s,rows:lines([s.story,s.detail].filter(Boolean).join('\n'),748)}));
 const full=collectedAll();
 const wordCount=Math.ceil(y.words.length/2),scope=lines(y.scope,874,26),achieve=lines(full?y.surprise:overview(),528,30);
 const start=755,statsH=290,wordsH=151+82*wordCount,topH=158+y.top.length*74,toneH=516;
 const stopsH=250+blocks.reduce((sum,block)=>sum+146+block.rows.length*49,0);
 const foot=start+statsH+wordsH+topH+toneH+stopsH,cardH=Math.max(408,(full?269:220)+achieve.length*45);
 c.height=foot+cardH+264+scope.length*40;
 rect(0,0,c.width,c.height,'#0a1231');
 const sheet=textures.sheet,half=sheet.width/2;
 b.drawImage(textures.wide,0,0,1080,609);
 rect(0,0,1080,250,grad(0,250,'#040d34ed','#03113200'));
 pane(208,43,664,110);
 fit('2026 微信冒险岛',540,96,62,gold,'center',580);
 sparkle(254,97,23);sparkle(826,97,23);
 rect(0,510,1080,115,grad(510,115,'#09133200','#0a1231'));
 pane(122,556,836,169);
 b.drawImage(sheet,0,0,half-2,half-2,146,579,122,122);
 fit('黄白  LV.2026',300,615,45,pale);
 fit('年度冒险战报',912,615,37,gold,'right');
 fit(y.period,300,671,29,gold,'left',596);
 const paperEnd=foot-25;
 rect(29,start-10,1022,paperEnd-start,'#9d5325');
 rect(36,start-3,1008,paperEnd-start-15,grad(start,paperEnd-start,'#edb865','#fff0bd','#f5c97d','#ffe7ad','#edb76b'));
 b.strokeStyle='#ac662d';b.lineWidth=4;b.strokeRect(56,start+18,968,paperEnd-start-55);
 for(const z of [start-22,paperEnd-38]){rect(8,z,1064,38,grad(z,38,'#6c3014','#ffdd70','#cf7b27','#6c3014'));[10,1022].forEach(x=>rect(x,z-8,49,54,grad(z-8,54,'#572709','#ffe490','#b3570d','#4f2009')))}
 let z=start;
 function label(text){
  rect(110,z+77,860,3,'#b77531');rect(247,z+57,586,39,'#f5cf8a');pane(241,z+32,598,88);
  fit(text,540,z+76,43,gold,'center',512);sparkle(273,z+77,14);sparkle(807,z+77,14);
 }
 label('第一章 · 发出的消息');
 [['我的消息',num(y.sent)+' 条'],['发消息天数',num(y.activeDays)+' 天'],['最常发消息',y.peakHour+' 点这一小时']].forEach(([title,value],i)=>{
  const x=232+i*307;fit(title,x,z+174,33,tan,'center');fit(value,x,z+232,46,ink,'center',290);
 });
 z+=statsH;label('第二章 · 词语背包');
 y.words.forEach((w,i)=>{
  const x=89+i%2*460,a=z+142+Math.floor(i/2)*82;
  pane(x,a,442,75);
  if(i<4&&set.has(i))tile(x+14,a+9,56,i);else sparkle(x+40,a+37,12);
  fit(w.word,x+82,a+37,36,pale,'left',190);fit('× '+num(w.count),x+414,a+37,33,gold,'right',139);
 });
 z+=wordsH;label('第三章 · 匿名聊天排行');
 y.top.forEach((a,i)=>{
  const row=z+174+i*74;
  fit(String(i+1).padStart(2,'0'),99,row,36,tan);
  fit(a.alias,162,row,35,ink,'left',248);
  rect(418,row-11,346,22,'#da9a54');rect(418,row-11,346*a.count/y.top[0].count,22,'#9c411b');
  fit(num(a.count)+' 条',981,row,34,ink,'right',199);
 });
 fit('私聊按双方收发的消息总数排名。',540,z+135+y.top.length*74,26,tan,'center');
 z+=topH;label('第四章 · 笑声与积极用词');
 fit(toneStory(),540,z+165,31,ink,'center',870,false);
 const months=monthRows(),max=Math.max(1,...months.map(m=>m.tone||0));
 rect(95,z+380,890,3,tan);
 months.forEach((m,i)=>{
  const x=133+i*74;
  if(m.tone!=null){
   const h=146*m.tone/max;
   rect(x-20,z+380-h,40,h,grad(z+380-h,h||1,'#f38a27','#ab3b16'));
   fit(+m.tone.toFixed(2)+'%',x,z+357-h,24,ink,'center',72);
  }
  fit(m.month+'月',x,z+413,27,tan,'center');
 });
 fit(monthNote(months),540,z+467,25,tan,'center',885,false);
 z+=toneH;label('第五章 · 四季足迹');z+=135;
 blocks.forEach(({i,s,rows})=>{
  pane(86,z+13,113,113);b.save();if(!set.has(i))b.filter='grayscale(1) brightness(.65)';tile(101,z+28,83,i);b.restore();
  fit(seasons[i]+' · '+names[i],227,z+32,30,tan);
  fit(s.title,227,z+84,42,ink,'left',758);
  rows.forEach((row,j)=>fit(row,227,z+142+j*49,32,ink,'left',765,false));
  z+=146+rows.length*49;
 });
 z=foot+20;
 b.drawImage(sheet,0,half+2,half-1,half-3,0,z,1080,c.height-z);
 rect(0,z,1080,c.height-z,grad(z,c.height-z,'#091131','#0b205699','#060f2c'));
 pane(66,z+34,948,cardH,'#0d2343');
 b.drawImage(sheet,half+2,2,half-4,half-4,93,z+cardH/2-126,320,320);
 fit('黄白 · 年度玩家卡',444,z+92,39,pale);
 fit('自制称号 · '+y.persona,444,z+152,42,gold,'left',532);
 if(full)fit('✦ 隐藏成就 · '+awardName+' ✦',444,z+218,34,'#ffcb59');
 achieve.forEach((row,i)=>fit(row,444,z+(full?273:223)+i*45,30,pale,'left',532,false));
 z+=cardH+93;
 fit('✦  2026  ·  我的微信足迹  ✦',540,z,34,gold,'center');
 scope.forEach((row,i)=>fit(row,540,z+62+i*40,26,pale,'center',904,false));
 return c;
}
async function savePoster(button){
 if(button.disabled)return;
 const text=button.textContent;button.disabled=true;button.textContent='绘制中…';sound('tick');
 try{
  const c=await drawPoster();
  const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
  if(!blob)throw new Error('导出失败');
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='黄白的2026微信冒险岛.png';screenBox.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),120000);
  sound('find');button.textContent='已导出长图';
  if(/iPhone|iPad|iPod/.test(navigator.userAgent)){
   show('preview','长按图片保存',page('<img alt="我的年度战报长图" style="width:100%;display:block" src="'+c.toDataURL()+'">')+actions(btn('report','返回战报',true)));
  }
 }catch{button.textContent='未能保存，请重试'}
 finally{setTimeout(()=>{button.textContent=text;button.disabled=false},1800)}
}
