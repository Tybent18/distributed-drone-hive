const assert=require('node:assert/strict')
eval(require('node:fs').readFileSync('dist/engine.js','utf8')+`
let q=initial(),f=()=>run(q,params,'break',2)
assert.equal(f().links,1)
assert.equal(f().live,54)
assert.equal(f().refuge,4)
q[2].egg=false
assert.equal(f().live,8)
assert.equal(f().exposed,2)
assert.equal(run(q,params,'break',2,true).live,54)
q=initial()
assert.equal(run(q,params,'signal',2).links,0)
assert.equal(run(q,params,'cascade',2).live,8)
assert.equal(run(q,{...params,parts:1},'normal',2).deepest,0)
assert.equal(run(q,{...params,range:10},'normal',2).deepest,8)
q[1].crew[1]=0
assert.equal(f().deepest,32)
q=initial()
q.push(station(5,3),station(6,5),station(8,6))
for(const mode of [0,1,2])for(const fault of ['normal','break','signal','cascade','solar'])for(let hit=1;hit<=8;hit++){
 let r=run(q,{...params,mode},fault,hit)
 assert(r.energy>=0&&r.parts>=0&&r.live<=r.deepest)
 assert.equal(r.spent+r.energy,params.supply+params.backup)
}
console.log('passed')
`)
eval(['engine','play'].map(k=>require('node:fs').readFileSync('dist/'+k+'.js','utf8')).join('\n')+`
let plan,p,fault,hit,selected
function save(){}
function refresh(){}
function sim(opts={},f=fault){return run(plan,{...p,...opts},f,hit)}
cases.forEach((c,i)=>{
 preset(i)
 let r=sim(), busy={}
 assert(r.rows.every(a=>a.ok),c[0])
 assert.equal(r.energy+r.spent,(p.supply+p.backup)*(r.dual?2:1))
 for(const a of r.rows){
  if(isHQ(a.id))assert(!a.pods.length)
  for(const s of a.stages){
   assert(s.start>=(busy[s.from]||0))
   busy[s.from]=s.start+s.turns
  }
 }
})
preset(2)
assert.equal(sim().links,1)
assert.equal(sim({overlap:0}).links,2)
assert.equal(sim({sharing:2}).links,2)
plan[3].channel=1
assert.equal(sim().links,2)
assert(sim({sharing:2}).data<sim().data)
assert.equal(sim({sharing:0}).links,1)
assert.equal(sim({},'zone').links,0)
assert(sim({spacing:23}).rows.some(a=>!a.ok))
preset(3)
assert(sim().time<sim({parallel:0}).time)
assert(sim().rows.some(a=>a.wait))
preset(5)
assert(sim().ties.length>0)
assert.equal(sim({assist:0}).ties.length,0)
preset(8)
assert(sim().exposed>0)
preset(9)
assert.equal(sim().links,0)
console.log('All challenge tests passed')
`)
eval(['engine','play'].map(k=>require('node:fs').readFileSync('dist/'+k+'.js','utf8')).join('\n')+`
let plan,p,fault,hit,selected
function save(){}
function refresh(){}
for(let i=0;i<cases.length;i++){
 preset(i)
 const r=run(plan,p,fault,hit),f=r.flights,last={},pads={}
 for(const e of f.events){
  assert(e.end>e.start)
  if(e.phase==='Activation'){
   const docked=f.events.filter(x=>x.goal===e.goal&&x.phase==='Docking'&&x.end<=e.start)
   assert.equal(docked.flatMap(x=>x.items).length,e.items.length)
   continue
  }
  assert(e.start>=f.ready[e.from])
  assert(e.after>=p.reserve-1e-8)
  assert(e.start>=(last[e.drone]||0))
  last[e.drone]=e.end
  if(e.phase==='Charging'){
   assert.equal(e.after,90)
   assert(e.start>=(pads[e.from]||0));pads[e.from]=e.end
  }
 }
 if(i===0){
  assert(f.stops>0)
  assert.equal(probes(r,p)[0].landing,24)
  assert(run(plan,{...p,cool:12},fault,hit).minutes>r.minutes)
 }
 if(i===11)assert(probes(r,p).some(q=>q.landing<p.reserve))
}
console.log('Flight, handoff, reserve, docking and charging tests passed')
`)
eval(['engine','play'].map(k=>require('node:fs').readFileSync('dist/'+k+'.js','utf8')).join('\n')+`
let plan,p,fault,hit,selected
function refresh(){}
function save(){}
preset(7)
for(const count of [2,3]){
 plan[2].pods=count
 const r=run(plan,p,fault,hit)
 assert.equal(r.spent,count===2?460:474)
 assert.equal(r.spent-r.eggFreight,426)
 assert.equal(r.eggDraw,0)
 assert.equal(r.eggInitial,24*(1+count))
}
for(const mode of [0,1,2]){
 const calc=(eggReserve,fault='break',pack=75)=>run(initial(),{...params,mode,pack,eggReserve,supply:3000},fault,2)
 const a=calc(24),b=calc(0)
 assert.equal(a.spent,b.spent)
 assert.equal(calc(24,'break',16).refuge,4)
 assert.equal(a.links,1)
 assert.equal(b.links,0)
 assert.equal(b.refuge,0)
 assert.equal(a.eggDraw,18)
 for(const r of [a,b,calc(24,'egg'),calc(24,'normal')]){
  const pods=r.rows.flatMap(t=>t.ok?t.pods:[])
  assert(pods.every(t=>t.remaining>=0))
  assert.equal(r.eggRemaining,pods.reduce((v,t)=>v+(t.lost?0:t.remaining),0))
 }
}
`)
console.log('Egg isolation and freight passed')
eval(require('node:fs').readFileSync('dist/engine.js','utf8')+`
const aged=(inspectEvery,spares,extra={})=>run(initial(),{...params,years:12,temp:40,rh:90,inspectEvery,spares,...extra},'break',2)
const stale=aged(0,0),checked=aged(2,0),limited=aged(2,2),full=aged(2,6)
assert.deepEqual([stale.falseReady,stale.exposed,stale.links],[2,4,1])
assert.deepEqual([checked.falseReady,checked.exposed,checked.checks],[0,4,12])
assert.deepEqual([limited.swaps,limited.exposed,limited.links,limited.missed],[2,0,0,2])
assert.deepEqual([full.swaps,full.exposed,full.links,full.service],[4,0,1,70])
assert.equal(full.spent-stale.spent,full.service)
assert.equal(aged(2,6,{supply:421,backup:0}).swaps,0)
assert.equal(aged(0,0,{leak:0,fade:0}).decay,0)
for(const r of [stale,checked,limited,full,aged(1,20,{years:100}),aged(0,0,{fade:100})]){
 assert.equal(units(r.eggInitial+r.swapStock-r.eggDraw-r.eggLost-r.eggRemaining-r.retired-r.decay-r.testDraw),0)
}
`)
console.log('Storage, detection, swap budgets and conservation passed')
