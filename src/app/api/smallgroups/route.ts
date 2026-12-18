import {createClient} from '@/lib/server'
import {createClient as service} from '@supabase/supabase-js'
import {settings,sign,matches} from '@/lib/smallgroups-link'
import {randomBytes} from 'node:crypto'
export async function POST(req:Request){
const cfg=settings()
if(!cfg)return new Response(null,{status:404})
const reply=(data:object,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
try{
const body=await req.text()
if(body.length>2000)return reply({},400)
const data=JSON.parse(body)
const issue=data.action==='issue'
let id='',email=''
if(issue){
if(req.headers.get('origin')!==new URL(req.url).origin)return reply({},403)
const client=await createClient()
const {data:{user}}=await client.auth.getUser()
if(!user?.email_confirmed_at||!user.email)return reply({},403)
id=user.id;email=user.email
}else{
if(data.action!=='check'||!Number.isSafeInteger(data.time)||Math.abs(Date.now()-data.time)>60000||data.course!==cfg.course||data.group!==cfg.group||!matches(sign(cfg.key,'check',body),req.headers.get('x-harvesters-signature')||''))return reply({},403)
id=data.id
}
const db=service(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}})
const profile=await db.from('users').select('id').eq('id',id).eq('is_active',true).eq('group_id',cfg.group).maybeSingle()
if(profile.error)throw Error()
if(!profile.data)return reply({eligible:false},403)
if(issue){
const value=Buffer.from(JSON.stringify({id,email:sign(cfg.key,'email',email.trim().toLowerCase()),course:cfg.course,group:cfg.group,expires:Date.now()+300000,nonce:randomBytes(20).toString('hex')})).toString('base64url')
return reply({code:value+'.'+sign(cfg.key,'link',value)})
}
const cert=await db.from('certificates').select('issued_at').eq('course_id',cfg.course).eq('user_id',id).order('issued_at',{ascending:false}).limit(1).maybeSingle()
if(cert.error)throw Error()
return reply({verified:!!cert.data,issued:cert.data?.issued_at||null})
}catch{return reply({error:'Verification unavailable'},503)}
}