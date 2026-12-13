// One tick = 100 ms. Every source of chance comes from the route number.
// Browser input, recovery and the playthrough tests use the same public steps.
;(function(root){
const rooms=[
 {name:['零点零食架','Midnight snacks'],seconds:85,delay:53,period:97,span:39,
  events:['broom','broom','fridge'],board:[
  '....V....',
  '.b#.s.#b.',
  '.C..b..*.',
  '.#.s..##.',
  '...b.....',
  '.s.##.s#.',
  '.b....bC.',
  '...s..#..',
  '....@....']},
 {name:['冰柜漏光','Cold aisle'],seconds:91,delay:56,period:105,span:41,
  events:['fridge','broom','cart'],board:[
  '.V..b..C.',
  '..#...#..',
  's.#.s..b.',
  '....##..s',
  'b.><...#.',
  '..#..b...',
  '.C..s..#*',
  '..b..#...',
  '....@....']},
 {name:['搬家大作战','Moving day'],seconds:95,delay:56,period:107,span:43,
  events:['cart','broom','fridge'],board:[
  '...b...V.',
  'C....#..s',
  '.##.s..#.',
  '...b...C.',
  '.s..><..b',
  '..#....#.',
  '.*..b.s..',
  '.b#...#C.',
  '....@....']},
 {name:['打烊清扫队','Clean sweep'],seconds:98,delay:51,period:105,span:45,
  events:['broom','fridge','broom','cart'],board:[
  '.*..V..b.',
  '.##.s..C.',
  '..b..#..s',
  '.C..><.#.',
  '.#.s.....',
  '..b..##..',
  's..#.C.b.',
  '.#....s..',
  '....@....']},
 {name:['天亮前的后厨','Before dawn'],seconds:108,delay:49,period:103,span:46,
  events:['fridge','cart','broom','broom'],board:[
  '.C.#V..*.',
  '....s.#..',
  '.b#..b..C',
  '.s..#..#.',
  '...><.s..',
  '.b..#.b..',
  '.C.s...#.',
  '.#...#.C.',
  '....@....']}
]
const genes=['wing','veil','twin','iron','feel','life'],dirs=[-9,1,9,-1]
const col=p=>p%9,row=p=>Math.floor(p/9),spot=p=>Number.isInteger(p)&&p>=0&&p<81
const delta=(p,q)=>Math.abs(col(p)-col(q))+Math.abs(row(p)-row(q))
const near=p=>dirs.map(d=>p+d).filter(q=>spot(q)&&delta(p,q)===1)
const has=(s,key)=>s.genes.includes(key)
function random(seed,index,slot){
 let v=(seed^Math.imul(0x789f4321,index+31)^Math.imul(0x78f1c269,slot+7))>>>0
 v=Math.imul(v^v>>>16,0x7feb352d);v=Math.imul(v^v>>>15,0x846ca68b)
 return (v^v>>>16)>>>0
}
function plan(seed,r){
 const room=rooms[r],pick=(i,n)=>random(seed,r,i)%n
 const teach=seed===38&&r===0
 const a=room.board.flatMap(line=>[...line])
 if(!teach&&pick(2,2))for(let j=0;j<81;j+=9)a.splice(j,9,...a.slice(j,j+9).reverse())
 const where=t=>a.findIndex(c=>c===t),all=c=>a.flatMap((t,i)=>t===c?[i]:[])
 const slots=[where('>'),where('<')].filter(spot)
 // Even if both cart positions were occupied, all objectives must stay connected.
 function connected(){
   const open=[where('@')],seen=new Set(open)
   for(const p of open)for(const q of near(p))if(!seen.has(q)&&!'b#><'.includes(a[q])){seen.add(q);open.push(q)}
   if(!a.every((c,i)=>'b#><'.includes(c)||seen.has(i)))return false
   // Reject corridors that force a full-map U-turn between two objectives.
   const ends=[where('@'),where('*'),where('V'),...all('C')]
   for(const from of ends){
     const steps=new Map([[from,0]]),todo=[from]
     for(const p of todo)for(const q of near(p)){
       if(steps.has(q)||!seen.has(q))continue
       steps.set(q,steps.get(p)+1);todo.push(q)
     }
     if(ends.some(q=>steps.get(q)>17))return false
   }
   return true
 }
 if(!teach){
   for(const [i,p] of [...all('C'),where('*')].entries()){
     const free=near(p).filter(q=>a[q]==='.'&&delta(q,where('@'))>2&&delta(q,where('V'))>1)
     if(free.length&&pick(120+i,3)){const to=free[pick(138+i,free.length)];a[to]=a[p];a[p]='.'}
   }
   let extra=0
   for(let i=0;i<38&&extra<3;i++){
     const p=pick(200+i,81)
     if(a[p]!=='.'||delta(p,where('@'))<2)continue
     a[p]=i%2?'b':'#'
     if(!connected())a[p]='.'
     else extra++
   }
   const open=all('.')
   if(open.length)a[open[pick(8,open.length)]]='s'
 }
 const events=[]
 let at=room.delay+(teach?0:pick(10,9))
 for(let i=0;at<room.seconds*10;i++){
    const kind=i===0&&r===0&&seed===71?'fridge':i<room.events.length?room.events[i]:room.events[pick(i+47,room.events.length)]
    const duration=room.span+pick(1000+i,4)
    events.push({at,end:at+duration,kind,from:pick(300+i,2),ice:1+pick(400+i,7)})
    at+=room.period+pick(560+i,13)
 }
 return {tiles:a.join(''),boxes:all('b'),tins:all('#'),slots,shade:all('s'),food:all('C'),star:where('*'),start:where('@'),vent:where('V'),events}
}
function fresh(seed,r=0,old=null){
 const map=plan(seed,r),past=old?old.results.slice():[]
 const genes=old?old.genes.slice():[],used=old?.spent||false
 return {seed,room:r,map,phase:'brief',age:0,penalty:0,total:old?.total||0,results:past,retries:old?.retries||0,
   genes,spent:used,entry:{genes:genes.slice(),spent:used},options:[],drafted:false,revival:'',
   pos:map.start,dir:1,last:map.start,ready:0,motion:0,glide:0,face:1,
   boxes:map.boxes.slice(),cart:0,food:map.food.slice(),star:false,legs:3,recover:0,energy:3,rest:0,
   heat:0,lying:false,immune:0,ghost:0,decoy:0,bait:-1,flightCount:0,hits:0,flips:0,bins:0,steps:0,
   track:-1,swiped:false,fx:'',fxN:0,fxAt:-90,fxCell:-1,ending:''}
}
const left=s=>Math.max(0,rooms[s.room].seconds*10-s.age-s.penalty)
const now=s=>s.map.events.find(e=>s.age<e.end+(e.kind==='fridge'?28:0))
const lit=s=>s.map.events.some(e=>s.age>=e.at&&s.age<e.end)
const alert=s=>s.map.events.find(e=>e.at>s.age&&e.at-s.age<=(has(s,'feel')?40:21))
const shade=(s,p=s.pos)=>s.map.shade.includes(p)||p===s.map.start||p===s.map.vent
const safe=(s,p=s.pos)=>shade(s,p)||s.lying||s.age<s.ghost||s.age<s.decoy||s.age<s.immune||s.age<s.glide
const frozen=(s,p=s.pos)=>{const e=now(s);return !!(e&&e.kind==='fridge'&&s.age>=e.at&&s.age<e.end+28&&Math.abs(col(p)-e.ice)<=1)}
const exposure=(s,p=s.pos)=>!safe(s,p)&&(lit(s)||frozen(s,p))
const block=(s,p)=>!spot(p)||s.map.tins.includes(p)||s.map.slots[s.cart]===p||(!has(s,'iron')&&s.boxes.includes(p))
const bump=(s,name,p=s.pos)=>{s.fx=name;s.fxCell=p;s.fxN++;s.fxAt=s.age}
const totalStars=s=>s.results.filter(x=>x.star).length
function route(s,end){
 if(block(s,end)||end===s.pos)return []
 const queue=[s.pos],prev=new Map([[s.pos,null]])
 for(const p of queue)for(const q of near(p)){
    if(block(s,q)||prev.has(q))continue
    prev.set(q,p)
    if(q===end){
      const moves=[]
      for(let k=q;k!==s.pos;k=prev.get(k))moves.unshift(k)
      return moves
    }
    queue.push(q)
 }
 return []
}
function offers(s){
 const pool=genes.filter(k=>!has(s,k)&&!(k==='life'&&s.spent))
 if(s.room===0&&s.seed===38)return ['wing','veil']
 if(s.room===0&&s.seed===71)return ['iron','feel']
 const order=pool.sort((a,b)=>random(s.seed,s.room,702+genes.indexOf(a))-random(s.seed,s.room,702+genes.indexOf(b)))
 return order.slice(0,2)
}
function readyToExit(s,force=false){
 if(s.food.length||s.pos!==s.map.vent)return
 if(!force&&!s.star){s.phase='vent';return}
 s.results.push({room:s.room,time:s.age+s.penalty,star:s.star,flips:s.flips,bins:s.bins,hits:s.hits,steps:s.steps})
 if(s.room<4)s.phase='clear'
 else {
   s.phase='win'
   s.ending=totalStars(s)===5?'feast':s.results.some(v=>v.bins)?'bin':'home'
 }
 bump(s,'finish')
}
function arrive(s){
 if(s.boxes.includes(s.pos)){
   s.boxes=s.boxes.filter(p=>p!==s.pos)
   s.energy=Math.min(3,s.energy+1);bump(s,'crunch')
 }
 if(s.pos===s.map.star&&!s.star){s.star=true;s.energy=3;bump(s,'star')}
 if(s.food.includes(s.pos)){
   s.food=s.food.filter(p=>p!==s.pos)
   s.legs=Math.min(3,s.legs+1);s.energy=Math.min(3,s.energy+1);bump(s,'cheese')
   if(!s.drafted&&s.room<4){
     s.options=offers(s);s.phase='meal';s.drafted=true
   }
 }
 if(s.pos===s.map.vent&&s.food.length)bump(s,'locked')
 readyToExit(s)
}
function relocate(s,to,duration){
 const old=s.pos
 s.last=old;s.pos=to;s.motion=duration;s.ready=s.age+duration
 if(col(old)!==col(to))s.face=col(to)<col(old)?-1:1
 s.steps++;s.lying=false;s.rest=0;s.recover=0
 arrive(s)
}
function walk(s,to){
 if(s.age<s.ready||block(s,to)||delta(s.pos,to)!==1)return false
 s.dir=to-s.pos
 const tight=has(s,'feel')&&near(to).some(q=>s.map.tins.includes(q)||s.boxes.includes(q))
 const delay=5+Number(has(s,'iron'))+Number(s.legs===1)+Number(s.ghost>s.age)*2+Number(tight)*2
 bump(s,tight?'snag':'walk',to);relocate(s,to,delay)
 return true
}
function flight(s,d){
 if(!has(s,'wing')||!s.energy||!dirs.includes(d))return -1
 const target=3+random(s.seed,s.room,s.flightCount+809)%2
 for(let n=target;n>=2;n--){
   const q=s.pos+d*n
   if(!block(s,q)&&delta(s.pos,q)===n)return q
 }
 return -1
}
function activate(s,key,d){
 if(!has(s,key)||!['wing','twin','veil'].includes(key)||s.energy<(key==='twin'?2:1)||s.age<s.glide)return false
 if(key==='wing'){
   const to=flight(s,d)
   if(to===-1)return false
   s.energy--;s.flightCount++;s.glide=s.age+7;s.dir=d
   bump(s,'fly',to);relocate(s,to,7)
 }else if(key==='veil'){
   if(s.ghost>s.age)return false
   s.lying=false;s.energy--;s.ghost=s.age+46;s.heat=0;bump(s,'veil')
 }else{
   if(s.decoy>s.age)return false
   s.lying=false;s.energy-=2;s.bait=s.pos;s.decoy=s.age+64;s.heat=0;bump(s,'twin')
 }
 return true
}

function wound(s,why){
 if(s.immune>s.age)return
 s.hits++;s.legs--;s.heat=0;s.lying=false;s.recover=0;s.immune=s.age+22
 if(s.legs===0&&has(s,'life')&&!s.spent){
   s.spent=true
   const pool=genes.filter(g=>g!=='life'&&!has(s,g))
   const got=pool[random(s.seed,s.room,615)%pool.length]
   s.genes=s.genes.filter(g=>g!=='life');s.genes.push(got)
   s.revival=got;s.legs=2;s.immune=s.age+36
   bump(s,'revive');return
 }
 if(s.legs===0){s.phase='failed';bump(s,'caught');return}
 bump(s,why)
}
function broom(s){
 const e=now(s)
 if(!e||e.kind!=='broom'||s.age<e.at||s.age>=e.at+39||s.track<0)return null
 const k=s.age-e.at-12,x=Math.floor(k/3)
 return {y:s.track,dir:e.from?-1:1,wait:Math.max(0,-k),x:k<0?-1:e.from?8-x:x}
}
function hazards(s){
 const e=now(s)
 if(!e)return
 if(s.age===e.at){
   s.track=row(s.decoy>s.age?s.bait:s.pos);s.swiped=false
   bump(s,'on')
 }
 if(s.age===e.end)bump(s,'off')
 if(e.kind==='cart'&&s.age===e.at+12&&s.map.slots.length){
   const old=s.map.slots[s.cart];s.cart=1-s.cart
   if(s.pos===s.map.slots[s.cart]){
     relocate(s,old,4);s.immune=s.age+8;bump(s,'push')
   }else bump(s,'cart',s.map.slots[s.cart])
 }
 const b=broom(s)
 if(b&&b.x===col(s.pos)&&b.y===row(s.pos)&&!s.swiped){
   s.swiped=true
   if(s.immune>s.age||s.glide>s.age||s.ghost>s.age||s.decoy>s.age||shade(s)){bump(s,'slip');return}
   if(s.lying){s.phase='bin';s.bins++;bump(s,'bin');return}
   wound(s,'swept')
 }
}
function tick(s){
 if(s.phase!=='play')return false
 s.age++;s.total++
 if(left(s)===0){s.phase='failed';bump(s,'time');return true}
 hazards(s)
 if(s.phase!=='play')return true
 if(exposure(s)){
   s.heat+=frozen(s)?2:1
   if(s.heat>=18)wound(s,'seen')
 }else s.heat=Math.max(0,s.heat-3)
 if(s.phase!=='play')return true
 if(shade(s)&&s.ready<=s.age){
   if(s.energy<3&&++s.rest>=23){s.energy++;s.rest=0;bump(s,'charge')}
   if(s.legs<3&&++s.recover>=29){s.legs++;s.recover=0;bump(s,'regrow')}
 }else {s.rest=0;s.recover=0}
 return true
}
function rescue(s,deal){
 if(deal==='loot'&&left(s)<=60)return false
 s.phase='play';s.lying=false;s.heat=0;s.immune=s.age+23
 const back=s.map.start
 if(deal==='loot'){
   s.total+=60;s.penalty+=60;s.legs=3;s.energy=3
   const goals=s.food.length?s.food:[s.map.vent]
   const d=p=>Math.min(...goals.map(q=>route({...s,pos:p},q).length))
   s.pos=s.map.shade.slice().sort((p,q)=>d(p)-d(q))[0]
 }else s.pos=back
 s.last=s.pos;s.ready=s.age;s.motion=0;s.glide=0;bump(s,deal)
 return true
}
function step(s,a){
 if(s.phase==='vent'&&(a==='stay'||a==='leave')){
   s.phase='play'
   if(a==='leave')readyToExit(s,true)
   return true
 }
 if(a==='go'&&s.phase==='brief'){s.phase='play';return true}
 if(a==='next'&&s.phase==='clear'){
   Object.assign(s,fresh(s.seed,s.room+1,s));return true
 }
 if(a==='retry'&&s.phase==='failed'){
   const again=fresh(s.seed,s.room,{...s,...s.entry})
   again.retries++;again.phase='play';Object.assign(s,again);return true
 }
 if(s.phase==='meal'&&s.options.includes(a)){
   s.genes.push(a);s.options=[];s.phase='play';s.ready=s.age;s.motion=0
   s.immune=Math.max(s.immune,s.age+10);bump(s,'gain');return true
 }
 if(s.phase==='bin'&&(a==='loot'||a==='out'))return rescue(s,a)
 if(s.phase!=='play')return false
 if(a==='tick')return tick(s)
 if(a==='flip'&&s.age>=s.glide){
   s.lying=!s.lying
   if(s.lying){s.flips++;s.heat=0}
   bump(s,s.lying?'down':'up');return true
 }
 if(typeof a==='number')return walk(s,a)
 if(a==='veil'||a==='twin')return activate(s,a)
 if(typeof a==='string'&&/^wing[0-3]$/.test(a))return activate(s,'wing',dirs[+a.at(-1)])
 return false
}
// Save only the seed and accepted commands. Never trust positions or ability
// values read from storage. Consecutive clock advances are run-length encoded.
function push(actions,a){
 if(a!=='tick'){actions.push(a);return}
 const i=actions.length-1
 if(typeof actions[i]==='string'&&actions[i].startsWith('+'))actions[i]='+'+(Number(actions[i])+1)
 else actions.push('+1')
}
function replay(seed,actions){
 if(!Number.isSafeInteger(seed)||seed<1||seed>4294967295||!Array.isArray(actions)||actions.length>60000)return null
 const s=fresh(seed)
 let fuel=240000
 for(const a of actions){
   if(typeof a==='string'&&/^\+[1-9]\d{0,3}$/.test(a)){
     const n=Number(a);fuel-=n
     if(fuel<0)return null
     for(let j=0;j<n;j++)if(!tick(s))return null
   }else if(a==='tick'||!step(s,a))return null
 }
 return s
}
root.CrumbRun={rooms,genes,dirs,row,col,delta,near,fresh,plan,left,now,lit,alert,shade,safe,frozen,exposure,block,broom,route,flight,step,tick,has,totalStars,push,replay}
})(globalThis)
