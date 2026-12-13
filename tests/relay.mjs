import test from 'node:test'
import assert from 'node:assert/strict'
import '../game/relay-stages.js'
import '../game/relay.js'
const G=globalThis.RoofRelay
test('All stops have four starts, two bottle locations, one goal and paired drains',()=>{
 assert.equal(G.stops.length,16)
 for(const {map} of G.stops){
   assert.equal(map.length,9);assert.ok(map.every(t=>t.length===9))
   for(const mark of 'H0123ab')assert.equal(map.join('').split(mark).length,2,mark)
   assert.ok([0,2].includes(map.join('').split('o').length-1))
 }
})
test('A real handoff restores energy and preserves the earlier crossing',()=>{
 const m=G.create(40)
 assert.equal(G.step(m,'p1'),null)
 assert.equal(G.step(m,'1:40'),null)
 const s=G.step(m,'0:40')
 assert.equal(s.power,4);assert.deepEqual(s.lily,[39]);assert.equal(s.on,1)
 const n=G.step(s,'p1')
 assert.equal(n.power,7);assert.equal(n.spent,4);assert.ok(G.open(n,1,39));assert.ok(!G.paths(n,2)[39]);assert.equal(G.step(n,'p2'),null);assert.ok(!G.open(m,1,39))
 assert.deepEqual(G.step(n,'undo'),s)
 assert.equal(G.step(n,'finish'),null)
 assert.equal(G.step(s,'1:41'),null)
 const end=G.step(G.step(n,'1:34'),'1:25')
 assert.ok(end.jar&&G.ready(end))
 assert.equal(G.step(end,'finish').phase,'clear')
})
test('Switches open for all, gecko skips a gap and roach crosses a light',()=>{
 const cat=G.create(40,1)
 assert.equal(G.neighbor(cat,1,30,1),32)
 const moved=G.step(cat,'1:15')
 const crate=G.pos(cat,'X')
 assert.ok(!G.open(cat,2,crate)&&G.open(moved,2,crate))
 const ant=G.create(40,2),p=G.pos(ant,'=')
 assert.ok(!G.open(ant,0,p)&&G.open(G.step(ant,'2:20'),0,p))
 const night=G.create(40,3),l=G.pos(night,'!')
 assert.ok(!G.open(night,1,l)&&G.open(night,3,l)&&G.open(G.step(night,'3:16'),1,l))
})
test('Running out of moves, undo, retry, input validation',()=>{
 let s=G.create(40)
 for(let i=0;i<15;i++)s=G.step(s,i%2?'1:42':'1:43')
 assert.equal(s.phase,'lost');assert.equal(G.step(s,'undo').spent,14)
 assert.equal(G.step(s,'retry').retries,1)
 for(const a of [null,{},['win'],['1:-1'],['0:81'],['finish'],['p8'],['0:40','root'],[Infinity]])assert.equal(G.replay(40,a),null)
 assert.equal(G.replay(-2,[]),null)
})
test('A team prerequisite blocks its paired switch until obtained',()=>{
 for(let i=4;i<8;i++){
  const s=G.create(41,i,'wind')
  const [h,j]=s.pair
  const tile=G.pos(s,'K'),trigger=G.pos(s,G.roles[j])
  assert.ok(!G.open(s,j,trigger)&&G.open(s,h,tile)&&!G.open(s,j,tile))
  const n=G.step(s,h+':'+tile)
  assert.ok(n.keyed&&G.open(n,j,trigger))
  assert.equal(G.step(n,'undo').keyed,false)
 }
})
test('Every distinct map, weather, upgrade and incoming carrier has a full jar solution',()=>{
 const seen=new Set()
 let cases=0
 for(const seed of [41,...Array.from({length:520},(_,i)=>i+1)])
 for(let i=0;i<16;i++)for(const path of i>=4?['root','wind']:[''])for(const gift of i>=8?['bell','pipe']:[''])for(const t of i>=12?['wings','dew']:['']){
   const a=G.create(seed,i,path,gift,[],0,t)
   const k=[i,path,gift,t,a.board,a.weather].join()
   if(seen.has(k))continue
   seen.add(k)
   for(let h=0;h<(i===0?1:i<=2?2:i===3?3:4);h++){
     const s=G.create(seed,i,path,gift,i?[{owner:h}]:[],0,t)
     const plan=RoofGuide(s)
     assert.ok(plan?.length,[seed,i,path,gift,t,h].join())
     const q=plan.reduce(G.step,s)
     assert.ok(G.ready(q)&&q.jar)
     cases++
   }
 }
 console.log('Unique maps + modifiers',seen.size,'including different carriers',cases)
 assert.equal(cases,5440)
})
test('Replanning after each move remains valid on all three campaign branches',()=>{
 for(const [seed,first,second,third] of [[41,'root','pipe','dew'],[71,'wind','bell','wings'],[77,'wind','pipe','dew']]){
   let s=G.create(seed)
   for(let i=0;i<16;i++){
     while(!G.ready(s)){
       const plan=RoofGuide(s)
       assert.ok(plan?.length,[seed,i].join())
       s=G.step(s,plan[0])
     }
     const h=s.owner
     s=G.step(s,'finish')
     if(i!==15)s=G.step(s,i===3?first:i===7?second:i===11?third:'next')
     assert.equal(s.owner,h)
   }
   assert.equal(G.score(s).jars,16)
 }
})
test('16-stop campaigns replay exactly, including choices and three real endings',()=>{
 for(const [jars,ending,first,second] of [[0,'bud','wind','bell'],[10,'street','root','pipe'],[16,'dawn','wind','pipe']]){
   let s=G.create(41)
   const commands=[]
   function run(a){commands.push(a);s=G.step(s,a);assert.ok(s,a)}
   for(let i=0;i<16;i++){
     const plan=RoofGuide(s,i<jars)
     assert.ok(plan?.length,'stop '+i)
     plan.forEach(run);run('finish')
     if(i!==15)run(i===3?first:i===7?second:i===11?'dew':'next')
   }
   assert.equal(s.phase,'win')
   console.log(G.score(s))
   assert.equal(G.score(s).ending,ending)
   assert.deepEqual(G.score(G.replay(41,commands)),G.score(s))
 }
})
