const $=id=>document.getElementById(id)
let plan=fork(),p={...params},fault='normal',hit=2,selected=4,draft,historyStack=[],result,reference,timer
const number=(id,list=plan)=>id===0?'N0':id===9?'B0':id===10?'B1':(route(list.find(n=>n.id===id),list)[0].id===10?'B':'N')+(list.slice(0,list.findIndex(n=>n.id===id)+1).filter(n=>route(n,list)[0].id===route(list.find(n=>n.id===id),list)[0].id).length)
const copy=x=>JSON.parse(JSON.stringify(x))
const show=id=>$(id).showModal()
function say(message){$('toast').hidden=false;$('toast').textContent=message;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3000)}
function save(){historyStack.push(copy({plan,p,hit,fault,selected,scenario}));if(historyStack.length>50)historyStack.shift()}
function undo(){if(!historyStack.length)return;({plan,p,hit,fault,selected,scenario}=historyStack.pop());refresh()}
function reset(example){if(example)return preset(0);save();scenario=-1;plan=[];selected=1;fault='normal';hit=2;refresh()}
function challenge(){const v=plan.find(a=>number(a.id)==='N2');if(!v)return say('Build the entrance and N2 first.');save();hit=v.id;fault='break';refresh()}
function restore(){save();fault='normal';refresh()}
function failure(){save();fault=$('fault').value;hit=+$('hit').value;refresh()}
function parents(id){return id===1?[0]:id===10?[9]:plan.filter((a,index)=>sites[a.id].d<sites[id].d&&(!plan.some(b=>b.id===id)||index<plan.findIndex(b=>b.id===id))).map(a=>a.id)}
function choose(id,scroll=false){
 selected=id
 $('jump').innerHTML=sites.filter(s=>s.i<9||result.dual).map(s=>'<option value="'+s.i+'">'+s.name+' · Depth '+s.d+'</option>').join('');$('jump').value=id
 const options=parents(id)
 draft=copy(plan.find(n=>n.id===id)||station(id,options.sort((a,b)=>length(a,id)-length(b,id))[0]))
 draw();inspect()
 if(scroll&&innerWidth<761)$('inspector').scrollIntoView({behavior:'smooth',block:'start'})
}
function trial(){
 let list=copy(plan),idx=list.findIndex(n=>n.id===selected)
 if(idx<0)list.push(draft)
 else list[idx]=draft
 return list
}
function apply(){
 save();plan=trial();refresh();say(number(selected)+' plan saved · scenario replayed')
 if(innerWidth<761)$('map').scrollIntoView({behavior:'smooth',block:'center'})
}
function remove(){
 save();plan=plan.filter(a=>a.id!==selected)
 if(hit===selected)fault='normal';if(selected===10)selected=1
 refresh()
}
const storageFields={years:['Years stored',100],temp:['Temperature (°C)',60],rh:['Humidity (%)',100],leak:['Self-discharge (%/yr)',100],fade:['Capacity fade (%/yr)',100],inspectEvery:['Check every N years (0 off)',100],spares:['Spare eggs per camp',300]}
function replayAge(inspectEvery,spares){
 preset(1)
 Object.assign(p,{years:12,temp:40,rh:90,inspectEvery,spares})
 fault='break'
 refresh()
}
function readings(r){
 return r.rows.filter(a=>a.ok).flatMap(a=>a.pods.map((t,i)=>({site:sites[a.id].name,egg:i+1,last:t.last,reported:t.reported,available:t.available,swaps:t.swaps,falseReady:t.falseReady})))
}
function showAge(r){
 $('ageFields').innerHTML=Object.entries(storageFields).map(([k,[label,max]])=>'<label class="field">'+label+'<input style="width:100%" type="number" required name="'+k+'" min="0" max="'+max+'" value="'+p[k]+'"></label>').join('')
 $('ageSummary').textContent='Year '+p.years+' · '+r.falseReady+' false-ready eggs · '+r.exposed+' without egg shelter · '+r.links+' working bypass'+(r.links===1?'':'es')+' · '+r.swaps+' swaps · '+r.service+' camp units for service · '+r.missed+' missed swaps'
 $('ageTable').innerHTML=readings(r).map(t=>'<tr><td>'+t.site+' #'+t.egg+'</td><td>'+(t.last?'Year '+t.last:'Deployment')+'</td><td>'+t.reported+'</td><td>'+t.available+'</td><td>'+t.swaps+'</td><td class="'+(t.available<4?'bad':'mint')+'">'+(t.falseReady?'False ready':t.available<4?'Too low':Math.min(2,Math.floor(t.available/4))+' rescue slot(s)')+'</td></tr>').join('')||'<tr><td colspan="6">No eggs deployed</td></tr>'
}
$('agingForm').onsubmit=e=>{e.preventDefault();save();for(const [k,v] of new FormData(e.target))p[k]=Number(v);refresh()}
function refresh(){
 if(!plan.length)fault='normal'
 if(!plan.some(n=>n.id===hit))hit=plan[1]?.id||plan[0]?.id||0
 result=run(plan,p,fault,hit);reference=run(plan,p,fault,hit,true)
 $('undo').disabled=!historyStack.length
 $('hit').innerHTML=plan.map(n=>'<option value="'+n.id+'">'+number(n.id)+' · '+sites[n.id].name+'</option>').join('')
 if(!plan.some(n=>n.id===hit))hit=plan[1]?.id||plan[0]?.id||0
 $('hit').value=hit;$('fault').value=fault;$('hit').disabled=!plan.length||fault==='solar'
 $('stats').innerHTML=[['Live depth',result.live],['Built depth',result.deepest],['Camp energy left',result.energy],['Parts left',result.parts]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')
 let r=result
 insight()
 $('directPilot').disabled=!probes(result,p).length
 $('directPilot').title=$('directPilot').disabled?'Deploy a Scout at a reachable nest first':'Jump to the first Scout request'
 $('flightInfo').textContent=result.flights.blocked.length?'Flight reserve blocks '+result.flights.blocked.map(i=>number(i)).join(', ')+'. Reduce payload or shorten hops.':result.minutes+' simulated min · '+result.stops+' recharge stops'
 showAge(r)
 $('score').innerHTML='<table><tr><th>Outcome</th><th>Your plan</th><th>Reference</th></tr>'+Object.entries({online:'Online stations',live:'Connected depth',deepest:'Built depth',data:'Delivered survey points',buffer:'Buffered points',spent:'Camp energy spent',eggFreight:'Of which egg transport',service:'Of which swap transport',eggInitial:'Initial egg reserves',swapStock:'Replacement charge in',retired:'Returned charge out',decay:'Storage losses',testDraw:'Readiness checks spent',checks:'Checks performed',falseReady:'False ready before fault',swaps:'Retriever swaps',missed:'Unfilled swap requests',eggDraw:'Emergency use',eggLost:'Reserve lost',eggRemaining:'Egg reserve left',time:'Build turns',minutes:'Flight schedule (min)',stops:'Recharge stops',eggs:'Eggs staged',links:'Working bypasses',exposed:'No egg shelter'}).map(([k,v])=>'<tr><td>'+v+'</td><td>'+r[k]+'</td><td>'+reference[k]+'</td></tr>').join('')+'</table>'
 $('record').innerHTML='<p class="note">N0 · Human monitoring, solar and backup. No egg on the entrance link.</p>'+r.rows.map(a=>'<details class="line" '+(a.id===selected?'open':'')+'><summary>'+number(a.id)+' · '+sites[a.id].name+' · '+(a.ok?a.trips+' trips':"Blocked")+'</summary><p>'+ (a.why||('Kit and dormant crew via '+route(a,plan).map(n=>number(n.parent)).join(' → ')+' → '+number(a.id)+'. '+(isHQ(a.id)?'The entrance crew builds its hive':number(a.parent)+' assembles the nest')+'. '+a.count+' drones activate after docking. '+(a.egg?a.pods.length+' egg(s) staged. ':'')+'Supply by '+(a.carried?'battery delivery':'wireless transfer')+'. '+a.cost+' energy · '+a.material+' parts · '+a.days+' turns.'))+'</p></details>').join('')
 choose(selected)
}
function edit(i,inc){draft.crew[i]=Math.min(6,Math.max(0,draft.crew[i]+inc));inspect()}
function inspect(){
 const id=selected,s=sites[id],has=plan.some(n=>n.id===id),opts=parents(id),n=draft
 const title='<div class="eyebrow">'+(isRoot(id)?'Energy root':isHQ(id)?'Queen hive':has?'Expansion nest':'Candidate site')+' · depth '+s.d+'</div><h2>'+s.name+'</h2>'
 if(isRoot(id)||!opts.length){
 $('inspector').innerHTML=title+'<p class="line">'+(isRoot(id)?'Monitor deployment from camp. The entrance stays within human reach.':'Establish the Queen hive at the entrance first.')+'</p><button class="go full line" onclick="choose('+ (id===9?10:1) +')">Inspect entrance</button><button class="full line" onclick="tune()">Adjust energy supply</button>';return}
 let list=trial(),test=run(list,p,fault,hit),r=test.states[id],old=result.states[id]
 const selector=(label,options,on)=>'<label class="field">'+label+'<select onchange="'+on+';inspect();draw()">'+options+'</select></label>'
 const opt=(v,t,value)=>'<option value="'+v+'" '+(value===v?'selected':'')+'>'+t+'</option>'
 const changed=!has||JSON.stringify(plan.find(x=>x.id===id))!==JSON.stringify(n)
 const state=old?.ok?(old.failed?'Lost':!old.radio?'Disconnected':old.bridge?'Egg bridge':old.reserve?'Local reserve':'Online'):''
 $('inspector').innerHTML=title+'<p class="note">'+(has?number(id)+' · '+(state||'Unbuilt'):'Proposed '+number(id,list))+' · Rock resistance '+s.rock+'</p><div class="row line">'+selector('Deploy from',opts.map(i=>opt(i,number(i),n.parent)).join(''),'draft.parent=+this.value')+(isHQ(id)?'':selector('Purpose',jobs.map((j,i)=>opt(i,j,n.job)).join(''),'draft.job=+this.value'))+'</div>'+
 '<div class="line row between"><b>Crew</b><span class="note">'+r.count+' drones</span></div>'+
 (isHQ(id)?'<p class="gold mini">Fixed · Queen + 3 Handlers</p>':'')+
 names.map((name,i)=>isHQ(id)&&i<2?'':'<div class="crew"><span>'+name+'</span><button aria-label="Remove '+name+'" onclick="edit('+i+',-1)" '+(!n.crew[i]?'disabled':'')+'>−</button><b>'+n.crew[i]+'</b><button aria-label="Add '+name+'" onclick="edit('+i+',1)" '+(n.crew[i]>=6?'disabled':'')+'>+</button></div>').join('')+
 (!isHQ(id)?'<label class="check line"><input type="checkbox" '+(n.egg?'checked':'')+' onchange="draft.egg=this.checked;inspect()">Stage emergency eggs</label>'+(n.egg?'<div class="row">'+selector('Eggs along route',[1,2,3].map(v=>opt(v,v===1?'1 · midpoint':v+' · spaced',n.pods)).join(''),'draft.pods=+this.value')+selector('Radio channel',[0,1,2].map(v=>opt(v,['A','B','C'][v],n.channel)).join(''),'draft.channel=+this.value')+'</div>':''):'<p class="note line">No egg between camp and entrance.</p>')+
 '<div class="alert line"><b>Span '+r.dist.toFixed(1)+' / '+r.limit+' reach</b><br>'+r.cost+' energy · '+r.material+' parts · '+r.trips+' trips<br>'+ (r.carried?'Battery delivery':'Wireless supply')+'<br>'+(r.why?'<span class="bad">'+r.why+'</span>':changed?'After replay: depth '+test.live+' · '+test.data+' points':r.work+' local survey points'+(r.reserve?' · on battery':''))+'</div>'+
 '<div class="row line"><button style="flex:1" class="go" onclick="apply()" '+(!changed||r.why?'disabled':'')+'>'+(has?'Apply changes':'Deploy '+number(id,list))+'</button>'+(has&&!plan.some(a=>a.parent===id)?'<button onclick="remove()">Remove</button>':'')+'</div><p class="note mini line">'+(isHQ(id)?'N1 crew assembles the entrance kit.':!n.crew[1]?'No Retriever to carry the next nest.':!n.crew[0]?'No Relay to pass on downstream data.':'Select another site to plan the next delivery.')+' Replays start from camp.</p>'
}
function draw(){
 let svg='<defs><linearGradient id="cave" x2="0" y2="1"><stop stop-color="#294b56"/><stop offset=".45" stop-color="#0b2733"/><stop offset="1" stop-color="#051421"/></linearGradient><radialGradient id="glow"><stop stop-color="#3ac2ca" stop-opacity=".23"/><stop offset="1" stop-color="#2ea4c4" stop-opacity="0"/></radialGradient><pattern id="rock" width="155" height="121" patternUnits="userSpaceOnUse"><rect width="155" height="121" fill="#152c38"/><path d="M0 12L70 0L110 31L21 71Z M50 80L155 40L133 119L93 108Z" fill="#1a3441"/><path d="M0 100L144 34L155 49M133 119L78 81L52 120" stroke="#25424a" fill="none"/></pattern></defs><rect width="760" height="700" fill="url(#cave)"/>'
 const text=(x,y,t,c='#c3dce1',size=18,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-weight="650" fill="'+c+'" font-size="'+size+'" text-anchor="'+anchor+'">'+t+'</text>'
 const path=(d,c,w=2,extra='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+extra+'/>'
 svg+='<path fill="url(#rock)" stroke="#325360" stroke-width="3" d="M0 55L113 38L213 71L316 48L347 78L302 121L179 151L162 175L225 191L165 218L81 306L87 365L144 393L236 380L201 439L117 470L101 516L153 567L232 585L207 630L0 678Z M760 51L643 46L570 32L520 53L500 84L472 105L536 128L614 153L557 205L640 263L618 340L534 365L503 411L630 438L693 531L631 595L538 597L495 672L760 685Z M240 275L334 249L364 266L309 331L287 388L247 351Z M441 367L464 320L524 344L469 419Z"/>'
 for(let i=0;i<26;i++){let x=i*29,h=22+17*Math.sin(i*18);if(x>345&&x<480)continue;svg+='<path fill="#24424d" d="M'+x+' 55l11 '+h+' 13 -22Z"/>'}
 for(let [x,y] of [[159,355],[503,560],[346,468]]){
 svg+='<g transform="translate('+x+' '+y+')" fill="#456067" opacity=".54"><path d="M-35 0v-55h13V0H9v-48h12V0h20v9h-86v-9Z M-40 -57h63v10h-65Z"/><path d="M-35 -42h4v39h-4M10 -42h3v39h-3" fill="#a7a287"/></g>'}
 svg+='<path d="M0 646Q180 636 367 647T760 642V700H0Z" fill="#155568"/>'
 for(let i=0;i<42;i++)svg+=path('M'+(i*107%759)+' '+(651+i*29%46)+'h'+(6+i%29),'#328297',1.4)
 svg+='<rect width="70" height="700" fill="#071923" opacity=".87"/>'
 svg+=text(35,35,'DEPTH','#7db8c6',14)
 for(let i=0;i<=140;i+=20){let y=78+i*4.22;svg+=text(33,y+6,i,'#aac8d1',18)+path('M60 '+y+'H760','#a1dded',1,'opacity=".18" stroke-dasharray="3 8"')}
 if(fault==='zone'&&result.states[hit]?.ok){
 const h=sites[hit];svg+='<ellipse cx="'+h.x+'" cy="'+h.y+'" rx="'+11*p.hazard+'" ry="'+4.22*p.hazard+'" fill="#db6a6030" stroke="#ed8674" stroke-dasharray="7 5"/>'
 }
 const line=(a,b)=>'M'+a.x+' '+a.y+'L'+b.x+' '+b.y
 for(const r of result.rows){
 let a=sites[r.parent],b=sites[r.id],d=line(a,b),direct=r.radio&&!r.bridge&&!r.alt
 svg+=path(d,direct?'#60e1c6':'#da7a75',3,direct?'':'stroke-dasharray="5 8"')
 if(direct)svg+='<circle r="4" fill="#fffbc2"><animateMotion dur="3s" repeatCount="indefinite" path="'+d+'"/></circle>'
 if(r.bridge){
 let prev=result.states[r.parent],chain=[sites[prev.parent],...prev.pods,...r.pods,b]
 svg+=path('M'+chain.map(o=>o.x+' '+o.y).join('L'),'#dbacff',5,'stroke-dasharray="8 4"')
 }
 if(r.alt)svg+=path(line(sites[r.alt],b),'#ffca64',5,'stroke-dasharray="10 7"')
 }
 for(const r of result.rows.filter(a=>a.ok))for(const pod of r.pods){
 svg+='<g transform="translate('+pod.x+' '+pod.y+')"><path d="M0 -16 C12 -16 21 14 0 14 C-21 14 -12 -16 0 -16Z" fill="'+(pod.lost?'#952836':r.used?'#ebc9ff':'#4a3768')+'" stroke="#cd9ffa" stroke-width="2"/>'+text(0,6,pod.lost?'×':'ABC'[r.channel],r.used&&!pod.lost?'#24133a':'#fff',15)+'</g>'
 }
 if(!isRoot(selected)&&selected>1&&draft.parent!==undefined&&!result.states[selected]){
 const a=sites[draft.parent],b=sites[selected];svg+=path('M'+a.x+' '+a.y+'L'+b.x+' '+b.y,'#ffda88',2,'stroke-dasharray="5 6"')}
 for(const s of sites){
 if(s.i>8&&!result.dual)continue
 let {x,y,i}=s,st=result.states[i],sel=selected===i,col=!st?'#ffd075':st.radio?'#73edcf':'#ff9089'
 let left=[1,2,5,7,9,10].includes(i),tx=left?-34:34
 let title=isRoot(i)?number(i)+' · Camp':st?number(i)+' · '+(i===6?'Temple':s.name):s.name
 svg+='<g role="button" tabindex="0" aria-label="'+title+'" onclick="choose('+i+',true)" onkeydown="if(event.key===\'Enter\')choose('+i+',true)" class="target" transform="translate('+x+' '+y+')">'
 if(st)svg+='<circle r="79" fill="url(#glow)"/>'
 if(sel)svg+='<circle r="31" fill="none" stroke="#fff" stroke-width="2"/>'
 svg+='<path class="halo" d="M0 -25L23 -13V13L0 25L-23 13V-13Z" stroke="'+col+'" stroke-width="2.5" fill="#0a1c29" '+(st?'':'stroke-dasharray="6 4"')+'/>'
 if(!st)svg+=text(0,8,'+',col,27)
 else if(isRoot(i))svg+=path('M-16 4L-10 -11H16L10 4Z M0 4V13M-10 13H10M-14 -3H13M-2 -11L-7 4M7 -11L2 4',col)
 else if(!st.radio)svg+=text(0,8,'×',col,29)
 else{
 svg+=path('M-14 8L0 14L14 8M-14 2L0 8L14 2M-14 -4L0 2L14 -4L0 -10Z',isHQ(i)?'#ffcd68':col,3)
 if(isHQ(i))svg+=path('M-7 -12L-9 -17L0 -14L9 -17L7 -12','#ffd075',2)}
 let tw=title.length*9.7+10
 svg+='<rect x="'+(left?tx-tw+5:tx-5)+'" y="-16" width="'+tw+'" height="32" rx="6" fill="#061520" opacity=".9"/>'+text(tx,6,title,col,17,left?'end':'start')+'</g>'
 }
 $('map').innerHTML=svg
}
const limits={eggReserve:['Independent reserve per egg',0,100,1],reserve:['Landing reserve (%)',10,40,1],cool:['Cooling (min)',1,20,1],rate:['Charge (% per min)',.5,4,.1],spacing:['Min. egg spacing',3,18,1],overlap:['Channel overlap radius',0,50,1],hazard:['Collapse radius',1,60,1],windows:['Reserve test duration',1,10,1],supply:['Solar budget',0,5000,1],backup:['Backup battery',0,2000,1],parts:['Material stock',1,300,1],eff:['Wireless yield per hop (%)',1,100,1],range:['Radio reach',5,150,1],pack:['Local pack capacity',5,240,1],load:['Payload per trip',1,20,1],haul:['Flight cost per 10 units',.1,25,.1],kit:['Nest kit size',1,30,1]}
function fields(values){$('controls').innerHTML='<label class="field">Supply mode<select name="mode">'+['Lowest energy','Wireless only','Battery delivery'].map((t,i)=>'<option value="'+i+'" '+(values.mode===i?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+Object.entries(limits).map(([k,[label,min,max,step]])=>'<label class="field">'+label+'<input required name="'+k+'" type="number" value="'+values[k]+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>').join('')}
function tune(){fields(p);show('tuning')}
function defaults(){fields(params)}
$('form').onsubmit=e=>{e.preventDefault();save();for(let [k,v] of new FormData(e.target))p[k]=+v;$('tuning').close();refresh()}
function report(){return {version:5,storage:{readings:readings(result),...Object.fromEntries("decay testDraw retired service swapStock checks swaps missed exposed links falseReady".split(" ").map(k=>[k,result[k]]))},eggFreight:result.eggFreight,eggInitial:result.eggInitial,eggDraw:result.eggDraw,eggLost:result.eggLost,eggRemaining:result.eggRemaining,minutes:result.minutes,stops:result.stops,idea:$('idea').value,crewOrder:names,purposes:jobs,plan,assumptions:p,fault,hit,depth:result.live,delivered:result.data,energySpent:result.spent,referenceDepth:reference.live}}
function download(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(report(),null,2)],{type:'application/json'}));a.download='hive-experiment.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function issue(){window.open('https://github.com/Tybent18/distributed-drone-hive/issues/new?title=Depth%20Lab%20feedback&body='+encodeURIComponent(JSON.stringify(report(),null,2)),'_blank','noopener,noreferrer')}
$('rules').innerHTML='<p>Site coordinates determine vertical depth and slanted travel. Radio reach starts at the configured value, gains 4 for a Relay and 2 per extra Relay, plus 9 for a radio post. The weaker endpoint limits the link. Rock subtracts twice its rating.</p><p>Every kit, crew and egg travels from camp through each parent. Each drone costs one part, each egg two. A Retriever is required for onward freight. Repair bays double hauling capacity per turn. Crew activate after delivery. Construction ends before faults begin.</p><p>Camp pays for each flight, a local pack per nest (two at a depot), egg transport and commissioning. Eggs arrive precharged from separate inventory. Only communication links connect them to nests. No tether power flows to eggs. Storage losses and inspection costs apply when you advance years in Long missions. Each emergency dock allocation spends four egg units and each accepted bypass spends one per route egg per interval, even if the upstream route later fails. Lost reserves are unavailable. The model chooses the lower energy cost between carried packs and wireless supply with cumulative loss. Backup is spent after solar. The outage test uses the selected number of intervals. Local demand per interval is 12 plus 5 per drone. One egg has two emergency places. The shared relay policy sets its bypass capacity. Only the nearest pad per adjacent route is counted. No human or physical rescue travel is simulated.</p><p>A survey nest earns 2 per Scout, 3 per Mapper, 2 per imaging Worker and 1 per environmental Worker. Imaging earns 5 at the temple and environment earns 5 at the flood line. Up to two of each contribute. Other stations earn 75%, rounded down. These are illustrative scores. No real sensor data is collected.</p>'
startTour()
refresh()
