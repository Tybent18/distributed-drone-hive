const fleet=[
 ['Queen','Crown array','Coordinates one colony from its entrance hive. Neighboring Queens retain their own authority.','#ffbd4c'],
 ['Relay Handler','Twin antennas','Forwards messages to the next hop. Radio reach is separate from power delivery.','#59eee6'],
 ['Retriever Handler','Folding grippers','Carries modular hardware and dormant drones. Returns home between loads.','#ff9959'],
 ['Multifunction Handler','Service tool','Third entrance Handler. Supports coordination and assembly.','#a2ebff'],
 ['Scout','Wide optic','Surveys the next passage ahead of the colony.','#96f596'],
 ['Mapper','Depth scanner','Samples the shape of the passage for a future terrain model.','#5fbbff'],
 ['Imaging Worker','Camera gimbal','Collects visual records of surfaces and artifacts.','#ed9cff'],
 ['Environment Worker','Sampling probes','Surveys local environmental conditions.','#b1bcff'],
 ['Energy root','Solar wings','N0 collects energy and stores backup power under human supervision.','#ffd276'],
 ['Queen hive','Control array','N1 houses the Queen, three Handlers and selected Workers.','#ffc760'],
 ['Survey nest','Survey array','Expansion hive optimized for gathering information.','#69efce'],
 ['Power depot','Double battery','Holds an additional local energy pack for supply interruptions.','#b4f575'],
 ['Radio post','Relay mast','Extends the reach of the permanent link.','#69ccff'],
 ['Repair bay','Service arms','Doubles modeled freight throughput with paired load racks.','#ff955b'],
 ['Emergency egg','Twin refuge pads','Stationary relay with two emergency wireless charging places and its own stored energy. Never promoted to a permanent nest.','#d3a6ff'],
 ['Foundation','Leveling feet','Supports assembly on a selected site.','#97c6dc'],
 ['Frame','Folding truss','Locks into the base to support the upper deck.','#70ccef'],
 ['Battery pack','Power cassette','Delivers stored energy to a station.','#baf77b'],
 ['Dock','Charging contacts','Receives new drones before activation.','#4be8df'],
 ['Roof module','Equipment mount','Carries the mission payload and radio.','#ffa959'],
 ['Sealed swimmer','Twin pump jets','A submerged Scout concept with shrouded propulsion and stabilizing fins for flooded sites.','#52ebff']
]
function model(k){
 const c=fleet[k][3], pair=s=>s+'<g transform="scale(-1 1)">'+s+'</g>'
 const path=(d,f='#163049',w=2,stroke=c)=>'<path stroke="'+stroke+'" stroke-width="'+w+'" fill="'+f+'" d="'+d+'"/>'
 const dot=(x,y,r,f=c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="#091c2e" stroke-width="2"/>'
 const loop=(x,y,rx,ry)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="#122d42" stroke="'+c+'" stroke-width="3"/>'
 const foot=pair(path('M38 26L65 50H82L70 45L55 20','#344c61'))
 const deck=y=>'<g transform="translate(0 '+y+')">'+path('M-72 0V12L-34 31H34L72 12V0','#10263c')+path('M-72 0L-34 -20H34L72 0L34 20H-34Z','#33536a')+path('M-50 0L-25 -12H25L50 0L25 12H-25Z','#081e31',1)+pair(dot(42,14,3))+'</g>'
 const cell=path('M-20 -24H20L27 -15V12L20 22H-20L-27 12V-15Z','#1e3a4e')+[-12,0,12].map(y=>path('M-16 '+y+'h32','none',6)).join('')
 const antenna=pair(path('M12 -13L37 -52','none',4)+dot(37,-52,6))
 let s=''
 const honey=(x,y,r,f='#442710')=>'<g transform="translate('+x+' '+y+') scale('+r/10+')">'+path('M0 -11L10 -5V5L0 11L-10 5V-5Z',f,1.3,'#ffcb64')+'</g>'
 const gold='#ffc04a',ink='#101923',brass='#a45a13'
 if(k<8||k===20){
  const wing=path('M9 -8Q52 -70 92 -47C109 -25 61 2 9 5Z','#b4eaff88',2,'#c9f7ff')+path('M11 0L88 -43M38 -16L57 -45M52 -23L82 -16M27 -7L61 -8','none',1.1,'#e3faff')
  s=k===20?pair(path('M10 -15Q65 -36 72 21L38 8L23 45Z','#166b7c')+loop(48,0,14,25)+dot(48,1,9)+path('M30 22L55 48L41 25Z',c)):pair('<g transform="translate(0 12) scale(.83 -.73)">'+wing+'</g>'+wing)
  s+=pair(path('M13 -8L39 -24L50 -17M17 2L42 6L47 17M13 12L31 31L29 48','none',4,ink)+dot(40,6,3))
  s+=path('M0 71L-7 54H7Z',c,1)+path('M0 62Q-28 48 -19 14H19Q28 48 0 62Z',ink,2,gold)
  s+=path('M-20 23Q0 32 20 23V32Q0 41 -20 32ZM-17 40Q0 49 17 40L12 50Q0 55 -12 50Z',gold,1,brass)
  s+=loop(0,0,25,24)+honey(0,0,16,brass)+honey(0,0,9,c)+pair(path('M7 -33L18 -53L27 -58','none',3,gold)+dot(27,-58,4))
  s+=path('M-24 -35Q0 -62 24 -35L19 -18Q0 -10 -19 -18Z',gold,2,ink)+pair(loop(15,-31,10,13)+dot(16,-35,4,'#c8faff'))
  s+=[path('M-19 -42L-23 -64L-10 -53L0 -71L10 -53L23 -64L19 -42Z',brass)+dot(0,-53,6),pair(loop(32,-17,10,19)),pair(path('M24 0L44 20L38 50L19 59L28 42L31 25L17 14',brass)+dot(36,23,6)),pair(honey(28,11,10,c)),path('M-8 -44L0 -55L8 -44Z',c),loop(0,2,19,8)+path('M-36 24Q0 38 36 24','none'),dot(0,-6,14,ink)+dot(0,-6,9)+dot(-3,-9,3,'white'),pair(path('M15 15L22 55','none',3)+dot(22,55,6))][k===20?4:k]
 }else if(k===14){
  s=foot+deck(26)+path('M0 -65 C30 -65 66 33 0 42 C-66 33 -30 -65 0 -65Z','#281f3d',3,gold)+pair(path('M4 -60Q31 -27 24 16L8 32','none',4,gold)+honey(13,8,11,c))+honey(0,-20,14,brass)+dot(0,-20,6)
 }else if(k===17)s='<g transform="scale(1.85)">'+cell+'</g>'
 else{
  const frame=pair(path('M32 32V-14H46V32M32 24L-2 -10','none',5))
  s=foot+deck(22)
  if(k===16)s+=frame
  if(k===18)s+=pair(dot(24,21,11)+dot(24,21,5,'white'))
  if(k<14||k===19)s+=frame+deck(-14)
  s+=({8:pair(path('M18 -14L31 -52L96 -39L78 -2Z','#194573')+path('M24 -32L87 -21M54 -47L40 -10M73 -43L58 -7','none',1)),9:antenna+dot(0,-33,17),10:loop(0,-37,30,12)+dot(0,-37,8),11:pair('<g transform="translate(23 -31) scale(.75)">'+cell+'</g>'),12:antenna+path('M0 -15V-62','none',5)+dot(0,-62,6),13:pair(path('M48 -8L58 -42L26 -55L16 -44','none',8)+dot(58,-42,7))})[k]||''
 }
 if(k>=8&&k<14){
  s+=path('M-60 18L-52 -10L-30 -27H30L52 -10L60 18L34 40H-34Z','#452e18',3,gold)
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++)s+=honey(i*20,j*20-6+Math.abs(i)%2*10,10,j===0&&i===0?c:ink)
  s+=path('M-12 38V27Q0 10 12 27V38Z',ink,2,gold)
  s+=({9:antenna,10:loop(0,-32,26,9),11:pair(honey(21,-29,13,c)),12:antenna,13:pair(dot(51,-17,11))})[k]||''
 }else if(k>=15&&k<20)s+=honey(0,k===17?0:20,10,brass)
 return '<g stroke-linejoin="round" stroke-linecap="round">'+s+'</g>'
}
const drawings=fleet.map((_,k)=>model(k))
function icon(k){return '<svg viewBox="-110 -74 220 148" aria-hidden="true">'+drawings[k]+'</svg>'}
function catalog(k=0){
 $('collection').innerHTML=fleet.map(([name],i)=>'<button aria-pressed="'+(i===k)+'" onclick="catalog('+i+')">'+icon(i)+name+'</button>').join('')
 const [name,part,desc,tint]=fleet[k]
 $('specimen').innerHTML='<div class="eyebrow" style="color:'+tint+'">DH / '+String(k+1).padStart(2,'0')+' · '+part+'</div>'+icon(k)+'<h2>'+name+'</h2><p>'+desc+'</p>'
 if(!$('hangar').open){if($('theatre').open&&playing)toggleRoll();show('hangar')}
}
