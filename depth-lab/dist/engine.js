/* All units and costs are illustrative. Positive vertical coordinates mean depth. */
const sites=[
 ['Base camp',0,455,0],['Entrance',8,392,0],['Split chamber',32,319,0],
 ['East vault',54,505,2],['West gallery',59,177,1],['Shaft',82,371,2],
 ['Sunken temple',105,560,3],['Lower arch',105,238,1],['Flood line',132,385,4],['Camp B',0,690,0],['Portal B',16,634,0]
].map(([name,d,x,rock],i)=>({name,d,x,rock,y:78+4.22*d,i}))
const params={years:0,fade:4,leak:6,temp:20,rh:50,inspectEvery:0,spares:0,eggReserve:24,reserve:20,cool:3,rate:1.5,mode:0,supply:840,backup:170,parts:76,eff:82,range:44,pack:75,load:5,haul:2.4,kit:5,parallel:1,teams:2,spacing:7,hazard:17,overlap:17,sharing:1,assist:0,tie:0,windows:1,priority:0}
const names=['Relay','Retriever','Scout','Mapper','Imaging','Environment']
const jobs=['Survey','Power depot','Radio post','Repair bay']
const isRoot=i=>i===0||i===9
const isHQ=i=>i===1||i===10
function station(id,parent){
 return {id,parent,job:0,egg:!isHQ(id),pods:1,channel:0,crew:isHQ(id)?[1,1,1,1,1,0]:[1,1,1,1,0,0]}
}
const initial=()=>[station(1,0),station(2,1),station(3,2)]
const distance=(a,b)=>Math.hypot(b.d-a.d,(b.x-a.x)/11)
const length=(a,b)=>distance(sites[a],sites[b])
function route(n,plan){
 const path=[n]
 while(!isRoot(n.parent)){
  n=plan.find(v=>v.id===n.parent)
  if(!n||path.includes(n))throw Error('Invalid deployment order')
  path.unshift(n)
 }
 return path
}
function podPositions(a,b,count){
 return Array.from({length:count},(_,i)=>{
  let t=(i+1)/(count+1)
  return {x:a.x+(b.x-a.x)*t,d:a.d+(b.d-a.d)*t,y:a.y+(b.y-a.y)*t,free:2}
 })
}
// Synthetic yearly steps between construction and the fault. No nest-to-egg flow.
const units=v=>Math.round(v*1000)/1000||0
function ageEggs(built,states,plan,p){
 const log={checks:0,swaps:0,missed:0,service:0,retired:0,decay:0,testDraw:0,falseReady:0}
 const stress=1+Math.max(0,p.temp-20)/20+Math.max(0,p.rh-60)/80
 const spare={}
 for(const r of built){
  spare[r.root]=p.spares
  const legs=route(r,plan)
  for(const [i,t] of r.pods.entries()){
   t.capacity=t.reported=t.remaining
   t.swaps=0
   t.last=0
   const journey=legs.slice(0,-1).reduce((v,l)=>v+length(l.parent,l.id),0)+r.dist*(i+1)/(r.pods.length+1)
   t.tripCost=Math.ceil(2*journey*p.haul/10)
   t.access=legs.every(l=>isRoot(l.parent)||states[l.parent].crew[1]>0)
  }
 }
 for(let year=1;year<=p.years;year++)for(const r of built)for(const t of r.pods){
  const before=t.remaining
  t.capacity=units(t.capacity*Math.max(0,1-p.fade*stress/100))
  t.remaining=units(Math.min(t.capacity,before*Math.max(0,1-p.leak*stress/100)))
  log.decay+=before-t.remaining
  if(!p.inspectEvery||year%p.inspectEvery)continue
  log.checks++
  const draw=Math.min(t.remaining,.25)
  t.remaining=units(t.remaining-draw)
  log.testDraw+=draw
  t.reported=t.remaining
  t.last=year
  if(t.remaining>=8+p.windows||p.eggReserve<=t.remaining||!p.spares)continue
  const camp=states[r.root]
  if(!t.access||!spare[r.root]||camp.energy<t.tripCost){log.missed++;continue}
  spare[r.root]--
  camp.energy-=t.tripCost
  log.service+=t.tripCost
  log.retired+=t.remaining
  t.swaps++;log.swaps++
  t.remaining=t.capacity=t.reported=p.eggReserve
 }
 for(const r of built)for(const t of r.pods){
  t.available=t.remaining
  t.falseReady=t.reported>=4&&t.available<4
  if(t.falseReady)log.falseReady++
 }
 for(const key in log)log[key]=units(log[key])
 return log
}
// A turn is a scheduling unit. A construction crew stays assigned until commissioning.
// Each freight stage reserves that origin's entire Retriever pool for its own turns.
function run(plan,p,fault,hit,base=false){
 if(base)p={...p,sharing:0,priority:0,parallel:0}
 const dual=plan.some(n=>n.id===10)
 const camps=dual?[0,9]:[0]
 const states={},rows=[],warnings=[],ties=[]
 let deepest=0,live=0,data=0,buffer=0,links=0,eggs=0,online=0,refuge=0,exposed=0,time=0
 const lanes=Array.from({length:base||!p.parallel?1:p.teams},()=>0)
 const busy={}
 for(const id of camps){
  states[id]={id,ok:true,power:true,radio:true,energy:p.supply+p.backup,parts:p.parts,finish:0,root:id}
  busy[id]=0
 }
 const radius=n=>p.range+(n.crew[0]?4:0)+Math.max(0,n.crew[0]-1)*2+(n.job===2?9:0)
 for(const config of plan){
  const n=base?station(config.id,config.parent):config
  const {id,parent,job,crew,egg,channel}=n,origin=states[parent],camp=states[origin.root]
  const depth=sites[id].d,dist=length(parent,id)
  const chain=route(n,plan).map(a=>base?station(a.id,a.parent):a)
  const count=crew.reduce((a,b)=>a+b,0)+(isHQ(id)?2:0)
  const pods=podPositions(sites[parent],sites[id],egg?n.pods:0)
  // Precharged inventory. No electrical path between a nest and an egg.
  for(const pod of pods)Object.assign(pod,{remaining:p.eggReserve,charge:0,radio:0})
  const kit=p.kit+(job===1?3:job?1:0),material=kit+count+2*pods.length
  let why='',trips=0,cost=0
  const limit=Math.min(radius(n),isRoot(parent)?p.range:radius(origin))-sites[id].rock*2
  const demand=8+count*3+sites[id].rock*2+p.pack*(job===1?2:1)
  const feed=demand/Math.pow(p.eff/100,chain.length)
  const packs=Math.ceil(demand/p.pack),delivery=packs*chain.reduce((a,l)=>a+length(l.parent,l.id)*p.haul/10,0)
  const carried=p.mode===2||(p.mode===0&&feed>demand+delivery)
  const loads=Math.ceil(kit/p.load)+Math.ceil(count/p.load)+pods.length
  const stages=chain.map(leg=>{
   const prev=states[leg.parent],haul=isRoot(leg.parent)?1:prev.crew[1]*(prev.job===3?2:1)
   if(!haul)why='No Retriever at '+sites[leg.parent].name+' for onward delivery.'
   trips+=loads+(carried?packs:0)
   cost+=(loads-pods.length)*length(leg.parent,leg.id)*p.haul/10
   return {from:leg.parent,turns:Math.ceil((loads+(carried?packs:0))/Math.max(1,haul))}
  })
  // Each egg crosses the upstream legs and only its fraction of the final leg.
  const haul=pods.length*(chain.reduce((v,l)=>v+length(l.parent,l.id),0)-dist/2)*p.haul/10
  const core=cost+(carried?demand+delivery:feed)
  cost=Math.ceil(core+haul)
  const eggFreight=cost-Math.ceil(core)
  const close=rows.find(q=>q.ok&&q.pods.some(a=>pods.some(b=>distance(a,b)<p.spacing)))
  if(!origin.ok)why='Parent station not built.'
  else if(dist>limit)why='Radio gap '+dist.toFixed(1)+' exceeds local reach '+limit+'.'
  else if(!count)why='No active crew assigned.'
  else if(pods.length&&dist/(pods.length+1)<p.spacing)why='Too little space between pods and stations. Use fewer eggs.'
  else if(close)why='Egg too close to the '+sites[close.id].name+' route. Change spacing or parent.'
  else if(camp.parts<material)why='Requires '+material+' parts. This camp has '+camp.parts+'.'
  else if(camp.energy<cost)why='Requires '+cost+' energy. This camp has '+camp.energy+'.'
  const r={eggFreight,kit,packs:carried?packs:0,id,count,dist,limit,trips,cost,material,why,ok:!why,carried,radio:false,power:false,egg,job,crew,depth,parent,channel,pods,root:origin.root,stages,finish:0}
  states[id]=r;rows.push(r)
  if(why)continue
  camp.energy-=cost;camp.parts-=material;deepest=Math.max(deepest,depth);eggs+=pods.length
  const lane=lanes.indexOf(Math.min(...lanes))
  r.team=lane+1;r.start=Math.max(lanes[lane],origin.finish);r.wait=0
  let t=r.start
  for(const leg of stages){
   const start=Math.max(t,busy[leg.from])
   if(start>t){r.wait+=start-t;r.bottleneck=leg.from}
   leg.start=start;t=start+leg.turns;busy[leg.from]=t
  }
  r.finish=lanes[lane]=t+Math.ceil(kit/Math.max(1,origin.count||count))+pods.length
  r.days=r.finish-r.start;busy[id]=r.finish;time=Math.max(time,r.finish)
 }
 const built=rows.filter(a=>a.ok)
 const upkeep=ageEggs(built,states,plan,p)
 const target=states[hit]
 const affected=target?.ok?hit:-1
 // A shared local obstruction takes out nearby pods even on separate channels.
 for(const r of built){
  r.failed=(fault==='break'&&r.id===affected)||(fault==='cascade'&&(r.id===affected||r.parent===affected))
  r.silent=fault==='signal'&&r.id===affected
  r.cut=fault==='cut'&&r.id===affected
  for(const pod of r.pods)pod.lost=(fault==='egg'&&r.id===affected&&pod===r.pods[0])||
    (fault==='zone'&&target?.ok&&distance(pod,sites[hit])<=p.hazard)
  if(fault==='zone'&&r.id===affected)r.failed=true
  r.supplyLost=r.failed||r.cut||states[r.parent].supplyLost
 }
 const sorted=built.slice().sort((a,b)=>p.priority===1?b.depth-a.depth:p.priority===2?a.count-b.count:0)
 // Resolve physical shelter independently of communication.
 for(const r of sorted.filter(a=>a.failed)){
  r.saved=0
  for(const other of built){
   let pad=other.id===r.id?other.pods.at(-1):other.parent===r.id?other.pods[0]:null
   if(!pad||pad.lost||pad.remaining<4)continue
   const take=Math.min(pad.free,r.count-r.saved,Math.floor(pad.remaining/4))
   pad.charge+=4*take;pad.remaining-=4*take
   pad.free-=take;r.saved+=take
  }
  refuge+=r.saved;exposed+=r.count-r.saved
 }
 for(const id of camps)states[id].available=Math.min(states[id].energy,p.backup)
 for(const r of built){
  const camp=states[r.root],need=(12+r.count*5)*p.windows,stored=p.pack*(r.job===1?2:1)
  r.power=!r.supplyLost&&fault!=='solar'
  if(fault==='solar'&&!r.supplyLost&&states[r.parent].power&&camp.available>=need){
   camp.available-=need;camp.energy-=need;r.power=true
  }
  r.reserve=!r.power&&!r.failed&&stored>=need
  r.ready=!r.failed&&!r.silent&&(r.power||r.reserve)
  if(!r.ready&&!r.silent&&!r.failed)r.block='Local storage exhausted'
  const [,,scout,map,img,env]=r.crew
  let work=(Math.min(scout,2)*2+Math.min(map,2)*3+Math.min(img,2)*(r.id===6?5:2)+Math.min(env,2)*(r.id===8?5:1))*(r.job===0?1:.75)
  r.work=(r.power||r.reserve)&&!r.failed?Math.floor(work):0
 }
 // Test all bypass candidates before allocating the shared upstream egg.
 for(const prev of built.filter(a=>a.failed)){
  let served=[]
  for(const r of sorted.filter(a=>a.parent===prev.id&&a.ready)){
   if(!prev.egg||!r.egg){r.block='Missing egg on one side';continue}
   if([...prev.pods,...r.pods].some(a=>a.lost)){r.block='Egg unavailable';continue}
   const gap=distance(prev.pods.at(-1),r.pods[0])
   if(gap>p.range-sites[r.id].rock*2){r.block='Eggs out of range';continue}
   const path=[...prev.pods,...r.pods]
   if(path.some(pod=>pod.remaining<p.windows)){r.block='Egg reserve too low';continue}
   const collision=served.find(a=>a.channel===r.channel&&distance(a.pods[0],r.pods[0])<=p.overlap)
   if(served.length>=(p.sharing===0?1:2)){r.block='Shared egg at capacity';continue}
   if(collision&&p.sharing!==2){r.block='Overlapping channel with '+sites[collision.id].name;continue}
   for(const pod of path){pod.remaining-=p.windows;pod.radio+=p.windows}
   served.push(r);r.bypass=prev.parent
  }
  if(served.length>1&&p.sharing===2)for(const r of served)r.slotted=true
 }
 const forward=(a)=>a.radio&&(isRoot(a.id)||a.crew[0]>0)
 for(let pass=0;pass<=built.length;pass++){
  let change=false
  for(const r of built){
   if(!r.ready||r.radio)continue
   const prev=states[r.parent]
   if(!r.cut&&forward(prev))r.radio=true
   else if(r.bypass!==undefined&&forward(states[r.bypass])){
    r.radio=r.bridge=true;prev.used=r.used=true;links++
   }
   if(r.radio)change=true
  }
  if(!base&&(p.tie||p.assist))for(const r of built.filter(a=>a.ready&&!a.radio&&!isHQ(a.id))){
   let alt=built.filter(a=>forward(a)&&a.id!==r.parent&&a.parent!==r.id&&
    (a.root===r.root?p.tie:p.assist)&&length(a.id,r.id)<=Math.min(radius(a),radius(r))-2*Math.max(sites[a.id].rock,sites[r.id].rock))
    .sort((a,b)=>length(a.id,r.id)-length(b.id,r.id))[0]
   if(alt){r.radio=true;r.alt=alt.id;ties.push([alt.id,r.id]);change=true}
  }
  if(!change)break
 }
 for(const r of built){
  if(r.wait)warnings.push(sites[r.id].name+' waited '+r.wait+' turns for freight at '+sites[r.bottleneck].name+'.')
  if(!r.radio&&!r.failed&&!r.block)r.block=r.silent?'Missing heartbeat':r.cut?'Route blocked':states[r.parent].radio?'No forwarding Relay':'Upstream offline'
  if(r.radio){live=Math.max(live,r.depth);online++;let sent=r.slotted&&r.bridge?Math.floor(r.work/2):r.work;data+=sent;buffer+=r.work-sent}else buffer+=r.work
 }
 const energy=camps.reduce((a,id)=>a+states[id].energy,0),parts=camps.reduce((a,id)=>a+states[id].parts,0)
 const spent=(p.supply+p.backup)*camps.length-energy
 const flights=dispatch(rows,states,p)
 const stock=built.flatMap(a=>a.pods)
 const eggFreight=built.reduce((v,a)=>v+a.eggFreight,0)
 const eggDraw=stock.reduce((v,a)=>v+a.charge+a.radio,0)
 const eggLost=units(stock.reduce((v,a)=>v+(a.lost?a.remaining:0),0))
 const eggInitial=stock.length*p.eggReserve
 const eggRemaining=units(stock.reduce((v,a)=>v+(a.lost?0:a.remaining),0))
 return {...upkeep,swapStock:upkeep.swaps*p.eggReserve,eggFreight,eggInitial,eggDraw,eggLost,eggRemaining,flights,minutes:flights.end,stops:flights.stops,rows,states,deepest,live,spent,energy,parts,time,data,buffer,links,eggs,online,refuge,exposed,warnings,ties,dual}
}

// Detailed playback clock in assumed minutes. The coarse turn model remains a separate comparator.
function dispatch(rows,states,p){
 const events=[],pool={},ready={0:0,9:0},lane={},blocked=[],pads={}
 let stops=0,end=0
 const batch=(arr,kind)=>{
  let jobs=[]
  for(let i=0;i<arr.length;i+=p.load)jobs.push({kind,items:arr.slice(i,i+p.load)})
  return jobs
 }
 for(const r of rows.filter(r=>r.ok)){
  if(ready[r.parent]==null){blocked.push(r.id);continue}
  const people=[...(isHQ(r.id)?[0,3]:[]),...r.crew.flatMap((n,i)=>Array(n).fill([1,2,4,5,6,7][i]))]
  const kit=Array.from({length:r.kit},(_,i)=>15+i%5)
  const loads=[...batch(kit,'Build'),...Array.from({length:r.packs},()=>({kind:'Power',items:[17]})),...r.pods.map((pod,i)=>({kind:'Egg',items:[14],pos:(i+1)/(r.pods.length+1)})),...batch(people,'Dormant',)]
  let time=Math.max(lane[r.team]||0,ready[r.parent])
  const legs=r.stages.map((s,i)=>({from:s.from,to:r.stages[i+1]?.from??r.id}))
  const cost=(leg,job)=>{
   const final=leg.to===r.id, fraction=final&&job.pos?job.pos:1
   const travel=(.6+length(leg.from,leg.to)*.106)*fraction
   const service=final&&job.kind==='Build'?1+job.items.length*.45:1
   const out=travel*(4.4+.22*job.items.length)+service*1.8,back=travel*3
   return {travel,service,out,back,fraction,total:out+back}
  }
  if(legs.some(l=>loads.some(j=>cost(l,j).total>90-p.reserve))){blocked.push(r.id);continue}
  for(const leg of legs){
   const {from,to}=leg,final=to===r.id
   const carriers=pool[from]??=Array.from({length:isRoot(from)?1:states[from].crew[1]},(_,i)=>({id:from+'-'+(i+1),at:ready[from],level:100}))
   for(const kind of ['Build','Power','Egg','Dormant']){
    let done=time
    for(const job of loads.filter(o=>o.kind===kind)){
     const {travel,service,out,back,fraction,total}=cost(leg,job)
     const d=carriers.slice().sort((a,b)=>Math.max(a.at,time)-Math.max(b.at,time)||b.level-a.level)[0]
     const info={from,to,final,goal:r.id,team:r.team,drone:d.id,kind,items:job.items,fraction}
     function add(phase,start,duration,level,after,x,y){
      events.push({...info,phase,start,end:start+duration,level,after,x,y})
      d.level=after;d.at=start+duration
     }
     function recharge(){
      stops++
      add('Cooling',d.at,p.cool,d.level,d.level,0,0)
      if(pads[from]>d.at)add('Waiting for pad',d.at,pads[from]-d.at,d.level,d.level,0,0)
      add('Charging',d.at,(90-d.level)/p.rate,d.level,90,0,0)
      pads[from]=d.at
     }
     if(d.level-total<p.reserve)recharge()
     add('Outbound',Math.max(time,d.at),travel,d.level,d.level-out*.8,0,fraction)
     add(!final?'Handoff':kind==='Build'?'Assembling':kind==='Dormant'?'Docking':'Installing',d.at,service,d.level,d.level-out*.2,fraction,fraction)
     add('Returning',d.at,travel,d.level,d.level-back,fraction,0)
     done=Math.max(done,d.at)
     if(d.level<=p.reserve+5)recharge()
    }
    time=done
   }
  }
  events.push({phase:'Activation',goal:r.id,team:r.team,from:r.parent,to:r.id,start:time,end:time+2,items:people})
  ready[r.id]=lane[r.team]=time+2
  end=Math.max(end,time+2)
 }
 events.sort((a,b)=>a.start-b.start)
 return {events,ready,blocked,stops,end:Math.ceil(Math.max(end,...Object.values(pads)))}
}

// Optional local Scout probe concurrent with construction, independent of freight dispatch.
function probes(result,p){
 const list=[]
 for(const r of result.rows){
  const start=result.flights.ready[r.id]
  if(start==null||!r.crew[2])continue
  const home=9+sites[r.id].rock*2, threshold=p.reserve+home+10
  const extra=6+sites[r.id].rock*2,ask=start+(100-threshold)/4
  list.push({id:r.id,start,ask,threshold,home,extra,landing:threshold-home-extra,end:ask+(home+extra)/4})
 }
 return list
}
