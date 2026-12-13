// Local-only save. No player ID, account, events or scores are sent to a server.
window.FieldLog=function($,V,L,v2=false){
 const extended=v2===25,S=window.Symbiosis
 const key=extended?'afterglow:street:25':v2?'afterglow:street:20':'afterglow:street:15',ver=extended?'roof-25':v2?'roof-20':'roof-15',previous='afterglow:street:1'
 const blank=()=>({version:1,game:'afterglow-evolution',rules:ver,revision:0,id:'',live:null,short:null,daily:null,look:'',book:[],wins:0,best:0,history:[]})
 let record=blank(),warning='',timer
 const clone=a=>JSON.parse(JSON.stringify(a))
 const validState=s=>s&&!s.trial&&Number.isInteger(s.room)&&s.room>=0&&s.room<16&&Array.isArray(s.map)&&s.map.length===121&&s.map.every(c=>typeof c==='string'&&c.length===1)&&
    Number.isInteger(s.pos)&&s.pos>=0&&s.pos<121&&Number.isInteger(s.dir)&&s.dir>=0&&s.dir<4&&V.feet.includes(s.form)&&
    Number.isInteger(s.seed)&&s.seed>0&&Number.isFinite(s.left)&&s.left>=0&&s.left<=4000&&Number.isFinite(s.age)&&
    Array.isArray(s.genes)&&s.genes.every(k=>V.traits.includes(k))&&Array.isArray(s.completed)&&Array.isArray(s.pals)&&Array.isArray(s.draft)&&
    Number.isInteger(s.hp)&&s.hp>=0&&s.hp<=V.maxHP(s)&&Number.isFinite(s.shield)&&Number.isFinite(s.elapsed)&&
    (!V.modern(s)||(s.genes.length<=V.CAP&&Array.isArray(s.catalog)&&s.genes.every(k=>s.catalog.includes(k))&&
       ['plain','giant','veil','prism'].includes(s.shellType)))&&
    (!['draft','fit'].includes(s.phase)||(s.draft.length===2&&s.draft.every(k=>V.traits.includes(k)&&!s.genes.includes(k))))&&
    (s.phase!=='fit'||(V.full(s)&&[0,1].includes(s.offer)&&Number.isInteger(s.slot)&&s.slot>=-1&&s.slot<V.CAP))&&
    ['move','failed','draft','fit','district','ending','event','crossroads','nightfall',...(extended?['splice','omen','vault']:[])].includes(s.phase)&&(!extended||S.valid(s))&&
    (!v2||s.trek&&window.Migration.valid(s))
 const pair=(v,fast,daily=false)=>!v||validState(v.state)&&validState(v.base)&&v.state.room===v.base.room&&v.state.seed===v.base.seed&&(!v2||v.state.trek.fast===fast&&v.base.trek.fast===fast)&&(!extended||!!v.state.sym.rule===daily&&v.base.sym.rule===v.state.sym.rule)
 function notify(k){
   warning=k
   $('saveNotice').hidden=false
   $('saveNotice').textContent=L.t(k)
 }
 try{
   // Never overwrite a v1.0 record. First use copies the adventure, including its original rules.
   const native=localStorage.getItem(key)
   const raw=v2?native:native??localStorage.getItem(previous)
   if(raw){
    const a=JSON.parse(raw)
    if(a?.version===1&&a.rules===(native!==null?ver:'roof-1')&&a.game===record.game&&Array.isArray(a.book)&&a.book.every(k=>Object.hasOwn(L.names,k))&&(!a.history||Array.isArray(a.history)&&a.history.every(r=>['porch','caravan','sun','letters','bellsong','tidehome'].includes(r?.ending)&&(!r.marks||Array.isArray(r.marks)&&r.marks.length===4&&r.marks.every(v=>[0,1,2].includes(v)))&&(!r.routes||Array.isArray(r.routes)&&r.routes.length===4&&r.routes.every(v=>[0,1].includes(v)))))&&Number.isSafeInteger(a.revision)&&
      pair(a.live,false)&&pair(a.short,true)&&(!extended||pair(a.daily,true,true)&&a.history?.every(r=>!r.sym||Array.isArray(r.sym)&&r.sym.every(k=>S.bases.includes(k)))&&(!a.look||S.looks.includes(a.look)&&a.book.includes(a.look)))){
      if(native===null){
        a.id='';a.rules=ver;a.revision=0
        if(a.live)for(const s of [a.live.state,a.live.base]){s.edition=10;s.catalog=s.genes.slice();s.shellType='plain'}
      }
      record=a
    }
    else notify('corrupt')
   }
 }catch(e){notify(e instanceof SyntaxError?'corrupt':'memory')}
 function commit(){
   clearTimeout(timer)
   if(warning)return
   try{
    const current=JSON.parse(localStorage.getItem(key)||'null')
    if((current?.id||'')!==record.id){notify('stale');return}
    const next={...record,id:crypto.getRandomValues(new Uint32Array(2)).join('-'),revision:record.revision+1}
    localStorage.setItem(key,JSON.stringify(next));record=next
   }catch{notify('memory')}
 }
 function add(id){if(!record.book.includes(id))record.book.push(id)}
 function save(state,base,now=false){
    if(state.trial)return
    const s=state,slot=s.sym?.rule?'daily':s.trek?.fast?'short':'live'
    if(extended&&s.sym){
      for(const id of s.sym.seen)add(id)
      if(s.sym.uses>0)add('glassCoil')
      if(S.blends.filter(k=>record.book.includes(k)).length>=2)add('novaCoil')
      if(record.book.includes('dailyWin')||record.book.includes('sealedFour'))add('gearCoil')
    }
    if(s.field?.used)add(window.Migration.ids[s.field.z])
    add('spring');add('cup');if(s.room>=1)add('wing')
    if(s.shell>=0)add('slug')
    if(s.room>=8)add('horn')
    if(V.hasFlower(s))add('bloom')
    for(const g of s.catalog||s.genes)add(g)
    if(s.shellType&&s.shellType!=='plain')add(s.shellType)
    for(const [a,b,k] of V.merges)if(V.combo(s,k))add(k)
    if(s.trek||['draft','fit','district','ending','result'].includes(s.phase))for(const f of s.pals)add(f)
    if(s.ending){
      add(s.ending)
      if(record[slot]){
         record.wins++;record.best=Math.max(record.best,s.amber)
         record.history=[{edition:s.sym?25:s.edition||10,daily:!!s.sym?.rule,sym:s.sym?.owned.slice(),uses:s.sym?.uses,successes:s.sym?.successes,fast:!!s.trek?.fast,marks:s.trek?.marks.slice(),routes:s.trek?.routes.slice(),genes:s.genes.slice(),seed:s.seed,amber:s.amber,ending:s.ending,elapsed:s.elapsed,deaths:s.deaths,steps:s.completed.reduce((n,c)=>n+c.steps,0)},...(record.history||[])].slice(0,5)
      }
      record[slot]=null
    }else record[slot]={state:clone(state),base:clone(base)}
    if(now||s.ending)commit()
    else{clearTimeout(timer);timer=setTimeout(commit,270)}
 }
 window.addEventListener('storage',e=>{if(e.key===key&&e.newValue!==JSON.stringify(record))notify('stale')})
 function equip(id){
   if(!extended||id&&(!S.looks.includes(id)||!record.book.includes(id)))return
   record.look=id;commit()
 }
 return {equip,get data(){return record},get warning(){return warning},save,clone,
   get history(){return record.history||[]}}
}
