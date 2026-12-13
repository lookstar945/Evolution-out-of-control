// Orange, Don't Look Back! A 10 Hz deterministic simulation. Screen and AI use the
// same floor plan. Only a tick advances timers. Rules never read wall time or storage.
;(function(root){
const W=11,N=W*W,DIR=['up','right','down','left'],modes=['sleep','patrol','alert','chase','aim','sniff','bait','push','dizzy']
const genes=['molt','ear','veil','wings','double','heart','glitter']
const levels=[
 // S entrance, C cat, F gold fruit, f alternative, Y fruit on top. U up/down.
 // #: fixed shelf, : ceiling above an aisle, ~ gap, ! good lure spot, h leaves.
 ['.f...#...E.',
  '.##..#.##..',
  '..P.h#..F..',
  '.#...#..#h.',
  '...#.#...C.',
  '...!.B...#.',
  '.##..#..N..',
  '.F..h#.#...',
  '.S.#.#...f.',
  '...N.#.##..',
  '.h...#.....'],
 ['.P...#....E',
  '.##..#..##.',
  '.f..h.##U..',
  '.....#:..F.',
  '.###.#:#...',
  '..C..#Y#..h',
  '...###:..#.',
  '.h.U..#..N.',
  '...#h.#....',
  '.S..N...##.',
  '....##.....'],
 ['...F.~...E.',
  '.##..~.##..',
  '..h#.~..f..',
  '.N...~...#.',
  '...!.A..C..',
  '..#..~..#h.',
  '.Y##.~.N...',
  '...U.~...#.',
  '.h...~.#.P.',
  '.S.#.~..F..',
  '.....~.....'],
 ['.P...#...E.',
  '..##.#.#...',
  'F....#..#h.',
  '.h.#.#.Y#U.',
  '...#Y:::#..',
  '.#.####.#.C',
  '...U.#..F..',
  '.#...#.#...',
  '...!.B..N..',
  '.S..h#..f..',
  '..N..#.#...'],
 ['.P...~...E.',
  '...h.~..F..',
  '.F.!.A...#.',
  '.#...~.#..C',
  '...N.~..h..',
  '##B##~..#..',
  '..!..~.#Y#.',
  '.h..#~.#:#.',
  '..#..~.N:..',
  '.S..F~..U..',
  '..N..~.f...']
]
for(const rows of levels)if(rows.length!==W||rows.some(r=>r.length!==W))throw Error('Bad gecko layout')
// A second set of authored beats, hybridised with the original route by seed.
// 7 is the familiar shop. 31 is the back alley. Mirrors never change the puzzle graph.
const alleys=[
 ['E..F..#..h.',
  '.###..#..P.',
  '..h...#.#..',
  '.#..C.B.!..',
  '.#..#.#..#.',
  '...##.#..#.',
  '.#....#..#.',
  '...#N.#h.F.',
  '.#....#.#..',
  '..N...#..S.',
  '......#....'],
 ['E...#.....P',
  '.##.#..##..',
  '..F..U###..',
  '.#..##..#h.',
  '...##Y:#U..',
  '..h.#.:..#.',
  '.C..##:..N.',
  '....#.#.##.',
  '.##...#..h.',
  '....N...S..',
  '.h..##.....'],
 ['...P....F..',
  '.#..###..#.',
  '..C...h...E',
  '.##.N...##.',
  '~~~~~~~A~~~',
  '.F....#....',
  '.#.#..#!.#.',
  '..h.#.#.Y#.',
  '.#..#..##U.',
  '.S.N...h...',
  '....#......'],
 ['F..P....#.E',
  '.##..#..#..',
  '...h.#..C..',
  '.##..#Y#U..',
  '...N.#:#.#.',
  '##B###:####',
  '......Y....',
  '.#!..##..#.',
  '....U#..F..',
  '.h....#..S.',
  '....N....#.'],
 ['..P..~..Y#U',
  '.##..~.#:#.',
  '.F...~..:.E',
  '...!.A..#..',
  '..h..~.#.C.',
  '.N...~...#.',
  '###B#~.#.F.',
  '...!.~.h.#.',
  '.##..~.N...',
  '.S..F~..#..',
  '...N.~.....']
]
for(const rows of alleys)if(rows.length!==W||rows.some(r=>r.length!==W))throw Error('Bad alley layout')
const alley=(seed,i)=>seed===31||seed!==7&&roll(seed,i,901)%2===1
const version='gecko-31'
const x=p=>p%W,y=p=>Math.floor(p/W),dist=(p,q)=>Math.abs(x(p)-x(q))+Math.abs(y(p)-y(q))
const at=(p,d)=>p<0||d===0&&p<W||d===1&&x(p)===10||d===2&&p>=110||d===3&&x(p)===0?-1:p+[-11,1,11,-1][d]
const tile=p=>Number.isInteger(p)&&p>=0&&p<N
function roll(seed,i,n){
 let v=(seed^Math.imul(i+13,0x51dc7417)^Math.imul(n+5,0x71827f65))>>>0
 v=Math.imul(v^(v>>>16),0x7feb352d);v=Math.imul(v^(v>>>15),0x846ca68b)
 return (v^v>>>16)>>>0
}
function board(seed,i){
 const back=alley(seed,i)
 let rows=(back?alleys:levels)[i].slice()
 // Each variation keeps the two banks connected at both ends of a breach.
 // Reposition before mirroring so a route number is identical on all devices.
 if(!back&&seed!==7){
   const cells=rows.map(row=>[...row])
   const choose=(a,n)=>a[roll(seed,i,n)%a.length]
   function shift(kind,x,y,fill){
     for(const row of cells){
       const o=row.indexOf(kind)
       if(o>=0)row[o]=fill
     }
     cells[y][x]=kind
   }
   if(i===0||i===2||i===3){
     const r=choose(i===0?[2,3,5,6]:i===2?[1,3,4,5,8]:[2,7,8,9],300)
     shift(i===2?'A':'B',5,r,i===2?'~':'#')
     shift('!',3,r,'.')
   }
   if(i===1){
     const [u,v]=choose([[6,5],[6,2],[5,4],[4,6]],303)
     shift('Y',u,v,'#')
     // Two alternate stairheads on the upper bank.
     if(roll(seed,i,304)%2){cells[2][8]='.';cells[1][6]='U'}
     if(roll(seed,i,305)%2){cells[7][3]='.';cells[7][5]='U'}
   }
   if(i===4){
     const col=choose([0,2,3],301),r=choose([1,2,3,4],302)
     shift('B',col,5,'#');shift('A',5,r,'~')
     cells[6][2]='.';cells[6][col]='!'
     cells[2][3]='.';cells[r][4]='!'
   }
   rows=cells.map(row=>row.join(''))
 }
 const flip=seed!==7&&!!(roll(seed,i,1)&1),mirror=seed!==7&&!!(roll(seed,i,2)&1)
 if(mirror)rows.reverse()
 const m=rows.flatMap(r=>flip?[...r].reverse():[...r])
 const where=k=>m.map((t,p)=>t===k?p:-1).filter(p=>p>=0)
 const targets=where('F'),alts=where('f')
 for(const p of alts){
   const other=targets.filter(q=>x(q)<5=== (x(p)<5)&&m[q]==='F')
   if(other.length&&seed!==7&&roll(seed,i,p+197)%2){m[other[0]]='.';m[p]='F'}
   else m[p]='.'
 }
 const entrance=m.indexOf('S'),cat=m.indexOf('C')
 m[entrance]=m[cat]='.'
 const space=where('.').filter(p=>p!==entrance&&p!==cat)
 for(let n=0;n<4;n++){
   const p=space.splice(roll(seed,i,n+9)%space.length,1)[0];m[p]=n===0?'N':'h'
 }
 const top=where('Y'),fruit=where('F'),receipt=m.indexOf('P')
 for(const p of [...top,...fruit,receipt])m[p]=top.includes(p)?'#':'.'
 return {back,map:m,entrance,cat,top,fruit,receipt,exit:m.indexOf('E'),need:fruit.length+top.length}
}
const has=(s,k)=>s.genes.includes(k)
const capacity=s=>has(s,'double')?2:1
const maxLife=s=>has(s,'heart')?4:3
const floor=(s,p)=>tile(p)&&!'#AB~'.includes(s.map[p])
const high=(s,p)=>tile(p)&&'#U:'.includes(s.map[p])
const solid=(s,p)=>tile(p)&&'#AB'.includes(s.map[p])
const resting=s=>s.high||s.map[s.pos]==='h'||s.idle>=(has(s,'veil')?3:9)
const concealed=s=>s.high||s.grace>0||resting(s)&&(dist(s.pos,s.cat.pos)>1||s.map[s.pos]==='h'||has(s,'veil'))
const zone=s=>s.high?s.map[s.pos]===':'?'ceiling':'wall':'floor'
const collected=s=>s.need-s.fruit.length-s.top.length
const open=s=>collected(s)===s.need
const generation=s=>has(s,'molt')?48:106
function surprise(s){
 if(s.room===0)return null
 // Four stops, four different visitors. The showcase and one in four generated
 // routes feature a meteor instead of the pocket watch.
 const rare=s.seed===7||s.seed===31||roll(s.seed,0,910)%4===0
 const bag=[rare?'nova':'watch','tram','purr','awning']
 const order=s.seed===7?0:s.seed===31?2:roll(s.seed,0,911)%4
 const type=bag[(s.room-1+order)%4]
 const walk=bfs(s,s.entrance,-1,floor)
 const legal=p=>s.map[p]==='.'&&!s.fruit.includes(p)&&![s.entrance,s.cat.pos,s.receipt].includes(p)
 const spots=walk.filter(legal)
 // A small detour from spawn. Never place the choice on a ladder, a gold spot or fruit.
 const close=spots.filter(p=>dist(p,s.pos)>=2&&dist(p,s.pos)<=5)
 const pool=close.length?close:spots
 const pos=s.seed===7&&s.room===1?at(s.entrance,0):pool[roll(s.seed,s.room,914)%pool.length]
 if(!legal(pos))throw Error('Encounter blocked at '+[s.seed,s.room,pos])
 const end=spots.filter(p=>p!==pos&&dist(p,pos)>=4).sort((a,b)=>dist(a,s.exit)-dist(b,s.exit)||a-b)[0]??s.entrance
 return {type,pos,end,taken:''}
}
const families={molt:'star',double:'star',glitter:'star',heart:'moss',veil:'moss',ear:'wing',wings:'wing'}
const lineages=['star','moss','wing']
const shape=s=>families[s.genes[0]]||''
const same=s=>s.genes.filter(k=>families[k]===shape(s)).length>=2
const mix=(s,a,b)=>[a,b].every(f=>s.genes.some(k=>families[k]===f))
const cap=s=>shape(s)?1+Number(same(s))+Number(s.rare):0
const reach=s=>shape(s)==='star'?(s.rare?5:3):shape(s)==='wing'?(s.rare?4:3):s.rare?2:1
const deals={nova:['bloom','stock'],watch:['wind','stock'],purr:['nap','cloak'],tram:['ride','stock'],awning:['cloak','wind']}
function accept(s,k){
 const e=s.event
 if(!e||e.taken||!deals[e.type].includes(k)&&k!=='pass')return
 if(k==='bloom'&&(!shape(s)||s.life<2))return
 e.taken=k;s.phase='move'
 if(k==='bloom'){s.life--;s.rare=true;s.energy=cap(s)}
 if(k==='stock'){s.energy=cap(s);s.stock=capacity(s);s.regen=0;s.life=Math.min(maxLife(s),s.life+1)}
 if(k==='wind')s.left+=300
 if(k==='cloak')s.grace=Math.max(100,s.grace)
 if(k==='nap'){s.tail=null;mood(s,'sleep',150)}
 if(k==='ride'){s.pos=e.end;s.idle=0;s.grace=Math.max(s.grace,24)}
 emit(s,k);say(s,k,23)
}
function candidates(s){
 if(s.phase!=='move'||s.energy<=0)return []
 const list=[],f=shape(s),r=reach(s)
 if(f==='star'){
   for(const p of [...s.top,...s.fruit,...(s.ticket?[]:[s.receipt])])if(dist(s.pos,p)<=r)list.push(p)
   return list.sort((a,b)=>dist(s.pos,a)-dist(s.pos,b)||a-b)
 }
 for(let i=0;i<4;i++){
   let p=s.pos
   for(let n=1;n<=r;n++){
     p=at(p,(s.dir+i)%4)
     if(p<0)break
     if(f==='moss'&&!s.high&&s.map[p]==='#'||f==='moss'&&s.high&&floor(s,p)||f==='wing'&&n>=2&&floor(s,p))list.push(p)
   }
 }
 return list
}
function takeFruit(s,p){
 const i=s.top.indexOf(p),list=i<0?s.fruit:s.top
 list.splice(list.indexOf(p),1)
 if(i>=0&&mix(s,'star','wing')&&!s.refunded){s.energy=Math.min(cap(s),s.energy+1);s.refunded=true}
 emit(s,'fruit',p);say(s,open(s)?'go':'fruit',14)
}
function land(s){
 if(mix(s,'moss','wing'))s.grace=Math.max(s.grace,22)
}
function power(s,p){
 if(!candidates(s).includes(p))return
 const f=shape(s),from=s.pos
 s.energy--;s.uses++;s.idle=0
 s.flash={kind:f,from,to:p,when:s.time}
 if(f==='star'){
   if(p===s.receipt){s.ticket=true;emit(s,'ticket',p);say(s,'ticket',18)}
   else takeFruit(s,p)
   if(GateReady(s))finish(s)
 }else{
   const prev=s.high
   s.pos=p;s.high=f==='moss'&&!s.high
   if(s.high)s.climbs++
   else if(prev||f==='wing')land(s)
   s.note='';emit(s,f,p);touch(s)
 }
}
const GateReady=s=>!s.high&&s.pos===s.exit&&open(s)
function emit(s,k,p=s.pos){
 s.fx=k;s.fxId++;s.fxAt=s.time;s.fxPos=p
}
function say(s,k,t=20){
 s.note=k;s.noteUntil=s.time+t
}
function start(seed,room=0,prev=null){
 const plan=board(seed,room),cat=plan.cat
 const s={version,seed,room,...plan,phase:'brief',genes:prev?.genes?.slice()||[],finished:prev?.finished?.map(v=>({...v}))||[],
   startRoom:prev?.startRoom??room,retries:prev?.retries||0,total:prev?.total||0,choice:[],ending:'',
   pos:plan.entrance,dir:0,high:false,idle:0,steps:0,hits:0,climbs:0,throws:0,breaks:0,hides:0,
   event:null,rare:prev?.room!==room?!!prev?.rare:!!prev?.rareAtStart,rareAtStart:false,energy:0,uses:0,refunded:false,flash:null,tail:null,regen:0,grace:0,time:0,left:room===4?1800:1500,life:3,stock:1,
   cat:{pos:cat,dir:x(cat)>5?3:1,state:'sleep',until:26+roll(seed,room,19)%12,next:0,target:-1,last:-1,memory:0,cycle:0},
   ticket:false,fx:'',fxId:0,fxAt:-99,fxPos:plan.entrance,note:'',noteUntil:0,crash:-1,crashAt:-99}
 s.rareAtStart=s.rare;s.event=surprise(s);s.energy=cap(s)
 s.stock=capacity(s);s.life=maxLife(s)
 return s
}
function reset(s){
 const next=start(s.seed,s.room,s)
 next.retries++;next.phase='move'
 Object.assign(s,next)
}
// Breadth-first expansion has a fixed neighbour order. The cat can only charge
// marked obstacles while following the scent of a shed tail.
function bfs(s,from,goal,allowed,offset=0){
 const queue=[from],prev=new Int16Array(N).fill(-2)
 prev[from]=-1
 for(let i=0;i<queue.length;i++){
    const p=queue[i]
    if(p===goal)break
    for(let d=0;d<4;d++){
      const q=at(p,(d+offset)%4)
      if(q<0||prev[q]!==-2||!allowed(s,q))continue
      prev[q]=p;queue.push(q)
    }
 }
 if(goal===-1)return queue
 if(!tile(goal)||prev[goal]===-2)return []
 const result=[]
 for(let p=goal;p!==from;p=prev[p])result.push(p)
 return result.reverse()
}
const path=(s,goal)=>bfs(s,s.pos,goal,s.high?high:floor)
const hunt=(s,p)=>floor(s,p)||tile(p)&&'AB'.includes(s.map[p])
const trail=(s,goal,bait=false)=>bfs(s,s.cat.pos,goal,bait?hunt:floor,s.cat.dir)
function visible(s,p){
 const c=s.cat,a=c.pos,dx=x(p)-x(a),dy=y(p)-y(a),n=dist(a,p)
 if(n>6||!floor(s,p)||['sleep','dizzy','push','bait'].includes(c.state))return false
 if(!n)return true
 const forward=[-dy,dx,dy,-dx][c.dir]
 if(n>1&&(forward<=0||forward*2<n))return false
 const m=Math.max(Math.abs(dx),Math.abs(dy))
 for(let q=1;q<m;q++){
   const r=Math.round(y(a)+dy*q/m)*11+Math.round(x(a)+dx*q/m)
   if(solid(s,r))return false
 }
 return true
}
function sees(s){
 if(concealed(s))return false
 const c=s.cat
 return visible(s,s.pos)||(s.idle<3&&dist(c.pos,s.pos)<=2&&trail(s,s.pos).length===2)
}
function face(c,p){
 if(p===c.pos)return
 const dx=x(p)-x(c.pos),dy=y(p)-y(c.pos)
 c.dir=Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0
}
function mood(s,kind,n=0,target=-1){
 const c=s.cat
 c.state=kind;c.until=s.time+n;c.target=target;c.next=s.time+1
}
function look(s){
 const c=s.cat
 c.cycle++
 const space=bfs(s,c.pos,-1,floor,c.cycle%4).filter(p=>dist(p,c.pos)>=3)
 if(!space.length){mood(s,'sleep',24);return}
 const goal=space[roll(s.seed,s.room,44+c.cycle)%space.length]
 mood(s,'patrol',0,goal)
}
function march(s,route,period){
 const c=s.cat
 if(!route.length||s.time<c.next)return
 face(c,route[0]);c.pos=route[0];c.next=s.time+period
}
function distract(s){
 const c=s.cat
 if(s.high){say(s,'dropFloor');return}
 if(s.stock<1){say(s,'regrowing');return}
 s.stock--;s.throws++
 if(!s.regen)s.regen=generation(s)
 s.tail={pos:s.pos,left:has(s,'glitter')?170:125}
 mood(s,'bait',0,s.pos);c.next=s.time+5
 emit(s,'shed');say(s,'runAway',24)
}
function topple(s,p){
 const shelf=s.map[p]==='A'
 s.map[p]='='
 if(shelf)for(let d=0;d<4;d++){
    const q=at(p,d);if(s.map[q]==='~')s.map[q]='='
 }
 s.crash=p;s.crashAt=s.time;s.breaks++
 emit(s,shelf?'bridge':'box',p);say(s,shelf?'bridge':'box',28)
}
function caught(s){
 s.life--;s.hits++
 s.grace=24;s.idle=0;emit(s,'ouch');say(s,'ouch',20)
 if(!s.life)s.phase='failed'
}
function behavior(s){
 const c=s.cat,t=s.time
 if(s.tail){
   const p=s.tail.pos
   if(c.state==='push'){
     if(t<c.until)return
     const split=s.room===4&&s.map[c.target]==='A'
     topple(s,c.target)
     if(s.map[p]==='!'){s.stock=capacity(s);s.regen=0}
     if(split){
        s.tail=null;c.pos=c.target;mood(s,'dizzy',26);say(s,'again',48);return
     }
     mood(s,'bait',0,p);c.next=t+3
   }
   if(c.pos===p){
     s.tail=null;mood(s,'dizzy',has(s,'glitter')?48:27)
     emit(s,'fooled',p);return
   }
   const r=trail(s,p,true)
   if(!r.length){s.tail=null;mood(s,'sniff',14);say(s,'blocked');return}
   if(t<c.next)return
   if('AB'.includes(s.map[r[0]])){
     face(c,r[0]);mood(s,'push',8,r[0]);emit(s,'brace',r[0]);return
   }
   march(s,r,3);return
 }
 if(c.state==='aim'){
   if(t<c.until)return
   const target=c.target
   if(floor(s,target)&&dist(target,c.pos)<=1)c.pos=target
   if(!s.high&&s.pos===target&&!s.grace&&s.map[s.pos]!=='h')caught(s)
   else{emit(s,'miss',target);s.hides++}
   mood(s,'dizzy',16);return
 }
 if(['sleep','dizzy'].includes(c.state)){
   if(t<c.until)return
   look(s);return
 }
 if(c.state==='alert'&&t<c.until)return
 if(c.state==='alert'){
   if(!sees(s)){s.hides++;mood(s,'sniff',15);emit(s,'vanish');return}
   mood(s,'chase')
 }
 if(sees(s)){
   c.last=s.pos;c.memory=t+17
   if(c.state!=='chase'){
      mood(s,'alert',has(s,'ear')?18:12,s.pos);face(c,s.pos);emit(s,'seen',s.pos);return
   }
   if(dist(c.pos,s.pos)<=1){face(c,s.pos);mood(s,'aim',has(s,'ear')?13:9,s.pos);emit(s,'aim',s.pos);return}
 }
 if(c.state==='chase'){
   if(t>=c.memory||c.pos===c.last||!trail(s,c.last).length){
     mood(s,'sniff',14);if(concealed(s))s.hides++;return
   }
   c.target=c.last;march(s,trail(s,c.last),s.room>=3?3:4);return
 }
 if(c.state==='sniff'){
   if(t>=c.until){mood(s,'sleep',22);return}
   if(t%6===0)c.dir=(c.dir+1)%4
   return
 }
 const r=trail(s,c.target)
 if(!r.length){mood(s,'sniff',12);return}
 march(s,r,s.room>=3?5:7)
}

function tick(s){
 if(s.phase!=='move')return
 s.time++;s.total++;s.idle++;s.left--
 if(s.grace)s.grace--
 if(s.regen>0&&!--s.regen){
   s.stock++;if(s.stock<capacity(s))s.regen=generation(s)
   emit(s,'grown')
 }
 if(s.tail&&!--s.tail.left){
    s.tail=null;mood(s,'sniff',14)
 }
 behavior(s)
 if(s.left<=0)s.phase='failed'
}
function draft(s){
 const pool=genes.filter(k=>!has(s,k)),pick=n=>pool.splice(roll(s.seed,s.room,75+n)%pool.length,1)[0]
 if(!s.genes.length){
   if(s.seed===7||s.seed===31)return ['double','heart','wings']
   return lineages.map((f,i)=>{
     const group=pool.filter(g=>families[g]===f)
     return group[roll(s.seed,s.room,950+i)%group.length]
   })
 }
 const near=pool.filter(g=>families[g]===shape(s))
 if(near.length&&!same(s)){
   const match=near[roll(s.seed,s.room,961)%near.length]
   const far=pool.filter(g=>families[g]!==shape(s))
   const result=[match,far[roll(s.seed,s.room,962)%far.length]]
   return roll(s.seed,s.room,963)%2?result.reverse():result
 }
 return [pick(0),pick(1)]
}
function finish(s){
 s.finished.push({room:s.room,uses:s.uses,deal:s.event?.taken||'',steps:s.steps,hits:s.hits,hides:s.hides,throws:s.throws,climbs:s.climbs,breaks:s.breaks,ticket:s.ticket,time:s.time})
 if(s.room===4){
   s.phase='win'
   s.ending=s.startRoom?'practice':s.finished.every(r=>r.ticket)?'letter':s.finished.every(r=>!r.hits)&&!s.retries?'ghost':'porch'
 }else{s.phase='draft';s.choice=draft(s)}
 emit(s,'clear')
}
function touch(s){
 const p=s.pos,list=s.high?s.top:s.fruit
 if(list.includes(p)){
   takeFruit(s,p)
 }
 if(!s.ticket&&mix(s,'star','moss')&&dist(p,s.receipt)===1){
    s.ticket=true;emit(s,'ticket',s.receipt);say(s,'ticket',17)
 }
 if(s.high)return
 if(s.event&&!s.event.taken&&p===s.event.pos){s.phase='encounter';return}
 if(p===s.receipt&&!s.ticket){
   s.ticket=true;emit(s,'ticket');say(s,'ticket',18)
 }else if(s.map[p]==='N'){
   s.map[p]='.';s.stock=capacity(s);s.regen=0;s.energy=Math.min(cap(s),s.energy+1)
   s.life=Math.min(maxLife(s),s.life+1);emit(s,'grow');say(s,'grow',15)
 }else if(p===s.exit){
   if(open(s))finish(s)
   else say(s,'locked',17)
 }else if(s.map[p]==='U')say(s,'ladder',15)
 else if(s.map[p]==='!'&&s.map.some(t=>'AB'.includes(t)))say(s,'ring',13)
}
function dropAt(s){
 if(!s.high)return -1
 if(floor(s,s.pos))return s.pos
 if(has(s,'wings')||shape(s)==='moss'){
   for(let i=0;i<4;i++){
     const d=(s.dir+i)%4
     let p=s.pos
     for(let k=0;k<(has(s,'wings')?2:1);k++){
       p=at(p,d)
       if(p<0||'AB~'.includes(s.map[p]))break
       if(floor(s,p))return p
     }
   }
 }
 return -1
}
function climb(s){
 if(s.high){
   const p=dropAt(s)
   if(p<0){say(s,'down');return}
   s.pos=p;s.high=false;land(s)
 }else if(s.map[s.pos]==='U'){s.high=true;s.climbs++}
 else {say(s,'up');return}
 s.idle=0;s.note='';emit(s,s.high?'climb':'land')
 touch(s)
}
function step(s,a){
 if(s.phase==='encounter'){accept(s,a);return}
 if(s.phase==='move'&&typeof a==='string'&&/^skill:(0|[1-9]\d{0,2})$/.test(a)){power(s,Number(a.slice(6)));return}
 if(s.phase==='brief'&&a==='start'){s.phase='move';return}
 if(s.phase==='failed'&&a==='retry'){reset(s);return}
 if(s.phase==='draft'&&s.choice.includes(a)){
   s.genes.push(a);Object.assign(s,start(s.seed,s.room+1,s));return
 }
 if(s.phase!=='move')return
 if(a==='wait'){tick(s);return}
 if(a==='tail'){distract(s);return}
 if(a==='climb'){climb(s);return}
 const d=DIR.indexOf(a)
 if(d<0)return
 s.dir=d
 const q=at(s.pos,d)
 if(!(s.high?high:floor)(s,q)){
   if(tile(q)&&'AB'.includes(s.map[q]))say(s,'barrier',14)
   else if(s.high)say(s,'down',10)
   else if(tile(q)&&s.map[q]==='#')say(s,'up',10)
   return
 }
 s.pos=q;s.idle=0;s.steps++
 if(['up','down','barrier','ladder','ring','dropFloor'].includes(s.note))s.note=''
 touch(s)
}
function valid(s){
 try{
   const int=(n,hi=1e9,lo=0)=>Number.isInteger(n)&&n>=lo&&n<=hi
   if(!s||s.version!==version||!int(s.seed,4294967295,1)||!int(s.room,4)||!int(s.startRoom,s.room))return false
   const c=s.cat,b=board(s.seed,s.room)
   if(s.back!==b.back)return false
   if(!Array.isArray(s.map)||s.map.length!==N||!s.map.every((v,p)=>v===b.map[p]||v==='='&&'BA~'.includes(b.map[p])||v==='.'&&b.map[p]==='N'))return false
   const sub=(a,b)=>Array.isArray(a)&&a.every(k=>b.includes(k))&&new Set(a).size===a.length
   if(!sub(s.genes,genes)||!sub(s.choice,genes)||s.genes.length!==s.room-s.startRoom||
     !sub(s.fruit,b.fruit)||!sub(s.top,b.top)||s.need!==b.need||s.receipt!==b.receipt||s.exit!==b.exit||
     !Array.isArray(s.finished)||s.finished.length!==s.room-s.startRoom+Number(['draft','win'].includes(s.phase))||
     !s.finished.every((r,i)=>r.room===i+s.startRoom&&typeof r.ticket==='boolean'&&['steps','hides','hits','throws','climbs','breaks','time','uses'].every(k=>int(r[k]))))return false
   const ex=surprise({...b,seed:s.seed,room:s.room,pos:b.entrance,cat:{pos:b.cat}})
   if(ex?(!s.event||ex.pos!==s.event.pos||ex.type!==s.event.type||ex.end!==s.event.end||!['','pass',...deals[ex.type]].includes(s.event.taken)):s.event!==null)return false
   if(s.phase==='encounter'&&(!ex||s.event.taken||s.high||s.pos!==ex.pos))return false
   if(typeof s.rare!=='boolean'||typeof s.rareAtStart!=='boolean'||typeof s.refunded!=='boolean'||!int(s.energy,cap(s))||!int(s.uses)||
      s.rareAtStart!==s.finished.some(r=>r.room<s.room&&r.deal==='bloom')||s.rare!==(s.rareAtStart||s.event?.taken==='bloom')||
      s.flash&&(!tile(s.flash.from)||!tile(s.flash.to)||s.flash.kind!==shape(s)||!int(s.flash.when,s.time)))return false
   if(!['move','brief','draft','failed','win','encounter'].includes(s.phase)||s.phase==='draft'&&(s.room===4||s.choice.join()!==draft(s).join())||
      s.phase==='win'&&(s.room!==4||!['letter','porch','practice','ghost'].includes(s.ending)))return false
   return typeof s.high==='boolean'&&typeof s.ticket==='boolean'&&typeof s.note==='string'&&typeof s.fx==='string'&&
     ['time','total','steps','hits','hides','throws','climbs','breaks','retries','idle','grace','fxId','noteUntil'].every(k=>int(s[k]))&&
     int(s.left,2100)&&int(s.life,maxLife(s))&&(s.phase==='failed'||s.left>0&&s.life>0)&&int(s.stock,capacity(s))&&int(s.regen,generation(s))&&
     (s.stock===capacity(s))===(s.regen===0)&&int(s.dir,3)&&(s.high?high:floor)(s,s.pos)&&
     floor(s,c.pos)&&modes.includes(c.state)&&int(c.dir,3)&&['memory','next','cycle','until'].every(k=>int(c[k]))&&
     int(c.last,120,-1)&&int(c.target,120,-1)&&(!['aim','push','patrol'].includes(c.state)||tile(c.target))&&
     (s.tail?['bait','push'].includes(c.state)&&int(s.tail.left,170,1)&&floor(s,s.tail.pos):!['bait','push'].includes(c.state))&&
     tile(s.fxPos)&&int(s.fxAt,s.time,-99)&&int(s.crash,120,-1)&&int(s.crashAt,s.time,-99)
 }catch{return false}
}
root.Gecko={shape,lineages,families,candidates,reach,cap,same,mix,deals,start,step,tick,path,at,x,y,dist,floor,high,resting,concealed,zone,open,collected,visible,dropAt,trail,capacity,generation,maxLife,valid,has,DIR,genes}
})(globalThis)
