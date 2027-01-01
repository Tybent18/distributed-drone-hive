const cases=[
 ['The fork','Break N2, then give West gallery a different channel. Can both branches report?'],
 ['First bridge','Break N2. Remove the East vault egg to test what protects the link.'],
 ['Shared airspace','N2 is down. Change the West channel or use time slots. Compare delivered points.'],
 ['Two crews','Switch between one crew and two. Check the timeline for delays at camp.'],
 ['Shared collapse','A local collapse also hits nearby eggs. Try a smaller collapse radius and different channels.'],
 ['Independent entrances','Camp B has its own Queen and budget. Toggle neighbor assistance to see whether its radio can help A.'],
 ['Reserve endurance','The supply route is cut. Change the reserve test duration or add a power depot.'],
 ['Long passage','Inspect the Shaft. Try up to three separated eggs on a single link, then compare the parts and energy bill.'],
 ['Crowded refuge','A larger crew lost its home. Check how many drones lack a pad. Extra eggs farther down a route cannot all dock this crew.'],
 ['No reserves','A cheaper build leaves both branches exposed. Restore one egg on each side of N2.'],
 ['Two stations lost','A failed parent and its children cannot forward messages. Try changing which station fails.'],
 ['Beyond the temple','Test the deepest route. Try lowering the energy budget, or fly in a smaller crew.']
]
let scenario=0
function fork(){return [...initial(),station(4,2)]}
function preset(i){
 save();scenario=i;plan=fork();p={...params};fault='normal';hit=2;selected=4
 switch(i){
 case 1:plan=initial();selected=3;break
 case 2:fault='break';break
 case 3:plan.push(station(5,3),station(7,4));p.supply=1480;p.range=46;break
 case 4:fault='zone';p.hazard=17;break
 case 5:plan=[station(1,0),station(2,1),station(10,9),station(3,10),station(4,2)];fault='signal';p.assist=1;selected=4;break
 case 6:fault='cut';hit=3;selected=3;p.windows=3;break
 case 7:plan=[station(1,0),station(2,1),station(5,2)];plan[2].pods=2;p.range=56;selected=5;break
 case 8:fault='break';plan[1].crew=[1,2,2,2,1,1];selected=2;break
 case 9:fault='break';plan.forEach(n=>n.egg=false);break
 case 10:plan.push(station(5,3));p.supply=1230;fault='cascade';break
 case 11:plan=[...initial(),station(5,3),station(6,5),station(8,6)];p.supply=1750;p.parts=95;selected=8;plan[4].crew[4]=1;plan[5].crew[5]=1;break
 }
 refresh()
}
function setting(k,v){save();p[k]=Number(v);refresh()}
function setBand(){
 if(!draft.egg)return
 draft.channel=+document.getElementById('band').value;inspect()
}
function switchCamp(){
 if(plan.some(n=>n.id===10)){choose(10,true);return}
 save();plan.push(station(10,9));selected=10;refresh()
}
function summary(r){
 let lines=[],lost=r.rows.filter(a=>a.failed),target=r.states[hit]
 if(fault==='normal')lines.push('No fault injected.')
 else if(fault==='solar')lines.push('Solar supply interrupted. Each camp draws on its own backup before local storage.')
 else if(!target?.ok)lines.push('Fault target was never built.')
 else if(fault==='signal')lines.push(number(hit)+' missed its heartbeat. Investigate before treating it as physical damage.')
 else if(fault==='cut')lines.push('The route to '+number(hit)+' lost supply and radio. Test reserves and lateral links.')
 else if(fault==='egg')lines.push(target.pods.length?'First egg on the '+number(hit)+' link unavailable. Permanent links still operate.':'This route has no eggs to lose.')
 if(lost.length)lines.push(lost.map(a=>number(a.id)).join(', ')+' lost. '+r.refuge+' egg spaces assigned, '+r.exposed+' drones without egg shelter.')
 const damaged=r.rows.flatMap(a=>a.pods).filter(p=>p.lost).length
 if(fault==='zone')lines.push(damaged+' eggs caught in the same collapse, regardless of channel.')
 for(const a of r.rows){
  if(!a.ok){lines.push(number(a.id)+' unbuilt. '+a.why);continue}
  if(a.failed)continue
  let note=a.alt?'data rerouted through '+number(a.alt):a.bridge?'egg bridge'+(a.slotted?' on time slots':''):a.radio?'':a.block
  if(a.reserve)note+=(note?' · ':'')+'local battery'
  if(note)lines.push(number(a.id)+' · '+note+'.')
 }
 if(r.links)lines.push('Bridges carry messages only. They do not restore power.')
 if(r.dual)lines.push('Two independent camp budgets. Assistance shares data only.')
 return lines.join(' ')
}
function insight(){
 const r=result,other=run(plan,{...p,parallel:0},fault,hit)
 const diff=other.time-r.time
 $('preset').value=scenario
 $('mission').textContent=scenario<0?'Build the entrance first. Select a deeper chamber and choose its parent.':cases[scenario][1]
 $('teams').value=p.parallel?p.teams:1
 $('sharing').value=p.sharing
 $('priority').value=p.priority
 $('assist').checked=!!p.assist
 $('tie').checked=!!p.tie
 $('camp').textContent=r.dual?'Inspect B1':'Add Camp B'
 const risks=[]
 if(fault==='normal')for(const a of r.rows.filter(x=>x.ok)){
  const branches=r.rows.filter(b=>b.parent===a.id&&b.radio)
  if(branches.length<2)continue
  const test=run(plan,p,'break',a.id)
  const lost=branches.filter(b=>!test.states[b.id].radio)
  const collapse=run(plan,p,'zone',a.id)
  const broken=branches.filter(b=>!collapse.states[b.id].radio)
  let note='If '+number(a.id)+' fails, '+(branches.length-lost.length)+' of '+branches.length+' branches can report.'
  if(lost.length)note+=' '+sites[lost[0].id].name+' — '+test.states[lost[0].id].block+'.'
  if(broken.length>lost.length)note+=' A nearby collapse cuts off '+broken.length+' branches even with the current radio plan.'
  risks.push(note)
 }
 $('status').textContent=[summary(r),...risks].join(' ')
 $('clock').textContent=r.time+' turns'
 $('delta').textContent=diff>0?diff+' turns saved vs. one crew':diff<0?-diff+' extra turns vs. one crew':'Same time as one crew'
 $('timeline').innerHTML=r.rows.filter(a=>a.ok).map(a=>'<div class="lane"><b>'+number(a.id)+'</b><div><i style="left:'+100*a.start/r.time+'%;width:'+100*a.days/r.time+'%;background:var(--team'+a.team+')"></i>'+a.stages.filter((s,i)=>s.start>(i?a.stages[i-1].start+a.stages[i-1].turns:a.start)).map((s,i,all)=>{let j=a.stages.indexOf(s),start=j?a.stages[j-1].start+a.stages[j-1].turns:a.start;return '<em style="left:'+100*start/r.time+'%;width:'+100*(s.start-start)/r.time+'%"></em>'}).join('')+'</div><span>T'+a.team+' · '+a.start+'–'+a.finish+'</span></div>').join('')||'Build a station to begin.'
 $('traffic').textContent=r.warnings.join(' ')||'No crew waited for another shipment.'
 $('quick').innerHTML='<b>'+r.online+' / '+plan.length+' online</b><span>'+r.links+(r.links===1?' bypass':' bypasses')+'</span><span>'+r.data+' pts delivered</span><span>'+r.exposed+' without egg shelter</span>'
}
function teamChange(v){save();p.teams=+v;p.parallel=+(p.teams>1);refresh()}
const steps=[
 ['Explore a site','Choose a location and open Full screen. Tap to travel, drag to orbit or use Move parts to test a relay. Site notes explain the evidence and assumptions.','world'],
 ['Pick an experiment','Start with The fork. Two passages share N2. The short prompt suggests one change to try.','experiment'],
 ['Build your colony','Tap a hexagon to edit a crew or a plus to add a nest. Apply changes in the crew panel. Watch deployment follows each delivery. Parts hangar explains the hardware.','map'],
 ['Put it under stress','Try Break N2. Look for a purple bypass or a warning about overlapping channels. Restore clears the fault.','stress'],
 ['Compare the tradeoffs','Check the timeline for shared cargo delays. The table replays your route with a standard crew. Change one setting and see what improves.','analysis']
]
let page=0
function tour(i=0){
 page=i
 if(i>=steps.length)return finishTour()
 const [title,body,id]=steps[i]
 const target=$(id)
 document.querySelectorAll('.lit').forEach(a=>a.classList.remove('lit'))
 target.classList.add('lit')
 $('tourCount').textContent='Quick tour   '+(i+1)+' / '+steps.length
 $('tourTitle').textContent=title;$('tourBody').textContent=body
 $('tourNext').textContent=i===steps.length-1?'Start playing':'Next'
 $('tourBack').hidden=i===0
 document.querySelectorAll('header,main').forEach(el=>el.inert=true)
 $('tour').hidden=false
 target.scrollIntoView({block:'center'})
 $('tourNext').focus({preventScroll:true})
}
function finishTour(){
 document.querySelectorAll('header,main').forEach(el=>el.inert=false)
 $('tour').hidden=true
 document.querySelectorAll('.lit').forEach(a=>a.classList.remove('lit'))
 try{localStorage.setItem('hive-tour-v3','done')}catch{}
 $('preset').focus({preventScroll:true})
 window.scrollTo(0,0)
}
function startTour(){
 $('preset').innerHTML='<option value="-1" disabled>Custom build</option>'+cases.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('tour').hidden)finishTour()})
 try{if(localStorage.getItem('hive-tour-v3'))return}catch{}
 requestAnimationFrame(()=>tour())
}
