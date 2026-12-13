// The existing eight-bar GA Window Seat arrangement, with live synthesized cues.
// The clock never calls the simulation or uses the gameplay random stream.
window.Soundscape=function($){
  const key='afterglow:mix:v2'
  const mix={active:true,master:75,music:32,effects:72,quiet:false,soft:false}
  let context,master,play,fx,beat=0,clock=0,room=-1
  const nodes=new Set()
  const bass=[130.81,110,87.31,98,164.81,110,87.31,98]
  const notes=[[392,329.63,293.66,329.63],[0,523.25,0,440],[440,0,392,329.63],[0,0,293.66,392],
      [493.88,392,329.63,392],[0,523.25,0,659.25],[587.33,523.25,0,440],[0,392,349.23,0]]
  try{
    const old=JSON.parse(localStorage.getItem(key)||localStorage.getItem('afterglow:mix:v1'))
    for(const k of Object.keys(mix)){
      if(typeof old?.[k]===typeof mix[k])mix[k]=typeof mix[k]==='boolean'?old[k]:Math.min(100,Math.max(0,old[k]))
    }
    if(old?.bgm===false)mix.music=0
    if(old?.sfx===false)mix.effects=0
  }catch{}
  const audible=()=>!document.hidden&&mix.active&&mix.master>0
  const canPlay=()=>audible()&&room>=0&&mix.music&&context?.state==='running'
  function stop(bus){
    if(!bus||bus===play){clearTimeout(clock);clock=0}
    for(const node of nodes)if(!bus||node.bus===bus){
      try{node.osc.stop();node.osc.disconnect();node.amp.disconnect()}catch{}
      nodes.delete(node)
    }
  }
  function apply(){
    $('sound').setAttribute('aria-pressed',String(mix.active))
    $('soft').checked=mix.soft
    if(!context)return
    if(!audible())stop()
    if(!mix.effects)stop(fx)
    if(!mix.music||room<0)stop(play)
    const now=context.currentTime
    const set=(dest,gain)=>{
      dest.gain.cancelScheduledValues(now)
      if(!gain)dest.gain.setValueAtTime(0,now)
      else dest.gain.setTargetAtTime(gain,now,.015)
    }
    set(master,audible()?mix.master*.01*(mix.quiet ? .35 : 1):0)
    set(play,mix.music*.01);set(fx,mix.effects*.01)
    if(canPlay()&&!clock)musicTick()
  }
  function adjust(k,v){
    if(!Object.hasOwn(mix,k)||typeof v!==typeof mix[k])return
    mix[k]=typeof v==='boolean'?v:Math.max(0,Math.min(100,Math.round(v)))
    try{localStorage.setItem(key,JSON.stringify(mix))}catch{}
    apply()
  }
  function unlock(){
    const Audio=window.AudioContext||window.webkitAudioContext
    if(!Audio||!audible())return
    if(!context){
      try{
        const ctx=new Audio()
        master=ctx.createGain();play=ctx.createGain();fx=ctx.createGain()
        const limiter=ctx.createDynamicsCompressor()
        master.connect(limiter).connect(ctx.destination)
        play.connect(master);fx.connect(master)
        context=ctx
        context.onstatechange=apply
        apply()
      }catch{return}
    }
    if(context.state==='suspended'||context.state==='interrupted')context.resume()?.catch(()=>{})
  }
  function tone(hz,dur=.1,volume=.055,delay=0,end=hz,bus=fx){
    if(!audible()||!context||!hz||!(bus===fx?mix.effects:mix.music)||nodes.size>=24)return
    const now=context.currentTime+delay,osc=context.createOscillator(),amp=context.createGain()
    osc.type='sine'
    osc.frequency.setValueAtTime(hz,now);osc.frequency.exponentialRampToValueAtTime(end,now+dur)
    amp.gain.setValueAtTime(.0001,now);amp.gain.linearRampToValueAtTime(volume,now+.009)
    amp.gain.exponentialRampToValueAtTime(.0001,now+dur)
    const node={osc,amp,bus};nodes.add(node)
    osc.connect(amp).connect(bus)
    osc.onended=()=>{osc.disconnect();amp.disconnect();nodes.delete(node)}
    osc.start(now);osc.stop(now+dur+.008)
  }
  function musicTick(){
    clock=0
    if(!canPlay())return
    const i=beat%4,n=beat>>2,shift=[1,.89,.75,1.125][Math.floor(room/4)]||1
    const lead=notes[n][i]*shift,low=bass[n]*shift
    try{
      if(!i||i===2&&room>=2)tone(low,1.32,.055,0,low,play)
      if(lead)tone(lead,.85,.044,0,lead,play)
      if(room>=4&&i%2)tone(low*2,.29,.023,.22,low*2,play)
      if(room>=12&&i===0&&lead)tone(lead*2,.36,.015,.32,lead*2,play)
    }catch{stop(play);return}
    beat=(beat+1)%32
    clock=setTimeout(musicTick,45000/78)
  }
  function score(next){
    if(room===next)return
    room=next
    if(next<0){stop(play);return}
    if(canPlay()&&!clock)musicTick()
  }
  function cue(name){
    const list={step:[330],give:[490,740],catch:[880],duo:[557,836,1114],jar:[880,1175],
      water:[620,830,1046],paw:[220,330],lift:[380,570],night:[670,330,225],
      meet:[685,862],won:[782,1046],missed:[438,370],undo:[352],retry:[277,415],
      evolve:[393,493,659],low:[196,196],finish:[523,659,784],star:[659,784,987],
      win:[523,659,784,1046],lost:[294,220,165],test:[523,659,784]}[name]
    if(!list)return
    list.forEach((hz,i)=>tone(hz,name==='step' ? .094 : name==='win'||name==='test' ? .49 : .22,
      name==='step' ? .046 : .066,i*(name==='give' ? .053 : .087),name==='give'?hz*1.32:hz))
  }
  $('sound').onclick=()=>{adjust('active',!mix.active);if(mix.active){unlock();tone(620)}}
  $('soft').onchange=()=>adjust('soft',$('soft').checked)
  document.addEventListener('visibilitychange',apply)
  window.addEventListener('pagehide',()=>{score(-1);stop()})
  apply()
  return {unlock,tone,score,cue,adjust,mix:()=>({...mix}),sample:()=>tone(523,.48,.075,0,523,play),status:()=>context?.state||'idle'}
}
