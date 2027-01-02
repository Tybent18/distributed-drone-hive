// Run from depth-lab with Node 18+. The UI supplies the default configurations.
const fs = require('node:fs')
const vm = require('node:vm')
const source = ['engine', 'play'].map(k => fs.readFileSync('dist/'+k+'.js','utf8')).join('\n')
const pairs=vm.runInNewContext(source+`
let plan,p,fault,hit,selected
function refresh(){}
function save(){}
const alternatives=[
 ['Break N2',()=>fault='break'],
 ['Break N2 without the East egg',()=>{fault='break';plan[2].egg=false}],
 ['West on B',()=>plan[3].channel=1],
 ['One crew',()=>p.parallel=0],
 ['Radius 3',()=>p.hazard=3],
 ['No neighbor help',()=>p.assist=0],
 ['One interval with lateral radio',()=>{p.windows=1;p.tie=1}],
 ['Three eggs to Shaft',()=>plan[2].pods=3],
 ['Standard N2 crew',()=>plan[1].crew=station(2,1).crew],
 ['Restore all eggs',()=>plan.forEach(n=>n.egg=!isHQ(n.id))],
 ['Lose N2 alone',()=>fault='break'],
 ['Solar budget 900',()=>p.supply=900]
]
const snapshot=()=>{
 const r=run(plan,p,fault,hit)
 return [r.online,r.live,r.links,r.data,r.exposed,r.spent,r.eggFreight,r.eggInitial,r.eggDraw,r.eggLost,r.eggRemaining,r.time,r.minutes,r.stops,r.rows.filter(a=>!a.ok).length]
}
cases.flatMap(([title],i)=>{
 preset(i)
 const a=[title,'Default',...snapshot()]
 alternatives[i][1]()
 return [a,[title,alternatives[i][0],...snapshot()]]
})
`)
console.log('challenge,configuration,online_nests,connected_depth,bypasses,delivered_points,unsheltered,camp_spent,egg_freight,egg_initial,egg_draw,egg_lost,egg_remaining,build_turns,freight_minutes,recharges,unbuilt')
for(const row of pairs) console.log(row.join(','))
