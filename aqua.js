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
 const clock={value:0},submerged={value:0}
 function waterShader(shader){
  shader.uniforms.waveTime=clock;shader.uniforms.depthMix=submerged
  shader.vertexShader='uniform float waveTime,depthMix;varying vec3 lakePos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   lakePos=mvPosition.xyz;
   float swell=waveTime*1.45+mvPosition.y*12.;
   vec3 surfaceNormal=normalize(vec3(.036*sin(swell+mvPosition.x*3.),.023*cos(mvPosition.x*7.-waveTime),1.));
   vec3 ray=refract(vec3(0.,0.,-1.),surfaceNormal,0.7502);
   gl_Position.xy+=depthMix*ray.xy*gl_Position.w;
  `)
  shader.fragmentShader='uniform float waveTime,depthMix;varying vec3 lakePos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float a=sin(lakePos.x*9.+waveTime+sin(lakePos.y*6.-waveTime));
   float b=cos(lakePos.y*12.+lakePos.z*4.+waveTime*.63+a*.8);
   float glint=pow(max(0.,1.-abs(a+b)*.54),7.);
   float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
   outgoingLight+=depthMix*vec3(.11,.32,.39)*(glint*.47+rim*.56)*(.55+.45*normal.y);
   #include <opaque_fragment>
  `)
 }
 function enamel(shader){
  waterShader(shader)
  shader.vertexShader='varying vec2 tileUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tileUV=uv;')
  shader.fragmentShader='varying vec2 tileUV;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
  #include <normal_fragment_maps>
  vec2 grid=tileUV*vec2(28.,24.);
  grid.x+=.5*mod(floor(grid.y),2.);
  vec2 tile=fract(grid)-.5;
  float radius=length(vec2((tile.x+.29)*.89,tile.y));
  float width=max(fwidth(radius),.015);
  float edge=1.-smoothstep(.0,width,abs(radius-.56));
  float show=smoothstep(.22,.36,tileUV.x)*(1.-smoothstep(.76,.96,tileUV.x))*(1.-smoothstep(.15,.53,width));
  diffuseColor.rgb*=1.+show*(.1-.2*radius-.26*edge);
  diffuseColor.rgb+=show*edge*max(.0,-tile.y)*vec3(.23,.3,.32);
  normal=normalize(normal+show*.18*vec3(tile.x,-tile.y,0.));
  `)
 }
 function build(f){
  const n=f.name,[h,back,edge]=profiles[n]||profiles.鲤鱼,red=f.branch===1,guard=f.branch===2
  const base=red?0xaf251b:guard?0x14666e:parseInt(back,16),tip=red?0xffae2b:guard?0xffdf99:parseInt(edge,16)
  const root=new T.Group(),moves=[],metal=/机|铜|甲|龙/.test(n),materials=new Map()
  const color=(c)=>new C(c)
  function mesh(geo,c,parent=root,shine=0){
   let key=c+':'+shine
   if(!materials.has(key))materials.set(key,new T.MeshPhongMaterial({color:c??0xffffff,vertexColors:c==null,side:T.DoubleSide,shininess:metal?80:32,specular:metal?0xaaaaaa:0x4a5058,emissive:shine}))
   materials.get(key).onBeforeCompile=waterShader;const o=new T.Mesh(geo,materials.get(key));parent.add(o);return o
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
   // dorsal peak, sail height, tail notch, upper lobe, lower lobe, body mass bias
   const shape=({
    鲤鱼:[.38,.28,.47,.34,.32,.08],晨光锦鲤:[.28,.37,.33,.52,.49,.05],白鲟:[.71,.2,.32,.49,.18,-.12],匙吻鲟:[.65,.27,.28,.45,.24,-.06],
    大口黑鲈:[.39,.25,.46,.29,.27,.19],食人鱼:[.21,.24,.32,.32,.34,.28],巨骨舌鱼:[.87,.17,.57,.24,.23,-.26],褐鳟:[.44,.21,.49,.28,.27,.02],
    白斑狗鱼:[.96,.22,.3,.36,.37,-.29],冰鱼:[.19,.2,.29,.31,.32,.12],南极犬牙鱼:[.52,.29,.51,.28,.26,.18],
    火鳍鲷:[.23,.39,.22,.45,.41,.18],熔甲鲶:[.56,.19,.54,.25,.27,.33],澳洲鲑:[.38,.29,.29,.37,.34,.06],蓝鳍金枪鱼:[.18,.34,.18,.48,.48,.07],
    灯笼鱼:[.62,.17,.27,.29,.31,.08],月冕鮟鱇:[.74,.18,.49,.25,.21,.49],黑柔骨鱼:[.91,.12,.39,.19,.23,-.3],
    尼罗罗非鱼:[.19,.26,.55,.28,.29,.08],尼罗鲈:[.42,.34,.44,.38,.32,.26],岩龙:[.49,.48,.35,.47,.29,.18],古龙王:[.2,.59,.27,.55,.49,.04],
    云鲲:[.67,.16,.3,.38,.39,.31],星河鲲:[.58,.38,.19,.5,.52,.26],铜鳍:[.42,.34,.22,.38,.34,.13],零号机:[.73,.45,.12,.49,.46,.02],
    深渊龙鲸:[.52,.39,.14,.53,.54,.33],赤焰虾:[.46,.11,.47,.16,.14,.24],美西螈:[.52,.12,.38,.21,.16,.14]
   })[n]||[.33,.29,.48,.39,.36,.05]
   const [peak,sail,notch,upper,lower,bias]=shape
   const w=h*(whale?.94:.69),N=koi?120:72,M=koi?60:36
   const radius=u=>Math.pow(Math.max(.0001,sin(pi*u)),long?.76:.55)*(1.26-.65*u+bias*(.58-u))+.24*u**9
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
   if(!ax&&!shrimp&&!whale&&!metal){
    const uv=[]
    for(let j=0;j<=N;j++)for(let k=0;k<=M;k++)uv.push(j/N,k/M)
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    body.material=body.material.clone();body.material.onBeforeCompile=enamel;body.material.shininess=56;materials.set('scale',body.material)
   }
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
   const breath=t=>.5+.5*sin(t*(angler?2.1:3.22)+h*15)
   const gape=angler?.19:/鲈|狗鱼|食人/.test(n)?.074:.046
   const opening=ball(mouthX+.018,-.029,0,.039,gape,angler?.22:.083,0x441627)
   const jaw=ball(mouthX+.045,-.044,0,.092,.021,angler?.22:.092,base)
   moves.push(t=>{const d=breath(t)*gape;opening.scale.y=.009+d*.54;opening.position.y=-.023-d*.42;jaw.position.y=-.034-d*.89;jaw.rotation.z=d*3.1})
   if(!whale&&!shrimp&&!ax)for(let s of sides){
    const gill=ball(-.517,.002,w*.89*s,.161,h*.57,w*.176,base)
    moves.push(t=>{let d=breath(t-.21);gill.position.z=w*(.885+.092*d)*s;gill.rotation.y=-s*(.03+.2*d)})
   }
   const tailSize=red||koi?1.27:whale?1.13:1, fork=/金枪|鲑|鲟/.test(n)
   const tail=fan(.742,0,0,ax?[[0,.04,0],[.24,.11,0],[.64,.025,0],[.23,-.09,0],[0,-.03,0]]:[[.2,.23,0],[.58,upper,0],[notch,0,0],[.59,-lower,0],[.14,-.15,0]],tip,0)
   tail.scale.setScalar(tailSize)
   moves.push((t,speed)=>{tail.position.z=bend(1,t,speed);tail.rotation.y=.62*cos(t*speed-4)})
   if(!ax&&!shrimp){
    fan(-.49,h*.74,0,[[.045,.01,0],[peak,red?sail+.19:sail,0],[.61,.21,0],[.97,-.02,0],[1.09,-h*.45,0]],tip,.09,'x')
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
   if(/火鳍|罗非|鲈|食人|牙鱼|岩龙|金枪|古龙|鲟/.test(n)){
    const count=n.includes('金枪')?6:n.includes('罗非')?11:7
    for(let j=0;j<count;j++){
     const u=(n.includes('金枪')?.61:.23)+j*(n.includes('金枪')?.052:.068)
     const l=(n.includes('鲟')?.064:n.includes('金枪')?.095:.18)*(1.1-j/count*.42)
     fan(-1+1.76*u,h*radius(u)-.05,0,[[0,.02,0],[.057,l,0],[.115,.01,0]],tip,.055,'x')
    }
   }
   if(/鲲|鲸/.test(n))for(const s of sides)fan(-.43,-.07,s*w*.84,[[.07,.01,s*.18],[.45,.03,s*.83],[1.11,.18,s*.96],[.71,-.12,s*.24]],tip,.32,'x')
   if(n.includes('鲲'))for(const s of sides)cord([[-.69,.08,s*w*.8],[-.39,.32,s*.44],[.56,.22,s*.69],[.95,.5,s*.79]],.017,tip)
   if(n==='铜鳍'||n==='零号机')for(let s of sides){
    const ring=mesh(new T.TorusGeometry(.125,.033,8,20),tip);ring.position.set(-.16,.02,s*w)
    ball(-.16,.02,s*w,.09,.09,.047,tip,root,tip)
    if(n==='零号机')ball(.23,0,s*w,.42,.085,.105,base)
   }
   if(/食人|狗鱼|犬牙|鮟鱇|黑柔/.test(n))for(const s of sides)for(let j=0;j<4;j++){
    const tooth=mesh(new T.ConeGeometry(.019,.066,6),0xfff2d9)
    tooth.position.set(mouthX+.027+j*.032,-.041,s*(.04+j*.017))
   }
   if(n==='赤焰虾')for(let j=0;j<6;j++)ball(-.27+.145*j,.01-j*j*.003,0,.141,.231-j*.015,.17-j*.013,j%2?base:tip)
   if(n==='黑柔骨鱼')fan(-.22,-.09,0,[[.13,0,0],[.61,-.13,0],[.96,0,0]],0x9d242c,.2,'x')
   if(angler){cord([[-.53,.39,0],[-.77,.86,0],[-1.13,.52,0]],.024,base);ball(-1.13,.52,0,.105,.105,.105,tip,root,tip)}
   if(f.evo&&guard)for(let j=0;j<5;j++)ball(-.23+j*.15,h+.05,0,.071,.13,.068,tip)
  }
  if(f.evo||f.branch){
   const crown=/水母/.test(n)?.79:/螺/.test(n)?.73:/蟹/.test(n)?.26:/龟/.test(n)?.39:/魟|天使/.test(n)?.12:h
   const breadth=/水母|螺|龟|蟹|魟/.test(n)?.42:h*.57
   if(red){
    for(let s of sides){
     const wing=fan(-.29,crown*.34,breadth*s,[[.05,.08,.05*s],[.6,.51,.34*s],[1.32,.68,.43*s],[.85,.09,.21*s],[1.22,-.28,.38*s],[.41,-.17,.16*s]],0xff701a,.2,'x')
     cord([[0,0,0],[.6,.51,.34*s],[1.32,.68,.43*s]],.018,0xffdd77,wing)
     for(let j=0;j<3;j++){
      const spike=mesh(new T.ConeGeometry(.073,.36-j*.05,7),tip)
      spike.position.set(-.32+j*.25,crown+.055-j*.032,.07*s);spike.rotation.z=-.61
     }
    }
   }else if(guard){
    for(let j=-2;j<=2;j++){
     const x=j*.226,y=crown*(.89-.073*j*j)
     const shield=mesh(new T.DodecahedronGeometry(1),j%2?0x267a80:0x71cfc0)
     shield.scale.set(.202,.167,breadth*1.14);shield.position.set(x,y,0)
     for(let s of sides)ball(x,y,breadth*s,.063,.065,.055,tip)
    }
    for(let s of sides){
     cord([[-.23,crown,.08*s],[-.09,crown+.25,.23*s],[-.26,crown+.39,.35*s]],.046,tip)
     cord([[-.1,crown+.23,.23*s],[.02,crown+.33,.33*s],[.09,crown+.53,.3*s]],.038,0x8ae6d1)
     ball(.09,crown+.53,.3*s,.063,.063,.063,0xffefc8)
    }
   }else for(let j=-2;j<=2;j++)ball(j*.19,crown*.92,0,.13,.23-.04*Math.abs(j),.125,tip)
  }
  const anchor=new V(...lip)
  return {root,anchor,moves,materials,tilt:/蟹|龟|河魟/.test(n)?.62:.12}
 }
 function render(f,t,yaw=0,speed=4,wet=1){
  clock.value=t;submerged.value=wet
  if(!setup())return
  let key=f.name+':'+(f.branch||(f.evo?3:0)),m=cache.get(key)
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
   let last=-1,phase=0,heading,rate=3.4
   function draw(now){
    if(!c.isConnected)return
    requestAnimationFrame(draw)
    if(now-last<(tank?48:30))return
    last=now
    let t=now/1000+(f.id||0)*.43,yaw=(ally?pi:0)+.31+.23*sin(t*1.68)
    let thrust=0
    const actor=c.closest('.actor')
    if(tank){
     const duration=parseFloat(tank.style.getPropertyValue('--time'))*(tank.classList.contains('floor')?1.8:1)
     const p=2*pi*(now/1000-parseFloat(tank.style.getPropertyValue('--offset')))/duration
     const drift=.5-.475*cos(p),lane=parseFloat(tank.style.getPropertyValue('--lane'))
     const depth=.5+.5*cos(p+.9)
     const y=tank.classList.contains('floor')?63:lane+4*sin(2*p)
     tank.style.transform='translate('+drift*(tank.parentNode.clientWidth-tank.offsetWidth)+'px,'+(y*tank.parentNode.clientHeight/100)+'px) scale('+(.85+.24*depth)+')'
     tank.style.zIndex=String(1+Math.floor(8*depth))
     yaw=pi*.5+Math.atan(5*sin(p))+.11*sin(1.5*t)
     thrust=Math.abs(sin(p))
    }else if(!actor)yaw=1.13*sin(t*.94)
    else thrust=Math.min(1,Math.abs(parseFloat(actor.style.transform.split('(')[1])||0)/70)
    const dt=Math.min(.09,Math.max(.001,(now-(c.lastTime||now-16))/1000));c.lastTime=now
    heading??=yaw;heading+=(yaw-heading)*(1-Math.exp(-dt*10))
    rate+=(2.9+thrust*(actor?9:2.8)-rate)*(1-Math.exp(-dt*5))
    phase+=dt*rate
    const frame=render(f,t,heading,phase/Math.max(.001,t),tank||actor?1:0)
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
