// The game and Game Anything use a single turn model and the same checkpoints.
;(()=>{
 const $=id=>document.getElementById(id),G=RoofRelay
 const en=new URLSearchParams(location.search).get('lang')==='en'?1:0
 window.FieldGuide={say:(a,b)=>en?b:a,en}
 document.documentElement.lang=en?'en':'zh-CN'
 if(en){
   document.title='Afterglow · Rooftop Garden'
   for(const [id,value] of Object.entries({series:'AFTERGLOW',title:'Wild Shift',subtitle:'Rooftop Garden',today:'Daily',album:'Album',journal:'Journal',soundText:'Sound'}))$(id).textContent=value
 }
 function actions(s){
   if(s.phase==='win')return []
   if(s.phase==='clear')return (G.choices(s).length?G.choices(s):['next']).map(id=>({id}))
   const ids=[]
   if(G.ready(s))ids.push('finish')
   if(G.depart(s))ids.push('star')
   if(G.left(s)){
     if(s.guest&&!s.visit){
       ids.push('sugar')
       if(G.invite(s))ids.push('meet')
     }
     for(const h of G.party(s)){
       const limit=G.limit(s,h)
       G.paths(s,h).forEach((r,t)=>{if(r.length&&r.length<=limit)ids.push(h+':'+t)})
       if(G.canPass(s,h))ids.push('p'+h)
       if(G.canLink(s,h))ids.push('c'+h)
     }
   }
   if(s.stack.length)ids.push('undo')
   ids.push('retry')
   return ids.map(id=>({id}))
 }
 const kernel=window.GAKernel({
   init:seed=>({run:G.create(seed)}),actions:o=>actions(o.run),
   status:o=>o.run.phase==='win'?'won':o.run.phase==='lost'?'lost':'playing',
   apply:(o,a)=>{o.run=G.step(o.run,a.id)},
   phase:o=>o.run.phase,progress:o=>o.run.done.length/16,
   tags:(o,a)=>[a.id.includes(':')?'move':/^[pc][0-3]$/.test(a.id)?'pass':'choice']
 })
 kernel.api.reset(43)
 window.__GA__=kernel.api
 const audio=Soundscape($)
 // An unavailable audio device never prevents input.
 const safe={}
 for(const k of Object.keys(audio))safe[k]=(...a)=>{try{return audio[k](...a)}catch{}}
 window.RelayUI($,safe,kernel)
})()
