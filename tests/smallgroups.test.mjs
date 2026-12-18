import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
const native=createRequire(import.meta.url);
function load(file,mocks={}){
 const exports={};
 const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('exports','require',source)(exports,k=>mocks[k]||native(k));return exports
}
test('Academy rejects disabled, outside group and unsigned checks; issues scoped proof',async()=>{
 const link=load('src/lib/smallgroups-link.ts')
 const id=randomUUID(), group=randomUUID(), course=randomUUID(),key=randomUUID()
 let eligible=false
 const db={from(table){const filters={};return {select(){return this},eq(k,v){filters[k]=v;return this},order(){return this},limit(){return this},maybeSingle(){return {data:table==='users'?(eligible&&filters.id===id&&filters.is_active&&filters.group_id===group?{id}:null):filters.course_id===course&&filters.user_id===id?{issued_at:'2026-12-01'}:null}}}}}
 const {POST}=load('src/app/api/smallgroups/route.ts',{'@/lib/smallgroups-link':link,'@/lib/server':{createClient:()=>({auth:{getUser:()=>({data:{user:{id,email:'demo@example.org',email_confirmed_at:'yes'}}})}})},'@supabase/supabase-js':{createClient:()=>db}})
 const send=(data,sig='')=>POST(new Request('https://academy.example/api/smallgroups',{method:'POST',headers:{origin:'https://academy.example','x-harvesters-signature':sig},body:JSON.stringify(data)}))
 delete process.env.HARVESTERS_LINK_ENABLED
 assert.equal((await send({action:'issue'})).status,404)
 Object.assign(process.env,{HARVESTERS_LINK_ENABLED:'true',ACADEMY_ALPHA_GROUP_ID:group,ACADEMY_COURSE_ID:course,HARVESTERS_LINK_SECRET:key})
 assert.equal((await send({action:'issue'})).status,403)
 eligible=true
 const {code}=await (await send({action:'issue'})).json()
 const [value,sig]=code.split('.')
 assert.equal(sig,link.sign(key,'link',value))
 const data={id,course,group,time:Date.now(),action:'check'}
 assert.equal((await send(data)).status,403)
 assert.equal((await (await send(data,link.sign(key,'check',JSON.stringify(data)))).json()).verified,true)
})
