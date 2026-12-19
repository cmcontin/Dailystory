export const dynamic='force-dynamic'
const worlds:Record<number,string>={45:'Kronos',46:'Solis',70:'Hyperion',52:'Challengers Heroic',54:'Challengers Heroic'}
export async function GET(req:Request){
 const name=new URL(req.url).searchParams.get('ign')?.trim()
 if(!name||name.length>24)return Response.json({}, {status:400})
 const results=await Promise.allSettled(['na','eu'].map(async region=>{
 const params=new URLSearchParams({id:'legendary',reboot_index:'0',page_index:'1',character_name:name})
 const res=await fetch('https://www.nexon.com/api/maplestory/ranking/v1/no-auth/'+region+'/overall?'+params,{signal:AbortSignal.timeout(9000)})
 if(!res.ok)throw Error()
 const {ranks}=await res.json() as {ranks:Array<{characterName:string,jobName:string,characterImgURL:string,level:number,worldID:number,exp:number}>}
 return ranks.filter(x=>x.characterName.toLowerCase()===name.toLowerCase()).map(x=>({
 name:x.characterName,job:x.jobName,level:x.level,world:worlds[x.worldID]||'World '+x.worldID,heroic:!!worlds[x.worldID],region:region.toUpperCase(),exp:String(x.exp),image:/^https:\/\/msavatar\d*\.nexon\.net\/Character\//.test(x.characterImgURL)?x.characterImgURL:''}))
 }))
 return Response.json({matches:results.flatMap(r=>r.status==='fulfilled'?r.value:[]),partial:results.some(r=>r.status==='rejected')},{headers:{'Cache-Control':'no-store'}})
}
