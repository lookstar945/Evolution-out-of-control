// Pure simulation. One tick = 0.125 s. Columns -5..5. Rows decrease towards the shop.
(function (root) {
  const actions = ['left','right','up','down','spring','cup','skill','return','wait'].map(id=>
    id==='wait'?{id,type:'wait',idle:true,input:{kind:'time',everyMs:125}}:
    {id,type:['spring','cup'].includes(id)?'evolve':['up','down','left','right'].includes(id)?'crawl':id})
  const byId=Object.fromEntries(actions.map(a=>[a.id,a]))
  const options=(...ids)=>[...ids,'wait'].map(id=>byId[id])
  const dirs=options('left','right','return'),fork=options('left','right')
  const fruit=[options('spring','cup','up','down','right','return'),options('spring','cup','up','down','left','return')]
  const bottom=[options('up','right','skill','return'),options('up','left','skill','return')]
  const takeoff=options('skill','down','up','return'),edge=options('up','down','skill','return')
  const walk=options('left','right','down','skill','return')
  function available(s){
    const bank=Number(s.x>0)
    if(s.phase==='fruit')return fruit[bank]
    if(s.y===12)return Math.abs(s.x)===5?bottom[bank]:s.x===0?fork:dirs
    if(s.y===11)return takeoff
    return s.y===2?walk:edge
  }
  const parameters={K1:{jumpRange:2},K2:{threshold:2}}
  const roomNames=['till','shelf','shutter']
  function layout(s,t) {
    const i=s.room
    const intro=i===0
    const gap=intro ? (s.mirror?-1:1) : t.pick([-1,1])
    const switchNeeded=intro || i===1 || i===3 || (i>3&&t.chance(.5))
    const side=switchNeeded ? -gap : gap
    const marks=intro ? 1 : i===1?0:t.int(0,1)
    const find=t.pick([-1,1])
    // Lights are fixtures on the two islands. Opening a latch persists across return trips.
    const targets=[[],[gap],[],[-1,1],[find],[-1,1]][i]
    const start=['start','oneLight','caps','bothLights','rain','bothRain'][i]
    Object.assign(s,{x:0,y:12,phase:'walk',aim:0,body:'plain',tail:side,marks,gap,
      wobble:0,sweep:0,signal:0,echo:0,home:0,decision:false,entry:roomNames[i>>1]+(i%2+1)+(gap===1?"-east":"-west"),stepAt:0,pose:'',
      targets,lit:[],start,cap:[2,3,5].includes(i)?t.int(0,47):-1,guard:0,hit:0,
      storm:i>=4?t.int(48,66):0,drip:0,wet:0,remains:null,
      dew:[[-gap*5,9],[find*5,7],[gap*2,2]],notice:start,noteAt:s.ticks,stepNo:0})
  }
  function say(s,key) {s.notice=key;s.noteAt=s.ticks}
  function fail(s,reason) {
    s.remains={x:s.x,y:s.y}
    s.errors++;if(reason==='swept')s.misses++;else s.cracks++
    s.x=0;s.y=12;s.aim=0;s.body='plain';s.phase='walk'
    s.pose='splash';s.stepAt=s.ticks;s.hit=9;s.guard=0;say(s,reason)
    if(s.cracks>=3){s.status='lost';say(s,'broken')}
  }
  function noise(s) {
    if(s.wobble)return
    s.signal=7;s.clangs++
    if(s.marks+1<parameters.K2.threshold){s.marks++;say(s,'ear')}
    else {s.marks=0;s.wobble=8;say(s,'turn')}
  }
  function advance(s,t) {
    s.crossed.push({side:Math.sign(s.prevX),body:s.body,tick:s.ticks})
    if(s.room+1===(s.goalRooms||6)) {s.status='won';say(s,'won');return}
    s.room++;layout(s,t)
  }
  function typeFor(s,d){return d===s.gap?'spring':'cup'}
  function choose(s,id) {
    if(!s.decision && s.aim) {
      s.decision=true
      const valid=typeFor(s,s.aim)===id
      s.choices.push({room:s.room,side:s.aim,gap:s.gap,marks:s.marks,tail:s.tail,body:id,valid})
      if(valid)s.good++;else s.bad++
    }
    s.body=id;s.phase='walk';s.pose='grow';s.stepAt=s.ticks
    say(s,id==='cup'?'getCup':'getSpring')
  }
  function motion(s,id,t) {
    if(id==='wait')return
    s.stepNo++
    const dir=Math.sign(s.x)
    if(id==='return') {
      s.returns++;s.guard=0
      s.x=0;s.y=12;s.aim=0;s.body='plain';s.phase='walk';s.pose='';say(s,s.start)
      return
    }
    if(s.phase==='fruit') {
      if(id==='spring'||id==='cup')choose(s,id)
      else if(id==='up') choose(s,'spring')
      else if(id==='down') choose(s,'cup')
      else if(id===(s.aim>0?'left':'right')){s.x-=s.aim;s.phase='walk';s.aim=0;say(s,s.start)}
      return
    }
    if(id==='skill'&&s.y===2&&s.cap>=0){
      s.guard=17;say(s,'shield');return
    }
    const dx=id==='left'?-1:id==='right'?1:0
    const dy=id==='up'?-1:id==='down'?1:0
    let moved=false
    if(dx && (s.y===12||s.y===2)) {
      if(Math.abs(s.x+dx)>5) {say(s,s.y===12?'goUp':'door');return}
      if(s.y===2&&s.x+dx===0&&s.lit.length<s.targets.length){say(s,'locked');return}
      s.prevX=s.x;s.x+=dx;moved=true
      if(s.y===12&&Math.abs(s.x)===3){
        s.aim=Math.sign(s.x);s.phase='fruit';say(s,'fruit')
      }else if(s.y===12&&Math.abs(s.x)<3){s.aim=0;s.body='plain';say(s,s.start)}
    }else if(Math.abs(s.x)===5) {
      const gap=dir===s.gap
      if(id==='skill' || (dy===-1&&s.y===11)){
        if(s.y===11 || s.y===12) {
          if(s.body!==typeFor(s,dir)||(gap&&parameters.K1.jumpRange<2)){
            if(id==='skill'&&s.y===11)fail(s,'crack')
            else say(s,gap?'needSpring':'needCup')
            return
          }
          if(id!=='skill'){say(s,'use');return}
          if(s.y===12){s.y=11;say(s,'use');return}
          s.y=8;s.pose=gap?'jump':'cling';s.stepAt=s.ticks
          moved=true
          if(gap)noise(s);else say(s,'quiet')
          if(s.storm&&!s.drip)s.drip=s.storm
        }else if(s.y===8&&gap&&s.body==='spring'){
          s.pose='bounce';s.stepAt=s.ticks;noise(s)
        }else if((s.y===6||s.y===7) && s.body==='spring') {
          // A second lid can also be reached by backing down to the first.
          s.y=8;s.pose='bounce';s.stepAt=s.ticks;noise(s);moved=true
        }else if(!gap&&s.y<=8&&s.y>=6&&s.tail!==dir)say(s,'goBack')
        else say(s,'forward')
      }else if(dy) {
        const y=s.y+dy
        if(y>12||y<2)return
        if(y===9){s.y=11;moved=true;say(s,'return')}
        else if(y===3||y===4||y===5){
          if(s.y===6&&s.lit.length<s.targets.length){say(s,'otherSide');return}
          if(s.tail!==dir){say(s,s.wobble?'turn':gap?'noBridge':'goBack');return}
          s.y=y;moved=true;say(s,s.wobble?'turn':'bridge')
        }else{
          s.y=y;moved=true
          if(y===11) say(s,s.body===typeFor(s,dir)?'use':gap?'needSpring':'needCup')
          if(y===8&&gap)say(s,'lid')
          if(y===6){
            if(s.targets.includes(dir)&&!s.lit.includes(dir)){s.lit.push(dir);s.echo=6}
            say(s,s.targets.length>s.lit.length?'otherSide':s.wobble?'turn':s.tail===dir?'bridge':gap?'noBridge':'goBack')
          }
          if(y===2)say(s,s.cap<0?'door':'roll')
        }
      }else say(s,'forward')
    }else if(s.y===12) say(s,'side')
    else if(s.y===2)say(s,'door')
    if(!moved)return
    if(s.y===2 && s.x===0){advance(s,t);return}
    const index=s.dew.findIndex(([x,y])=>x===s.x&&y===s.y || x===s.x&&y===9&&s.y===8)
    if(index!==-1){s.dew.splice(index,1);s.total++;s.echo=6}
  }
  function capX(s) {
    if(s.cap<0||s.cap>=24)return 0
    return 1+Math.floor(s.cap/6)
  }
  function collision(s) {
    if(s.y!==2||!capX(s)||Math.abs(s.x)!==capX(s))return
    if(s.guard){s.cap=24;s.echo=6;s.parries++;s.total++;say(s,'parry');return}
    s.remains={x:s.x,y:s.y};s.x=Math.sign(s.x)*5;s.hit=7;s.knocks++;s.errors++;say(s,'bump')
  }
  function tick(s){
    s.ticks++
    if(s.ticks>=1920){s.status='lost';say(s,'lost');return}
    if(s.cap>=0)s.cap=(s.cap+1)%48
    if(s.guard)s.guard--
    if(s.hit)s.hit--
    if(s.wet)s.wet--
    if(s.signal>0)s.signal--
    if(s.echo>0)s.echo--
    if(s.sweep>0)s.sweep--
    if(s.wobble>0 && --s.wobble===0){
      s.tail=-s.tail;s.sweep=5
      if(s.y>=3&&s.y<=5 && Math.sign(s.x)!==s.tail)fail(s,'swept')
      else say(s,'switched')
    }
    if(s.drip>0){
      if(s.drip===1&&s.wobble)return
      if(--s.drip===0){s.wet=7;noise(s);s.drip=s.storm}
    }
  }
  root.Afterglow={
    init(seed,t) {
      const s={mirror:seed%4===2,ticks:0,room:0,status:'playing',total:0,good:0,bad:0,choices:[],crossed:[],errors:0,misses:0,cracks:0,returns:0,parries:0,knocks:0,clangs:0}
      layout(s,t);return s
    },
    structureParameters:()=>({K1:{...parameters.K1},K2:{...parameters.K2}}),
    setStructureParameter(rule,key,value){
      if(!parameters[rule]||!Object.hasOwn(parameters[rule],key)||!Number.isInteger(value)||value<0||value>4)
        throw new Error('Invalid traversal parameter')
      parameters[rule][key]=value
    },
    status:s=>s.status,
    actions:available,
    capX,
    env:{
      observe(s){
        const {x,y,room,ticks,tail,marks,wobble,gap,cracks,guard,cap,drip,phase,body,targets,lit}=s
        return {x,y,room,ticks,tail,marks,wobble,gap,cracks,guard,cap,drip,phase,body,targets:[...targets],lit:[...lit],crossed:s.crossed.length}
      },
      task({scenario,difficulty},random){
        return {bank:random()<.5?-1:1,side:scenario==='preserve'?-1:1,rooms:[1,3,6][difficulty]}
      },
      setup(s,{spec}){
        s.goalRooms=spec.rooms
        s.gap=spec.bank;s.entry='till1'+(s.gap===1?'-east':'-west');s.tail=-s.gap;s.targets=[s.gap*spec.side]
        s.dew=[[-s.gap*5,9],[s.gap*5,7],[s.gap*2,2]]
        s.notice=s.start='oneLight'
      },
      verify(s){
        const doors=s.crossed.length
        return {success:s.status==='won',outcome:s.status,score:doors,metrics:{doors,correct:s.good}}
      },
      counterfactual(s){return [{...s,seed:(s.seed^1)>>>0},{...s,_rng:(s._rng^1)>>>0}]}
    },
    apply(s,a,t){
      const before=s.misses
      tick(s)
      if(s.status!=='playing'||before!==s.misses)return
      if(s.y===2&&a.id==='skill'){motion(s,a.id,t);collision(s);return}
      const bumps=s.knocks
      collision(s)
      if(bumps===s.knocks)motion(s,a.id,t)
      if(s.status==='playing')collision(s)
    },
    tags(s,a){
      if(s.phase==='fruit'&&['spring','up','cup','down'].includes(a.id)){
        const type=a.id==='up'?'spring':a.id==='down'?'cup':a.id
        return ['K1:'+(type===typeFor(s,s.aim)?'follow':'violate')]
      }
      if(s.y===8 && a.id==='skill' && s.body==='spring')return ['K2:'+(Math.sign(s.x)!==s.tail?'follow':'violate')]
      return []
    },
    phase:s=>roomNames[Math.floor(s.room/2)],
    progress(s){
      if(s.status==='won')return 1
      // Fraction of the current crossing completed, including lamps left on a previous bank.
      const side=Math.sign(s.x),need=s.targets.filter(d=>!s.lit.includes(d))
      const canReach=s.body===typeFor(s,side)
      let meters=s.y===12?Math.abs(s.x):s.y===2?19+5-Math.abs(s.x):5+12-s.y
      if(s.y>=11&&canReach)meters+=.5
      if(need.length&&side&&!need.includes(side))meters=0
      if(!need.length&&s.y>=6&&s.y<=8){
        if(s.wobble&&s.tail!==side)meters+=1
        else if(!s.wobble&&s.tail===side)meters+=2
        else if(side!==s.gap)meters=0
        else meters+=s.marks*.5
      }
      return (s.room+(meters+13*s.lit.length)/(24+13*s.targets.length))/(s.goalRooms||6)
    },
    actionContract:{tickMs:125}
  }
})(typeof window==='undefined'?globalThis:window)
