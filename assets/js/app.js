const sky=document.querySelector('#sky')
for(let i=0;i<185;i++){
 const star=document.createElement('i')
 const size=i%17?1+i%2:10+i%9
 if(size>2)star.className='big'
 star.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*95}%;width:${size}px;height:${size}px;opacity:${Math.random()*.65+.25}`
 sky.append(star)
}
const layers=document.querySelectorAll('#island > *')
if(matchMedia('(prefers-reduced-motion:no-preference) and (pointer:fine)').matches)
 sky.parentElement.onpointermove=e=>{
 layers.forEach((layer,i)=>{
 const depth=[8,12,16][i]
 layer.style.translate=`${depth*(e.clientX/innerWidth-.5)}px ${depth*(e.clientY/innerHeight-.5)}px`
 })
}
const sound=document.querySelector('#sound')
const music=document.querySelector('#music')
const closeMusic=music.querySelector('button')
function toggleMusic(){
 const open=music.hidden
 music.hidden=!open
 sound.setAttribute('aria-expanded',String(open))
 document.querySelector('#waves').setAttribute('d',open?'M15 9v6m4-9v12':'M15 9l6 6m0-6-6 6')
 if(open){
  // Load YouTube only on request. Removing the frame also stops its media.
  const frame=document.createElement('iframe')
  frame.title='Baverse · No Copyright Cute 8bit Pixel BGM'
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.referrerPolicy='strict-origin-when-cross-origin'
  frame.src='https://www.youtube-nocookie.com/embed/bU_RcVNsEIw?autoplay=1&playsinline=1&loop=1&playlist=bU_RcVNsEIw'
  music.append(frame)
  closeMusic.focus({preventScroll:true})
 }else{
  music.querySelector('iframe')?.remove()
  sound.focus({preventScroll:true})
 }
}
sound.onclick=closeMusic.onclick=toggleMusic
music.addEventListener('keydown',event=>{
 if(event.key==='Escape')toggleMusic()
})

const prints=[...document.querySelectorAll('.prints button')]
const modal=document.querySelector('.viewer')
const reel=modal.querySelector('.reel')
const preview=reel.querySelector('.current-art')
const neighbors=reel.querySelectorAll('button img')
const total=document.querySelector('#total')
let works=[],current=0

function showPrint(step){
 const count=works.length
 current=(current+step+count)%count
 const art=works[current]
 preview.src=art.src
 preview.alt=art.alt
 neighbors[0].src=works[(current+count-1)%count].src
 neighbors[1].src=works[(current+1)%count].src
 modal.querySelector('output').textContent=(current+1)+' / '+count
 modal.querySelector('.caption h3').textContent=art.dataset.title
 modal.querySelector('.caption p').textContent=art.dataset.story
 modal.querySelector('.specs span').textContent=art.naturalWidth+' × '+art.naturalHeight+' px'
 if(step&&!reduce.matches){
  preview.animate([{opacity:.5,transform:'translateX('+step*22+'px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'})
 }
}

prints.forEach(album=>{
 const film=album.querySelector('.film')
 const images=[...film.querySelectorAll('img')]
 // Each image crosses the same path, wrapping only outside the clipped frame.
 const secondsPerImage=9
 const duration=images.length*secondsPerImage
 film.style.setProperty('--period',duration+'s')
 images.forEach((img,i)=>{
  const phase=(duration/2-i*secondsPerImage+duration)%duration
  img.style.animationDelay='-'+phase+'s'
 })
 const count=document.createElement('span')
 count.className='album-size'
 count.textContent=images.length+' karya'
 album.querySelector('.category').after(count)
 album.onclick=event=>{
  works=images
  const box=film.getBoundingClientRect()
  const center=box.left+box.width/2
  const distance=img=>{
   const rect=img.getBoundingClientRect()
   return Math.abs(rect.left+rect.width/2-center)
  }
  // Open the artwork under the pointer, or the central one for keyboard users.
  current=images.includes(event.target)?images.indexOf(event.target):
   images.reduce((best,img,i)=>distance(img)<distance(images[best])?i:best,0)
  modal.dataset.kind=album.dataset.kind
  modal.querySelector('.viewer-kind').textContent=album.dataset.kind
  modal.querySelector('#album-name').textContent=album.querySelector('strong').textContent
  modal.querySelector('.album-desc').textContent=album.querySelector('.summary').textContent
  modal.querySelectorAll('[data-step]').forEach(button=>button.hidden=works.length<2)
  showPrint(0)
  modal.showModal()
  modal.scrollTop=0
 }
})
modal.querySelectorAll('[data-step]').forEach(button=>{
 button.onclick=()=>showPrint(Number(button.dataset.step))
})
const closeViewer=modal.querySelector('.viewer-bar button')
closeViewer.onclick=()=>modal.close()
closeViewer.addEventListener('touchend',event=>{
 const touch=event.changedTouches[0]
 if(document.elementFromPoint(touch.clientX,touch.clientY)!==closeViewer)return
 if(event.cancelable)event.preventDefault()
 modal.close()
},{passive:false})
modal.onkeydown=event=>{
 if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
  if(event.cancelable)event.preventDefault()
  showPrint(event.key==='ArrowLeft'?-1:1)
 }
}
modal.onclick=event=>{
 if(event.target===modal)modal.close()
}
let swipe
reel.addEventListener('touchstart',event=>{
 swipe=event.touches.length===1?event.touches[0]:null
},{passive:true})
reel.addEventListener('touchend',event=>{
 if(!swipe)return
 const dx=event.changedTouches[0].clientX-swipe.clientX
 const dy=event.changedTouches[0].clientY-swipe.clientY
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){
  if(event.cancelable)event.preventDefault()
  showPrint(dx<0?1:-1)
 }
 swipe=null
},{passive:false})

const home=document.querySelector('figure')
const island=document.querySelector('#island')
const speech=document.querySelector('#speech')
const phone=matchMedia('(max-width:599px), (pointer:coarse) and (max-height:500px) and (orientation:landscape)')
const message=speech.querySelector('[role=status]')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const areas=[
 ['beranda',[
  'Hai, aku Byte! Selamat datang di pulau DheTen. Yuk, scroll ke bawah bareng aku!',
  'Hei, kamu balik! Dari atas sini kelihatan semua warna langit favorit DheTen.',
  'Lihat pohon ungu di belakangku? Itu tempat favoritku saat layar mulai panas.',
  'Aku akan ikut terbang ke bawah. Ketuk pulaunya kalau kamu ingin dengar ceritaku lagi!'
 ]],
 ['proyek',[
  'Kita sampai di galeri! Ketuk gambar untuk melihat setiap pikselnya lebih dekat.',
  'Suka suasana senja? Pilih Lanskap dan cari matahari di balik gedung kota.',
  'Luna atau Mikan? Buka kategori Karakter dan pilih teman perjalananmu.',
  'Geser gambar atau pakai tombol panah untuk melihat karya lain dalam satu koleksi.'
 ]],
 ['tentang',[
  'Ini studio DheTen! Di meja ini, sketsa kecil berubah jadi dunia yang bisa kamu jelajahi.',
  'Coba intip cangkir di meja. Uapnya bergerak pelan selagi DheTen menulis kode.',
  'DheTen mulai dari beberapa warna di Aseprite. Sedikit demi sedikit, muncullah pulauku!',
  'Pernah penasaran kenapa aku bisa mengikuti scroll kamu? Rahasianya ada di JavaScript.'
 ]],
 ['kontak',[
  'Punya ide untuk proyek pixel art? Isi formulir di sini untuk menyapa DheTen.',
  'Mau bikin dunia kecil bareng DheTen? Ceritakan suasana yang kamu bayangkan lewat formulir ini.',
  'Kalau ada karya yang kamu suka, sebut judulnya saat mengirim pesan ke DheTen, ya!',
  'Terima kasih sudah keliling bersamaku! Pilih Kembali ke atas untuk terbang ke pulau lagi.'
 ]]
].map(([id,lines])=>({section:document.getElementById(id),lines,cursor:0}))
let active=-1,queued=false,hideTimer,swapTimer,nextTimer

function fadeSpeech(){
 speech.classList.remove('visible')
 island.setAttribute('aria-expanded','false')
}

function speak(){
 clearTimeout(nextTimer)
 const area=areas[active]
 speech.classList.toggle('mini',active!==0)
 message.textContent=area.lines[area.cursor]
 area.cursor=(area.cursor+1)%area.lines.length
 speech.classList.add('visible')
 island.setAttribute('aria-expanded','true')
 hideTimer=setTimeout(()=>{
  fadeSpeech()
  if(active!==0)return
  // Wait three seconds after the bubble fades out.
  nextTimer=setTimeout(()=>{
   speak()
   scheduleMotion()
  },3000+(reduce.matches?0:350))
 },5000-(reduce.matches?0:350))
}

let lastScroll=0,scrollingUp=false
function silenceByte(){
 clearTimeout(nextTimer)
 clearTimeout(hideTimer)
 clearTimeout(swapTimer)
 swapTimer=null
 fadeSpeech()
}

// Move the bubble only after the previous message has faded out.
function enterArea(next){
 const crossing=flight&&flight.from!==flight.to
 active=next
 if(phone.matches||(scrollingUp&&next!==0))return silenceByte()
 clearTimeout(nextTimer)
 clearTimeout(hideTimer)
 clearTimeout(swapTimer)
 const fading=speech.classList.contains('visible')||swapTimer||speech.getAnimations().length
 fadeSpeech()
 if((fading||crossing)&&!reduce.matches){
  swapTimer=setTimeout(()=>{
   swapTimer=null
   speak()
   scheduleMotion()
  },crossing?flightDuration:360)
 }else{
  swapTimer=null
  speak()
 }
}
island.onclick=()=>{
 if(phone.matches||swapTimer||speech.classList.contains('visible'))return
 speak()
 scheduleMotion()
}

const header=document.querySelector('header')
const links=document.querySelectorAll('nav a')
let geometry,lastFrame,floating=false
const scrollMotion={value:null,speed:0}

// Pick a starting corner once. Keep the same route when scrolling back.
const firstLeft=Math.random()<.5
const stops=areas.map((_,i)=>({
 left:i===2?!firstLeft:firstLeft,
 lift:Math.random()*18
}))
stops[0]=stops[1]
const flightDuration=820
let side=Number(firstLeft),lift=stops[0].lift,flight
const smooth=t=>t*t*t*(10+t*(6*t-15))
function flyTo(next,now){
 const stop=stops[next]
 flight={start:now,from:side,to:Number(stop.left),fromLift:lift,toLift:stop.lift}
}
function updateFlight(now){
 if(!flight)return
 const u=reduce.matches?1:Math.min(1,(now-flight.start)/flightDuration)
 const ease=smooth(u)
 side=flight.from+(flight.to-flight.from)*ease
 lift=flight.fromLift+(flight.toLift-flight.fromLift)*ease
 lift+=Math.sin(Math.PI*u)**2*32*Math.abs(flight.to-flight.from)
 if(u<1)scheduleMotion()
 else flight=null
}

// A damped spring keeps velocity continuous when the user reverses direction.
function follow(state,target,dt,response,tolerance=.0001){
 const offset=state.value-target
 const impulse=state.speed+offset/response
 const decay=Math.exp(-dt/response)
 state.value=target+(offset+impulse*dt)*decay
 state.speed=(state.speed-impulse*dt/response)*decay
 if(reduce.matches||(Math.abs(state.value-target)<tolerance&&Math.abs(state.speed*response)<tolerance)){
  state.value=target
  state.speed=0
 }else scheduleMotion()
 return state.value
}

const yaw={value:0,speed:0}
let onLeft=false
function turnByte(dt,placement){
 if(placement>.56)onLeft=true
 else if(placement<.44)onLeft=false
 const angle=follow(yaw,Number(onLeft),dt,72)
 const bend=Math.sin(Math.PI*angle)
 // Flip the complete sprite at the apex of a small hop. Never turn a layer edge-on.
 const direction=angle<.5?1:-1
 const tilt=4*Math.sin(2*Math.PI*angle)*bend
 const squash=1-.08*bend*bend
 return `translateY(${-5*bend*bend}%) rotate(${tilt}deg) scaleX(${direction*squash})`
}

// Cache document coordinates so animation frames only update transforms.
function measure(){
 const box=home.getBoundingClientRect()
 const w=document.documentElement.clientWidth,h=innerHeight
 const tops=areas.map(area=>area.section.getBoundingClientRect().top+scrollY)
 const end=tops[1]
 const origin=box.top+scrollY
 const start=Math.max(0,origin+box.height*.5-h*.56)
 const finish=Math.max(start+1,end-h*.48)
 geometry={box,w,h,tops,origin,start,finish,bottom:document.documentElement.scrollHeight-h}
 island.style.width=box.width+'px'
 scheduleMotion()
}

function moveIsland(now){
 queued=false
 const {box,w,h,tops,origin,start,finish,bottom}=geometry
 const mobile=w<=850
 const scroll=Math.max(0,scrollY)
 const currentScroll=Math.min(scroll,Math.max(0,bottom))
 if(currentScroll!==lastScroll){
  if(active>0&&currentScroll<lastScroll&&!scrollingUp)silenceByte()
  scrollingUp=currentScroll<lastScroll
  lastScroll=currentScroll
 }
 const target=Math.min(scroll,finish)
 const elapsed=now-lastFrame
 const dt=lastFrame===undefined||elapsed>80?16:Math.min(48,elapsed)
 lastFrame=now
 if(scrollMotion.value===null)scrollMotion.value=target
 const position=follow(scrollMotion,target,dt,50,.05)
 const progress=Math.max(0,Math.min(1,(position-start)/(finish-start)))
 const t=reduce.matches?Number(progress>=.55):progress*progress*(3-2*progress)
 const arc=Math.sin(Math.PI*t)
 // The footer can be shorter than the viewport, especially on tablets.
 let next=0
 for(let i=1;i<areas.length;i++){
  const top=tops[i]-scroll
  if(top<=h*(i===3 ? .68 : .48))next=i
 }
 if(scroll>=bottom-2)next=3
 const compact=scroll>(floating?24:64)
 if(compact!==floating){
  floating=compact
  header.classList.toggle('floating',compact)
 }
 if(next!==active)links.forEach((link,i)=>{
  if(i===next)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 })
 const mini=next!==0
 if(next!==active){
  flyTo(next,now)
  enterArea(next)
 }
 updateFlight(now)
 const size=mobile?Math.min(108,w*.3):176
 const edge=mobile?10:22
 const dockX=edge+(w-size-2*edge)*(1-side)
 const x=box.left*(1-t)+dockX*t
 const y=(origin-Math.min(position,start))*(1-t)+(h-size*15/16-edge-lift)*t
 const scale=1+(size/box.width-1)*t
 const pose=turnByte(dt,t*side)
 island.style.transform=`translate3d(${x}px,${y}px,0) scale(${scale}) translate(50%,50%) rotate(${arc*4}deg) ${pose} translate(-50%,-50%)`
 sky.style.transform=`translateY(${reduce.matches?0:position*.18}px)`

 if(!speech.classList.contains('visible'))return
 const width=speech.offsetWidth,height=speech.offsetHeight
 speech.classList.toggle('on-left',mini&&stops[next].left)
 const bubbleX=stops[next].left?edge:w-edge-width
 const left=mini?bubbleX:
  Math.max(12,Math.min(w-width-12,mobile?x+(box.width*scale-width)/2:Math.max(w*.52,x+box.width*.38-width)))
 const top=mini?h-edge-stops[next].lift-size*15/16-height-18:
  y+(mobile?-height-18:box.height*.105*scale-height-14)
 speech.style.transform=`translate3d(${left}px,${Math.max(mini?6:mobile?106:80,top)}px,0)`
}
function scheduleMotion(){
 if(!queued){queued=true;requestAnimationFrame(moveIsland)}
}
addEventListener('scroll',scheduleMotion,{passive:true})
function syncByteSpeech(){
 island.inert=phone.matches
 speech.hidden=phone.matches
 if(active>=0)enterArea(active)
 measure()
}
phone.addEventListener('change',syncByteSpeech)
addEventListener('resize',measure)
reduce.onchange=scheduleMotion
new ResizeObserver(measure).observe(document.querySelector('main'))
syncByteSpeech()

const filters=document.querySelectorAll('.filters button')
function updateTotal(){
 total.textContent=document.querySelectorAll('.prints button:not([hidden]) img').length+' karya contoh'
}
updateTotal()
filters.forEach(filter=>filter.onclick=()=>{
 filters.forEach(item=>item.setAttribute('aria-pressed',item===filter))
 prints.forEach(item=>item.hidden=filter!==filters[0]&&item.dataset.kind!==filter.textContent)
 updateTotal()
})


const form=document.querySelector('#contact')
const send=form.querySelector('button')
const receipt=document.querySelector('#receipt')
let verification='',widget
async function prepareContact(){
 try{
  if(location.protocol==='file:')throw Error()
  const response=await fetch('/api/contact')
  if(!response.ok)throw Error()
  const {siteKey}=await response.json()
  await new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
   script.onload=resolve
   script.onerror=reject
   document.head.append(script)
  })
  widget=window.turnstile.render('#challenge',{
   sitekey:siteKey,size:'flexible',theme:'dark',action:'contact',
   callback:token=>{
    verification=token
    send.disabled=false
    if(receipt.textContent.startsWith('Verifikasi'))receipt.textContent=''
   },
   'expired-callback':()=>{verification='';send.disabled=true},
   'error-callback':()=>{verification='';send.disabled=true;receipt.textContent='Verifikasi gagal. Muat ulang halaman.'}
  })
 }catch{
  receipt.textContent='Formulir belum tersedia. Coba lagi nanti.'
 }
}
const contactObserver=new IntersectionObserver(entries=>{
 if(entries.some(entry=>entry.isIntersecting)){
  contactObserver.disconnect()
  prepareContact()
 }
},{rootMargin:'350px'})
contactObserver.observe(form)
form.addEventListener('submit',async event=>{
 event.preventDefault()
 if(!verification||send.disabled)return
 send.disabled=true
 receipt.textContent='Mengirim pesan…'
 const data=Object.fromEntries(new FormData(form))
 try{
  const result=await fetch('/api/contact',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({...data,token:verification}),signal:AbortSignal.timeout(20000)
  })
  if(!result.ok||!(await result.json()).sent)throw Error()
  form.reset()
  receipt.textContent='Pesan diterima untuk dikirim. Terima kasih!'
 }catch{
  receipt.textContent='Pengiriman belum terkonfirmasi. Periksa isian dan coba lagi.'
 }finally{
  verification=''
  window.turnstile.reset(widget)
 }
})

// Three studio notes per trip, one per carriage.
const pixelNotes=[
 ['Byte','Coba lihat mata Byte. Dua garis pendek saja cukup buat kedipan.'],
 ['Senja','Di studio, warna persik di tepi awan bikin senja terasa hangat.'],
 ['Siluet','Coba warnai karakter serba hitam. Masih kenal dari bentuknya?'],
 ['Kabel','Kabel headset di kaus hitam jadi lebih jelas dengan ungu muda.'],
 ['Kaca','Dua garis putih miring bisa bikin jendela tampak mengilap.'],
 ['Lampu','Lihat papan di atas. Titik kecilnya menyala bergantian.'],
 ['Gerak','Geser bahu satu piksel ke atas, lalu turun. Mulai tampak bernapas?'],
 ['Ekspresi','Turunkan satu alis satu piksel. Wajah santai bisa jadi curiga.'],
 ['Palet','Coba gambar malam pakai tiga warna saja. Mana yang paling terang?'],
 ['Hujan','Garis miring di bawah lampu cukup buat memberi kesan gerimis.'],
 ['Jarak','Bikin gunung di kejauhan lebih pucat dari pohon di depan.'],
 ['Rambut','Bayangan ungu muda bikin helai rambut putih lebih terlihat.'],
 ['Pantulan','Pecah garis cahaya di air jadi potongan pendek untuk membuat riak.'],
 ['Sketsa','Coba mulai dari kotak besar. Detail kecil bisa menyusul.'],
 ['Bintang','Sisakan langit kosong di sekitar bintang paling terang.'],
 ['Kereta','Coba hitung jendela yang warnanya beda di tiap gerbong.'],
 ['Pohon','Coba gambar daun sebagai gumpalan dulu, lalu rapikan tepinya.'],
 ['Ukuran','Sesekali lihat gambar di ukuran asli. Detail mana yang hilang?']
]
const greetings=[
 'Tuut tuut! Tiga catatan piksel ikut naik malam ini.',
 'Duduk dekat jendela, yuk. Ada catatan kecil di tiap gerbong.',
 'Aku DheTen, masinismu malam ini. Mau intip isi buku sketsaku?',
 'Siapkan pensilmu. Ada tiga ide gambar di gerbong belakang!',
 'Kereta berangkat! Yuk, lihat apa yang bisa dibuat dari satu piksel.'
]
let greeting
const windowsFromFront=[13,110,218,315]
const queue=[]
function pickNotes(){
 if(!queue.length){
  queue.push(...pixelNotes)
  for(let i=queue.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[queue[i],queue[j]]=[queue[j],queue[i]]
  }
 }
 return queue.splice(0,windowsFromFront.length-1)
}
let tripNotes,pausedAt
const railway=document.querySelector('.railway')
const train=railway.querySelector('.train')
const chat=railway.querySelector('.train-chat')
let trackWidth,trainWidth,chatWidth,tripFrame,tripStart
function measureTrain(){
 trackWidth=railway.clientWidth
 trainWidth=train.offsetWidth
 chatWidth=chat.offsetWidth
}
new ResizeObserver(measureTrain).observe(railway)
function drive(now){
 if(tripStart===null){
  const choices=greetings.filter(line=>line!==greeting)
  greeting=choices[Math.floor(Math.random()*choices.length)]
  tripNotes=pickNotes()
  tripStart=now
 }
 const t=(now-tripStart)/1000
 // Five seconds of speech and three seconds of silence per window.
 const slot=Math.floor(t/8)
 const passenger=slot>0
 const elapsed=t%8
 const visible=slot<=tripNotes.length&&elapsed<5
 const end=tripNotes.length*8+5
 const unit=trainWidth/358
 const w=trackWidth
 const startX=w*.32+windowsFromFront[0]*unit
 const endX=w*.79+windowsFromFront.at(-1)*unit
 const speed=(endX-startX)/end
 const distance=w+trainWidth
 const front=reduce.matches?w*.5+windowsFromFront[0]*unit:(startX+speed*t)%distance
 if(t>=distance/speed){
  tripStart=null
  return drive(now)
 }
 train.style.transform='translateX('+(front-trainWidth)+'px)'
 if(visible&&chat.dataset.slot!==String(slot)){
  chat.dataset.slot=slot
  const [topic,note]=tripNotes[slot-1]||[]
  chat.classList.toggle('passenger',passenger)
  chat.querySelector('strong').textContent=passenger?topic+' · Catatan Piksel':'DheTen · Masinis'
  chat.querySelector('span').textContent=passenger?note:greeting
  chat.setAttribute('aria-hidden','false')
 }else if(!visible&&chat.getAttribute('aria-hidden')==='false'){
  delete chat.dataset.slot
  chat.setAttribute('aria-hidden','true')
 }
 if(visible){
  const x=reduce.matches?w/2:front-windowsFromFront[slot]*unit
  const left=Math.max(16,Math.min(w-chatWidth-16,x-chatWidth/2))
  chat.style.transform='translateX('+left+'px)'
  chat.style.setProperty('--tail',(x-left-8)+'px')
 }
 chat.style.opacity=visible?(reduce.matches?1:Math.min(1,elapsed/.25,(5-elapsed)/.25)):0
 tripFrame=requestAnimationFrame(drive)
}
new IntersectionObserver(([entry])=>{
 cancelAnimationFrame(tripFrame)
 if(entry.intersectionRatio<.9){
  if(tripStart!=null)pausedAt=performance.now()
  return
 }
 if(pausedAt!=null){
  tripStart+=performance.now()-pausedAt
  pausedAt=null
 }else tripStart=null
 delete chat.dataset.slot
 chat.style.opacity=0
 chat.setAttribute('aria-hidden','true')
 if(entry.intersectionRatio>=.9){
  measureTrain()
  tripFrame=requestAnimationFrame(drive)
 }
},{threshold:.9}).observe(railway)
