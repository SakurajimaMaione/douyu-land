const halls=['清流','雪峰','赤炎','沙丘','风暴','幽蓝','全国大赛'],foes=[0,2,1,4,5,3,3,0]
let poolImages
function league(){
 if(!poolImages)poolImages=[0,1].map(i=>{const im=new Image();im.src='pool'+i+'.jpg';return im})
 panel('格斗之路',btn('世界鱼王','raid()','gold')+btn('赛季榜','ranking()')+btn('调整队伍','box()')+btn('克制说明','rules()')+s.wins.map((w,i)=>'<div class=row>'+halls[i]+(i<6?'道馆':'')+' · '+types[foes[i+Number(i===6&&w===1)]]+(i===6&&s.wins.slice(0,6).some(x=>x<2)?'集齐六枚徽章解锁':w===2?'<b>'+(i===6?'🏆 全国冠军':'✦ 已获徽章')+'</b>':btn(i===6?w?'决赛':'半决赛':w?'挑战馆主':'挑战学员','fight('+i+')'))+'</div>').join(''))}
function rules(){panel('属性克制','<p>水 → 火 → 冰 → 龙 → 机械 → 雷 → 水<br>顺向伤害 ×1.5，逆向 ×0.75，其余 ×1。双方均生效。<br>换鱼占用一回合，新伙伴格挡一半伤害。防守减伤 88%。<br>冲撞和防守各积攒一点能量，满两点可释放技能。<br>回春恢复生命，冰封阻止反击，裂浪和雷击增加伤害。<br>场地主属性 +10%，晴火、雨水、雷暴雷、雾冰 +8%，双方同享。<br>火、龙重击附加两轮余烬，每轮 3 点，防守净化。<br>水防守回血，火附灼烧，冰抵重击，龙首击强化，机械预充能，雷技能感电。</p>'+btn('返回赛事','league()'))}
function ranking(){panel(s.season+' · 本地赛季榜','<p>每胜一场 +100 分，鱼王每点有效伤害 +1 分。达到 500 分可领取一次赛季奖励。</p>'+world.users.map((p,i)=>({i,score:p.score})).sort((a,b)=>b.score-a.score).map((p,j)=>'<div class=row><b>#'+(j+1)+'　'+names[p.i]+'</b>'+p.score+' 分</div>').join('')+(s.claimed?'本季奖励已领':s.score>=500?btn('领取 200 金币与特级饲料 ×3','s.claimed=true;s.money+=200;s.feed[2]+=3;ranking()','gold'):'')+btn('返回赛事','league()'))}
function raid(){panel('世界鱼王 · 深渊龙鲸','<p>本地四位船长共享血量 · 龙属性 · 每次出战 5 回合<br>完成挑战才结算。击败后所有参与者获得 120 金币和 6 原料。</p><progress max=600 value='+world.boss+'></progress> '+world.boss+'/600<p>'+world.users.map((p,i)=>names[i]+' '+p.damage).join('　')+'</p>'+(world.boss?btn('讨伐鱼王','fight(7)','gold'):'本季已讨伐')+btn('切换船长','captains()')+btn('赛季榜','ranking()'))}
function fight(i){
 if(i===7?!world.boss:s.wins[i]>=2||i===6&&s.wins.slice(0,6).some(w=>w<2))return league()
 const field=fieldFor(i,weather());let busy=false,finished=false
 if(!s.team.length)return panel('还没有出战伙伴',btn('管理鱼箱','box()'))
 const boss=i===7,stage=s.wins[i]||0,level=boss?7:1+i+stage,type=boss?3:foes[i+(i===6?stage:0)],team=s.team.map(id=>{let f=s.bag.find(x=>x.id===id);return {f,hp:stats(f).hp,energy:elements[f.z]===4?1:0}})
 let index=0,total=boss?world.boss:28+level*11+(i>=4?level*6:0)+(i===6?45:0),en=total,turn=0
 const mult=(a,b)=>(a+1)%6===b?1.5:(b+1)%6===a?.75:1
 const enemy={type,name:boss?'深渊龙鲸':['鲤鱼','火鳍鲷','冰鱼','古龙王','零号机','黑柔骨鱼'][type],evo:!!stage}
 const venue=boss?'深渊龙鲸':halls[i]+(i<6?'道馆':'')
 const water=['竹影泉池','冰晶水庭','熔岩祭池','金沙绿洲','雷鸣海台','幽蓝珊瑚宫','冠军竞技场','龙鲸遗迹'][i]
 let entering=true
 function screen(title,body,result=false){
   const intro=entering&&!result
   entering=false
   if(result)save()
   game.innerHTML='<div class="duel pool'+i+(result?' victory':'')+'" style="--px:'+(i%2*100)+'%;--py:'+(i%4>=2?100:0)+'%"><div class="poolArt"></div><div class="bout">'+title+'</div>'+body+(intro?'<div class="dive"><small>'+venue+'</small>'+water+'</div>':'')+'</div>'
   if(intro&&game.querySelector){
    const overlay=game.querySelector('.dive')
    const release=()=>{overlay.remove();busy=false}
    busy=true
    overlay.onanimationend=e=>{if(e.target===overlay)release()}
    const im=poolImages?.[i>>2]
    if(im&&!im.complete){
     overlay.style.animationPlayState='paused'
     const resume=()=>overlay.style.animationPlayState='running'
     im.addEventListener('load',resume,{once:true})
     im.addEventListener('error',resume,{once:true})
     setTimeout(resume,2400)
    }
    setTimeout(()=>{if(overlay.isConnected)release()},4100)
   }
 }
 function finish(title,body){screen(title,'<div class="outcome">'+body+'</div>',true)}
 function show(msg){
 let {f,hp,energy}=team[index],m=mult(elements[f.z],type)
 screen(venue+' · 第 '+(turn+1)+(boss?'/5':'')+' 回合',btn('退出','league()','leaveDuel')+'<div class=conditions>'+field.text+'　｜　'+talent(f)+' · '+passiveDetail(f)+'</div>'+arena(f,enemy,hp,en,total,m,type,level,field.site)+'<div class=commands><p>'+(team[index].scorch?'<b>余烬 · 防守净化</b>　':'')+msg+'<br>敌方准备'+(turn%3===2?'<b>重击！</b>':'普攻')+'　能量 '+energy+'/2</p><div class=actions>'+btn('冲撞','act(0)')+btn('防守','act(1)')+(energy>=2?btn(f.r===2?skills[f.z%4]:'激流','act(2)','gold'):'')+'</div><div class=reserves>'+team.map((p,j)=>j!==index&&p.hp>0?btn('换上 '+p.f.name+' · '+types[elements[p.f.z]]+' '+p.hp,'act(3,'+j+')'):'').join('')+'</div></div>')
 }
 window.act=async(a,j)=>{
 if(busy||finished||a===2&&team[index].energy<2||a===3&&(!team[j]||team[j].hp<=0||index===j))return
 busy=true
 if(a===3){index=j;show("换阵 · 接替出战")}
 let p=team[index],f=p.f
 const next={...p},target={...enemy}
 let {skill,dmg,hurt,heal,detail}=exchange(next,target,a,field,4+level*2+(i>=4&&!boss?6:0),turn%3===2)
 dmg=Math.min(en,dmg);hurt=en>dmg?Math.min(next.hp,hurt):0
 const applied=[false,false]
 function impact(side){
   if(!applied[side]){
     applied[side]=true
     if(side===0){Object.assign(p,next);Object.assign(enemy,target);en-=dmg}
     else p.hp-=hurt
   }
   return {hp:p.hp,max:stats(f).hp,en,total}
 }
 await clash(a,f,skill,dmg,hurt,turn%3===2,heal,impact)
 impact(0);if(hurt)impact(1)
 busy=false;finished=true;turn++
 if(p.hp<=0)index=team.findIndex(x=>x.hp>0)
 if(boss&&(turn>=5||!en||index<0)){
 world.boss=en;s.damage+=total-en;s.score+=total-en
 if(!en)for(let u of world.users)if(u.damage){u.money+=120;u.mat+=6}
 return finish(en?'讨伐结算':'鱼王已击败','<p>有效伤害 +'+(total-en)+' · 剩余生命 '+en+'</p>'+btn('返回鱼王','raid()'))
 }
 if(!en){s.wins[i]++;s.score+=100;s.money+=50;return finish(i===6&&stage?'🏆 全国冠军':stage?'获得道馆徽章':'晋级成功','<p>金币 +50　赛季积分 +100</p>'+btn('返回赛程','league()','gold'))}
 if(index<0)return finish('挑战失利','<p>尝试调整属性或喂养伙伴，重击时防守。</p>'+btn('鱼箱','box()')+btn('重试','fight('+i+')'))
 finished=false;show((detail?detail+'　':'')+'造成 '+dmg+' 点伤害，受到 '+hurt+' 点伤害'+(p.hp<=0?' · 自动换鱼':''))
 }
 show('留意重击预告 · 防守可清除余烬')
}
