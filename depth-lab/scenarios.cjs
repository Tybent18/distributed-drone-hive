// Run from depth-lab with Node 18+. Load the same scenario definitions as the UI.
const fs = require('node:fs')
const vm = require('node:vm')
const src = ['engine','play'].map(name=>fs.readFileSync('dist/'+name+'.js','utf8'))
const table = vm.runInNewContext(src.join('\n') + `
 let plan, p, fault, hit, selected
 function save(){}
 function refresh(){}
 cases.map(([title],i)=>{
   preset(i)
   const r=run(plan,p,fault,hit)
   return [title,fault,r.online,r.live,r.links,r.data,r.spent,r.eggFreight,r.eggInitial,r.eggDraw,r.eggLost,r.eggRemaining,r.time,r.minutes,r.stops,r.flights.blocked.length]
 })
`)
console.log('scenario,fault,online_nests,connected_depth,bypasses,delivered_points,camp_spent,egg_freight,egg_initial,egg_draw,egg_lost,egg_remaining,build_turns,freight_minutes,recharges,flight_blocked')
for (const row of table) console.log(row.join(','))
