// Pure deterministic expansion. All clocks use 1/8 s ticks. Map stamps, items, lamps and
// gates keep the original expedition's settlement rules, even for remote interactions.
;(function(root){
const V=root.Crossing,M=root.Migration
const bases=['frogDNA','poolDNA','ravenDNA','groveDNA','tabbyDNA']
const blends=['slinger','raftTown','skyPair','tigerShell']
const looks=['glassCoil','novaCoil','gearCoil']
const sprite=[...bases,...blends,...looks]
const events=['acid','caravanWay','fruitRoll','shopCall','metro','catWake']
const badges=['pureRun','unbroken','sealedFour','geneFive','foundVault','dailyWin']
const days=['quickRegen','shortClock','nightRain','glassHeart','powerGarden','shyCat','brightDew']
const version='sym-25'
function dailyKey(seed){
 // Use the Beijing calendar date already captured as YYYYMMDD, including month boundaries.
 const d=Math.floor(Date.UTC(Math.floor(seed/10000),Math.floor(seed/100)%100-1,seed%100)/86400000)
 return days[((d+Math.floor(d/7))%7+7)%7]
}
const uniq=(a,id)=>a.includes(id)?a:[...a,id]
const flag=(s,k)=>{s.sym.seen=uniq(s.sym.seen,k)}
const validId=id=>Number.isInteger(id)&&id>=0&&id<121
const inUse=s=>s.sym&&s.shell<0?s.sym.active:''
const idOf=(s,id=inUse(s))=>{
 if(id===bases[0]&&s.form==='spring')return blends[0]
 if(id===bases[2]&&s.form==='wing')return blends[2]
 if(id===bases[3]&&s.sym.owned.includes(bases[1]))return blends[1]
 if(id===bases[4]&&(s.shellType==='giant'||s.sym.owned.includes(bases[3])))return blends[3]
 return id
}
const donor=s=>bases[s.field?.z]
function line(seed,z){
 // A seeded shuffle gives five distinct scenes per night without changing fork fairness.
 let a=events.slice(),n=(seed^0x91ac33)>>>0
 for(let i=a.length-1;i>0;i--){
   n=(Math.imul(n,1664525)+1013904223)>>>0
   const j=(n>>>7)%(i+1)
   ;[a[j],a[i]]=[a[i],a[j]]
 }
 return a[z]
}
function boot(s,carry,day=false){
 const old=carry?.sym
 const rule=old?old.rule:day?dailyKey(s.seed):''
 const z=s.field?.z
 const job=s.field?{id:line(s.seed,z),state:'waiting',trigger:3+((s.seed>>>z*3)%5),left:0,goal:-1,spots:[],roll:((s.seed>>>z)+z)%3}:null
 s.sym={version,rule,owned:old?.owned.slice()||[],active:old?.active||'',seen:old?.seen.slice()||[],uses:old?.uses||0,
   successes:old?.successes||0,hits:old?.hits||0,trail:[],timer:0,nap:0,echo:null,job,beam:-1,slow:0}
 if(s.field){
   s.phase='splice'
   if(rule==='shortClock')s.left=Math.max(480,s.left-480)
   if(rule==='glassHeart')s.hp=Math.max(1,s.hp-1)
   if(rule==='nightRain')s.event='rain'
   if(rule==='powerGarden')s.shield=Math.max(s.shield,96)
   if(rule==='shyCat'&&z===4)gain(s,80)
 }
 if(idOf(s))flag(s,idOf(s))
 return s
}
function start(seed,fast=false,day=false){
 const s=V.depart(seed,day||fast),phase=s.phase
 boot(s,null,day);s.phase=phase;return s
}
function signal(s,fx,note=fx){
 s.fx=fx;s.fxAt=s.age;s.note=note;s.noteAt=s.age;s.effect++
}
function setActive(s,k){
 const b=s.sym
 b.active=k;b.echo=null;b.beam=-1
 if(k){flag(s,k);flag(s,idOf(s))}
 signal(s,'burstGene',k?'bodyOn':'bodyOff')
}
function gain(s,n){s.left=Math.max(1,Math.min(4000,s.left+n))}
function grant(s,seconds){s.shield=Math.max(s.shield,seconds*8)}
function nearby(s,from,r,allowed){
 return s.map.map((c,p)=>p).filter(p=>V.distance(p,from)<=r&&allowed(s.map[p],p)).sort((x,y)=>V.distance(x,from)-V.distance(y,from)||x-y)
}
function collectable(s,k){
 return 'QDr+cT'.includes(k)||k===String(s.next)||k==='f'&&s.carry<(V.has(s,'tank')?3:2)
}
function pull(s,from,r,light){
 const list=nearby(s,from,r,c=>collectable(s,c)&&(light||!'T123'.includes(c)))
 const rank=c=>c==='Q'?0:c==='D'?1:'T123'.includes(c)?2:c==='+'?4:3
 return list.sort((x,y)=>rank(s.map[x])-rank(s.map[y]))[0]??-1
}
function glideTo(s,cat){
 let p=s.pos,land=-1
 for(let i=1;i<= (cat?3:6);i++){
   p=V.at(p,s.dir)
   if(p<0)break
   const ch=s.map[p]
   if(!cat){
     if('_-v'.includes(ch))continue
     return i>1&&V.ground(s,ch)?p:-1
   }
   if('HK-%ABv'.includes(ch)&&!V.ground(s,ch))break
   if(i>=2&&V.ground(s,ch))land=p
 }
 return land
}
function plan(s){
 const b=s.sym,id=idOf(s)
 if(!id)return {ok:false,reason:s.shell>=0?'backShell':'selectGene'}
 if(b.nap||b.timer)return {ok:false,reason:'restGene',time:Math.max(b.timer,b.nap)}
 if(b.echo)return {ok:false,reason:'twinWalking'}
 const target=id===bases[0]||id===blends[0]?pull(s,s.pos,id===blends[0]?5:3,id===blends[0]):
   id===bases[1]?glideTo(s,false):[bases[4],blends[3]].includes(id)?glideTo(s,true):s.pos
 return {ok:target>=0,to:target,id,reason:target>=0?'':id===bases[1]?'faceWater':id===bases[0]||id===blends[0]?'noParcel':'faceLeap'}
}
function paintGarden(s,big){
 s.map=s.map.map((c,p)=>{
   if(c==='v'&&(big||(p%11<5)===(s.pos%11<5)))return 'l'
   if(c==='_'&&V.distance(p,s.pos)<=(big?5:2))return 'l'
   if('!Xi'.includes(c)&&V.distance(p,s.pos)<=(big?4:1))return '.'
   return c
 })
 grant(s,big?8:3)
}
function use(s){
 const a=plan(s),b=s.sym
 if(!a.ok){signal(s,'no',a.reason);return}
 const id=a.id,big=blends.includes(id)
 b.beam=a.to;b.timer=b.rule==='quickRegen'?16:32;b.uses++
 if([bases[0],blends[0]].includes(id)){
   V.remote(s,a.to);signal(s,'tongueGrab','drawnIn')
 }else if(id===bases[1]){
   V.travel(s,a.to,'swim')
 }else if([bases[2],blends[2]].includes(id)){
   b.echo={pos:s.pos,n:big?10:7,wing:big}
   signal(s,'double','twinStart')
 }else if([bases[3],blends[1]].includes(id)){
   paintGarden(s,big);signal(s,'green','rootsUp')
 }else{
   b.nap=b.rule==='shyCat'?64:44
   if(big)grant(s,5)
   V.travel(s,a.to,'pounce')
 }
}
function afterMove(s,from,dir){
 const b=s.sym
 b.trail=[from,...b.trail].slice(0,7)
 if(b.active===bases[1]&&s.dir!==dir)gain(s,-2)
 if(inUse(s)===bases[3]&&'!Xi'.includes(s.map[from]))s.map[from]='.'
 if(b.echo){
   const e={...b.echo},dx=from%11-s.pos%11,dy=Math.floor(from/11)-Math.floor(s.pos/11)
   let x=e.pos%11+dx,y=Math.floor(e.pos/11)+dy
   if(x>=0&&x<11&&y>=0&&y<11&&(e.wing||V.ground(s,s.map[x+y*11])))e.pos=x+y*11
   const p=pull(s,e.pos,e.wing?1:0,true)
   if(p>=0&&s.phase==='move'){V.remote(s,p);b.beam=p;signal(s,'twinLight','twinFound')}
   b.echo=--e.n?e:null
 }
}
function tick(s){
 const b=s.sym
 for(const k of ['timer','nap','slow'])if(b[k])b[k]--
}
function solveJob(s,fx='jobWon'){
 const b=s.sym,j=b.job
 if(j.state==='won')return
 j.state='won';b.successes++;gain(s,120)
 if(j.id==='metro'){flag(s,'foundVault');grant(s,8)}
 signal(s,'reward',fx)
}
function offer(s){
 const b=s.sym,j=b.job
 if(!j||s.phase!=='move')return
 if(j.state==='waiting'&&(s.steps>=j.trigger||s.age>=120)){
    j.state='open'
    if(!s.note)signal(s,'news','heard')
 }
 if(j.state!=='active')return
 if(j.id==='acid'&&(s.pos===j.goal||s.shield||inUse(s)===bases[3]||V.protectedSpore(s)))solveJob(s,'safeRain')
 if(j.id==='shopCall'&&s.pos===j.goal)solveJob(s,'parcelHome')
}
function timeJob(s){
 const j=s.sym.job
 if(!j||j.state!=='active'||!j.left)return
 j.left--
 if(!j.left){
   if(j.id==='acid')gain(s,-32)
   j.state='late';signal(s,'missed',j.id==='acid'?'wet':'eventOver')
 }
}
const metroMaps=[
 ['S..#','.#K.','..#.','#..E'],
 ['S#..','..#.','#K..','..#E'],
 ['S...','.##K','.#..','...E']
]
function vault(s,id){
 const j=s.sym.job
 if(id==='quitCave'){j.state='late';s.phase='move';signal(s,'missed','metroLeave');return}
 const p=j.index,d=V.ids.indexOf(id),dest=p+[-4,1,4,-1][d]
 if(d<0||dest<0||dest>15||Math.abs(dest%4-p%4)>1||metroMaps[j.roll][dest>>2][dest%4]==='#')return
 j.index=dest;j.moves--
 const tile=metroMaps[j.roll][dest>>2][dest%4]
 if(tile==='K')j.key=true
 if(tile==='E'&&j.key){s.phase='move';solveJob(s,'metroFound');return}
 if(!j.moves){j.state='late';s.phase='move';signal(s,'missed','eventOver')}
}
function scene(s,id){
 const b=s.sym,j=b.job
 s.phase='move'
 if(id==='decline'){j.state='passed';signal(s,'pass','passSignal');return}
 j.state='active'
 const near=nearby(s,s.pos,24,(k,p)=>p!==s.pos&&k==='.')
 // Shelter and shop targets always lie within four plain walking steps, even with blocked banks.
 const exits=[s.pos],steps=new Map([[s.pos,0]])
 for(const p of exits)for(let d=0;d<4;d++){
    const q=V.at(p,d)
    if(q>=0&&steps.get(p)<4&&!steps.has(q)&&V.ground(s,s.map[q])&&!'i!XEKHO'.includes(s.map[q])){
       exits.push(q);steps.set(q,steps.get(p)+1)
    }
 }
 const target=near.filter(p=>steps.has(p)&&steps.get(p)>=2)
 const place=target[j.roll%target.length]??near.find(p=>steps.has(p))??s.pos
 if(j.id==='acid'){j.goal=place;j.left=120;signal(s,'cloud','hideRain')}
 if(j.id==='shopCall'){j.goal=place;signal(s,'cloud','dropShop')}
 if(j.id==='caravanWay'){
    const end=near.at(-1)
    if(end==null){solveJob(s);return}
    const origin='HK~i'.includes(s.map[s.pos])?(near.find(p=>steps.has(p))??s.field.pads[0]):s.pos
    j.spots=[origin,end];signal(s,'cloud','passage')
 }
 if(j.id==='fruitRoll'){
   if(j.roll===0){s.hp=V.maxHP(s);gain(s,-64)}
   if(j.roll===1){gain(s,160);if(s.hp>1){s.hp--;b.hits++}}
   if(j.roll===2){grant(s,16);b.slow=64}
   b.successes++;j.state='won';signal(s,'reward','fruit'+j.roll)
 }
 if(j.id==='metro'){s.phase='vault';j.moves=9;j.index=0;j.key=false}
 if(j.id==='catWake'){
   j.spots=[target[0]??near[0]??s.pos,near.at(-1)??s.pos];j.left=96
   signal(s,'cloud','catRoad')
 }
 offer(s)
}
function jumpTarget(s){
 const j=s.sym?.job
 if(!j||!['active','won'].includes(j.state))return -1
 if(j.id==='catWake'&&j.state==='won'&&validId(j.back))return j.back
 if(j.id==='catWake'&&j.state==='active')return j.spots[Math.floor((96-j.left)/16)%2]
 if(j.id==='caravanWay'){
    const i=j.spots.indexOf(s.pos)
    return i<0?-1:j.spots[1-i]
 }
 return -1
}
function listen(s){
 const j=s.sym.job
 if(j?.state==='open'){s.phase='omen';return}
 const target=jumpTarget(s)
 if(target>=0&&s.shell<0){
   const returning=j.id==='catWake'&&j.state==='won'
   if(j.id==='catWake'&&!returning){
      // A timed landing may be behind a closed gate. Keep one guaranteed ride home.
      const terrain=s.map[s.pos]
      j.back='HK'.includes(terrain)?s.field.pads.find(p=>p>=77&&p%11===s.pos%11):
        terrain==='~'||terrain==='i'?s.sym.trail.find(p=>V.ground(s,s.map[p])&&!'~iHK'.includes(s.map[p]))??s.field.pads[0]:s.pos
   }
   V.travel(s,target,'warp')
   if(returning){delete j.back;signal(s,'warp','rideHome')}
   else if(j.state!=='won')solveJob(s,j.id==='catWake'?'catLift':'shortcut')
   return
 }
 signal(s,'no',s.shell>=0?'backShell':j?.state==='active'?'seekMark':'notReady')
}
function earn(s){
 const b=s.sym
 if(!b.owned.length)flag(s,'pureRun')
 if(!s.deaths&&!b.hits)flag(s,'unbroken')
 if(s.trek.marks.filter(Boolean).length===4)flag(s,'sealedFour')
 if(b.owned.length===5)flag(s,'geneFive')
 if(b.rule)flag(s,'dailyWin')
}
function valid(s){
 const b=s.sym
 if(!b||b.version!==version||!Array.isArray(b.owned)||!b.owned.every(id=>bases.includes(id))||b.owned.length!==new Set(b.owned).size)return false
 if(b.active!==''&&!b.owned.includes(b.active)||b.rule!==''&&(b.rule!==dailyKey(s.seed)||!s.trek.fast))return false
 if(!Array.isArray(b.seen)||!b.seen.every(k=>[...sprite,...badges].includes(k))||!Array.isArray(b.trail)||!b.trail.every(validId))return false
 if(!['hits','uses','successes','slow','timer','nap'].every(k=>Number.isInteger(b[k])&&b[k]>=0))return false
 if(b.echo&&(!validId(b.echo.pos)||!Number.isInteger(b.echo.n)||b.echo.n<1||b.echo.n>10))return false
 const j=b.job
 if(!s.field)return j===null&&!['splice','vault','omen'].includes(s.phase)
 if(j&&(!Number.isInteger(j.trigger)||j.trigger<3||j.trigger>7||!Number.isInteger(j.left)||j.left<0||j.left>120))return false
 if(!j||j.id!==line(s.seed,s.field.z)||!['waiting','open','active','passed','won','late'].includes(j.state)||!Array.isArray(j.spots)||!j.spots.every(p=>validId(p)&&!'-v%#_AB*'.includes(s.map[p]))||![0,1,2].includes(j.roll))return false
 if(s.phase==='splice'&&b.owned.includes(donor(s))||s.phase==='omen'&&j.state!=='open')return false
 if(s.phase==='vault'&&!(j.id==='metro'&&j.state==='active'&&Number.isInteger(j.index)&&j.index>=0&&j.index<16&&Number.isInteger(j.moves)&&j.moves>0&&j.moves<=9))return false
 if(j.back!=null&&(!(j.id==='catWake'&&j.state==='won')||!validId(j.back)||'-v%#_AB*HK~i'.includes(s.map[j.back])))return false
 if(j.state==='active'&&['acid','shopCall'].includes(j.id)&&!validId(j.goal))return false
 if(['active','won'].includes(j.state)&&['caravanWay','catWake'].includes(j.id)&&j.spots.length!==2)return false
 return true
}
const plain=V.step,legal=V.actions
function actions(s){
 if(!s.sym||s.status!=='playing')return legal(s)
 switch(s.phase){
 case 'splice':return ['inherit','passGene']
 case 'omen':return ['accept','decline']
 case 'vault':return [...V.ids,'quitCave']
 case 'move':return [...legal(s),'ability','listen','neutral',...s.sym.owned]
 default:return legal(s)
 }
}
function step(s,id){
 if(!s.sym)return plain(s,id)
 if(s.status!=='playing'||id!=='wait'&&!actions(s).includes(id)||id==='wait'&&s.phase!=='move')return
 const b=s.sym={...s.sym,job:s.sym.job?{...s.sym.job}:null}
 const pos=s.pos,dir=s.dir,phase=s.phase,hp=s.hp,drops=s.drops
 if(phase==='splice'){
   s.phase='move'
   if(id==='inherit'){b.owned=uniq(b.owned,donor(s));setActive(s,donor(s))}
   else{gain(s,120);signal(s,'reward','refused')}
   return
 }
 if(phase==='omen'){scene(s,id);return}
 if(phase==='vault'){vault(s,id);return}
 if(phase!=='move'){plain(s,id);if(s.ending)earn(s);return}
 if(id==='ability')use(s)
 else if(id==='listen')listen(s)
 else if(id==='neutral'||bases.includes(id))setActive(s,id==='neutral'?'':id)
 else{
   plain(s,id)
   if(id==='wait'){tick(s);if(s.phase==='move')timeJob(s)}
 }
 if(s.phase==='move'&&id!=='wait'&&s.pos!==pos)afterMove(s,pos,dir)
 if(idOf(s))flag(s,idOf(s))
 if(s.drops>drops&&b.rule==='brightDew')gain(s,(s.drops-drops)*32)
 if(s.hp<hp)b.hits++
 offer(s)
}
const pace=(s,turn)=>s.sym?(inUse(s)===bases[0]?1.35:turn&&inUse(s)===bases[1]?1.25:1)*(s.sym.slow?1.4:1):1
V.actions=actions;V.step=step;V.ascend=start
root.Symbiosis={version,bases,blends,looks,sprite,events,badges,days,dailyKey,metroMaps,line,idOf,donor,boot,start,valid,plan,pace,jumpTarget}
})(typeof window==='undefined'?globalThis:window)
