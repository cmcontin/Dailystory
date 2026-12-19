const costs=[[0,0],[1,30],[1,35],[1,40],[2,45],[2,50],[2,55],[3,60],[3,65],[10,200],[3,80],[3,90],[4,100],[4,110],[4,120],[4,130],[4,140],[4,150],[5,160],[15,350],[5,170],[5,180],[5,190],[5,200],[5,210],[6,220],[6,230],[6,240],[7,250],[20,500],[5,100],[1,30],[1,35],[1,40],[2,45],[2,50],[2,55],[3,60],[3,65],[10,200],[3,80],[3,90],[4,100],[4,110],[4,120],[4,130],[4,140],[4,150],[5,160],[15,350],[5,170],[5,180],[5,190],[5,200],[5,210],[6,220],[6,230],[6,240],[7,250],[20,500],[7,140],[1,21],[1,26],[1,30],[1,34],[2,38],[2,43],[2,47],[2,51],[8,142],[2,62],[2,69],[3,77],[3,83],[3,91],[3,98],[3,105],[3,112],[3,120],[12,252],[4,128],[4,136],[4,145],[4,152],[4,161],[4,168],[5,177],[5,184],[5,193],[14,357],[3,50],[1,15],[1,18],[1,20],[1,23],[1,25],[1,28],[2,30],[2,33],[5,100],[2,40],[2,45],[2,50],[2,55],[2,60],[2,65],[2,70],[2,75],[3,80],[8,175],[3,85],[3,90],[3,95],[3,100],[3,105],[3,110],[3,115],[3,120],[4,125],[10,250],[4,75],[1,23],[1,27],[1,30],[2,34],[2,38],[2,42],[3,45],[3,49],[8,150],[3,60],[3,68],[3,75],[3,83],[3,90],[3,98],[3,105],[3,113],[4,120],[12,263],[4,128],[4,135],[4,143],[4,150],[4,158],[5,165],[5,173],[5,180],[6,188],[15,375],[7,125],[2,38],[2,44],[2,50],[3,57],[3,63],[3,69],[5,75],[5,82],[14,300],[5,110],[5,124],[6,138],[6,152],[6,165],[6,179],[6,193],[6,207],[7,220],[17,525],[7,234],[7,248],[7,262],[7,275],[7,289],[9,303],[9,317],[9,330],[10,344],[20,750],[4,90],[1,25],[1,30],[1,35],[2,40],[2,45],[2,50],[3,55],[3,60],[9,180],[3,73],[3,81],[3,90],[3,98],[4,107],[4,115],[4,124],[4,132],[4,141],[14,315],[4,151],[5,160],[5,170],[5,179],[5,189],[5,198],[5,208],[5,217],[6,227],[18,450]]
;(()=>{
const day=86400000,iso=n=>new Date(n*day).toISOString().slice(0,10),num=s=>Date.parse(s)/day,t=Math.floor(Date.now()/day),week=t-(t+4)%7,fmt=n=>n==null?'—':new Date(n*day).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}),root=document.querySelector('#root'),classes=['Night Lord','Hero','Shadower','Kanna','Ren','BowMaster','Paladin'],skills=['Origin','Ascent','Mastery I','Mastery II','Mastery III','Mastery IV','Boost I','Boost II','Boost III','Boost IV','Sol Janus','Sol Hecate'],types=[0,1,3,3,3,3,4,4,4,4,5,5],dungeons=['None','High Mountain','Angler Company','Nightmare Paradise'],tabs=['Overview','Weekly activities','Income history','Class plan','Characters','Skill library'],esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let data=JSON.parse(localStorage.hexaleaf||'{}'),c=0,p=4,w=week,h=t+90,a,cloud=false,pending=Promise.resolve()
function save(){
if(!cloud)localStorage.hexaleaf=JSON.stringify(data)
else{let body=JSON.stringify(data);pending=pending.then(async()=>{if(!(await fetch('/save',{method:'POST',headers:{'Content-Type':'application/json'},body})).ok)throw Error()}).catch(()=>alert('Cloud save failed. Retry before closing.'))}
render()}
function events(n){
return [0,1].map(i=>a.over[n+'_'+i]||{name:i?dungeons[a.d]:'5,000 mob quest',e:i?a.e:9,f:i?a.f:90,state:(i?a.d:a.q)&&n>=a.start?'Planned':'Off',date:n+4,i,n})}
function ledger(){
let list=[...a.log]
for(let n=Math.min(a.start,week);n<=t+7300;n+=7)for(let x of events(n))if(x.state==='Completed'||(x.state==='Planned'&&n>=week))list.push({...x,date:x.state==='Planned'?Math.max(t,x.date):x.date})
return list.sort((x,y)=>x.date-y.date)}
function forecast(list,plan){
let e=0,f=0,l=[...a.l],by,dates=[],k=0
for(let x of [{date:t,e:list.filter(x=>x.date<=t).reduce((s,x)=>s+x.e,0),f:list.filter(x=>x.date<=t).reduce((s,x)=>s+x.f,0)},...list.filter(x=>x.date>t),{date:h,state:'check',e:0,f:0}].sort((x,y)=>x.date-y.date)){
if(x.state==='check'){by=[...l];continue}
e+=x.e;f+=x.f
while(k<plan.length){
let [i,g]=plan[k]
if(l[i]>=g){dates.push(Math.max(t,x.date));k++;continue}
let [u,v]=settings.costs[30*types[i]+l[i]]
if(e<u||f<v)break
e-=u;f-=v;l[i]++
}}
return {by,dates}}
const btn=(s,act,cl='')=>'<button class="'+cl+'" onclick="leaf('+act+')" type="button">'+s+'</button>',sel=(arr,v,act)=>'<select aria-label="Selection" onchange="'+act+'">'+arr.map((x,i)=>'<option value="'+i+'" '+(v==i?'selected':'')+'>'+x+'</option>').join('')+'</select>',field=(s,k,v,type='number',max=999999)=>'<label>'+s+'<input required name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+(type==='number'?'min="0" max="'+max+'"':'')+'></label>'
function modal(title,html,fn){
let d=document.querySelector('dialog');d.innerHTML='<form><h2>'+title+'</h2>'+html+'<button class="cta">Save</button><button type="button" onclick="this.closest(\'dialog\').close()">Cancel</button></form>';d.querySelector('form').onsubmit=e=>{e.preventDefault();fn(Object.fromEntries(new FormData(e.target)))};if(d.querySelector("[name=name]")?.value==="Balance adjustment")d.querySelectorAll("input[type=number]").forEach(x=>x.min=-999999);d.showModal()}
let playerView=localStorage.leafView==="player",admin=false,paths={},editing=2,problem=''
let settings={jobs:classes.map((name,i)=>({name,icon:['✧','⚔','🗡','🪭','🌸','🏹','🛡'][i],enabled:i!==0,icons:['✦','✧','❖','◈','✥','✤','⚡','☄','✺','✷','☀','☾']})),rewards:[[0,0],[1,50],[1,65],[2,80]],costs}
function tick(){
const x=document.querySelector('#resets');if(!x)return
let now=Date.now(),next=Math.floor(now/day)+1
const left=end=>{let s=Math.ceil((end*day-now)/1000);return (s>=86400?Math.floor(s/86400)+'d ':'')+[Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')}
x.innerHTML=[['Daily reset',next,'Every day'],['Event weekly',next+(13-next%7)%7,'Wed'],['Weekly bosses',next+(7-next%7)%7,'Thu']].map(([name,end,when])=>'<span><b>'+name+'</b> '+left(end)+'<small>'+when+' · 00:00 UTC</small></span>').join('')
}
setInterval(tick,1000)
function card(a){
const cv=document.createElement('canvas');cv.width=1200;cv.height=960
const ctx=cv.getContext('2d'),bg=ctx.createLinearGradient(0,0,1200,960)
bg.addColorStop(0,'#30244f');bg.addColorStop(1,'#10121b');ctx.fillStyle=bg;ctx.fillRect(0,0,1200,960)
function label(s,x,y,size,col='#ffffff',width=1040){ctx.font='bold '+size+'px system-ui';ctx.fillStyle=col;ctx.fillText(s,x,y,width)}
label('✦  Dailystory     /     GMS HEROIC',60,80,29,'#cdb7ff')
label(a.name,60,170,66);label(settings.jobs[a.job].name+'    ·    HEXA progression    ·    '+iso(t),60,230,32,'#77e4de')
skills.forEach((s,i)=>{let x=60+i%2*560,y=320+Math.floor(i/2)*98;label(s,x,y,28);label(a.l[i]+' / 30',x+360,y,26,'#d6c5ff');ctx.fillStyle='#494563';ctx.fillRect(x,y+22,470,12);ctx.fillStyle='#bb9eff';ctx.fillRect(x,y+22,470*a.l[i]/30,12)})
label('Dailystory by Vermili0n',60,910,24,'#b8b4d8')
let link=document.createElement('a');link.download='Dailystory-'+iso(t)+'.png';link.href=cv.toDataURL();link.click()
}
async function publish(next){
try{if(!(await fetch('/plans',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:'settings',path:next})})).ok)throw Error()
settings=next;render()}catch{alert('Settings could not be published. Check your entries and try again.')}}

function fresh(name,job){return {name,job,l:skills.map((_,i)=>i?0:1),g:skills.map(()=>10),q:false,d:0,e:0,f:0,start:week,over:{},log:[]}}
let catalog={},browse='Hero',loadFailed=false
function wikiIcon(item,fallback='✦'){
return item?'<img width="32" height="32" loading="lazy" referrerpolicy="no-referrer" alt="" src="'+esc(item.icon)+'" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden>'+esc(fallback)+'</span>':esc(fallback)}
function library(){
const keys=Object.keys(catalog),job=catalog[browse]
if(!job)return '<article>'+(loadFailed?'Skill library unavailable. Reload to retry.':'Loading skills…')+'</article>'
return '<section class="banner"><h1 class="grow">HEXA skill library</h1><label>Class · '+keys.length+' available'+sel(keys.map(esc),keys.indexOf(browse),'leaf(30,+this.value)')+'</label></section><p>Skills grouped in the same node level together. Wiki coverage includes other regions and may differ from GMS.</p>'+[['skill','Skill'],['mastery','Mastery'],['boost','Boost'],['common','Common']].map(([key,title])=>'<article><h2>'+title+' nodes</h2>'+job[key].map((group,index)=>'<div class="line"><small>'+(['Origin','Ascent','Skill 3'][index]&&key==='skill'?['Origin','Ascent','Skill 3'][index]:title+' '+(index+1))+'</small><div class="grow twins">'+(group.map(x=>'<div>'+wikiIcon(x)+esc(x.name)+'</div>').join('')||'TBA')+'</div></div>').join('')+'</article>').join('')+'<a target="_blank" rel="noopener" href="'+esc(job.source)+'">MapleStory Wiki · '+esc(browse)+' skills and icons</a>'
}

function summary(m){return m?esc(m.region)+' · '+esc(m.world)+' · Lv. '+esc(m.level):''}
function portrait(m){return m?.image&&/^https:\/\/msavatar\d*\.nexon\.net\/Character\//.test(m.image)?'<img width="94" height="94" referrerpolicy="no-referrer" alt="" src="'+esc(m.image)+'">':''}
function avatar(character){
const fallback='<em>'+esc(settings.jobs[character.job].icon)+'</em>'
const image=portrait(character.ranking)
return image?image.replace('<img ','<img style="object-fit:contain" onerror="this.nextElementSibling.hidden=false;this.remove()" ')+'<span hidden>'+fallback+'</span>':fallback
}
function render(){
if(!data.roster){
let roster=[]
for(let job of [0,1]){
let old=data[job]
if(old&&(old.log.length||Object.keys(old.over).length||old.l.some((v,i)=>v!==Number(!i))||old.g.some(v=>v!==10)||!old.q||old.d!==1||old.e!==1||old.f!==50))roster.push({...old,name:classes[job],job})
}
data={roster}}
let roster=data.roster
if((p===5&&(!admin||playerView))||(p>0&&p<4))p=0
if(!roster[c]){c=0;if(p!==5)p=4}
a=roster[c]||fresh('',0)
let names=settings.jobs.map(x=>esc(x.name))
let pathForClass=a.custom??paths[a.job]??[]
let list=ledger(),actual=list.filter(x=>x.date<=t&&x.state!=='Planned'),sum=k=>actual.reduce((s,x)=>s+x[k],0),plan=forecast(list,pathForClass)
let html='<header><strong><i>✦</i> Dailystory</strong>'+(admin?'<div class="views" role="group" aria-label="Site view">'+btn('Owner view','18,0',playerView?'':'on')+btn('Player view','18,1',playerView?'on':'')+'</div>':'')+(roster.length?sel(roster.map(x=>esc(x.name)),c,'leaf(1,+this.value)'):'')+btn(cloud?'Cloud · switch to local':'Local · use account',2)+'</header><div id="resets"></div><nav>'+tabs.map((x,i)=>!(i===4||(i===0&&roster.length)||(i===5&&admin&&!playerView))?'':btn(x,'0,'+i,p===i?'on':'')).join('')+'</nav>'+problem
if(p===5)html+=library()
let job=catalog[settings.jobs[a.job].name.replace(/^BowMaster$/i,'Bow Master')]
let groups=job?[...job.skill.slice(0,2),...job.mastery,...job.boost,...job.common.slice(0,2)]:[]
let setupFields,finishSetup
if(!p){
const amount=(e,f)=>'<div class="yield"><span>◆ '+e+' Sol Erda</span><span>✦ '+f+' fragments</span></div>'
const meters=(label,value,total)=>'<div class="meter"><b>'+label+'</b><span>'+value.toLocaleString()+' / '+total.toLocaleString()+'</span><progress value="'+value+'" max="'+(total||1)+'"></progress></div>'
const invested=[0,0],full=[0,0]
const nodes=skills.map((s,i)=>{
const remaining=[0,0]
settings.costs.slice(types[i]*30,types[i]*30+30).forEach((pair,l)=>pair.forEach((v,k)=>{full[k]+=v;if(l<a.l[i])invested[k]+=v;else if(l<a.g[i])remaining[k]+=v}))
const r=forecast(list,[[i,a.g[i]],[i,30]])
const name=esc(groups[i]?.[0]?.name||s)
return '<div class="node"><div class="nodehead">'+wikiIcon(groups[i]?.[0],settings.jobs[a.job].icons[i])+'<div class="grow"><b>'+name+'</b><small>Lv. '+a.l[i]+' → '+a.g[i]+'</small></div>'+btn('Edit','6,'+i)+'</div><progress value="'+a.l[i]+'" max="30"></progress>'+amount(...remaining)+'<div class="dates"><span>Projected<b>Lv. '+r.by[i]+'</b></span><span>Target<b>'+fmt(r.dates[0]??(a.l[i]>=a.g[i]?t:null))+'</b></span><span>Max level<b>'+fmt(r.dates[1]??(a.l[i]===30?t:null))+'</b></span></div></div>'
})
html+='<div class="dash"><div class="rail"><article class="profile">'+avatar(a)+'<div><small>GMS · HEROIC</small><h1>'+esc(a.name)+'</h1>'+names[a.job]+' '+summary(a.ranking)+'</div></article>'
setupFields=field('Current Sol Erda','e',Math.max(0,sum('e')))+field('Current fragments','f',Math.max(0,sum('f')))+'<label>Weekly dungeon<select name="d">'+dungeons.map((label,index)=>'<option value="'+index+'" '+(index===a.d?'selected':'')+'>'+label+'</option>').join('')+'</select></label><label class="quest"><input type="checkbox" name="q" '+(a.q?'checked':'')+'>5K monster quest</label>'
finishSetup=v=>{
const changeE=Number(v.e)-sum('e'),changeF=Number(v.f)-sum('f')
if(changeE||changeF)a.log.push({name:'Balance adjustment',date:t,e:changeE,f:changeF,adjust:true})
if(a.d!==+v.d){a.d=+v.d;[a.e,a.f]=settings.rewards[a.d]}
a.q=!!v.q;a.calculatorReady=true;save()
}
html+='<article class="calc"><div class="nodehead"><h2 class="grow">Fragment calculator</h2>'+(a.calculatorReady?'<button type="button" class="gear" title="Restart calculator setup" aria-label="Restart calculator setup" onclick="leaf(4)">⚙</button>':'')+'</div>'
if(!a.calculatorReady)html+='<form id="setup"><p>Set up '+esc(a.name)+'’s inventory and weekly rewards. Include any rewards already recorded in your totals.</p>'+setupFields+'<button class="cta">Save setup</button></form></article>'
else{
html+='<div class="stock"><div>Sol Erda<b>'+sum('e').toLocaleString()+'</b></div><div>Fragments<b>'+sum('f').toLocaleString()+'</b></div></div><div class="actions">'+btn('Additional frags',3,'cta')+'</div><hr><label>Weekly dungeon'+sel(dungeons,a.d,'leaf(8,+this.value)').replace('aria-label="Selection"','aria-label="Weekly dungeon"')+'</label>'+amount(a.d?a.e:0,a.d?a.f:0)+(a.d?btn('Adjust rewards',9,'linkbtn'):'')+'<hr><label class="quest"><input type="checkbox" '+(a.q?'checked':'')+' onchange="leaf(7,+this.checked)">5K monster quest <small>'+(a.q?'Enabled':'Off')+'</small></label>'+amount(a.q?9:0,a.q?90:0)+'<hr><b>Expected per week</b>'+amount((a.d?a.e:0)+9*a.q,(a.d?a.f:0)+90*a.q)+'</article>'
html+='<article><h2>Weekly activities</h2><p>Confirm a reward to credit your balance. Skipping applies only to the selected week.</p><section>'+btn('Previous','10,-7')+'<b class="grow">'+fmt(w)+' – '+fmt(w+6)+'</b>'+btn('Next','10,7')+'</section>'+events(w).map((x,i)=>'<div class="line"><div class="grow">'+x.name+' · '+x.state+'<br><small>'+x.e+' Erda · '+x.f+' fragments</small></div>'+(x.name==='None'?'':(w<=t?btn('Complete','11,'+i+',1'):'')+btn('Skip','11,'+i+',2')+btn('Reset','11,'+i+',0'))+'</div>').join('')+'</article>'
html+='<article><h2>Income history</h2><p>Confirmed rewards, dated income and balance adjustments. Future entries count on their reward date.</p>'+(list.filter(x=>x.state!=='Planned').reverse().map(x=>'<div class="line"><div class="grow">'+esc(x.name)+'<br><small>'+fmt(x.date)+(x.date>t?' · Scheduled':'')+'</small></div>'+x.e+' Erda · '+x.f+' fragments '+(x.state?btn('Edit','12,'+x.n+','+x.i):btn('Edit','3,'+a.log.indexOf(x))+btn('Delete','13,'+a.log.indexOf(x)))+'</div>').join('')||'No income recorded yet.')+'</article>'
}
html+='<article><h2>Class plan</h2><small>'+names[a.job]+' · '+(a.custom?'Custom order':'Bossing plan')+'</small><section>'+btn('Add milestone',20)+btn('Restore default',21)+'</section><p>Milestones use your shared material balance in order.</p>'+(pathForClass.map(([i,g],j)=>'<div class="line"><b class="grow">'+(j+1)+'. '+skills[i]+' · Lv. '+g+'</b>'+(a.l[i]>=g?'Reached':fmt(plan.dates[j]))+(j?btn('Move up','22,'+j):'')+btn('Remove','23,'+j)+'</div>').join('')||'Awaiting class priorities.')+'</article>'
html+='</div><div class="board"><article><div class="nodehead"><h2 class="grow">HEXA progress</h2><strong>'+(full[1]?100*invested[1]/full[1]:0).toFixed(1)+'% by fragments</strong></div>'+meters('Fragments',invested[1],full[1])+meters('Sol Erda',invested[0],full[0])+'</article>'
html+='<article><div class="nodehead"><h2 class="grow">Skill forecasts</h2><label>Project to<input type="date" min="'+iso(t)+'" max="'+iso(t+7300)+'" value="'+iso(h)+'" onchange="if(this.value&&this.validity.valid)leaf(5,this.value)"></label></div><p>Costs show materials from current level to target. Each forecast assumes this skill gets all available income.</p>'+[['Skill',0,2],['Mastery',2,6],['Boost',6,10],['Common',10,12]].map(([label,start,end])=>'<h3>'+label+' nodes</h3><div class="nodes">'+nodes.slice(start,end).join('')+'</div>').join('')+'</article><p>Progress covers tracked nodes only. Estimates exclude caps and unlock requirements. A dash means the target is outside the 20-year forecast.</p></div></div>'
}
if(p===4)html+='<section class="banner"><div class="grow"><small>GMS · HEROIC</small><h1>Characters</h1></div>'+btn('Add manually',15)+btn('Find character',31,'cta')+'</section><article>'+(roster.map((x,b)=>'<div class="line">'+avatar(x)+'<div class="grow"><b>'+esc(x.name)+'</b><br><small>'+names[x.job]+' '+summary(x.ranking)+'</small></div>'+btn('Rename','16,'+b)+btn('Open','1,'+b,'cta')+'</div>').join('')||'<h2>Start your roster</h2><p>Add a character and choose a supported class to begin tracking progress.</p>')+'</article>'
if(p===4&&admin&&!playerView)html+='<article><h2>Manage class plans</h2><p>Owner only · Uploading replaces the shared plan for every character of this class.</p>'+sel(names,editing,'leaf(17,+this.value)')+' <small>'+((paths[editing]||[]).length)+' milestones</small><section>'+btn('Class & skill icons',24)+btn('Add class',25)+btn('Dungeon defaults',26)+btn('Upgrade costs',27)+'</section><section><a download="template.csv" href="data:text/csv;charset=utf-8,skill%2Clevel%0AOrigin%2C10%0AMastery%20I%2C15">CSV template</a><input aria-label="Upload priorities" type="file" accept=".csv" onchange="leaf(14,this.files[0])"></section><details><summary>Accepted skill names</summary>'+skills.join(', ')+'</details></article>'
root.innerHTML=html+'<footer>Dailystory · Created by Vermili0n</footer><dialog></dialog>';tick()
const setupForm=root.querySelector('#setup')
if(setupForm)setupForm.onsubmit=event=>{event.preventDefault();finishSetup(Object.fromEntries(new FormData(setupForm)))}
window.leaf=async(k,i,j)=>{

if(k===20)return modal('Add milestone','<label>Skill<select name="skill">'+skills.map((x,b)=>'<option value="'+b+'">'+x+'</option>').join('')+'</select></label>'+field('Target level','goal',10,'number',30),v=>{if(+v.goal<1)return alert('Use levels 1–30.');a.custom=[...pathForClass,[+v.skill,+v.goal]];save()})
if(k===21){delete a.custom;save();return}
if(k===22||k===23){let q=[...pathForClass];let item=q.splice(i,1)[0];if(k===22)q.splice(i-1,0,item);a.custom=q;save();return}
if(k>=24&&admin&&!playerView){
let next=structuredClone(settings),job=next.jobs[editing]
if(k===24||k===25)return modal(k===25?'Add class':'Class settings',field('Name','name',k===25?'':job.name,'text')+field('Class symbol or emoji','icon',k===25?'✦':job.icon,'text')+'<label><input name="enabled" type="checkbox" '+(job.enabled||k===25?'checked':'')+'> Available to new characters</label>'+skills.map((x,b)=>field(x+' symbol','s'+b,job.icons[b],'text')).join(''),v=>{
let newJob={name:v.name.trim(),icon:v.icon,enabled:!!v.enabled,icons:skills.map((_,b)=>v['s'+b])}
if(!newJob.name||next.jobs.some((x,b)=>(k===25||b!==editing)&&x.name.toLowerCase()===newJob.name.toLowerCase()))return alert('Enter a unique class name.')
next.jobs[k===25?next.jobs.length:editing]=newJob;publish(next)})
if(k===26)return modal('New dungeon selections',dungeons.slice(1).map((x,b)=>'<b>'+x+'</b>'+field('Erda','e'+b,next.rewards[b+1][0])+field('Fragments','f'+b,next.rewards[b+1][1])).join(''),v=>{for(let b=0;b<3;b++)next.rewards[b+1]=[+v['e'+b],+v['f'+b]];publish(next)})
if(k===27)return modal('Upgrade costs','<label>Node group<select name="group">'+[0,1,3,4,5].map((x,b)=>'<option value="'+x+'">'+['Origin','Ascent','Mastery','Boost','Common'][b]+'</option>').join('')+'</select></label>'+field('Destination level','level',1,'number',30),v=>{if(+v.level<1)return alert('Use levels 1–30.');let index=30*v.group+Number(v.level)-1;document.querySelector('dialog').close();modal('Cost to reach level '+v.level,field('Erda','e',next.costs[index][0])+field('Fragments','f',next.costs[index][1]),z=>{next.costs[index]=[+z.e,+z.f];publish(next)})})
}
if(k===18&&admin){playerView=!!i;localStorage.leafView=i?'player':'owner';render();return}
if(k===31){
const box=document.querySelector('dialog')
box.innerHTML='<form><h2>Find a GMS character</h2>'+field('Character name','ign','','text')+'<button class="cta">Search NA and EU</button><div role="status"></div>'+btn('Cancel',32)+'</form>';box.showModal()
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
status.textContent=partial?'Some rankings are unavailable. Try again later.':matches.length?'':'No exact match. Check the spelling or add manually.'
for(const match of matches){
const norm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'')
const job=settings.jobs.findIndex(x=>x.enabled&&norm(x.name)===norm(match.job))
const existing=roster.findIndex(x=>x.name.toLowerCase()===match.name.toLowerCase())
const row=document.createElement('article')
row.innerHTML='<div class="line">'+portrait(match)+'<h2>'+esc(match.name)+'</h2></div><p>'+summary(match)+' · '+esc(match.job)+'<br>'+Number(match.exp).toLocaleString('en-US')+' EXP</p>'
status.append(row)
if(job<0||!match.heroic){row.append('This class or world is not currently supported.');continue}
if(existing>=0&&roster[existing].job!==job){row.append('Existing character has a different class.');continue}
const button=document.createElement('button');button.type='button';button.className='cta';button.textContent=existing>=0?'Update existing character':'Add to roster'
button.onclick=()=>{if(button.disabled)return;button.disabled=true;if(existing<0)c=roster.push(fresh(match.name,job))-1;else c=existing
roster[c].ranking=match;p=0;w=week;save();card(roster[c])}
row.append(button)
}
}catch{status.textContent='Rankings unavailable. Retry or add manually.'}finally{submit.disabled=false}}
return}
if(k===32)return document.querySelector('dialog').close()

if(k===30){browse=Object.keys(catalog)[i];render();return}
if(k===0){p=i;if(p===5&&roster.length&&job)browse=Object.keys(catalog).find(x=>catalog[x]===job)}
if(k===1){c=i;p=0;w=week}
if(k===17){editing=i;render();return}
if(k===15||k===16)return modal(k===15?'Add character':'Rename character',field('Character name','nickname',roster[i]?.name||'','text')+(k===15?'<label>Class<select name="job" required><option value="">Choose a class</option>'+names.map((x,n)=>!settings.jobs[n].enabled?'':'<option value="'+n+'">'+x+'</option>').join('')+'</select></label>':''),v=>{
let name=v.nickname.trim()
if(!name||name.length>32||roster.some((x,n)=>n!==i&&x.name.toLowerCase()===name.toLowerCase()))return alert('Choose a unique name up to 32 characters.')
if(k===15){c=roster.push(fresh(name,+v.job))-1;p=0;w=week}else {if(roster[i].name!==name)delete roster[i].ranking;roster[i].name=name}
save()})
if(k===2){
await pending
if(cloud){cloud=false;data=JSON.parse(localStorage.hexaleaf||'{}')}
else{try{let v=await (await fetch('/save')).json();if(v===false){location.href='/signin-with-chatgpt?return_to=/';return}
if(v)data=JSON.parse(v)
cloud=true;save();return}catch{return alert('Unable to load account')}}}
if(k===4)return modal('Restart calculator setup','<p>Enter current totals. Saving records only the difference and keeps your history and skill levels.</p>'+setupFields,finishSetup)
if(k===3||k===12){
let x=k===12?events(i)[j]:a.log[i]||{name:'Event',date:t,e:0,f:0}
return modal(k===3&&i==null?'Additional frags':'Edit income',(k===12?'':field('Source','name',x.name,'text'))+field('Date','date',iso(x.date),'date')+field('Sol Erda','e',x.e)+field('Fragments','f',x.f),v=>{
let y={...x,name:v.name||x.name,date:v.date?num(v.date):t,e:+v.e,f:+v.f}

if(k===12){if(y.date<i||y.date>Math.min(i+6,t))return alert('Choose a past or current day within this week.');a.over[i+'_'+j]=y}
else a.log[i??a.log.length]=y
save()})}
if(k===5)h=num(i)
if(k===6)return modal(skills[i],field('Current level','l',a.l[i],'number',30)+field('Target level','g',a.g[i],'number',30),v=>{a.l[i]=+v.l;a.g[i]=+v.g;save()})
if(k===7)a.q=!!i
if(k===8){a.d=i;[a.e,a.f]=settings.rewards[i]}
if(k===9)return modal('Weekly dungeon rewards',field('Sol Erda','e',a.e)+field('Fragments','f',a.f),v=>{a.e=+v.e;a.f=+v.f;save()})
if(k===10)w+=i
if(k===11){let key=w+'_'+i;if(j)a.over[key]={...events(w)[i],date:Math.min(t,w+6),state:j===1?'Completed':'Skipped'};else delete a.over[key];a.start=Math.min(a.start,w)}
if(k===13&&confirm('Remove this entry?'))a.log.splice(i,1)
if(k===14&&i&&admin&&!playerView){let id=editing;
let rows=(await i.text()).trim().split(/\r?\n/);if(rows[0].toLowerCase()==='skill,level')rows.shift()
let path=rows.map(s=>{let [name,g]=s.split(',');return [skills.indexOf(name.trim()),Number(g)]})
if(!path.length||path.some(([id,g])=>id<0||!Number.isInteger(g)||g<1||g>30))return alert('Use an accepted skill name and a level from 1 to 30 per row.')
if(playerView||!confirm('Publish this plan for all '+settings.jobs[id].name+' characters?'))return
try{if(!(await fetch('/plans',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,path})})).ok)throw Error();paths[id]=path;render();return}catch{return alert('Plan could not be saved.')}}
if([0,1,2,5,10].includes(k))render();else save()
}
}
render()
fetch('/hexa.json').then(r=>r.json()).then(v=>{catalog=v;if(!root.querySelector('dialog[open],#setup:focus-within'))render()}).catch(()=>{loadFailed=true;if(p===5)render()})
fetch('/plans').then(r=>r.json()).then(v=>{admin=v.admin;paths=v.paths;settings=paths.settings||settings;if(!root.querySelector('dialog[open],#setup:focus-within'))render()}).catch(()=>{problem='<p>Shared plans unavailable. Refresh to retry.</p>';render()})
})()
