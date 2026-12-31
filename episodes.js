const episodes=[
 ['逆流跃门','等锦鲤跃过金环，点环接住它两次','晨光锦鲤'],
 ['沉船寻踪','点亮沉船上的三盏灯，记得先点最暗的灯','匙吻鲟'],
 ['萤火渡口','跟随亮起的萤火，按顺序重现三处光点','金斑河魟'],
 ['暖泉护送','点击气泡给幼鱼升温，保持指针在绿区 4 秒','褐鳟'],
 ['冰层裂纹','沿冰缝从左到右划开四个冰结，也可依次点按','冰海天使'],
 ['熔流穿行','点击切换上下水道，避开三块熔岩','赤焰虾'],
 ['鲸尾潮汐','当两道声波重合时点水面，回应鲸歌三次','绿海龟'],
 ['暗海声呐','点水面发出声呐，再点现身的黑柔骨鱼两次','黑柔骨鱼'],
 ['龙骨复位','点三枚化石改变朝向，让箭头都指向上方','古龙王'],
 ['星河引路','按星点大小从小到大连接四颗星','星河鲲'],
 ['浮标校准','点开关同时翻转相邻灯，使五盏灯全部亮起','零号机'],
 ['沙洲引水','依次打开相通的水道，把泉水引到右侧湖心','尼罗鲈']
]
function expedition(i,random=Math.random){
 const rnd=n=>Math.floor(random()*n),rndOffset=rnd(3),sign=rnd(2)?1:-1
 const path=[[170,340],[400,225],[675,387],[940,260]]
 const gems=[[260,260],[555,360],[847,231]]
 const state={i,t:0,replay:0,n:0,life:3,done:0,note:'',until:0,heat:54,lane:0,seen:-10,last:-1,
 order:[0,1,2].map((v,j)=>(rndOffset+v*sign+6)%3),angles:[1+rnd(3),1+rnd(3),1+rnd(3)],bits:[1,1,1,1,1],course:[rnd(2),rnd(2),rnd(2)],gems,path}
 function flip(j){state.bits=state.bits.map((v,k)=>Math.abs(j-k)<=1?1-v:v)}
 flip(1);flip(3);if(sign<0)flip(0)
 const a=state
 if(i===10)a.n=a.bits.reduce((u,v)=>u+v,0)
 a.target=[2,3,3,4,4,3,3,2,3,4,5,4][i]
 a.say=msg=>{a.note=msg;a.until=a.t+1.1}
 a.bad=msg=>{a.life--;a.say(msg);if(!a.life)a.done=-1}
 a.check=()=>{if(a.n>=a.target)a.done=1}
 a.jump=()=>{let u=a.t%3/3;return [145+830*u,445-222*Math.sin(Math.PI*u)]}
 a.sonar=()=>[560+330*Math.sin(a.t*.78),315+85*Math.cos(a.t*1.76)]
 a.ring=()=>30+145*(a.t%2.6)/2.6
 a.update=dt=>{
 if(a.done)return
 a.t+=dt
 if(a.t>=36){a.done=-1;return}
 if(i===3){a.heat=Math.max(0,a.heat-dt*14);if(a.heat>=33&&a.heat<=72)a.n+=dt}
 if(i===5&&a.t>=3+a.n*3){
 if(a.course[a.n]===a.lane)a.bad('撞上浮石 · 换条航道')
 if(a.life)a.n++
 }
 a.check()
 }
 a.tap=(x,y,drag=false)=>{
 if(a.done||drag&&i!==4)return
 const near=([u,v],r=79)=>Math.hypot(x-u,y-v)<r
 const hit=points=>points.findIndex(p=>near(p))
 let k=hit(gems),j=hit(path),round=Math.floor(a.t/3)
 switch(i){
 case 0:if(a.last===round)return
 if(near([560,223],120)&&Math.abs(a.jump()[0]-560)<115){a.n++;a.last=round;a.say('接住了')}else a.bad('等锦鲤进入金环');break
 case 1:if(k<0||a.order.slice(0,a.n).includes(k))return
 if(k===a.order[a.n])a.n++;else a.bad('先找最暗的灯');break
 case 2:if(k<0||a.t-a.replay<3.6)return
 if(k===a.order[a.n])a.n++;else{a.n=0;a.bad('顺序错了，重新观察');a.replay=a.t}break
 case 3:if(near([565,340],150))a.heat=Math.min(100,a.heat+18);break
 case 4:if(j===a.n)a.n++;else if(!drag&&j>a.n)a.say('从左侧裂纹开始');break
 case 5:a.lane=1-a.lane;break
 case 6:round=Math.floor(a.t/2.6);if(round===a.last)return
 if(Math.abs(a.ring()-111)<21){a.last=round;a.n++;a.say('回声收到')}else a.bad('等两圈重合');break
 case 7:if(a.t-a.seen>2){a.seen=a.t;break}
 if(near(a.sonar(),103)){a.n++;a.seen=-10;a.say('锁定信号')}else a.bad('瞄准发光的鱼影');break
 case 8:if(k<0)return;a.angles[k]=(a.angles[k]+1)%4;a.n=a.angles.filter(v=>!v).length;break
 case 9:if(j<0||a.stars[j]<a.n)return
 if(a.stars[j]===a.n)a.n++;else a.bad('先点较小的星');break
 case 10:k=Math.round((x-200)/180);if(k<0||k>4||Math.abs(y-310)>86)return;flip(k);a.n=a.bits.reduce((u,v)=>u+v,0);break
 case 11:if(!near([223+a.n*221,220],77)&&!near([223+a.n*221,397],77))return
 if((y>310?1:0)===a.route[a.n])a.n++;else a.bad('沿蓝色水脉开闸');break
 }
 a.check()
 }
 a.stars=[1,3,0,2].map(v=>(v+rndOffset)%4)
 a.route=[0,1,0,1].map(v=>v^rnd(2))
 return a
}

function drawQuest(g,a){
 const {i,t,n,gems,path}=a,im=shores[i>>2],sin=Math.sin,cos=Math.cos,cyan='#74ffec',gold='#ffdc87',ink='#092a3e',white='#f7ffff'
 function rectFill(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function disc(x,y,r,c,l=0){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(l){g.lineWidth=l;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
 function stroke(points,c,w){g.beginPath();points.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function text(v,x,y,c=white,size=25){g.fillStyle=c;g.font='bold '+size+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(v,x,y)}
 function animal(x,y,size=170,angle=0){
 let id=art[episodes[i][2]],img=sheets[id>>4]
 if(!img.width)return
 g.save();g.translate(x,y);g.rotate(angle);g.scale(-1,1);g.drawImage(img,...rect(id),-size/2,-size/2,size,size);g.restore()
 }
 function light(x,y,r,c){let grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,'transparent');disc(x,y,r,grad)}
 g.save();g.lineCap='round';rectFill(0,0,1120,630,ink)
 if(im.width)g.drawImage(im,i%2*im.width/2,(i>>1)%2*im.height/2,im.width/2,im.height/2,0,0,1120,630)
 rectFill(0,0,1120,630,i===7?'#011529dd':'#03223b77')
 for(let k=0;k<36;k++)disc((137*k+sin(t+k)*16)%1120,535-(k*83+t*27)%402,1+k%3,i===5?'#ffd198':'#caffff75')
 const glow=(x,y,on)=>{light(x,y,92,on?cyan:'#69bfda88');disc(x,y,48,on?'#167879':ink);disc(x,y,48,on?cyan:gold,3)}
 switch(i){
 case 0:
 stroke(Array.from({length:61},(_,k)=>[145+830*k/60,445-222*sin(Math.PI*k/60)]),'#fff8',3)
 disc(560,223,110+sin(t*5)*4,gold,7);animal(...a.jump(),179,-cos(t*Math.PI/3)*.6)
 for(let k=0;k<3;k++)disc(145,447,10+(t*50+k*30)%90,'#d9ffff77',2);break
 case 1:
 g.save();g.translate(550,365+sin(t)*9);g.rotate(-.12);stroke([[-417,-14],[-330,85],[290,85],[428,-14],[-417,-14]],'#321f20',32);stroke([[0,-7],[0,-197],[128,-131],[0,-121]],'#bd8c54',12);g.restore()
 gems.forEach(([x,y],k)=>{let q=a.order.indexOf(k)-n;disc(x,y,65,ink);disc(x,y,65,gold,3);light(x,y,88,q<0?cyan:'#ffb23699');disc(x,y,q<0?43:10+q*15+sin(t*3)*2,q<0?cyan:q?'#ffd477':'#784420')});break
 case 2:
 gems.forEach(([x,y],k)=>{const on=t-a.replay<3.6&&a.order[Math.floor((t-a.replay)/1.2)]===k
 glow(x,y,on||a.order.slice(0,n).includes(k));for(let j=0;j<9;j++)disc(x+cos(t+j*7)*55,y+sin(t*2+j)*47,on?11:3,gold);text(k+1,x,y)})
 text(t-a.replay<3.6?'记住亮起的顺序':'请重现顺序',555,470);break
 case 3:
 rectFill(236,182,648,32,ink);rectFill(236+33*6.48,182,39*6.48,32,'#38b797');rectFill(231+a.heat*6.48,172,10,52,white)
 for(let k=0;k<17;k++)disc(565+sin(k*17+t)*121,460-(t*46+k*57)%208,4+k%13,'#afffff99',2)
 disc(565,340,106+4*sin(t*4),cyan,3);animal(565,350+10*sin(t));text('轻点升温',565,481);break
 case 4:
 stroke(path,'#dbeaff88',19);stroke(path.slice(0,n),cyan,7)
 path.forEach(([x,y],k)=>{glow(x,y,k<n);for(let j=0;j<6;j++){let r=k<n?79:37;stroke([[x,y],[x+r*cos(j*1.047+t*.2),y+r*sin(j*1.047+t*.2)]],'#bdefff',4)}text(k+1,x,y,ink)});break
 case 5:
 for(let y of [243,405])stroke([[90,y],[1030,y]],'#ffc48388',4)
 animal(200,243+162*a.lane,165)
 a.course.forEach((lane,k)=>{if(k<n)return;let x=200+((k+1)*3-t)*282,y=243+162*lane;light(x,y,103,'#ff3a00');disc(x,y,49,'#471729');disc(x,y,49,'#ff9538',5);stroke([[x-27,y-33],[x+8,y-6],[x-9,y+21],[x+20,y+39]],gold,5)})
 break
 case 6:
 for(let j=0;j<3;j++)stroke(Array.from({length:70},(_,k)=>[k*17,418+sin(k*.24+t*3+j)*18+j*14]),'#e0ffff9a',5)
 animal(560,321,151,.15*sin(t*3));disc(560,321,111,gold,6);disc(560,321,a.ring(),Math.abs(a.ring()-111)<21?cyan:white,7);break
 case 7:
 for(let r=40;r<190;r+=42)disc(560,320,r,'#55ffdb55',2)
 stroke([[560,320],[560+180*cos(t*2),320+180*sin(t*2)]],cyan,3)
 if(t-a.seen<2){disc(560,320,(t-a.seen)*290,cyan,3);light(...a.sonar(),130,'#56dfdd99');animal(...a.sonar(),200)}else text('点击发出声呐',560,316);break
 case 8:
 gems.forEach(([x,y],k)=>{glow(x,y,!a.angles[k]);g.save();g.translate(x,y);g.rotate(a.angles[k]*Math.PI/2);stroke([[-23,0],[0,-24],[23,0]],gold,8);stroke([[0,-24],[0,30]],gold,8);g.restore();disc(x,y,65+sin(t*3+k)*4,gold,2)});break
 case 9:
 for(let j=0;j<12;j++){let v=(t*260+j*74)%780;stroke([[j*105-v*.45,v],[j*105-v*.45+54,v-120]],'#fff7',3)}
 if(n>1)stroke(a.stars.map((_,k)=>path[a.stars.indexOf(k)]).slice(0,n),cyan,5)
 path.forEach(([x,y],k)=>{let r=22+a.stars[k]*15;light(x,y,r*1.6,gold);disc(x,y,r,a.stars[k]<n?cyan:gold);disc(x,y,r+6,white,2)});break
 case 10:
 stroke([[140,310],[980,310]],'#afffdd',8)
 a.bits.forEach((v,j)=>{let x=200+180*j;glow(x,310,v);disc(x,310,24,v?cyan:'#f9735c');disc(x,310,58+6*sin(t*4+j),'#fff9',2)});text('按下一盏，会同时切换它和左右两盏',560,448);break
 case 11:
 let p=[60,310]
 a.route.forEach((v,j)=>{let x=223+221*j,y=v?397:220;let q=Math.atan2(y-p[1],x-p[0]);stroke([[p[0]+(j?47:0)*cos(q),p[1]+(j?47:0)*sin(q)],[x-47*cos(q),y-47*sin(q)]],j<n?cyan:'#92e4ff',9);for(let h of [220,397]){disc(x,h,48,ink);disc(x,h,46,gold,3);text(j<n&&h===y?'≈':'闸',x,h,j<n&&h===y?cyan:white)}
 if(j===n){let u=t%1;disc(p[0]+(x-p[0])*u,p[1]+(y-p[1])*u,10,white)}p=[x,y]});animal(1035,301,125);break
 }
 rectFill(0,0,1120,127,'#041d31de');text('‹ 暂离',92,49);text(zones[i]+'  /  '+episodes[i][0],536,47,gold,32);text(episodes[i][1],558,96,white,24)
 rectFill(0,526,1120,104,'#031929ec');text('剩余 '+Math.ceil(36-t)+' 秒',152,576);text(t<a.until?a.note:'进度  '+Math.floor(n)+' / '+a.target,558,576,cyan);text('容错  '+a.life,967,576,gold)
 rectFill(0,526,1120*Math.min(1,n/a.target),5,cyan);g.restore()
}

function catchRelic(e){
 if(!e||!e.won||voyage().event!==e)return
 const i=e.zone,name=episodes[i][2]
 const f=initFish({name,z:i,r:1,lv:i>=8&&i<=10?7:1,xp:0,relic:e.title})
 s.bag.push(f);voyage().seen[name]=true
 voyage().records.unshift(e.title+' · 收留');voyage().records.length=Math.min(10,voyage().records.length)
 voyage().event=null
 return f
}
function landSprite(g,prize,bx,by,ret){
 const id=art[prize.name],im=sheets[id>>4]
 if(!im.width)return
 const bits={0:[7,62],2:[7,63],4:[5,51],6:[6,54],8:[10,61],10:[3,53],12:[6,55],14:[3,52],16:[7,55],18:[6,55],20:[6,55],22:[6,56],24:[6,51],26:[6,52],32:[9,59],34:[6,58],36:[6,59],48:[5,56],49:[5,53],50:[5,55],51:[6,44],52:[12,56],53:[7,53]}
 const [sx,sy,w,h]=rect(id),size=82+128*ret,W=size*w/Math.max(w,h),H=size*h/Math.max(w,h)
 const mouth=bits[id],x=bx,y=by+42
 const model=typeof aqua!=='undefined'&&aqua?.render(prize,performance.now()/1000,.63*Math.sin(ret*9),11,0)
 g.save();g.lineCap='round'
 function line(x1,y1,x2,y2,c,width){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=width;g.stroke()}
 line(bx,by+15,x,y-5,'#13313c',3);line(bx,by+15,x,y-5,'#fff',1.5)
 g.translate(x,y)
 if(mouth){
 g.rotate(.86+Math.sin(ret*16)*.14)
 if(model)g.drawImage(model.image,-model.x*size,-model.y*size,size,size)
 else g.drawImage(im,sx,sy,w,h,-W*mouth[0]/100,-H*mouth[1]/100,W,H)
 }else{
 g.translate(0,H*.29)
 g.beginPath();g.ellipse(0,0,W*.53,H*.48,0,0,7);g.fillStyle='#90d6ed66';g.fill();g.strokeStyle='#e6cf8e';g.lineWidth=4;g.stroke()
 g.save();g.clip();for(let j=-10;j<=10;j++)for(let d of [-1,1])line(j*15,-H,j*15+H*d,H,'#fff7',1);g.restore()
 if(model)g.drawImage(model.image,-size*.5,-size*.5,size,size)
 else g.drawImage(im,sx,sy,w,h,-W*.5,-H*.5,W,H)
 line(-W*.51,0,0,-H*.29,'white',2);line(W*.51,0,0,-H*.29,'white',2)
 }
 g.restore()
 if(mouth){
 g.beginPath();g.moveTo(x,y-10);g.bezierCurveTo(x-13,y+11,x+3,y+12,x,y)
 g.strokeStyle='#17303e';g.lineWidth=5;g.stroke();g.strokeStyle='#fcf0cf';g.lineWidth=2.5;g.stroke()
 }
}
function pathBonus(f){return f.branch===1?[10,11]:f.branch===2?[32,4]:[18,8]}
function talent(f){return ['回潮','灼鳞','冰甲','龙威','蓄电','感电'][elements[f.z]]}
function fieldFor(i,w){
 const site=[0,4,5,11,6,7,1,7][i],main=[0,2,1,4,5,3,0,3][i]
 const boost=t=>1+Math.min(.18,(t===main?.1:0)+([1,0,5,2][w]===t?.08:0))
 return {site,main,boost,text:zones[site]+' · '+sky[w]+'　'+types[main]+' +10%　'+types[[1,0,5,2][w]]+' +8%'}
}
function passiveDetail(f){return ['防守回复 4% 生命','攻击附带两轮灼烧','重击减伤 18%','首击增伤 20%','登场自带 1 能量','技能使敌方两轮减伤害 20%'][elements[f.z]]}
function exchange(p,enemy,a,field,base,heavy){
 const f=p.f,t=elements[f.z],type=enemy.type,skill=f.r===2?f.z%4:-1,move=a===2
 const mult=(x,y)=>(x+1)%6===y?1.5:(y+1)%6===x?.75:1
 const power=stats(f),attack=a===0||move,detail=[]
 if(move)p.energy=0
 else if(a!==3)p.energy=Math.min(2,p.energy+1)
 let dmg=power.atk*mult(t,type)*field.boost(t)*(move?[2,3.1,1.95,2.65][skill]||2.25:a===0?1:0)
 if(t===3&&attack&&!p.roar){p.roar=true;dmg*=1.2;detail.push('龙威')}
 if(attack&&t===1)enemy.burn=2
 if(move&&t===5)enemy.weak=2
 if(enemy.burn){dmg+=Math.max(2,Math.round(power.atk*.13));enemy.burn--;detail.push('灼烧')}
 let hurt=base*(heavy?3:1)*mult(type,t)*field.boost(type)*(a===1?.12:a===3?.5:1)
 if(t===2&&heavy){hurt*=.82;detail.push('冰甲')}
 if(enemy.weak){hurt*=.8;enemy.weak--;detail.push('感电')}
 if(move&&skill===2){hurt=0;detail.push('冻结')}
 if(p.scorch&&a===1){p.scorch=0;detail.push('净化')}
 if(p.scorch){hurt+=3;p.scorch--;detail.push('余烬')}
 if(heavy&&hurt>0&&a!==1&&a!==3&&[1,3].includes(type))p.scorch=2
 let heal=Math.min(power.hp-p.hp,move&&skill===0?20:a===1&&t===0?Math.ceil(power.hp*.04):0)
 p.hp+=heal
 return {skill,dmg:Math.round(dmg),hurt:Math.ceil(hurt),heal,detail:detail.join(' · ')}
}
function gild(){
 const sets=['M3 5L9 3L15 6L21 4V19L15 21L9 18L3 20ZM9 3V18M15 6V21','M12 6Q6 2 2 5V19Q7 16 12 20Q17 16 22 19V5Q18 2 12 6V20','M3 12H21L17 19H7ZM12 12V2L19 9H12M3 22Q7 20 11 22T21 22','M3 9H21V20H3ZM6 9V5H18V9M3 13H21M10 13V16H14V13','M6 4H18M7 4Q-2 15 7 21H17Q26 15 17 4M3 10Q7 8 12 10T21 10M9 15Q12 12 15 15Q12 18 9 15Z','M4 3L19 18M4 3L5 9L15 19M14 20L20 14M20 3L14 4L10 8M6 14L3 17M4 14L10 20M18 18L21 21M6 18L3 21']
 if(typeof document==='undefined'||!game.querySelectorAll)return
 game.querySelectorAll('footer button').forEach((b,i)=>b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+sets[i]+'"/></svg>'))
}
