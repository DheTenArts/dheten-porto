// Only the Turnstile site key may be returned to the browser.
export default async function contact(req,res){
 const {CONTACT_TO,CONTACT_FROM,RESEND_API_KEY,TURNSTILE_SITE_KEY,TURNSTILE_SECRET_KEY}=process.env
 res.setHeader('Cache-Control','no-store')
 const fail=status=>res.status(status).json({sent:false})
 if(![CONTACT_TO,CONTACT_FROM,RESEND_API_KEY,TURNSTILE_SITE_KEY,TURNSTILE_SECRET_KEY].every(Boolean))return fail(503)
 if(req.method==='GET')return res.status(200).json({siteKey:TURNSTILE_SITE_KEY})
 if(req.method!=='POST')return fail(405)
 if(req.headers['content-type']?.split(';')[0]!=='application/json')return fail(415)
 const {name,email,message,website,token}=req.body||{}
 if(website||![name,email,message,token].every(s=>typeof s==='string'&&s.trim())||
    name.length>80||email.length>254||message.length>2000||token.length>2048||
    /[\r\n]/.test(name)||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||/[,;<>]/.test(email))return fail(400)
 try{
  const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
   method:'POST',body:new URLSearchParams({secret:TURNSTILE_SECRET_KEY,response:token}),
   signal:AbortSignal.timeout(5000)
  })
  if(!check.ok)return fail(503)
  const proof=await check.json()
  if(!proof.success||proof.action!=='contact'||proof.hostname!==req.headers.host?.split(':')[0])return fail(403)
  const mail=await fetch('https://api.resend.com/emails',{
   method:'POST',signal:AbortSignal.timeout(9000),
   headers:{Authorization:'Bearer '+RESEND_API_KEY,'Content-Type':'application/json'},
   body:JSON.stringify({from:CONTACT_FROM,to:[CONTACT_TO],reply_to:email,
    subject:'Pesan dari portofolio DheTen',text:[name.trim(),email,'',message.trim()].join('\n')})
  })
  if(!mail.ok||!(await mail.json()).id)return fail(502)
  return res.status(200).json({sent:true})
 }catch{return fail(503)}
}
