const names=['小潮','阿澜','珊珊','北辰'],types=['水','火','冰','龙','机械','雷'],elements=[0,5,3,1,2,1,0,5,3,2,4,0],sky=['晴朗','暴雨','雷暴','大雾'],bonus=[[0,3,11],[1,2,6],[5,7,10],[4,8,9]]
const fresh=()=>({money:60,g:[1,1,1,1,0,0,0],uses:[12,12,12,12],bag:[],pick:0,mat:0,feed:[0,0,0]})
let world=JSON.parse(localStorage.getItem('tide02')||'null')||{id:0,users:[JSON.parse(localStorage.getItem(key)||'null')||fresh(),fresh(),fresh(),fresh()],market:[],serial:0}
let s=world.users[world.id],frame,z=0
function aptitude(f){
 if(f.id==null)return [0,0]
 return [f.force??((f.id*7+f.size)%4),f.vigor??((f.id*5+f.size*3)%8)]
}
function initFish(f){
 if(!f.id){f.force=Math.floor(Math.random()*4);f.vigor=Math.floor(Math.random()*8)}
 if(!f.id)Object.assign(f,{id:++world.serial,size:15+Math.floor(Math.random()*86),nature:Math.floor(Math.random()*2),gift:Math.floor(Math.random()*2),growth:1+Math.floor(Math.random()*3),evo:false})
 return f
}
function register(p,f){p.dex[f.name]=Math.max(p.dex[f.name]||0,f.size)}
for(let p of world.users){
 p.dex??={};p.day??=0;p.bag.forEach(f=>register(p,initFish(f)))
 p.team??=[p.bag[p.pick],...p.bag.filter((_,i)=>i!==p.pick)].filter(Boolean).slice(0,3).map(f=>f.id)
}
let newerSave=false
function save(){if(!newerSave)localStorage.setItem('tide02',JSON.stringify(world))}
window.addEventListener('storage',e=>{
 if(e.key!=='tide02'||newerSave||!e.newValue||JSON.stringify(world)===e.newValue)return
 newerSave=true
 const notice=document.createElement('dialog')
 notice.innerHTML='<p>另一个窗口已更新存档。当前窗口已暂停写入，避免覆盖进度。</p><button>载入最新存档</button>'
 notice.querySelector('button').onclick=()=>location.reload()
 notice.oncancel=event=>event.preventDefault()
 document.body.appendChild(notice);notice.showModal()
})
function resetSeason(season){
 if(world.season===season)return
 world.season=season;world.boss=600
 for(let p of world.users){
 if(p.season!==season)p.wins=Array(7).fill(0)
 Object.assign(p,{season,score:p.wins.reduce((a,b)=>a+b,0)*100,damage:0,claimed:false})
 }
}
function captains(){panel('本地港口 · 切换船长','<p>同一浏览器轮流游玩，独立保存鱼箱、装备和金币。共享集市、鱼王与赛季榜。</p>'+world.users.map((p,i)=>'<div class=row>'+names[i]+'　伙伴 '+p.bag.length+'　金币 '+p.money+btn(i===world.id?'当前船长':'切换至'+names[i],'world.id='+i+';s=world.users[world.id];z=0;home()',i===world.id?'gold':'')+'</div>').join(''))}
const weather=()=>s.day%4
function forecast(){panel('气象台 · '+sky[weather()],'<p>每次出钓结算或休息后天气轮换。适宜天气使传说概率增加 12 个百分点。</p>'+sky.map((x,i)=>'<div class=row><b>'+(weather()===i?'● ':'')+x+'</b>'+bonus[i].map(j=>zones[j]).join('　')+'</div>').join('')+btn('休息到下一时段','s.day++;forecast()')+btn('水生图鉴','atlas()','gold'))}
function tank(){
 const list=s.bag.filter(f=>f.display)
 const animals=list.map((f,i)=>{
 const kind=/蟹|螺/.test(f.name)?'floor':/水母|天使/.test(f.name)?'driftAnimal':'cruise'
 const lane=[10,43,24,4,55,35][i],time=[17,22,19,23,16,21][i]
 return '<button class="animal portrait '+kind+'" style="--lane:'+lane+'%;--time:'+time+'s;--offset:-'+[3,13,6,18,1,16][i]+'s" onclick="manage('+s.bag.indexOf(f)+')"><span><b>'+liveFish(f)+'</b></span><small>'+f.name+' · '+f.size+'cm</small></button>'
 }).join('')
 panel('水族馆 · '+list.length+' / 6','<div class="tank skin'+(voyage().theme||0)+'">'+(animals||'<p>从鱼箱选择伙伴，点击「放入水族馆」</p>')+'</div>'+themes()+btn('鱼箱管理展示','box()')+btn('图鉴','atlas()'))
}
function desc(f){return (f.evo?['★ 潮灵·','烈潮·','守礁·'][f.branch||0]:'')+f.name+' Lv.'+f.lv+' · '+types[elements[f.z]]+' · '+['普通','史诗','传说'][f.r]+(f.r===2?' ✦ '+skills[f.z%4]:'')}
function stats(f){return {hp:43+aptitude(f)[1]+f.lv*(6+f.growth)+f.r*9+Math.floor(f.size/8)+8*f.nature+10*f.gift+pathBonus(f)[0]*Number(f.evo),atk:8+aptitude(f)[0]+2*f.lv+3*f.r+2*(1-f.nature)+2*(1-f.gift)+pathBonus(f)[1]*Number(f.evo)}}
function traits(f){return f.size+'cm · '+['勇敢','沉稳'][f.nature]+' · '+['利齿','厚鳞'][f.gift]+' · 成长 '+ '★'.repeat(f.growth)+'<br>攻击 '+stats(f).atk+'　生命 '+stats(f).hp+'　｜　资质　攻 +'+aptitude(f)[0]+'　血 +'+aptitude(f)[1]}
const slotNames=['首发','二号位','三号位']
function deploy(i,k){
 const f=s.bag[i];if(!f)return box()
 const old=s.team.indexOf(f.id)
 if(old<0)s.team[Math.min(k,s.team.length)]=f.id
 else if(k<s.team.length)[s.team[old],s.team[k]]=[s.team[k],s.team[old]]
 else s.team.push(...s.team.splice(old,1))
 box()
}
function box(pick=-1){
 const slots=slotNames.map((label,k)=>{
  const f=s.bag.find(x=>x.id===s.team[k])
  return btn('<b>'+label+'</b>'+(f?fish(f)+'<span>'+f.name+'<br>Lv.'+f.lv+' · 攻'+stats(f).atk+' 血'+stats(f).hp+'</span>':'＋ 选择伙伴'),'box('+(pick===k?-1:k)+')',pick===k?'gold':'')
 }).join('')
 const rows=s.bag.map((f,i)=>{
  const k=s.team.indexOf(f.id)
  let action=pick>=0?(k===pick?btn('移出队伍','join('+i+')'):btn(k>=0?'换位':s.team[pick]?'替换':'上阵','deploy('+i+','+pick+')','gold')):k>=0?(k?btn('设为首发','deploy('+i+',0)'):'')+btn('离队','join('+i+')'):btn(s.team.length<3?'上阵':'替换队员','chooseSlot('+i+')','gold')
  return '<div class="row crewRow">'+fish(f)+'<div>'+(k>=0?'<b class="onDuty">出战 · '+slotNames[k]+'</b> ':'')+desc(f)+'<small>'+traits(f)+'</small></div><aside>'+action+btn('管理','manage('+i+')')+'</aside></div>'
 }).join('')
 panel('鱼箱 · '+s.bag.length+'/'+(s.g[4]?40:4),'<div class="lineup">'+slots+'</div><p>'+(pick<0?'点位置替换或交换伙伴　·　资质上限为攻击 +3、生命 +7':'正在调整「'+slotNames[pick]+'」　再点该位置取消，空位按顺序补齐')+'</p>'+btn('收购站','depot()')+btn('饲料工坊','craft()')+btn('水族馆','tank()')+btn('图鉴','atlas()')+btn('扩容','shop()')+(rows||btn('去钓鱼','spot(0)')))
}
function chooseSlot(i){
 if(s.team.length<3)return deploy(i,s.team.length)
 panel('选择替换位置 · '+s.bag[i].name,'<div class="lineup">'+s.team.map((id,k)=>{const f=s.bag.find(x=>x.id===id);return btn(slotNames[k]+fish(f)+f.name,'deploy('+i+','+k+')')}).join('')+'</div>'+btn('取消','box()'))
}
function manage(i){
 let f=s.bag[i],inTeam=s.team.includes(f.id),can=f.z<8||f.z===11
 panel(desc(f),liveFish(f)+'<p><b>'+(f.relic?'奇遇 · '+f.relic+'　':'')+talent(f)+'</b>　'+passiveDetail(f)+'<br>'+traits(f)+'</p>'+btn(inTeam?'离队':s.team.length===3?'替换队员':'入队',(inTeam?'join(':'chooseSlot(')+i+')')+(inTeam?btn('设为首发','s.team=[ '+f.id+',...s.team.filter(x=>x!=='+f.id+')];box()'):'')+(can?btn('喂养','craft('+i+')','gold'):'特殊种不可喂养')+(f.display||s.bag.filter(x=>x.display).length<6?btn(f.display?'移出水族馆':'放入水族馆','s.bag['+i+'].display=!s.bag['+i+'].display;tank()'):'展位已满')+'<p>'+(f.evo?'已进化 · 攻击 +'+pathBonus(f)[1]+'，生命 +'+pathBonus(f)[0]:can&&f.lv>=5&&s.money>=40?btn('进化 · 40 金币','evolve('+i+')','gold'):can?'达到 5 级并准备 40 金币可进化':'特殊种保持原形')+'</p>'+btn('返回鱼箱','box()')+btn('上架','sell('+i+')')+btn('放流','releaseFish('+i+')'))
}
function join(i){let id=s.bag[i].id;s.team=s.team.includes(id)?s.team.filter(x=>x!==id):[...s.team.slice(0,2),id];box()}
function removeFish(i){let f=s.bag.splice(i,1)[0];s.team=s.team.filter(id=>id!==f.id);f.display=false;return f}
function releaseFish(i){panel('确认放流 '+s.bag[i].name+'？',btn('取消','box()')+btn('永久放流','removeFish('+i+');box()'))}
const goods=['基础饲料','精制饲料','特级饲料','备用鱼钩','备用鱼线']
function market(msg=''){
 panel('港口集市 · '+names[world.id]+' · 🪙 '+s.money,btn('渔具商店','shop()')+btn('出售伙伴','box()')+btn('切换船长','captains()')+'<p>'+msg+'　上架后物品暂存，可自行撤回。</p>'+world.market.map((o,i)=>'<div class=row>'+names[o.owner]+'　'+(o.f?desc(o.f):goods[o.item])+'　🪙 '+o.price+btn(o.owner===world.id?'撤回':'购买','take('+i+')','gold')+'</div>').join('')+'<p>出售物资 · 备用配件消耗对应耐久 3 次，买家获得 3 次。</p>'+goods.map((n,j)=>(j<3?s.feed[j]>0:s.uses[j-2]>=3)?btn(n,'sell(-1,'+j+')'):'').join('')+btn('制作饲料','craft()'))
}
function sell(i,item=-1){panel('选择上架价格', '<p>'+(i<0?goods[item]:desc(s.bag[i])+'<br>上架时自动离队并移出水族馆')+'</p>'+[10,30,60,100,150].map(p=>btn(p+' 金币','listItem('+i+','+item+','+p+')')).join('')+btn('取消','market()'))}
function listItem(i,item,price){
 let o={owner:world.id,item,price}
 if(i>=0)o.f=removeFish(i)
 else if(item<3)s.feed[item]--
 else s.uses[item-2]-=3
 world.market.push(o);market('已上架')
}
function take(i){
 let o=world.market[i],own=o.owner===world.id
 if(o.f&&s.bag.length>=(s.g[4]?40:4))return market('鱼箱已满')
 if(!own&&s.money<o.price)return market('金币不足')
 if(!own){s.money-=o.price;world.users[o.owner].money+=o.price}
 if(o.f){s.bag.push(o.f);register(s,o.f);if(s.team.length<3)s.team.push(o.f.id)}
 else if(o.item<3)s.feed[o.item]++
 else s.uses[o.item-2]+=3
 world.market.splice(i,1);market(own?'已撤回':'交易完成')
}
function decorate(i){
 const l=voyage(),cost=[0,180,360][i]
 l.decor=l.decor||[true,false,false]
 if(!l.decor[i]){
 if(s.money<cost)return panel('金币不足',btn('返回水族馆','tank()'))
 s.money-=cost;l.decor[i]=true
 }
 l.theme=i;tank()
}
function themes(){
 const l=voyage(),owned=l.decor||[true,false,false]
 return '<p>馆藏布景 · '+s.money+' 金币 · 仅改变外观</p>'+['浅海','极光','珊瑚'].map((n,i)=>btn(n+(owned[i]?'':' · '+[0,180,360][i]+' 金币'),owned[i]?'decorate('+i+')':'confirmTheme('+i+')',(l.theme||0)===i?'gold':'')).join('')
}
function confirmTheme(i){panel('购买'+['浅海','极光','珊瑚'][i]+'布景？',btn('取消','tank()')+btn('支付 '+[0,180,360][i]+' 金币','decorate('+i+')','gold'))}
