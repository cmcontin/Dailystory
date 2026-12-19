import {getChatGPTUser} from '../chatgpt-auth'
import {getDb} from '../../db'
import {saves} from '../../db/schema'
import {eq} from 'drizzle-orm'
export const dynamic='force-dynamic'
export async function GET(){
 const u=await getChatGPTUser()
 return Response.json(u?(await getDb().select().from(saves).where(eq(saves.owner,u.userId)))[0]?.data??null:false,{headers:{'Cache-Control':'private, no-store'}})
}
export async function POST(r:Request){
 const u=await getChatGPTUser()
 if(!u||r.headers.get('content-type')!=='application/json')return new Response(null,{status:403})
 const data=await r.text()
 if(data.length>500000)return new Response(null,{status:413})
 await getDb().insert(saves).values({owner:u.userId,data}).onConflictDoUpdate({target:saves.owner,set:{data}})
 return Response.json(true)
}
