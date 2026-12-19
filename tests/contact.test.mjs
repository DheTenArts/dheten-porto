import {test} from 'node:test'
import assert from 'node:assert/strict'
import contact from '../api/contact.mjs'

const config={CONTACT_TO:'owner@example.org',CONTACT_FROM:'studio@example.org',RESEND_API_KEY:'secret',TURNSTILE_SITE_KEY:'public',TURNSTILE_SECRET_KEY:'private'}
const body={name:'Ani',email:'visitor@example.net',message:'Halo',token:'proof'}
async function send(t, data=body, proof={}, method='POST', accepted=true){
 Object.assign(process.env,config)
 const calls=[]
 t.mock.method(globalThis,'fetch',async (url,options)=>{
  calls.push({url,options})
  if(calls.length===1)return Response.json({success:true,action:'contact',hostname:'site.test',...proof})
  return Response.json({id:'test'}, {status:accepted?200:403})
 })
 const res={setHeader(){},status(code){this.code=code;return this},json(json){this.jsonBody=json}}
 await contact({method,headers:{host:'site.test','content-type':'application/json'},body:data},res)
 return {...res,calls}
}
test('only public widget key leaves server',async t=>{
 const result=await send(t,body,{},'GET')
 assert.deepEqual(result.jsonBody,{siteKey:'public'})
})
for(const bad of [{website:'bot'},{email:'a@b.c\nbcc:x@y.zz'},{token:''},{message:'a'.repeat(2001)}]){
 test('reject invalid '+Object.keys(bad)[0],async t=>{
  const r=await send(t,{...body,...bad})
  assert.equal(r.code,400);assert.equal(r.calls.length,0)
 })
}
for(const bad of [{success:false},{action:'other'},{hostname:'other.test'}]){
 test('reject invalid proof '+Object.keys(bad)[0],async t=>{
  const r=await send(t,body,bad)
  assert.equal(r.code,403);assert.equal(r.calls.length,1)
 })
}
test('recipient is fixed and reply goes to visitor',async t=>{
 const r=await send(t,{...body,to:'other@example.net'})
 assert.equal(r.code,200)
 const mail=JSON.parse(r.calls[1].options.body)
 assert.deepEqual(mail.to,[config.CONTACT_TO])
 assert.equal(mail.reply_to,body.email)
})
test('provider error does not claim success',async t=>{
 const r=await send(t,body,{},'POST',false)
 assert.equal(r.code,502);assert.equal(r.jsonBody.sent,false)
})
