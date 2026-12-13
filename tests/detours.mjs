import test from 'node:test'
import assert from 'node:assert/strict'
import '../game/relay-stages.js'
import '../game/relay.js'
const G=globalThis.RoofRelay
function run(s,cmds){
 for(const a of cmds){s=G.step(s,a);assert.ok(s,'rejected '+a)}
 return s
}
test('Seeded visits use six different neighbours with quiet stops between visits',()=>{
 const orders=new Set()
 for(let seed=1;seed<=500;seed++){
   const g=G.guests(seed),days=Object.keys(g).map(Number)
   assert.equal(days[0],1);assert.ok(days.at(-1)<15)
   assert.ok(days.every((x,i)=>!i||x-days[i-1]>1))
   assert.equal(new Set(Object.values(g)).size,6)
   assert.deepEqual(g,G.guests(seed))
   orders.add(Object.values(g).join())
 }
 assert.ok(orders.size>200,orders.size)
 assert.equal(G.guests(42)[1],'cat')
})
test('Guests have a legal meeting and a two-way route on 500 seeds with every possible incoming carrier',()=>{
 let total=0,full=0
 for(let seed=1;seed<=500;seed++)for(const day of Object.keys(G.guests(seed))){
   const i=+day
   for(let h=0;h<(i===1?2:i===3?3:4);h++){
     const q=(seed+h)%2,r=G.create(seed,i,i>3?q?'root':'wind':'',i>7?q?'pipe':'bell':'',[{owner:h}],0,i>11?q?'wings':'dew':'')
     const offer=G.invite(r)
     assert.ok(offer,[seed,i,h].join())
     const start=G.step(r,'meet')
     assert.equal(start.spent,0)
     assert.equal(G.step(start,'sugar'),null)
     const s=run(start,offer.plan)
     assert.ok(G.won(s),[seed,i,h,r.guest].join())
     assert.ok(s.spent<=s.visit.until)
     const hero=G.party(s).find(x=>s.at[x]===s.visit.p)
     const f=G.pos(s,'F')
     assert.deepEqual(G.paths(s,hero)[f],[f])
     if(s.owner!==hero||s.power>1){
       const a=G.step(s,hero+':'+f)
       assert.ok(a.jar);assert.deepEqual(G.paths(a,hero)[s.visit.p],[s.visit.p])
     }
     if(seed<=50){
       const list=RoofGuide(s)
       assert.ok(list,[seed,i,h,r.guest].join())
       const q=run(s,list)
       assert.ok(q.jar&&(G.ready(q)||G.depart(q)))
       full++
     }
     total++
   }
 }
 assert.equal(total,10500)
 console.log(total,'verified encounters,',full,'continuations with jar')
})
test('Missing a visit, exactly on deadline, undo, sugar, retry and invalid commands',()=>{
 const s=G.create(42,1),v=G.step(s,'meet'),d=G.invite(s)
 assert.equal(G.step(G.create(42),'meet'),null)
 assert.equal(G.step(s,'star'),null)
 assert.equal(G.step(v,'meet'),null)
 assert.deepEqual(G.step(v,'undo'),s)
 const sweet=G.step(s,'sugar')
 assert.equal(G.left(sweet),G.left(s)+4)
 for(const a of ['sugar','meet','star','c0junk','c1'])assert.equal(G.step(sweet,a),null)
 assert.equal(G.step(sweet,'retry').visit,null)
 assert.deepEqual(G.step(sweet,'undo'),s)
 const q=run(v,['0:47','0:48',...d.plan])
 assert.ok(G.won(q));assert.equal(q.spent,q.visit.until)
 const late=run(v,['0:47','0:48','0:47',...d.plan])
 assert.equal(late.visit.status,'missed')
 assert.equal(G.step(late,'undo').visit.status,'live')
 assert.equal(G.step(late,'star'),null)
 assert.ok(G.ready(run(late,RoofGuide(late))))
 const retry=G.step(late,'retry')
 assert.equal(retry.guest,s.guest);assert.equal(retry.visit,null)
 assert.equal(retry.retries,1)
})
test('Star exit counts catches and required items. It also works with zero moves left',()=>{
 const q=run(G.create(42,1),['meet','1:55'])
 assert.ok(!G.depart(q));assert.equal(G.step(q,'star'),null)
 const end=run(q,['1:11','1:55','p0','0:55'])
 assert.ok(G.depart(end)&&!G.ready(end))
 const limited=run({...q,budget:end.spent},['1:11','1:55','p0','0:55'])
 assert.equal(G.left(limited),0);assert.equal(limited.phase,'play')
 assert.equal(G.step(limited,'star').phase,'clear')
 assert.equal(G.step({...end,keyed:false},'star'),null)
 const after=G.step(end,'star')
 assert.equal(after.done.at(-1).stamp,'cat')
 assert.equal(G.step(after,'star'),null)
 assert.equal(G.step(after,'next').owner,end.owner)
})
test('All six duos have distinct effects. One action, once per stop, and completely reversible',()=>{
 const m=G.create(42)
 assert.equal(G.step(m,'c1'),null)
 const fixtures=[['01',8],['02',2],['03',4],['12',4],['13',3],['23',3]]
 for(const [key,i] of fixtures){
   const a=+key[0],h=+key[1],base=G.create(42,i,i>=4?'wind':'','',[{owner:a}])
   const s={...base,at:base.at.map((p,k)=>k===h?base.at[a]:p)}
   assert.ok(G.canLink(s,h))
   const q=G.step(s,'c'+h)
   assert.equal(q.combo,key)
   assert.equal(q.owner,h);assert.equal(q.passes,1);assert.equal(q.spent,1)
   assert.equal(G.step(q,'c'+a),null)
   assert.ok(G.step(q,'p'+a))
   assert.equal(G.step(q,'retry').combo,'')
   assert.deepEqual(G.step(q,'undo'),s)
   if(key==='01'){assert.ok(q.lily.length>0);assert.ok(q.lily.every(p=>G.open(q,2,p)));assert.equal(q.power,G.step(s,'p'+h).power+2)}
   if(key==='02'){assert.ok(G.open(q,0,G.pos(q,'=')));assert.ok(q.board.includes('+'))}
   if(key==='03'){assert.equal(q.budget,s.budget+5);assert.equal(q.power,G.step(s,'p'+h).power+4)}
   if(key==='12'){assert.ok(!q.board.includes('X'));assert.ok(!q.keyed);assert.ok(!G.open(q,1,G.pos(q,'P')))}
   if(key==='13'){assert.ok(!q.board.includes('!'));const o=G.pos(q,'o'),u=q.board.lastIndexOf('o');assert.equal(G.paths({...q,at:[o,0,0,0]},0)[u].length,1)}
   if(key==='23')assert.ok(q.jar)
 }
 const t=G.create(42,1)
 assert.ok(G.canLink({...t,at:[10,15]},0))
 assert.ok(!G.canPass({...t,at:[10,15]},0))
 assert.equal(G.step({...t,at:[10,16]},'c0'),null)
 const a=G.create(42,3)
 assert.ok(G.step({...a,at:[0,0,10,70]},'c2').jar)
})
test('Replay a complete all-stamp campaign with combos, all jars, shortcuts and all evolutions',()=>{
 for(const seed of [42,71,555,9481]){
   let s=G.create(seed)
   const actions=[]
   function step(a){actions.push(a);s=run(s,[a])}
   for(let i=0;i<16;i++){
     if(s.guest){
       step('meet')
       RoofGuide(s).forEach(step)
       assert.ok(G.won(s))
     }
     const list=RoofGuide(s)
     assert.ok(list,[seed,i].join())
     for(const a of list)step(a[0]==='p'&&i>0&&s.guest&&!s.combo&&a===list.at(-1)?'c'+a[1]:a)
     assert.ok(s.jar)
     step(G.depart(s)?'star':'finish')
     if(i<15)step(G.choices(s)[seed%2]||'next')
   }
   assert.equal(s.phase,'win');assert.equal(G.score(s).stamps,6)
   assert.equal(G.score(s).jars,16);assert.ok(G.stats(s).shortcuts>=4)
   assert.deepEqual(G.replay(seed,actions),s)
   console.log(JSON.stringify(G.score(s)))
 }
})
