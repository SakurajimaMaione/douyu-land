function gate(i){
 const req=[]
 if(tier[i]>Math.min(...s.g.slice(0,4)))req.push('全套钓具 Lv.'+tier[i])
 if(i===6&&!s.g[5])req.push('船 · 95 金币')
 if(i===7&&!s.g[6])req.push('潜艇 · 160 金币')
 return req.join(' ＋ ')
}
function pay(i){return i===7?58:i===6?48:[0,28,38,52][tier[i]]}
function pin(x,i){
 const fog=gate(i)
 return '<button style="left:'+pos[i][0]+'%;top:'+pos[i][1]+'%;--lag:-'+i*.77+'s" class="pin '+(fog?'mist':i===0?'gold':'')+'" onclick="spot('+i+')" aria-label="'+x+(fog?'，未开启，'+fog:'')+'">'+(fog?'◇ ':i===7?'⚓ ':'')+x+'</button>'
}
function locked(i){
 const missing=gear.slice(0,4).map((n,j)=>s.g[j]<tier[i]?n+' Lv.'+s.g[j]:'').filter(Boolean)
 panel(zones[i]+' · 云海未散','<p>'+habitats[i]+'</p><h2>'+gate(i)+'</h2><p>'+(missing.length?'待升级　'+missing.join('　')+'<br>':'')+'当前金币 '+s.money+'　·　满足条件后自动开航</p>'+btn('去青溪河赚金币','spot(0)')+btn('渔具商店','shop()','gold'))
}
function journal(){
 panel('航海志　·　已开航 '+zones.filter((_,i)=>!gate(i)).length+' / 12',btn('新手指南','guide()')+btn('渔具商店','shop()')+btn('重温开场','home();opening(true)')+'<p>普通渔获按水域难度结算，史诗 +20，传说 +40。图鉴首次由自己捕获点亮时额外 +12。<br>全套钓具升到二级共需 100 金币。青溪河可免费借用钓具。</p>'+zones.map((x,i)=>'<div class=row>'+x+'　'+roster[i].filter(n=>s.dex[n]).length+'/'+roster[i].length+'<b>'+(gate(i)||'基础收益 '+pay(i)+' 金币')+'</b>'+btn(gate(i)?'查看':'出发','spot('+i+')')+'</div>').join(''))
}
function opening(force=false){
 if(!force&&matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const layer=document.createElement('div')
 layer.className='prologue'
 layer.innerHTML='<canvas width="1120" height="630"></canvas><div class="legend"><small>万　潮　群　岛</small>斗鱼大陆</div><button>跳过 ›</button>'
 game.appendChild(layer)
 const c=layer.firstChild.getContext('2d'),start=performance.now()
 let id
 function end(){cancelAnimationFrame(id);layer.remove()}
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
