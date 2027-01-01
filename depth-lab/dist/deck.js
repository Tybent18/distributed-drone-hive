function fullLabel(){
 document.querySelectorAll('.expand').forEach(b=>b.textContent=document.body.classList.contains('inField')?'Exit full screen':'Full screen')
}
async function expandLab(){
 const on=document.body.classList.toggle('inField')
 fitField();requestAnimationFrame(fitField)
 fullLabel()
 if(on){

  try{await document.documentElement.requestFullscreen()}catch{}
  if(!$('theatre').open)$('terrain').focus({preventScroll:true})
 }else if(document.fullscreenElement)await document.exitFullscreen()
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('inField');fullLabel()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement&&!document.querySelector('dialog[open]')){document.body.classList.remove('inField');fullLabel()}})
let clock=0,playing=false,last=0,frame,requests=[],pending=null,decisions={},expiry,deadline,span=0
const stamp=t=>Math.floor(t/60)+'h '+String(Math.floor(t%60)).padStart(2,'0')+'m'
const craft=(k,x,y,z=1,opacity=1)=>'<g transform="translate('+x+' '+y+') scale('+z+')" opacity="'+opacity+'">'+drawings[k]+'</g>'
function camera(e){
 const t=Math.min(1,(clock-e.start)/(e.end-e.start)),activate=e.phase==='Activation'
 const progress=t*t*(3-2*t),position=e.x+(e.y-e.x)*progress
 const x=107+546*position,y=155-66*Math.sin(Math.PI*position/e.fraction)
 const level=Math.round(e.level+(e.after-e.level)*t)
 const nest=i=>isRoot(i)?8:isHQ(i)?9:10+result.states[i].job
 const home=number(e.from),dest=number(e.to),goal=number(e.goal)
 const docked=['Cooling','Waiting for pad','Charging'].includes(e.phase)
 const loaded=!docked&&e.phase!=='Returning'&&!activate
 const label=activate?'Crew activation':docked?e.phase:e.phase+' · '+(e.kind==='Dormant'?'Dormant crew':e.kind==='Build'?'Hive parts':e.kind)
 const carrier=home+(isRoot(e.from)?' · Camp lift ':' · Retriever ')+e.drone?.split('-')[1]
 const energy=activate?e.items.length+' drones':level+'% · '+carrier
 const row=(items,a,b,size,opacity=1)=>items.map((k,i)=>craft(k,a+(i-(items.length-1)/2)*size*185,b,size,opacity)).join('')
 const built=result.flights.events.filter(o=>o.goal===e.goal&&o.phase==='Assembling'&&o.end<=clock).flatMap(o=>o.items)
 if(e.phase==='Assembling')built.push(...e.items.slice(0,Math.floor(t*e.items.length)))
 const full=built.length===result.states[e.goal].kit
 const target=!e.final&&!activate||full?craft(nest(e.to),653,201,.91):row(built.slice(-4),653,200,.21)
 let scene=activate?row(e.items,380,94,Math.min(.63,3.35/e.items.length),.35+t*.65):craft(2,x,y-20,.59)+
  (loaded?row(e.phase==='Assembling'?e.items.slice(Math.floor(t*e.items.length)):e.items,x,y+36,Math.min(.31,.95/e.items.length),e.kind==='Dormant'?.56:1):'')+
  '<rect x="'+(x-50)+'" y="'+(y-79)+'" width="100" height="8" fill="#152433"/><rect x="'+(x-50)+'" y="'+(y-79)+'" width="'+level+'" height="8" fill="'+(level<35?'#ffae60':'#70ead3')+'"/>'
 const desc=activate?'Docking verified · bringing crew online':docked?Math.ceil(e.end-clock)+' min remaining at '+home:loaded?e.items.map(k=>fleet[k][0]).join(' · '):'Empty return to '+home
 return '<div class="camera"><div class="row between"><b>'+label+'</b><small>'+energy+'</small></div><svg viewBox="0 0 760 275"><path d="M0 215L110 215 160 237 253 254 467 263 612 224 760 219V275H0" fill="#102434"/><path d="M107 155Q380 25 653 155" stroke="#79b7cb" stroke-width="2" stroke-dasharray="6 9" fill="none"/>'+craft(nest(e.from),107,201,.9)+target+scene+'<g fill="#b8ecf4" font-size="21" text-anchor="middle" font-family="monospace"><text x="107" y="265">'+home+'</text><text x="653" y="265">'+dest+'</text><text x="380" y="237">'+(activate?'ONLINE '+Math.floor(t*100)+'%':built.length+' / '+result.states[e.goal].kit+' parts at '+goal)+'</text></g></svg><div class="row between"><small>'+desc+'</small><small>T'+e.team+' · '+home+' → '+dest+' · Building '+goal+'</small></div></div>'
}
function scoutView(q){
 const yes=decisions[q.id]==='Approved',extra=yes?q.extra:0,elapsed=clock-q.ask
 const duration=(q.home+extra)/4
 if(elapsed>=duration){
  const landing=q.threshold-q.home-extra,rest=elapsed-duration
  return '<div class="camera"><div class="row between"><b>'+number(q.id)+' · Scout 1 docked</b><small>'+(rest<p.cool?'Cooling':'Charging')+' · '+Math.round(Math.min(90,landing+Math.max(0,rest-p.cool)*p.rate))+'%</small></div></div>'
 }
 const pos=elapsed<0?(clock-q.start)/(q.ask-q.start)*.72:elapsed<extra/8?.72+.28*elapsed/(extra/8):(yes?1:.72)*(duration-elapsed)/(duration-extra/8)
 return '<div class="camera"><div class="row between"><b>'+number(q.id)+' · Scout 1</b><small>'+(elapsed<0?'Surveying':pending===q?'Awaiting pilot':elapsed<extra/8?'Authorized extension':'Returning')+' · '+Math.round(q.threshold-4*elapsed)+'%</small></div><svg viewBox="0 0 760 116"><path d="M90 60H680" stroke="#70e6d7" stroke-dasharray="6 9"/>'+craft(isHQ(q.id)?9:10+result.states[q.id].job,83,63,.74)+craft(4,90+pos*590,51,.6)+'</svg></div>'
}
function scoutEnd(q){
 const extra=decisions[q.id]==='Approved'?q.extra:0
 return q.ask+(q.home+extra)/4+p.cool+(90-q.threshold+q.home+extra)/p.rate
}
function paint(){
 const f=result.flights
 span=Math.ceil(Math.max(f.end,...requests.map(scoutEnd)))
 $('seek').max=span
 $('seek').value=clock
 $('clockLive').textContent=stamp(clock)+' / '+stamp(span)
 $('roll').textContent=playing?'Pause':clock>=span?'Replay':'Play'
 $('roll').disabled=!!pending
 $('countLive').textContent=f.events.filter(e=>e.phase==='Charging'&&e.start<=clock).length+' freight stops · '+p.reserve+'% reserve'
 const nodeKey=result.rows.map(a=>clock>=f.ready[a.id]?1:0).join('')
 if($('progressNodes').dataset.key!==nodeKey)$('progressNodes').innerHTML=result.rows.map(a=>'<button '+(f.ready[a.id]==null?'disabled':'onclick="moveClock('+(f.ready[a.id]-2)+')"')+' class="'+(clock>=f.ready[a.id]?'active':'')+'">'+number(a.id)+' · '+(f.ready[a.id]==null?'Blocked':clock>=f.ready[a.id]?'Online':'Activation')+'</button>').join('')
 $('progressNodes').dataset.key=nodeKey
 let shots=f.events.filter(e=>clock>=e.start&&clock<e.end).map(camera)
 let scouts=requests.filter(q=>clock>=q.start&&clock<scoutEnd(q)).map(scoutView)
 $('feeds').innerHTML=[...scouts,...shots].join('')||'<p>'+(clock>=span?'Schedule complete. Return to the map for post-build failures.':'Waiting for the next dispatch.')+'</p>'
 $('crewlog').innerHTML=requests.filter(q=>q.ask<=clock&&decisions[q.id]).map(q=>'<p>'+number(q.id)+' · '+decisions[q.id]+' · projected landing '+(decisions[q.id]==='Approved'?q.landing:q.threshold-q.home)+'%</p>').join('')||'No pilot decisions yet.'
}
function askPilot(q){
 pending=q;playing=false
 const safe=q.landing>=p.reserve
 $('pilot').hidden=false
 $('pilot').innerHTML='<strong>Co-decision · '+number(q.id)+' Scout 1 requests an extension</strong><p>“I’ve reached '+q.threshold+'%. May I survey one more section?”</p><p>Return now at '+(q.threshold-q.home)+'% landing charge. One extra section costs '+q.extra+' points and lands at '+q.landing+'%. Protected reserve is '+p.reserve+'%.</p><p>'+(safe?'Approval applies to this leg only.':'Extension blocked by landing reserve.')+' Automatic recall in <b id="remain">30</b>s.</p><button class="go" onclick="decide(false)">Recall Scout</button> <button '+(safe?'':'disabled')+' onclick="decide(true)">Approve one leg</button>'
 deadline=performance.now()+30000
 expiry=setInterval(()=>{let s=Math.ceil((deadline-performance.now())/1000);if(s<=0)decide(false,'Timeout recall');else $('remain').textContent=s},250)
 paint();$('pilot').scrollIntoView({block:'nearest'})
}
function clearPilot(){clearInterval(expiry);pending=null;$('pilot').hidden=true}
function decide(yes,msg){
 if(!pending||yes&&pending.landing<p.reserve)return
 if(performance.now()>=deadline){yes=false;msg='Timeout recall'}
 decisions[pending.id]=msg||(yes?'Approved':'Recalled')
 clearPilot();play()
}
function moveClock(t){
 clearPilot();playing=false;clock=t
 for(const q of requests){
  if(q.ask>=clock)delete decisions[q.id]
  else if(!decisions[q.id])decisions[q.id]='Skipped · recall'
 }
 const q=requests.find(q=>Math.abs(q.ask-t)<.00001)
 if(q)askPilot(q);else paint()
}
function tick(now){
 if(!playing)return
 if(now-last<32){frame=requestAnimationFrame(tick);return}
 const next=Math.min(span,clock+Math.min(.18,(now-last)/1000)*+$('speed').value)
 last=now
 const q=requests.find(q=>!decisions[q.id]&&q.ask>=clock&&q.ask<=next)
 if(q){clock=q.ask;askPilot(q);return}
 clock=next
 if(clock>=span)playing=false
 paint();if(playing)frame=requestAnimationFrame(tick)
}
function play(){cancelAnimationFrame(frame);playing=true;last=performance.now();paint();frame=requestAnimationFrame(tick)}
function toggleRoll(){if(playing){playing=false;paint()}else{if(clock>=span)moveClock(0);play()}}
function watchBuild(){
 decisions={}
 const f=result.flights
 if(!f.end)return say(plan.length?'No feasible flight. Check the selected route and reserve.':'Deploy an entrance first.')
 requests=probes(result,p).sort((a,b)=>a.ask-b.ask)
 span=Math.ceil(Math.max(f.end,...requests.map(q=>q.end)))
 $('seek').max=span
 const options=requests.map(q=>[q.ask,'Pilot decision · '+number(q.id)])
 for(const phase of ['Assembling','Docking','Charging','Handoff','Cooling','Returning']){
  const e=f.events.find(e=>e.phase===phase&&(phase!=='Handoff'||e.kind==='Dormant'))
  if(e)options.push([e.start,phase==='Handoff'?'Dormant handoff':phase])
 }
 $('marker').innerHTML='<option value="">Jump to event</option>'+options.map(([time,label])=>'<option value="'+time+'">'+label+' · '+stamp(time)+'</option>').join('')
 $('batteryHelp').textContent='Each carrier checks the full round trip plus '+p.reserve+'% reserve. If short, it stays home. At or below '+(p.reserve+5)+'% on landing it immediately cools for '+p.cool+' min, then charges at '+p.rate+' percentage points/min to 90%. Scout 1 at each staffed nest flies one optional probe. Its soft limit includes return cost and ten points of margin. It recharges on a dedicated Scout dock. The optional probe changes the viewer clock and decision log only.'
 $('flightHint').textContent='Tap a station to see activation. Jump to a pilot decision to try a Scout extension. Seeking past a decision defaults to recall. '+(f.blocked.length?'Flight schedule blocked at '+f.blocked.map(i=>number(i)).join(', ')+'. Map still shows coarse estimates.':'')
 delete $('progressNodes').dataset.key;show('theatre');moveClock(0);play()
}
$('theatre').onclose=()=>{playing=false;clearPilot();cancelAnimationFrame(frame)}
$('hangar').addEventListener('close',()=>{if($('theatre').open)paint()})

// Track the visible screen when phone chrome moves or orientation changes.
function fitField(){
 const v=window.visualViewport,style=$('world').style
 for(const [key,value] of Object.entries({w:v?.width||innerWidth,h:v?.height||innerHeight,x:v?.offsetLeft||0,y:v?.offsetTop||0}))
  style.setProperty('--view-'+key,value+'px')
}
window.visualViewport?.addEventListener('resize',fitField)
window.visualViewport?.addEventListener('scroll',fitField)
window.addEventListener('resize',fitField)
document.addEventListener('fullscreenchange',fitField)
fitField()
