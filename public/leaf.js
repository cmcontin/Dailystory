const costs=[[0,0],[1,30],[1,35],[1,40],[2,45],[2,50],[2,55],[3,60],[3,65],[10,200],[3,80],[3,90],[4,100],[4,110],[4,120],[4,130],[4,140],[4,150],[5,160],[15,350],[5,170],[5,180],[5,190],[5,200],[5,210],[6,220],[6,230],[6,240],[7,250],[20,500],[5,100],[1,30],[1,35],[1,40],[2,45],[2,50],[2,55],[3,60],[3,65],[10,200],[3,80],[3,90],[4,100],[4,110],[4,120],[4,130],[4,140],[4,150],[5,160],[15,350],[5,170],[5,180],[5,190],[5,200],[5,210],[6,220],[6,230],[6,240],[7,250],[20,500],[7,140],[1,21],[1,26],[1,30],[1,34],[2,38],[2,43],[2,47],[2,51],[8,142],[2,62],[2,69],[3,77],[3,83],[3,91],[3,98],[3,105],[3,112],[3,120],[12,252],[4,128],[4,136],[4,145],[4,152],[4,161],[4,168],[5,177],[5,184],[5,193],[14,357],[3,50],[1,15],[1,18],[1,20],[1,23],[1,25],[1,28],[2,30],[2,33],[5,100],[2,40],[2,45],[2,50],[2,55],[2,60],[2,65],[2,70],[2,75],[3,80],[8,175],[3,85],[3,90],[3,95],[3,100],[3,105],[3,110],[3,115],[3,120],[4,125],[10,250],[4,75],[1,23],[1,27],[1,30],[2,34],[2,38],[2,42],[3,45],[3,49],[8,150],[3,60],[3,68],[3,75],[3,83],[3,90],[3,98],[3,105],[3,113],[4,120],[12,263],[4,128],[4,135],[4,143],[4,150],[4,158],[5,165],[5,173],[5,180],[6,188],[15,375],[7,125],[2,38],[2,44],[2,50],[3,57],[3,63],[3,69],[5,75],[5,82],[14,300],[5,110],[5,124],[6,138],[6,152],[6,165],[6,179],[6,193],[6,207],[7,220],[17,525],[7,234],[7,248],[7,262],[7,275],[7,289],[9,303],[9,317],[9,330],[10,344],[20,750],[4,90],[1,25],[1,30],[1,35],[2,40],[2,45],[2,50],[3,55],[3,60],[9,180],[3,73],[3,81],[3,90],[3,98],[4,107],[4,115],[4,124],[4,132],[4,141],[14,315],[4,151],[5,160],[5,170],[5,179],[5,189],[5,198],[5,208],[5,217],[6,227],[18,450]]
;(()=>{
let day=86400000,iso=n=>new Date(n*day).toISOString().slice(0,10),num=s=>Date.parse(s)/day,t=Math.floor(Date.now()/day),week=t-(t+4)%7,fmt=n=>n==null?'—':new Date(n*day).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}),root=document.querySelector('#root'),classes=['Night Lord','Hero','Shadower','Kanna','Ren','BowMaster','Paladin'],skills=['Origin','Ascent','Mastery I','Mastery II','Mastery III','Mastery IV','Boost I','Boost II','Boost III','Boost IV','Sol Janus','Sol Hecate','Skill III','Common III','HEXA Stat I','HEXA Stat II','HEXA Stat III'],types=[0,1,3,3,3,3,4,4,4,4,5,5,2,6],dungeons=['None','High Mountain','Angler Company','Nightmare Paradise'],tabs=['Overview','','','','Characters','Skill library'],esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let data=JSON.parse(localStorage.hexaleaf||'{}'),c=0,p=4,w=week,h=t+90,a,cloud=false,pending=Promise.resolve()
function save(){
if(!cloud)localStorage.hexaleaf=JSON.stringify(data)
else{let body=JSON.stringify(data);pending=pending.then(async()=>{if(!(await fetch('/save',{method:'POST',headers:{'Content-Type':'application/json'},body})).ok)throw Error()}).catch(()=>alert('Cloud save failed. Retry before closing.'))}
render()}
function limit(x=a){
const level=x.ranking?.level
return level?level>=290?30:level>=275?25:20:[20,25,30].includes(x.limit)?x.limit:30
}
function balance(rows,max=limit()){return rows.reduce((v,x)=>Math.max(0,Math.min(max,v+x.e)),0)}
function claimed(n){return data.roster.find(x=>x.over[n+'_0']?.state==='Completed')}
// Existing trackers retain their confirmed history before the rollout week.
const rollout=num('2026-12-13')
function routine(x){return {q:x.q,d:x.d,e:x.e,f:x.f}}
function schedule(x){
if(!x.rules)x.rules=x.calculatorReady?[{from:Math.max(rollout,x.start),...routine(x)}]:[]
}
// Reconcile the confirmed opening balance only for the affected rollout save.
function reconcileOpening(){
if(a.job!==2||a.name.toLowerCase()!=='vermiii0n'||!a.calculatorReady||a.start>rollout)return
if([0,1].some(i=>a.over[rollout+'_'+i]))return
const pair=events(rollout)
if(!pair.every(x=>x.state==='Automatic')||pair[1].e!==2||pair[1].f!==80)return
const rows=a.log.filter(x=>x.date<rollout+7).sort((x,y)=>x.date-y.date||(x.order||0)-(y.order||0))
let fragments=0,erda=0,matched=false
for(const row of rows){
 fragments+=row.f
 erda=Math.max(0,Math.min(limit(),erda+row.e))
 if(row.adjust)matched=false
 if(erda===5&&fragments===443)matched=true
}
if(matched)for(const x of pair)a.over[rollout+'_'+x.i]={...x,state:'Completed',included:true,e:0,f:0}
}
function storeRoutine(){
schedule(a)
a.rules=a.rules.filter(x=>x.from<week)
a.rules.push({from:week,...routine(a)})
}
function events(n){
const rule=a.rules?.findLast(x=>x.from<=n)
return [0,1].map(i=>{
const override=a.over[n+'_'+i]
if(override&&!override.once)return override
const r=i&&override?.once?override:rule
const active=r&&(i?r.d:r.q&&!claimed(n))
const date=Math.max(n+4,a.autoStart||0)
return {name:i?dungeons[r?.d||0]:'5K Monster Quest',e:i?r?.e||0:9,f:i?r?.f||0:90,state:!active?'Off':date<=t?'Automatic':'Planned',date,i,n,order:a.autoStart===date?a.autoOrder||0:0}
})}
function markIncluded(i){
if(!i&&(!a.q||claimed(week)))return
if(i&&!a.d)return
a.over[week+'_'+i]={...events(week)[i],state:'Completed',included:true,reward:i?[a.e,a.f]:[9,90],date:t,e:0,f:0}
}
function ledger(){
let list=[...a.log]
for(let n=Math.min(a.start,week);n<=t+7300;n+=7)for(let x of events(n))if(x.included||x.state==='Completed'||x.state==='Automatic'||(x.state==='Planned'&&n>=week))list.push({...x,date:x.state==='Planned'?Math.max(t,x.date):x.date})
return list.sort((x,y)=>x.date-y.date||(x.order||0)-(y.order||0))}
// PLUMBOT GMS v.273, Heroic 270+, Silent Void ~12s. Farming tiles excluded.
const shadowerGuide=`H1 S1 M1 A1 M2 A2 M3 A3 M4 W1 E1 A4 C1 M5 A5
M6 A6 M7 A7 C2 M8 A8 M9 A9 C3 T1 I20 C4 B1 C6
F1 S2 C8 J20 S3 C9 S5 K20 S6 D1 S7 E2 M19 S8 A19
E3 S9 T2 E4 B2 T3 E5 T4 E6 B3 D2 F2 E7 W2 H2
M29 T5 A29 B4 V5 E8 D3 C19 V6 T6 F3 H3 B5 E10 W3
V7 T7 F4 D4 M30 B6 H4 T8 V8 W4 E11 D5 F5 A30 B7
V9 T10 H5 B8 D6 W5 F6 E12 H6 B10 D7 F7 E13 T11 W6
H7 F8 D8 S19 C29 E14 W7 H8 T12 D9 F10 B11 E15 H10 W8
T13 E16 V14 B12 W9 V15 T14 H11 E17 F11 B13 V16 E18 T15 C30
H12 V17 E21 F12 B14 E22 T16 V18 E23 H13 B15 T17 V19 F13 E25
T18 D14 S29 B16 H14 F14 E26 T20 D15 B17 E27 H15 F15 T21 E28
D16 B18 E30 T22 H16 V25 F16 B20 D17 V26 T23 H17 F17 V27 B21
T24 D18 V28 H18 B22 T25 F18 D20 V29 D21 S30 T26 B23 H20 F20
H21 D22 T27 B24 T28 H22 D23 F21 B25 T30 D24 H23 F22 B26 D25
H24 B27 F23 D26 B28 H25 F24 D27 B30 H26 F25 D28 H27 F26 D30
H28 W19 F27 H30 F30 V30 W30 R30`.split(/\s+/).map(x=>['HDAMCSRTBF_EVW IJK'.replace(' ','').indexOf(x[0]),Number(x.slice(1))])
const cap=i=>i>=14?20:30
function price(i,l){
if(i<14)return settings.costs[30*types[i]+l]
return [l?0:[5,10,15][i-14],14+(l?0:[10,200,350][i-14])]
}

let editingMatrix=null
function forecast(list,plan){
let e=0,f=0,l=[...a.l],by,dates=[],leftovers=[],immediate=[],k=0
for(let x of [{initial:true,date:t,e:balance(list.filter(x=>x.date<=t&&x.state!=="Planned")),f:list.filter(x=>x.date<=t&&x.state!=="Planned").reduce((s,x)=>s+x.f,0)},...list.filter(x=>x.date>t||x.state==="Planned"),{date:h,state:'check',e:0,f:0}].sort((x,y)=>x.date-y.date)){
if(x.state==='check'){by=[...l];continue}
e=Math.min(limit(),e+x.e);f+=x.f
while(k<plan.length){
let [i,g]=plan[k]
if(l[i]>=g){leftovers.push([e,f]);immediate.push(!!x.initial);dates.push(Math.max(t,x.date));k++;continue}
let [u,v]=price(i,l[i])
if(e<u||f<v)break
e-=u;f-=v;l[i]++
}}
return {by,dates,leftovers,immediate}}
const btn=(s,act,cl='')=>'<button class="'+cl+'" onclick="leaf('+act+')" type="button">'+s+'</button>',sel=(arr,v,act)=>'<select aria-label="Selection" onchange="'+act+'">'+arr.map((x,i)=>'<option value="'+i+'" '+(v==i?'selected':'')+'>'+x+'</option>').join('')+'</select>',field=(s,k,v,type='number',max=999999)=>'<label>'+s+'<input required name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+(type==='number'?'min="0" max="'+max+'"':'')+'></label>'
function modal(title,html,fn){
let d=document.querySelector('dialog');d.innerHTML='<form><h2>'+title+'</h2>'+html+'<button class="cta">Save</button><button type="button" onclick="this.closest(\'dialog\').close()">Cancel</button></form>';d.querySelector('form').onsubmit=e=>{e.preventDefault();fn(Object.fromEntries(new FormData(e.target)))};if(d.querySelector("[name=name]")?.value==="Balance Adjustment")d.querySelectorAll("input[type=number]").forEach(x=>x.min=-999999);d.showModal()}
let playerView=localStorage.leafView==="player",admin=false,paths={},editing=2,problem=''
let settings={jobs:classes.map((name,i)=>({name,icon:['✧','⚔','🗡','🪭','🌸','🏹','🛡'][i],enabled:i!==0,icons:['✦','✧','❖','◈','✥','✤','⚡','☄','✺','✷','☀','☾']})),rewards:[[0,0],[1,50],[1,65],[2,80]],costs}
function tick(){
if(t!==Math.floor(Date.now()/day)&&!document.querySelector('dialog[open],form:focus-within')){t=Math.floor(Date.now()/day);const newWeek=t-(t+4)%7;if(w===week)w=newWeek;week=newWeek;render();return}
const x=document.querySelector('#resets');if(!x)return
let now=Date.now(),next=Math.floor(now/day)+1
const left=end=>{let s=Math.ceil((end*day-now)/1000);return (s>=86400?Math.floor(s/86400)+'d ':'')+[Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')}
x.innerHTML=[['Daily Reset',next,'Every day'],['Weekly Event Reset',next+(13-next%7)%7,'Wed'],['Weekly Boss Reset',next+(7-next%7)%7,'Thu']].map(([name,end,when])=>'<span><b>'+name+'</b> '+left(end)+'<small>'+when+' · 00:00 UTC</small></span>').join('')
}
setInterval(tick,1000)
function card(a){
const cv=document.createElement('canvas');cv.width=1200;cv.height=960
const ctx=cv.getContext('2d'),bg=ctx.createLinearGradient(0,0,1200,960)
bg.addColorStop(0,'#30244f');bg.addColorStop(1,'#10121b');ctx.fillStyle=bg;ctx.fillRect(0,0,1200,960)
function label(s,x,y,size,col='#ffffff',width=1040){ctx.font='bold '+size+'px system-ui';ctx.fillStyle=col;ctx.fillText(s,x,y,width)}
label('✦  Dailystory     /     GMS HEROIC',60,80,29,'#cdb7ff')
label(a.name,60,170,66);label(settings.jobs[a.job].name+'    ·    HEXA progression    ·    '+iso(t),60,230,32,'#77e4de')
skills.filter(x=>x!=='Sol Janus').forEach((s,index)=>{let i=skills.indexOf(s);let x=60+index%2*560,y=289+Math.floor(index/2)*74;label(s,x,y,28);label(a.l[i]+' / '+cap(i),x+360,y,26,'#d6c5ff');ctx.fillStyle='#494563';ctx.fillRect(x,y+22,470,12);ctx.fillStyle='#bb9eff';ctx.fillRect(x,y+22,470*a.l[i]/cap(i),12)})
label('Dailystory by Vermili0n',60,910,24,'#b8b4d8')
let link=document.createElement('a');link.download='Dailystory-'+iso(t)+'.png';link.href=cv.toDataURL();link.click()
}
async function publish(next){
try{if(!(await fetch('/plans',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:'settings',path:next})})).ok)throw Error()
settings=next;render()}catch{alert('Settings could not be published. Check your entries and try again.')}}

function fresh(name,job){return {name,job,l:skills.map((_,i)=>i?0:1),g:skills.map(()=>10),q:false,d:0,e:0,f:0,start:week,over:{},log:[]}}
// GMS Kanna artwork differs from the first wiki image in several node groups.
const kannaArt={"https://media.maplestorywiki.net/yetidb/Skill_Summon_Oni.png": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAJ2SURBVFhHvZcNkYQwDIWxcBbWAhbOwlrAwlrAAhawUAtYwAIWevNyeSFNu/zM3N6bydB2gfe1TcNd15XK/xRN5bxt7ViWnOe5GdswHEZ6PKpoQexGiHHMr677WESIyvyJsQ8qQuwA3jylvIxTnobhN7ouby7Q92Pst8YHjW99dxsgzjylt+aMVa9LMKWxBzsFiMtusw8vzsPDzCFccY/0kZQNUIIA4jIAZx/NEd4ckdQcVw8Z24C4BsDlD7MQo/QtIW2FYFuE46mg3lxgxlFuAcDW9w5gWQqA1vLTxCCkk3KephJCVyKaC8A2vAGY5yL735mL1rXsT5NCpX0MQj/kBHUMwP3nQ7qU3GeRzlLG1tWeq5RSZQ6dAsgWeICw77bM1DzbNviI5myfAsRt8BDMfMq3RSmV5tj3bT9N0C0AP6NobP2wNfIKB8FAwYKOAZA8ClAllsrDEKRaiW2oIHwdKADw2YynQMpmALDE03ExdYVJJMavKg9YrqFDACTgq+8FAOG3AEdOguaaE7sx7ns1l57fhFsAuDIRubcQ29HcEq3/suDSXwbA8sIYwePoa8HvFrgjSSCtfGLMUkwQ/e0yAALmCHuZqwVmrqWVUIV5eM4ATwEcBGJ9Pss8UOM4ZhBqFmvHPQAIJdaBmNTczNx2+C0qfsNKEar1OW4CtERzzqZVph2ImbMMvwNApwTw5z9ZObXZhT84OOYhCjVK8QkABIjdHLnAlzCjDcCtiJ+1yMHfBNA8CLlA8+qL6UAk6dQ4msOH/7CcA0CEiEm5rgLhV4Rg6Ps8aJlfB/gjRXMPUEB8Ko7MC4g7gWJyFPF+Rsuc4o+fDtMP7AGTyfA1cKAAAAAASUVORK5CYII=", "https://media.maplestorywiki.net/yetidb/Skill_Summon_Orochi.png": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAHsSURBVFhHvZeBkYJADEVpwRZs4VqgBVqwBVugBVugBVvYFmzBFvYmK3/5GxIIznGZySgH7nvJBvS6ro38T2lGfuds5iM/3RzyuJndq1+nIVFAU04lb/LB8XpeKok1fLjkM0NLVAGG36exZn8f8s+tr9m9j+Vl+qSwXAEPboFlMfytLKyhaS0KCVcgAkcV5TgZYEtCICQRFvDgZsVeGhIhgSicu4VcSaBjswQErvm2CMj9DAEeOA8u10hiQBGmhGwVHkARgT04zkMCYATEdBewziEBC46WMpwFIKEF5DNhAVRfRd59Tq/UAFApgkX+RICrn9LUCHDIObwK+PlKi8B8q6KrIQFUX07Ok4495MoFJK8ChgSfr+uQgAiFBPQcsAAC7YYEBHgAWaC89wTK16YSqK8E1wMn7yGF82g/4JglHB8S4OoZJhVbcB5aq/1fC3B1svcYtD04ZonPhQTqvW+0H4MWhUvW9aICWkILMBx7HoF/JYAKv4U3AvSDxBWw2qnhXFEYrgSar+OmA2pothKQCtuBuwLlgDswX+yJaHAULuuFBFhCEu3XUA2GnAeXrdwVwNBZIl5Cpiy+Bx8uyz8snoCWQD6en2e+Fxq8CfcEzooVnAQaibNyC95KHEh5mGylvr6mAUc0+3di1vgF21Ce0hh4OQEAAAAASUVORK5CYII=", "https://media.maplestorywiki.net/yetidb/Skill_Summon_Tengu.png": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAJWSURBVFhHvZdRccMwEERNIRRKoRRKwRRCQRRCwRRKIRRCIRREQZ2V/eL1RXbVD/dmdqLIkvfpTrKTYdhG+Sc1o5Rc2nqUUqYdjcd6Ds83tSBWo8XsNtxO0xQg3szHQfjnxedwK9fLCrFJM+bPx7PK43q9vuqodryec659+SOXnOa2B9/bAI2V/wZRzbImm3nKFYC5zAdM0QTwlcfwPrUdIMpXX/Vt/T0A0dD7XJRAmsb7CrCYk5ForjgE8IHcgLYbublCn9JjytVcn7W9lINPAKaxGMBjCwDEnlHsYyzXX+Zpvo/alE3xDhB2fwvCzVjtfdLRWc0Zd0+5SiHzdEl/A6gQy272Pl+9zBF9hENgLAipG8BBYgYYF0MwLXPuNX7NHocAcRIQAHjaWb0HADolSr9HF4AGAeFHjSzEutP2kvge8OgCcMO6+jwfKwAYE/eAB1nwDGjMPsAYToE9RPx7TD/fvQ9zmUkO0Q0gUQb2Q1w94RnwDeibEJA+gDSnys0jQMyAQwGhPn8AkZFuAImVtdJP+PF0COaycild1pfRLgDPbACiIW3qvUm/AXjtyUQ3QIRorRIARGAOgOZj3gWgEgDhpWCFMSNEzAjZc/Pv3d8D8RguABHCb+4ZACzKzdVm/huAfipvAJYjxAsECAeJ8mtqR3P0KwADMY+ZcGmct12Y1/2U1udKFwDmNRtWDhTNXLquWktsZsqh+BjGugF3Afy9reAGEYIfGQ7l17Vq5lF7N98FOCuiuQNUCP1d0qCzdGT+gvABPdJNjxTHo5Y5sdlQJ+oVP56y0YgrqsymAAAAAElFTkSuQmCC", "https://media.maplestorywiki.net/yetidb/Skill_Sol_Hecate.png": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAJ0SURBVFhHvZXNShxREIV9EJ8gb+FGyDvkKeLPQoIblwniNm8QEOJCF1kkGAhINiEbcTEwgslKRHERRHDwhtPyTZ+uru7pSXAuFJfuunXOd6tvdy8tNUdZUKSjfPl5vpDIIKpEHJ//lLI3LmVle1TNup5neL1rvP3wtQERzB+r6Com3xfUUr9xeNvahEMYQFskF2ibZsaKk9FjUj8QYGdUA0ioDyJ2TOtzc60fABBFEWyLNdf9KpMZ5nMAZOIuSHieoBNt84EAiPdBIB4BYv6fAVwgA3ixOZ4axZzXtbswAABRHUQHwGD51WHZvZtUs+ccgPv/BYCA5q2DqwbA6o/bBoDnY/1cAE6//70WjwaYOwBrvHYuAMz1CkUIxOgQETumV5Aa6aBVQ/QAYK4DxXssMYn6IdPuCcx5C/heoINWDdEB4LuP7zQAmH68LNOWc8/Xe30GkQJ0mbvx+vubytwBFC/XvzVAeByDAbLduwC7FoCuz948lNdrv6sAgG5kG4gQLYAuc2+9ZgHIvNyXaj49KhVEBOB/ECE4QykACzlAHKYIIHMHwNwBODf+U7q4HgiAQARxiMnpE4BCAHo8ymOMKaE6AQAxEyCCAMA5ePj0BIC5A0RjN58J4Au1C83eVoeg9W7O43IdD7rZC4CxZjfXGgUQ/tzJOQSPgrNA9AJQpK9fNKetQBB+HSEAYOYT3QKIP6Bs9wB6NzDX/QjAJqjRdScAX0JfmAG8O66fo5vrfhcAnfO/YwrgXcg64BC0PJpnAK7ZCxAhVCyRCIHxUHPuo6HhAJ0QmHnrNGOMuWbPcwB1LS3Xy8ynEEosIjJzBsnnjun4C8XN2rZcZEawAAAAAElFTkSuQmCC", "https://media.maplestorywiki.net/yetidb/Skill_Twilight_Bloom.png": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAKYSURBVFhHvZdhkeswDIRD4WEphaPwKJRCKByFUiiFUCiFUAgF33w6r7tWnaR/rjujudSWpbUsyb5p6lE+JEOUx2P9iIxIxMSncLsvHYnmfDZZNlvB9FrKtrwn0hew5baBk+gITLcthO/7Usp6fRoCy2WLsZEw52AMG9kuGBJAAX+IlK8zWyrlPtmWtMO1lBWltGPpslbO47d97xIAl0fPGAr/p1/uHgEnwLgco8saOcceckrAF+RI3G6v59gIpPyRbt756RE4a5AjIXKx6bkXxqS/t3PGfw90h0CEsmbsKBJuKBxzHEgl4Dog7zwqq7raJUAZfc/PXYDsPDJ7unfi2T4ijM1WonsEUFAiZYOAv5evRzjMYIw515VzcgJgO0gcEVAt592A5XstWzU2AnPogBwBgO1TAiqvUVKxS/QF/xZCZ5C0UTHX2inPCCipJDrzuqBzOILnhCSS9l0CudOR6U7gjAS6qo7O1jsEOhwQyOJ4IWB4i0C7gESAIzkh4CSCQF0nAlstnLcIqO/LALvJeeBO9U0V6PxZo7C7zUMCUlYvEAElVNT5v/mFhEv0iZq4TqDZrL+HBEKxXr+qhtyQqPNRJBhjzms/SGCr9g6ioEgMCWBESsg8r51zQT3BRc0KOAlsdDZrFx0SiBfMtIb4ffDiXK+lehl5lAQngS3ZPT0Czs1vxF3n6To+I+E3IRgS4MgibAfOmyElWP2OZK0tfI9ErK/jQwIoqP+PnMdLhzLz92HNcIS5/BoCItHuhSMCTkLCWHefy7/9ZS4a0LV/T0jk/JBAGDEiLWzb862Ag9aorMYZUxKjm/8XkBw2IiYlnjDaNeNOQEeh8m2XjUepru9sJwKvlfDHyM4bCSY+ISPngib/Whp+AO2xxkxRXP74AAAAAElFTkSuQmCC"}
const renArt={"https://media.maplestorywiki.net/yetidb/Skill_HEXA_Second_Plum_Blossom_Sword_Raining_Blossoms.png": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAPNSURBVFhHvZcNkeQgEIVj4SyMhVjAAhawgAUsYCEWsBALsYCFvnqvuwmTZPb2ruqWqq7MBsL7+o9kl+V9yA/Z45B9P37EniA4EVMZlmKWHLMUszqsvNnxWqTwt67DMzVlaWm+VyRNe9etvUHcxVMmAB7eU5Et5IvhnorLHqX9WqTZHET3lEVKkcOeBSggZo0Z4g5gnkBcN8rSQqKIlMqri0uvIts7BAzie8BzWbZ/BajcyMUTxfeQuDGMECbOuVXv01adb0FTlf4OoGjezQOICgpoTbSeihxrkmPNFMdVtsbrEbL0VEeEvEb+CgDhQi7VA3ijACpqkViTNJhFxoG6eX5Nz7cB1PuzwHAlgIgca5R9jfQWVzf8DRisA0gHGNJi4t8uQrQKFj55AHEMCB5rEGm73rvAMEUo1v0Y6UEdMA1fA5ythyqePdD8m7c+CuCaHK9AII/OYfWCKKhpUaJt5yjcAEbrlc3ybhBz6JHrVxCp2wmCsW1c09H/WB+QikgAtjGjoM55LXwEYOi4gRWcATDsKMRXkP5ah0mt7zD7oRHIdUThHSA/A0DcAbpVdbeQYzMVVog3ABuoG08Ho+Ug5ggPKNSYpfoGgFCViIXeclH6K57hzuUUbfsQxvzcMZ4uQoy9rF33Q8onAH3xKID3PQHgtY88hZse7o8do51iDhgAoorf0HkE8A5AJNhK3CCIwGOI+UDOEY2Y2AUYc8cgXQBg+lAHLy3GXhudg5M85j8BMAUF4TYAF4dwtSMWY2uaEnj7CudZ0TuN68pmAIiIRhcA2P9LgB7zCN8Qt6PZcz0PrB/nAIHO17QXI+4zvcledF8B+KnHgSJEdX/I9dvhZN1wXcfasfau4Q8pwKLulV8RQm8922wczVqso+Dmqp9e054C1AZSoml4ACCVAWAQAr8BUDYWHnJHCFQ00oJr0fucn2yEfw0KwJMUpyyi8AEAh8Xoe1xzNuFN6rLQymR+j4Dwbvk11g4wnBkGjzkc0/xMuwJIa6xsbIzR1iANG+IIhkHEf8MYARV+XhN5nQG1hascId4BtmUZ1kNkCnB4MHStqs2iFFORcR9XW+utx4I2sLYs6lRrnwEkBOYJYeKnGB4O4W47KtvsOufzBjo+67A3NNp+B8CxCsMCREA/PhPDJcdmVs0uUOO+zR2aazji+2BPprmpxg1gj0npDITF44aHr9a3065zFMOzEDxNU7BQ6waAzyV+iMY4FrqxneyI/WiA9qtF8mrYGxr4x2cGGBD+XYhFW0yPMP9is/D1Y2QenPgJexL34ZP/28b4Ddgm40bBGPWSAAAAAElFTkSuQmCC", "https://media.maplestorywiki.net/yetidb/Skill_HEXA_Third_Plum_Blossom_Sword_Riotous_Heart.png": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAM1SURBVFhHvVcLse0gDKyFY+FYqIVaqIVaqIVawEItYAELWMBC3mw+NFB67tyZd09mMv0A3c0SIJ2m1uhLPjRKKX/FRyS4gWJp/cnQdhaikCm9Vr7ys1kpRBmexUMSPwUjnLEhcYHDZnzwvIC8oc3e5SLg6yZXAAIA4PshfZ3n6U1l26W9I9ES2EML5EnY/amRr1v1SmJT8BiJjlOu+8kOEnndefwzgQ4wTlM7JZDaRd8QOJJIDmAAdSqARJxevyDQP+Me+O+VaAsMzPcgsQV9f5e/8SS5cCfgwTyozStfZe4ZKES5pnx7ZiViorIdVA51KAJwkMgjAmjoSZzycXOOdADYP5sydRxWCYIIkcHT+z0g4M1IFI3W5hrZbbKfSeTGWFzPdPXVfrWvZr59M83zM4F8HJJ4MFXAR4SPfySg7X5cTyAvyzMBgIOEJZxFZPLWj4OAkdD72mbTYkogfzQgTMEzAb/UNOFsTnsSTfR6HYKjDd9BHsQky3CYhBUc923y9V5BME69PiuRuy8CjpVwxAEBt8HwpoJ1jqyFm9wqeSXSRc/vfF84nwOR+9Rvh5ECdrC43a0Bsrm2qHvJjQwHo7nhiXW75o3ACNxLbKANEBwZ/tQnyrzD82smWi6MG4E/UWDdqbwXAf9Jgf+WA0xUT8J5pQJQDiD8kAN++YVrTY+8Ru2k9++R8QBPOH6hgI2zmgEQQwIwvxx/vQ8sohgKkHkhWjbJA6wEB47N7plAT2IAzvc8JbK8uIJSye3cZzK2GeEExWmIhFW7E8AWiQGegDuMKrCRQaTrThkACsyg3dK7pL+O4iEB2yJHx3HNYES74KMLFSwpixjRBUT9cBraWYCpeKoHUK9hi6xVLK4sOZJIl1JX3XDEdgp+qgcQEx9uhWiViulGAMUoF43qPVgD/Fp4zg2wIWAJV6tkCZ4Nz1oV3QmgEfP7BM4llagjUu+XxCz3fs03+t/UdDmwHQMCJpH9RNhAi8gXFSHddk1+tqgxrg+AgzhqfTkmYIbOMP/OTAuVIQFLNhhI+B8U3Nsy/Ph35N1ZLdNg/rfMwFFw9Ga/aO63bAReSaDhGz4CN7PGv/Zq/wANs0RGARQspQAAAABJRU5ErkJggg=="}
const renAscentArt={"https://media.maplestorywiki.net/yetidb/Skill_Rising_Azure_Dragon_Heartbound_Verse_-_Falling_Flower.png": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAK8SURBVFhHvZdrseswDIRL4VAohVAohVIIhVIIBVMwhVAwhVAwBd9ZxavKsnIeP249s5PWabSfZDlJb7dxtA8pHK2U4yOKIOTEcXuIwlHqqYsh161Jrz+Sk4md8j5AqDkCMEjZ26CaDpU/R4P2ter1+V5VMt8VQYzZ9wBpraKW0q+lEDDqmcv3lAcAzE8AZW3tcX++QXpQgvxFA1ivKs1ZlQkA5oCwOlDeQK0WORZ4BAAeBhkPcaMKKABKF5j+VhaKy4C42yOr8D0EUIjXLuJySFP2OSufLcwrGtbIVxUegJgAeNIuhd8Zuq57FnkgC7Vv9cy0g9k48JgA9mUZKKnvqkAQUYerW27H9oaTPuhNyEa8BugX2JL5tRPlrqACbdsG4fd2F7DCM8BWBYKkuq5uDQcRxAogbs21gn0OXhNAPc4T9q7l1/VKHiysWjeGjnJRAUAQRNWXZlIPeiy5lWX70ZTG0PrcZwB2rgWZYJy0sZ55OudNaQwhqQkAR/wIRxvAwkRicPs5MqWxNrsHeK2FEy1tJwgC+Iz+qmFH2J6KAAgBAEJAFs5nOPUGtqJpYIi7YGheD3C/P9qyvMTs+UgKYaHw7CeIB/I7g5I7aL8H6Fz0MGJAgBCGIBbKvoj4yrQViz6K2ctn3JJLie+ENMcR5lYwj0QIgtilaen9NKTwHiA3pqsKMHPKZ2srQAhWyFaDMHz5GJ4tfFx7AGZPEJhwOXy5seUiCPs7ANAUEKzCj01IMVvO2+BsRgthRQBbft+cE4DN3veAXRKWm43pZc0nU+yAZxZNACw3hXkaWyi7VFfy25J9A2O8L0AhwHq7q3wlPJjP3GZvmxeyT9hLALl4za2+dhEgMOdBIJ+xzXwaMC6gKufnPiyAQmCArm27wCCgN6FRpGn0f0r6StaHN1cInPiEInOOKdv/JB3/AOIdOjFj5Bw/AAAAAElFTkSuQmCC", "https://media.maplestorywiki.net/yetidb/Skill_Rising_Azure_Dragon_Heartbound_Verse_-_Climbing_Serpent.png": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAALdSURBVFhHvZZtkbQwEISxgIW1gAUsnAUsrAUsYGEtYCEWYuEs5K0eprOdMKm7+/FuV03B5qufmQTYaWpVPhShSkr5IxFBWEfZ97LmUpZSylFK+fIrfqMP8ci5zOdpV42yrNeYZbXxnKtrYO31LOV4nQ3EZY4FPDAIgcmEQRAC90MAh+BcXGnMeOUW4g1wHlcAIseT2dYDoE+TsHE+nm0wRuTvAAAdugB+3wC87bFdWzFtWwNQx3MuoFARJOWVgeIKeAcFSixCagN67tY2z/N1FvyKIHAdyy1jVR2AHiEAjRGQLeJtz303QwIoCKuBNs6vAMxczKEhAGUQcrBgRuM1pQpAiGm99p0iDK+9YgCUSqUHUyrwWwC99roD9OacTAgHWPa9lhtXPQ+RWdQG3QGwZRKNfA+RJYx4+lEJ3qOv7rkYJ49+7RvAWr7fA86jgbBsae5XZl23YNveAPv1tETmtm5KMQCCUlpmoxWYfSsYPBeUmt80AjB1ZwELcL8hrYSFAxx7rkHzUCnFACjjSIBTE9t7B2CbL2aB36wGEqhAMHf9CQBSE7t3c+hqK+VrPWo/1O89EqFPCFAh5DSrOQxgpCbsQ/uyPGsfDVkJmv8IsE7+3sZ/gwmGrTn1eFwVoPlzSw2AmU5HDa4/BLBFcy7bkmpEADDW0OwVAHO5TmPu75QbACmn13lVQTSC6LPvK0BhTUT9tkQAIMUTaAM7/QSAdpj356Axh/hGfZ13AH5zkL1NkLdaBKHmiIQEBxAqAoUAORWrhJnKV5DvAAKg5L25reMQ/P0ngGMLANwcUgBC0IzCffSoUjSHzw2AZwCdLD0/t30FNJg1KxABILl6CEdPAaQQuCcAQgF44rnf75K/AfQcMGv9h3UH8H+sMOZ2IKLs8QT0EAhsSwTQHOhhBdgpIkSfPR/DHoIA+la0df0LyCcKUoBbFVQj8x5AzwUBfmteIdDxiYjMKXb+76j6B11Mk6QjmNe9AAAAAElFTkSuQmCC", "https://media.maplestorywiki.net/yetidb/Skill_Rising_Azure_Dragon_Heartbound_Verse_-_Soaring_Dragon.png": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAKFSURBVFhHvZcBkeswDERLIRRCoRRKIRRC4SiUgimYQiiYQiiUgv+sLnLXayV3f/787ozmmtTWPstymrvdetUPRahayv6RiCDsi04p1zov/T1cp1zLttXnq9Q6rfbXPkP7y+61wDVMn08Lz5fy1kH05pjkcQFhOowMIDAHaMvheealbil1EG+A/VX326OFJT0D8DlcBYKHOa/a58J8K+UawFfRIFRchUMO4avuzL0CKZv5WvcTACiqgkqrcIzpVs3mGHuMh/k1gCfk8EQsrQJyaM8wKOX7GQCKkrE4ua8wKLmba1VHgGd6B6QJFUjv61gx174aAB7T1MIglq8xaQTA93jVkJhfAsDUAfKy1jzdewAAMZRKzSEpPTf1AGDn2LdAjebFgDooVmQOaTNj5fUCoD1Sdf9/s3o38R4SwdjDrhUA57dBKEC013xNpW4Q2tTTaubbGQA/yYanGMvL7fdPulybOu/FYiubTRsAkFR/tQa5OZ/7i053gK+SLZZ1rY/7vb7SFgBEpWbx9zr2rNuP3ikpWXgj7ykHAP8q7XgFlRgBdFWsIMHl+EgMd9YDYbJ5efcG77/2Aksr8avfAp7gcvPjFaw9J1gKjxz0VoT9dgBu0gGgax4XkqbczIeHlYtOhJrv5ftNSU9KCMBHiAGgZu7vgCyvAu2xaV6+KwDJNgwAPKBtBSbTCRkqwWZRL2gO6o0RgPuAAXhiBOHSXnAdefAIxpuQawDA26o2YFdWXy1dDxAnANgGvIza78C0xq9kHQCXTsz1OHUQF1Ww/NBfAbCCo8QAdo1hJwC+IJijEgzQPw2PCQDiPYvMITdH2OdSTiHsn5LAvEHgi09EZO7yL/93NP0BdvGw+908insAAAAASUVORK5CYII="}
Object.assign(renArt,renAscentArt)
function normalizeCatalog(db){
 if(db.Ren?.skill?.[1]){
  const parts=['Falling Flower','Climbing Serpent','Soaring Dragon']
  db.Ren.skill[1]=Object.keys(renAscentArt).map((icon,i)=>({icon,part:parts[i],name:'Rising Azure Dragon: Heartbound Verse – '+parts[i]}))
 }
 const fourth=db.Ren?.mastery?.[3]
 if(fourth){
  const names=['HEXA Second Plum Blossom Sword: Raining Blossoms','HEXA Third Plum Blossom Sword: Riotous Heart']
  Object.keys(renArt).slice(0,2).forEach((icon,i)=>{
   if(!fourth.some(entry=>entry.icon===icon))fourth.splice(i,0,{icon,name:names[i]})
  })
 }
 const k=db.Kanna
 if(!k)return db
 const icons=Object.keys(kannaArt)
 for(const [index,name] of ['Oni','Orochi','Tengu'].entries()){
  const entry=k.mastery.flat().find(s=>s.name==='HEXA Summon '+name)
  if(entry)entry.icon=icons[index]
 }
 for(const [index,group] of [[3,k.common[1]],[4,k.common[2]]]){
  if(group?.length&&!group.some(s=>s.icon===icons[index]))group.push({...group[0],icon:icons[index],alternate:true})
 }
 return db
}
let catalog={},browse='Hero',loadFailed=false
function wikiIcon(item,fallback='✦'){
return item?'<img width="32" height="32" loading="lazy" referrerpolicy="no-referrer" alt="" src="'+esc(renArt[item.icon]||item.icon)+'" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden>'+esc(fallback)+'</span>':esc(fallback)}
function library(){
const keys=Object.keys(catalog),job=catalog[browse]
if(!job)return '<article>'+(loadFailed?'Skill library unavailable. Reload to retry.':'Loading skills…')+'</article>'
return '<section class="banner"><h1 class="grow">HEXA skill library</h1><label>Class · '+keys.length+' available'+sel(keys.map(esc),keys.indexOf(browse),'leaf(30,+this.value)')+'</label></section><p>Skills grouped in the same node level together. Wiki coverage includes other regions and may differ from GMS.</p>'+[['skill','Skill'],['mastery','Mastery'],['boost','Boost'],['common','Common']].map(([key,title])=>'<article><h2>'+title+' nodes</h2>'+job[key].map((group,index)=>'<div class="line"><small>'+(['Origin','Ascent','Skill 3'][index]&&key==='skill'?['Origin','Ascent','Skill 3'][index]:title+' '+(index+1))+'</small><div class="grow twins">'+(group.filter(x=>!x.alternate).map(x=>'<div>'+wikiIcon(x)+esc(x.name)+'</div>').join('')||'TBA')+'</div></div>').join('')+'</article>').join('')+'<a target="_blank" rel="noopener" href="'+esc(job.source)+'">MapleStory Wiki · '+esc(browse)+' skills and icons</a>'
}

function summary(m){return m?esc(m.region)+' · '+esc(m.world)+' · Lv. '+esc(m.level):''}
function portrait(m){return m?.image&&/^https:\/\/msavatar\d*\.nexon\.net\/Character\//.test(m.image)?'<img width="94" height="94" referrerpolicy="no-referrer" alt="" src="'+esc(m.image)+'">':''}
function avatar(character){
const fallback='<em>'+esc(settings.jobs[character.job].icon)+'</em>'
const image=portrait(character.ranking)
return image?image.replace('<img ','<img style="object-fit:contain" onerror="this.nextElementSibling.hidden=false;this.remove()" ')+'<span hidden>'+fallback+'</span>':fallback
}
function historyPanel(allRows){
const future=w>week
const rows=future?allRows:allRows.filter(x=>x.date<=t&&x.state!=='Planned')

const initial=rows.find(x=>x.initial)||(rows[0]?.adjust?rows[0]:null)
const scheduled=a.log.filter(x=>x.date>t).sort((x,y)=>x.date-y.date)
const start=Math.min(a.start,rows.length?rows[0].date:t,t)
const first=start-(start+4)%7
w=Math.min(week+7280,Math.max(first,w))
const saved=rows.filter(x=>x.date>=w&&x.date<w+7)
const earned=saved.filter(x=>!x.adjust&&!x.included&&x!==initial)
const total=k=>earned.reduce((n,x)=>n+x[k],0)
const snapshot=end=>{
 const records=rows.filter(x=>x.date<=end)
 return {e:balance(records),f:records.reduce((n,x)=>n+x.f,0)}
}
const short=d=>new Date(d*day).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'})
const from=Math.max(first,w-35)
const periods=[]
for(let d=from;d<=w;d+=7)periods.push({day:d,...snapshot(d+6)})
const chart=(key,label)=>{
 const max=Math.max(1,...periods.map(x=>x[key]))
 return '<div class="trend '+key+'"><b>'+label+'</b><div class="bars">'+periods.map(x=>'<div class="bar '+(x.day>=week&&future?'projected':'')+'" title="'+fmt(x.day)+' · '+x[key].toLocaleString()+'"><small>'+x[key].toLocaleString()+'</small><div><i style="height:'+Math.max(0,x[key]/max*100)+'%"></i></div><small>'+short(x.day)+'</small></div>').join('')+'</div></div>'
}
const opening=snapshot(w-1),end=snapshot(w+6)
return '<article class="history"><h2>Income History</h2><p>'+(future?'Striped bars show projected closing balances before spending, including scheduled income.':'Weekly closing balances. This week shows your balance so far.')+'</p>'+chart('e','Sol Erda')+chart('f','Fragments')+'<hr><div class="weeknav">'+(w>first?btn('Previous','10,-7'):'<button disabled>Previous</button>')+'<b>'+(future?'Projection':w===week?'This Week':'Week Details')+'</b>'+(w<week+7280?btn('Next','10,7'):'<button disabled>Next</button>')+'</div><p>'+fmt(w)+' – '+fmt(w+6)+'</p><table><thead><tr><th>Balance</th><th>Sol Erda</th><th>Fragments</th></tr></thead><tbody>'+[['Opening',opening.e,opening.f],[future?'Expected':'Earned',total('e'),total('f')],[future?'Projected':w===week?'Current':'Closing',end.e,end.f]].map(([label,e,f])=>'<tr><td>'+label+'</td><td>'+e.toLocaleString()+'</td><td>'+f.toLocaleString()+'</td></tr>').join('')+'</tbody></table><p>Rewards are shown before the cap. Setup and corrections only affect balances.</p>'+(saved.slice().reverse().map(x=>'<div class="entry"><b>'+esc(x===initial?'Starting Balance':x.i===0?'5K Monster Quest':x.name)+'</b><small>'+short(x.date)+' · '+(x.included&&!x.e&&!x.f?'In starting balance':x.e+' Sol Erda · '+x.f+' fragments')+'</small></div>').join('')||'<p>No changes recorded this week.</p>')+(w===week&&scheduled.length?'<h3>Scheduled Income</h3>'+scheduled.map(x=>'<div class="entry">'+esc(x.name)+'<small>'+fmt(x.date)+' · '+x.e+' Sol Erda · '+x.f+' fragments</small></div>').join(''):'')+'</article>'
}
function weeklyReward(x,i){
if(!x.included)return [x.e,x.f]
return x.reward??(i?settings.rewards[dungeons.indexOf(x.name)]||[a.e,a.f]:[9,90])
}
function weeklyAction(i){
const x=events(week)[i]
if(!i&&claimed(week)&&claimed(week)!==a)return '<small>Claimed by '+esc(claimed(week).name)+'</small>'
const note=x.state==='Completed'?'<small>✓ '+(x.included?(x.e||x.f?'Balance adjusted':'Included in your starting balance'):'Recorded')+'</small>':''
if(x.state==='Skipped')return '<div class="actions weekly">Excluded this week '+btn('Undo Exclusion','11,'+i+',0')+'</div>'
return note+'<div class="actions weekly">'+(x.state==='Off'?'':btn('Don’t Count This Week','11,'+i+',2'))+(i?btn('Change Dungeon',8):'')+'</div>'
}

function badgeMask(ctx,x,y,w,h){
 const data=ctx.getImageData(x,y,w,h).data,pts=[]
 let left=w,right=0,top=h,bottom=0
 for(let i=0;i<w*h;i++){
  if(Math.min(...data.slice(i*4,i*4+3))<157||data[i*4+3]<120)continue
  const a=i%w,b=Math.floor(i/w)
  pts.push([a,b]);left=Math.min(left,a);right=Math.max(right,a);top=Math.min(top,b);bottom=Math.max(bottom,b)
 }
 if(pts.length<7)return null
 const mask=new Set()
 for(const [a,b] of pts)mask.add(Math.floor((a-left)*12/(right-left+1))+12*Math.floor((b-top)*10/(bottom-top+1)))
 return {mask,ratio:(right-left+1)/(bottom-top+1)}
}
function detectTiles({width:w,height:h,data:p}){
 // Find connected patches of contrasting edges, then keep the dominant square size.
 const mask=new Uint8Array(w*h),queue=new Int32Array(w*h),boxes=[]
 function contrast(i,j){
  return Math.max(Math.abs(p[i]-p[j]),Math.abs(p[i+1]-p[j+1]),Math.abs(p[i+2]-p[j+2]),Math.abs(p[i+3]-p[j+3]))>32
 }
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const k=y*w+x,i=k*4
  if(contrast(i,i-4)||contrast(i,i-w*4)){
   mask[k]=mask[k-1]=mask[k+1]=mask[k-w]=mask[k+w]=1
  }
 }
 for(let k=0;k<mask.length;k++){
  if(!mask[k])continue
  let l=w,r=0,t=h,b=0,n=1
  queue[0]=k;mask[k]=0
  for(let j=0;j<n;j++){
   const a=queue[j],x=a%w,y=Math.floor(a/w)
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
   for(const d of [a-1,a+1,a-w,a+w])if(mask[d]&&Math.abs(d%w-x)<=1){mask[d]=0;queue[n++]=d}
  }
  const size=(r-l+b-t)/2
  if(size>=12&&Math.abs(r-l-b+t)<size*.29&&n>size*2)boxes.push({x:(l+r)/2,y:(t+b)/2,size})
 }
 if(!boxes.length)return []
 const sizes=boxes.map(o=>o.size).sort((a,b)=>a-b)
 let best=0,side=0
 for(let i=0,j=0;i<sizes.length;i++){
  while(sizes[j]<sizes[i]*.82)j++
  const score=(i-j+1)*sizes[i]**1.45
  if(score>best){best=score;side=sizes[(i+j)>>1]}
 }
 const rows=[]
 for(const o of boxes.filter(o=>Math.abs(o.size-side)<side*.23).sort((a,b)=>a.y-b.y)){
  let row=rows.at(-1)
  if(!row||o.y-row[0].y>side*.42){row=[];rows.push(row)}
  row.push(o)
 }
 // Background art can join adjacent tiles. Recover aligned cells only where
 // a complete reference row exists and the interior contains strong edges.
 const reference=rows.reduce((a,b)=>b.length>a.length?b:a,[]).sort((a,b)=>a.x-b.x)
 const pitch=reference[1]?.x-reference[0]?.x
 if(rows.length>=3&&reference.length>=4&&pitch>side&&reference.every((o,i)=>Math.abs(o.x-reference[0].x-i*pitch)<side*.18)){
  const median=arr=>arr.sort((a,b)=>a-b)[Math.floor(arr.length/2)]
  for(const row of rows){
   if(row.length<2||row.some(o=>!reference.some(c=>Math.abs(o.x-c.x)<side*.25)))continue
   const y=median(row.map(o=>o.y))
   const recovered=[]
   for(const {x} of reference){
    let edges=0,total=0
    for(let v=Math.round(y-side*.38);v<y+side*.38;v+=2)for(let u=Math.round(x-side*.38);u<x+side*.38;u+=2){
     const i=4*(v*w+u)
     if(contrast(i,i-8)||contrast(i,i-8*w))edges++
     total++
    }
    if(edges>total*.19||row.some(o=>Math.abs(o.x-x)<side*.25))recovered.push({x,y})
   }
   row.splice(0,row.length,...recovered)
  }
 }
 return rows.flatMap(row=>row.sort((a,b)=>a.x-b.x).map(o=>[o.x-side/2,o.y-side/2,side,side]))
}
function fillLevels(tiles){
 const seen=new Map()
 for(const t of tiles){
  const key=t.skill.value||t.group
  t.level.disabled=key==='-1'
  if(t.level.disabled)continue
  if(t.skill.value)t.level.max=cap(+key)
  const count=(seen.get(key)||0)+1
  seen.set(key,count)
  if(!t.manual)t.level.value=t.badge==='MAX'?(t.skill.value?cap(+key):''):t.badge||count
  t.note.textContent=t.manual?'Edited':t.badge==='MAX'?'MAX':t.badge?'Target level':'Estimated from repeats'
 }
}
// Match the white digits on dark lower-left labels independently of the icon.
const guideDigits=["000025664100000004789986300000489888897300017984225996100489610038973016973000389850279720037999602896214799997138964589989971399879986589713899998423797138999741148972379984212599622599731137984103898422599620005897778984000015899997400000003576520000", "000246530000000036899720000003799999400000269999995000003897679950000025533599500000001124995000000000149950000000002499500000000024995000000000259950000000002599600000000025996100000000259961000000123699721100146678999765203899999999983015788888887610", "004678764100000379999986300005888778996100025421137993000011000049940000000000399400000000004994000000000279830000000026996100000013689730000001369984100000036998520000002699852100000169985210000005999631111100389998766665203899999999983004677777777510", "002567764100000058999986300001688778997200002332136994000001000049940000000000599400000122247983000004788898510000169999995100000467778974100001211258973000001000259961000011002599610001100126996100222112589840026666678995100268999997510000246776520000", "000000014530000000001489720000000137999400000013799994000000369999940000015898999400000379866994000016985349940000489721499400017985104995000499842259960017999877899840179999999999620478888999985100011223699610000000004994000000000028830000000000055000", "002677777664100069999999961001899877776410018984000000000189720000000001897200000000018985210000000179987765200000588999996200002455567996200001110137984000000000148961000000001489720001111125996100243222589840016776678995100168999998510000146777530000", "000001465100000001357751000000036985100000001698410000000048851000000001797312100000039975677520000599888899730016997434699610389841003798404996200014895049952000048960499521001599613897410136995116996212599730048987778984000047999997400000024676420000", "157888887774002799999999983015788777899950001110004998300000000039951000000000599300000000037971000000000598400000000027982000000001589600000000137973000000002499610000000037995100000001599730000000016995100000000379720000000004884000000000025500000000", "000246764200000026899986300001699888997300028973115995000399610039950002896100299500017973125984000048987888510000389999984000015997778873000488621137863027973100158951399631001489723897310025997117985211479850038987678996100047999998610000025777530000", "000356765300000047899987520002899877899510059963113797302797300004895028962000038960389630000489702798510027996005998655699950027999987998400036887559973000024333599610000111247984100000113799620000000269973000000026997300000000488620000000003641000000"].map(s=>Array.from(s,Number))
function lowerLeftBadge(data,width,height){
 function digit(start){
  let best=Infinity,value=-1
  for(let y=77;y<=81;y++)for(let x=start-2;x<=start+2;x++){
   const pixels=[],indices=[]
   // Project the reference glyph onto the native crop, preserving every source pixel.
   for(let v=Math.floor(y*height/103);v<Math.floor((y+18)*height/103);v++){
    for(let u=Math.floor(x*width/103);u<Math.floor((x+14)*width/103);u++){
     const k=(v*width+u)*4
     pixels.push(Math.max(0,Math.min(9,(Math.min(data[k],data[k+1],data[k+2])-85)*9/145)))
     indices.push(Math.max(0,Math.floor((v+.5)*103/height-y))*14+Math.max(0,Math.floor((u+.5)*103/width-x)))
    }
   }
   for(let d=0;d<=9;d++){
    const ref=guideDigits[d]
    let err=0
    for(let k=0;k<pixels.length;k++)err+=(pixels[k]-ref[indices[k]])**2
    err*=252/pixels.length
    if(err<best){value=d;best=err}
   }
  }
  return [value,best/252]
 }
 const [one,a]=digit(7)
 if(a>6||one<1)return 0
 const [two,b]=digit(22)
 return b<6&&one*10+two<=30?one*10+two:one
}

// Centered numeric captions under icons. Keys are binary glyph masks.
const belowExamples=Object.entries({"003f807ff83fff8ffff8ffff8ffff8c1ff801ff801ff801ff801ff801ff801ff801fff01ff8":1,"fffe0ffff0ffffcffffc001fc001fc007fc01ff001ff007fe00ff803fffffffffffffffffff":2,"3ffe0ffffcffffcfffff001ff001ff001fc007fc01ff007fe00ffe03ffff3ffff3ffff3ffff":2,"07ff83fffc3fffcff0ffff07fff07f3ffff3ffff1ffff0007f000ff383fc3fffc3fff83ff80":9,"001ff03fff1fffffffffffffffffffe07ff007ff007ff007ff007ff007ff007ff007ff007ff":1,"3fffc3fffc3ffff3fff03f8003f8003fff03fffc3ffff001ff0007f001fffffffffffcffff0":5,"003f807fff3fffffffffffffffffffc1ff801ff801ff801ff801ff801ff801ff801ff801ff8":1,"3fffc3ffff3ffff3fffc3f8003f8003fff03fffc3ffff001ff0007f001fffffffffffcffff0":5,"1ffe03fff8ffffcfe0fffe0fffe0fffffff3ffff1ffff000ff000fc38ffc3fff83fff83ff80":9,"003ff01fff3ffffffffffffffffffff9fff01fff01fff01fff01fff01fff01fff01fff01fff":1,"3fff03fffc3ffff381ff001ff001ff0fffc0fff00fffc001ff0007f001ff3ffffffffc3fff0":3,"0c1f83e7fe7e7fefcf9ffcf8efc7de9c7fc1c3fc1c3fe1c79f1cf1f1cf9f1cfff1c7fe1c3fc":18,"07ff83fffc3ffffff0ffff07fff07f3ffff3ffff1ffff0007f000ff383fc3fffc3fff83ff80":9,"01ffc07fff1fffc3ff043f0003f000ffff8ffffffffffff07fff07f3f07f3ffff1fffc07ff8":6,"3fff03fffc3ffff301ff001ff001ff0fffc0fff00fffc001ff0007f001ff3ffffffffc3fff0":3,"7e0f8ff1fcff3feffb8e07b8f07b8f073ff0f1ff1e0ff3e00f3e00e7f93e7f9fc7f9f87f9f8":29,"1ffe03fff8ffffcfe0fcfe0fffe0fffffff3ffff1ffff000ff000fc20ffc3fff83ffe03ff80":9,"0e0fc1e3fe7e7fffe78ffe78ffe7ffde3fe1e3fe1e3ff1e79f1e78f1e78f1e7ff1e7fe1e1fc":18,"003f807ff83fff8fffffffff8ffff8c1ff801ff801ff801ff801ff801ff801ff801ff801ff8":1,"00fc003fc003f0007f0007e001fef81f9f83f9f83f1f8fffffffffffffff001f8001f8001f8":4,"fffc0ffffcffffff03ff003ff003ff3fffc3fff03fffc003ff000ff000fffffffffffcffff0":3,"fffe0ffff0ffffcf07fc001fc007fc3fff03fff03fffc001ff001ff001fffffffffffcffff0":3,"01fc001f8003f8003e000fe000fdf81fdf81f9f87f9f87fffefffffffffe001f8001f8001f8":4,"fffe0ffff0ffffcf07fc001fc007fc3fff03fff03fffc001ff0007f001fffffffffffcffff0":3,"0c1f83e3fe7c7fefef9ffcf8efe7de9c7fc1c3fc1c3fe1c79f1ef1f1cf9f1cffe1c7fe1c3fc":18,"01ffc1fffc3fffc3ff04ff000fe000ffff8ffffcffffffe0fffe07fff0ff3fffc1fffc07ff8":6,"7f3fffffffffffffffff03c1f03c1e03c3e07c3e0f83c1f07c3e07c7fc787fcf87fcf87fdf0":27,"0c0f03e3fc7e7fefe7fefef9ffcf9f9cf9f1cf9f1cf9f1cf9f1cf9f1c7fe1c7fe1e3fc1c1f8":10,"3fffc3fffc3fffc3fff0ff800ff800fffe0ffffcffffc001fc001ffc01ffffffcffff0fffe0":5,"01ffc1fffc3fffc3ff04ff000fe000ffff8ffffcffffffe0fffe07fff0ff3fffc3fffc07ff8":6,"ffffffffffffffffffff003fc00ffc00ff000ff003ff003fc00ffc00ffc00ff003ff003ff00":7,"7e03eff0feff0ffff9f2079c007bc0073fc0f3ff1e3ff3e3c73c3c77f9c77f9ff7f8fe7f8fc":26,"0f7ff1f7ff7f7ffff7ffff01fff01edf03e1f03e1f03c1f07c1f07c1f0781f0f81f0f81f0f0":17,"fe0fcff3feffbffffbcf07bc70fbc70fbff1f3ff1f1ff1e0073c00f7ff1effffeffffcffff8":29,"0e0f81e1fc7e3fefe7fffe7dffe78fde78f1e78f1e78f1e78f1e7df1e7ff1e3fe1e3fe1e0f8":10,"fc0f8fe1fcff3fccf3fe073ce0f3ce7e3cf7e38f7f38f07bcf07bce07bfeffbfeff1fcfe0fc":30,"0e3fe3e3fe7e3fefe3fcfe7c0fe7c09e7f81e7fe1e7fe1e03f1e01f1e01e1e7fe1e7fe1e7f8":15,"1ffe03fff8ffffcfe0fffe0fffe0fffffff3ffff1ffff000ff000fc20ffc3fff83ffe03ff80":9,"7e0f8ff1fcff3feffb8e07b8f07b8f073ff0f1ff1e0ff3e00f3e00e7f93e7f9fcff9f8ff9f8":29,"0e1f81e7fc7e7fefef9efef9efef9ede7fe1e7ff1e3fe1e01e1e01e1e63c1e7fc1e7f81e7e0":19,"fe0f8fe0fcff1feff3ff073cf073870f3870f3871e3873e3873c3cf7fbffff9feff9feff8f8":20,"0f1fc1f3fe7f3ffff79fff78fff78fdf3ff1f3ff1f3ff1f00f1f01f1f23e1f3fe1f3fc1f3f0":19,"fe0fcff1feffbfeffbcf07bc707bc70fbff1f3ff1f1ff1e0073c00f7ff1fffffeffffcffff8":29,"073fe1f3fe3f3fe7f3fc7f3c0ff3c04f3f80f3fe0f3fe0f03f0f01f0f01e0f3fe0f3fc0f3f8":15,"0e0701e0f07e0e0fe1e0fe1e0fe3fcde3dc1e7dc1e79c1efff1efff1efff1e01c1e01c1e01c":14,"fc0f8fe1fcff3fecf3fe073ce0f3cf7e3cf7e3cf7f38f07bcf07bce07bfeffbfeff1fcfe0fc":30,"0f7ff1f7ff7f7ffff7ffff01fff01edf03e1f03e1f03c1f07c1f07c1f0781f0f81f0f81f1f0":17,"fe1feff1feff9feff9fc079e0079e00f9f80f9fe1f3fe1e00f3c00f7fc0fffffeffffeffff8":25,"7e07c7f1fc7f9fe47bff07bcf07bcf3f3c73e3c73fbc707bcf03bcf07bffff9feff1fc7e0fc":30,"0f1fc1f3fe7f3ffff79fff78fff78fdf3ff1f3ff1f3ff1f00f1f01f1f27f1f3fe1f3fc1f3f0":19,"0e3f83f3fc7f7fefe71efe71ffe71f9e7ff1e3ff1e3ff1e01f1e01e1e07e1e3fc1e3f81e3f0":19,"0f1fc1f3fe7f3ffff79fff78fff78fdf3ff1f3ff1f3ff1f00f1f01f1f23f1f3fe1f3fc1f3f0":19,"7e07c7f1fc7f9fe47bff07bcf07bcf3f3c73e3c73f3c707bc703bcf07bff7fbfeff1fc7e0fc":30,"7e0f8ff1fcff3feffb8e07b8f07b8f073ff0f1ff1e0ff3e00f3e00e7f93e7f9fc7f9f8ff9f8":29,"fe0f8fe1fcff1fe8f3ff0f38f0f3877e7877e3877e7870f3870738f0f3ffff3fefe1fcfe0f8":30,"7e0f8ff1fcff3feffb8f07b8f07b8f073ff0f1ff1e0ff3e00f3e00e7f93e7f9fcff9f8ff9f8":29,"fe0fcff1feffbffffbcf07bc707bc70fbff1f3ff1f1ff1e0073c00f7ff1effffeffffcffff8":30,"fc0f8fe1fcff3fecf3fe073ce0f3cf7e3cf7e38f7f38f07bcf03bce07bfeffbfeff1fcfe0fc":30,"fe0fcff1feffbfeffbcf07bc707bc70fbff1f3ff1f1ff1e0073c00f7ff1effffeffffcffff8":29,"0e3f83e3fc7e7feff71ffe71ffe71f9e7ff1e3ff1e3ff1e01f1e01e1e07e1e3fc1e3f81e3f0":19,"7e07c7f1fc7f9fe47bff07bcf07bcf3f3c73e3c73f3c707bcf03bcf07bff7fbfeff1fc7e0fc":30,"fe0f8fe1fcff1fe8f3ff0f3cf0f38f7e7877e3877f7870f3870738f0f3ffff3fefe1fcfe0f8":30,"fc0f8fe1fcff1fe8f3ff0f38f0f3877e3877e7877f3870f38f0738f0f3ffff1fefe1fcfe0f8":30,"fc0f8fe1fcff3fccf3fe073ce0f3cf7e3cf7e38f7f38f07bcf03bce07bfeffbfeff1fcfe0fc":30,"7c07c7f1fc7f9fe47bff07bcf07bcf3f3c73e3c73fbc707bcf03bcf07bffffbfeff1fc7e0fc":30,"fc0f8fe1fcff3fccf3fe073ce0f3cf7e3cf7e3cf7f38f07bcf07bce07bfeffbfeff1fcfe0fc":30,"7c07c7f1fc7f9fe47bff07bcf07bcf3f3c73e3c73fbc707bcf03bcf07bff7fbfeff1fc7e0fc":30})
belowExamples.push(...Object.entries({"0ff000ff00fff00fff00f0f00f0f0000f0000f0000f0000f0000f0000f0000f00ffffffffff": 1, "1fff81fff81e0781e078000780007800078003f8003f801f8001f801fc001fc00ffffffffff": 2, "ffff0ffff0f00f0f00f0000ff000ff000f000ff000ff00ff000ff00ff000ff000ffffffffff": 2, "ffff0ffff0000f0000f0000f0000f0ffff0000ff000ff000ff000ff000ff000ffffff0ffff0": 3, "ffff0ffff0000ff000ff000f0000f0ffff0000ff000ff000ff000ff000ff000ffffff0ffff0": 3, "003f8003f801ff801ff81fff81fff81e078fe078fe078ffffffffff00078000780007800078": 4, "003f8003f801ff801ff81fc781fc781e078fe078fe078ffffffffff00078000780007800078": 4, "003f8003f801ff801ff801c7801c781e078fe078fe078ffffffffff00078000780007800078": 4, "ffff0ffff0f0000f0000f0000f0000ffff0000ff000ff000ff000ff000ff000ffffff0ffff0": 5, "ffff0ffff0f0000f0000f0000f0000ffff0000ff000ff000ff000ff000f0000f0ffff0ffff0": 5, "01ff801ff81fc001fc001e0001e0001fff8fe07ffe07f1e07f1e07f1e07f1e07f01ff801ff8": 6, "01ff801ff81fc001fc001e0001e000ffff8fe07ffe07ffe07ffe07f1e07f1e07f01ff801ff8": 6, "ffffffffff000ff000ff00ff000ff000ff000f0000f000ff000ff000f0000f000ff000ff000": 7, "ffff0ffff0f00f0f00f0000f0000f0000f000ff000ff00ff000ff00ff000ff000ffffffffff": 2, "ffffffffff0007f0007f003f8003f8003f8003800038001f8001f8001c0001c001fc001fc00": 7, "01ff801ff81e07f1e07f1e07f1e07f1fff81ffff1fffffe07ffe07f1e07f1e07f1fff81fff8": 8, "0fff00fff0f00fff00fff00fff00ffffff0fffffffffff00fff00fff00fff00ffffff0ffff0": 8, "1fff81fff81e07f1e07ffe07ffe07ffe07f1ffff1ffff0007f0007f00078000781ff801ff80": 9, "1fff81fff81e0781e078fe07ffe07ffe07f1ffff1ffff0007f0007f00078000781ff801ff80": 9, "6c6336c6336c7166c7166c51c6c51c7c90c7498c7498cd4f9ed4f9ec58b6c58b6c50f3c50f3": "MAX", "01ff801ff81fc001fc001e0001e0001fff8fe07ffe07ffe07ffe07f1e07f1e07f1fff81fff8": 6, "ffffffffff000ff000ff000f0000f000ff000f0000f000ff000ff000f0000f000ff000ff000": 7, "1fff81fff81e0781e0780007f0007f00078003f8003f801f8001f801fc001fc00ffffffffff": 2, "01ff801ff81e07f1e07f1e07f1e07f1fff81ffff1ffff1e07f1e07ffe07ffe07f1fff81fff8": 8, "1e01c1e01c3e07c3e07cde07cde07c1e0e41e0841e0841e3ff1e3ff1e0041e0043fc043fc04": 14, "1e0ff1e0ff3e0803e080de080de0801e0fc1e0071e0071e0071e0071e0071e007ffcfcffcfc": 15, "1fff81fff8fe07ffe07ffe07ffe07ffe07f1ffff1ffff0007f0007f00078000781ff801ff80": 9, "1e07f1e07f3e0e03e0e0de080de0801e0fc1e0e71e0e71e0831e0831e0871e087ffc7cffc7c": 16, "1e01c1e01c3e07c3e07cde07cde07c1e0e41e0841e0841e3ff1e3ff1e0041e004ffc04ffc04": 14, "ffff0ffff0000ff000ff000f0000f00fff0000ff000ff000ff000ff000ff000ffffff0ffff0": 3, "6c6336c6336c7366c7366cd1c6cd1cfc90c5498c5498cd4f9ed4f9ec58b6c58b6c70f3c70f3": "MAX", "1e0ff1e0ff3e0073e007de004de0041e01c1e0181e0181e0781e0781e0781e0783fc603fc60": 17, "1e0ff1e0ff3e0073e007de004de0041e01c1e0181e0181e0781e0781e0601e060ffc60ffc60": 17, "1e07f1e07f3e0e03e0e0de080de0801e0fc1e0871e0871e0831e0831e0871e087ffc7cffc7c": 16, "1e07c1e07c3e0833e083de0e3de0e31e07c1e0ff1e0ff1e0871e0871e0831e083ffcfcffcfc": 18, "1e07c1e07c3e0873e087de087de0871e3871e0ff1e0ff1e0071e0071e0041e004ffcf8ffcf8": 19, "1e0ff1e0ff3e0073e007de004de0041e01c1e0181e0181e0781e0781e0781e078ffc60ffc60": 17, "1e0fc1e0fc3e0873e087de087de0871e3871e0ff1e0ff1e0071e0071e0041e004ffcf8ffcf8": 19, "01ff801ff81fc001fc001e0001e0001fff8fe07ffe07ffe007fe0071e07f1e07f1fff81fff8": 6, "6c6336c6336c7366c7366c51c6c51c7490c7498c7498cd4f9ed4f9ec58b6c58b6c50f3c50f3": "MAX", "1e07c1e07c3e0873e087de0e7de0e71e07c1e0ff1e0ff1e0831e0831e0831e083ffcfcffcfc": 18, "1e07c1e07c3e0873e087de387de3871e3871e0ff1e0ff1e0071e0071e0041e004ffcf8ffcf8": 19, "ffff0ffff0000f0000f0000f0000f00fff0000ff000ff000ff000ff000ff000ffffff0ffff0": 3, "3e0ff3e0ffe7080e70800108001080070fc060070600718007180073800738007ffcfcffcfc": 25, "3e07f3e07fe10e0e10e00108001080070fc060870608718083180833808738087ffc7cffc7c": 26, "3e0ff3e0ffe1080e10800108001080070fc060070600718007180073800738007ffcfcffcfc": 25, "3e07f3e07fe10e0e10e00108001080070fc060e7060e718083180833808738087ffc7cffc7c": 26, "3e0ff3e0ffe7007e700701004010040701c060180601818078180783807838078ffce0ffce0": 27, "3e0ff3e0ffe1007e100701004010040701c060180601818078180783807838078ffc60ffc60": 27, "003f8003f801ff801ff801ff801ff81e078fe078fe078ffffffffff00078000780007800078": 4, "1e07c1e07c3e0873e087de387de3871e39f1e3fb1e3fb1e0e31e0e31e0871e0873fc7c3fc7c": 10, "3e0fc3e0fce1087e1087010870108707087060ff060ff18007180073800438004ffcf8ffcf8": 29, "3e07c3e07ce1087e1087010870108707087060ff060ff18007180073800438004ffcf8ffcf8": 29, "ffffffffff0007f0007f0007800078003f8003800038001f8001f8001c0001c001fc001fc00": 7, "01ff801ff81e07f1e07f1e07f1e07f1fff81ffff1fffffe07ffe07ffe07ffe07f1fff81fff8": 8, "1e07c1e07c3e0833e083de0e3de0e31e07c1e0ff1e0ff1e0871e0871e0871e087ffcfcffcfc": 18, "01ff801ff81fc001fc001e0001e0001fff8fe07ffe07f1e0071e0071e07f1e07f01ff801ff8": 6, "1e0fc1e0fc3e0873e087de387de3871e3871e0ff1e0ff1e0071e0071e0041e004ffcf8ffcf8": 19, "1e07c1e07c3e0873e087de387de3871e39f1e3fb1e3fb1e0e31e0e31e0871e087ffc7cffc7c": 10, "3e0ff3e0ffe1007e100701004010040701c060180601818078180783807838078ffce0ffce0": 27, "1e0181e0183e0f83e0f8de098de0981e0181e0181e0181e0181e0181e0181e018ffcffffcff": 11, "1e07c1e07c3e0873e087de087de0871e39f1e3fb1e3fb1e0e31e0e31e0871e087ffc7cffc7c": 10, "3e07c3e07ce7087e7087010870108707387060ff060ff18007180073800438004ffcf8ffcf8": 29, "1e01c1e01c3e07c3e07cde064de0641e0e41e0841e0841e3ff1e3ff1e0041e004ffc04ffc04": 14, "1e0fc1e0fc3e0073e007de007de0071e07c1e0071e0071e0031e0031e0071e007ffcfcffcfc": 13, "1e0ff1e0ff3e0073e007de004de0041e01c1e0181e0181e0781e0781e0601e0603fc603fc60": 17, "6c6336c6336c7166c7166c51c6c51cfc90c5499c5499cd4f9ed4f9ec48b6c48b6c70f3c70f3": "MAX", "1e0fc1e0fc3e0873e087de007de0071e0071e01c1e01c1e0781e0781e0e01e0e0ffcffffcff": 12, "1e01c1e01c3e07c3e07cde064de0641e0e41e0841e0841e3ff1e3ff1e0041e0043fc043fc04": 14, "6c6336c6336c7166c7166c71c6c71c7c90c5498c5498cd4f9ed4f9ec58b2c58b2c50f3c50f3": "MAX", "3e07c3e07ce1087e108701087010870739f063fb063fb180e3180e33808738087ffc7cffc7c": 20, "1e0ff1e0ff3e0073e007de004de0041e01c1e0181e0181e0781e0781e0781e078ffce0ffce0": 17, "6c6336c6336c7166c7166c51c6c51c7c90c5498c5498cd4f9ed4f9ec58b6c58b6c70f3c70f3": "MAX", "6c6336c6336c7166c7166c51c6c51c7490c5498c5498cd4f9ed4f9ec59b2c59b2c50f3c50f3": "MAX", "1e07c1e07c3e0833e083de0e3de0e31e0fc1e0ff1e0ff1e0871e0871e0871e087ffcfcffcfc": 18, "1e0fc1e0fc3e0873e087de387de3871e0871e0ff1e0ff1e0071e0071e0041e004ffcf8ffcf8": 19, "1e0fc1e0fc3e0843e084de007de0071e0071e01c1e01c1e0781e0781e0e01e0e0ffcffffcff": 12, "6c6336c6336c7166c7166cd1c6cd1c7c90c5499c5499cd4f9ed4f9ec59b6c59b6c50f3c50f3": "MAX", "3e0183e018e70f8e70f8010980109807018060180601818018180183801838018ffcffffcff": 21, "1e07f1e07f3e0e03e0e0de080de0801e0fc1e0e71e0e71e0831e0831e0871e0873fc7c3fc7c": 16, "1e0fc1e0fc3e0873e087de007de0071e0041e01c1e01c1e0781e0781e0e01e0e0ffcffffcff": 12, "3e0fc3e0fce1087e10870100701007070070601c0601c1807818078380e0380e0ffcffffcff": 22, "1e0781e0783e0f83e0f8de098de0981e0181e0181e0181e0181e0181e0181e0183fcff3fcff": 11, "3e0fc3e0fce1007e100701007010070707c060070600718007180073800738007ffcfcffcfc": 23, "6c6336c6336c7166c7166c51c6c51cfc90cd498cd498cd4f9ed4f9ec58b6c58b6c70f3c70f3": "MAX", "6c6336c6336c7366c7366cd1c6cd1cfc90c5498c5498cd4f9ed4f9ec58b2c58b2c70f3c70f3": "MAX", "1e07c1e07c3e0833e083de0e3de0e31e07c1e0ff1e0ff1e0871e0871e0831e0833fcfc3fcfc": 18, "3e0ff3e0ffe7007e700701004010040701c060180601818078180783807838078ffc60ffc60": 27, "1e07c1e07c3e0873e087de387de3871e0871e0ff1e0ff1e0071e0071e0041e004ffcf8ffcf8": 19, "3e07c3e07ce1087e1087010870108707387060ff060ff18007180073800438004ffcf8ffcf8": 29, "3e07c3e07ce7087e708701387013870739f063fb063fb18083180833808738087ffc7cffc7c": 20, "6c6336c6336c7166c7166c51c6c51c7490c7498c7498cd4f9ed4f9ec49b6c49b6c50f3c50f3": "MAX", "6c6336c6336c7366c7366c71c6c71cfc90cf498cf498cd4f9ed4f9ec58b6c58b6c50f3c50f3": "MAX", "3e07c3e07ce7087e7087013870138707387060ff060ff18007180073800438004ffcf8ffcf8": 29, "6c6336c6336c7166c7166c71c6c71c7c90cf498cf498cd4f9ed4f9ec58b6c58b6c50f3c50f3": "MAX", "6c6336c6336c7366c7366c71c6c71cfc90cd498cd498cd4f9ed4f9ec58b6c58b6c70f3c70f3": "MAX"}))
function belowMask(ctx,[x,y,w,h]){
 const width=Math.round(w*(w<55?.76:.52)),height=Math.round(h*(h<55?.41:.39))
 const data=ctx.getImageData(Math.round(x+(w-width)/2),y+h,width,height).data
 let l=width,r=-1,t=height,b=-1
 for(let i=0;i<width*height;i++){
  if(Math.min(data[4*i],data[4*i+1],data[4*i+2])<160)continue
  const u=i%width,v=Math.floor(i/width)
  l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v)
 }
 if(b-t<h*.12||r-l<3||l<1||r>=width-1||t<1||b>=height-1)return ''
 let bits=''
 for(let j=0;j<15;j++){
  let row=0
  for(let i=0;i<20;i++){
   const k=4*((t+Math.floor((j+.5)*(b-t+1)/15))*width+l+Math.floor((i+.5)*(r-l+1)/20))
   row=row*2+Number(Math.min(data[k],data[k+1],data[k+2])>=160)
  }
  bits+=row.toString(16).padStart(5,'0')
 }
 return bits
}
function belowTarget(ctx,pos){
 const mask=belowMask(ctx,pos)
 if(!mask)return 0
 let best=53,value=0
 for(const [ref,n] of belowExamples){
  let diff=0
  for(let i=0;i<mask.length&&diff<best;i++)diff+=[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4][parseInt(mask[i],16)^parseInt(ref[i],16)]
  if(diff<best){best=diff;value=n}
 }
 return value
}
function analyzeOriginal(ctx,positions,readLevel){
 const results=positions.map(([x,y,w,h])=>{
  const {data}=ctx.getImageData(x,y,w,h)
  const bins=new Float64Array(192),counts=new Uint32Array(64)
  for(let v=0;v<h;v++)for(let u=0;u<w;u++){
   const col=Math.floor(((u+.5)/w-.25)*16),row=Math.floor(((v+.5)/h-.25)*64/3)
   if(col<0||col>=8||row<0||row>=8)continue
   const bin=row*8+col
   counts[bin]++
   for(let c=0;c<3;c++)bins[bin*3+c]+=data[4*(v*w+u)+c]
  }
  const signature=Array.from(bins,(sum,k)=>Math.round(sum/(counts[Math.floor(k/3)]||1)))
  return {signature,badge:lowerLeftBadge(data,w,h)}
 })
 const below=positions.map(pos=>belowTarget(ctx,pos))
 // Explicit targets apply to every class, including mixed caption layouts.
 const captionLayout=below.filter(Boolean).length>=positions.length*.5
 const leftLayout=results.filter(r=>r.badge).length>=positions.length*.55
 results.forEach((r,n)=>{
  if(below[n])r.badge=below[n]
  else if(!leftLayout)r.badge=captionLayout?0:readLevel(ctx,positions[n])
 })
 return results
}
function levelReader(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true}),templates=[]
 canvas.width=30;canvas.height=20
 for(const font of ['bold 12px Arial','bold 12px Verdana','12px Arial','bold 12px Georgia']){
  ctx.font=font;ctx.fillStyle='white'
  for(let n=1;n<=30;n++){
   ctx.clearRect(0,0,30,20);ctx.fillText(n,2,15)
   templates.push({...badgeMask(ctx,0,0,30,20),n})
  }
 }
 return (tile,[ox,oy,tw,th]=[0,0,64,64])=>{
  let best=.61,value=''
  for(const [x,y,w,h] of [[37,42,21,15],[6,42,21,15],[38,44,26,19],[0,44,26,19],[40,48,22,15],[2,48,22,15]]){
   const m=badgeMask(tile,ox+Math.round(x*tw/64),oy+Math.round(y*th/64),Math.max(1,Math.round(w*tw/64)),Math.max(1,Math.round(h*th/64)))
   if(!m||m.ratio>2.2||m.ratio<.23)continue
   for(const t of templates){
    if(!t.mask)continue
    let same=0
    for(const bit of m.mask)if(t.mask.has(bit))same++
    const score=2*same/(m.mask.size+t.mask.size)-.24*Math.abs(t.ratio-m.ratio)
    if(score>best){best=score;value=t.n}
   }
  }
  return value
 }
}
function iconSignature(tile){
 const pixels=tile.getImageData(16,16,32,24).data,signature=[]
 for(let y=0;y<24;y+=3)for(let x=0;x<32;x+=4)for(let c=0;c<3;c++){
  let sum=0
  for(let v=0;v<3;v++)for(let u=0;u<4;u++)sum+=pixels[4*((y+v)*32+x+u)+c]
  signature.push(Math.round(sum/12))
 }
 return signature
}
function assignReviewSkill(tiles,entry,bulk){
 const value=entry.skill.value
 for(const t of tiles){
  if(t!==entry&&!(bulk&&value&&t.group===entry.group&&!t.skill.value))continue
  t.assigned=true
  t.skill.value=value
  t.suggested=false
  t.label.textContent=value?'Selected manually':'Needs review'
  t.row.style.borderColor=value?'#384662':'#ff9862'
 }
 fillLevels(tiles)
}
let iconBundle
function loadGuideIcons(){
 return iconBundle??=fetch('/guide-icons.json').then(r=>r.json()).catch(()=>{iconBundle=null;return {}})
}
function skillLegend(job,groups){
 const legend=document.createElement('details')
 legend.className='guideLegend'
 legend.open=window.matchMedia('(min-width: 760px)').matches
 legend.innerHTML='<summary>'+esc(job.name)+' · Skill Legend</summary><div class="legendList" tabindex="0" aria-label="Class skill icons"></div>'
 const list=legend.querySelector('.legendList'),images=[]
 for(const [id,title] of skills.entries()){
  const entries=groups[id]||[]
  const group=document.createElement('div')
  const label=document.createElement('strong')
  label.textContent=title+(id===10?' · Skip / Farming':'')
  group.append(label)
  for(const item of entries){
   const line=document.createElement('div'),icon=document.createElement('img'),name=document.createElement('span')
   icon.width=icon.height=28;icon.alt='';icon.referrerPolicy='no-referrer'
   icon.onerror=()=>{icon.hidden=true}
   name.textContent=item.name+(item.alternate?' (alternate)':'')
   line.append(icon,name);group.append(line);images.push({icon,item})
  }
  list.append(group)
 }
 loadGuideIcons().then(local=>{
  for(const {icon,item} of images)icon.src=renArt[item.icon]||kannaArt[item.icon]||local[item.icon]||item.icon
 })
 return legend
}
async function wikiSamples(groups){
 const local=await loadGuideIcons()
 const samples=[]
 await Promise.allSettled(groups.flatMap((group,id)=>(group||[]).map(async item=>{
  let image
  const source=renArt[item.icon]||kannaArt[item.icon]||local[item.icon]
  if(source){
   try{
    const bytes=Uint8Array.from(atob(source.split(',')[1]),c=>c.charCodeAt(0))
    image=await createImageBitmap(new Blob([bytes],{type:'image/png'}))
   }catch{}
  }
  for(const url of image?[]:['/plans?icon='+encodeURIComponent(item.icon),item.icon]){
   try{
    const r=await fetch(url,{signal:AbortSignal.timeout(5000),referrerPolicy:'no-referrer'})
    if(!r.ok)continue
    image=await createImageBitmap(await r.blob())
    break
   }catch{}
  }
  if(!image)return
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  for(const size of [32,36,40,48,56,64,70]){
   ctx.fillStyle='#151625';ctx.fillRect(0,0,64,64)
   ctx.drawImage(image,32-size/2,32-size/2,size,size)
   samples.push({id,name:item.name,signature:iconSignature(ctx)})
  }
  image.close?.()
 })))
 return samples
}
function identifyIcon(group,samples,distance){
 const best=new Map()
 for(const item of samples){
  const score=distance(group,item.signature)
  if(score<(best.get(item.id)?.score??Infinity))best.set(item.id,{...item,score})
 }
 const [first,second]=[...best.values()].sort((a,b)=>a.score-b.score)
 if(!first||first.score>42||second&&second.score-first.score<Math.max(6,first.score*.23))return null
 return first
}
function guideList(){
 const items=settings.jobs.flatMap((job,id)=>{
  const uploaded=paths[id]?.length>0
  const guide=uploaded?paths[id]:id===2?shadowerGuide:null
  if(!guide)return []
  const count=guide.length
  return ['<div class="line"><b class="grow">'+esc(job.name)+'</b><small>'+(uploaded?'Uploaded':'Built-in')+' · '+count+' milestone'+(count===1?'':'s')+'</small>'+btn(editing===id?'Selected':'Select','17,'+id,editing===id?'on':'')+'</div>']
 })
 return '<h3>Classes with Guides</h3>'+items.join('')
}
function mergeStatTargets(tiles,targets){
 const steps=[]
 for(let pos=0;pos<=tiles.length;pos++){
  if(pos)steps.push({...tiles[pos-1],source:'tile '+pos})
  for(const t of targets)if(t.after===pos)steps.push({...t,source:skills[+t.skill.value]})
 }
 return steps
}
async function saveAndVerifyGuide(id,path){
 const response=await fetch('/plans',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,path}),signal:AbortSignal.timeout(15000)})
 if(response.status===403)throw Error('Check that you are signed in as the owner.')
 if(response.status===400)throw Error('The server rejected the guide. Check the class, milestone count and levels.')
 if(!response.ok)throw Error('Save failed (HTTP '+response.status+'). Please try again.')
 const check=await fetch('/plans',{cache:'no-store',signal:AbortSignal.timeout(15000)})
 if(!check.ok||JSON.stringify((await check.json()).paths?.[id])!==JSON.stringify(path))throw Error('The saved guide could not be verified. Your edits are still here.')
}
function manualStatPanel(review,count){
 const panel=document.createElement('fieldset')
 panel.innerHTML='<label class="quest"><input type="checkbox"> Enter HEXA Stat Manually</label><div hidden><p>For each missing core, enter the image tile number it should follow. Use 0 to place it first. Leave the position blank to omit that core. Cores at the same position follow numerical order.</p></div>'
 const toggle=panel.querySelector('input'),fields=panel.querySelector('div')
 toggle.onchange=()=>{fields.hidden=!toggle.checked}
 const controls=[14,15,16].map(id=>{
  const row=document.createElement('div')
  row.className='line'
  row.innerHTML='<b class="grow">'+skills[id]+'</b><label>After Tile #<input type="number" min="0" max="'+count+'" placeholder="Omit" style="width:90px"></label><label>Target Level<input type="number" min="1" max="20" value="20" style="width:90px"></label>'
  fields.append(row)
  const [position,level]=row.querySelectorAll('input')
  return {skill:{value:String(id)},position,level,row}
 })
 review.append(panel)
 return (tiles,issue)=>{
  if(!toggle.checked)return []
  const targets=[]
  for(const t of controls){
   const p=t.position
   if(!p.checkValidity()){
    issue(t,p,skills[+t.skill.value]+' · Enter a whole tile number from 0 to '+count+'.');continue
   }
   if(!p.value)continue
   if(tiles.some(tile=>tile.skill.value===t.skill.value)){
    issue(t,p,skills[+t.skill.value]+' is also assigned at tile #'+(tiles.findIndex(v=>v.skill.value===t.skill.value)+1)+'. Clear the manual position or skip that tile.');continue
   }
   targets.push({...t,after:+p.value})
  }
  if(controls.every(t=>!t.position.value&&t.position.validity.valid))issue(controls[0],controls[0].position,'Enter a position for at least one core or uncheck manual entry.')
  return targets
 }
}
async function imageGuide(file,initial){
 const box=document.createElement('dialog')
 box.style.width='min(1190px,96vw)'
 document.body.append(box)
 box.onclose=()=>box.remove()
 box.innerHTML='<h2>Import Guide Image</h2><label>Confirm Class<select required name="guideClass"><option value="">Select the class shown in the image…</option>'+settings.jobs.map((j,n)=>'<option value="'+n+'">'+esc(j.name)+(n===initial?' (currently selected)':'')+'</option>').join('')+'</select></label><p>Confirm the class to scan the image. Check the highlighted tiles before publishing. For best results, use a screenshot of just the guide.</p><canvas style="width:100%;max-height:38vh;object-fit:contain"></canvas><section><button class="cta">Scan Image</button> <button>Cancel</button></section><div role="status"></div><div class="review"></div>'
 box.showModal()
 const [read,cancel]=box.querySelectorAll('button'),preview=box.querySelector('canvas'),status=box.querySelector('[role=status]'),review=box.querySelector('.review')
 cancel.onclick=()=>box.close()
 read.disabled=true
 let img
 try{img=await createImageBitmap(file);if(img.width*img.height>32000000)throw Error()}catch{status.textContent='Choose a PNG, JPEG or WebP image under 32 megapixels.';return}
 preview.width=img.width;preview.height=img.height
 const ctx=preview.getContext('2d',{willReadFrequently:true})
 const draw=()=>ctx.drawImage(img,0,0)
 draw()
 read.disabled=false
 const picker=box.querySelector('[name=guideClass]')
 picker.onchange=()=>{review.replaceChildren();draw();if(picker.value)read.onclick()}
 read.onclick=async()=>{
 if(!Object.keys(catalog).length){
  try{catalog=normalizeCatalog(await (await fetch('/hexa.json')).json())}catch{status.textContent='Could not load the class catalog. Try scanning again.';return}
 }
 if(!picker.value){status.textContent='Select a class to confirm the guide destination.';picker.focus();return}
 const id=Number(picker.value),job=settings.jobs[id]
 const data=catalog[job.name.replace(/^BowMaster$/i,'Bow Master')]
 const groups=data?[...data.skill.slice(0,2),...data.mastery,...data.boost,...data.common.slice(0,2),data.skill[2],data.common[2]]:[]
 const options='<option value="">Choose skill…</option><option value="-1">Skip / Farming</option>'+skills.map((s,i)=>i===10?'':'<option value="'+i+'">'+esc([...new Set(groups[i]?.map(g=>g.name))].join(' / ')||s)+'</option>').join('')
  draw()
  const positions=detectTiles(ctx.getImageData(0,0,preview.width,preview.height)).map(pos=>pos.map(Math.round)),count=positions.length
  if(!count||count>360){status.textContent='Could not isolate a guide of up to 360 tiles. Try a tighter crop with visible gaps between icons.';return}
  const readings=analyzeOriginal(ctx,positions,levelReader()),tiles=[],clusters=[]
  ctx.strokeStyle='#42fac9'
  for(const pos of positions)ctx.strokeRect(...pos)
  const memoryKey='guideIcons:'+id
  let learned=[]
  try{learned=JSON.parse(localStorage.getItem(memoryKey)||'[]')}catch{}
  function distance(a,b){
   let diff=0
   for(let k=0;k<a.length;k++)diff+=Math.abs(a[k]-b[k])
   return diff/a.length
  }
  review.innerHTML='<h3>Review Milestones</h3><p>Read left to right, then down. Use each dropdown to correct one tile. You can select the same skill more than once. Check every match and level before publishing. This browser remembers confirmed icons for the next import. Skip farming tiles and empty cells.</p>'
  status.textContent=count+' tiles · '+job.name
  const readStats=manualStatPanel(review,count)
  const grid=document.createElement('div')
  grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:10px'
  const bulkLabel=document.createElement('label')
  bulkLabel.className='quest'
  bulkLabel.innerHTML='<input type="checkbox"> Also fill unassigned tiles with the same icon'
  const bulk=bulkLabel.querySelector('input')
  const layout=document.createElement('div')
  layout.className='guideLayout'
  const style=document.createElement('style')
  style.textContent=`
   .review [aria-invalid=true]{outline:2px solid #ff8268;outline-offset:2px}
   .review .guideIssue{display:block;color:#ffb29b;margin-top:8px;white-space:normal}
   .review div:has(>.guideIssue){background:#371e2b;flex-wrap:wrap}
   .guideLayout{display:grid;grid-template-columns:245px minmax(0,1fr);gap:16px;align-items:start;margin-top:12px}
   .guideLayout .guideLegend{position:sticky;top:0;z-index:2;margin:0;padding:0;border:1px solid #36496b;border-radius:12px;background:#101c33;color:#edf3ff;overflow:hidden}
   .guideLegend summary{padding:12px;font-weight:700;font-size:14px;cursor:pointer;background:#192b49}
   .guideLegend .legendList{max-height:calc(85vh - 128px);overflow:auto;padding:0 11px 10px}
   .legendList>div{padding:8px 0;border-bottom:1px solid #2c3d59}
   .legendList strong{font-size:12px;color:#9fc6ff}
   .legendList>div>div{display:flex;align-items:center;gap:8px;margin-top:5px;font-size:12px;line-height:1.35;overflow-wrap:anywhere}
   .legendList img{flex:none;width:28px;height:28px}
   @media(max-width:759px){.guideLayout{grid-template-columns:minmax(0,1fr)}.guideLegend .legendList{max-height:30vh}}
  `
  layout.append(skillLegend(job,groups),grid)
  review.append(bulkLabel,style,layout)
  let hint='Checking icons…'
  const updateStatus=()=>{status.textContent=job.name+' · '+count+' tiles · '+tiles.filter(t=>!t.skill.value).length+' unassigned. '+hint}
  for(let n=0;n<count;n++){
   const row=document.createElement('div')
   row.style.cssText='border:1px solid #384662;padding:10px;border-radius:10px;min-width:0'
   row.innerHTML='<b>#'+(n+1)+'</b> <canvas width="64" height="64" style="vertical-align:middle"></canvas> <input aria-label="Level '+(n+1)+'" type="number" min="1" max="30" placeholder="Lv." style="width:76px"><select aria-label="Skill '+(n+1)+'" style="width:100%">'+options+'</select>'
   grid.append(row)
   const tile=row.querySelector('canvas').getContext('2d',{willReadFrequently:true}),skill=row.querySelector('select'),level=row.querySelector('input')
   const {signature,badge}=readings[n]
   tile.canvas.width=positions[n][2];tile.canvas.height=positions[n][3]
   tile.canvas.style.width="64px";tile.canvas.style.height="64px"
   tile.drawImage(img,-positions[n][0],-positions[n][1])
   let group=clusters.find(g=>distance(g,signature)<18)
   if(!group){clusters.push(signature);group=signature}
   const match=learned.find(g=>distance(g.signature,group)<14)
   if(match)skill.value=String(match.id)
   const note=document.createElement('small')
   row.append(note)
   const label=document.createElement('div')
   label.textContent=match?'Saved match':'Checking wiki icons…'
   row.append(label)
   const entry={skill,level,group,row,note,label,badge}
   tiles.push(entry)
   level.oninput=()=>{entry.manual=!!level.value;note.textContent='Edited'}
   level.onchange=()=>fillLevels(tiles)
   skill.onchange=()=>{
    assignReviewSkill(tiles,entry,bulk.checked)
    updateStatus()
   }
  }
  fillLevels(tiles)
  wikiSamples(groups).then(samples=>{
   if(!grid.isConnected)return
   const matches=new Map(clusters.map(g=>[g,identifyIcon(g,samples,distance)]))
   for(const t of tiles){
    if(t.skill.value||t.assigned)continue
    const found=matches.get(t.group)
    if(!found){t.label.textContent='Needs review';t.row.style.borderColor='#ff9862';continue}
    t.skill.value=String(found.id===10?-1:found.id)
    t.suggested=true
    t.label.textContent='Wiki suggestion · '+found.name
   }
   fillLevels(tiles)
   hint=samples.length?'Verify suggested names and levels.':'No reference icons loaded. Select skills manually.'
   updateStatus();resetCheck()
  })
  const publish=document.createElement('button'),msg=document.createElement('div')
  const title='Publish '+job.name+' Guide'
  publish.className='cta';publish.textContent=title
  msg.setAttribute('role','status')
  review.append(msg,publish)
  let pendingPath='',checked=false,saving=false
  function validate(){
   review.querySelectorAll('.guideIssue').forEach(el=>el.remove())
   review.querySelectorAll('[aria-invalid=true]').forEach(el=>el.removeAttribute('aria-invalid'))
   msg.replaceChildren()
   const path=[],seen={},issues=[]
   function issue(t,field,text){
    issues.push({field,text})
    if(!field)return
    field.setAttribute('aria-invalid','true')
    const note=document.createElement('small')
    note.className='guideIssue';note.textContent=text
    t.row.append(note)
   }
   const targets=readStats(tiles,issue)
   for(const t of mergeStatTargets(tiles,targets)){
    if(t.skill.value==='-1')continue
    const key=+t.skill.value,g=+t.level.value
    const where=t.position?t.source:'Tile #'+t.source.split(' ')[1]
    if(!t.skill.value){issue(t,t.skill,where+' · Choose a skill or select Skip / Farming.');continue}
    const name=t.position?'':' · '+(groups[key]?.[0]?.name||skills[key])
    if(!Number.isInteger(g)||g<1||g>cap(key)){
     issue(t,t.level,where+name+' · Enter a whole level from 1 to '+cap(key)+'.');continue
    }
    if(seen[key]&&g<=seen[key].g){
     issue(t,t.level,where+name+' · Level '+g+' must exceed level '+seen[key].g+' at '+seen[key].where+'. Check both assignments.');continue
    }
    seen[key]={g,where};path.push([key,g])
   }
   if(path.length>360)issue(null,null,'Remove '+(path.length-360)+' milestones to fit the 360-milestone limit.')
   if(!path.length&&!issues.length)issue(null,null,'Include at least one milestone.')
   if(issues.length){
    msg.innerHTML='<h3>Guide not published · '+issues.length+' '+(issues.length===1?'issue':'issues')+'</h3><p>Select an issue to jump to the highlighted field.</p>'
    const list=document.createElement('div')
    list.style.cssText='max-height:24vh;overflow:auto;display:grid;gap:6px'
    for(const {field,text} of issues){
     const link=document.createElement(field?'button':'p')
     link.textContent=text;link.style.cssText='text-align:left;color:#ffb29b;white-space:normal'
     if(field)link.onclick=()=>{field.focus({preventScroll:true});field.scrollIntoView({block:'center'})}
     list.append(link)
    }
    msg.append(list)
    return null
   }
   return {path,targets}
  }
  function resetCheck(){
   if(!checked||saving)return
   pendingPath='';publish.textContent=title
   if(validate())msg.textContent='All checks passed. Select Publish to review the changes.'
  }
  review.onchange=resetCheck
  publish.onclick=async()=>{
   if(saving)return
   checked=true
   const result=validate()
   if(!result){pendingPath='';publish.textContent=title;msg.scrollIntoView({block:'center'});return}
   const {path,targets}=result
   if(!admin||playerView){msg.textContent='Publishing requires Owner View.';return}
   const body=JSON.stringify({id,path})
   if(pendingPath!==body){
    pendingPath=body
    msg.textContent='Replace the default '+job.name+' guide with '+path.length+' milestones? '+targets.map(t=>skills[+t.skill.value]+' to level '+t.level.value+' '+(t.after?'after tile #'+t.after:'at the start')+'. ').join('')+'Character levels and custom orders will stay unchanged.'
    publish.textContent='Confirm Publication'
    publish.scrollIntoView({block:'center'})
    return
   }
   saving=true;review.inert=true;msg.textContent='Saving and verifying the guide…'
   picker.disabled=true;publish.disabled=true;cancel.disabled=true;read.disabled=true;box.oncancel=e=>e.preventDefault()
   try{
    await saveAndVerifyGuide(id,path)
    const confirmed=[]
    for(const signature of clusters){
     const ids=new Set(tiles.filter(t=>t.group===signature).map(t=>+t.skill.value))
     if(ids.size===1&&[...ids][0]>=0)confirmed.push({signature,id:[...ids][0]})
    }
    try{localStorage.setItem(memoryKey,JSON.stringify(confirmed))}catch{}
    editing=id;paths[id]=path;box.close();render()
    const success=document.createElement('p')
    success.setAttribute('role','status');success.textContent=job.name+' guide published and verified · '+path.length+' milestones.'
    root.querySelector('nav')?.after(success);success.scrollIntoView({block:'center'})
   }catch(error){saving=false;review.inert=false;pendingPath='';publish.textContent=title;msg.textContent='Publication not confirmed. '+error.message+' Your edits are still available.';picker.disabled=false;publish.disabled=false;cancel.disabled=false;read.disabled=false;box.oncancel=null}
  }
  review.scrollIntoView({block:'start'})
 }
}

function render(){
const draft=root.querySelector('#matrix')
const prior=draft?.dataset.character===String(c)&&p===0?new FormData(draft):null
if(!data.roster){
let roster=[]
for(let job of [0,1]){
let old=data[job]
if(old&&(old.log.length||Object.keys(old.over).length||old.l.some((v,i)=>v!==Number(!i))||old.g.some(v=>v!==10)||!old.q||old.d!==1||old.e!==1||old.f!==50))roster.push({...old,name:classes[job],job})
}
data={roster}}
let roster=data.roster
const owner=roster.find(x=>x.q)
for(const x of roster)if(x!==owner&&x.q)x.q=false
if((p===5&&(!admin||playerView))||(p>0&&p<4))p=0
if(!roster[c]){c=0;if(p!==5)p=4}
a=roster[c]||fresh('',0)
schedule(a)
reconcileOpening()
const locked=owner&&owner!==a
const questNote=locked?'<p>The 5K Monster Quest is assigned to '+esc(owner.name)+'. Turn it off there to switch characters.</p>':''
let names=settings.jobs.map(x=>esc(x.name))
while(a.l.length<skills.length)a.l.push(0)
let pathForClass=(a.custom??paths[a.job]??(a.job===2?shadowerGuide:[])).filter(([id])=>id!==10)
let list=ledger(),actual=list.filter(x=>x.date<=t&&x.state!=='Planned'),sum=k=>k==="e"?balance(actual):actual.reduce((s,x)=>s+x[k],0),plan=forecast(list,pathForClass)
let html='<header><strong><i>✦</i> Dailystory</strong>'+(admin?'<div class="views" role="group" aria-label="Site view">'+btn('Owner View','18,0',playerView?'':'on')+btn('Player View','18,1',playerView?'on':'')+'</div>':'')+(roster.length?sel(roster.map(x=>esc(x.name)),c,'leaf(1,+this.value)'):'')+btn(cloud?'Cloud · Switch to Local':'Local · Use Account',2)+'</header><div id="resets"></div><nav>'+tabs.map((x,i)=>!(i===4||(i===0&&roster.length)||(i===5&&admin&&!playerView))?'':btn(x,'0,'+i,p===i?'on':'')).join('')+'</nav>'+problem
if(p===5)html+=library()
let job=catalog[settings.jobs[a.job].name.replace(/^BowMaster$/i,'Bow Master')]
let groups=job?[...job.skill.slice(0,2),...job.mastery,...job.boost,...job.common.slice(0,2),job.skill[2],job.common[2]]:[]
let setupFields,finishSetup
if(!p){
const item=(fragment,label)=>'<span class="currency"><img alt="" referrerpolicy="no-referrer" onerror="this.remove()" src="https://media.maplestorywiki.net/yetidb/'+(fragment?'Etc_Sol_Erda_Fragment':'Use_Sol_Erda')+'.png">'+label+'</span>'
const amount=(e,f)=>'<div class="yield">'+item(false,e+' Sol Erda')+item(true,f+' fragments')+'</div>'
html+='<div class="dash"><div class="rail"><article class="profile">'+avatar(a)+'<div><small>GMS · HEROIC</small><h1>'+esc(a.name)+'</h1>'+names[a.job]+' '+summary(a.ranking)+'</div></article>'
setupFields=(a.ranking?.level?'<small>Level '+Number(a.ranking.level)+' · Sol Erda cap '+limit()+'</small>':'<label>Character Level<select name="limit" onchange="this.form.elements.e.max=this.value">'+[20,25,30].map((n,index)=>'<option value="'+n+'" '+(limit()===n?'selected':'')+'>'+['260–274','275–289','290+'][index]+' · cap '+n+'</option>').join('')+'</select></label>')+field(item(false,'Current Sol Erda'),'e',sum('e'),'number',limit())+field(item(true,'Current Fragments'),'f',Math.max(0,sum('f')))+'<label>Weekly Dungeon<select name="d">'+dungeons.map((label,index)=>'<option value="'+index+'" '+(index===a.d?'selected':'')+'>'+label+'</option>').join('')+'</select></label><label class="quest"><input type="checkbox" name="q" '+(locked?"disabled ":"")+(a.q?'checked':'')+'>5K Monster Quest</label>'+questNote
const already=events(week)
setupFields+='<fieldset><legend>Rewards Already Included This Week</legend>'+['5K Monster Quest','Selected Weekly Dungeon'].map((label,i)=>'<label class="quest"><input type="checkbox" name="inc'+i+'" '+(already[i].state==='Completed'?'checked ':'')+((already[i].state==='Completed')||(!i&&(locked||claimed(week)&&claimed(week)!==a))?'disabled':'')+'>'+label+'</label>').join('')+'</fieldset>'
finishSetup=v=>{
if((v.inc0&&!v.q&&!already[0].included)||(v.inc1&&!+v.d&&!already[1].included))return alert('Enable the matching weekly activity first.')
if(!a.ranking?.level&&[20,25,30].includes(+v.limit))a.limit=+v.limit
if(+v.e>limit())return alert('Sol Erda cap: '+limit())
const firstSetup=!a.calculatorReady
if(firstSetup){a.autoStart=t;a.autoOrder=Date.now()+1}
const changeE=Number(v.e)-balance(actual),changeF=Number(v.f)-sum('f')
if(!a.calculatorReady||changeE||changeF)a.log.push({initial:!a.calculatorReady,name:'Balance Adjustment',date:t,order:Date.now(),e:changeE,f:changeF,adjust:true})
if(a.d!==+v.d){a.d=+v.d;[a.e,a.f]=settings.rewards[a.d]}
a.q=!locked&&!!v.q;a.calculatorReady=true;storeRoutine()
for(let i of [0,1]){
const key=week+'_'+i
if(v['inc'+i]&&already[i].state!=='Completed'){
if(already[i].state==='Automatic')a.over[key]={...already[i],state:'Completed'}
else markIncluded(i)
}
}
save()
}
html+='<article class="calc"><div class="nodehead"><h2 class="grow">Fragment Calculator</h2>'+(a.calculatorReady?'<button type="button" class="gear" title="Restart Calculator Setup" aria-label="Restart Calculator Setup" onclick="leaf(4)">⚙</button>':'')+'</div>'
if(!a.calculatorReady)html+='<form id="setup"><p>Set up '+esc(a.name)+'’s inventory and weekly rewards. Check the rewards already included in your balance so they won’t be added twice.</p>'+setupFields+'<button class="cta">Save Setup</button></form></article>'
else{
html+='<div class="stock"><div>'+item(false,'Sol Erda')+'<b>'+sum('e').toLocaleString()+' / '+limit()+'</b></div><div>'+item(true,'Fragments')+'<b>'+sum('f').toLocaleString()+'</b></div></div><div class="actions">'+btn('Additional Frags',3,'cta')+'</div><hr><b>This Week</b><p>'+fmt(week)+' – '+fmt(week+6)+'</p><small>Rewards are added automatically on Thursdays. Changes here apply only to this week. Use ⚙ to change your weekly routine.</small>'
const current=events(week)
let weeklyE=0,weeklyF=0
for(const i of [1,0]){
const x=current[i],enabled=x.state!=='Off'&&x.state!=='Skipped'
const [re,rf]=weeklyReward(x,i)
if(enabled){weeklyE+=re;weeklyF+=rf}
html+='<hr><b>'+esc(!i?'5K Monster Quest':i&&x.name==='None'?'No Dungeon':x.name)+'</b><small class="autoStatus">'+({Automatic:'Counted',Planned:'Expected',Off:'Off',Skipped:'Excluded'}[x.state]||'')+'</small>'+ (enabled?amount(re,rf):'')+weeklyAction(i)
}
html+='<hr><b>This Week’s Rewards</b>'+amount(weeklyE,weeklyF)
html+='</article>'+historyPanel(list)
}
const showVersion=a.job===2&&!paths[2]&&!a.custom
html+='</div><div class="board"><article><div class="nodehead"><h2 class="grow">HEXA Matrix</h2>'+ (a.matrixReady?btn('Update Levels',40):'')+(showVersion?'<small style="text-align:right">Guide · GMS v.273</small>':'')+'</div>'
const editingLevels=!a.matrixReady||editingMatrix===a
const nodeName=i=>esc(groups[i]?.[0]?.part?'Rising Azure Dragon: Heartbound Verse':groups[i]?.[0]?.name||skills[i])
const art=i=>(i===1||i===5)&&job===catalog.Ren&&job?groups[i].map(entry=>wikiIcon(entry)).join(''):wikiIcon(groups[i]?.[0],settings.jobs[a.job].icons[i]||'◇')
const next=pathForClass.findIndex(([i,target])=>a.l[i]<target)
const focus=pathForClass[next]?.[0]
if(editingLevels){
html+='<form id="matrix"><p>Enter your current levels. Use 0 for locked abilities. Skills in the same node share a level.</p>'
}else if(next>=0){
const levels=[...a.l]
let count=0,available=[sum('e'),sum('f')]
for(let step=next;step<pathForClass.length&&count<2;step++){
const i=pathForClass[step][0],start=levels[i]
if(start>=pathForClass[step][1])continue
const milestones=[]
for(let cursor=step;cursor<pathForClass.length;cursor++){
const [id,goal]=pathForClass[cursor]
if(levels[id]>=goal)continue
if(id!==i)break
milestones.push({goal,when:plan.dates[cursor],ready:plan.immediate[cursor]})
levels[i]=goal
step=cursor
}
const target=levels[i],date=plan.dates[step]
let e=0,f=0
for(let l=start;l<target;l++){const [u,v]=price(i,l);e+=u;f+=v}
const left=plan.leftovers[step]
const de=available?Math.max(0,e-available[0]):null,df=available?Math.max(0,f-available[1]):null
const maxIndex=pathForClass.findIndex(([id,g])=>id===i&&g===cap(i))
const timing=!a.calculatorReady?'Set up the Fragment Calculator to see an estimate.':!date?'Add more income to see an estimated date.':date===t?(plan.immediate[step]?'Ready now':'Expected today after planned rewards'):'Estimated level '+target+' · '+fmt(date)
html+='<section class="focusBox '+(count?'after':'')+'"><div class="nodehead">'+art(i)+'<div><small>'+(count?'Focus After':'Focus Next')+'</small><h2>'+nodeName(i)+'</h2><small>Level '+start+' → '+target+' · '+(target-start)+' level'+(target-start===1?'':'s')+(target===cap(i)?' to max':'')+'</small></div></div><strong>'+timing+'</strong><div>'+(i>=14?'Estimated Cost':'Upgrade Cost')+amount(e,f)+'</div>'
if(a.calculatorReady){
html+='<div>Still Needed'+(available?amount(de,df):'<p>Waiting for the first upgrade estimate.</p>')+'</div><p class="leftover">'+(left?'After reaching level '+target+', you’ll have <b>'+left[0]+' Sol Erda</b> and <b>'+left[1].toLocaleString()+' fragments</b> left.':'Your remaining balance depends on when you earn the missing materials.')+'</p>'
if(milestones.length>1)html+='<small>'+milestones.map(({goal,when,ready})=>!when?'Level '+goal+' needs more income.':ready?'You can reach level '+goal+' now.':'You can reach level '+goal+' by '+fmt(when)+'.').join('<br>')+'</small>'
if(maxIndex>step&&plan.dates[maxIndex])html+='<small>Estimated Date for Max Level · '+fmt(plan.dates[maxIndex])+'</small>'
}
html+='</section>'
available=left;count++
}
}else html+='<p>'+(pathForClass.length?'All milestones reached.':'No bossing guide has been added for this class yet.')+'</p>'
if(!editingLevels){
if(!showVersion)html+='<p>'+(a.custom?'Your Custom Order':'Bossing Guide')+'</p>'
}
for(const [title,ids] of [['Skill',[0,1,12]],['Mastery',[2,3,4,5]],['Boost',[6,7,8,9]],['Common',[11,13]],['HEXA Stat',[14,15,16]]]){
html+='<h3>'+title+'</h3><div class="nodes">'+ids.map(i=>'<div class="node '+(!editingLevels&&i===focus?'priority':'')+'"><div class="nodehead">'+art(i)+'<div class="grow"><b>'+nodeName(i)+'</b><small>'+ (groups[i]?.slice(groups[i]?.[0]?.part?0:1).filter(x=>!x.alternate).map(x=>esc(x.part||x.name)).join(' / ')||skills[i])+'</small></div>'+(editingLevels?'<input aria-label="'+nodeName(i)+' level" required type="number" min="0" max="'+cap(i)+'" name="level'+i+'" value="'+a.l[i]+'">':'<b>'+a.l[i]+' / '+cap(i)+'</b>')+'</div>'+(editingLevels?'':'<progress value="'+a.l[i]+'" max="'+cap(i)+'"></progress>')+'</div>').join('')+'</div>'
}
if(editingLevels)html+='<div class="actions"><button class="cta">Save Levels</button>'+(a.matrixReady?btn('Cancel',41):'')+'</div></form>'
else html+='<details><summary>Customize Upgrade Order</summary><section>'+btn('Add Milestone',20)+btn('Restore Default',21)+'</section>'+pathForClass.map(([i,g],j)=>'<div class="line"><b class="grow">'+nodeName(i)+' · Lv. '+g+'</b>'+(a.l[i]>=g?'Reached':a.calculatorReady?fmt(plan.dates[j]):'')+(j?btn('Move up','22,'+j):'')+btn('Remove','23,'+j)+'</div>').join('')+'</details>'
html+='<p>Dates assume you spend your balance and weekly rewards in order. Update your balance after spending. Stat costs assume 14 fragments per level plus unlock costs at level 0. Caps and prerequisites are excluded.</p></article></div></div>'
}
if(p===4)html+='<section class="banner"><div class="grow"><small>GMS · HEROIC</small><h1>Characters</h1></div>'+btn('Add Manually',15)+btn('Find Character',31,'cta')+'</section><article>'+(roster.map((x,b)=>'<div class="line">'+avatar(x)+'<div class="grow"><b>'+esc(x.name)+'</b><br><small>'+names[x.job]+' '+summary(x.ranking)+'</small></div>'+btn('Rename','16,'+b)+btn('Open','1,'+b,'cta')+'</div>').join('')||'<h2>Start Your Roster</h2><p>Add a character and choose a supported class to begin tracking progress.</p>')+'</article>'
if(p===4&&admin&&!playerView)html+='<article><h2>Manage class plans</h2><p>Choose a class, then review an image or upload a CSV to update its default guide.</p>'+sel(names,editing,'leaf(17,+this.value)')+' <small>'+((paths[editing]||(editing===2?shadowerGuide:[])).length)+' milestones</small><section>'+btn('Class & skill icons',24)+btn('Add class',25)+btn('Dungeon defaults',26)+btn('Upgrade Costs',27)+'</section><label>Import Guide Image<input type="file" accept="image/png,image/jpeg,image/webp" onchange="leaf(42,this.files[0]);this.value=null"></label><section><a download="template.csv" href="data:text/csv;charset=utf-8,skill%2Clevel%0AOrigin%2C10%0AMastery%20I%2C15">CSV template</a><input aria-label="Upload priorities" type="file" accept=".csv" onchange="leaf(14,this.files[0])"></section><details><summary>Accepted skill names</summary>'+skills.join(', ')+'</details>'+guideList()+'</article>'
root.innerHTML=html+'<footer>Dailystory · Created by Vermili0n</footer><dialog></dialog>';tick()
const matrixForm=root.querySelector('#matrix')
if(matrixForm){matrixForm.dataset.character=String(c);if(prior)for(let [k,v] of prior)matrixForm.elements[k].value=v}
if(matrixForm)matrixForm.onsubmit=event=>{
event.preventDefault()
const values=new FormData(matrixForm)
a.l=a.l.map((l,i)=>values.has('level'+i)?Number(values.get('level'+i)):l)
a.matrixReady=true;editingMatrix=null;save()}
const setupForm=root.querySelector('#setup')
if(setupForm)setupForm.onsubmit=event=>{event.preventDefault();finishSetup(Object.fromEntries(new FormData(setupForm)))}
window.leaf=async(k,i,j)=>{
if(k===42&&admin&&!playerView&&i)return imageGuide(i,editing)
if(k===40||k===41){editingMatrix=k===40?a:null;render();return}

if(k===20)return modal('Add Milestone','<label>Skill<select name="skill">'+skills.map((x,b)=>b===10?'':'<option value="'+b+'">'+esc(groups[b]?.[0]?.name||x)+'</option>').join('')+'</select></label>'+field('Target Level','goal',10,'number',30),v=>{if(+v.goal<1||+v.goal>cap(+v.skill))return alert('Check the maximum level for this node.');a.custom=[...pathForClass,[+v.skill,+v.goal]];save()})
if(k===21){delete a.custom;save();return}
if(k===22||k===23){let q=[...pathForClass];let item=q.splice(i,1)[0];if(k===22)q.splice(i-1,0,item);a.custom=q;save();return}
if(k>=24&&admin&&!playerView){
let next=structuredClone(settings),job=next.jobs[editing]
if(k===24||k===25)return modal(k===25?'Add class':'Class settings',field('Name','name',k===25?'':job.name,'text')+field('Class symbol or emoji','icon',k===25?'✦':job.icon,'text')+'<label><input name="enabled" type="checkbox" '+(job.enabled||k===25?'checked':'')+'> Available to new characters</label>'+skills.slice(0,12).map((x,b)=>field(x+' symbol','s'+b,job.icons[b],'text')).join(''),v=>{
let newJob={name:v.name.trim(),icon:v.icon,enabled:!!v.enabled,icons:skills.slice(0,12).map((_,b)=>v['s'+b])}
if(!newJob.name||next.jobs.some((x,b)=>(k===25||b!==editing)&&x.name.toLowerCase()===newJob.name.toLowerCase()))return alert('Enter a unique class name.')
next.jobs[k===25?next.jobs.length:editing]=newJob;publish(next)})
if(k===26)return modal('New dungeon selections',dungeons.slice(1).map((x,b)=>'<b>'+x+'</b>'+field('Erda','e'+b,next.rewards[b+1][0])+field('Fragments','f'+b,next.rewards[b+1][1])).join(''),v=>{for(let b=0;b<3;b++)next.rewards[b+1]=[+v['e'+b],+v['f'+b]];publish(next)})
if(k===27)return modal('Upgrade Costs','<label>Node group<select name="group">'+[0,1,3,4,5].map((x,b)=>'<option value="'+x+'">'+['Origin','Ascent','Mastery','Boost','Common'][b]+'</option>').join('')+'</select></label>'+field('Destination level','level',1,'number',30),v=>{if(+v.level<1)return alert('Use levels 1–30.');let index=30*v.group+Number(v.level)-1;document.querySelector('dialog').close();modal('Cost to reach level '+v.level,field('Erda','e',next.costs[index][0])+field('Fragments','f',next.costs[index][1]),z=>{next.costs[index]=[+z.e,+z.f];publish(next)})})
}
if(k===18&&admin){playerView=!!i;localStorage.leafView=i?'player':'owner';render();return}
if(k===31){
const box=document.querySelector('dialog')
box.innerHTML='<form><h2>Find a GMS Character</h2>'+field('Character Name','ign','','text')+'<button class="cta">Search NA and EU</button><div role="status"></div>'+btn('Cancel',32)+'</form>';box.showModal()
const form=box.querySelector('form'),status=form.querySelector('[role=status]'),submit=form.querySelector('button')
form.onsubmit=async event=>{
event.preventDefault()
const ign=form.elements.ign.value.trim()
if(!ign)return
submit.disabled=true;status.textContent='Checking Nexon rankings…'
try{
const result=await fetch('/lookup?ign='+encodeURIComponent(ign),{cache:'no-store'})
if(!result.ok)throw Error()
const {matches,partial}=await result.json()
status.textContent=partial?'Some rankings are unavailable. Try again later.':matches.length?'':'No exact match found. Check the spelling or add the character manually.'
for(const match of matches){
const norm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'')
const job=settings.jobs.findIndex(x=>x.enabled&&norm(x.name)===norm(match.job))
const existing=roster.findIndex(x=>x.name.toLowerCase()===match.name.toLowerCase())
const row=document.createElement('article')
row.innerHTML='<div class="line">'+portrait(match)+'<h2>'+esc(match.name)+'</h2></div><p>'+summary(match)+' · '+esc(match.job)+'<br>'+Number(match.exp).toLocaleString('en-US')+' EXP</p>'
status.append(row)
if(job<0||!match.heroic){row.append('This class or world is not currently supported.');continue}
if(existing>=0&&roster[existing].job!==job){row.append('Existing character has a different class.');continue}
const button=document.createElement('button');button.type='button';button.className='cta';button.textContent=existing>=0?'Update Existing Character':'Add to Roster'
button.onclick=()=>{if(button.disabled)return;button.disabled=true;if(existing<0)c=roster.push(fresh(match.name,job))-1;else c=existing
roster[c].ranking=match;p=0;w=week;save();card(roster[c])}
row.append(button)
}
}catch{status.textContent='Rankings are unavailable. Try again or add the character manually.'}finally{submit.disabled=false}}
return}
if(k===32)return document.querySelector('dialog').close()

if(k===30){browse=Object.keys(catalog)[i];render();return}
if(k===0){p=i;if(p===5&&roster.length&&job)browse=Object.keys(catalog).find(x=>catalog[x]===job)}
if(k===1){c=i;p=0;w=week}
if(k===17){editing=i;render();return}
if(k===15||k===16)return modal(k===15?'Add Character':'Rename Character',field('Character Name','nickname',roster[i]?.name||'','text')+(k===15?'<label>Class<select name="job" required><option value="">Choose a class</option>'+names.map((x,n)=>!settings.jobs[n].enabled?'':'<option value="'+n+'">'+x+'</option>').join('')+'</select></label>':''),v=>{
let name=v.nickname.trim()
if(!name||name.length>32||roster.some((x,n)=>n!==i&&x.name.toLowerCase()===name.toLowerCase()))return alert('Choose a unique name with up to 32 characters.')
if(k===15){c=roster.push(fresh(name,+v.job))-1;p=0;w=week}else {if(roster[i].name!==name)delete roster[i].ranking;roster[i].name=name}
save()})
if(k===2){
await pending
if(cloud){cloud=false;data=JSON.parse(localStorage.hexaleaf||'{}')}
else{try{let v=await (await fetch('/save')).json();if(v===false){location.href='/signin-with-chatgpt?return_to=/';return}
if(v)data=JSON.parse(v)
cloud=true;save();return}catch{return alert('Unable to load your account.')}}}
if(k===4)return modal('Restart Calculator Setup','<p>Enter your current totals. Saving records only the difference and keeps your history and skill levels.</p>'+setupFields,finishSetup)
if(k===3&&i==null)return modal('Additional Frags',field('Source','name','Event','text')+field('Date','date',iso(t),'date')+field('Sol Erda','e',0,'number',30)+field('Fragments','f',0)+'<small>Saved entries cannot be edited or deleted.</small>',v=>{
a.log.push({order:Date.now(),name:v.name,date:num(v.date),e:+v.e,f:+v.f})
save()})
if(k===5)h=num(i)
if(k===6)return modal(skills[i],field('Current Level','l',a.l[i],'number',30)+field('Target Level','g',a.g[i],'number',30),v=>{a.l[i]=+v.l;a.g[i]=+v.g;save()})
if(k===8){
const key=week+'_1'
const prior=a.over[key]
return modal('This Week’s Epic Dungeon','<label>Epic Dungeon<select name="d">'+dungeons.map((name,id)=>'<option value="'+id+'" '+(id===(prior?.d??(prior?.state==='Completed'?dungeons.indexOf(prior.name):a.d))?'selected':'')+'>'+name+'</option>').join('')+'</select></label><p>Next week, your dungeon will revert to '+esc(dungeons[a.d])+'.</p>',v=>{
const d=+v.d
if(prior?.state==='Completed'){
const base=prior.base??weeklyReward(prior,1)
const reward=settings.rewards[d]
const [e,f]=reward.map((v,i)=>v-(prior.included?base[i]:0))
a.over[key]={...prior,d,name:dungeons[d],base,reward,e,f,...(prior.included?{date:t,order:Date.now()}: {})}
}
else if(d===a.d)delete a.over[key]
else a.over[key]={once:true,d,e:settings.rewards[d][0],f:settings.rewards[d][1]}
save()})}
if(k===10){w=Math.min(week+7280,w+i);render();return}
if(k===11){
const key=week+'_'+i,previous=a.over[key]
if(previous?.included&&previous.state==='Completed'&&j===2){
const [e,f]=previous.base??weeklyReward(previous,i)
a.over[key]={...previous,state:'Skipped',previous,date:t,order:Date.now(),e:-e,f:-f}
save();return
}
if(j===2&&previous?.state!=='Skipped')a.over[key]={...events(week)[i],state:'Skipped',previous}
else if(!j&&previous?.state==='Skipped'){if(previous.previous)a.over[key]=previous.previous;else delete a.over[key]}
save();return}
if(k===14&&i&&admin&&!playerView){let id=editing;
let rows=(await i.text()).trim().split(/\r?\n/);if(rows[0].toLowerCase()==='skill,level')rows.shift()
let path=rows.map(s=>{let [name,g]=s.split(',');return [skills.indexOf(name.trim()),Number(g)]})
if(!path.length||path.some(([id,g])=>id<0||!Number.isInteger(g)||g<1||g>cap(id)))return alert('Use an accepted skill name and a level from 1 to 30 per row.')
if(playerView||!confirm('Publish this plan for all '+settings.jobs[id].name+' characters?'))return
try{if(!(await fetch('/plans',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,path})})).ok)throw Error();paths[id]=path;render();return}catch{return alert('Plan could not be saved.')}}
if([0,1,2,5,10].includes(k))render();else save()
}
}
render()
fetch('/hexa.json').then(r=>r.json()).then(v=>{catalog=normalizeCatalog(v);if(!root.querySelector('dialog[open],#setup:focus-within'))render()}).catch(()=>{loadFailed=true;if(p===5)render()})
fetch('/plans').then(r=>r.json()).then(v=>{admin=v.admin===true;if(!admin)playerView=true;paths=v.paths;settings=paths.settings||settings;if(!root.querySelector('dialog[open],#setup:focus-within'))render()}).catch(()=>{problem='<p>Shared plans are unavailable. Refresh the page to try again.</p>';render()})
})()
