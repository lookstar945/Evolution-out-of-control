import assert from 'node:assert/strict'
import test from 'node:test'
import '../game/relay-stages.js'
import '../game/relay.js'
import '../game/relay-album.js'
import '../game/relay-road.js'
const G=RoofRelay,R=RoofRoad
function run(seed,policy,choice){
 let s=G.create(seed),actions=[]
 function go(a){
   const n=G.step(s,a)
   assert.ok(n,a)
   actions.push(a);s=n
 }
 for(let i=0;i<16;i++){
   if(s.guest&&policy==='star'){
     go('meet');RoofGuide(s).forEach(go);assert.ok(G.won(s))
   }else if(s.guest&&policy==='garden')go('sugar')
   RoofGuide(s,policy!=='quick').forEach(go)
   go(G.depart(s)?'star':'finish')
   if(i!==15)go(G.choices(s)[choice]||'next')
 }
 assert.equal(s.phase,'win')
 const a=R.record(s)
 return {a,s,actions}
}
test('Seed input rejects ambiguous or out-of-range codes',()=>{
 for(const value of ['0','0001','1.3','1e3','-1','4294967296','#','3 4','42/9',''])assert.equal(R.seed(value),0)
 for(const value of ['  #42  ','42'])assert.equal(R.seed(value),42)
 assert.equal(R.seed('4294967295'),4294967295)
})
test('Ten saved rows survive a reload with different goals, characters and upgrades',()=>{
 const rec=R.blank();rec.id='case'
 for(const n of [1,41,42,43,4294967295]){
   for(const [i,way] of (n%2?['star','garden']:['quick','garden']).entries()){
     const {a,s,actions}=run(n,way,i)
     assert.ok(R.valid(a))
     assert.deepEqual(G.replay(n,actions).done,s.done)
     rec.log.push(a)
     rec.album=RoofAlbum.bank(rec.album,s)
   }
 }
 assert.deepEqual(R.decode(JSON.stringify(rec)),rec)
 for(const modify of [a=>a.stops.pop(),a=>a.jars++,a=>a.stops[0][1]=3,a=>a.stops[0][2]=14,a=>a.stops[1][0]=-1,a=>a.trait='unknown',a=>a.steps++,a=>a.stamps++]){
   const copy=structuredClone(rec)
   modify(copy.log[0])
   assert.equal(R.decode(JSON.stringify(copy)),null)
 }
})
test('Compare at the same stop and haul only, in either direction',()=>{
 const {a,s}=run(43,'garden',0),other=run(43,'star',1).a
 assert.equal(R.compare(s,[other,{...a,seed:51}]),null)
 assert.deepEqual(R.compare(s,[a]),{best:a.steps,diff:0})
 const slower=structuredClone(a);slower.stops[0][0]+=3
 assert.equal(R.compare({...s,done:s.done.slice(0,1)},[slower]).diff,-3)
 const faster=structuredClone(a);faster.stops[1][0]-=2
 assert.equal(R.compare(s,[faster,a]).diff,2)
})
test('No save is overwritten following stale read or unconfirmed recovery',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
 const rec=R.blank();rec.run={seed:43,actions:['0:40','p1']}
 assert.ok(R.store(storage,rec,'r1'))
 const saved=storage.getItem(R.slot)
 assert.equal(R.decode(saved).run.actions.length,2)
 assert.equal(storage.getItem(R.mirror),saved)
 assert.equal(R.store(storage,R.blank(),'stale'),false)
 const bad='{bad-json'
 map.set(R.slot,bad)
 const recovery=R.backup(storage,bad)
 assert.equal(storage.getItem(R.slot),bad)
 assert.equal(R.backup(storage,'{"version":99}'),null)
 map.set(R.slot,'newer')
 assert.equal(R.restore(storage,recovery),false)
 assert.equal(storage.getItem(R.slot),'newer')
 map.set(R.slot,bad)
 assert.ok(R.restore(storage,recovery))
 assert.equal(storage.getItem(R.slot),saved)
})
test('Backup quota failure does not break the primary, replay rejects uncommitted actions',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem(k,v){if(k===R.mirror)throw Error('quota');map.set(k,v)}}
 const rec=R.blank();rec.run={seed:43,actions:['0:40']}
 assert.ok(R.store(storage,rec,'first'));assert.ok(R.store(storage,rec,'second'))
 assert.deepEqual(R.decode(map.get(R.slot)),rec)
 for(const actions of [['0:40','undo'],['p1'],['finish'],Array(4501).fill('retry')]){
   assert.equal(R.decode(JSON.stringify({...rec,run:{seed:43,actions}})),null)
 }
})
test('All eight starting orientations and bottle placements teach the same order after reload',()=>{
 const variants=new Set()
 for(let seed=1;seed<=500;seed++){
   const s=G.create(seed),f=G.pos(s,'F'),h=G.pos(s,'H')
   variants.add([s.at[0],f,h].join('/'))
   const plan=['0:'+G.pos(s,'W'),'p1','1:'+f,'1:'+h]
   assert.deepEqual(RoofGuide(s),plan)
   assert.deepEqual(RoofGuide(G.replay(seed,plan.slice(0,1))),plan.slice(1))
   const end=plan.reduce(G.step,s)
   assert.ok(G.ready(end)&&end.jar&&G.left(end)>=0)
 }
 assert.equal(variants.size,8)
})
