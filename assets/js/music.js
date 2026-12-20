// Lampu Jendela — original instrumental, 72 BPM.
(()=>{
 const button=document.querySelector('#sound')
 const beat=60/72
 // Bass and four strings, voiced close together for a mellow fingerpicked sound.
 const bars=[
  [38,53,60,64,69],[43,53,59,62,69],[36,52,59,62,67],[33,52,55,60,71],
  [41,52,57,60,67],[40,50,55,59,62],[38,53,57,60,64],[40,50,56,59,65]
 ]
 const answers=[[72,69],[67,65],[64,62],[60,59],[64,67],[71,67],[65,64],[62,59]]
 let ctx,amp,echo,strings,noise,bar=0,next=0,timer
 function setup(){
  ctx=new AudioContext()
  amp=ctx.createGain()
  amp.gain.value=.45
  amp.connect(ctx.destination)
  const tone=ctx.createBiquadFilter()
  tone.frequency.value=2200
  tone.Q.value=-4
  tone.connect(amp)
  echo=ctx.createDelay()
  echo.delayTime.value=beat*.75
  const wet=ctx.createGain()
  wet.gain.value=.17
  echo.connect(wet).connect(tone)
  strings=ctx.createPeriodicWave(new Float32Array(8),new Float32Array([0,1,.44,.2,.11,.07,.03,.02]))
  noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.15),ctx.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  function play(source,time,level,length,attack,dry=false){
   const env=ctx.createGain()
   env.gain.setValueAtTime(0,time)
   env.gain.linearRampToValueAtTime(level,time+attack)
   env.gain.exponentialRampToValueAtTime(.0001,time+length)
   source.connect(env).connect(tone)
   if(!dry)env.connect(echo)
   source.start(time)
   source.stop(time+length)
  }
  function pick(note,time,level,length){
   const voice=ctx.createOscillator()
   voice.setPeriodicWave(strings)
   voice.frequency.value=440*2**((note-69)/12)
   voice.detune.setValueAtTime(6,time)
   voice.detune.linearRampToValueAtTime(-2,time+.12)
   play(voice,time,level,length,.009)
  }
  function schedule(){
   while(next<ctx.currentTime+.8){
    const i=bar%8,chord=bars[i],t=Math.max(next,ctx.currentTime+.02)
    pick(chord[0],t,.36,3.6)
    const pattern=bar%2?[1,3,2,4,3,1]:[1,2,4,3,2,4]
    pattern.forEach((string,j)=>pick(chord[string],t+beat*[.04,.56,1.03,1.58,2.06,2.56][j],j===2?.23:.17,2.45))
    if(bar%2||bar>=8){
     answers[i].forEach((note,j)=>pick(note+(bar>=8&&i===3?12:0),t+beat*(3+j*.54),.16-j*.05,1.8))
    }
    if(bar>=2){
     for(const offset of [0,2.56]){
      const kick=ctx.createOscillator(),at=t+beat*offset
      kick.frequency.setValueAtTime(108,at)
      kick.frequency.exponentialRampToValueAtTime(47,at+.105)
      play(kick,at,.26,.43,.005,true)
     }
     for(const offset of [.56,1.56,2.03,3.56]){
      const brush=ctx.createBufferSource()
      brush.buffer=noise
      play(brush,t+beat*offset,offset===2.03?.12:.034,.14,.004,true)
     }
    }
    next=t+beat*4
    bar=(bar+1)%16
   }
  }
  ctx.onstatechange=()=>{
   clearInterval(timer)
   const on=ctx.state==='running'
   if(on){
    schedule()
    timer=setInterval(schedule,350)
   }
   button.setAttribute('aria-pressed',String(on))
   button.querySelector('#waves').setAttribute('d',on?'M15 9v6m4-9v12':'M15 9l6 6m0-6-6 6')
  }
 }
 button.onclick=()=>{
  if(!ctx)setup()
  if(ctx.state==='running'&&button.getAttribute('aria-pressed')==='true')ctx.suspend()
  else ctx.resume()
 }
})()
