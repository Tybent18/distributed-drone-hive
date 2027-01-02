const field=(()=>{
 const can=$('terrain'),ctx=can.getContext('2d'),bg=document.createElement('canvas'),g=bg.getContext('2d')
 const {sin,cos,hypot,PI}=Math, clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 const maps=[
 {source:'https://www.cambridge.org/core/journals/cambridge-archaeological-journal/article/geometry-and-architectural-planning-at-gobekli-tepe-turkey/2CBAF416E33AFE6496B73710A2F42FF9',desc:'The near-triangular arrangement of enclosures B, C and D and paired central T-pillars follow the plan discussed by Haklay and Gopher. Wall courses, gaps and pillar counts are illustrative.',labels:[[-17,18,'Enclosure B'],[16,18,'Enclosure C'],[0,-23,'Enclosure D']],spots:[[0,23],[0,14],[0,3],[17,6],[-16,6],[9,-9],[0,-16],[-12,-12],[16,-21],[28,21],[25,13]],colors:['#c89863','#a07551','#bb895b','#d5aa73','#986d4b']},
 {source:'https://www.pompeiiinpictures.org/Plans/plan_7_08.htm',desc:'An elongated Forum, the Temple of Jupiter at its north end and colonnades along the plaza follow the Forum plan. Building shells and column heights are illustrative.',labels:[[0,-22,'Temple of Jupiter'],[-16,5,'West portico'],[0,16,'Forum']],spots:[[1,26],[1,18],[0,5],[15,-2],[-16,-2],[3,-12],[-4,-22],[-21,-16],[21,-19],[22,24],[19,15]],colors:['#a9795e','#c49371','#c5a388','#d8b89a','#987462']},
 {source:'https://www.parcoarcheologicosommersodibaia.it/en/the-dives/the-villa-with-prothyrum-entrance/',desc:'The submerged park describes a street, a monumental entrance, rooms opening onto an atrium and a black-and-white hexagonal mosaic. Relative room placements are conjectural.',labels:[[-16,20,'Street'],[0,4,'Atrium'],[17,-12,'Mosaic room']],spots:[[-20,17],[-4,16],[0,3],[16,-5],[-17,-4],[5,-11],[1,-18],[-18,-15],[22,-16],[27,21],[19,15]],colors:['#307b80','#286874','#448988','#549f9a','#26606c']}
 ]
 let m=0,w,h,dpr,scale,yaw,pitch,zoom,ox,oz,dirty=true,shapes=[],hardware=[],old,bee,target,center,focus=false,touch,hover=[],keys={},msg='',chosen=null
 const imgs=drawings.map(svg=>{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="550" height="370" viewBox="-110 -74 220 148">'+svg+'</svg>');return im})
 const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
 function home(){yaw=-.23;pitch=.85;zoom=1;ox=oz=0;dirty=true;follow(false)}
 function follow(v){focus=v;$('follow').classList.toggle('tracking',v);$('follow').textContent=v?'Unfollow':'Follow'}
 function reset(retain=false){
  const saved=retain?hardware:[]
  home();center=[0,3];chosen=null;bee=[maps[m].spots[1][0]-5,maps[m].spots[1][1]];target=bee;msg=''
  hardware=[]
  for(const a of Object.values(result.states).filter(r=>r.ok)){
   const pt=maps[m].spots[a.id]
   hardware.push({a,pt:[...pt],name:number(a.id),k:isRoot(a.id)?8:isHQ(a.id)?9:10+a.job})
   a.pods?.forEach((pod,j)=>hardware.push({a,egg:true,k:14,name:'E'+(j+1)+' → '+number(a.id),pt:mix(maps[m].spots[a.parent],pt,(j+1)/(a.pods.length+1))}))
  }
  for(const item of hardware){
   const previous=saved.find(v=>v.name===item.name&&v.a.id===item.a.id&&v.a.parent===item.a.parent&&v.a.pods?.length===item.a.pods?.length)
   if(previous)item.pt=previous.pt
  }
  old=result
 }
 function terrain(){
  shapes=[]
  let seed=86
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  function box(x,z,a,b,h,y=0,theta=0,color){
   const poly=[[-a,-b],[a,-b],[a,b],[-a,b]].map(([i,j])=>[x+(i*cos(theta)-j*sin(theta))/2,z+(j*cos(theta)+i*sin(theta))/2])
   shapes.push({x,z,poly,h:h+y,y,color:color||(m===2?'#79b2a2':m?'#edc89b':'#f7ce91')})
  }
  function wall(x,z,a,b,n){
   for(let j=0;j<n;j++)box(x+(j+.5-n/2)*a,z+(j+.5-n/2)*b,Math.abs(a)||1,Math.abs(b)||1,.5+rnd()*1.65)
  }
  if(!m)for(const [x,z,r] of [[-15,7,10],[15,7,12],[0,-14,11]]){
   for(let n=0;n<2;n++)for(let j=0;j<40;j++){
    if(j>=8&&j<=10)continue
    const t=j*PI/20,R=r+n*1.28
    box(x+R*cos(t),z+R*sin(t),1.26,R*.157,.6+rnd()+.75*n,0,t,'#d4a976')
   }
   function pillar(X,Z,H,t){box(X,Z,1.3,1.6,H,0,t);box(X,Z,3.4,1.64,1,H,t)}
   for(let i=0;i<12;i++){const t=i*PI/6;if(i!==3)pillar(x+(r-1.1)*cos(t),z+(r-1.1)*sin(t),2+rnd()*1.4,t+PI/2)}
   pillar(x-2,z,5.7,0);pillar(x+2,z,5.7,0)
  }
  if(m===1){
   for(let i=0;i<4;i++)box(0,-20-i*.5,16-i,10-i,.55,i*.55)
   for(let side of [-1,1]){
    wall(side*24,0,0,2,23)
    for(let z=-21;z<=21;z+=7)wall(side*18,z,2,0,6)
    for(let z=-16;z<=20;z+=4){
     const H=rnd()>.34?5.3:1+rnd()
     box(side*11,z,2,2,.5);box(side*11,z,1.1,1.1,H,.5);box(side*11,z,1.65,1.65,.5,H+.5)
    }
   }
   for(let x=-6;x<=6;x+=3)box(x,-18,1.5,1.5,6,2)
  }
  if(m===2){
   for(let x of [-24,-10,10,24])wall(x,-5,0,2,16)
   for(let z of [-20,-8,4,11])for(let x of [-17,17])wall(x,z,2,0,7)
   wall(0,-20,2,0,10)
   for(let x of [-6,6]){wall(x,11,2,0,4);box(x/2,11,1.7,1.7,4)}
   for(let x=-24;x<25;x+=6)wall(x,25,0,2,5)
   for(let x=12;x<23;x+=1.5)for(let z=-17;z<-9;z+=1.5)box(x,z,1.4,1.4,.08,0,0,((x+z)%3)?'#c9dfc8':'#193843')
  }
  for(let i=0;i<570;i++){
   let x=rnd()*140-70,z=rnd()*140-70
   const big=hypot(x,z)>33
   if(big||!m||m===2)box(x,z,big?2+rnd()*6:.45,big?3+rnd()*4:.45,big?rnd()*7:.25,0,rnd()*3,maps[m].colors[i%5])
  }
 }
 function project([x,z],y=0){
  let a=x-ox,b=z-oz,v=a*sin(yaw)+b*cos(yaw)
  return [w/2+scale*(a*cos(yaw)-b*sin(yaw)),h*.51+scale*(v*sin(pitch)-y*cos(pitch)),v*cos(pitch)+y*sin(pitch)]
 }
 function inverse(x,y){let a=(x-w/2)/scale,b=(y-h*.51)/scale/sin(pitch);return [a*cos(yaw)+b*sin(yaw),b*cos(yaw)-a*sin(yaw)]}
 function poly(ps,color){
  g.fillStyle=color;g.beginPath();for(const v of ps)g.lineTo(v[0],v[1]);g.closePath();g.fill();g.strokeStyle='#10263128';g.lineWidth=.55;g.stroke()
 }
 function landscape(){
  dirty=false;scale=Math.min(w/(w<h?59:64),h/49)*zoom
  g.fillStyle=maps[m].colors[1];g.fillRect(0,0,w,h)
  const size=m===1?3:5
  // Cover every visible ground tile, including the long axis of portrait screens.
  const corners=[[0,0],[0,h],[w,h],[w,0]].map(([x,y])=>inverse(x,y))
  const bounds=(k,center)=>{
   const ends=corners.map(pt=>center+pt[k])
   return [Math.floor((Math.min(...ends)+68)/size)*size-68,Math.max(...ends)+size]
  }
  const [x0,x1]=bounds(0,ox),[z0,z1]=bounds(1,oz)
  for(let i=x0;i<x1;i+=size)for(let j=z0;j<z1;j+=size){
   const pt=project([i,j]);if(pt[0]<-scale*8||pt[1]<-scale*8||pt[0]>w+scale*8||pt[1]>h+scale*8)continue
   const corners=[[i,j],[i+size,j],[i+size,j+size],[i,j+size]].map(p=>project(p))
   poly(corners,maps[m].colors[Math.floor(Math.abs(sin(i*89+j*137))*4.99)])
   if(m!==1)poly(corners.slice(0,3),'#1130370c')
  }
  let objects=shapes.filter(b=>{let [x,y]=project([b.x,b.z]);return x>-scale*12&&x<w+scale*12&&y>-scale*10&&y<h+scale*12})
  for(const b of objects)poly(b.poly.concat([b.poly[2],b.poly[1]]).map(([x,z],i)=>project([x+(i>3?b.h*.69:0),z+(i>3?b.h*.47:0)])),'#13152138')
  objects.sort((a,b)=>project([a.x,a.z],a.y)[2]-project([b.x,b.z],b.y)[2])
  for(const b of objects){
   const low=b.poly.map(p=>project(p,b.y)),high=b.poly.map(p=>project(p,b.h))
   for(let i=0;i<4;i++){
    let j=(i+1)%4
    if(high[j][0]<high[i][0])poly([low[i],low[j],high[j],high[i]],m===2?['#215161','#376969'][i%2]:['#805539','#b6885f'][i%2])
   }
   poly(high,b.color)
  }
  const shade=g.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*.65)
  shade.addColorStop(0,m===2?'#0085a322':'#25161209');shade.addColorStop(1,'#031425df');g.fillStyle=shade;g.fillRect(0,0,w,h)
 }
 const weather=()=>$('weather').selectedIndex
 const wet=p=>m===2||weather()===3&&dist(p,center)<10
 const blocked=a=>weather()===1&&dist(a.pt,center)<8
 function line(a,b,color,dash=[]){
  ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineWidth=2.6;ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
 }
 function label([x,y],str,color='#fff'){
  ctx.font='bold '+(w<600?10:12)+'px system-ui';ctx.textAlign='center'
  const n=ctx.measureText(str).width+12
  ctx.fillStyle='#051422df';ctx.beginPath();ctx.roundRect(x-n/2,y-12,n,18,5);ctx.fill();ctx.fillStyle=color;ctx.fillText(str,x,y+1)
 }
 function iconAt(k,[x,y],a,angle=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.shadowColor='#000b';ctx.shadowBlur=7;ctx.shadowOffsetY=4
  if(imgs[k].naturalWidth)ctx.drawImage(imgs[k],-a/2,-a*.34,a,a*.68)
  ctx.restore()
 }
 function draw(t){
  if(!w||!h)return
  if(old!==result)reset(true)
  if(dirty)landscape()
  ctx.drawImage(bg,0,0,w,h)
  const event=weather(),color=['','#ff6539','#60464b','#17c0ff'][event]
  if(event){
   const [x,y]=project(center),r=scale*(event===1?8:10)
   ctx.beginPath();ctx.ellipse(x,y,r,r*sin(pitch),0,0,PI*2);ctx.fillStyle=color+'7d';ctx.fill();ctx.strokeStyle=color;ctx.stroke()
   for(let i=0;i<28;i++){
    let b=i*77+t*.0004
    line([x+sin(b)*r*.7,y+cos(i*43)*r*.45],[x+sin(b)*r*.7+6,y+cos(i*43)*r*.45-6],color+'bb')
   }
  }
  if(m===2)for(let i=0;i<80;i++){
   const x=(i*157.7+sin(t/1800+i)*12)%w,y=h-(i*88.7+t*.018)%h
   ctx.fillStyle='#ceffff73';ctx.beginPath();ctx.arc(x,y,1+i%3,0,PI*2);ctx.fill()
  }
  for(const [x,z,name] of maps[m].labels)label(project([x,z]),name,'#fff2cd')
  const nodes=hardware.filter(o=>!o.egg),lookup=id=>nodes.find(o=>o.a.id===id),live=new Set(),range=p.range*.52
  const link=(a,b)=>!blocked(a)&&!blocked(b)&&dist(a.pt,b.pt)<=range*(wet(a.pt)||wet(b.pt)?.75:1)*(event===2&&dist(mix(a.pt,b.pt,.5),center)<10?.47:1)
  let via=0
  for(const a of nodes)if(isRoot(a.a.id)&&!blocked(a))live.add(a)
  const viewer=$('theatre').open
  for(const r of result.rows.filter(v=>v.ok)){
   const a=lookup(r.parent),b=lookup(r.id),eggs=hardware.filter(e=>e.egg&&e.a===r),path=[a,...eggs,b]
   const direct=link(a,b),relay=r.pods.length>0&&r.pods.every(t=>t.available>=p.windows)&&!direct&&path.slice(1).every((v,i)=>link(path[i],v))
   if(live.has(a)&&(direct||relay)){live.add(b);if(relay)via++}
   if(!viewer||clock>=result.flights.ready[r.id]){
    const track=relay?path:[a,b]
    track.slice(1).forEach((v,i)=>line(project(track[i].pt),project(v.pt),live.has(b)?relay?'#e8adff':'#81ffe5':'#ff6b59',direct?[]:[6,5]))
   }
  }
  hover=[]
  const size=clamp(scale*5,37,100)
  for(const o of hardware){
   if(viewer&&!isRoot(o.a.id)&&!(clock>=result.flights.ready[o.a.id]))continue
   const [x,y]=project(o.pt),s=o.egg?size*.57:size
   hover.push({o,x,y,s})
   const c=blocked(o)||!o.egg&&!live.has(o)?'#ff644b':o.egg?'#e0baff':'#61ffe0'
   ctx.strokeStyle=chosen===o?'white':c;ctx.lineWidth=chosen===o?4:2
   ctx.beginPath();ctx.ellipse(x,y+s*.15,s*.39,s*.17,0,0,PI*2);ctx.stroke()
   iconAt(o.k,[x,y],s)
   if(!o.egg||chosen===o)label([x,y+s*.31+10],o.name+(blocked(o)?' ×':''),c)
  }
  if(viewer){
   for(const e of result.flights.events.filter(e=>e.start<=clock&&clock<e.end&&e.drone)){
    const a=lookup(e.from),b=lookup(e.to),pt=mix(a.pt,b.pt,e.x+(e.y-e.x)*(clock-e.start)/(e.end-e.start))
    const xy=project(pt,3)
    iconAt(2,xy,size)
    if(['Outbound','Handoff','Assembling','Docking','Installing'].includes(e.phase))iconAt(e.items[0],[xy[0],xy[1]+size*.32],size*.44)
   }
  }
  const [x,y]=project(bee,2.6+.2*sin(t*.006));line(project(bee),[x,y],'#fff4ab99',[3,4])
  iconAt($('gear').selectedIndex?20:4,[x,y],size*1.08,dist(bee,target)>.1?yaw+Math.atan2(target[0]-bee[0],bee[1]-target[1]):.35)
  const signal=hardware.some(o=>live.has(o)&&link(o,{pt:bee}))
  $('readout').textContent=(viewer?'DEPLOYMENT  ·  '+stamp(clock):'SITE LINKS  ·  '+live.size+'/'+nodes.length+' online  ·  '+via+' via eggs')+'\n'+(signal?'In contact':'Signal lost')+'  ·  '+(wet(bee)?'Submerged':'Dry')+'  ·  '+(m===2?'Baia':m?'Pompeii':'Göbekli Tepe')
  $('tip').textContent=msg||['Tap ground to travel · Drag to orbit · Arrows to steer','Drag a hive or egg · Red links are offline','Tap ground to place the disturbance','Drag to pan · Fit restores the overview'][$('interact').selectedIndex]
 }
 function resize(){
  w=can.clientWidth;h=can.clientHeight;dpr=Math.min(devicePixelRatio,2)
  for(const a of [can,bg]){a.width=w*dpr;a.height=h*dpr;a.getContext('2d').scale(dpr,dpr)}
  dirty=true
 }
 function point(e){let r=can.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 function bound(pt){return pt.map(x=>clamp(x,-32,32))}
 function ground(x,y){let [u,v]=inverse(x,y);return bound([ox+u,oz+v])}
 can.onpointerdown=e=>{
  can.focus({preventScroll:true});can.setPointerCapture(e.pointerId)
  const [x,y]=point(e)
  msg='';chosen=null
  if($('interact').selectedIndex===1){
   const near=hover.map(a=>({...a,d:hypot(a.x-x,a.y-y)})).sort((a,b)=>a.d-b.d)[0]
   if(near&&near.d<Math.max(22,near.s*.55))chosen=near.o
   else msg='Grab a bee hive or purple egg to move it.'
  }
  touch={x,y,yaw,pitch,ox,oz,moved:false}
 }
 can.onpointermove=e=>{
  if(!touch)return
  const [x,y]=point(e),dx=x-touch.x,dy=y-touch.y
  if(hypot(dx,dy)<4&&!touch.moved)return
  touch.moved=true;follow(false)
  if(chosen){
   const pt=ground(x,y)
   if(hardware.some(o=>o!==chosen&&dist(o.pt,pt)<(o.egg&&chosen.egg?p.spacing*.45:2.2))){msg='Too close to other hardware';return}
   chosen.pt=pt;msg=chosen.name+' moved · Check links above';return
  }
  if($('interact').selectedIndex===3){
   const [u,v]=inverse(w/2+dx,h*.51+dy);[ox,oz]=bound([touch.ox-u,touch.oz-v])
  }else{yaw=touch.yaw+dx*.006;pitch=clamp(touch.pitch+dy*.006,.25,1.52)}
  dirty=true
 }
 can.onpointerup=e=>{
  if(touch&&!touch.moved){
   const pt=ground(...point(e))
   if($('interact').selectedIndex===2){center=pt;if(!weather())$('weather').selectedIndex=1}
   if(!$('interact').selectedIndex)target=pt
  }
  touch=null
 }
 can.onpointercancel=()=>touch=null
 function zoomBy(f){zoom=clamp(zoom*f,.77,5);dirty=true}
 can.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.001))}
 can.onkeydown=e=>{if(e.key.startsWith('Arrow')||['w','a','s','d'].includes(e.key)){keys[e.key]=1;e.preventDefault()}}
 can.onkeyup=e=>delete keys[e.key];can.onblur=()=>keys={}
 $('follow').onclick=()=>{follow(!focus);if(focus)zoomBy(Math.max(1,2/zoom))}
 $('place').onchange=()=>{m=$('place').selectedIndex;$('gear').selectedIndex=+(m===2);$('weather').selectedIndex=0;terrain();reset()}
 $('interact').onchange=()=>{chosen=null;msg=''}
 $('gear').onchange=$('weather').onchange=()=>{msg='';target=bee}
 let prev=0
 function loop(t){
  requestAnimationFrame(loop)
  if(t-prev<32)return
  const dt=Math.min((t-prev)/1000,.1);prev=t
  const dx=+(!!(keys.ArrowRight||keys.d))-+(!!(keys.ArrowLeft||keys.a)),dz=+(!!(keys.ArrowDown||keys.s))-+(!!(keys.ArrowUp||keys.w))
  if(dx||dz){target=bound([bee[0]+cos(yaw)*dx+sin(yaw)*dz,bee[1]+cos(yaw)*dz-sin(yaw)*dx]);msg=''}
  const d=dist(bee,target)
  if(d>.01){
   const next=mix(bee,target,Math.min(1,dt*(wet(bee)?weather()===3?2:4:9)/d))
   if(wet(next)&&!$('gear').selectedIndex){msg='Water blocks flight · Switch to a sealed swimmer';target=bee}
   else if(weather()===1&&dist(next,center)<8&&dist(next,center)<dist(bee,center)){msg='Rubble blocks this route · Go around';target=bee}
   else bee=next
  }
  if(focus&&(bee[0]!==ox||bee[1]!==oz)){[ox,oz]=bee;dirty=true}
  if(can.getBoundingClientRect().bottom>0)draw(t)
 }
 new ResizeObserver(resize).observe(can)
 terrain();reset();resize();requestAnimationFrame(loop)
 return {home,zoom:zoomBy,reset(){ $('weather').selectedIndex=0;$('gear').selectedIndex=+(m===2);$('interact').selectedIndex=0;reset()},info(){ $('where').textContent=$('place').selectedOptions[0].textContent;$('based').textContent=maps[m].desc;$('citation').href=maps[m].source;show('research')}}
})()
