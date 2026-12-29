/* A ten-part dot-matrix printout, using only the anonymised offline dataset. */
(() => {
  'use strict'
  const ink='#141321', teal='#007976', blue='#1326ac', pink='#dc3155', cream='#fffdf1', gold='#ffe553', white='#ffffff'
  const num=v=>v==null?'—':v.toLocaleString('en-US')
  const two=n=>String(n).padStart(2,'0')
  const sum=a=>a.reduce((t,n)=>t+n,0)
  const peak=a=>a.indexOf(Math.max(...a))
  const dateOf=i=>{const d=new Date(Date.UTC(2026,0,i+1));return (d.getUTCMonth()+1)+' 月 '+d.getUTCDate()+' 日'}
  function render(Y,S,group,friend){
    const c=document.createElement('canvas')
    c.width=1080;c.height=7800
    const ctx=c.getContext('2d')
    const box=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
    const text=(s,x,y,size=36,col=ink,align='left',maxWidth=824,font='Pixel')=>{
      ctx.font=size+'px '+font+', "PingFang SC", "Microsoft YaHei", sans-serif'
      ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=col
      ctx.fillText(String(s),x,y,maxWidth)
    }
    const mid=(s,y,size,col,width)=>text(s,540,y,size,col,'center',width)
    const win=(x,y,w,h,col)=>{
      box(x+9,y+10,w,h,'#164d52');box(x,y,w,h,ink);box(x+3,y+3,w-9,h-9,white)
      box(x+8,y+8,w-14,h-14,'#88888b');box(x+8,y+8,w-20,h-20,col)
    }
    const line=y=>{for(let x=130;x<945;x+=31)box(x,y,17,3,ink)}
    let y=251,part=0
    function section(title){
      line(y);y+=40;box(130,y,86,62,blue)
      text(two(++part),173,y+32,43,white,'center')
      text(title,241,y+31,49,ink,'left',694);y+=104
    }
    function note(s,col=teal,size=34){
      text(s,134,y+21,size,col,'left',812);y+=62
    }
    function bars(a,h=180,step=1,label=i=>i+1,color=blue){
      const w=816/a.length,m=Math.max(1,...a),best=peak(a)
      a.forEach((v,i)=>{
        let bh=v/m*h
        box(132+w*i,y+h-bh,w*.79,bh,i===best?pink:color)
        if(!(i%step))text(label(i),132+w*(i+.39),y+h+31,29,ink,'center')
      })
      box(129,y+h,822,3,ink);y+=h+79
    }
    box(0,0,1080,c.height,'#67bdb8')
    for(let x=0;x<1080;x+=12)for(let j=0;j<c.height;j+=12)box(x,j,2,2,'#399693')
    win(32,32,1016,231,'#cecece')
    box(50,50,973,74,blue);text('黄白的 2026 微信小票打印机',72,87,44,white)
    ;['–','□','×'].forEach((s,i)=>{box(827+i*65,59,55,55,'#ccc');text(s,854+i*65,86,44,ink,'center')})
    box(73,161,934,66,ink);box(80,170,920,48,'#4b4750')
    box(116,201,888,c.height,'#246264');box(96,190,888,c.height,cream)
    mid('2 0 2 6  /  人 生 小 票',y,58);mid(Y.period,y+71,34,teal);y+=133
    section('今年，我发出了多少条消息？')
    mid(num(Y.sent),y+71,150,blue);y+=181
    mid('条消息，平均每天 '+Math.round(Y.sent/Y.activeDays)+' 条。',y,40);y+=78
    section(Y.activeDays+' 天，天天有我的消息')
    const dayPeak=peak(S.days),maxDay=S.days[dayPeak]
    S.days.forEach((n,i)=>{
      const k=i+3,r=Math.sqrt(n/maxDay)
      box(143+15*Math.floor(k/7),y+k%7*19,13,16,i===dayPeak?pink:['#caeae3','#87cebc','#3faaa1','#107677','#003e53'][Math.min(4,Math.floor(r*6))])
    })
    y+=167
    note(dateOf(dayPeak)+' 最忙，一天发出 '+num(maxDay)+' 条。')
    const m=peak(Y.months.map(o=>o.sent))
    note('发得最多的月份是 '+(m+1)+' 月，有 '+num(Y.months[m].sent)+' 条。',ink)
    section('一天里的黄金一小时')
    bars(S.hours,184,3,i=>two(i),teal)
    note(two(Y.peakHour)+':00 – '+two(Y.peakHour)+':59  累计发出 '+num(S.hours[Y.peakHour])+' 条。',pink)
    section('消息都寄去了哪里？')
    const pm=sum(S.monthly.map(o=>o.private)),gm=sum(S.monthly.map(o=>o.group))
    note('私聊  '+num(pm)+' 条     /     群聊  '+num(gm)+' 条',ink,40)
    const pw=Math.round(818*pm/Y.sent)
    box(131,y,pw,90,blue);box(131+pw,y,818-pw,90,teal)
    ;[[pm,131+pw/2],[gm,131+(818+pw)/2]].forEach(([v,x])=>text((100*v/Y.sent).toFixed(1)+'%',x,y+45,40,white,'center'))
    y+=128
    const maxMonth=Math.max(...S.monthly.map(o=>o.sent))
    S.monthly.forEach((o,i)=>{
      const h=Math.round(156*o.sent/maxMonth),a=Math.round(156*o.private/maxMonth),x=138+i*68
      box(x,y+156-h,53,h-a,teal);box(x,y+156-a,53,a,blue);text(i+1,x+26,y+186,28,ink,'center')
    })
    y+=240
    section('我最常发言的群')
    S.groups.slice(0,5).forEach((g,i)=>{
      if(g===group)box(126,y-6,828,63,gold)
      text(two(i+1),140,y+25,31,blue);text(g.alias,213,y+25,36,ink,'left',300)
      box(534,y+7,221*g.me/S.groups[0].me,32,teal);text(num(g.me)+' 条',929,y+25,33,ink,'right')
      y+=72
    })
    y+=14
    note(group.alias+'  /  我发言 '+num(group.days)+' 天，发了 '+num(group.me)+' 条。')
    if(group.total>0)note('全群共 '+num(group.total)+' 条，我占 '+(100*group.me/group.total).toFixed(1)+'%。',ink)
    section(group.alias+' 最热闹的一天')
    note(group.peakDate+'   全群 '+num(sum(group.peakHours))+' 条，我发 '+num(sum(group.myHours))+' 条。',ink)
    const hh=peak(group.peakHours)
    bars(group.peakHours,172,3,i=>two(i))
    note('高峰在 '+hh+' 点，群里一小时刷了 '+num(group.peakHours[hh])+' 条。')
    section('每个月，和谁聊得最多？')
    note('按两个人当月收发合计，姓名和群名均为化名。')
    S.monthly.forEach((o,i)=>{
      const x=130+i%2*418,ty=y+Math.floor(i/2)*65
      box(x,ty,399,54,o.friend===friend.alias?gold:'#ddece6')
      text(two(i+1)+'月',x+14,ty+28,28,teal)
      text(o.friend||'—',x+109,ty+28,32,ink,'left',148)
      text(num(o.count),x+384,ty+28,31,blue,'right',122)
    })
    y+=422
    section('我和'+friend.alias+'的双人存档')
    note('聊了 '+num(friend.days)+' 天，最长连续 '+num(friend.streak)+' 天有消息。',ink,37)
    note('我发 '+num(friend.me)+' 条，对方发 '+num(friend.other)+' 条。',blue)
    const vmax=Math.max(1,...friend.months.flat())
    friend.months.forEach(([mine,theirs],i)=>{
      const x=138+i*68,h=mine/vmax*142
      box(x,y+143-h,52,h,blue);box(x,y+189,52,theirs/vmax*142,teal)
      text(i+1,x+26,y+166,28,ink,'center')
    })
    y+=365
    note('上方是我，下方是对方，中间是月份。',ink,30)
    note('两个人都发了消息的 '+num(friend.bothDays)+' 天里，')
    note('我先开口 '+num(friend.meFirst)+' 天，对方先开口 '+num(friend.otherFirst)+' 天。',ink,38)
    section('这几个词，快被我敲掉漆了')
    Y.words.forEach(({word,count},i)=>{
      const x=130+i%4*210,ty=y+Math.floor(i/4)*144
      win(x,ty,180,115,i<2?gold:'#e1e1dd')
      text(word,x+88,ty+35,35,ink,'center');text(num(count)+' 条',x+88,ty+80,28,blue,'center')
    })
    y+=307
    note('同一个词在一条消息中只计一次。',teal,30)
    note('每月带笑声或积极词的文本占比（%）',ink)
    const maxTone=Math.max(...Y.months.map(m=>m.tone||0))
    Y.months.forEach((o,i)=>{
      const x=138+i*68,h=(o.tone||0)/maxTone*138
      box(x,y+185-h,53,h,teal)
      text(o.tone??'—',x+26,y+160-h,27,ink,'center')
      text(i+1,x+26,y+212,27,ink,'center')
    })
    y+=272
    note(Y.surprise.split('。')[0]+'。',pink)
    section('今年的我，存档成功')
    win(132,y,807,178,blue);mid(Y.persona,y+66,72,gold)
    mid('黄白  /  2026 自制纪念版',y+131,31,white);y+=227
    Y.seasons.forEach(o=>{
      text(o.name,155,y+18,34,blue,'center')
      text(o.story,206,y+18,31,ink,'left',738)
      y+=58
    })
    y+=24;line(y);y+=48
    note('按本机可读记录去重统计，未同步或已删除的记录不计。',ink,28)
    note('截至北京时间 12 月 28 日 13:01。用词只统计字面含义。',ink,28)
    for(let x=135,i=0;x<646;i++){
      const w=[3,8,6,13,3,11,8,2][i%8]
      box(x,y,w,84,ink);x+=w+3+(i%3)*3
    }
    ctx.save();ctx.translate(807,y+42);ctx.rotate(-.12)
    ctx.strokeStyle=pink;ctx.lineWidth=7;ctx.strokeRect(-124,-49,248,98)
    text('已签收',0,0,56,pink,'center');ctx.restore()
    y+=154
    if(y+68>c.height)throw Error('票面超长')
    box(0,y,1080,c.height-y,'#67bdb8')
    for(let x=96;x<984;x+=24){
      ctx.fillStyle=cream;ctx.beginPath();ctx.moveTo(x,y-1);ctx.lineTo(x+12,y+12);ctx.lineTo(x+24,y-1);ctx.fill()
    }
    const out=document.createElement('canvas');out.width=1080;out.height=y+68
    out.getContext('2d').drawImage(c,0,0)
    c.width=1
    return out
  }
  let busy=false
  window.saveTenPoster=async function(groupIndex=0,friendIndex=0){
    if(busy)return
    busy=true
    const say=s=>typeof window.toast==='function'?window.toast(s):null
    try{
      const S=window.HB_SOCIAL
      await document.fonts.load('36px Pixel','黄白小票')
      await document.fonts.ready
      const poster=render(window.YEAR,S,S.groups[groupIndex]||S.groups[0],S.friends[friendIndex]||S.friends[0])
      const blob=await new Promise(done=>poster.toBlob(done,'image/png'))
      if(!blob)throw Error('无法生成文件')
      const a=document.createElement('a')
      const url=URL.createObjectURL(blob)
      a.href=url;a.download='黄白的2026年微信小票·十页珍藏版.png'
      document.body.append(a);a.click();a.remove()
      setTimeout(()=>URL.revokeObjectURL(url),60000)
      say('长图已生成，请查看浏览器下载。')
      return true
    }catch(err){
      console.error('小票保存失败',err)
      if(typeof window.toast==='function')say('保存失败，请重试。')
      else window.alert('保存失败，请重试。')
      return false
    }finally{busy=false}
  }
})()
