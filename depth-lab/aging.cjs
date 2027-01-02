// Run from depth-lab. Full factorial grid on First bridge. No probability weights.
const fs=require('node:fs'),assert=require('node:assert/strict')
eval(fs.readFileSync('dist/engine.js','utf8')+`
const keys='falseReady checks swaps missed exposed links live spent service eggInitial swapStock decay testDraw retired eggDraw eggRemaining'.split(' ')
console.log(['years','temp','rh','leak','fade','inspectEvery','spares',...keys].join(','))
for(const years of [0,5,10,12,20,30])
for(const temp of [20,40])
for(const rh of [50,90])
for(const leak of [0,6])
for(const fade of [0,4])
for(const [inspectEvery,spares] of [[0,0],[2,0],[2,2],[2,6],[5,6]]){
 const r=run(initial(),{...params,years,temp,rh,leak,fade,inspectEvery,spares},'break',2)
 assert.equal(r.spent-r.service,421)
 assert.equal(units(r.eggInitial+r.swapStock-r.eggDraw-r.eggLost-r.eggRemaining-r.retired-r.decay-r.testDraw),0)
 console.log([years,temp,rh,leak,fade,inspectEvery,spares,...keys.map(k=>r[k])].join(','))
}
`)
