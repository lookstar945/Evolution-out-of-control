// Shared expedition simulation. Only wait advances the clock. Locomotion never spends extra time.
(function(root){
const CAP=6
const modern=s=>s.edition>=15
const Trail=root.Migration
const full=s=>modern(s)&&s.genes.length>=CAP
const N=11,delta=[-11,1,11,-1],ids=['up','right','down','left']
const feet=['spring','cup','wing','horn','bloom']
const traits=['coil','sail','magnet','thermo','pollen','echo','shade','tank','moss','feather','drum','heart','moon','clock']
const merges=[
 ['coil','sail','rocket'],['magnet','echo','singer'],['pollen','moss','orchard'],
 ['shade','feather','ghost'],['tank','thermo','steam'],['drum','heart','pulse'],['clock','moon','eclipse']
]
const has=(s,k)=>s.genes.includes(k)
const combo=(s,k)=>merges.some(([a,b,c])=>c===k&&has(s,a)&&has(s,b))
function rng(seed){
 let a=seed>>>0
 return n=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),a|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)%n}
}
function mix(a,r){
 for(let i=a.length-1;i>0;i--){let j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const at=(p,d)=>p<0||d===0&&p<N||d===1&&p%N===10||d===2&&p>=110||d===3&&p%N===0?-1:p+delta[d]
const count=(s,v)=>s.map.filter(c=>c===v).length
const zone=s=>s.room>>2
const hasFlower=s=>s.amber+Number(s.found)>=4
function usable(s){return feet.filter((k,i)=>!i||i===1||i===2&&s.room>=1||i===3&&s.room>=8||i===4&&hasFlower(s))}
const animal=s=>s.shell>=0?'slug':s.form
const clampR=(x,min,max)=>Math.max(min,Math.min(max,x))
const night=s=>s.event==='night'
function cycle(s){
 const period=has(s,'moon')?80:56
 const windLength=has(s,'moon')?60:s.pals.includes('r')?40:28
 const part=(s.age+s.offset)%period
 const breeze=has(s,'sail')||s.event==='wind'||combo(s,'eclipse')
 const gust=breeze||part<windLength
 const red=night(s)?32:18
 const pulse=part>=period-red&&!protectedSpore(s)
 return {part,period,red,pulse,gust,breeze,left:gust?windLength-part:period-part}
}
function gate(s,key){
 if(s.echoPad===key.toLowerCase())return true
 return s.shell>=0&&s.map[s.shell]===key.toLowerCase()
}
const door=c=>c==='A'||c==='B'
function ground(s,ch){
 if(s.field){const allowed=Trail.traversable(s,ch);if(allowed!==null)return allowed}
 if(!ch||ch==='#'||ch==='_'||ch==='*')return false
 if(door(ch)&&!gate(s,ch))return false
 if(ch==='~'&&animal(s)!=='cup'&&!combo(s,'ghost'))return false
 return true
}
function unlocked(s){return s.lamps===s.lampGoal&&s.drop===s.flyGoal}
function form(s,f){
 if(!usable(s).includes(f)){msg(s,'sealed');return}
 if(s.shell>=0){msg(s,'recallFirst');return}
 if(s.map[s.pos]==='~'&&f!=='cup'&&!combo(s,'ghost')){msg(s,'onPipe');return}
 if(s.form!==f){s.form=f;s.morphs++;event(s,'grow')}
 msg(s,'form.'+f)
}
function event(s,name){s.fx=name;s.fxAt=s.age;s.effect++}
function msg(s,id){s.note=id;s.noteAt=s.age}
function gain(s,ticks){s.left=Math.min(4000,s.left+ticks)}
// Vary destinations only within their walkable neighbourhood. A lost shortcut
// must never be required to open a gate or position the shell.
function drift(map,room,seed){
 const r=rng((seed+Math.imul(room+1,0x27d4eb2d))>>>0)
 const token=(p,ch)=>map[p]===ch
 for(const p of map.map((k,p)=>'Df'.includes(k)?p:-1).filter(p=>p>=0)){
   const bank=[p],radius=map[p]==='D'?4:2
   for(const c of bank){
     for(let d=0;d<4;d++){
       const n=at(c,d)
       if(n!==p&&token(n,'.')&&!bank.includes(n)&&distance(p,n)<=radius)bank.push(n)
     }
   }
   const q=bank[r(bank.length)]
   if(q!==p){map[q]=map[p];map[p]='.'}
 }
 const relays=map.map((k,p)=>'123'.includes(k)?p:-1).filter(p=>p>=0)
 if(relays.length===3)mix(relays,r).forEach((p,i)=>map[p]=String(i+1))
 const islands=map.map((k,p)=>k==='_'&&[0,1].some(d=>token(at(p,d),'.')&&token(at(p,d+2),'.'))?p:-1).filter(p=>p>=0)
 if(islands.length&&r(3))map[islands[r(islands.length)]]='l'
}
// Station 3-2 uses three continuous crossings. The middle lane is exactly five gaps.
const splitBridge=[
 '....#E#....',
 '.2...*...3.',
 '.#*..#..*#.',
 '.....1.....',
 '__X______*.',
 '__X______#.',
 '__X______..',
 '__X______~#',
 '__X______~#',
 '.....S....D',
 '..#.....#..'
]
function maxHP(s){return 3+Number(has(s,'heart'))+(s.shellType==='giant'?1:s.shellType==='veil'?-1:0)}
function protectedSpore(s){return has(s,'shade')||combo(s,'eclipse')||s.shellType==='prism'}
function mutation(seed,zone){
 const n=rng((seed^Math.imul(zone+1,0x7fa72131))>>>0)(12)
 return n===0?'prism':n<=5?'giant':'veil'
}
function make(seed,room=0,carry){
 const r=rng((seed^Math.imul(room+3,0x345976d3))>>>0),source=root.RainMaps[room]
 const mirror=r(2),flip=room>=2&&r(2)
 const edition=carry?.edition??(carry?.map?10:15)
 const habitat=carry?.trek?Trail.prepare(seed,room,carry):null
 const fork=edition>=15&&room===9
 let rows=(fork?splitBridge:source.rows).slice()
 if(flip)rows.reverse()
 const map=habitat?.map??rows.flatMap(row=>mirror?[...row].reverse():[...row])
 const pos=map.indexOf('S'),eventType=room<2?['dawn','wind'][room]:['rain','wind','night','fruit','rush','calm'][r(6)]
 if(room>=2&&!fork&&!habitat)drift(map,room,seed)
 const floor=mix(map.map((c,i)=>c==='.'?i:-1).filter(i=>i>=0&&Math.abs(i-pos)>1&&i!==pos+11&&i!==pos-11),r)
 const genes=carry?.genes?.slice()||[]
 const s={seed,room,map,pos,edition,catalog:(carry?.catalog||genes).slice(),trial:!!carry?.trial,
   shellType:carry?.shellType||'plain',change:carry?.pendingChange||null,route:'',dir:flip?2:0,form:'spring',shell:-1,echoPad:'',carry:0,drop:0,lamps:0,next:1,
   flyGoal:map.filter(c=>c==='f').length,lampGoal:map.filter(c=>'T123'.includes(c)).length,
   found:false,amber:carry?.amber??0,pals:carry?.pals?.slice()||[],genes,completed:carry?.completed?.slice()||[],
   event:eventType,age:0,offset:r(36),hp:genes.includes('heart')?4:3,shield:0,shieldUsed:false,petals:genes.includes('pollen')?4:2,
   left:room%4===0?2880:(carry?.left??2880),elapsed:carry?.elapsed||0,deaths:carry?.deaths||0,
   gift:carry?.promise??-1,promise:-1,steps:0,morphs:0,echoes:0,rewinds:0,breaks:0,received:[],drops:0,
   fx:'',fxAt:0,effect:0,note:'',noteAt:-50,draft:[],phase:'move',status:'playing',ending:null}
 s.hp=maxHP(s)
 map[pos]='.'
 // Weather and the extra supply route are decided before the player moves.
 if(room>0&&!fork&&!habitat){
   const n=eventType==='fruit'?6:eventType==='dawn'?0:2
   for(let j=0;j<n&&floor.length;j++)map[floor.pop()]='+'
   if(eventType==='night'||eventType==='rush')for(let j=0;j<3&&floor.length;j++)map[floor.pop()]='!'
   if(room>=2&&r(4)!==0&&floor.length){
     const p=floor.pop()
     map[p]='?';s.stranger=r(3)
   }
   const spikes=map.map((k,i)=>k==='*'?i:-1).filter(i=>i>=0)
   if(genes.includes('drum')&&spikes.length)map[spikes[r(spikes.length)]]='+'
 }
 // Radio encounters have a delayed consequence at the following stop.
 if(s.gift===0)s.shield=96
 if(s.gift===1)gain(s,80)
 if(s.gift===2)s.petals+=2
 const exit=map.indexOf('E')
 if(!fork&&!ground(s,map[at(pos,s.dir)]))s.dir=[0,1,2,3].find(d=>ground(s,map[at(pos,d)]))??0
 if(carry?.trek)Trail.install(s,carry,habitat)
 if(carry?.sym)root.Symbiosis.boot(s,carry)
 s.exit=exit
 return s
}
function availableSignals(s){
 return s.map.map((k,i)=>k==='T'||k===String(s.next)?i:-1).filter(i=>i>=0)
}
const distance=(p,q)=>Math.abs(p%11-q%11)+Math.abs(Math.floor(p/11)-Math.floor(q/11))
function ring(s,idx){
 const c=s.map[idx]
 if(c!=='T'&&c!==String(s.next))return false
 s.lamps++;if(c!=='T')s.next++
 s.map[idx]='t';s.received.push(idx)
 if(has(s,'clock'))gain(s,32)
 event(s,'relay');msg(s,'lit')
 return true
}
function pick(s,p){
 const c=s.map[p]
 if(c==='f'&&s.carry<(has(s,'tank')?3:2)){
    s.carry++;s.map[p]='.';s.received.push(p);event(s,'firefly');msg(s,'aboard')
 }else if(c==='f')msg(s,'full')
 if(c==='+'){
   s.map[p]='.';s.drops++;s.received.push(p)
   gain(s,has(s,'thermo')?80:40)
   if(has(s,'moss'))s.hp=Math.min(s.hp+1,maxHP(s))
   if(combo(s,'orchard'))s.petals++
   event(s,'dew');msg(s,has(s,'thermo')?'extra':'dew')
 }
}
function settle(s,arrival=true){
 let p=s.pos,ch=s.map[p]
 if(s.field&&(ch==='G'||ch==='Q'))Trail.land(s)
 if(arrival&&ch==='O'){s.pos=s.map.findIndex((v,i)=>v==='O'&&i!==p);event(s,'warp');msg(s,'warp');return}
 if(ch==='?'){s.map[p]='.';event(s,'pal');s.phase='event';return}
 if(ch==='D'){s.found=true;s.map[p]='.';event(s,'amber');msg(s,s.amber===3?'bloomed':'amber')}
 if(ch==='r'||ch==='c'){
   if(!s.pals.includes(ch))s.pals.push(ch)
   s.map[p]='.';event(s,'pal');msg(s,ch==='r'?'frog':'crab')
 }
 if(ch==='F'&&s.carry){
   s.drop+=s.carry
   if(has(s,'pollen'))gain(s,48*s.carry)
   s.carry=0;event(s,'home');msg(s,'nest')
 }else if(ch==='F'&&s.drop<s.flyGoal)msg(s,'find')
 if(ch==='a'||ch==='b')msg(s,s.shell===p?'leave':'press')
 if(door(ch)){s.map[p]='=';msg(s,'pass');event(s,'release')}
 if(ch==='T'||'123'.includes(ch)){if(!ring(s,p))msg(s,'order')}
 pick(s,p)
 if(has(s,'magnet'))for(let i=0;i<s.map.length;i++)if((s.map[i]==='+'||s.map[i]==='f')&&distance(p,i)<=(combo(s,'singer')?2:1))pick(s,i)
 if(s.lampGoal+s.flyGoal>0&&unlocked(s)&&['relay','home'].includes(s.fx))msg(s,'opened')
 if(ch==='E'){
   if(!unlocked(s)){msg(s,'locked');return}
   clear(s)
 }
}
function range(s){
 const value=baseRange(s)
 return s.sym?.active==='groveDNA'&&value?Math.max(1,value-1):value
}
function baseRange(s){
 const a=animal(s)
 if(a==='spring')return (has(s,'coil')?3:2)+(s.event==='rush'?1:0)
 if(a==='wing'){
   if(combo(s,'rocket'))return 5
   const flight=s.shellType==='veil'||s.shellType==='prism'?3:cycle(s).gust?3:1
   return Math.max(0,flight-Number(s.shellType==='giant')-(has(s,'feather')||combo(s,'steam')?0:s.carry))
 }
 return 0
}
function slideEnd(s,to,d){
 if(animal(s)==='cup'||has(s,'thermo'))return to
 while(s.map[to]==='i'){
   const next=at(to,d)
   if(!ground(s,s.map[next]))break
   to=next
 }
 return to
}
function aimAt(s,d=s.dir){
 const a=preview(s,d)
 if(!a.ok||!['step','cling','glide','leap'].includes(a.kind))return a
 const ice=slideEnd(s,a.to,d)
 const end=s.map[ice]==='O'?s.map.findIndex((ch,p)=>ch==='O'&&p!==ice):ice
 return {...a,landing:end,slides:ice!==a.to,warps:end!==ice,danger:unsafe(s,end)}
}
// Both the scene and the input rules read the same landing prediction.
function preview(s,d=s.dir){
 const tile=s.map[s.pos],a=animal(s),p=at(s.pos,d),c=s.map[p]
 const res=(kind,to=p,ok=true)=>({kind,to,ok})
 if(s.field&&tile==='G')return Trail.special(s)
 if(s.field&&['%','v','H','K'].includes(c)&&!ground(s,c))return res('pawFirst',p,false)
 if((tile==='a'||tile==='b')&&s.pos!==s.shell)return res('drop',s.pos)
 if(s.shell>=0)return door(tile)?res('stepOff',-1,false):res('recall',s.shell)
 if(c==='*'){
   return s.shellType==='giant'||a==='horn'||(a==='spring'&&has(s,'drum'))?res('smash'):res('needHorn',p,false)
 }
 if(c==='~'&&a!=='cup'&&!combo(s,'ghost'))return res('needCup',p,false)
 if(door(c)&&!gate(s,c))return res(c==='A'?'doorA':'doorB',p,false)
 if(c==='_'){
   if(a==='bloom')return s.petals?res('plant'):res('empty',p,false)
   let next=p,gap=0
   while(s.map[next]==='_'){next=at(next,d);gap++}
   if(next<0||!ground(s,s.map[next]))return res('void',p,false)
   if(gap>range(s)){
     if(modern(s)&&gap===5&&combo(s,'rocket')&&a!=='wing')return res('needJet',next,false)
     if(modern(s)&&gap>=5)return res('forkLong',next,false)
     if(s.shellType==='giant'&&a==='wing'&&gap===3)return res('heavy',next,false)
     if(a==='wing'&&!cycle(s).gust&&gap<=3)return res('windWait',next,false)
     if(a==='wing'&&s.carry&&!has(s,'feather'))return res('load',next,false)
     return res(gap<=2?'needSpring':gap===3?'needWing':'tooFar',next,false)
   }
   return res(a==='spring'?'leap':'glide',next)
 }
 if(a==='cup'&&c==='~')return res('cling')
 if(a==='horn'&&has(s,'echo')&&availableSignals(s).some(i=>distance(s.pos,i)<=1))return res('sonar',s.pos)
 if(ground(s,c))return res('step')
 return res('turn',p,false)
}
function move(s,to,kind){
 const prev=s.pos
 s.pos=to;s.steps++
 if(modern(s)&&s.room===9&&!s.route){
   if(kind==='glide'&&distance(prev,to)===6)s.route='jet'
   else if(s.map[to]==='X')s.route='spore'
   else if(s.map[to]==='~')s.route='pipe'
   else if(s.map[to]==='l')s.route='lily'
 }
 const end=slideEnd(s,to,s.dir)
 if(end!==s.pos){s.pos=end;kind='slide';msg(s,'ice')}
 event(s,kind)
 settle(s)
}
function skill(s){
 const {to,kind,ok}=preview(s)
 if(!ok){msg(s,kind);event(s,'no');return}
 if(s.field&&s.map[s.pos]==='G'){Trail.use(s,{kind,to});return}
 switch(kind){
 case 'drop':
   if(has(s,'echo')&&s.shell>=0)s.echoPad=s.map[s.shell]
   s.shell=s.pos;event(s,'shell');msg(s,'leftShell');break
 case 'recall':
   s.shell=-1;s.echoPad='';event(s,'grow');msg(s,'returned');break
 case 'smash':{
   let tiles=[to]
   if(has(s,'echo'))tiles=tiles.concat([0,1,2,3].map(i=>at(to,i)).filter(i=>s.map[i]==='*'))
   for(const p of tiles){s.map[p]='.';s.breaks++;s.received.push(p)}
   if(combo(s,'singer')){
     const nearby=availableSignals(s).find(i=>distance(i,to)<=3)
     if(nearby!==undefined)ring(s,nearby)
   }
   if(combo(s,'pulse'))s.shield=36
   event(s,'smash');msg(s,'broken');break
 }
 case 'sonar':
   ring(s,availableSignals(s).find(i=>distance(s.pos,i)===1));break
 case 'plant':
   s.map[to]='l';s.petals--;event(s,'plant');msg(s,'bridge');break
 default:move(s,to,kind)
 }
}
function unsafe(s,p){return (s.map[p]==='X'&&!protectedSpore(s))||(s.map[p]==='!'&&cycle(s).pulse)}
function danger(s){
 if(s.shield||!unsafe(s,s.pos))return
 if(s.pals.includes('c')&&!s.shieldUsed){
   s.shieldUsed=true;s.shield=24;msg(s,'tinShield');event(s,'guard');return
 }
 s.hp--;s.shield=24;msg(s,'hurt');event(s,'hurt')
 if(!s.hp)lose(s,'shellLost')
}
function lose(s,reason){s.status='lost';s.phase='failed';s.reason=reason;event(s,'defeat')}
function clear(s){
 if(s.found)s.amber++
 s.completed.push({age:s.age,found:s.found,morphs:s.morphs,steps:s.steps,rewinds:s.rewinds,hp:s.hp,fly:s.drop})
 s.found=false
 event(s,'clear')
 if(s.trial){s.phase='trialEnd';s.status='won';return}
 if(s.room===15){s.phase='ending';return}
 if(s.field&&Trail.finish(s))return
 if(s.room%4===3){s.phase='district';return}
 draft(s)
 if(s.trek&&s.room%4===1)s.phase='crossroads'
}
function draft(s){
 const r=rng((s.seed^Math.imul(s.room+191,0x59a38f))>>>0)
 const archive=s.catalog||s.genes
 const pool=mix(traits.filter(k=>!archive.includes(k)),r)
 const match=pool.find(k=>merges.some(([a,b])=>k===a&&archive.includes(b)||k===b&&archive.includes(a)))
 if(match&&s.room%4===2)pool.unshift(...pool.splice(pool.indexOf(match),1))
 s.draft=pool.slice(0,2);s.phase='draft'
}
// Playable micro-trial. Its temporary state never enters the expedition save.
function trial(){
 const genes=['coil','sail','moon','tank','magnet','echo']
 const s=make(7,8,{genes,trial:true})
 draft(s)
 return s
}
function changes(s,pick=s.offer,slot=s.slot){
 const add=s.draft[pick],genes=s.genes.slice(),remove=genes[slot]||null
 if(!add||!traits.includes(add)||genes.includes(add)||full(s)&&!remove)return null
 if(remove)genes[slot]=add
 else genes.push(add)
 const enabled=merges.filter(([a,b])=>genes.includes(a)&&genes.includes(b)).map(r=>r[2])
 const gain=enabled.filter(k=>!combo(s,k))
 const loss=merges.map(r=>r[2]).filter(k=>combo(s,k)&&!enabled.includes(k))
 return {add,remove,genes,gain,loss}
}
function next(s,id){
 if(s.phase==='district'&&modern(s)){
   s.shellType=id==='wild'?mutation(s.seed,zone(s)):id==='next'?'plain':id
 }else if(id!=='keep'&&(s.phase==='draft'||s.phase==='fit')){
   const change=changes(s,s.phase==='draft'?Number(id.slice(-1)):s.offer,s.slot)
   if(!change)return
   s.catalog=[...(s.catalog||s.genes),change.add]
   s.genes=change.genes
   if(modern(s))s.pendingChange={add:change.add,remove:change.remove,gain:change.gain,loss:change.loss}
 }

 const run=make(s.seed,s.room+1,s)
 for(const key of Object.keys(s))delete s[key]
 Object.assign(s,run)
}
function endings(s){
 const arr=['porch']
 if(s.pals.length===2&&s.amber>=(s.trek?.fast?3:6))arr.push('caravan')
 if(s.amber>=(s.trek?.fast?5:12))arr.push('sun')
 if(s.trek)arr.push(...Trail.extras(s))
 return arr
}
function actions(s){
 if(s.status!=='playing')return []
 if(s.phase==='district')return modern(s)?['next','giant','veil','wild']:['next']
 if(s.phase==='crossroads')return ['letter','bell']
 if(s.phase==='nightfall')return ['finale']
 if(s.phase==='event')return ['deal','skip']
 if(s.phase==='draft')return full(s)?['gene0','gene1','keep']:['gene0','gene1']
 if(s.phase==='fit')return ['back',...s.genes.map((_,i)=>'slot'+i),...(s.slot>=0?['apply']:[])]
 if(s.phase==='ending')return endings(s)
 return [...ids,'skill',...usable(s),'wait']
}
function step(s,id){
 if(s.status!=='playing')return
 if(s.phase!=='move'){
   if(!actions(s).includes(id))return
   if(s.phase==='crossroads'){Trail.select(s,id);return}
   if(s.phase==='nightfall'){Trail.swap(s,15);return}
   if(s.phase==='event'){
     s.phase='move'
     if(id==='deal'){
       if(s.room<15)s.promise=s.stranger
       if(s.stranger===0){s.event='night';gain(s,160);s.shield=32}
       if(s.stranger===1){s.event='wind';s.left=Math.max(8,s.left-40)}
       if(s.stranger===2){s.hp=Math.min(maxHP(s),Math.max(s.hp,3));s.petals+=2;s.event='rush'}
       event(s,'dew');msg(s,'deal'+s.stranger)
     }else msg(s,'skip')
     return
   }
   if(s.phase==='ending'){s.ending=id;s.phase='result';s.status='won';return}
   if(s.phase==='draft'&&full(s)&&id!=='keep'){
     s.phase='fit';s.offer=Number(id.slice(-1));s.slot=-1;return
   }
   if(s.phase==='fit'&&id==='back'){s.phase='draft';delete s.offer;delete s.slot;return}
   if(s.phase==='fit'&&id.startsWith('slot')){s.slot=Number(id.slice(-1));return}
   next(s,id);return
 }
 if(id==='wait'){
   s.elapsed++;s.age++;s.left--
   if(s.shield)s.shield--
   if(s.field)Trail.tick(s)
   if(s.event==='rain'&&s.age%120===0){
     const bank=s.map.map((c,i)=>c==='.'&&i!==s.pos?i:-1).filter(p=>p>=0)
     if(bank.length){const i=bank[rng(s.seed+s.age+s.room)(bank.length)];s.map[i]='+';s.received=[i];event(s,'rain');msg(s,'rainDrop')}
   }
   if(!s.left)lose(s,'dark')
   else danger(s)
   return
 }
 s.received=[];s.note='';s.noteAt=s.age
 if(feet.includes(id))form(s,id)
 else if(id==='skill')skill(s)
 else if(ids.includes(id)){
   s.dir=ids.indexOf(id)
   const p=at(s.pos,s.dir)
   if(ground(s,s.map[p]))move(s,p,'walk')
   else{
     const test=preview(s)
     msg(s,test.kind)
     event(s,'face')
   }
 }
 if(s.phase==='move')danger(s)
}
// Only collect movable items and valid relays. A remote reach never walks through a door.
function remote(s,p){
 if(!['T','Q','D','+','c','r','f',String(s.next)].includes(s.map[p]))return
 const old=s.pos
 s.pos=p;settle(s);s.pos=old
}
root.Crossing={remote,travel(s,p,kind){move(s,p,kind);if(s.phase==='move')danger(s)},depart:(seed,fast=false)=>Trail.night(seed,fast),aimAt,CAP,full,modern,changes,trial,unsafe,protectedSpore,maxHP,mutation,N,ids,feet,traits,merges,make,step,at,usable,animal,zone,ground,gate,cycle,range,combo,has,preview,unlocked,actions,endings,availableSignals,hasFlower,distance}
})(typeof window==='undefined'?globalThis:window)
