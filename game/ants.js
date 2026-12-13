// A rescue expedition at ten ticks per second. All commands use this boundary.
// Slots are stable even when a route mirrors the banks. Orders are reversible
// until completed. A worker can never belong to two crews at once.
;(function(root){
const levels=root.AntStops,version='colony-35',traits=['silk','jaw','shell','lift','light','scent']
const ids=[1,2,3,4,5,6,7,8],routes=[4,5],hazards=['rain','tide','wing']
const has=(s,g)=>s.genes.includes(g),here=s=>levels[s.room],isInt=(n,a=0,b=1e8)=>Number.isInteger(n)&&n>=a&&n<=b
const roll=(seed,room,n)=>{
 let v=(seed^Math.imul(room+35,0x7a45af13)^Math.imul(n+19,0x836adc71))>>>0
 v=Math.imul(v^v>>>16,0x7feb352d);v=Math.imul(v^v>>>15,0x846ca68b)
 return (v^v>>>16)>>>0
}
function blueprint(seed,r){
 const b=levels[r],dice=(n,m)=>roll(seed,r,n)%m,shop=seed===35&&r===0
 const rev=!shop&&!!dice(3,2),deep=shop?false:seed===71&&r===0||!!dice(6,2)
 const crew=b.crew.slice(),work=b.work.slice(),join=b.join.slice()
 if(!shop){
   if(deep){work[3]+=35;work[4]-=26}
   else {work[3]-=9;work[4]+=15}
   if(r>0){
     if(dice(19,2))[join[0],join[1]]=[join[1],join[0]]
     if(!deep&&r>=2)crew[3]--
     if(dice(25,2))crew[2]=Math.max(1,crew[2]-1)
     work[5]+=dice(23,42);work[7]+=dice(21,34)
   }
 }
 const weather=[],offset=seed===35?[0,1,0,2,1][r]:dice(9,3)
 for(let at=b.alarm+(r?dice(7,46):0),i=0;at<b.clock*10;at+=b.period+dice(70+i,44),i++){
    const kind=hazards[(offset+i)%3]
    weather.push({at,kind,end:at+(kind==='wing'?68:kind==='rain'?94:84)})
 }
 // Endpoints follow the river. Intermediate bends are used by scheduling and
 // drawing, including the direction and colour of each on-screen ant trail.
 const p=[[450,773],[147,680],[753,680],[450,549],[232,430],[668,430],[147,174],[754,174],[450,93]]
 if(rev)[p[4],p[5]]=[p[5],p[4]]
 if(!shop&&dice(1,2))[p[1],p[2]]=[p[2],p[1]]
 if(!shop&&dice(4,2))[p[6],p[7]]=[p[7],p[6]]
 if(!shop){
   for(let i=1;i<8;i++){p[i][0]+=dice(130+i,45)-22;p[i][1]+=dice(144+i,23)-11}
 }
 return {crew,work,join,weather,p,deep,deadline:b.raft?b.raft+dice(40,65):0}
}
const live=(s,i)=>s.plan.crew[i-1]>0
function crew(s,i){
 if(!live(s,i))return 0
 const discount=i===8&&has(s,'lift')||i===5&&has(s,'jaw')||[1,2,6].includes(i)&&has(s,'scent')
 const need=Math.max(1,s.plan.crew[i-1]-Number(discount))
 // A depleted team can still dig by mobilising every scout from the near bank.
 return i===5?Math.min(need,s.base+s.plan.join[0]+s.plan.join[1]):need
}
const added=(s,i)=>s.plan.join[i===6?2:i-1]
const amount=s=>s.base+[1,2,6].reduce((n,i)=>n+(s.done.includes(i)?added(s,i):0),0)
const free=s=>amount(s)-s.jobs.reduce((n,j)=>n+j.n,0)-(s.path===4?crew(s,4):0)
const leftBehind=s=>s.path===4&&!s.done.includes(3)&&!has(s,'silk')?crew(s,4):0
const missing=s=>[1,2,6].reduce((n,i)=>n+(live(s,i)&&!s.done.includes(i)?added(s,i):0),0)
const playing=s=>s.phase==='play'
const weather=s=>s.plan.weather.find(e=>e.end>s.age)
const storm=s=>{const e=weather(s);return e&&e.at<=s.age?e.kind:''}
const countdown=s=>Math.max(0,here(s).clock*10-s.age)
const job=(s,i)=>s.jobs.find(v=>v.i===i)
const lamp=s=>!live(s,7)||s.done.includes(7)
const final=s=>s.delivered+1===here(s).loads
const usesRaft=s=>!!s.plan.deadline&&!s.done.includes(6)&&!s.drifted
const born=(s,i)=>s.done.includes(i)
const log=(s,fx,id=0)=>{s.fx=fx;s.fxAt=s.age;s.fxId++;s.fxSite=id}
function begin(seed,room=0,prev=null){
 const s={version,seed,room,plan:blueprint(seed,room),phase:'brief',age:0,total:prev?.total||0,retries:prev?.retries||0,
   genes:prev?.genes.slice()||[],history:prev?.history.map(x=>({...x}))||[],base:prev?.base||1,done:[],jobs:[],path:0,delivered:0,drifted:false,
   speedUntil:0,readyAt:0,calls:0,orders:0,recalls:0,choice:[],ending:'',fx:'',fxId:0,fxAt:-100,fxSite:0}
 return s
}
function pairing(s){
 const pool=traits.filter(k=>!has(s,k))
 if(s.seed===35&&s.room===0)return ['silk','jaw']
 const prefer=here(s).draft.filter(k=>pool.includes(k))
 const first=prefer.length?prefer[roll(s.seed,s.room,600)%prefer.length]:pool[0]
 const rest=pool.filter(k=>k!==first)
 return [first,rest[roll(s.seed,s.room,601)%rest.length]]
}
function reason(s,i){
 if(!playing(s)||!ids.includes(i)||!live(s,i))return 'absent'
 if(job(s,i))return 'recall'
 if(job(s,8)&&final(s))return 'leaving'
 if(i===4&&s.path===4)return s.jobs.some(j=>j.i>=6)?'onbridge':'release'
 if(born(s,i))return 'done'
 if(i===6&&s.drifted)return 'adrift'
 if(i===3&&(has(s,'silk')||s.path===5||job(s,5)))return 'safe'
 if((i===4||i===5)&&(s.path||job(s,9-i)))return 'other'
 if(i>=6&&!s.path)return 'route'
 if(i===8&&!lamp(s))return 'lamp'
 if(i===8&&final(s)&&s.jobs.length)return 'return'
 if(free(s)<crew(s,i))return 'short'
 return 'can'
}
function duration(s,i){
 const need=s.plan.work[i-1]+(i===5&&crew(s,5)+Number(has(s,'jaw'))<s.plan.crew[4]?34:0)
 return Math.max(20,Math.ceil(need*(i===5&&has(s,'jaw')?.64:i===8&&has(s,'lift')?.8:i===7&&has(s,'light')?.55:[1,2,6].includes(i)&&has(s,'scent')?.76:1)))
}
function dispatch(s,i){
 s.jobs.push({i,n:crew(s,i),progress:0,limit:duration(s,i)*10})
 s.orders++;log(s,'send',i)
}
function command(s,i){
 const why=reason(s,i)
 if(why==='recall'){s.jobs=s.jobs.filter(j=>j.i!==i);s.recalls++;log(s,'back',i);if(i===6&&s.age>=s.plan.deadline){s.drifted=true;log(s,'drift',6)}return true}
 if(why==='release'){s.done=s.done.filter(p=>p!==4);s.path=0;s.recalls++;log(s,'back',i);return true}
 if(why!=='can')return false
 if(i===8&&final(s)&&(leftBehind(s)||missing(s))){s.phase='risk';return true}
 dispatch(s,i);return true
}
function end(s){
 const leaving=leftBehind(s)
 s.history.push({room:s.room,base:s.base,count:amount(s)-leaving,joined:amount(s)-s.base,missed:missing(s),left:leaving,path:s.path,
    time:s.age,orders:s.orders,calls:s.calls,recalls:s.recalls,raft:s.done.includes(3),drifted:s.drifted})
 if(s.room===4){
    s.phase='win'
    s.ending=s.history.some(h=>h.left)?'guard':s.history.some(h=>h.missed)?'bud':'together'
 }else {s.phase='draft';s.choice=pairing(s)}
 log(s,'clear',8)
}
function complete(s,i){
 if(i===8){
    s.delivered++
    if(s.delivered===here(s).loads){end(s);return}
    log(s,'safe',8);return
 }
 s.done.push(i)
 if(routes.includes(i))s.path=i
 log(s,[1,2,6].includes(i)?'rescued':i===3?'leaf':i===7?'lamp':'open',i)
}
function rate(s,i){
 const active=s.speedUntil>s.age
 if(active)return has(s,'light')?22:18
 const type=storm(s)
 if(!type||has(s,'shell'))return 10
 if(type==='rain')return 5
 if(type==='tide'&&(i===4||i>=6&&s.path===4))return s.done.includes(3)||has(s,'silk')?7:0
 if(type==='wing'&&i!==5&&!(i>=6&&s.path===5))return 0
 return 10
}
function tick(s){
 if(!playing(s))return
 s.age++;s.total++
 if(usesRaft(s)&&s.age>=s.plan.deadline&&!job(s,6)){s.drifted=true;log(s,'drift',6)}
 for(const j of s.jobs)j.progress+=rate(s,j.i)
 const finished=s.jobs.filter(j=>j.progress>=j.limit)
 s.jobs=s.jobs.filter(j=>j.progress<j.limit)
 for(const j of finished)complete(s,j.i)
 if(playing(s)&&countdown(s)<=0){s.phase='failed';log(s,'lost')}
}
function step(s,act){
 if(s.phase==='brief'&&act==='go'){s.phase='play';return true}
 if(s.phase==='risk'&&(act==='stay'||act==='leave')){
   s.phase='play'
   if(act==='leave')dispatch(s,8)
   return true
 }
 if(s.phase==='failed'&&act==='retry'){
   const fresh=begin(s.seed,s.room,s);fresh.retries++;fresh.phase='play';Object.assign(s,fresh);return true
 }
 if(s.phase==='draft'&&s.choice.includes(act)){
   s.genes.push(act)
   const next=begin(s.seed,s.room+1,s);next.base=s.history.at(-1).count
   Object.assign(s,next);return true
 }
 if(!playing(s))return false
 if(act==='tick'){tick(s);return true}
 if(act==='rally'){
   if(s.readyAt>s.age)return false
   s.speedUntil=s.age+(has(s,'light')?80:54);s.readyAt=s.age+(has(s,'light')?163:207);s.calls++;log(s,'rally');return true
 }
 if(ids.includes(act))return command(s,act)
 return false
}
function recommended(s){
 if(!playing(s))return 0
 const possible=i=>reason(s,i)==='can'
 const underway=i=>!!job(s,i)
 if(usesRaft(s)&&s.plan.deadline-s.age<190&&possible(6))return 6
 for(const i of [1,2])if(possible(i))return i
 if(!s.path&&!underway(4)&&!underway(5)){
   if(possible(5)&&(amount(s)-crew(s,4)<crew(s,8)||(s.plan.deep||has(s,'jaw'))&&!has(s,'silk')))return 5
   if(possible(4))return 4
 }
 if(possible(6))return 6
 if(possible(7))return 7
 if((s.path===4||underway(4))&&possible(3))return 3
 if(possible(8))return 8
 if(s.path===4&&!s.jobs.length&&free(s)<crew(s,8))return 4
 return 0
}
function valid(s){
 try{
   if(!s||s.version!==version||!isInt(s.seed,1,4294967295)||!isInt(s.room,0,4))return false
   const plan=blueprint(s.seed,s.room),b=here(s)
   if(JSON.stringify(s.plan)!==JSON.stringify(plan)||!isInt(s.age,0,b.clock*10)||!isInt(s.total,s.age)||!isInt(s.retries))return false
   const subset=(arr,pool)=>Array.isArray(arr)&&arr.every(v=>pool.includes(v))&&new Set(arr).size===arr.length
   if(!subset(s.genes,traits)||s.genes.length!==s.room||!subset(s.done,ids.slice(0,7))||s.done.some(i=>!live(s,i))||!subset(s.choice,traits))return false
   if(!['brief','play','risk','failed','draft','win'].includes(s.phase)||!Array.isArray(s.jobs)||!Array.isArray(s.history)||typeof s.drifted!=='boolean')return false
   const ended=s.phase==='draft'||s.phase==='win'
   if(s.history.length!==s.room+Number(ended)||!isInt(s.delivered,0,b.loads)||ended!==(s.delivered===b.loads))return false
   let start=1
   for(const [i,row] of s.history.entries()){
     if(row.room!==i||row.base!==start||![4,5].includes(row.path)||!isInt(row.time,1,levels[i].clock*10)||
        !isInt(row.joined,0,4)||!isInt(row.missed,0,4)||!isInt(row.left,0,5)||!isInt(row.count,1,20)||
        row.joined+row.missed!==levels[i].join.reduce((a,x)=>a+x,0)||row.count!==start+row.joined-row.left||
        !['calls','orders','recalls'].every(k=>isInt(row[k]))||typeof row.raft!=='boolean'||typeof row.drifted!=='boolean')return false
     if(i<s.room)start=row.count
   }
   if(s.base!==start||s.history.slice(0,s.room).reduce((n,v)=>n+v.time,0)+s.age>s.total)return false
   if(![0,4,5].includes(s.path)||routes.some(i=>(s.path===i)!==born(s,i))||s.drifted&&(!plan.deadline||s.age<plan.deadline||born(s,6)))return false
   if(!subset(s.jobs.map(j=>j.i),ids)||free(s)<0||s.path&&routes.some(i=>job(s,i))||job(s,4)&&job(s,5))return false
   for(const j of s.jobs){
     if(!live(s,j.i)||born(s,j.i)||j.n!==crew(s,j.i)||!isInt(j.limit,1,4000)||!isInt(j.progress,0,j.limit-1)||
       j.i>=6&&!s.path||j.i===6&&s.drifted||j.i===8&&(!lamp(s)||final(s)&&s.jobs.length>1))return false
     const ref={...s,jobs:[]};dispatch(ref,j.i)
     if(j.limit!==ref.jobs[0].limit)return false
   }
   if(!['readyAt','speedUntil','calls','orders','recalls','fxId'].every(k=>isInt(s[k]))||s.readyAt>s.age+207||s.speedUntil>s.age+80||!isInt(s.fxSite,0,8)||!isInt(s.fxAt,-100,s.age)||typeof s.fx!=='string')return false
   if(s.phase==='draft'&&(s.room===4||pairing(s).join()!==s.choice.join())||s.phase!=='draft'&&s.choice.length)return false
   if(s.phase==='brief'&&(s.age||s.done.length||s.jobs.length||s.calls))return false
   if(s.phase==='risk'&&(reason({...s,phase:'play'},8)!=='can'||!final(s)||!(missing(s)||leftBehind(s))))return false
   if((s.phase==='failed')!==(countdown(s)===0&&!ended)||ended&&(!s.path||!lamp(s)||s.jobs.length))return false
   if(s.phase==='win'&&(s.room!==4||!['guard','together','bud'].includes(s.ending)))return false
   return true
 }catch{return false}
}
root.Colony={levels,version,begin,duration,step,tick,reason,recommended,crew,added,amount,free,missing,leftBehind,job,final,weather,storm,rate,countdown,usesRaft,has,traits,live,ids,valid,here,lamp}
})(globalThis)
