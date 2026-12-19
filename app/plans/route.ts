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
export async function GET(){
 const rows=await getDb().select().from(plans)
 return Response.json({admin:await owner(),paths:Object.fromEntries(rows.map(r=>[r.id,JSON.parse(r.data)]))},{headers:{'Cache-Control':'private, no-store'}})
}
export async function POST(r:Request){
 if(!await owner()||r.headers.get('content-type')!=='application/json')return new Response(null,{status:403})
 const {id,path}=await r.json()
 if(![0,1].includes(id)||!Array.isArray(path)||!path.length||path.length>360||path.some(x=>!Array.isArray(x)||x.length!==2||!x.every(Number.isInteger)||x[0]<0||x[0]>11||x[1]<1||x[1]>30))return new Response(null,{status:400})
 const data=JSON.stringify(path)
 await getDb().insert(plans).values({id:String(id),data}).onConflictDoUpdate({target:plans.id,set:{data}})
 return Response.json(true)
}
