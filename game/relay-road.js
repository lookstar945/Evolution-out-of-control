// V5's saved results contain one small checkpoint per completed stop.
// Full gameplay is restored from seed and committed moves only.
globalThis.RoofRoad=(()=>{
 const G=RoofRelay,A=RoofAlbum,slot='afterglow:trail:50',mirror=slot+':mirror'
 const blank=()=>({version:50,id:'',run:null,log:[],album:A.fresh()})
 const fields=['steps','passes','retries','jars','flowers','stamps','combos','shortcuts']
 function record(s){
   return {...G.score(s),stops:s.done.map(d=>[d.spent,d.owner,
     Number(d.jar)+2*Number(!!d.stamp)+4*Number(Number.isInteger(d.bloom))+8*Number(!!d.shortcut)])}
 }
 function valid(a){
   if(!a||!G.valid(a.seed)||!['wind','root'].includes(a.path)||!['bell','pipe'].includes(a.gift)||
     !['wings','dew'].includes(a.trait)||!Array.isArray(a.stops)||a.stops.length!==16||
     !fields.every(k=>Number.isSafeInteger(a[k])&&a[k]>=0)||a.jars>16||a.combos>16||
     a.passes>a.steps||a.ending!==(a.jars===16?'dawn':a.jars>=10?'street':'bud'))return false
   const roster=G.guests(a.seed),districts=new Set()
   let steps=0,jars=0,stamps=0,shortcuts=0
   for(const [i,row] of a.stops.entries()){
     if(!Array.isArray(row)||row.length!==3||!row.every(Number.isInteger))return false
     const [n,h,f]=row
     if(n<=0||n>256||h<0||h>=Math.min(4,Math.max(2,i+1))||f<0||f>15)return false
     if(f&14&&!roster[i]||f&8&&(!(f&2)||f&4)||f&4&&!(f&1))return false
     if(f&4)districts.add(i>>2)
     steps+=n;jars+=f&1;stamps+=(f>>1)&1;shortcuts+=(f>>3)&1
   }
   return steps===a.steps&&jars===a.jars&&stamps===a.stamps&&shortcuts===a.shortcuts&&districts.size===a.flowers
 }
 // Compare the same route, checkpoint and haul, across either exit.
 function compare(s,history){
   const n=s.done.length,current=record(s)
   if(!n)return null
   let best=Infinity
   for(const a of history){
     if(a.seed!==s.seed)continue
     const rows=a.stops.slice(0,n),jars=rows.filter(r=>r[2]&1).length,stamps=rows.filter(r=>r[2]&2).length
     const blooms=new Set(rows.flatMap((r,i)=>r[2]&4?[i>>2]:[]))
     if(jars!==current.jars||stamps!==current.stamps||blooms.size!==current.flowers)continue
     best=Math.min(best,rows.reduce((v,r)=>v+r[0],0))
   }
   return Number.isFinite(best)?{best,diff:current.steps-best}:null
 }
 function decode(raw){
   if(typeof raw!=='string'||raw.length>120000)return null
   try{
     const v=JSON.parse(raw)
     if(!v||v.version!==50||typeof v.id!=='string'||!v.id||v.id.length>80||!A.valid(v.album)||
       !Array.isArray(v.log)||v.log.length>10||!v.log.every(valid))return null
     if(v.run!==null){
       if(!v.run||!Array.isArray(v.run.actions)||v.run.actions.includes('undo'))return null
       const r=G.replay(v.run.seed,v.run.actions)
       if(!r||r.phase==='win')return null
     }
     return v
   }catch{return null}
 }
 const seed=t=>/^#?[1-9][0-9]{0,9}$/.test(t.trim())&&G.valid(+t.trim().replace('#',''))?+t.trim().replace('#',''):0
 function store(storage,rec,revision){
   const current=storage.getItem(slot)
   if((current!==null&&(!rec.id||JSON.parse(current)?.id!==rec.id))||(current===null&&rec.id))return false
   const text=JSON.stringify({...rec,id:revision})
   if(text.length>120000||rec.run?.actions.length>4500)throw Error('save length')
   storage.setItem(slot,text)
   rec.id=revision
   // A quota failure for the extra copy must never invalidate the primary save.
   try{storage.setItem(mirror,text)}catch{}
   return true
 }
 function backup(storage,raw){
   if(!raw)return null
   try{
     const primary=JSON.parse(raw)
     if(primary&&Number.isInteger(primary.version)&&primary.version!==50)return null
   }catch{}
   const saved=storage.getItem(mirror),data=decode(saved)
   return data?{raw,saved,data}:null
 }
 function restore(storage,copy){
   if(!copy||!decode(copy.saved)||storage.getItem(slot)!==copy.raw||storage.getItem(mirror)!==copy.saved)return false
   storage.setItem(slot,copy.saved)
   return true
 }
 return {slot,mirror,blank,record,valid,compare,seed,decode,store,backup,restore}
})()
