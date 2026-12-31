// One shared 3D stage, with species-specific proportions and articulated appendages.
const aqua=(()=>{
 if(typeof THREE==='undefined'||typeof document.createElement!=='function')return null
 const T=THREE,V=T.Vector3,C=T.Color,pi=Math.PI,{sin,cos}=Math
 const profiles={
 鲤鱼:[.39,'c6611b','ffbe42'],白鲟:[.22,'587792','c9edff'],大口黑鲈:[.35,'315c40','bdd57f'],匙吻鲟:[.23,'40667b','94cbdf'],
 食人鱼:[.47,'374755','ff4d29'],巨骨舌鱼:[.24,'254e48','dd6044'],褐鳟:[.27,'79522a','ffd06b'],白斑狗鱼:[.2,'356045','c6da82'],
 冰鱼:[.24,'65aecc','d2ffff'],南极犬牙鱼:[.31,'223956','80b6c2'],火鳍鲷:[.45,'b42213','ff951c'],熔甲鲶:[.3,'342339','ff4e12'],
 澳洲鲑:[.3,'247988','fab093'],蓝鳍金枪鱼:[.32,'073674','ffda42'],灯笼鱼:[.26,'15245b','35faef'],月冕鮟鱇:[.55,'252047','7cfdfa'],
 尼罗罗非鱼:[.44,'376861','f6c785'],尼罗鲈:[.36,'688381','a7dccc'],晨光锦鲤:[.34,'fff6d8','ef361a'],黑柔骨鱼:[.17,'181a31','ce2537'],
 蓝溪蟹:[.3,'165a94','51d5e9'],绿海龟:[.3,'235e45','9dcb62'],鳞足螺:[.3,'242437','ee7921'],美西螈:[.24,'ffacc6','fd426c'],
 紫月水母:[.4,'7536ca','ff9bf9'],冰海天使:[.24,'80cfee','ff9765'],赤焰虾:[.23,'ad2312','ffa143'],金斑河魟:[.16,'463125','ffbc37'],
 岩龙:[.31,'4b5649','dfab54'],古龙王:[.31,'244d64','ffc949'],云鲲:[.38,'4e9bcb','fffbea'],星河鲲:[.37,'282467','da84ff'],
 铜鳍:[.31,'8d5124','62ffea'],零号机:[.28,'324c69','38efff'],深渊龙鲸:[.41,'211448','995fff']}
 let renderer,scene,camera,active,failed=false
 const cache=new Map()
 function setup(){
  if(renderer)return true
  if(failed)return false
  try{
   renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
   renderer.setSize(320,320,false)
   scene=new T.Scene();camera=new T.OrthographicCamera(-1.53,1.53,1.53,-1.53,.1,16);camera.position.z=6
   scene.add(new T.HemisphereLight(0xe9ffff,0x59839c,1.55))
   for(const [x,y,z,col,p] of [[-3,6,4,0xfff3de,2],[2,3,-3,0x79ddff,3],[-1,-2,3,0x85c9ff,.45]]){
    let l=new T.DirectionalLight(col,p);l.position.set(x,y,z);scene.add(l)
   }
   return true
  }catch(e){failed=true;return false}
 }
 function build(f){
  const n=f.name,[h,back,edge]=profiles[n]||profiles.鲤鱼,red=f.branch===1,guard=f.branch===2
  const base=red?0xaf251b:guard?0x14666e:parseInt(back,16),tip=red?0xffae2b:guard?0xffdf99:parseInt(edge,16)
  const root=new T.Group(),moves=[],metal=/机|铜|甲|龙/.test(n),materials=new Map()
  const color=(c)=>new C(c)
  function mesh(geo,c,parent=root,shine=0){
   let key=c+':'+shine
   if(!materials.has(key))materials.set(key,new T.MeshPhongMaterial({color:c??0xffffff,vertexColors:c==null,side:T.DoubleSide,shininess:metal?80:32,specular:metal?0xaaaaaa:0x4a5058,emissive:shine}))
   const o=new T.Mesh(geo,materials.get(key));parent.add(o);return o
  }
  const ballGeo=new T.SphereGeometry(1,16,12)
  function ball(x,y,z,a,b,d,c,parent=root,shine=0){
   const o=mesh(ballGeo,c,parent,shine);o.position.set(x,y,z);o.scale.set(a,b,d);return o
  }
  function cord(pts,r,c,parent=root){
   return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),12,r,6,false),c,parent)
  }
  function eye(x,y,z,r=.064){
   for(let s of [-1,1]){
    ball(x,y,s*z,r*1.25,r*1.25,r*.68,0x1c2432)
    ball(x-.007,y,s*(z+r*.42),r,r,r*.54,0xffc34f)
    ball(x-.018,y,s*(z+r*.72),r*.72,r*.77,r*.43,0x061422)
    ball(x-.036,y+.023,s*(z+r*1.1),r*.23,r*.23,r*.12,0xffffff,root,0xaaaaaa)
   }
  }
  // Fan membranes with sculpted ribs, anchored at the joint.
  function fan(x,y,z,end,c=tip,amp=.28,axis='y',parent=root){
   let pivot=new T.Group();pivot.position.set(x,y,z);parent.add(pivot)
   const arr=[],rgb=[],idx=[],curve=new T.CatmullRomCurve3(end.map(p=>new V(...p)))
   for(let j=0;j<=24;j++)for(let k=0;k<=6;k++){
    const p=curve.getPoint(j/24),v=k/6
    arr.push(p.x*v,p.y*v,p.z*v+.026*sin(v*pi)*sin(j*1.6))
    const tint=color(base).lerp(color(c),v).multiplyScalar(j%3===0?1.32:.82)
    rgb.push(tint.r,tint.g,tint.b)
    const a=j*7+k;if(j&&k)idx.push(a-8,a-1,a,a-8,a,a-7)
   }
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);geo.computeVertexNormals();mesh(geo,null,pivot)
   moves.push((t,speed)=>pivot.rotation[axis]=amp*sin(t*speed+x*3+z*2))
   return pivot
  }
  let lip=[-1,0,0]
  const sides=[-1,1]
  if(/水母/.test(n)){
   const bell=mesh(new T.SphereGeometry(.57,32,16,0,2*pi,0,1.77),base)
   bell.position.y=.28;bell.material.transparent=true;bell.material.opacity=.8
   for(let j=0;j<12;j++){
    const a=j*pi/6,x=.46*cos(a),z=.46*sin(a)
    ball(x,.22,z,.122,.11,.122,tip,root,0x46135c)
    let strand=cord([[0,0,0],[.07,-.28,0],[-.04,-.57,.04],[.1,-.86-.26*sin(j*2),0]],.021,tip)
    strand.position.set(x,.22,z);moves.push(t=>strand.rotation.z=.22*sin(t*2+j))
   }
   moves.push(t=>{bell.scale.x=bell.scale.z=1+.09*sin(t*3);bell.scale.y=1-.13*sin(t*3)})
  }else if(/螺/.test(n)){
   ball(0,-.44,0,.93,.24,.42,base)
   ball(.08,.12,0,.68,.67,.56,base)
   for(let s of sides){
    const pts=Array.from({length:35},(_,j)=>[.08+j*.018*cos(j*.49),.12+j*.018*sin(j*.49),s*(.56-.00029*j*j)])
    cord(pts,.057,tip)
    cord([[-.64,-.4,s*.17],[-.8,-.23,s*.25],[-1,.08,s*.32]],.025,base)
    for(let j=0;j<11;j++)ball(-.65+j*.14,-.48,s*.35,.104,.16,.08,j%2?0x595b64:base)
   }
   eye(-.76,-.32,.22)
  }else if(/蟹/.test(n)){
   ball(0,0,0,.61,.29,.58,base);eye(-.46,.2,.25,.085)
   for(let s of sides){
    for(let j=0;j<4;j++){
     let x=-.29+j*.22
     const leg=cord([[x,0,.36*s],[x*1.9,.06,.78*s],[x*2.1,-.36,s*(1.03-.03*j)]],.047,base)
     moves.push(t=>leg.rotation.x=.075*sin(t*6+j*2))
    }
    cord([[-.3,0,s*.3],[-.5,-.05,s*.7],[-.86,.19,s*.63]],.09,tip)
    ball(-.88,.19,s*.65,.25,.17,.16,base)
    for(let a of sides)ball(-1.11,.19+a*.1,s*.65,.19,.063,.075,tip).rotation.z=-a*.27
   }
  }else if(/龟|河魟|天使/.test(n)){
   let turtle=n.includes('龟'),angel=n.includes('天使')
   ball(-.1,0,0,.75,turtle?.39:.14,turtle?.54:.44,base)
   if(turtle){
    ball(-.89,.02,0,.27,.19,.2,tip);eye(-.99,.075,.16,.046)
    for(let j=-2;j<=2;j++)for(let s of [-1,0,1])ball(j*.23-.08,.36-j*j*.033-s*s*.039,s*.24,.132,.052,.15,j%2?0x658238:tip)
   }else{
    eye(-.59,.1,.19,.045)
    cord([[.42,0,0],[.82,0,0],[1.26,.18,.14]],.032,tip)
   }
   for(let s of sides){
    fan(-.43,0,.19*s,[[-.19,0,.31*s],[.32,.03,1.04*s],[.86,0,.32*s],[.94,0,0]],tip,.45,'x')
    if(turtle)fan(.3,0,s*.23,[[0,0,.15*s],[.42,.03,s*.5],[.37,0,0]],tip,.23,'x')
    if(!turtle)for(let j=0;j<7;j++)ball(-.41+j*.115,.126,.12*s,.034,.023,.036,tip)
   }
  }else{
   const long=/白鲟|匙吻|狗鱼|黑柔/.test(n),shrimp=n.includes('虾'),koi=n.includes('锦鲤'),angler=n.includes('鮟鱇'),ax=n.includes('美西'),whale=/鲸|鲲/.test(n)
   const w=h*(whale?.94:.69),N=koi?120:72,M=koi?60:36
   const radius=u=>Math.pow(Math.max(.0001,sin(pi*u)),long?.76:.55)*(1.26-.65*u)+.24*u**9
   const geo=new T.BufferGeometry(),pts=[],rgb=[],idx=[]
   for(let j=0;j<=N;j++)for(let k=0;k<=M;k++){
    const u=j/N,a=k*2*pi/M,b=cos(a),x=-1+u*1.76,r=radius(u),y=h*b*r,z=w*sin(a)*r
    pts.push(x,y,z)
    let col=color(base).lerp(color(0xfff3d5),Math.max(0,-b-.15)*.95)
    if(b>.5)col.multiplyScalar(1.25-b*.72)
    let pat=sin(19*u+3*b)+cos(12*b+u*7)+sin(u*39-b*5)
    if(koi&&b>-.72)col.lerp(color(0xf43710),Math.min(1,Math.max(0,(pat+.15)*1.45)))
    if(/褐鳟|狗鱼|鲈|罗非/.test(n)&&b>-.4&&pat>1.25)col.multiplyScalar(.38)
    if(/金枪|澳洲|巨骨/.test(n)&&Math.abs(b)<.1)col=color(tip)
    if(shrimp&&j%6===0)col=color(tip)
    if(j>14&&!ax&&!whale)col.multiplyScalar(.94+.16*cos(j*2.09+k*pi)+.08*cos(k*2.07))
    rgb.push(col.r,col.g,col.b)
    let i=j*(M+1)+k;if(j&&k)idx.push(i-M-2,i-M-1,i,i-M-2,i,i-1)
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);geo.computeVertexNormals()
   const body=mesh(geo,null)
   const bend=(u,t,speed)=>.26*(u**3)*sin(t*speed-u*4)
   moves.push((t,speed)=>{
    let pos=geo.attributes.position
    for(let j=0;j<=N;j++){
     let shift=bend(j/N,t,speed)
     for(let k=0;k<=M;k++){let i=j*(M+1)+k;pos.setZ(i,pts[i*3+2]+shift)}
    }
    pos.needsUpdate=true
   })
   eye(-.76,h*.23,ax?.215:w*radius(.136)*.94,angler?.106:long?.043:.067)
   let mouthX=long?-1.18:-1
   if(long)ball(-.985,0,0,.206,.057,n.includes('匙吻')?.16:.066,base)
   lip=[mouthX,-.03,0]
   ball(mouthX+.025,-.03,0,.043,angler?.17:.034,angler?.22:.085,0x4a1f26)
   const tailSize=red||koi?1.27:whale?1.13:1, fork=/金枪|鲑|鲟/.test(n)
   const tail=fan(.742,0,0,ax?[[0,.04,0],[.24,.11,0],[.64,.025,0],[.23,-.09,0],[0,-.03,0]]:[[.2,.23,0],[.58,.39,0],[fork?.29:.48,0,0],[.59,-.36,0],[.14,-.15,0]],tip,0)
   tail.scale.setScalar(tailSize)
   moves.push((t,speed)=>{tail.position.z=bend(1,t,speed);tail.rotation.y=.62*cos(t*speed-4)})
   if(!ax&&!shrimp){
    fan(-.49,h*.74,0,[[.045,.01,0],[.33,red?.55:.29,0],[.61,.21,0],[.97,-.02,0],[1.09,-h*.45,0]],tip,.09,'x')
    fan(.11,-h*.61,0,[[0,0,0],[.42,-.18,0],[.47,.07,0]],tip,.13,'x')
   }
   for(let s of sides){
    if(!shrimp&&!ax){
     cord([[-.53,h*.46,w*.84*s],[-.46,0,w*.99*s],[-.57,-h*.53,w*.79*s]],.012,tip)
     fan(-.47,-.035,s*w*.96,[[.14,.045,s*.06],[.58,-.14,s*.22],[.41,-.26,s*.16],[.11,-.16,s*.03]],tip,.38,'z')
    }
    if(ax)ball(-.73,.01,0,.32,.2,.22,base)
    if(ax||shrimp)for(let j=0;j<(ax?2:6);j++){
      const x=-.47+j*(ax?.82:.15)
      let leg=cord([[0,0,0],[.02,-.13,s*.15],[.11,-.24,s*.23]],ax?.044:.018,tip)
      leg.position.set(x,-.07,s*w*.7);moves.push(t=>leg.rotation.z=.33*sin(t*5+j))
    }
    if(shrimp||n.includes('鲶')||koi)cord([[-.93,-.04,s*.04],[-1.07,.02,.17*s],[-1.22,shrimp?.43:-.18,.33*s]],.012,tip)
    if(ax||red||/龙/.test(n))for(let j=0;j<3;j++)fan(-.64,.04,s*w*.77,[[.08,.13,j*.05*s],[.14+j*.09,.41-j*.095,.21*s],[.12,.07,.04*s]],tip,.19,'z')
    if(guard||metal)for(let j=0;j<6;j++){
      const u=.31+.093*j
      ball(-1+u*1.76,h*.64*radius(u),s*w*.69*radius(u),.108,.115,.068,j%2?tip:base).rotation.z=.48
    }
    if(/灯笼|星河|龙鲸|零号|黑柔/.test(n))for(let j=0;j<11;j++)
      ball(-.41+j*.101,-.055,s*w*radius(.34+j*.057)*.95,.026,.024,.026,tip,root,tip)
   }
   if(angler){cord([[-.53,.39,0],[-.77,.86,0],[-1.13,.52,0]],.024,base);ball(-1.13,.52,0,.105,.105,.105,tip,root,tip)}
   if(f.evo&&guard)for(let j=0;j<5;j++)ball(-.23+j*.15,h+.05,0,.071,.13,.068,tip)
  }
  const anchor=new V(...lip)
  return {root,anchor,moves,materials,tilt:/蟹|龟|河魟/.test(n)?.62:.12}
 }
 function render(f,t,yaw=0,speed=4){
  if(!setup())return
  let key=f.name+':'+(f.branch||0),m=cache.get(key)
  if(!m){
   if(cache.size>=10){
    const [id,old]=cache.entries().next().value
    old.root.traverse(o=>o.geometry?.dispose());old.materials.forEach(a=>a.dispose());cache.delete(id)
   }
   m=build(f);cache.set(key,m)
  }
  if(active!==m){if(active)scene.remove(active.root);scene.add(m.root);active=m}
  m.root.rotation.set(m.tilt+.065*sin(t*2),yaw,.043*sin(2*t),'XYZ')
  for(const fn of m.moves)fn(t,speed)
  renderer.render(scene,camera)
  const p=m.anchor.clone().applyMatrix4(m.root.matrixWorld).project(camera)
  return {image:renderer.domElement,x:(p.x+1)/2,y:(1-p.y)/2}
 }
 const models=new WeakMap()
 function bind(){
  const nodes=[...document.querySelectorAll('.live3d')].filter(c=>!models.has(c))
  if(!nodes.length||!setup())return
  for(const c of nodes){
   const f=JSON.parse(decodeURIComponent(c.dataset.creature)),g=c.getContext('2d'),tank=c.closest('.animal'),ally=c.closest('.ally')
   models.set(c,f)
   let last=-1
   function draw(now){
    if(!c.isConnected)return
    requestAnimationFrame(draw)
    if(now-last<(tank?48:30))return
    last=now
    let t=now/1000+(f.id||0)*.43,yaw=(ally?pi:0)+.31+.23*sin(t*1.68)
    if(tank){
     const progress=tank.getAnimations()[0]?.effect.getComputedTiming().progress||0
     const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
     yaw=.19*sin(t*1.5)+pi*(smooth((progress-.012)/.071)-smooth((progress-.456)/.083))
    }else if(!c.closest('.actor'))yaw=.88*sin(t*1.35)
    const frame=render(f,t,yaw,tank?3.3:c.closest(".actor")?.style.transform?.includes("translateX")?8:5)
    g.clearRect(0,0,c.width,c.height);g.drawImage(frame.image,0,0,c.width,c.height)
    if(!c.parentNode.classList.contains('rendered'))c.parentNode.classList.add('rendered')
   }
   requestAnimationFrame(draw)
  }
 }
 new MutationObserver(bind).observe(game,{childList:true,subtree:true})
 return {render}
})()
function liveFish(f){
 const data=encodeURIComponent(JSON.stringify({name:f.name,id:f.id,branch:f.branch,evo:f.evo})).replaceAll("'","%27")
 return '<i class="living">'+fish(f)+'<canvas class="live3d" data-creature="'+data+'" width="320" height="320" role="img" aria-label="'+f.name+'"></canvas></i>'
}
