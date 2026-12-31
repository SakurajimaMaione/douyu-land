const shores=[0,1,2].map(i=>{let im=new Image();im.src='shore'+i+'.jpg';return im})
function waterside(view=false,se=s.weather,w=weather()){
 home()
 const deep=z===7,inside=z===10,im=shores[z>>2],sin=Math.sin,cos=Math.cos
 game.innerHTML='<canvas id="lake" width="1120" height="630"></canvas><div class="skybar"><b>'+zones[z]+'　·　'+'春夏秋冬'[se]+'季　'+sky[w]+(view?'　｜　观景预览':'')+'</b>'+btn(view?'返回钓点':'离开','spot(z)')+'</div><div id="castbar"></div>'
 const canvas=document.querySelector('#lake'),g=canvas.getContext('2d'),bar=document.querySelector('#castbar')
 if(view)bar.innerHTML=btn('‹ 上一站','z=(z+11)%12;waterside(true,'+se+','+w+')')+btn('换季 · '+'春夏秋冬'[se],'waterside(true,'+(se+1)%4+','+w+')')+btn('天气 · '+sky[w],'waterside(true,'+se+','+(w+1)%4+')')+btn('下一站 ›','z=(z+1)%12;waterside(true,'+se+','+w+')')
 else if(deep)bar.innerHTML='点击目标前方 · 机械臂 0.42 秒后到达'
 else{
 if(Math.min(...s.uses)>0){s.uses=s.uses.map(n=>n-1);save()}
 bar.innerHTML='<b id="phase">抛竿中</b><canvas width="520" height="50"></canvas><button class="gold" disabled>收竿</button>'
 }
 const gauge=bar.querySelector('canvas')?.getContext('2d'),action=bar.querySelector('button'),phase=bar.querySelector('#phase')
 let start=performance.now(),goal=125+Math.random()*270,x=0,t=0,arm=null,hit=-1,ready=false,finish=null,prize=null
 const school=['灯笼鱼','黑柔骨鱼',s.moon?'月冕鮟鱇':'灯笼鱼','黑柔骨鱼','鳞足螺'].map((name,i)=>({name,y:i===4?283:46+i*53,v:(i%2?1:-1)*(90+12*i)}))
 const aided=!view&&!deep&&useBait(),width=(voyage().count<2?110:78)+(aided?25:0)
 if(aided)save()
 let greenAt=-9,hooked=false,pulling=true,tension=32,stamina=100,last=0,perfect=false,style='',hookAt=0
 function done(ok){
 finish=t;action.disabled=true;ready=false;hooked=false
 if(!ok)prize=null
 action.textContent='结算中';phase.textContent=ok?'上钩了！':'脱钩了'
 }
 function reel(){
 if(hooked){pulling=!pulling;return}
 if(!ready||finish)return
 if(Math.abs(x-goal)>width&&t-greenAt>.18)return done(false)
 perfect=Math.abs(x-goal)<=30
 prize=rollCatch()
 if(voyage().count<2)return done(true)
 style=/蟹|虾/.test(prize.name)?'抱礁':/鲑|鲈|金枪|狗鱼/.test(prize.name)?'冲刺':/龙|鲲|巨骨/.test(prize.name)?'腾跃':'游弋'
 hooked=true;ready=false;last=hookAt=t
 }
 function struggle(){
 const dt=Math.min(.08,t-last),age=t-hookAt
 last=t
 const surge=style==='抱礁'?age%3<1:style==='冲刺'?sin(age*5)>.3:style==='腾跃'?age%2<.6:false
 tension+=dt*(pulling?24+prize.r*4+(surge?19:0):-39)
 if(pulling)stamina-=dt*(style==='抱礁'&&surge?5:29-prize.r*2)
 if(!pulling&&tension<10)stamina+=dt*8
 stamina=Math.min(100,stamina)
 tension=Math.max(0,tension)
 if(tension>=100||age>28)return done(false)
 if(stamina<=0)return done(true)
 phase.textContent=style+' · '+(pulling?'收线中':'松线中')
 action.textContent=pulling?(tension>=62?'立即松线':'松线'):(tension<=36?'继续收线':'收线')
 gauge.fillStyle='#062c43';gauge.fillRect(0,0,520,50)
 gauge.fillStyle=tension>70?'#ff684c':'#55efc7';gauge.fillRect(0,0,5.2*tension,22)
 gauge.fillStyle='#ffd069';gauge.fillRect(0,28,5.2*stamina,22)
 g.fillStyle='#032239dd';g.fillRect(240,95,640,69);g.font='bold 24px sans-serif';g.textAlign='center';g.fillStyle='white'
 g.fillText('张力 '+Math.round(tension)+'%   ·   体力 '+Math.ceil(stamina)+'%   ·   '+(pulling?(tension>65?'立即点水面松线':'变红前点水面松线'):(tension<42?'点水面继续收线':'等待张力下降')),560,138)
 }
 if(!view&&!deep){
 action.onpointerdown=ev=>{ev.preventDefault();reel()}
 action.onclick=ev=>{if(!ev||ev.detail===0)reel()}
 }
 if(!view)canvas.onpointerdown=e=>{
 if(!deep)return reel()
 if(arm)return
 let b=canvas.getBoundingClientRect()
 let u=(e.clientX-b.left)/b.width,v=(e.clientY-b.top)/b.height
 if(matchMedia('(orientation:portrait)').matches)[u,v]=[v,1-u]
 arm={x:u*900,y:(v*630-65)/1.46,t}
 }
 function ellipse(x,y,a,b,color,angle=0,outline=false){
 g.beginPath();g.ellipse(x,y,a,b,angle,0,Math.PI*2)
 if(outline){g.strokeStyle=color;g.lineWidth=1.7;g.stroke()}else{g.fillStyle=color;g.fill()}
 }
 function line(x,y,u,v,color,width=2){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=width;g.strokeStyle=color;g.stroke()}
 function paint(color){g.fillStyle=color;g.fillRect(0,0,1120,630)}
 function glow(x,y,r,c){let a=g.createRadialGradient(x,y,1,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
 function background(){
 if(!im.naturalWidth){paint('#0a4268');return}
 let sw=im.naturalWidth/2-6,sh=im.naturalHeight/2-6,sx=(z%2)*(sw+6)+3,sy=(z%4>1?sh+6:0)+3
 g.drawImage(im,sx,sy,sw,sh,0,0,1120,630)
 let intensity=[.5,.12,.22,.18,.2,.36,1,0,.28,.15,.1,.2][z]
 if(!deep)for(let y=345;y<630;y+=4){
 let dx=sin(y*.18+t*3)*intensity*(y-330)*.013
 g.drawImage(im,sx+3+dx*.7,sy+y/630*sh,sw-6,4/630*sh,0,y,1120,4)
 }
 if(deep){glow(500+sin(t*.5)*120,0,500,['#68ffbe88','#49cfffaa','#a581ff99','#ccf4ff88'][se]);for(let j=0;j<32;j++){let u=(j*37+t*25)%290;ellipse((j%2?55:1060)+sin(t+j)*15,545-u,2+j%3,3+j%3,'#cffaff77',0,true)}}
 paint(deep?['#063c4033','#09207928','#22095738','#1250764d'][se]:['#ff9ab918','#ffdc5917','#f482263d','#a4d8ff47'][se])
 if(z===0&&s.rock)glow(515,198,400,'#ffc678a8')
 if(deep&&s.moon)glow(560,0,480,'#c0b4ffb0')
 if(w===1||w===2)paint(w===1?'#0a264b65':'#08143598')
 if(w===2&&t%5.5<.33){
 g.globalAlpha=.42*(1-t%5.5/.33);paint('#cdeaff')
 if(!deep&&!inside&&z!==4){let bx=720;for(let y=0;y<260;y+=26){let nx=bx+sin(y*3)*36-12;line(bx,y,nx,y+26,'white',4);bx=nx}}
 g.globalAlpha=1
 }
 if(w===3||z===3){g.globalAlpha=w===3?(deep?.26:inside?.2:.52):.22;for(let j=0;j<8;j++)glow((j*207+t*22)%1550-200,240+60*sin(t*.45+j),320,'#def7ff');g.globalAlpha=1}
 if(!deep&&!inside&&z!==4&&(w===1||w===2)){
 const horizon=[365,347,368,375,360,381,342,350,392,364,360,369][z]
 const rand=n=>{let v=sin(n*57.32)*43758.55;return v-Math.floor(v)}
 g.save()
 let haze=g.createLinearGradient(0,100,0,horizon+100)
 haze.addColorStop(0,'#9bc6db00');haze.addColorStop(.74,'#b5d2dd42');haze.addColorStop(1,'#a2d8eb00')
 paint(haze)
 for(let i=1;i<=(w===2?360:290);i++){
   let d=(i%3+rand(i))/3,cycle=t*(.72+d*.51)+rand(i+23),seed=i+731*Math.floor(cycle),size=rand(seed+333)
   let y=horizon+(626-horizon)*d*d,x=28+rand(seed)*(1064-170*(1-d))+85*(1-d)
   if(z===0 && (x<162+Math.max(0,y-445)*1.24 || x>1040 && y<391))continue
   if(z!==6 && z!==0 && (x<112 || x>1010))continue
   let p=cycle%1,slant=.11+.08*sin(t*1.6)+.035*d
   if(p<.64){
    let dist=(.64-p)*(680+d*560),len=Math.min(dist,4+d*d*27+size*5)
    if(dist>y+len)continue
    g.globalAlpha=.13+.31*d+.09*size
    line(x+dist*slant,y-dist,x+(dist-len)*slant,y-dist+len,'#d6f5ff',.55+d*d*1.55)
   }else{
    let u=(p-.64)/.36,R=(4+d*17)*(1+size)*Math.sqrt(u),H=R*(.13+.15*d)
    g.lineWidth=.6+d;g.globalAlpha=(1-u)*(.32+d*.6)
    ellipse(x,y+1,R,H,'#082c49',0,true);ellipse(x,y,R,H,'#d1f7ff',0,true)
    if(u>.23)ellipse(x,y,R*.58,H*.58,'#b0e9ff99',0,true)
    if(u<.32&&d>.4)for(let a of [-1,1])ellipse(x+a*u*22*d,y-Math.sin(u*9.8)*(3+size*7)*d,d,2*d,'#eeffff')
   }
 }
 g.restore()
 }
 if(inside){for(let j=0;j<35;j++)line(160+j*24,70,160+j*24,78+18*sin(j+t*(w+1)),['#adffe0','#89dcff','#e9abff','#ffffff'][w])}
 if(!deep)for(let j=0;j<72;j++){
 let x=j*137%1120,y=348+j*79%250,a=.5+.5*sin(j+t*3)
 ellipse(x,y,a*12,.9,'#fffcd4aa')
 }
 let dry=[4,5,6,7,10,11].includes(z)
 for(let i=0;i<((w===1||w===2)&&!deep&&!inside?4:se===3?105:50);i++){
 let x=(i*359+t*(w===1?55:22)+sin(i+t)*17)%1160-20,y=(i*137+t*(deep?-14:se===1?11:42)%700+700)%700-35
 let color=['#ffb7d8','#fffca0','#ff9630','#ffffff'][se]
 g.globalAlpha=.62+.33*sin(i+t*2)
 if(deep||inside||dry&&se!==3||se===1||[5,11].includes(z)){ellipse(x,y,1+i%3,1+i%3,color);if(i%4===0)glow(x,y,13,color)}
 else ellipse(x,y,se===3?2.7:6,se===3?2.7:3,color,t+i)
 }
 g.globalAlpha=1
 if(z===4)for(let j=0;j<(w===1?60:12);j++){let x=j*199%1100,y=(j*71+t*420)%560;line(x,y,x,y+12,'#b1e7ffaa')}
 if(z===5)for(let i=0;i<42;i++)ellipse(560+sin(i*13)*520,610-(i*107+t*48)%460,2,3,'#ffab40')
 }
 function splash(x,y,p){
 if(p<0||p>1)return
 g.globalAlpha=1-p
 for(let j=0;j<24;j++)ellipse(x+(j-12)*p*9,y-(90+j*69%220)*p*(1-p),2,4,'#dcffff',sin(j))
 ellipse(x,y,125*p,24*p,'white',0,true);g.globalAlpha=1
 }
 function casting(){
 let p=Math.min(1,t/.85),ret=finish?Math.min(1,(t-finish)/1.05):0,bit=t>=1.85
 if(bit&&!finish&&!ready&&!hooked){ready=true;action.disabled=false;phase.textContent='咬钩！绿区收竿'}
 if(p===1&&!bit)phase.textContent='等待咬钩'
 let bx=875-325*p+ret*300,by=216+217*p-216*4*p*(1-p)+sin(t*(bit?16:4))*(bit?9:3)-ret*145-450*ret*(1-ret)
 if(hooked){bx+=sin(t*3)*108;by-=style==="腾跃"?Math.max(0,sin(t*4))*83:0}
 let tx=976-260*p+ret*180,ty=(hooked?tension*.45:0)+95+120*p+sin(t*6)*4-140*ret
 g.lineCap='round'
 for(let j=0;j<32;j++){
 let a=j/32,b=(j+1)/32,rx=u=>1110+(tx-1110)*u,ry=u=>650+(ty-650)*u-(55+ret*155)*4*u*(1-u)
 line(rx(a),ry(a),rx(b),ry(b),'#142237',22-17*a)
 line(rx(a)-2,ry(a),rx(b)-2,ry(b),j%6===0?'#ffcb69':'#4298b1',10-8*a)
 }
 let mount=650+(ty-650)*.2-(55+ret*155)*.64
 g.save();g.translate(1110+(tx-1110)*.2-1024,mount-516)
 ellipse(1024,516,33,33,'#162738');ellipse(1024,516,25,25,'#d79949');ellipse(1024,516,16,16,'#223b51');line(1024,516,1024+cos(ret*28)*24,516+sin(ret*28)*24,'#fff6cf',5);g.restore()
 g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo((tx+bx)/2-32,(ty+by)/2+25*(1-ret),bx,by);g.strokeStyle='#fff';g.lineWidth=2;g.stroke()
 if(p===1&&!finish){
 for(let j=0;j<3;j++){let q=(t+j/3)%1;g.globalAlpha=1-q;ellipse(bx,436,18+q*80,5+q*12,'#fff',0,true)}
 g.globalAlpha=1;splash(550,433,(t-.85)*1.7)
 if(bit&&!hooked){g.font='bold 38px sans-serif';g.fillStyle='#ffe348';g.strokeStyle='#052338';g.lineWidth=5;g.strokeText('!',542,368);g.fillText('!',542,368)}
 }
 ellipse(bx,by,11,19,'#142539');ellipse(bx,by,9,17,'white');ellipse(bx,by-8,9,10,'#ff4822');line(bx,by-16,bx,by-31,'#fa4925',4)
 if(finish){
 splash(550,435,ret*1.9)
 if(prize)landSprite(g,prize,bx,by,ret)
 if(ret===1&&t-finish>=1.36){result(!!prize,undefined,prize,perfect);return true}
 }
 if(hooked){struggle();return}
 if(ready){
 x=260+240*sin((t-1.85)*(voyage().count<2?1.05:1.45))
 if(Math.abs(x-goal)<=width)greenAt=t
 const cue=Math.abs(x-goal)<=width?'现在提竿':'等待绿区'
 if(action.textContent!==cue)action.textContent=cue
 }
 gauge.clearRect(0,0,520,50);gauge.fillStyle='#031e35';gauge.fillRect(10,12,500,26)
 gauge.fillStyle=bit?'#40e29a':'#427486';gauge.fillRect(goal-width,12,width*2,26)
 if(bit){gauge.fillStyle='#fff';gauge.fillRect(x-4,2,8,46)}
 }
 function submarine(){
 let k=arm?(t-arm.t)/.42:0
 if(arm&&k>=1&&hit<0){hit=school.findIndex((f,i)=>Math.hypot(swimX(f,i,arm.t+.42)-arm.x,(f.y-arm.y)*1.5)<42);if(hit<0){result(false);return true}}
 if(k>=2){result(true,school[hit].name);return true}
 let m=Math.min(k,2-k),u=arm?450+(arm.x-450)*m:450,v=arm?arm.y*m:0
 g.save();g.translate(0,65);g.scale(1120/900,1.46)
 deepDraw(g,school,t,hit,u,v)
 if(arm)ellipse(arm.x,arm.y,35,26,'#6bffeb',0,true)
 let jx=450+(u-450)*.46,jy=v*.48+24
 for(let [a,b,c,d] of [[450,0,jx,jy],[jx,jy,u,v]]){line(a,b,c,d,'#092336',17);line(a,b,c,d,'#da9b41',11);line(a,b,c,d,'#ffecab',3)}
 ellipse(jx,jy,10,10,'#adc4cf')
 for(let d of [-1,1]){line(u,v,u+d*20,v+8,'#dae7ed',5);line(u+d*20,v+8,u+d*(hit<0?20:7),v+20,'#dae7ed',5)}
 let alloy=g.createLinearGradient(0,-30,0,30);alloy.addColorStop(0,'#fff3b6');alloy.addColorStop(.42,'#ffc039');alloy.addColorStop(1,'#9f4d1a')
 line(390,0,355,-18,'#29405b',10);line(355,-32,355,16,'#a9cfda',7)
 ellipse(450,0,80,29,'#10273e');ellipse(450,0,76,26,alloy)
 for(let j of [413,487]){ellipse(j,1,11,11,'#183649');ellipse(j,1,8,8,'#5fe0eb');ellipse(j-3,-2,3,2,'white')}
 ellipse(450,6,16,13,'#12364a');ellipse(450,6,11,9,'#5dedff')
 g.restore()
 }
 function loop(now){
 t=(now-start)/1000;background()
 if(!view&&(deep?submarine():casting()))return
 frame=requestAnimationFrame(loop)
 }
 frame=requestAnimationFrame(loop)
}




