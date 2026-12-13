import test from 'node:test'
import assert from 'node:assert/strict'
import '../game/relay-stages.js'
import '../game/relay.js'
import '../game/relay-album.js'
const G=RoofRelay,A=RoofAlbum
function run(s,list){for(const cmd of list){s=G.step(s,cmd);assert.ok(s,cmd)}return s}

test('Every visitor can be sought on a reproducible early route',()=>{
 assert.equal(G.visitors.length,10)
 for(const guest of G.visitors){
   for(const from of [1,43,701,4294967295]){
     const a=A.hunt(guest,from)
     assert.ok(a.room===1||a.room===3)
     assert.ok(G.valid(a.seed));assert.equal(G.guests(a.seed)[a.room],guest)
   }
 }
 assert.equal(A.hunt('nobody',43),null)
 assert.ok(Object.values(G.guests(43)).includes('frog'))
})
test('Both marks, partial meetings, wrong order, handoffs, undo and retry',()=>{
 for(const who of ['frog','bath','raven','turtle']){
   const s=G.create(A.hunt(who,13).seed,3),start=G.step(s,'meet')
   assert.equal(s.guest,who)
   const trace=RoofGuide(start)
   const q=run(start,trace.slice(0,-1))
   assert.equal(q.visit.status,'live')
   const end=G.step(q,trace.at(-1))
   assert.equal(end.visit.status,'won')
   assert.deepEqual(G.step(end,'undo'),q)
   assert.deepEqual(G.step(end,'retry').visit,null)
   assert.equal(run(q,RoofGuide(q)).visit.status,'won')
   const {p,q:marker,lead}=q.visit
   if(who==='frog'){
     assert.equal(q.at[lead],marker);assert.equal(end.at[lead],p)
     const wrong=G.step(start,lead+':'+p)
     if(wrong)assert.ok(!G.won(wrong))
   }else if(who==='bath'){
     assert.ok(end.at.includes(p)&&end.at.includes(marker));assert.equal(G.distance(p,marker),1)
   }else if(who==='raven'){
     assert.equal(q.at[q.owner],marker)
     assert.equal(end.at[end.owner],p)
     assert.ok(G.distance(p,marker)>=2)
   }else{
     assert.equal(end.owner,lead);assert.equal(end.at[lead],p);assert.equal(end.passes,2)
   }
 }
})
test('Sugar takes one relay slot, opens both directions, and never skips a paired key',()=>{
 for(const room of [1,3,6,8,11,14]){
   const s=G.create(43,room,room>3?'wind':'')
   const sweet=G.step(s,'sugar')
   assert.ok(G.flowerPath(sweet));assert.equal(sweet.need,s.need-1)
   assert.equal(sweet.budget,s.budget+4)
   assert.equal(G.missing(s).length-G.missing(sweet).length,Number(G.missing(s).length>1))
   if(s.pair)assert.equal(sweet.keyed,false)
   const f=G.pos(s,'F'),h=G.pos(s,'H')
   for(const [i,j] of [[f,h],[h,f]]){
     const t={...sweet,at:[i,...s.at.slice(1)]}
     assert.deepEqual(G.paths(t,0)[j],[j])
   }
   assert.deepEqual(G.step(sweet,'undo'),s)
   const a=run(sweet,RoofGuide(sweet))
   assert.ok(G.ready(a)&&a.jar)
   const clear=G.step(a,'finish')
   assert.deepEqual(G.flowers(clear),[Math.floor(room/4)])
   const n=G.step(clear,G.choices(clear)[0]||'next')
   assert.equal(n.power,G.capacity(n)+3)
   assert.equal(G.step(n,'retry').power,n.power)
   const next=run(n,RoofGuide(n))
   const arrived=G.step(next,'finish')
   if(arrived.phase==='clear')assert.equal(G.step(arrived,G.choices(arrived)[0]||'next').dewBoost,0)
 }
})
test('One stamp, two exit choices. Banking is idempotent, and a skipped jar gives no bloom',()=>{
 const s=G.step(G.create(43,1),'meet'),v=run(s,RoofGuide(s))
 const express=run(v,[...RoofGuide(v),'star'])
 const green=run(v,[...RoofGuide({...v,toGlass:true}),'finish'])
 assert.equal(G.stats(express).flowers,0);assert.equal(G.stats(green).flowers,1)
 assert.equal(G.stats(green).stamps,1);assert.equal(G.stats(express).stamps,1)
 const initial=A.fresh(),unsealed=A.bank(initial,v),sealed=A.bank(initial,green)
 assert.deepEqual(unsealed,initial)
 assert.equal(sealed.both,1)
 assert.deepEqual(A.bank(sealed,green),sealed)
 assert.deepEqual(A.bank(sealed,G.create(43)),sealed)
 const other=G.create(43,1)
 const skipped=run(other,[...RoofGuide(other,false),'finish'])
 assert.equal(skipped.done.at(-1).jar,false);assert.deepEqual(G.flowers(skipped),[])
})
test('Badge, postcard and trail data survive many runs and can all be earned through legal moves',()=>{
 let profile=A.fresh()
 const seeds=[43,42,41,77,...G.visitors.map(id=>A.hunt(id,900).seed)]
 for(let t=0;t<seeds.length;t++){
   const seed=seeds[t],commands=[]
   let s=G.create(seed)
   function act(cmd){commands.push(cmd);s=G.step(s,cmd);assert.ok(s,cmd)}
   for(let i=0;i<16;i++){
     if(s.guest&&t!==1&&t!==2){
       act('meet')
       RoofGuide(s).forEach(act)
       assert.ok(G.won(s))
     }
     if(i>=3&&!s.guest){
       const h=G.party(s).find(h=>G.canLink(s,h)&&!profile.pairs.includes(G.pairOf(s,h)))
       if(h!==undefined){
         const q=G.step(s,'c'+h)
         if(RoofGuide(q))act('c'+h)
       }
     }
     const desired=t===1?0:t===2?10:16
     const needGlass=t===0
     const list=RoofGuide({...s,toGlass:needGlass},i<desired)
     assert.ok(list,[seed,i].join())
     list.forEach(act)
     act(G.depart(s)&&!needGlass?'star':'finish')
     profile=A.bank(profile,s)
     assert.ok(A.valid(profile))
     if(i!==15)act(G.choices(s)[t%2]||'next')
   }
   assert.deepEqual(G.replay(seed,commands),s)
   assert.ok(A.valid(profile))
 }
 assert.equal(profile.stamps.length,10)
 assert.equal(profile.endings.length,3)
 assert.equal(profile.blooms.length,4)
 assert.equal(profile.pairs.length,6)
 assert.equal(A.badges(profile).length,12)
 console.log('Unlocked the full collection through',seeds.length,'replayable trips')
})
test('Invalid files and unavailable styles are rejected. Merge preserves current glow and never clears finds',()=>{
 const a={...A.fresh(),reach:2,pairs:['01'],stamps:['cat'],post:1,style:1}
 assert.ok(A.valid(a))
 for(const p of [null,{},[],{...a,style:2},{...a,style:-1},{...a,stamps:['cat','cat']},{...a,jars:17},{...a,stamps:['constructor']},{...a,post:NaN},{...a,gear:['?']}])assert.equal(A.valid(p),false)
 const file=A.pack(a)
 assert.deepEqual(A.unpack(file),a);assert.equal(A.unpack('a'.repeat(8192)),null)
 assert.equal(A.unpack('{'),null);assert.equal(A.unpack(JSON.stringify(a)),null)
 assert.equal(A.unpack(A.pack({...a,reach:-1})),null)
 assert.equal(A.merge(a,A.fresh()).style,1)
 assert.equal(A.merge(A.fresh(),a).style,0)
 assert.deepEqual(A.merge(a,a),a)
})
