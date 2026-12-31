function arena(f,enemy,hp,en,total,m,type,level,site){
 return '<div class=hud><div>'+desc(f)+'<br><progress value='+hp+' max='+stats(f).hp+'></progress> '+hp+'</div><b>×'+m+'</b><div>'+enemy.name+' · '+types[type]+' Lv.'+level+'<br><progress value='+en+' max='+total+'></progress> '+en+'</div></div><div class=arena style="background-image:linear-gradient(#01304b55,#012441bf),url(shore'+(site>>2)+'.jpg);background-size:100% 100%,200% 200%;background-position:center,'+(site%2*100)+'% '+(site%4>1?100:0)+'%"><div class="current sea'+site+'">'+Array.from({length:18},(_,i)=>'<em style="left:'+((i*37)%100)+'%;animation-delay:-'+i*.78+'s;animation-duration:'+(3+i%6)+'s"></em>').join('')+'</div><div class="actor ally">'+fish(f)+'</div><div class="actor rival">'+fish(enemy)+'</div><canvas width=1100 height=280></canvas></div>'
}
async function clash(a,f,skill,dmg,hurt,heavy,heal,impact){
 const el=document.querySelector('.arena'),[left,right]=el.querySelectorAll('.actor'),c=el.querySelector('canvas'),g=c.getContext('2d')
 const buttons=[...el.parentElement.querySelectorAll('button')]
 buttons.forEach(b=>b.disabled=true)
 if(a===3)left.innerHTML=fish(f)
 const color=['#77ffad','#71eaff','#b4ffff','#ffe051'][skill]||'#35cfff'
 const label=['冲撞','防守',skill<0?'激流':skills[skill],'换阵'][a]
 const start=performance.now()
 const hud=el.previousElementSibling
 function hpAt(slot,hp,max){
   const bar=hud.querySelectorAll('progress')[slot]
   bar.max=max;bar.value=hp;bar.nextSibling.textContent=' '+hp
 }
 let hit=false,counter=false
 function stroke(pts,col,w){g.strokeStyle=col;g.lineWidth=w;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 function word(text,x,y,col,size=36){g.textAlign='center';g.font='900 '+size+'px Microsoft YaHei';g.lineWidth=6;g.strokeStyle='#06213c';g.strokeText(text,x,y);g.fillStyle=col;g.fillText(text,x,y)}
 function burst(x,t,col,amount){
 if(t<0||t>1)return
 for(let j=0;j<25;j++){
 let ang=j*2.4,r=(j%5*16+75)*(1-(1-t)**3)
 g.globalAlpha=1-t;stroke([r*.75,r].map(d=>[x+Math.cos(ang)*d,140+Math.sin(ang)*d+60*t*t]),col,j%4+2)
 }
 g.globalAlpha=Math.min(1,(1-t)*4);word('−'+amount,x,110-t*74,'white',46);g.globalAlpha=1
 }
 function move(actor,t,dir,attack,hit){
 let p=Math.max(0,Math.min(1,t)),lunge=p<.22?-p*.35:p<.53?-.077+(p-.22)*3.2:.915*(1-(p-.53)/.47)**2
 let recoil=hit>0&&hit<1?Math.sin(hit*Math.PI)*.17:0
 actor.style.transform='translateX('+dir*((attack?lunge:0)-recoil)*100+'%) rotate('+dir*recoil*50+'deg)'
 actor.style.filter=hit>0&&hit<.4?'brightness(2.8) drop-shadow(0 0 12px #ff8462)':''
 }
 return new Promise(resolve=>{
 function tick(now){
 let ms=(now-start)*(matchMedia('(prefers-reduced-motion: reduce)').matches?3:1),p=ms/710,q=(ms-670)/660
 if(!hit&&p>=.53){hit=true;const v=impact(0);hpAt(1,v.en,v.total);hpAt(0,v.hp,v.max)}
 if(!counter&&hurt&&q>=.53){counter=true;const v=impact(1);hpAt(0,v.hp,v.max)}
 g.clearRect(0,0,1100,280);g.lineCap='round';g.shadowBlur=12;g.shadowColor=color
 move(left,p,1,a===0,hurt?(q-.53)*3:0);move(right,q,-1,hurt>0,dmg?(p-.53)*3:0)
 if(p<1)word(label,550,55,color)
 if(a===2&&p<.87){
 let x=305+Math.min(1,p/.53)*535
 for(let j=0;j<4;j++){
 let pts=[]
 for(let k=0;k<=30;k++){
 let u=k/30,y=skill===3?Math.sin(k*62.8+j+Math.floor(p*18))*44+Math.cos(k*23)*23:Math.sin(12*u-p*17+j)*19
 pts.push([305+(x-305)*u,145+y])
 }
 stroke(pts,j?'#ffffffcc':color,j?3:17)
 }
 if(skill===1||skill===2)for(let j=0;j<6;j++){
 let y=82+j*24;g.fillStyle=skill===2?'#ddffff':'#4eedff';g.beginPath();g.moveTo(x+25,y);g.lineTo(x-65,y-12);g.lineTo(x-35,y+11);g.fill()
 }
 if(skill===0){word('+'+heal,242,85-p*55,'#91ffbb');for(let j=0;j<10;j++)word('+',170+j*17,237-((j*61+p*250)%190),'#77ffbb',23)}
 }
 if(a===1||a===3||skill===2&&a===2){
 let x=a===2?840:250
 g.strokeStyle=a===2?'#d3ffff':'#54fff1';g.lineWidth=7;g.beginPath();for(let j=0;j<=6;j++)g.lineTo(x+128*Math.cos(j*Math.PI/3),142+128*Math.sin(j*Math.PI/3));g.closePath();g.fillStyle='#58e5ff40';g.fill();g.stroke()
 }
 if(dmg)burst(820,(p-.53)*2,color,dmg)
 if(q>0&&hurt){
 g.shadowColor='#ff7733';word(heavy?'重击':'反击',550,55,'#ffce8c')
 if(q<.65)for(let j=0;j<6;j++)stroke([[820,100+j*17],[820-800*q,100+j*17]],'#ffde95',j+1)
 burst(250,(q-.53)*2,'#ffaf56',hurt)
 }
 if(ms<(hurt?1370:790))requestAnimationFrame(tick);else resolve()
 }
 requestAnimationFrame(tick)
 })
}
