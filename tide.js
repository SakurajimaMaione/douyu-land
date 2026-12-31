function voyage(){
 if(!s.log){
 const old=Object.keys(s.dex||{}).length||s.bag.length
 const kept=old||s.g.some((v,j)=>v>(j<4?1:0))
 s.log={xp:Math.min(480,old*12),count:0,seen:{},records:[],next:3,legacy:kept?zones.map((_,i)=>tier[i]<=Math.min(...s.g.slice(0,4))&&(i!==6||s.g[5])&&(i!==7||s.g[6])):[]}
 }
 const l=s.log,d=new Date(),date=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()
 if(!l.date||date>l.date){
 l.date=date;l.jobs=[0,0,0];l.paid=[false,false,false];l.place=[0,1,2,11][date%4];l.ticket=false;l.race=0;l.trophy=false
 }
 return l
}
function rank(){return Math.min(30,1+Math.floor(voyage().xp/30))}
function requirement(i){return [1,1,1,5,5,15,10,20,20,20,20,1][i]}
function jobs(){
 const l=voyage()
 return [['任意水域捕获 2 次',2,12,6],[zones[l.place]+'调查 1 次',1,10,6],['捕获体长至少 55 cm 的伙伴',1,14,8]]
}
function claim(j){
 const l=voyage(),job=jobs()[j]
 if(!job||l.paid[j]||l.jobs[j]<job[1])return false
 l.paid[j]=true;s.money+=job[2];l.xp+=job[3];save();return true
}
function price(f){return 4+f.r*3+Math.floor(f.size/40)}
function bait(){return Math.min(12,voyage().bait||0)}
function useBait(){
 const l=voyage()
 if(l.use&&bait()&&z!==7){l.bait--;l.use=false;return true}
 return false
}
function learn(f,perfect){
 const l=voyage(),first=!(s.dex||l.seen)[f.name],xp=10+(tier[z]>1||z===7?3:0)+(perfect?2:0)
 l.seen[f.name]=true;l.xp+=xp;l.count++;l.jobs[0]++;if(z===l.place)l.jobs[1]++;if(f.size>=55)l.jobs[2]++
 l.race=Math.max(l.race,f.size)
 let coins=pay(z)+f.r*6+(first?8:0)+(perfect?2:0)
 const found=roster[z].every(n=>n===f.name||(s.dex||l.seen)[n])
 l.books=l.books||{}
 const book=found&&!l.books[z]&&first
 if(book){l.books[z]=true;coins+=25}
 if(z===7)l.storm=weather()===2?(l.storm||0)+1:0
 if(!l.event&&(l.count>=l.next||l.storm>=3)){
 l.storm=0
 l.event={zone:z,title:['锦鲤洄游','镜湖沉舟','湿地萤火','暖泉幼群','极光冰隙','火山浮石','鲸群迁徙','深渊回声','化石潮汐','流星雨','失控浮标','沙海绿潮'][z]}
 l.next=l.count+4+Math.floor(Math.random()*3)
 }
 s.money+=coins;s.mat+=2+f.r
 return {coins,xp,first,book}
}
function resolveEvent(study){
 const l=voyage()
 if(!l.event)return
 const e=l.event
 l.records.unshift(e.title+' · '+(study?'观测':'打捞'));l.records.length=Math.min(l.records.length,10)
 if(study){l.xp+=15;s.mat+=3}else{s.money+=18;l.bait=Math.min(12,bait()+1)}
 l.event=null;save()
}
function gate(i){
 const req=[],l=voyage()
 if(!l.legacy[i]){
 if(rank()<requirement(i))req.push('钓手 Lv.'+requirement(i))
 if(i>=8&&i<=10&&(s.wins instanceof Array?s.wins.slice(0,6).filter(n=>n===2).length:s.wins)<[2,4,6][i-8]&&!l['seal'+i])req.push([2,4,6][i-8]+' 枚徽章')
 else if(i>=8&&i<=10)l['seal'+i]=true
 }
 if(tier[i]>Math.min(...s.g.slice(0,4)))req.push('钓具 Lv.'+tier[i])
 if(i===6&&!s.g[5])req.push('船 · 95')
 if(i===7&&!s.g[6])req.push('潜艇 · 160')
 return req.join(' ＋ ')
}
function pay(i){return i===7?27:i===6?21:[0,12,17,24][tier[i]]}
function pin(x,i){
 const fog=gate(i)
 return (fog?'<span class="cloudBank" style="left:'+pos[i][0]+'%;top:'+pos[i][1]+'%;--delay:-'+i*1.7+'s;--wide:'+([8,9,10].includes(i)?20:25)+'%"></span>':'')+'<button style="left:'+pos[i][0]+'%;top:'+pos[i][1]+'%;--lag:-'+i*.77+'s" class="pin '+(fog?'mist':i===0?'gold':'')+'" onclick="spot('+i+')" aria-label="'+x+(fog?'，未开启，'+fog:'')+'">'+(fog?'<i aria-hidden="true"></i>':i===7?'⚓ ':'')+x+(fog?'<small>未开放 · Lv.'+requirement(i)+'</small>':'')+'</button>'
}
function locked(i){
 const missing=gear.slice(0,4).map((n,j)=>s.g[j]<tier[i]?n+' Lv.'+s.g[j]:'').filter(Boolean)
 panel(zones[i]+' · 云海未散','<p>'+habitats[i]+'</p><h2>'+gate(i)+'</h2><p>'+(missing.length?'待升级　'+missing.join('　')+'<br>':'')+'当前金币 '+s.money+'　·　满足条件后自动开航</p>'+btn('去青溪河赚金币','spot(0)')+btn('渔具商店','shop()','gold'))
}
function levelLine(){
 const l=voyage()
 return '钓手 Lv.'+rank()+'　'+(rank()===30?'满级':l.xp%30+' / 30 XP')+'　·　已捕获 '+l.count+' 次'
}
function notices(){
 const l=voyage()
 return l.event?'渔港 ✦':jobs().some((a,j)=>!l.paid[j]&&l.jobs[j]>=a[1])?'渔港 · 领赏':'渔港'
}
function port(msg=''){
 const l=voyage()
 panel('渔港　·　'+s.money+' 金币',btn('渔具商店','shop()')+btn('收购站','depot()')+btn('集市','market()')+btn('饲料工坊','craft()')+(l.event?btn(l.event.title,'eventPage()','gold'):'')+'<p>'+levelLine()+'<br>'+(msg||'每日委托 · 自动接取，记录渔获，不扣伙伴')+'</p>'+jobs().map(([t,n,c,e],j)=>'<div class=row>'+t+'　'+Math.min(n,l.jobs[j])+'/'+n+'<b>+'+c+' 金币　+'+e+' XP</b>'+(l.paid[j]?'已领取':l.jobs[j]>=n?btn('领取','claim('+j+');port()','gold'):btn('出发','spot('+(j===1?l.place:0)+')'))+'</div>').join('')+'<div class=row>每日大鱼赛 · '+l.race+' / 80 cm'+(l.trophy?'已领 15 金币':l.race>=80?btn('领取 15 金币','prizeDay()','gold'):'当日最大体长')+'</div><div class=row>水族馆门票 · 每日每只 2 金币'+(l.ticket?'已收取':btn('收取','tickets()'))+'</div><div class=row>香饵 × '+bait()+' · 绿区加宽，水面出钓使用'+btn('购买 3 份 · 9','purchaseBait()')+'</div>')
}
function purchaseBait(){if(bait()>9||s.money<9)return port('金币不足或香饵库存将超过 12');voyage().bait=bait()+3;s.money-=9;port('已购入，可在钓点选择使用')}
function tickets(){const l=voyage(),n=s.bag.filter(f=>f.display).length;if(!n||l.ticket)return port('请先将伙伴放入水族馆');l.ticket=true;s.money+=n*2;port('门票收入 +'+n*2)}
function prizeDay(){const l=voyage();if(!l.trophy&&l.race>=80){l.trophy=true;s.money+=15}port()}
function protectedFish(f){return f.relic||s.team.includes(f.id)||f.display||f.evo||f.lv>1||f.xp>0||f.r===2}
function depot(){
 panel('收购站 · '+s.money+' 金币','<p>仅收购未培养的普通、史诗伙伴。队员、展品、传说与已培养伙伴受保护。</p>'+btn('整理鱼箱','box()')+btn('鱼箱扩容','shop()')+btn('回渔港','port()')+s.bag.map(f=>'<div class=row>'+f.name+'　'+f.size+' cm'+(protectedFish(f)?'已保护':btn('出售 · '+price(f),'tradeIn('+f.id+')'))+'</div>').join(''))
}
function tradeIn(id,yes=false){
 const i=s.bag.findIndex(f=>f.id===id),f=s.bag[i]
 if(!f||protectedFish(f))return depot()
 if(!yes)return panel('确认出售 '+f.name+'？','<p>体长 '+f.size+' cm · 图鉴保留，伙伴无法找回</p>'+btn('返回','depot()')+btn('确认 +'+price(f)+' 金币','tradeIn('+id+',true)','gold'))
 s.money+=price(f);removeFish(i);depot()
}
function eventPage(){
 const e=voyage().event
 if(!e)return port()
 const story=['金色鱼群逆着晨光越过浅滩，水草间挂着一只旧渔篓。','湖面忽然平静，沉船的桅杆和鱼群一起浮出水面。','芦苇间亮起成片萤火，水下的虾群正向岸边聚集。','泉眼涌出暖流，一群幼鱼正在浮木下躲避急流。','极光掠过裂开的冰面，蓝光下浮出一枚冰封的漂流瓶。','火山灰落入水中，发红的浮石下藏着逃离热流的虾群。','鲸尾掀起白浪，成群的小鱼把一只货箱推到船边。','声呐响了三次。巨大的黑影从潜艇底部掠过，海床上露出一处残骸。','退潮的礁石上显出巨爪的印迹，潮池里闪着金光。','流星坠入云湖，银色鱼群在涟漪间围成圆环。','浮标正在发出断续的信号，一群机械鱼在原地打转。','沙暴过后泉水上涨，鱼群正游向沙丘间的新河道。']
 const [title,guide,target]=episodes[e.zone],full=s.bag.length>=(s.g[4]?40:4)
 const card='<div class="lakecard wonder" style="background-image:url(shore'+(e.zone>>2)+'.jpg);background-position:'+(e.zone%2*100)+'% '+(e.zone%4>1?100:0)+'%">'+arrival({name:target,r:1})+'</div>'
 if(e.won)return panel('捕获成功 · '+target,card+'<p>三选一 · 史诗伙伴自带奇遇印记，关闭后保留领取资格。</p>'+btn(full?'鱼箱已满 · 先整理':'收留 '+target,full?'box()':'collectQuest()','gold')+btn('观测 · 15 XP 和 3 原料','choose(true)')+btn('打捞 · 18 金币和 1 香饵','choose(false)'))
 panel(zones[e.zone]+' · '+e.title,card+'<p>'+story[e.zone]+'</p><b>'+guide+'</b><p>36 秒 · 可重试 · 不耗钓具和香饵</p>'+btn('开始捕捉 · '+target,'runQuest()','gold')+btn('暂回渔港','port()'))
}
function choose(v){if(!voyage().event?.won)return;resolveEvent(v);port(v?'观测完成 · 经验 +15，原料 +3':'打捞完成 · 金币 +18，香饵已补给')}
function journal(){
 const l=voyage()
 panel(levelLine(),btn('新手指南','guide()')+btn('渔港委托','port()','gold')+btn('重温开场','opening(true)')+'<p>每次成功 +10 XP，高级水域另 +3，精准收竿再 +2。每 30 XP 升级。<br>史诗 +6 金币，传说 +12，首次点亮 +8，亲手点亮地区最后一种 +25。<br>青溪河可免费借用钓具。奇遇记录 · '+(l.records.join(' / ')||'再成功捕获 '+Math.max(0,l.next-l.count)+' 次')+'</p>'+zones.map((x,i)=>'<div class=row>'+x+'　'+roster[i].filter(n=>s.dex[n]).length+'/'+roster[i].length+'<b>'+(gate(i)||'基础收益 '+pay(i)+' 金币')+'</b>'+btn(gate(i)?'查看':'出发','spot('+i+')')+'</div>').join(''))
}
function result(ok,target,prize,perfect=false){
 const f=ok?(prize||rollCatch(target)):null
 if(z===7&&weather()!==2)voyage().storm=0
 if(!ok)voyage().storm=0
 if(!ok)s.day++
 if(!ok)return panel('鱼游走了','<p>'+(z===7?'瞄准鱼头前方约一个身位。':'先点绿区提竿，再点水面切换收松。红区前松线，回到中间再收。')+'</p>'+btn('再试一次','spot('+z+')'))
 const before=rank();initFish(f)
 const a=learn(f,perfect);s.day++;register(s,f);if(s.team.length<3)s.team.push(f.id);s.bag.push(f)
 panel((before<rank()?'升级 · Lv.'+rank()+'　':'')+(perfect?'精准收竿':'捕获成功'),arrival(f)+'<h2>'+desc(f)+' · '+f.size+' cm</h2><p>金币 +'+a.coins+'　经验 +'+a.xp+'　原料 +'+(2+f.r)+(a.first?'　首次发现':'')+(a.book?'　区域收集完成':'')+'</p>'+(voyage().event?btn('奇遇 · '+s.log.event.title,'eventPage()','gold'):'')+btn(notices(),'port()')+btn('继续捕捞','spot('+z+')',voyage().event?'':'gold')+btn('管理伙伴','manage(s.bag.length-1)'))
}
function opening(force=false){
 if(!force&&matchMedia('(prefers-reduced-motion: reduce)').matches)return home()
 game.classList?.add('boot');game.innerHTML=''
 const layer=document.createElement('div')
 layer.className='prologue'
 layer.innerHTML='<canvas width="1120" height="630"></canvas><div class="legend"><small>万　潮　群　岛</small>斗鱼大陆</div><button>跳过 ›</button>'
 game.appendChild(layer)
 const c=layer.firstChild.getContext('2d'),start=performance.now()
 let id
 function end(){cancelAnimationFrame(id);layer.remove();home()}
 layer.querySelector('button').onclick=end
 function draw(now){
 if(!layer.isConnected)return
 const t=(now-start)/1000
 if(t>3.55)return end()
 const p=Math.max(0,Math.min(1,(t-.12)/1.78)),x=924-p*770,y=485-1140*p*(1-p)
 c.clearRect(0,0,1120,630)
 for(let j=0;j<80;j++){
 const a=j*12.31+t*.55
 c.fillStyle='rgba(255,234,160,'+(.46+.43*Math.sin(a))+')'
 c.beginPath();c.arc((j*137+30*Math.sin(a))%1120,630-((j*119+t*52)%650),1+j%3,0,7);c.fill()
 }
 c.save();c.beginPath();c.rect(0,0,1120,487);c.clip()
 const im=sheets[2]
 if(im.naturalWidth&&p>0&&p<1){
 c.translate(x,y+65);c.rotate(Math.atan(1.48*(1-2*p)));c.drawImage(im,...rect(36),-154,-154,308,308)
 }
 c.restore()
 for(const [cx,at] of [[924,.12],[154,1.9]]){
 const u=t-at
 if(u<0||u>1.2)continue
 c.save();c.globalAlpha=1-u/1.2;c.strokeStyle='#dcffff';c.lineWidth=3
 c.beginPath();c.ellipse(cx,490,24+u*166,5+u*24,0,0,7);c.stroke()
 for(let k=0;k<34;k++){
 let dy=490-(80+k*13%320)*u+380*u*u
 if(dy>500)continue
 c.fillStyle='#e4ffff';c.beginPath();c.arc(cx+Math.sin(k*33)*155*u,dy,2+k%4,0,7);c.fill()
 }
 c.restore()
 }
 id=requestAnimationFrame(draw)
 }
 id=requestAnimationFrame(draw)
}
function runQuest(){
 const e=voyage().event
 if(!e||e.won)return eventPage()
 home()
 game.innerHTML='<canvas id="quest" width="1120" height="630"></canvas>'
 const c=document.querySelector('#quest'),g=c.getContext('2d'),a=expedition(e.zone)
 let last=performance.now(),stopped=false
 function hit(ev,drag){
 const b=c.getBoundingClientRect()
 let x=(ev.clientX-b.left)/b.width,y=(ev.clientY-b.top)/b.height
 if(matchMedia('(orientation:portrait)').matches)[x,y]=[y,1-x]
 if(!drag&&x<.19&&y<.15){stopped=true;return eventPage()}
 a.tap(1120*x,630*y,drag)
 }
 c.onpointerdown=ev=>hit(ev,false);c.onpointermove=ev=>{if(ev.buttons)hit(ev,true)}
 function loop(now){
 if(stopped||!c.isConnected)return
 a.update(Math.min(.1,(now-last)/1000));last=now
 drawQuest(g,a)
 if(a.done<0)return panel(e.title+' · 暂未捕获','<p>'+episodes[e.zone][1]+'。本次没有消耗耐久或香饵。</p>'+btn('返回渔港','port()')+btn('再试一次','runQuest()','gold'))
 if(a.done>0){e.won=true;save();return eventPage()}
 frame=requestAnimationFrame(loop)
 }
 frame=requestAnimationFrame(loop)
}
function collectQuest(){
 const e=voyage().event
 if(!e||!e.won||s.bag.length>=(s.g[4]?40:4))return box()
 const f=catchRelic(e);register(s,f);if(s.team.length<3)s.team.push(f.id);save();manage(s.bag.length-1)
}

function arrival(f){
 return f.r?'<div class="reveal '+(f.r===2?'rareGold':'')+'"><span>'+(f.r===2?'传 说 降 临':'史 诗 现 身')+'</span>'+liveFish(f)+'</div>':liveFish(f)
}

