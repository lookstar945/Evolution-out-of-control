// Deterministic, immutable turns. Persist only the seed and validated inputs.
globalThis.makeRelay=()=>{
 const stops=globalThis.SkyStops,roles='WPAL',dirs=[-9,1,9,-1],heroes=[0,1,2,3]
 const distance=(p,q)=>Math.abs(p%9-q%9)+Math.abs(Math.floor(p/9)-Math.floor(q/9))
 const valid=n=>Number.isSafeInteger(n)&&n>0&&n<=4294967295
 const count=m=>heroes.filter(h=>m&(1<<h)).length
 const pos=(s,c)=>s.board.indexOf(c)
 const missing=s=>heroes.filter(i=>pos(s,roles[i])>=0&&!(s.on&(1<<i)))
 const party=s=>heroes.slice(0,s.size)
 const choices=s=>s.room===3?['wind','root']:s.room===7?['bell','pipe']:s.room===11?['wings','dew']:[]
 const ready=s=>s.keyed&&!missing(s).length&&count(s.held)>=s.need&&s.at[s.owner]===pos(s,'H')
 const capacity=s=>s.path==='root'?10:7
 const range=s=>s.path==='wind'?5:3
 const canPass=(s,h)=>h>=0&&h<s.size&&h!==s.owner&&distance(s.at[h],s.at[s.owner])<=range(s)
 // One paired throw per stop. Pair identity is independent of direction.
 const pairOf=(s,h)=>''+Math.min(h,s.owner)+Math.max(h,s.owner)
 const span=(s,h)=>pairOf(s,h)==='23'?16:range(s)+2
 const canLink=(s,h)=>s.phase==='play'&&s.room>0&&!s.combo&&left(s)>0&&h>=0&&h<s.size&&h!==s.owner&&distance(s.at[h],s.at[s.owner])<=span(s,h)
 const linked=(s,id)=>{
   const board=s.board
   if(id==='01')return {...s,power:s.power+2,lily:Array.from(board,(_,p)=>p).filter(p=>board[p]==='~')}
   if(id==='02')return {...s,board:Array.from(board,(t,p)=>interior(p)&&t==='-'?'+':t).join('')}
   if(id==='03')return {...s,power:s.power+4,budget:s.budget+5}
   if(id==='12')return {...s,board:Array.from(board,(t,p)=>interior(p)&&'#X'.includes(t)?'.':t).join('')}
   if(id==='13')return {...s,board:board.replaceAll('!','.')}
   return {...s,jar:true,budget:s.budget+(!s.jar&&s.weather===2?3:0)}
 }
 const interior=p=>p>8&&p<72&&p%9>0&&p%9<8
 // Separate random stream. No reroll on retry, undo, opening a sheet or loading a save.
 const oldGuests=['cat','dragon','pup','house','moth','cap']
 const visitors=[...oldGuests,'frog','bath','raven','turtle']
 function guests(seed){
   let x=Math.imul(seed^0xdab52317,0x9e3779b1)>>>0
   function roll(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}
   const days=[1,3,5+roll(2),8+roll(2),11,13+roll(2)]
   // Keep route 42 replayable. Route 43 introduces all four new visitors.
   const deck=seed===42?[...oldGuests]:[...visitors]
   for(let i=deck.length-1;i>0;i--){const j=roll(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
   if(seed===42){const i=deck.indexOf('cat');[deck[i],deck[0]]=[deck[0],deck[i]]}
   if(seed===43)return Object.fromEntries(days.map((d,i)=>[d,['cat','frog','bath','raven','dragon','turtle'][i]]))
   // The two-member tutorial has a single target. A new guest joins at stop 4.
   if(!oldGuests.includes(deck[0])){
     const j=deck.findIndex(x=>oldGuests.includes(x));[deck[0],deck[j]]=[deck[j],deck[0]]
   }
   if(seed!==42&&oldGuests.includes(deck[1])){
     const j=deck.findIndex(x=>!oldGuests.includes(x));[deck[1],deck[j]]=[deck[j],deck[1]]
   }
   return Object.fromEntries(days.map((d,i)=>[d,deck[i]]))
 }
 const won=s=>s.visit?.status==='won'
 const depart=s=>won(s)&&s.keyed&&count(s.held)>=s.need&&s.at[s.owner]===s.visit.p
 const helper=s=>{const todo=missing(s);return todo.length>1?todo.at(-1):-1}
 const flowerPath=s=>s.visit?.status==='sugar'
 const flowers=s=>[...new Set(s.done.map(d=>d.bloom).filter(k=>Number.isInteger(k)))]
 const arrived=(s,thrown,mover)=>{
   const {p,q,friend,lead}=s.visit,here=party(s).filter(h=>s.at[h]===p)
   switch(s.guest){
     case 'frog':return lead!==undefined&&mover===lead&&here.includes(lead)
     case 'bath':return here.length>0&&party(s).some(h=>s.at[h]===q)
     case 'raven':return thrown&&s.at[thrown.from]===q&&here.includes(s.owner)
     case 'turtle':return thrown&&lead===s.owner&&here.includes(lead)
     case 'cat':return here.includes(s.owner)
     case 'dragon':return here.some(h=>h!==s.owner)
     case 'pup':return here.includes(friend)
     case 'house':return here.length>=2
     case 'moth':return thrown&&here.includes(s.owner)
     case 'cap':return thrown&&here.includes(thrown.from)
   }
 }
 // Generate a reachable site with a witness (also used for the optional, bounded hint).
 // Never assume that the seed or the energy is still where the stop began.
 function invite(s){
   if(!s.guest||s.phase!=='play'||(s.visit&&s.visit.status!=='live'))return null
   const team=party(s),pathsBy=team.map(h=>paths(s,h)),a=s.owner,kind=s.guest,v=s.visit
   const second=v?.lead!==undefined
   const rest=s.visit?s.visit.until-s.spent:left(s)
   const walk=(h,p)=>s.at[h]===p?[]:[h+':'+p]
   const len=(h,p)=>pathsBy[h][p]?.length??Infinity
   let best=null
   function offer(p,friend,moves,plan,q){
     if(!moves||moves>rest||moves>left(s)||!Number.isFinite(moves))return
     if(s.visit&&kind==='pup'&&friend!==s.visit.friend)return
     // Favour short but non-trivial detours, with a stable tiebreak per route.
     const rank=s.visit?moves:2*Math.max(0,4-distance(p,pos(s,'F')))+Math.abs(moves-(['house','bath','raven','turtle'].includes(kind)?6:kind==='dragon'||kind==='frog'?4:3))+
       ((Math.imul(p+19*friend+7,s.seed^0x65af41db)>>>20)/4096)
     if(best&&best.rank<=rank)return
     best={p,q,friend,rank,moves,plan,until:s.visit?.until??s.spent+Math.min(left(s),moves+2)}
   }
   const empty=p=>s.board[p]==='.'&&!team.some(h=>s.at[h]===p)
   // Two marked locations. q comes first. A witness uses only tiles that
   // are open now, so moving the first partner cannot close the second leg.
   if(['bath','raven','frog'].includes(kind)){
     if(kind==='frog'&&second){
       const h=v.lead
       if(len(h,v.p)<=limit(s,h))offer(v.p,h,len(h,v.p),walk(h,v.p),v.q)
       return best
     }
     for(let q=0;q<81;q++){
       if(v?q!==v.q:!empty(q))continue
       for(const h of kind==='raven'?[a]:team){
         const n=len(h,q)
         if(n>limit(s,h))continue
         if(kind==='frog'){
           for(const d of dirs){
             const p=neighbor(s,h,q,d)
             if(p<0||(v?v.p!==p:!empty(p))||n+1>limit(s,h))continue
             offer(p,h,n+1,[...walk(h,q),h+':'+p],q)
           }
           continue
         }
         for(const j of team)if(j!==h){
           pathsBy[j].forEach((r,p)=>{
             const d=distance(p,q)
             if(!d||r.length>limit(s,j)||(v?v.p!==p:!empty(p)))return
             if(kind==='bath'&&d===1)offer(p,h,n+r.length,[...walk(h,q),...walk(j,p)],q)
             if(kind==='raven'&&d>=2&&d<=range(s))
               offer(p,h,n+r.length+1,[...walk(h,q),...walk(j,p),'p'+j],q)
           })
         }
       }
     }
     return best
   }
   for(let p=0;p<81;p++){
     if(v?v.p!==p:!empty(p))continue
     for(const h of team){
       const n=len(h,p)
       if(n>limit(s,h))continue
       if(kind==='house'){
         for(const j of team)if(j<h&&len(j,p)<=limit(s,j))
           offer(p,h,n+len(j,p),[...walk(h,p),...walk(j,p)])
       }else if(kind==='moth'||kind==='cap'||kind==='turtle'){
         const outgoing=kind==='cap'||kind==='turtle'&&!second
         if(outgoing!==(h===a)||kind==='turtle'&&second&&h!==v.lead)continue
         for(const j of team)if(outgoing?j!==a:j===a){
           pathsBy[j].forEach((r,q)=>{
             if(distance(p,q)>range(s)||r.length>limit(s,j))return
             const to=outgoing?j:h
             const back=kind==='turtle'&&outgoing?['p'+a]:[]
             offer(p,h,n+r.length+1+back.length,[...walk(h,p),...walk(j,q),'p'+to,...back])
           })
         }
       }else if(kind==='pup'||(kind==='cat'?h===a:h!==a)){
         offer(p,h,n,walk(h,p))
       }
     }
   }
   return best
 }
 const stats=s=>({flowers:flowers(s).length,stamps:s.done.filter(d=>d.stamp).length,shortcuts:s.done.filter(d=>d.shortcut).length,
   combos:s.done.filter(d=>d.combo).length})
 const total=s=>s.done.reduce((a,b)=>a+b.spent,0)
 const jars=s=>s.done.filter(d=>d.jar).length
 const score=s=>({...stats(s),seed:s.seed,steps:total(s),jars:jars(s),retries:s.retries,path:s.path,gift:s.gift,trait:s.trait,
   passes:s.done.reduce((a,b)=>a+b.passes,0),ending:jars(s)===16?'dawn':jars(s)>=10?'street':'bud'})
 function create(seed,room=0,path='',gift='',done=[],retries=0,trait=''){
   if(!valid(seed))throw Error('seed')
   const base=stops[room],pattern=base.map.join(''),owner=done.at(-1)?.owner??base.lead
   let r=(Math.imul(seed,0x9e3779b1)+Math.imul(room,0x85ebca6b))>>>0
   function rng(){r^=r<<13;r^=r>>>17;r^=r<<5;return r>>>0}
   const opt=[rng()%4,rng()%2,rng()%3],fv=(seed===40||seed===41||seed===42||seed===43)?0:opt[0]
   const flip=p=>(fv&1?8-p%9:p%9)+9*(fv&2?8-Math.floor(p/9):Math.floor(p/9))
   const jarSite=seed===40||seed===41||seed===42||seed===43||opt[1]===0?'a':'b'
   const map={'^':path==='wind'?'.':'-','v':path==='root'?'.':'-',':':gift==='pipe'?'.':'-',
     a:jarSite==='a'?'F':'.',b:jarSite==='b'?'F':'.'}
   const board=Array.from(pattern,(_,p)=>{
     const t=pattern[flip(p)]
     return /[0123]/.test(t)?'.':map[t]??t
   }).join('')
   const weather=room>=4?opt[2]:0
   const pair=base.pair||null,size=room<2?2:room===2?3:4
   const s={seed,room,path,gift,trait,done,retries,board,owner,weather,phase:'play',size,pair,keyed:!pair,
     at:heroes.map(i=>flip(pattern.indexOf(String(i)))),on:0,lily:[],jar:false,held:1<<owner,
     need:room<4?2:room<12?3:4,passes:0,spent:0,stack:[],budget:base.budget+(room?5:0)+(gift==='bell'?4:0)}
   const dewBoost=Number.isInteger(done.at(-1)?.bloom)?3:0
   return {...s,dewBoost,power:capacity(s)+dewBoost,guest:guests(seed)[room]||'',visit:null,combo:''}
 }
 function open(s,h,p){
   const t=s.board[p]
   if(!t||t==='#'||t==='-')return false
   if(t==='K')return s.keyed||h===s.pair[0]
   const i=roles.indexOf(t)
   if(i>=0&&!s.keyed&&i===s.pair[1])return false
   if(i>=0)return h===i||!!(s.on&(1<<i))
   if(t==='~')return h===0||s.lily.includes(p)
   if(t==='X')return !!(s.on&2)
   if(t==='=')return s.combo==='02'||!!(s.on&4)
   if(t==='!')return h===3||!!(s.on&8)
   return true
 }
 function neighbor(s,h,p,d){
   let q=p+d
   if(distance(p,q)!==1)return -1
   if((h===1||s.trait==='wings'||s.combo==='13')&&s.board[q]==='-')q+=d
   return distance(q-d,q)===1&&open(s,h,q)?q:-1
 }
 function paths(s,h){
   if(h<0||h>=s.size)return []
   const paths=[],q=[s.at[h]]
   paths[q[0]]=[]
   for(let i=0;i<q.length;i++){
     const p=q[i],out=dirs.map(d=>neighbor(s,h,p,d))
     if(flowerPath(s)){
       if(p===pos(s,'F'))out.push(pos(s,'H'))
       if(p===pos(s,'H'))out.push(pos(s,'F'))
     }
     if(won(s)){
       if(p===s.visit.p)out.push(pos(s,'F'))
       if(p===pos(s,'F'))out.push(s.visit.p)
     }
     if(s.board[p]==='o'&&(h===3||s.gift==='pipe'||s.combo==='13')){
       out.push(p===pos(s,'o')?s.board.lastIndexOf('o'):pos(s,'o'))
     }
     for(const t of out)if(t>=0&&!paths[t]){
       paths[t]=[...paths[p],t];q.push(t)
     }
   }
   return paths
 }
 const left=s=>s.budget-s.spent
 const limit=(s,h)=>Math.min(h===s.owner?s.power:Infinity,left(s))
 function settle(s,thrown=null,mover=-1){
   if(s.visit?.status==='live'){
     let lead=s.visit.lead
     if(lead===undefined){
       if(s.guest==='frog'&&mover>=0&&s.at[mover]===s.visit.q)lead=mover
       if(s.guest==='turtle'&&thrown&&s.at[thrown.from]===s.visit.p)lead=thrown.from
       if(lead!==undefined)s={...s,visit:{...s.visit,lead}}
     }
     const status=s.spent<=s.visit.until&&arrived(s,thrown,mover)?'won':s.spent>=s.visit.until?'missed':'live'
     if(status!=='live')s={...s,visit:{...s.visit,status}}
   }
   return left(s)===0&&!ready(s)&&!depart(s)?{...s,phase:'lost'}:s
 }
 const step=(s,a)=>execute(s,a,paths)
 function execute(s,command,getPaths){
   if(!s||typeof command!=='string'||s.phase==='win')return null
   if(command==='undo'&&s.stack.length&&['play','lost'].includes(s.phase))return {...s.stack.at(-1),stack:s.stack.slice(0,-1)}
   if(command==='retry'&&['play','lost'].includes(s.phase))
     return create(s.seed,s.room,s.path,s.gift,s.done,s.retries+1,s.trait)
   if(s.phase==='clear'){
     const options=choices(s)
     if(!(options.length?options:['next']).includes(command))return null
     return create(s.seed,s.room+1,s.room===3?command:s.path,s.room===7?command:s.gift,
       s.done,s.retries,s.room===11?command:s.trait)
   }
   if(s.phase!=='play')return null
   if((command==='finish'&&ready(s))||(command==='star'&&depart(s))){
     const {jar,spent,passes}=s
     const bloom=command==='finish'&&jar&&s.guest?Math.floor(s.room/4):null
     return {...s,phase:s.room===15?'win':'clear',stack:[],done:[...s.done,{jar,spent,passes,bloom,owner:s.owner,combo:s.combo,stamp:won(s)?s.guest:'',shortcut:command==='star'}]}
   }
   if(!left(s))return null
   const {stack:history,...snap}=s
   const stack=[...history,snap]
   if(s.guest&&!s.visit){
     if(command==='sugar'){
       const h=helper(s)
       return {...s,stack,need:Math.max(1,s.need-1),on:h<0?s.on:s.on|(1<<h),budget:s.budget+4,visit:{status:'sugar'}}
     }
     if(command==='meet'){
       const gift=invite(s)
       if(!gift)return null
       const {p,q,friend,until}=gift
       return {...s,stack,visit:{status:'live',p,friend,until,...(q===undefined?{}:{q})}}
     }
   }
   if(/^[pc][0-3]$/.test(command)){
     const owner=+command[1]
     const joint=command[0]==='c'
     if(!(joint?canLink(s,owner):canPass(s,owner)))return null
     const fresh=!(s.held&(1<<owner))
     const next={...s,stack,owner,held:s.held|(1<<owner),passes:s.passes+1,
       spent:s.spent+1,budget:s.budget+(s.trait==='dew'&&fresh?2:0),power:capacity(s)+(fresh&&s.weather===1?2:0)}
     if(joint){next.combo=pairOf(s,owner);return settle(linked(next,next.combo),{from:s.owner})}
     return settle(next,{from:s.owner})
   }
   if(!/^[0-3]:([0-9]|[1-7][0-9]|80)$/.test(command))return null
   const h=+command[0],p=+command.slice(2),route=getPaths(s,h)[p]
   if(!route?.length||route.length>limit(s,h))return null
   const next={...s,stack,at:[...s.at],lily:[...s.lily],spent:s.spent+route.length}
   next.at[h]=p
   if(s.owner===h)next.power-=route.length
   for(const t of route){
     if(s.board[t]==='K')next.keyed=true
     if(s.board[t]===roles[h])next.on|=1<<h
     if(s.board[t]==='~'&&!next.lily.includes(t))next.lily.push(t)
     if(s.board[t]==='F'&&!next.jar){
       next.jar=true
       if(s.weather===2)next.budget+=3
     }
   }
   return settle(next,null,h)
 }
 function replay(seed,actions){
   if(!valid(seed)||!Array.isArray(actions)||actions.length>4500)return null
   let s=create(seed)
   for(const a of actions){
     if(typeof a!=='string'||a.length>8)return null
     s=step(s,a)
     if(!s)return null
   }
   return s
 }
 return {stops,choices,party,roles,dirs,heroes,valid,create,step,execute,replay,paths,open,neighbor,distance,count,pos,missing,ready,canPass,
   capacity,range,left,limit,jars,score,stats,canLink,pairOf,span,invite,guests,won,depart,visitors,flowers,flowerPath,helper}
}
globalThis.RoofRelay=makeRelay()

// One generator turn expands a small set of reachable objectives. The view
// slices the search into cancellable jobs; tests may drain the same iterator.
globalThis.RoofSearch=function*(start,withJar=true){
 const G=RoofRelay,heroes=G.party(start),{roles,pos,limit,count,range,distance}=G
 if(start.phase!=='play')return null
 // Preserve the order taught by the opening panels even on mirrored routes.
 // Recheck the whole suggestion after a detour or reload. A different position
 // may make the short handoff impossible, in which case use the general search.
 if(start.room===0&&start.owner===0&&start.held===1&&!start.jar){
   const lesson=[]
   if(!(start.on&1))lesson.push('0:'+pos(start,'W'))
   lesson.push('p1')
   if(withJar)lesson.push('1:'+pos(start,'F'))
   lesson.push('1:'+pos(start,'H'))
   const finish=lesson.reduce((state,cmd)=>state&&G.step(state,cmd),start)
   if(finish&&G.ready(finish)&&(!withJar||finish.jar))return lesson
 }
 if(start.visit?.status==='live'){
   const chase=G.invite(start)
   return chase?.plan||null
 }
 const useTrail=!start.toGlass
 if(useTrail&&G.depart(start)&&(!withJar||start.jar))return []
 const memo=new Map()
 function paths(s,h){
   const key=[h,s.at[h],s.on,+s.keyed,+G.won(s),s.lily.join('.')].join('/')
   if(!memo.has(key))memo.set(key,G.paths(s,h))
   return memo.get(key)
 }
 function step(s,k){const n=G.execute(s,k,paths);return n?{...n,stack:[]}:null}
 start={...start,stack:[]}
 if(start.room===0&&(start.seed===40||start.seed===41||start.seed===42||start.seed===43)&&start.at[1]===42&&start.owner===0&&!start.passes&&[37,38,39,40].includes(start.at[0])&&start.power>=40-start.at[0]){
   const a=[...(start.at[0]===40?[]:['0:40']),'p1',...(withJar&&!start.jar?['1:34']:[]),'1:25']
   if(a.reduce((s,k)=>s&&G.step(s,k),start))return a
 }
 if(start.room===0&&(start.seed===40||start.seed===41||start.seed===42||start.seed===43)&&start.owner===1&&start.on===1&&start.at[1]===42){
   const a=[...(withJar&&!start.jar?['1:34']:[]),'1:25']
   if(a.reduce((s,k)=>s&&G.step(s,k),start))return a
 }
 const walk=(h,p)=>h+':'+p,target=pos(start,'H'),bottle=pos(start,'F')
 const apply=(s,list)=>list.reduce((q,a)=>q&&step(q,a),s)
 const reach=(s,h,p)=>paths(s,h)[p]?.length??99
 const route=(s,h,p)=>s.at[h]===p?[]:[walk(h,p)]
 const cache=new Map()
 function meet(s,h,freeCarrier,goal){
   const a=s.owner,aa=paths(s,a),bb=paths(s,h),r=range(s)
   let best=null
   aa.forEach((ap,i)=>{
     if(ap.length>limit(s,a)||(freeCarrier&&ap.length))return
     bb.forEach((bp,j)=>{
       const cost=ap.length+bp.length+1
       if(cost>G.left(s)||distance(i,j)>r)return
       const weight=cost+(freeCarrier?0:distance(j,goal)*0.84)
       if(!best||weight<best.weight||weight===best.weight&&cost<best.cost)best={i,j,cost,weight}
     })
   })
   if(!best)return null
   return [...route(s,a,best.i),...route(s,h,best.j),'p'+h]
 }
 let work=0
 function* solve(s,depth){
   if(!s||s.phase!=='play'||depth>17||++work>550)return null
   yield
   if((G.ready(s)||useTrail&&G.depart(s))&&(!withJar||s.jar))return []
   const key=[s.at.join('.'),s.owner,s.held,s.power,s.on,+s.keyed,+s.jar,s.visit?.status,s.lily.join('.')].join('/')
   if(cache.has(key)&&cache.get(key)<=s.spent)return null
   cache.set(key,s.spent)
   const choices=[],miss=G.missing(s),need=s.need-count(s.held),home=s.at[s.owner]===target
   const trail=useTrail&&G.won(s),goal=trail?s.visit.p:target
   function add(list,weight){if(list?.length)choices.push({list,weight})}
   if(!s.keyed){
     const h=s.pair[0],goal=pos(s,'K')
     if(reach(s,h,goal)<=limit(s,h))add([walk(h,goal)],-1)
   }
   for(const h of miss){
     const goal=pos(s,roles[h]),n=reach(s,h,goal)
     if(n<=limit(s,h))add([walk(h,goal)],trail?15+n/20:h===s.owner?0:1+n/20)
   }
   if(!s.jar&&withJar){
     for(const h of heroes){
       const n=reach(s,h,bottle)
       if(n<=limit(s,h))add([walk(h,bottle)],trail?n*.24-2:n*.35+(s.owner===h?1:0))
     }
   }
   if(trail&&s.keyed&&need<=0&&(!withJar||s.jar)&&s.at[s.owner]!==s.visit.p&&reach(s,s.owner,s.visit.p)<=limit(s,s.owner))add([walk(s.owner,s.visit.p)],-2)
   if(!home&&need<=0&&reach(s,s.owner,target)<=limit(s,s.owner))add([walk(s.owner,target)],trail?17:3)
   if(!choices.length||(!miss.length&&need>0)||miss.includes(s.owner)||trail&&need>0){
     for(const h of heroes)if(h!==s.owner){
       const fresh=!(s.held&(1<<h)),give=!trail&&miss.includes(s.owner)&&reach(s,s.owner,pos(s,roles[s.owner]))>s.power
       const list=meet(s,h,give,goal)
       if(!list)continue
       const next=apply(s,list)
       if(next&&next.phase==='play'){
         const len=reach(next,h,goal)
         const tax=(need>0&&!fresh?9:0)+(len>next.power?3:0)
         add(list,4+tax+len*.2+(next.spent-s.spent)*.7)
       }
     }
   }
   choices.sort((a,b)=>a.weight-b.weight)
   for(const {list} of choices){
     const rest=yield* solve(apply(s,list),depth+1)
     if(rest)return [...list,...rest]
   }
   return null
 }
 return yield* solve(start,0)
}
globalThis.RoofGuide=(s,jar=true)=>{
 const search=RoofSearch(s,jar)
 for(;;){const result=search.next();if(result.done)return result.value}
}
