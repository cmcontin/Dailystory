// Stat value calculator: how much final damage each stat line adds for a character.
// Uses the public damage formula. Class bonuses are the timed buffs the in-game stat
// window does not show. Values are max-level GMS numbers from the MapleStory Wiki
// skill pages (https://maplestorywiki.net), read 2026-12-20. Recheck after balance patches.
window.statValues=(()=>{
const CYCLE=120
// lasts/every are seconds. `average` replaces them for effects that come and go constantly.
const epic={name:'Epic Adventure',lasts:60,every:120,dmg:10}
const goddess={name:'Maple World Goddess\'s Blessing',lasts:60,every:120,dmg:20,note:'Its extra main stat is not counted.'}
const aura={name:'Weapon Aura',lasts:120,every:120,ied:16,fd:6}
const classes={
 Bowmaster:{main:'DEX',second:'STR',attack:'Attack',bonuses:[
  {name:'Vicious Shot',lasts:30,every:120,critRateToDamage:50},
  {name:'Quiver Barrage',lasts:40,every:120,attackPct:20,fd:15},
  {name:'Concentration',lasts:40,every:120,attackFlat:50,boss:20,note:'Hyper skill.'},
  {name:'Storm of Arrows',lasts:70,every:120,dmg:30},
  {name:'Mortal Blow',average:.58,dmg:35,note:'Lasts 5 sec after 30 hits. Uptime is our estimate for nonstop Hurricane.'},
  goddess,epic]},
 Hero:{main:'STR',second:'DEX',attack:'Attack',bonuses:[
  aura,
  {name:'Instinctual Combo',lasts:20,every:120,attackPct:13,boss:13,fd:13},
  {name:'Cry Valhalla',lasts:30,every:120,attackFlat:50},
  {name:'Advanced Combo: Boss Rush',average:1,boss:20,off:true,note:'Hyper skill, at 10 combo orbs. Turn it on if you use it.'},
  goddess,epic]},
 Paladin:{main:'STR',second:'DEX',attack:'Attack',bonuses:[
  aura,
  {name:'Divine Echo',lasts:30,every:60,fd:75},
  goddess,epic],missing:'Noble Demand lowers enemy defense, but we have not confirmed how it works on bosses, so it is not counted.'},
 Shadower:{main:'LUK',second:'DEX + STR',pairs:2,attack:'Attack',bonuses:[
  {name:'Smokescreen',lasts:30,every:120,critDamage:22,fd:12,note:'Includes Advanced Dark Sight.'},
  {name:'Last Resort, stage 2',lasts:15,every:60,fd:24},
  {name:'Silent Void',lasts:30,every:120,dmg:10},
  {name:'Steal',average:1,attackFlat:30,note:'Attack buff from potions stolen from the boss. It lasts 3 min, so it is assumed active all fight. Turn it off if you leave the potions on the ground.'},
  goddess,epic]},
 Kanna:{main:'INT',second:'LUK',attack:'Magic ATT',bonuses:[
  {name:'Tengu on the field',lasts:25,every:60,ied:30,boss:30},
  {name:'Orochi on the field',lasts:25,every:120,fd:32},
  {name:'Call of Unity, 3 stacks',lasts:20,every:60,dmg:42},
  {name:'Princess Sakuno\'s Blessing',lasts:20,every:120,fd:25},
  {name:'True Name Revelation',lasts:25,every:120,ied:10,boss:10,fd:5,note:'Hyper skill. Counted while Tengu and Orochi are summoned. The Order skill bonus and Oni\'s Berserk stacks are not counted.'},
  {name:'Akatsuki Blessing',lasts:60,every:120,dmg:10,note:'Hyper skill.'}],missing:'Tengu, Orochi and Call of Unity are treated as covering all your damage. Skills that are not Shikigami gain less.'},
 Ren:{main:'STR',second:'DEX',attack:'Attack',bonuses:[
  aura,
  {name:'Grandis Goddess\'s Blessing',lasts:40,every:120,dmg:40}]}
}
// Every class gets this from level 40 boost nodes, but only on the skills those nodes boost.
const boost={name:'V Matrix boosts, level 40+',boostedOnly:true,ied:20}
for(const c of Object.values(classes))c.bonuses.push(boost)
// Link skills that raise boss damage. p = passive, already in your stat window. b = a buff
// the stat window leaves out, scored only while active. Arrays hold levels 1 to max.
// GMS values from https://maplestorywiki.net/w/Link_Skill, read 2026-12-20. Uptimes are our estimates.
const upTo=(n,f)=>Array.from({length:n},(_,i)=>f(i+1))
const links=[
 {key:'empirical',name:'Empirical Knowledge',owner:'Explorer Magician',b:{dmg:upTo(9,l=>3*Math.ceil(l/2)),ied:upTo(9,l=>3*Math.ceil(l/2))},average:1,note:'Counted at 3 stacks, against the boss.'},
 {key:'curiosity',name:'Adventurer\'s Curiosity',owner:'Explorer Bowman',p:{critRate:[3,4,6,7,9,10,12,13,15]},note:'Crit rate only counts through Vicious Shot, because we assume 100% crit rate.'},
 {key:'cunning',name:'Thief\'s Cunning',owner:'Explorer Thief',b:{dmg:upTo(9,l=>3*l)},lasts:10,every:20,note:'Lasts 10 sec after you debuff the boss, with a 20 sec cooldown.'},
 {key:'pirate',name:'Pirate\'s Blessing',owner:'Explorer Pirate',p:{allFlat:upTo(9,l=>10+10*l)},note:'Counted as stats not affected by %.'},
 {key:'cygnus',name:'Cygnus Blessing',owner:'Cygnus Knights',p:{attackFlat:upTo(15,l=>5+2*l)}},
 {key:'lightwash',name:'Light Wash',owner:'Luminous',p:{ied:[10,15,20]}},
 {key:'instinct',name:'Phantom Instinct',owner:'Phantom',p:{critRate:[10,15,20]},note:'Crit rate only counts through Vicious Shot, because we assume 100% crit rate.'},
 {key:'hybrid',name:'Hybrid Logic',owner:'Xenon',p:{allPct:[5,10,15]}},
 {key:'fury',name:'Fury Unleashed',owner:'Demon Slayer',p:{boss:[10,15,20]}},
 {key:'wildrage',name:'Wild Rage',owner:'Demon Avenger',p:{dmg:[5,10,15]}},
 {key:'rhinne',name:'Rhinne\'s Blessing',owner:'Zero',p:{ied:[2,4,6,8,10,15]}},
 {key:'prepare',name:'Time to Prepare',owner:'Kain',b:{dmg:[9,17,25]},lasts:20,every:40,note:'Lasts 20 sec after 5 stacks, with a 40 sec cooldown.'},
 {key:'unfair',name:'Unfair Advantage',owner:'Cadena',b:{dmg:[3,6,9]},average:1,note:'Only the bonus against debuffed enemies is counted. Bosses are usually higher level than you.'},
 {key:'terms',name:'Terms and Conditions',owner:'Angelic Buster',b:{dmg:[30,45,60]},lasts:10,every:[90,60,60],note:'Assumed to be used at the start of each burst.'},
 {key:'judgment',name:'Judgment',owner:'Kinesis',p:{critDamage:[2,4,6]}},
 {key:'noble',name:'Noble Fire',owner:'Adele',p:{boss:[2,4,6],dmg:[1,2,3]},note:'Damage counted for bossing solo.'},
 {key:'tide',name:'Tide of Battle',owner:'Illium',b:{dmg:[8,12,16]},average:1,note:'Counted at 4 stacks, built by moving.'},
 {key:'innate',name:'Innate Gift',owner:'Khali',p:{dmg:[3,5,7]}},
 {key:'solus',name:'Solus',owner:'Ark',b:{dmg:[6,11,16]},average:1,note:'Counted at 5 stacks, after 25 sec of combat.'},
 {key:'nature',name:'Nature\'s Friend',owner:'Lara',p:{dmg:[3,5,7]}},
 {key:'bravado',name:'Bravado',owner:'Hoyoung',p:{ied:[5,10,15]},note:'Its damage bonus against full-HP enemies is not counted.'},
 {key:'moonlit',name:'Moonlit Blade Learnings',owner:'Hayato',p:{critDamage:[3,5,7]},note:'Needs 100% crit rate and 50% crit damage.'},
 {key:'elementalism',name:'Elementalism',owner:'Kanna',b:{dmg:[10,15,20]},average:.5,note:'Lasts 12 sec after 40 attack skill uses. We estimate it is active half the time.'},
 {key:'focus',name:'Focus Spirit',owner:'Lynn',p:{boss:[4,7,11],critRate:[4,7,10]}},
 {key:'qi',name:'Qi Cultivation',owner:'Mo Xuan',p:{boss:[2,4,6]},b:{boss:[6,12,18]},average:1,note:'Stacks counted at 6, which needs nonstop attacks on the boss.'},
 {key:'guiding',name:'Guiding Stars',owner:'Sia Astelle + Erel Light',p:{critDamage:[1,2,3,4,5,6]}}
]
for(const l of links)l.max=Object.values({...l.p,...l.b})[0].length
const at=(list,level)=>level?list[level-1]:0
// Turns link effects into calculator stats. Shadower has two secondary stats.
function linkStats(e,pairs){
 const r={}
 for(const k of ['dmg','boss','ied','critDamage','critRate','attackFlat'])if(e[k])r[k]=e[k]
 if(e.allPct){r.mainPct=e.allPct;r.secondPct=e.allPct}
 if(e.allFlat){r.mainFlat=e.allFlat;r.secondFlat=e.allFlat*pairs}
 return r
}
const levelOf=(part,level)=>Object.fromEntries(Object.entries(part||{}).map(([k,v])=>[k,at(v,level)]))
// Going from one level to another. Ignore defense stacks multiplicatively, so it is not a plain difference.
function change(from,to){
 const r={}
 for(const k in to)if(k==='ied')r.ied=100*(1-(1-to.ied/100)/(1-from.ied/100));else r[k]=to[k]-from[k]
 return r
}
const timing=(l,level)=>l.average?{average:l.average}:{lasts:l.lasts,every:Array.isArray(l.every)?at(l.every,level):l.every}
function linkBuffs(levels,pairs){
 return links.filter(l=>l.b&&levels[l.key]>0).map(l=>({name:l.name,...timing(l,levels[l.key]),...linkStats(levelOf(l.b,levels[l.key]),pairs)}))
}
function linkLine(l,from,to,pairs){
 const timed=[]
 if(l.b){
  if(from)timed.push({...timing(l,from),...linkStats(change(levelOf(l.b,from),levelOf(l.b,0)),pairs)})
  timed.push({...timing(l,to),...linkStats(levelOf(l.b,to),pairs)})
 }
 return {name:l.name,from,to,add:linkStats(change(levelOf(l.p,from),levelOf(l.p,to)),pairs),timed}
}
function linkLines(levels,pairs){
 const out=[]
 for(const l of links){
  const now=Math.min(l.max,Math.max(0,levels[l.key]|0))
  if(now<l.max)out.push({...linkLine(l,now,now+1,pairs),best:now+1<l.max?linkLine(l,now,l.max,pairs):null})
 }
 return out
}
const lines=[
 {name:'Boss damage +40%',add:{boss:40}},
 {name:'Ignore defense +40%',add:{ied:40}},
 {name:'Attack +12%',add:{attackPct:12}},
 {name:'Crit damage +8%',add:{critDamage:8}},
 {name:'Main stat +12%',add:{mainPct:12}},
 {name:'All stat +9%',add:{mainPct:9,secondPct:9}},
 {name:'Attack +30',add:{attackFlat:30}},
 {name:'Main stat +100',add:{mainBase:100}}
]
const fields=[
 ['mainBase','base',100000],['mainPct','%',2000],['mainFlat','not affected by %',200000],
 ['secondBase','base',100000],['secondPct','%',2000],['secondFlat','not affected by %',200000],
 ['attackBase','base',100000],['attackPct','%',1000],
 ['dmg','Damage %',2000],['boss','Boss damage %',2000],['ied','Ignore defense %',100],
 ['critRate','Crit rate %',500],['critDamage','Crit damage %',1000]
]
// Additive stats sum. Ignore defense and final damage stack multiplicatively.
// crv = share of crit rate turned into crit damage (Vicious Shot), so later crit rate counts too.
function apply(s,x,share=1){
 const r={...s}
 for(const k of ['mainBase','mainPct','mainFlat','secondPct','secondFlat','attackPct','dmg','boss','critDamage'])if(x[k])r[k]+=x[k]*share
 if(x.attackFlat)r.attackBase+=x.attackFlat*share
 if(x.critRateToDamage){r.crv=(r.crv||0)+x.critRateToDamage*share;r.critDamage+=r.critRate*x.critRateToDamage/100*share}
 if(x.critRate){r.critRate+=x.critRate*share;r.critDamage+=x.critRate*share*(r.crv||0)/100}
 if(x.ied)r.ied=100-(100-r.ied)*(1-x.ied/100*share)
 if(x.fd)r.fd*=1+x.fd/100*share
 return r
}
const active=(b,t)=>b.average||t%b.every<b.lasts
const applyAll=(s,list,t)=>list.reduce((r,x)=>active(x,t)?apply(r,x,x.average||1):r,s)
function damage(s,defense){
 const main=s.mainBase*(1+s.mainPct/100)+s.mainFlat
 const second=s.secondBase*(1+s.secondPct/100)+s.secondFlat
 return (4*main+second)*s.attackBase*(1+s.attackPct/100)*(1+(s.dmg+s.boss)/100)
  *(1.35+s.critDamage/100)*Math.max(0,1-defense/100*(1-s.ied/100))*s.fd
}
// Every second of a two-minute rotation is scored with the buffs active at that moment, so
// each line is weighted by damage dealt. burst = optional % of damage dealt in the first 30 sec.
// boosted = % of damage dealt by skills with a V Matrix boost. Those skills are scored separately.
// A line can also hold timed changes, which count only while active (link skill buffs).
function compute(stats,bonuses,defense,burst,boosted=50,list=lines){
 const base={...stats,fd:1},states=[],node=bonuses.find(b=>b.boostedOnly),part=node?boosted/100:0
 if(!(damage(base,defense)>0))return null
 const timed=bonuses.filter(b=>!b.boostedOnly)
 for(let t=0;t<CYCLE;t++)states.push(applyAll(base,timed,t))
 const before=states.map(s=>damage(s,defense)),sum=list=>list.reduce((x,y)=>x+y,0)
 const early=sum(before.slice(0,30)),late=sum(before.slice(30)),total=early+late
 if(!(early>0&&late>0))return null
 const share=burst?burst/100:early/total
 const weight=t=>t<30?share/early:(1-share)/late
 const ratio=(s,adds,t)=>damage(applyAll(s,adds,t),defense)/damage(s,defense)
 const growth=(s,adds,t)=>(1-part)*ratio(s,adds,t)+(part?part*ratio(apply(s,node),adds,t):0)
 const gain=l=>{const adds=[{...l.add,average:1},...(l.timed||[])];return 100*(sum(states.map((s,t)=>before[t]?before[t]*weight(t)*growth(s,adds,t):0))-1)}
 return list.map(l=>({...l,gain:gain(l),best:l.best?gain(l.best):null}))
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
// Matches class names whatever their spacing, so saves from before the Bowmaster rename still load.
const classFor=name=>Object.keys(classes).find(x=>x.toLowerCase().replace(/ /g,'')===String(name||'').toLowerCase().replace(/ /g,''))
const effects=b=>[
 b.dmg&&'+'+b.dmg+'% damage',b.boss&&'+'+b.boss+'% boss damage',b.attackPct&&'+'+b.attackPct+'% attack',b.attackFlat&&'+'+b.attackFlat+' attack',
 b.critDamage&&'+'+b.critDamage+'% crit damage',b.critRateToDamage&&b.critRateToDamage+'% of crit rate added as crit damage',
 b.ied&&b.ied+'% ignore defense',b.fd&&'+'+b.fd+'% final damage',b.critRate&&'+'+b.critRate+'% crit rate',
 b.allPct&&'+'+b.allPct+'% all stats',b.allFlat&&'+'+b.allFlat+' all stats'
].filter(Boolean).join(', ')
const uptime=b=>b.boostedOnly?'boosted skills only':b.average===1||b.lasts>=b.every?'always on':b.average?'about '+Math.round(b.average*100)+'% of the time':b.lasts+' of every '+b.every+' sec'
// Link icon references from MapleScouter Enhancements. See skill-icons-license.txt.
const linkArt={"terms":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHPAJF.png","fury":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHOBMB.png","judgment":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHOAEI.png","unfair":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHODKB.png","empirical":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHMGKC.png","cunning":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHMGLA.png","solus":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHOENE.png","wildrage":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHOBJA.png","tide":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHODKI.png","hybrid":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHOBIH.png","prepare":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHNBNF.png","pirate":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHMGLE.png","noble":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHMJJH.png","cygnus":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHOBJF.png","innate":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHNDOE.png","nature":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHNBJI.png","lightwash":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFNCLDODNI.png","bravado":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHOHMJ.png","rhinne":"https://open.api.nexon.com/static/maplestory/SkillIcon/KEPCLHODLB.png","instinct":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHOBMC.png","curiosity":"https://open.api.nexon.com/static/maplestory/SkillIcon/KFHCLHMGKG.png","moonlit":"https://open.api.nexon.com/static/maplestorysea/skill/icon/KFHCLHOBMD","elementalism":"https://open.api.nexon.com/static/maplestorysea/skill/icon/KFHCLHOBME"}
const localArt={"Divine Echo": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAALvSURBVFhHvZYNkeMwDIWL5SiUwlEohVIohVIIhVIIhVAIhVLw6ZP1XCVV9rY3c/tmNI5t6b3nn+36tEP7oSjRlmX9kUCrS77gE+1x6zFPra1zO5/P7XK5tOv12m63W5umqc3z3NbVcm+/LMfyrKXPOPPkkU8d9W1dOp+4LabHvDHRxdfToQHm/sVAa/fSAHzZxNgWn6SoMMD4dwyAcgfgNX7XOTJwv/bJ7nx7BF704Q50A3Pwdf7vGYDcipzAWgg/PYJc33M/NRAmvN868ZsBUBh41YU48bEBEIXtzoWatgY0b8gGyBt1Ox4ZIN4MuFs5F4HG6LuJuws5vP97iPTxtGLVFnwYeTegxH3hGLOVuaiBsSUMzMqJcdWrdr8Q65cGNtuvQlqt0se41VwsA8IyAMjP9cBrtpzS+drAvhghjeV5rUp9fauu4Ds0MCb3pJDoO0MrVysoby9uvM5/9Eu4OaccgBYhIn+DajzX5QgNNI8voSey5WnbR5+ApALjKc/rEsRtOqWBcQeyEZHQVisF1XiuUwQ3OqWB6GyN6EhElpENZGzyrX4nTNCvjyD+W7mJSnyylgASOJxT2y+fC3MBDy9hGNiIK5gjsoiv3M5aO6A55eb6MPFXA56Ui0Umcokzlw24iCHnqTZxDRP2XV5Cvkehhd4DG2KJeZtuO23Ke70HXnzwa5GHlzCHE4T7TL41EW2eJ9/GqK94SwNepDOKJ9kQLwyss+UZvK0MEF5vPN95E7anvWKyAYpdIRkI0mVZurC9iGjpd7GURwDGs4H54VrvBlqQLJYgAyIBOwOK0oAQ+X1H7dtXz7thqQxYIK5X7NP6IiX8J9YQBlbLdWETHAYclqcaxuBxA5YDP33TKgwwbknP52jHJSQOdkDhOcyTFzVen/h627VqA8BX2wEBf07+0AzSsXLLo9URPJfXjxf5489wj+DPBsDWRCAbeDwe/UEaBvbBOPPkfWnAsBcXfOInAq0u+Q5N/u8InE5/AMXgr91UlKZaAAAAAElFTkSuQmCC", "HEXA Cry Valhalla": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAJqSURBVFhHvVZRcSsxDAyFUngUSqFYSuFRCIVSOAqhcBRCoRSuWklry5Z8ST+andHobEm7a99lJpcJx4uixHHb7y8JaJlkhxY6PjwD8dnw/fV2bO8XfUbGeg3MMwTf+3Hd9sGEiUvhHJ1IxW8uKtnMTEIDwp7owHA0YQZAOJtQESe9/2vRBL2u61DvtQDyS0Z/MtBOdb/6xCSMmkS/ftQBM6CvwXsGI+wDr9SoU95AM1EII5K49gKFCUQ0IuvInw2EpkQksRRnXpmQaLPaa/OFAYEP/NrEs+IIQPLagMIIZ9LBQCCrDLC39QOcObYzA96syMSNlGTznsRgtGE0XRjYGsGZiYHce5f1Bu/VftGRdTbgZDW6SBfoyLU1D42cGGDAKdENDAI6AyzqCjtxC9cpXoEXGylh5Pv/6voFTkgD6MsmBI3bZmsDJGajIIo/Y2A0AcycH9qTDGAzChM1sffQhKyxn41GmBHVkef1NxCcAtFAKT6ZyAacK/CjlgxgkwTdxPgKjPSxgeoVcF73ZV3eAIv7p5kgCXK6fhec11Fc88wnGVEaiC7xHE9t2Ukf5vw6uF4aqARjzHtYK2GxH9dxjxqnBhAc4mCVlUhged3H55m//AjnJgZJtOdWG8B+1a8zE+9+K36G2IxD8jbBLxhPw4CgkrqhGL0f2AZe6AD5I1yikzK6KDCeHsGZMzxn4Gr/51QUV+1fcBcB/MRe4zVrXecLyH5hQK5cB3omURMIf1StJl3LGl9F5kXt1EAkSAKPDIS69RRGJgOAmhgHipN7sG7wvqmnm5z4JM/ihBZeEdAyyQwW/zocl8sPhaGsWGiNi+IAAAAASUVORK5CYII=", "Instinctual Combo": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAKOSURBVFhHvZaLcSMhEEQ3hUvhUrgUFItTuBScglNQCkpBKSiFTYGbbqZxLwvYuiprq7qAGZjXsOizdU95kYZPud8fLxFYFfn5MHH9s031eKuaxaFStrIj/msrf6NmudWW/cip/3G9HUx8C14+jgYaNCBUD4/5VOYERx5jN3Ey8LhYv4P3YEAlhwvoEhzrpwYALwZDMRRv4NyVgx0+EnIOR+2hgRlc0jGzb7kejrHiBOdrEHxqwOUGomqD8wSehKOWw6H1HXD4E7sWnHPzjvRgaX4HEk4FnMrxCq6cNNq160sDKOK7h1ZgGo1Xhf4I3sfGlzDh2r2KQw5XrJ2QwS+RlwRE6zFoaUAACXAVwHgFLmVvciBz9895JwMO1y41GcL4AE9wjR2hko8Bd50M+M69AESIfRQl5du825Xi2v231bnUdnUCKloXWEEDUgkZqTzubZ3A3PFbtGlCr2R4AoKzYMBY8Bml8SpAo2fmcSr7HpsNDQ0cTGBBHjuP3nY6k0ygzzp653YCOoXpJZQJqDfBvnTYbZWMED66AxY7Gei/BwDHxHZ8MpFGauxsQgDIx4BTeSpDA80EvsejFRwF1CfYTyIkiOa5ScJ5H+qF1LypgZkJqP8m7IUc1qEvEwJKqA0tDTQTeB1pQq1MEBZ5zJUBz3tMUEj1hwb0ZwRqBvI+IKc+5Ab00yuwTHBOnojDofElxD8iHF1ObiainZoIgIq7EQm/Iz5HmhsAZGBCUPXVuglCEohWQr1vGSBQJmwBTURRNyFjiFMwLVCawBh9rsmctLyEKxOEdsVaLqGneMRciC8NEBgmoEOsK4p+n2PeQL329zrfDeAZmpjJC/5PvofrYeIVAqsiz4+SP618tu0fK1+uOjBIj5sAAAAASUVORK5CYII=", "Quiver Barrage": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAKgSURBVFhHvZVtecMwDIRLYRRKoRSGZRRGYRRKYRRCoRRKYRQ8naJzTrLT5sfWPI/mL+nuje2sp/K0F8X0abfb/SUBr9Vye3yhfZ3GaJfWbu/tihyL1t587IF19jFvuchB7jpntVXP4vq9JIjN/H7OyWHuRciD8FEArimE6CtEfnsmTc1tjgDMRxAg6o5A7AO4yWbuyciBYAW4R80jgL5utT/PdoDGNLA2mwsYzDGfIGw9dDqEaGnOCKDiDBt3c4w9J950ALB5rEuu1040sTYCROKnjfX88tsXcwYhvGYDUQBoQpu6UwAkoIjB5GSOMENf/zivrQJ4TUCEuWo6xB5AN4uiVWyb8whz36XlY7sjgPheDT0KQJ+L+TkAE5AcxSnU3PradgjWa1DrEAATtZBzMJAgQAqasE7NRWsE0AQWVPLPmEOY2ZkAnMMRMBeBWsyzLzEClAQvQnH0cXn8AhHCWgeQMXM87y8BYIRIEApQzJnvOjMA+3f8GEAKutjFPq3lmiAI0Ods3cPqE4RqHvotYN/CRTAH4bP1EfHWvoY7gDHmmSMQquU6DwHUnH1taQBDXsKA8Xkxn2pIfwTQJD03tBG+zQSwqAD9GLSWbdwnjvePYGLOM3bDugNyBBgzN2mwFYg5QL2xe+aLXUgFwHgPougR4ikAhDTsz2qCaNZXAIy5FhCplhCPAJy47gAiPj8IuwHedgYgu+D5qIOW6gUAvI4DYKwAYt7fUHehAlStPQAsTiEUQM7ef/3azdsOUXeh6oQ5+vM7wAJCINRct97MU8tdUAg9BmiKxxygQiAIAHEBwJu/R5sACMFdoI5qW+wDMJExAYCxqeZ2D0C1xEMB8IwQDP0KjgCoOWrRL5rVnI8vvCLgtVqODxf/O+I5nX4Bx7ijqJyWPlIAAAAASUVORK5CYII=", "Storm of Arrows": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAJ4SURBVFhHvVRRdQMxDCuFURi4USiFUSiFozAKR2EUSqGzHMtREt+u+1j1nufEsSU1d7fLhMeLosRj379fEtBqkh1+cIR93+3vNfP2MBJbIp/XV9y2r8HEU+KP7b1lC4gALbca629v71kfDbCvQU10A/ePlgMqDmKa+LsBO3fuMwNEGHnWAK+8NhDiNBDc5wZM7FkDmg8NIAt+NwDYUGWALxqArC/e9fbpfciDgUkcODdgqAyoOEwi81ffPy6+Ru4GKlwrA6vT/zHQdGoD+qx8vX6GvxlQo+j1WfAEl2rUBjCYzQ1pIM5nA8Nzt73/+hBJAwTWcVa/A9nQMd6AIUx83r+8d772Nl9df5zF7Ry/hGIAJJUBiGOOhBD3PfpCnAYGjjAHHBsArDGHECKOfQw2Qgsa8BpnLJSjrxtWA+6ugc1JasJc+/7OHL8ozlnPPuVIEw31DRiRiivB962F1tO0Za1r79BvmSYWAzhgDANXO7eIZjFhX0KRVZizswFEcQP92XFYrxTE2Of1G8ocPcMN2J4/ghqLgdh4zOIkzX2YVGjd1/OMrWliim7A3ckg3UajrTdZr6j7Oge5ldOiGcBz8SYBm9rLtkUQugbmM4t4OSve8iugCYZ/9ymuCIEBBzXMT5/xwUvI778PreIhcmQq63oWdeErDczi+O/m/9+VFOvcA0Ueeto+ucREcQMyzMCAEGXN6ygXGcFezmpNzgYDeQMUi6HBueXcW5+vDS03obJf+LzP4ql3gMMkVfIkBnQvfazpnC1c59yABAgGMsmOoo6cPRqFAWA1EUZmkoHY+4DeW/X7OjgrccIPXhHQapIrePjfEbhcfgC6axceahXG9AAAAABJRU5ErkJggg==", "HEXA Summon Orochi": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAHsSURBVFhHvZeBkYJADEVpwRZs4VqgBVqwBVugBVugBVvYFmzBFvYmK3/5GxIIznGZySgH7nvJBvS6ro38T2lGfuds5iM/3RzyuJndq1+nIVFAU04lb/LB8XpeKok1fLjkM0NLVAGG36exZn8f8s+tr9m9j+Vl+qSwXAEPboFlMfytLKyhaS0KCVcgAkcV5TgZYEtCICQRFvDgZsVeGhIhgSicu4VcSaBjswQErvm2CMj9DAEeOA8u10hiQBGmhGwVHkARgT04zkMCYATEdBewziEBC46WMpwFIKEF5DNhAVRfRd59Tq/UAFApgkX+RICrn9LUCHDIObwK+PlKi8B8q6KrIQFUX07Ok4495MoFJK8ChgSfr+uQgAiFBPQcsAAC7YYEBHgAWaC89wTK16YSqK8E1wMn7yGF82g/4JglHB8S4OoZJhVbcB5aq/1fC3B1svcYtD04ZonPhQTqvW+0H4MWhUvW9aICWkILMBx7HoF/JYAKv4U3AvSDxBWw2qnhXFEYrgSar+OmA2pothKQCtuBuwLlgDswX+yJaHAULuuFBFhCEu3XUA2GnAeXrdwVwNBZIl5Cpiy+Bx8uyz8snoCWQD6en2e+Fxq8CfcEzooVnAQaibNyC95KHEh5mGylvr6mAUc0+3di1vgF21Ce0hh4OQEAAAAASUVORK5CYII=", "HEXA Summon Tengu": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAJWSURBVFhHvZdRccMwEERNIRRKoRRKwRRCQRRCwRRKIRRCIRREQZ2V/eL1RXbVD/dmdqLIkvfpTrKTYdhG+Sc1o5Rc2nqUUqYdjcd6Ds83tSBWo8XsNtxO0xQg3szHQfjnxedwK9fLCrFJM+bPx7PK43q9vuqodryec659+SOXnOa2B9/bAI2V/wZRzbImm3nKFYC5zAdM0QTwlcfwPrUdIMpXX/Vt/T0A0dD7XJRAmsb7CrCYk5ForjgE8IHcgLYbublCn9JjytVcn7W9lINPAKaxGMBjCwDEnlHsYyzXX+Zpvo/alE3xDhB2fwvCzVjtfdLRWc0Zd0+5SiHzdEl/A6gQy272Pl+9zBF9hENgLAipG8BBYgYYF0MwLXPuNX7NHocAcRIQAHjaWb0HADolSr9HF4AGAeFHjSzEutP2kvge8OgCcMO6+jwfKwAYE/eAB1nwDGjMPsAYToE9RPx7TD/fvQ9zmUkO0Q0gUQb2Q1w94RnwDeibEJA+gDSnys0jQMyAQwGhPn8AkZFuAImVtdJP+PF0COaycild1pfRLgDPbACiIW3qvUm/AXjtyUQ3QIRorRIARGAOgOZj3gWgEgDhpWCFMSNEzAjZc/Pv3d8D8RguABHCb+4ZACzKzdVm/huAfipvAJYjxAsECAeJ8mtqR3P0KwADMY+ZcGmct12Y1/2U1udKFwDmNRtWDhTNXLquWktsZsqh+BjGugF3Afy9reAGEYIfGQ7l17Vq5lF7N98FOCuiuQNUCP1d0qCzdGT+gvABPdJNjxTHo5Y5sdlQJ+oVP56y0YgrqsymAAAAAElFTkSuQmCC", "Silent Void": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAATMSURBVFhHvZZ/TFVlGMeZaOC9444QzLotETYcNxIT4hZzuFYT/gj/gHBLG4P0Mi7MdK6fE7Z7IX/EREcJsaLlxqQp4fIGtvEXEVfArrSlUi4xmGM5Vthc1FjStz3POe9733PPuVS2+G7Pzrn3vO/7/bzPed73PTExRmGJwlIIjl1dkrCC4Af3pK++BmpeAT7ZD9QfinxqqfaugAHi3s2/HEZffDLGDrjQHbcK8TExMvbW1GBocDCyh5QKYQngr6/HUzk5HMWFheg8eRJ3A5+HG/T1Ay/tB97PBexpKI2NNwBQ7LDbcSMjA38WFgInTqjDWwCcPw+43ZjLykIgN9c0GMXcinhMXL+umW8pAa5tAeyPWpqXLl+OIbtdGi7k5xsgzABut3xIHSloENUc3if5etu9VTP/5qoWtocA/9uyP01mZtMm7d7h0IK0ebOEMANENiYVFWHB7w///sKD6aIdwMJllC1bJkNCKP1YDgfDG8bVJxoVwBcXh16bTesQDGrXUEhL+/c10pxkaU5SALpXrgxDBIP4de1afmQGEK8gGMQzsbFGADIvekGa/37lCq49kWMAGB8fDwNQPSkQYqxbq1ejJS0tCoBehBxkrJpTwS1cBiZr8duzW03mt2dnMX3zJoaHh60haKwNG3CpslLLhiWA6NTYGKYm8+yn2ZyLMLALdx7PMQD8YovD7MddmJyYwKXRUfT09JghlOLbU129CIAQvfOWNs1cr3axCn5elWICoLi172WMjYyg98wZtB85YhxP0aGGBr4uDkAzt2fwJnPX9gAbdcfexxBnXS4OBmjtAN7wcxDEjd27EDh1Cm1+Pw6UlxvH1NXV2cnXxQFSs9l8yvYg5mwJDEDtfnqvDa8//AiHgJBLUYcQ8WZZGTx5eRgfGdFeRUUFX8cou4sBkCm8j2nXvn4eTAV47v4UGYOV1fz/2eeLwkWpB/XzbNyI3vZ2zZxE9UUw0QAmS8uBjlc1c10qwJRnj+gkIWZ6uvi3mg36LSCmxPIWG5G+MkwAM4ePA/0f4eAKbfcqLS42AfDA9N5bO/hemFMGRKjm7zidmMrLCwPQcoy6E174EG9lZhsPFAsIBtDvA43HOLbl5HOo5q3r1mE0KclsHu0VDB1s4qOXjH11dVpHwAihmOPbCRz3viaNVfMPXJnwpqdjJDHRDKDLBEASAKGLF2VDIUMWIswjU78vKwsepxPNDgd+FMvR5ZKzJ1kCtDQ3MwB9D8htubHRYE4pFzOmoDqQ6W/t4Lbe1FRUJiejNj0df5w7x4V35/RpaR4VgMx+WL8eFxISwi3dbnMh6psP3auZEAC716zBiwkJ6KclqGtgYCA8piWAOIyEIs9w3ZSDjl9lJchXoG9G5YmJ2JuZGR5LV1VVlbw3AyjHJ30P0HeBAYBMRejZMKRfN69ISuKwErUTEIsC8PeAfiRPO528f/MWqpiL1EfOvtblQqe+36vy+XzCEPPz8xYA4ugU3wKiCJXKVVOvhjD3pKRws1AohLq6OhQUFBja8RL3+biNGYAkICKNVekQak1w4SUnG5oRRENDA0pKSiTAYToLdFkD/AN9Fwzi06YmHNu+nePdnTvx2dGjkc3+VirAv4b4r4o0lxD0YCnCylzIUDT/Y0j9BQbabbKG6WxbAAAAAElFTkSuQmCC"}
const artNames={'Tengu on the field':'HEXA Summon Tengu','Orochi on the field':'HEXA Summon Orochi','Cry Valhalla':'HEXA Cry Valhalla','Last Resort, stage 2':'Last Resort','Call of Unity, 3 stacks':'Call of Unity','Advanced Combo: Boss Rush':'Advanced Combo - Boss Rush'}
function art(b){
 const name=artNames[b.name]||b.name
 const src=localArt[name]||linkArt[b.key]||'https://media.maplestorywiki.net/yetidb/Skill_'+encodeURIComponent(name.replaceAll(' ','_')).replaceAll("'","%27")+'.png'
 const mark=name.startsWith('V Matrix')?'Ⅴ':name.split(' ').slice(0,2).map(w=>w[0]).join('')
 return '<span class="skillArt" aria-hidden="true">'+esc(mark)+(name.startsWith('V Matrix')?'':'<img alt="" referrerpolicy="no-referrer" src="'+src+'" onerror="this.remove()">')+'</span>'
}
function bonusList(cls,v){
 const c=classes[cls],off=classFor(v.cls)===cls&&Array.isArray(v.off)?v.off:c.bonuses.filter(b=>b.off).map(b=>b.name)
 return c.bonuses.map((b,i)=>'<label class="skillTile">'+art(b)+'<span><b>'+esc(b.name)+'</b><small>'+esc(effects(b)+' · '+uptime(b))+'</small>'+(b.note?'<small>'+esc(b.note)+'</small>':'')+'</span><input type="checkbox" name="bonus'+i+'" '+(off.includes(b.name)?'':'checked')+'></label>').join('')+(c.missing?'<p>'+esc(c.missing)+'</p>':'')
}
function linkInputs(v,cls){
 const own={Bowmaster:'curiosity',Shadower:'cunning',Kanna:'elementalism'}[cls]
 return [...links].sort((a,b)=>Number(b.key===own)-Number(a.key===own)).map(l=>{
  const level=Number(v.links?.[l.key])||0
  const top=levelOf(l.p,l.max)
  for(const [k,x] of Object.entries(levelOf(l.b,l.max)))top[k]=(top[k]||0)+x
  const when=l.b?' · '+uptime(timing(l,l.max)):''
  return '<div class="linkTile"><label class="skillTile">'+art(l)+'<span><b>'+esc(l.name)+'</b><small>'+esc((own===l.key?'Your class · ':'')+l.owner+' · Lv '+l.max+': '+effects(top)+when)+'</small>'+(l.note?'<small>'+esc(l.note)+'</small>':'')+'</span><input type="checkbox" data-enable="'+l.key+'" '+(level?'checked':'')+'></label><label class="skillRank">Level <input aria-label="'+esc(l.name)+' level" name="link_'+l.key+'" type="number" min="1" max="'+l.max+'" required value="'+(level||l.max)+'" '+(level?'':'disabled')+'> / '+l.max+'</label></div>'
 }).join('')
}
function statInputs(cls,v){
 const c=classes[cls]
 const input=([key,label,max])=>'<label>'+esc((key.startsWith('main')?c.main+' ':key.startsWith('second')?c.second+' ':key.startsWith('attack')?c.attack+' ':'')+label)+'<input type="number" step="any" min="0" max="'+max+'" name="'+key+'" value="'+esc(v[key])+'" required></label>'
 return fields.map(input).join('')
}
function page(a,jobName){
 const v=a.statTest||{},cls=classFor(v.cls)||classFor(jobName)||'Bowmaster'
 return '<div class="bossGrid" id="statValues"><article><h2>Your stats</h2><p>Copy these from your detailed stat window. Hover a stat to see its base, % and unaffected parts. Keep permanent buffs on and leave the timed buffs listed below off.</p><form id="statForm">'+
 '<label>Class<select name="cls">'+Object.keys(classes).map(x=>'<option '+(x===cls?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label><div data-stats>'+statInputs(cls,v)+'</div>'+
 '<label>Boss defense<select name="defense">'+[300,380].map(d=>'<option value="'+d+'" '+(+v.defense===d?'selected':'')+'>'+d+'%</option>').join('')+'</select></label>'+
 '<h3>Class bonuses</h3><div data-bonuses>'+bonusList(cls,v)+'</div>'+
 '<label>Damage from boosted skills (%)<input type="number" step="any" min="0" max="100" name="boosted" value="'+esc(v.boosted??50)+'" required></label><p>Add up the Battle Analysis shares of skills with a V Matrix boost. These are usually your 4th-job attacks. The default of 50% is only a starting guess.</p>'+
 '<details '+(Object.values(v.links||{}).some(Number)?'open':'')+'><summary>Link skills (optional)</summary><p>Select a skill to enable it at max level, then adjust its level if needed. Unchecked links count as new.</p><div data-links>'+linkInputs(v,cls)+'</div></details>'+
 '<details '+(v.burst?'open':'')+'><summary>Burst damage (optional)</summary><p>The share of your damage dealt in the first 30 seconds of a two-minute rotation, from Battle Analysis. If you leave this blank, skills are assumed to hit equally hard all the time, which undervalues burst.</p><label>First 30 seconds (%)<input type="number" step="any" min="1" max="99" name="burst" value="'+esc(v.burst)+'"></label></details>'+
 '<button class="cta">'+(a.name?'Calculate & save':'Calculate')+'</button><p role="status"></p></form></article><div><article id="statResult" aria-live="polite"></article><article><details><summary>How stat values work</summary><p>Each line shows how much your total damage would rise if you added it. Bonuses your stat window leaves out are applied only while they are active, then averaged over two minutes.</p><p>Apart from V Matrix boosts, only bonuses that affect all your skills are counted. Other bonuses on single skills, Legion, potions and party buffs are not. Link skills are counted at the levels you enter. Skills are assumed to be max level. Results have not been tested against in-game damage yet, so treat them as estimates.</p><p>Skill and <a href="https://maplestorywiki.net/w/Link_Skill">link skill</a> values come from the <a href="https://maplestorywiki.net/w/MapleStory_Wiki">MapleStory Wiki</a>, checked December 20, 2026.</p></details></article></div></div>'
}
function show(out,v){
 v=v&&{...v,cls:classFor(v.cls)}
 if(!v?.cls){out.innerHTML='<small>STAT VALUES</small><h2>Which stats are worth the most?</h2><p>Enter your stats to see how much damage each line adds, including your class bonuses.</p>';return}
 const s=Object.fromEntries(fields.map(([k])=>[k,+v[k]||0])),pairs=classes[v.cls].pairs||1,levels=v.links||{},buffs=linkBuffs(levels,pairs)
 const on=[...classes[v.cls].bonuses.filter(b=>!(v.off||[]).includes(b.name)),...buffs],args=[+v.defense,+v.burst||0,+(v.boosted??50)]
 const rows=compute(s,on,...args),plain=compute(s,buffs,+v.defense,0),linkRows=compute(s,on,...args,linkLines(levels,pairs))
 if(!rows||!plain){out.innerHTML='<small>STAT VALUES</small><h2>No damage with these stats</h2><p>Check your attack and main stat. At 300% boss defense, you need more than 66.7% ignore defense to deal damage, and at 380% more than 73.7%.</p>';return}
 const list=rows.map((r,i)=>({...r,plain:plain[i].gain})).sort((x,y)=>y.gain-x.gain),top=list[0].gain
 out.innerHTML='<small>STAT VALUES · '+esc(v.cls.toUpperCase())+' · '+(+v.defense)+'% DEFENSE</small><h2>Damage gained per line</h2>'+list.map(r=>'<div class="bossLine"><b>'+esc(r.name)+'</b><strong>+'+r.gain.toFixed(2)+'%</strong><div><i style="width:'+Math.max(0,100*r.gain/top)+'%"></i></div><span>Without class bonuses: +'+r.plain.toFixed(2)+'%</span></div>').join('')+linkResults(linkRows)
}
function linkResults(rows){
 if(!rows.length)return '<h2>Link skills</h2><p>All link skills are at max level.</p>'
 const list=rows.sort((x,y)=>y.gain-x.gain),top=Math.max(list[0].gain,1e-9)
 const row=r=>'<div class="bossLine"><b>'+esc(r.name)+' · '+(r.from?'Lv '+r.from+' → '+r.to:'new at Lv 1')+'</b><strong>+'+r.gain.toFixed(2)+'%</strong><div><i style="width:'+Math.max(0,100*r.gain/top)+'%"></i></div>'+(r.best!=null?'<span>Up to max level: +'+r.best.toFixed(2)+'%</span>':'')+'</div>'
 return '<h2>Next link level</h2><p>Damage gained from one more level of each link skill.</p>'+list.slice(0,8).map(row).join('')+(list.length>8?'<details><summary>Show all '+list.length+' links</summary>'+list.slice(8).map(row).join('')+'</details>':'')
}
function bind(root,a,save){
 const form=root.querySelector('#statForm'),out=root.querySelector('#statResult'),status=form.querySelector('[role=status]')
 const savedBonuses={}
 let selected=form.elements.cls.value
 form.addEventListener('change',event=>{
  const key=event.target.dataset.enable
  if(key)form.elements['link_'+key].disabled=!event.target.checked
 })
 const read=()=>{
  const entries=[...new FormData(form)],v=Object.fromEntries(entries.filter(([k])=>!k.startsWith('bonus')&&!k.startsWith('link_')))
  v.links=Object.fromEntries(links.map(l=>[l.key,Number(form.elements['link_'+l.key].disabled?0:form.elements['link_'+l.key].value)]))
  v.off=classes[v.cls].bonuses.filter((b,i)=>!form.elements['bonus'+i].checked).map(b=>b.name)
  return v
 }
 show(out,a.statTest)
 form.elements.cls.onchange=()=>{
  const cls=form.elements.cls.value,v=Object.fromEntries(new FormData(form))
  form.querySelector('[data-stats]').innerHTML=statInputs(cls,v)
  savedBonuses[selected]={cls:selected,off:classes[selected].bonuses.filter((b,i)=>!form.elements['bonus'+i].checked).map(b=>b.name)}
  form.querySelector('[data-bonuses]').innerHTML=bonusList(cls,savedBonuses[cls]||{})
  const list=form.querySelector('[data-links]')
  const template=document.createElement('div')
  template.innerHTML=linkInputs({},cls)
  for(const toggle of template.querySelectorAll('[data-enable]')){
   const tile=list.querySelector('[data-enable="'+toggle.dataset.enable+'"]').closest('.linkTile')
   tile.querySelector('small').textContent=toggle.closest('label').querySelector('small').textContent
   list.append(tile)
  }
  selected=cls
 }
 form.oninput=()=>status.textContent='Recalculate to update results.'
 form.onsubmit=e=>{
  e.preventDefault()
  a.statTest=read()
  if(a.name)save()
  else{show(out,a.statTest);status.textContent='Guest results are temporary.'}
 }
}
return {classes,links,linkLines,linkBuffs,compute,page,bind}
})()
