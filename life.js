const sheets=[0,1,2,3].map(i=>{let a=new Image();a.src='art'+i+'.png';return a})
const newLife=[['蓝溪蟹','晨光锦鲤'],['美西螈'],['金斑河魟'],[],['冰海天使'],['赤焰虾'],['绿海龟','紫月水母'],['黑柔骨鱼','鳞足螺'],[],[],[],[]]
const roster=species.map((v,i)=>v.split(' ').slice(2).concat(newLife[i]))
const catalog=roster.flat()
const art={}
;[0,1,2,3,4,5,6,7,11].forEach((z,k)=>roster[z].slice(0,2).forEach((n,j)=>art[n]=k*4+j*2))
Object.assign(art,{晨光锦鲤:36,鳞足螺:38,黑柔骨鱼:40,蓝溪蟹:42,美西螈:44,绿海龟:46,岩龙:48,古龙王:49,云鲲:50,星河鲲:51,铜鳍:52,零号机:53,深渊龙鲸:54,金斑河魟:56,赤焰虾:58,冰海天使:60,紫月水母:62})
const habitats=['溪流浅滩 · 卵石与水草','静水湖湾 · 沉木与芦苇','河漫滩 · 泥沙与树根','山泉冷水段 · 碎石急流','浮冰下方 · 极寒海水','火山海岸 · 温热岩礁','外海 · 珊瑚礁与洋流','深海 · 暗水层与热液区','古代遗迹 · 岩隙水潭','云上湖 · 星光水域','实验池 · 水下机械舱','绿洲 · 沙岸与淡水湖']
const bio={鳞足螺:'海底热液区 · 贴底爬行，进化后黑色鳞甲长出熔晶。',黑柔骨鱼:'深海暗水层 · 细长暗色轮廓，进化后展开赤色长鳍。',晨光锦鲤:'清晨岩边 · 传说品质限定。',月冕鮟鱇:'满月深海 · 寻找悬着月灯的身影。',蓝溪蟹:'浅滩石缝 · 进化后双螯包覆青金重甲。',美西螈:'湖湾水草 · 粉色外鳃进化为花枝。',绿海龟:'近礁海域 · 进化后背甲长出微型珊瑚礁。'}
function rect(id){
 let k=id%16,r=k>>2,c=k%4
 let xs=id>=48?[[0,300,628,926,1254],[0,250,594,936,1254],[0,272,624,878,1254],[0,265,615,882,1254]][r]:[0,312,626,928,1254]
 if(id>=16&&id<32)xs=[0,313,628,940,1254]
 if(id>=32&&id<48&&r===2)xs=[0,312,632,916,1254]
 let y=[0,313,625,931,1254]
 return [xs[c]+1,y[r]+1,xs[c+1]-xs[c]-2,y[r+1]-y[r]-2]
}
function fish(f){
 let name=f.name||roster[f.z][0],id=art[name]+(f.evo&&!(art[name]>=48&&art[name]<=54)?1:0)
 if(f.evo&&f.branch){
  const i=[0,2,4,6,8,10,12,14,16,18,20,22,24,26,32,34,36,38,40,42,44,46,56,58,60,62,28,30].indexOf(art[name])
  if(i>=0){
   const sheet=Math.floor(i/7),k=i%7*2+f.branch-1,r=k>>2,c=k%4
   const X=[[0,310,625,938,1254],[0,313,627,940,1254],[0,313,629,936,1254],[0,314,628,943,1263]][sheet],Y=[[0,300,605,914,1254],[0,292,609,916,1254],[0,302,618,913,1254],[0,307,618,936,1246]][sheet]
   let w=X[c+1]-X[c],h=Y[r+1]-Y[r],m=Math.max(w,h)
   return '<i class="sprite crest" role="img" aria-label="'+name+'" style="width:1em;height:1em"><i style="left:'+(m-w)*50/m+'%;top:'+(m-h)*50/m+'%;width:'+100*w/m+'%;height:'+100*h/m+'%;background-image:url(art'+(4+sheet)+'.png);background-size:'+100*X[4]/w+'% '+100*Y[4]/h+'%;background-position:'+100*X[c]/(X[4]-w)+'% '+100*Y[r]/(Y[4]-h)+'%"></i></i>'
  }
 }
 let [x,y,w,h]=rect(id),size=Math.max(w,h)
 return '<i class="sprite branch'+(f.branch||0)+'" role="img" aria-label="'+name+'" style="width:1em;height:1em"><i style="'+(id===54?'clip-path:polygon(10% 0,100% 0,100% 100%,0 100%,0 38%,10% 28%);':'')+'left:'+((size-w)/2/size*100)+'%;top:'+((size-h)/2/size*100)+'%;width:'+w/size*100+'%;height:'+h/size*100+'%;background-image:url(art'+(id>>4)+'.png);background-size:'+1254/w*100+'% '+1254/h*100+'%;background-position:'+x/(1254-w)*100+'% '+y/(1254-h)*100+'%"></i></i>'
}
function atlas(zone=-1){
 panel('水生图鉴 · '+Object.keys(s.dex).length+' / '+catalog.length,btn('水族馆','tank()')+btn('气象台','forecast()')+'<p>点立绘查看进化对照和栖息地。✓ 已发现</p>'+roster.map((row,i)=>'<div class="row biome" id="zone'+i+'"><div><b>'+zones[i]+' · '+types[elements[i]]+'</b><small>'+habitats[i]+'</small>'+btn(sky[bonus.findIndex(a=>a.includes(i))]+' · 前往','spot('+i+')')+'</div><div>'+row.map(n=>btn(fish({name:n})+'<br>'+(s.dex[n]?'✓ ':'')+n,'preview('+catalog.indexOf(n)+')','portrait')).join('')+'</div></div>').join(''))
 if(zone>=0)document.getElementById('zone'+zone).scrollIntoView({block:'center'})
}
function preview(k,three=true){
 const portrait=three?liveFish:fish
 let n=catalog[k],z=roster.findIndex(a=>a.includes(n)),fixed=z>=8&&z<=10
 panel(n+' · '+types[elements[z]],'<div class=compare><div>'+portrait({name:n})+'<br>'+(fixed?'特殊种 · 固定形态':'初始形态')+'</div>'+(fixed?'':'<b>→</b><div>'+portrait({name:n,evo:true,branch:1})+'<br>烈潮 · 强攻</div><div>'+portrait({name:n,evo:true,branch:2})+'<br>守礁 · 坚守</div>')+'</div><p>'+zones[z]+'　'+(bio[n]||habitats[z])+'<br>'+(s.dex[n]?'最大记录 '+s.dex[n]+' cm':'尚未发现')+'</p>'+btn(three?'查看原画':'查看 3D','preview('+k+','+(!three)+')')+btn('返回图鉴','atlas('+z+')')+btn('前往捕捉','spot('+z+')','gold'))
}
function evolve(i,b){
 const f=s.bag[i]
 if(!f||f.evo||f.lv<5||s.money<40||[8,9,10].includes(f.z))return
 if(![1,2].includes(b))return panel('进化分支 · '+f.name,'<div class=paths>'+[1,2].map(k=>'<div>'+liveFish({...f,evo:true,branch:k})+'<h2>'+(k===1?'烈潮':'守礁')+'</h2><p>'+(k===1?'攻击 +11　生命 +10':'攻击 +4　生命 +32')+'</p>'+btn('确认进化 · 40 金币','evolve('+i+','+k+')','gold')+'</div>').join('')+'</div><p>只能选择一次，保留被动与等级。</p>')
 s.money-=40;f.evo=true;f.branch=b
 panel('进化成功 · '+desc(f),'<div class="compare evolved">'+liveFish(f)+'</div><p>'+passiveDetail(f)+'</p>'+btn('返回伙伴','manage('+i+')'))
}
function deepDraw(g,school,t,hit,u,v){
 school.forEach((f,i)=>{
 let x=i===hit?u:swimX(f,i,t),y=i===hit?v:f.y,id=art[f.name],box=rect(id)
 g.save();g.translate(x,y);g.scale(f.v>0?-1:1,1)
 let img=sheets[id>>4],m=typeof aqua!=='undefined'&&aqua?.render(f,t+i,.3*Math.sin(t+i))
 if(m)g.drawImage(m.image,-42,-42,84,84)
 else if(img.complete&&img.naturalWidth)g.drawImage(img,...box,-37,-37,74,74)
 g.restore()
 })
}
function swimX(f,i,t){return i===4?103+34*Math.sin(t*.25):((i*187+400+f.v*t)%1000+1000)%1000-50}


