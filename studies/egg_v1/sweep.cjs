// Execute the same planner and marginal-flight calculator as Depth Lab.
const fs=require('node:fs'),vm=require('node:vm')
const src=['engine','play'].map(k=>fs.readFileSync(__dirname+'/../../depth-lab/dist/'+k+'.js','utf8')).join('\n')
const results=vm.runInNewContext(src+`
let plan,p,fault,hit,selected,state=17121
function refresh(){}
function save(){}
const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
const depth=['trial,solar,haul,eff,depth,camp,freight'],pilot=['trial,surcharge,estimate,approved']
preset(11)
for(let i=1;i<=256;i++){
 const haul=2+random(),eff=70+20*random()
 for(const supply of [400,600,800,1000,1200,1400]){
  const r=run(plan,{...p,supply,haul,eff},fault,hit)
  if(r.eggDraw)throw Error('standby drain')
  depth.push([i,supply,haul.toFixed(6),eff.toFixed(6),r.live,r.spent,r.eggFreight].join(','))
 }
}
preset(0)
const q=probes(run(plan,p,fault,hit),p)[0]
if(q.landing!==24||p.reserve!==20||q.extra!==6)throw Error('probe assumptions changed')
for(let i=1;i<=4096;i++){
 const cost=random()*10,estimate=cost+random()*6-3
 pilot.push([i,cost,estimate,Number(q.landing-estimate>=p.reserve)].join(','))
}
;({depth,pilot})
`)
for(const [k,v] of Object.entries(results))fs.writeFileSync(__dirname+'/'+k+'.csv',v.join('\n')+'\n')
