// Novocaine · Shiloh Dynasty. Load the instrumental only on the first press.
(()=>{
 const button=document.querySelector('#sound')
 const waves=button.querySelector('#waves')
 const track=new Audio()
 track.preload='none'
 track.loop=true
 track.volume=.55

 function update(){
  const playing=!track.paused&&!track.error
  button.setAttribute('aria-pressed',String(playing))
  button.title=playing?'Jeda Novocaine · Shiloh Dynasty':'Putar Novocaine · Shiloh Dynasty'
  waves.setAttribute('d',playing?'M15 9v6m4-9v12':'M15 9l6 6m0-6-6 6')
 }
 track.onplay=track.onpause=update
 track.onerror=()=>{
  update()
  button.title='Musik belum bisa dimuat. Ketuk untuk mencoba lagi.'
 }
 button.onclick=async()=>{
  if(!track.paused&&!track.error){
   track.pause()
   return
  }
  if(!track.src||track.error)track.src='assets/audio/novocaine-instrumental.m4a'
  try{
   await track.play()
  }catch(error){
   if(error.name!=='AbortError')track.onerror()
  }
 }
 update()
})()
