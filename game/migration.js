// Lantern migration. Deterministic authored branches with seeded sockets, weather and tide.
// "G" paw, "Q" token, "q" alternate socket, "-" deep water, "v" dormant bridge,
// "%" raven grille, H/K cat lanes. All local coordinates are transformed together.
;(function(root){
const version='tide-2.0'
const ids=['reed','lotus','twins','village','marmalade']
const layouts=[
[// Reed post
['..D..E..#.T','.#.~~~..#..','..G..##....','-----------','-----------','-----------','-----------','..Q..#..G..','.#.#...##..','r..~.S.~~.q','..T..#...d.'],
 ['T....E..#d.','.#.~~~.....','...#...G..D','-----------','-----------','-----------','-----------','..G..!.#..r','..#....!..#','Q..#.S...q.','.#.....+...']],
[// A swimming channel from left to right
 ['..T-----..E','.##-----#..','..q-----i.D','i..-----..#','.#.-----i..','..i-----#.T','.Q.-----...','..G-----G..','i.#-----i..','S..-----..c','..d-----#..'],
 ['...-----..c','.#Q-----.i.','.i.-----T..','..G-----G..','.i.-----..#','..#-----i.E','S..-----.i.','!..-----#..','.#q-----..D','...-----..#','d..-----...']],
[// Two shutters, one key.
 ['D..T.#....E','.##..#.*##.','...#---.T..','.*.-----.*.','...-----...','##%#####%##','..G#...#...','.#...*.#..q','..*#...*##.','T..#.S...*.','..Q...#..d.'],
 ['T....*...D.','..#..E..*..','.*..---..#.','...-----...','..#-----...','##%#####%##','..!....*G..','.#.##*..##.','..*...!....','q....S..#Q.','..#..+...d.']],
[// The town on a shell: two separately grown islands.
 ['.1...E#..2.','.##.*...#..','..D#...##.d','-vv------v-','-v-------v-','-v-------v-','-v------vv-','..G..#..G..','.#..~.~..#.','Q.*..S..*.q','....#T#....'],
 ['D..2.*...1.','.#..#E.##..','...*...#..d','-v------vv-','-v-------v-','-v-------v-','-vv------v-','..G.....G..','..#..!..#..','q....S.*..Q','....#.#....']],
[// Marmalade. Return to the lower bank to change the tail.
 ['.T..---..T.','..#.---.#..','DG..---..Gd','-H-------K-','-H-------K-','-H-------K-','-H-------K-','.G..#.#..G.','..#..S..#..','..+.....+..','..#..E..#..']]
]
for(const rows of layouts.flat())if(rows.length!==11||rows.some(r=>r.length!==11))throw Error('Migration layout must be 11 by 11')
function roll(seed,zone,lane,n){
 let t=(seed^Math.imul(zone+11,0x413293af)^Math.imul(lane+5,0x723defa7)^Math.imul(n+71,0x51ac0341))>>>0
 t=Math.imul(t^(t>>>16),0x7feb352d);t=Math.imul(t^(t>>>15),0x846ca68b)
 return (t^(t>>>16))>>>0
}
const animal=room=>room===15?4:room%4===2?room>>2:-1
const zoneOf=s=>s.trek.routes.length
const fresh=fast=>({version,fast:!!fast,routes:[],marks:[]})
const copy=a=>({...a,routes:a.routes.slice(),marks:a.marks.slice()})
const count=(s,v)=>s.trek?.marks.filter(k=>k===v).length||0
function board(seed,z,lane,prior=0){
 const flip=!!(roll(seed,z,lane,0)&1)
 const rows=layouts[z][lane].map(r=>flip?[...r].reverse().join(''):r)
 const map=rows.join('').split('')
 for(const [a,b,n] of [['Q','q',1],['D','d',2]]){
   const p=map.indexOf(a),q=map.indexOf(b)
   if(p>=0&&q>=0){if(roll(seed,z,lane,n)&1)map[q]=a,map[p]='.';else map[q]='.'}
 }
 // Only side sockets can receive a spore or dew. Paw, bridge and goal tiles never move.
 const edges=map.map((k,p)=>k==='.'&&(p%11===0||p%11===10||p<11||p>=110)?p:-1).filter(p=>p>=0)
 for(let i=0;i<Math.min(4,edges.length);i++){
    const p=edges.splice(roll(seed,z,lane,4+i)%edges.length,1)[0]
    map[p]=i<(lane?2:1)?'!':'+'
 }
 const sky=z===4?'dawn':(lane?['rush','night','wind']:['rain','fruit','calm'])[roll(seed,z,lane,9)%3]
 if(sky==='fruit'){
   const places=map.map((k,p)=>k==='.'?p:-1).filter(p=>p>=0)
   for(let i=map.filter(c=>c==='+').length;i<6&&places.length;i++){
     map[places.splice(roll(seed,z,lane,20+i)%places.length,1)[0]]='+'
   }
 }
 // Yesterday's mail prevails at today's crossing.
 if(z===1&&prior===2)for(let i=0;i<map.length;i++)if(map[i]==='i')map[i]='.'
 if(z===2&&prior===2)for(let i=0;i<map.length;i++)if(map[i]==='*')map[i]='+'
 if(z===3&&prior===1)for(let i=0;i<map.length;i++)if(map[i]==='v'&&i%11<5)map[i]='l'
 const pads=map.map((k,p)=>k==='G'?p:-1).filter(p=>p>=0)
 const field={z,lane,prior,flip,grabbed:false,used:0,pads,called:-1,tide:roll(seed,z,lane,10)%48,
   opened:z===3&&prior===1?1:0,tail:roll(seed,z,lane,11)%2,marks:0,warn:0,
   grace:z===4&&prior===1?16:8,spent:0}
 return {map,field,sky}
}
function prepare(seed,room,carry){
 const z=animal(room)
 if(!carry?.trek||z<0)return null
 const r=carry.trek.routes[z]
 return board(seed,z,z===4?0:r??0,carry.trek.marks[z-1]||0)
}
function install(s,carry,spec){
 if(!carry?.trek)return
 s.trek=copy(carry.trek)
 if(!spec)return
 s.field=spec.field;s.event=spec.sky
 const {z,prior}=s.field
 s.dir=z===1?(spec.field.flip?3:1):0
 if(s.trek.fast)s.left=1440
 if(prior===2&&z===3)s.shield=120
 if(prior===2&&z===4)s.left=Math.min(4000,s.left+200)
}
function night(seed,fast=false){
 const s=root.Crossing.make(seed,fast?2:0,{edition:20,trek:fresh(fast)})
 if(fast)s.phase='crossroads'
 return s
}
function select(s,id){
 const r=copy(s.trek)
 r.routes.push(id==='letter'?0:1)
 s.trek=r
 if(!r.fast){s.phase='draft';return}
 swap(s,(r.routes.length-1)*4+2)
}
function swap(s,room){
 const fresh=root.Crossing.make(s.seed,room,s)
 for(const k of Object.keys(s))delete s[k]
 Object.assign(s,fresh)
}
function finish(s){
 const f=s.field
 if(!f||f.z===4)return false
 s.trek=copy(s.trek)
 s.trek.marks.push(f.used&&f.grabbed?f.lane+1:0)
 if(!s.trek.fast)return false
 s.phase=f.z===3?'nightfall':'crossroads'
 return true
}
function extras(s){
 if(!s.trek)return []
 const mails=count(s,1),bells=count(s,2)
 return [mails>=3&&'letters',bells>=3&&'bellsong',mails===2&&bells===2&&'tidehome'].filter(Boolean)
}
function traversable(s,c){
 if(c==='-'||c==='v'||c==='%')return false
 if(c==='H'||c==='K')return s.field?.tail===(c==='H'?0:1)
 return null
}
function ferry(s){
 const f=s.field
 if(f.called>=0)return f.called
 const tick=(s.age+f.tide)%48
 if(tick<16)return 0
 if(tick<24)return (tick-16)/8
 if(tick<40)return 1
 return (48-tick)/8
}
function special(s){
 const f=s.field
 if(!f||s.map[s.pos]!=='G')return null
 const side=f.pads.indexOf(s.pos),remote=f.pads[1-side]
 const own=(kind,to=s.pos,ok=true)=>({kind,to,ok})
 if(f.z===0)return own('tongue',remote)
 if(f.z===1)return f.prior===1||ferry(s)===side?own('ride',remote):own('whistle')
 if(f.z===2)return f.opened?own('unlockedRaven',s.pos,false):own(f.prior===1?'keyGift':'keyTrade')
 if(f.z===3){
   const flag=1<<side
   return f.opened&flag?own('gardenOpen',s.pos,false):own('growWay')
 }
 return f.warn?own('sway',s.pos,false):own(f.marks?'turnCat':'ringCat')
}
function tell(s,kind,note=kind){s.note=note;s.noteAt=s.age;s.fx=kind;s.fxAt=s.age;s.effect++}
function stamp(s){
 const f=s.field
 if(f.z!==4&&f.used&&f.grabbed)tell(s,'stamp',f.lane?'bellTaken':'postTaken')
}
function land(s){
 const f=s.field
 if(!f)return
 if(s.map[s.pos]==='Q'){
    s.field={...f,grabbed:true}
    s.map[s.pos]='.';tell(s,'parcel',f.lane?'bellHeld':'postHeld');stamp(s)
 }else if(s.map[s.pos]==='G'){
   const a=special(s)
   if(a)tell(s,'dock','on.'+a.kind)
 }
}
function use(s,a){
 const f=s.field={...s.field},side=f.pads.indexOf(s.pos)
 if(a.kind==='whistle'){f.called=side;tell(s,'whistle','boatHere');return}
 f.used++
 if(a.kind==='ride'||a.kind==='tongue'){
    f.called=a.kind==='ride'?1-side:-1
    s.pos=a.to;s.steps++
    tell(s,a.kind,a.kind==='ride'?'rode':'towed')
 }else if(f.z===2){
    f.opened=1
    if(f.prior!==1){f.spent=Math.min(64,Math.max(0,s.left-8));s.left-=f.spent}
    s.map=s.map.map(c=>c==='%'?'=':c);tell(s,'raven',f.prior===1?'freeKey':'paidKey')
 }else if(f.z===3){
    f.opened|=1<<side
    s.map=s.map.map((c,p)=>c==='v'&&Number(p%11>5)===side?'l':c);tell(s,'garden','sprout')
 }else if(f.z===4){
    if(f.marks){f.warn=f.grace;f.marks=0;tell(s,'roll','tailWarn')}
    else{f.marks=1;tell(s,'ring','oneRing')}
 }
 if(f.used===1)stamp(s)
}
function tick(s){
 const f=s.field
 if(!f?.warn)return
 s.field={...f,warn:f.warn-1}
 if(s.field.warn)return
 const swept=s.map[s.pos]===(f.tail?'K':'H')
 if(swept)s.pos=f.pads.find(p=>p>=77&&p%11===s.pos%11)
 s.field.tail^=1
 tell(s,swept?'swept':'swapTail',swept?'brushed':'turned')
}
function valid(s){
 const r=s?.trek
 if(!r)return s?.edition!==20
 if(s.edition!==20||r.version!==version||typeof r.fast!=='boolean'||!Array.isArray(r.routes)||r.routes.length>4||!r.routes.every(k=>k===0||k===1)||!Array.isArray(r.marks)||r.marks.length>r.routes.length||!r.marks.every(k=>[0,1,2].includes(k)))return false
 if(r.marks.some((mark,i)=>mark&&mark!==1+r.routes[i]))return false
 if(!Array.isArray(s.map)||s.map.length!==121||!Array.isArray(s.completed))return false
 const z=animal(s.room),f=s.field
 if(z<0)return !r.fast&&!f
 if(!f||f.z!==z||!Array.isArray(f.pads)||f.pads.length!==[2,2,1,2,4][z])return false
 const tiles=s.map.map((c,i)=>c==='G'?i:-1).filter(i=>i>=0)
 if(tiles.length!==f.pads.length||tiles.some((p,i)=>p!==f.pads[i]))return false
 if(f.lane!==(r.routes[z]??0)||f.prior!==(r.marks[z-1]||0)||![0,1].includes(f.tail)||![8,16].includes(f.grace))return false
 if(!Number.isInteger(f.warn)||f.warn<0||f.warn>f.grace||!Number.isInteger(f.used)||f.used<0||typeof f.grabbed!=='boolean')return false
 return z!==4||r.routes.length===4&&r.marks.length===4&&s.map.includes('H')&&s.map.includes('K')
}
root.Migration={version,ids,night,board,prepare,install,finish,valid,animal,zoneOf,select,swap,extras,count,traversable,special,land,use,tick,ferry}
})(typeof window==='undefined'?globalThis:window)
