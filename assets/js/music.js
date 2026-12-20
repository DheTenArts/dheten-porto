// Novocaine · Shiloh Dynasty — instrumental study of the recurring guitar part.
(()=>{
 const button=document.querySelector('#sound')
 const beat=60/90
 const chords=[
  [52,59,62,67,71], // Em7
  [47,54,57,62,71], // Bm7
  [50,57,60,65,69], // Dm7
  [45,52,55,60,64]  // Am7
 ]
 // Render once off the main thread. A mono loop at 24 kHz takes about 1 MiB.
 async function renderGuitar(){
  const rate=24000
  const mix=new OfflineAudioContext(1,Math.round(16*beat*rate),rate)
  const body=mix.createBiquadFilter()
  body.frequency.value=2350
  body.Q.value=-4
  body.connect(mix.destination)
  const noise=mix.createBuffer(1,rate*.12,rate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  function tap(at,level,speed){
   const src=mix.createBufferSource(),gain=mix.createGain()
   src.buffer=noise
   src.playbackRate.value=speed
   gain.gain.setValueAtTime(level,at)
   gain.gain.exponentialRampToValueAtTime(.0001,at+.093)
   src.connect(gain).connect(body)
   src.start(at)
  }
  // Higher partials die away before the fundamental. Damp all strings together.
  function pluck(note,at,level,mute){
   const hz=440*2**((note-69)/12)
   const overtones=[1,.39,.23,.08,.045,.025]
   overtones.forEach((weight,i)=>{
    const osc=mix.createOscillator(),gain=mix.createGain()
    osc.frequency.value=hz*(i+1)*(1+.00009*i*i)
    osc.detune.setValueAtTime(5,at)
    osc.detune.exponentialRampToValueAtTime(.1,at+.065)
    const env=gain.gain
    env.setValueAtTime(0,at)
    env.linearRampToValueAtTime(level*weight,at+.004)
    env.setTargetAtTime(0,at+.005,.63/(1+i*.84))
    env.setTargetAtTime(0,mute,.012)
    osc.connect(gain).connect(body)
    osc.start(at)
    osc.stop(mute+.09)
   })
  }
  chords.forEach((notes,i)=>{
   const t=4*i*beat+.018,mute=t+2*beat
   // Rolled chord, offbeat answer, then a muted palm strike.
   tap(t,.043,1)
   notes.forEach((n,j)=>pluck(n,t+[0,.014,.026,.043,.062][j],[.23,.055,.106,.072,.044][j],mute))
   pluck(notes[0],t+.77*beat,i===1||i===2?.17:.083,mute)
   pluck(notes[2],t+.79*beat,.07,mute)
   pluck(notes[4],t+1.49*beat,.082,mute)
   pluck(notes[3],t+1.52*beat,.057,mute)
   tap(mute,.12,.44)
   tap(mute+.005,.08,1)
   pluck(44,mute,.082,mute+.045)
   tap(t+3.05*beat,.016,.63)
  })
  return mix.startRendering()
 }

 let ctx,loop
 function update(){
  const on=ctx.state==='running'
  button.setAttribute('aria-pressed',String(on))
  button.querySelector('#waves').setAttribute('d',on?'M15 9v6m4-9v12':'M15 9l6 6m0-6-6 6')
 }
 button.onclick=async()=>{
  if(button.disabled)return
  button.disabled=true
  try{
   if(!ctx){
    ctx=new AudioContext()
    ctx.onstatechange=update
    const ready=ctx.resume()
    loop=ctx.createBufferSource()
    loop.buffer=await renderGuitar()
    await ready
    loop.loop=true
    const room=ctx.createDelay(),wet=ctx.createGain()
    room.delayTime.value=beat*.51
    wet.gain.value=.135
    loop.connect(room).connect(wet).connect(ctx.destination)
    loop.connect(ctx.destination)
    loop.start()
   }else if(ctx.state==='running')await ctx.suspend()
   else await ctx.resume()
   update()
  }catch(error){
   console.error('Musik belum bisa diputar',error)
   if(ctx){
    ctx.onstatechange=null
    await ctx.close().catch(()=>{})
    update()
    ctx=null
   }
  }finally{
   button.disabled=false
  }
 }
})()
