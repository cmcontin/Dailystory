import {getChatGPTUser} from '../chatgpt-auth'
import {getDb} from '../../db'
import {plans} from '../../db/schema'
export const dynamic='force-dynamic'
async function owner(){
 const u=await getChatGPTUser()
 if(!u)return false
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(u.email.toLowerCase()))
 return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')==='7d528f0224a0192d4b6faadcd77dfeb63796ddd9176c41cf0c2f8f79ad8668c1'
}
export async function GET(req:Request){
 const icon=new URL(req.url).searchParams.get('icon')
 if(icon!==null){
  if(!/^https:\/\/media\.maplestorywiki\.net\/yetidb\/Skill_[a-zA-Z0-9_%.()'!-]{1,220}\.png$/.test(icon)||/%2f|%5c/i.test(icon))return new Response(null,{status:400})
  try{
   const image=await fetch(icon,{redirect:'error',signal:AbortSignal.timeout(4200)})
   if(image.ok&&image.headers.get('content-type')?.startsWith('image/png'))return new Response(image.body,{headers:{'Content-Type':'image/png','Cache-Control':'private, max-age=604800'}})
  }catch{}
  return new Response(null,{status:502})
 }
 const rows=await getDb().select().from(plans)
 return Response.json({admin:await owner(),paths:Object.fromEntries(rows.map(r=>[r.id,JSON.parse(r.data)]))},{headers:{'Cache-Control':'private, no-store'}})
}
export async function POST(r:Request){
 if(!await owner()||r.headers.get('content-type')!=='application/json')return new Response(null,{status:403})
 const {id,path}=await r.json()
 if(id==='settings'){
 const valid=(v:unknown)=>typeof v==='string'&&v.length<=32
 const pair=(v:any)=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=99999)
 if(!path||!Array.isArray(path.jobs)||path.jobs.length<7||path.jobs.length>100||!path.jobs.every((j:any)=>j&&valid(j.name)&&j.name.trim()&&valid(j.icon)&&typeof j.enabled==='boolean'&&Array.isArray(j.icons)&&j.icons.length===12&&j.icons.every(valid))||!Array.isArray(path.rewards)||path.rewards.length!==4||!path.rewards.every(pair)||!Array.isArray(path.costs)||path.costs.length!==210||!path.costs.every(pair))return new Response(null,{status:400})
}else if(!Number.isInteger(id)||id<0||id>=100||!Array.isArray(path)||!path.length||path.length>360||path.some(x=>!Array.isArray(x)||x.length!==2||!x.every(Number.isInteger)||x[0]<0||x[0]>16||x[1]<1||x[1]>(x[0]>=14?20:30)))return new Response(null,{status:400})
 const data=JSON.stringify(path)
 await getDb().insert(plans).values({id:String(id),data}).onConflictDoUpdate({target:plans.id,set:{data}})
 return Response.json(true)
}
