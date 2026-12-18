import {createHmac,timingSafeEqual} from 'node:crypto'
export function settings(){
 const key=process.env.HARVESTERS_LINK_SECRET||'',course=process.env.ACADEMY_COURSE_ID||'',group=process.env.ACADEMY_ALPHA_GROUP_ID||''
 const valid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i
 if(process.env.HARVESTERS_LINK_ENABLED!=='true'||key.length<32||!valid.test(course)||!valid.test(group))return null
 return {key,group,course}
}
export function sign(key:string,purpose:string,value:string){
return createHmac('sha256',key).update('harvesters-v1:'+purpose+':'+value).digest('base64url')
}
export function matches(a:string,b:string){
const x=Buffer.from(a),y=Buffer.from(b)
return x.length===y.length&&timingSafeEqual(x,y)
}