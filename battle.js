const halls=['清流','雪峰','赤炎','沙丘','风暴','幽蓝','全国大赛'],foes=[0,2,1,4,5,3,3,0]
function league(){panel('格斗之路',btn('世界鱼王','raid()','gold')+btn('赛季榜','ranking()')+btn('调整队伍','box()')+btn('克制说明','rules()')+s.wins.map((w,i)=>'<div class=row>'+halls[i]+(i<6?'道馆':'')+' · '+types[foes[i+Number(i===6&&w===1)]]+(i===6&&s.wins.slice(0,6).some(x=>x<2)?'集齐六枚徽章解锁':w===2?'<b>'+(i===6?'🏆 全国冠军':'✦ 已获徽章')+'</b>':btn(i===6?w?'决赛':'半决赛':w?'挑战馆主':'挑战学员','fight('+i+')'))+'</div>').join(''))}
function rules(){panel('属性克制','<p>水 → 火 → 冰 → 龙 → 机械 → 雷 → 水<br>顺向伤害 ×1.5，逆向 ×0.75，其余 ×1。双方均生效。<br>换鱼占用一回合，新伙伴格挡一半伤害。防守减伤 88%。<br>冲撞和防守各积攒一点能量，满两点可释放技能。<br>回春恢复生命，冰封阻止反击，裂浪和雷击增加伤害。</p>'+btn('返回赛事','league()'))}
function ranking(){panel(s.season+' · 本地赛季榜','<p>每胜一场 +100 分，鱼王每点有效伤害 +1 分。达到 500 分可领取一次赛季奖励。</p>'+world.users.map((p,i)=>({i,score:p.score})).sort((a,b)=>b.score-a.score).map((p,j)=>'<div class=row><b>#'+(j+1)+'　'+names[p.i]+'</b>'+p.score+' 分</div>').join('')+(s.claimed?'本季奖励已领':s.score>=500?btn('领取 200 金币与特级饲料 ×3','s.claimed=true;s.money+=200;s.feed[2]+=3;ranking()','gold'):'')+btn('返回赛事','league()'))}
function raid(){panel('世界鱼王 · 深渊龙鲸','<p>本地四位船长共享血量 · 龙属性 · 每次出战 5 回合<br>完成挑战才结算。击败后所有参与者获得 120 金币和 6 原料。</p><progress max=600 value='+world.boss+'></progress> '+world.boss+'/600<p>'+world.users.map((p,i)=>names[i]+' '+p.damage).join('　')+'</p>'+(world.boss?btn('讨伐鱼王','fight(7)','gold'):'本季已讨伐')+btn('切换船长','captains()')+btn('赛季榜','ranking()'))}
function fight(i){
 if(!s.team.length)return panel('还没有出战伙伴',btn('管理鱼箱','box()'))
 const boss=i===7,stage=s.wins[i]||0,level=boss?7:1+i+stage,type=boss?3:foes[i+(i===6?stage:0)],team=s.team.map(id=>{let f=s.bag.find(x=>x.id===id);return {f,hp:stats(f).hp,energy:0}})
 let index=0,total=boss?world.boss:28+level*11+(i>=4?level*6:0)+(i===6?45:0),en=total,turn=0
 const mult=(a,b)=>(a+1)%6===b?1.5:(b+1)%6===a?.75:1
 const enemy={name:boss?'深渊龙鲸':['鲤鱼','火鳍鲷','冰鱼','古龙王','零号机','黑柔骨鱼'][type],evo:!!stage}
 function show(msg){
 let {f,hp,energy}=team[index],m=mult(elements[f.z],type)
 panel((boss?'深渊龙鲸':halls[i])+' · 第 '+(turn+1)+(boss?'/5':'')+' 回合',arena(f,enemy,hp,en,total,m,type,level)+'<p>'+msg+'<br>敌方准备'+(turn%3===2?'<b>重击！</b>':'普攻')+'　能量 '+energy+'/2</p>'+btn('冲撞','act(0)')+btn('防守','act(1)')+(energy>=2?btn(f.r===2?skills[f.z%4]:'激流','act(2)','gold'):'')+'<div>'+team.map((p,j)=>j!==index&&p.hp>0?btn('换上 '+p.f.name+' · '+types[elements[p.f.z]]+' '+p.hp,'act(3,'+j+')'):'').join('')+'</div>')
 }
 window.act=async(a,j)=>{
 if(a===3)index=j
 let p=team[index],f=p.f,t=elements[f.z],skill=f.r===2?f.z%4:-1
 let dmg=Math.round(stats(f).atk*mult(t,type)*(a===0?1:a===2?(skill===1?3.6:skill===3?3:2.5):0)),hurt=Math.ceil((4+level*2+(i>=4&&!boss?6:0))*(turn%3===2?3:1)*mult(type,t)*(a===1?.12:a===3?.5:1))
 let heal=a===2&&skill===0?Math.min(20,stats(f).hp-p.hp):0
 if(a===2){p.energy=0;if(skill===0)p.hp=Math.min(stats(f).hp,p.hp+20);if(skill===2)hurt=0}else if(a!==3)p.energy=Math.min(2,p.energy+1)
 await clash(a,f,skill,Math.min(en,dmg),en>dmg?hurt:0,turn%3===2,heal)
 en=Math.max(0,en-dmg);turn++;if(en)p.hp-=hurt
 if(p.hp<=0)index=team.findIndex(x=>x.hp>0)
 if(boss&&(turn>=5||!en||index<0)){
 world.boss=en;s.damage+=total-en;s.score+=total-en
 if(!en)for(let u of world.users)if(u.damage){u.money+=120;u.mat+=6}
 return panel(en?'讨伐结算':'鱼王已击败','<p>有效伤害 +'+(total-en)+' · 剩余生命 '+en+'</p>'+btn('返回鱼王','raid()'))
 }
 if(!en){s.wins[i]++;s.score+=100;s.money+=50;return panel(i===6&&stage?'🏆 全国冠军':stage?'获得道馆徽章':'晋级成功','<p>金币 +50　赛季积分 +100</p>'+btn('返回赛程','league()','gold'))}
 if(index<0)return panel('挑战失利','<p>尝试调整属性或喂养伙伴，重击时防守。</p>'+btn('鱼箱','box()')+btn('重试','fight('+i+')'))
 show('造成 '+dmg+' 点伤害，受到 '+hurt+' 点伤害'+(p.hp<=0?' · 自动换鱼':''))
 }
 show('顺向克制伤害提高 50%')
}
