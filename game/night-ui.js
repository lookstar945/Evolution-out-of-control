// Guardian story, route previews and dynamic hints. The preview uses the playable board.
;window.NightWords=(()=>{
 const M=window.Migration,{t,say:z,en}=window.FieldGuide
 const routes=[
  [['芦苇邮局','Reed post'],['萤铃浅滩','Bell shoal']],
  [['融冰码头','Ice quay'],['浮橘渡口','Yuzu ferry']],
  [['失物月台','Lost platform'],['晚钟隧道','Dusk tunnel']],
  [['屋顶信箱','Sky mailbox'],['风铃花园','Wind garden']],
  [['橘子，翻个身！','Roll over!']]
 ]
 const title=f=>routes[f.z][f.lane][en]
 const benefits=[
  [z('水豚随叫随到','Board Yuzu instantly'),z('渡口冰面融化','Thaw the next dock')],
  [z('双头鸦免费开闸','Get a free key'),z('晶矿变成光露','Turn quartz to dew')],
  [z('龟背左桥先长好','West bridge sprouts'),z('上岛护盾 15 秒','15 s of cover')],
  [z('猫尾预警延至 2 秒','2 s tail warning'),z('屋顶多 25 秒','25 s on the roof')]
 ]
 const forecasts=[
  [z('湿管绕行，点两盏灯','Pipes · 2 lights'),z('避开红圈，点一盏灯','Spores · 1 light')],
  [z('两岸各有一盏灯','Two shore lights'),z('贴岸走，一盏灯','One shore light')],
  [z('穿晶矿，点三盏灯','Three relays'),z('穿过孢子，一盏灯','Spores · 1 light')],
  [z('三盏灯，湿管绕行','Pipes · 3 lights'),z('两盏灯，留意红圈','Spores · 2 lights')]
 ]
 const tip=s=>[
   z('到金爪印上按技能，让蛙婆婆把你卷过河。','Use a gold paw for a tongue ride across.'),
   s.field.prior===1?z('水豚在等你，站到爪印上就能搭船。','Yuzu is waiting. Ride from either paw.'):z('爪印上吹哨搭船，吸盘足可防滑。','Ride at a paw. Whistle if needed. Suckers grip ice.'),
   s.field.prior===1?z('在爪印上领钥匙开双闸。','Claim your key on the paw to open both gates.'):z('到爪印上用最多 8 秒换钥匙，晶簇角可碎矿。','Trade up to 8 s at the paw. Horn breaks quartz.'),
   z('在两枚爪印上分别催芽。数字灯按 1、2 的顺序点亮。','Grow a bridge at each paw. Light 1 before 2.'),
   z('沿尾巴点灯再返回。爪印上响两次换岸。','Cross the tail, light the lamp, come back. Ring twice at a paw to switch.')
 ][s.field.z]
 const seal=f=>f.lane?z('铃','Bell'):z('信','Mail')
 const shore=s=>s.map.indexOf(s.field.tail?'K':'H')%11<5?z('左岸','West'):z('右岸','East')
 const receipt=(s,n=s.trek.marks.length-1)=>{
   const v=s.trek.marks[n]
   return v?z('回礼 · ','Gift · ')+benefits[n][v-1]:n<0?'':z('上站未集齐信物与爪印','No stamp at the last crossing')
 }
 function status(s){
   const f=s.field
   if(f.warn)return z('换岸 ','Switch ')+(f.warn/8).toFixed(1)+'s'
   if(f.z===4)return shore(s)+' · '+(f.marks?z('再响一次','Ring again'):z('猫尾桥','Tail'))
   return seal(f)+' · '+(f.grabbed?f.used?z('已盖章 ✓','Stamped ✓'):z('待盖章','Use paw'):z('未拾取','Find it'))
 }
 function prompt(s){
   const a=M.special(s)
   if(s.field.z===4&&s.pos<33&&s.map.indexOf(s.field.tail?'K':'H')%11===s.pos%11&&!s.field.marks&&!s.field.warn)
     return s.map[s.pos-22]==='T'?z('往上点灯，再沿尾巴原路返回','Light the lamp above, then come back.'):z('沿猫尾回下方，再按两次技能换岸','Go back down the tail, then ring twice.')
   return !a?.ok?t(a?.kind):z('按技能 · ','Use · ')+t(a.kind)+(a.kind==='keyTrade'?z('（最多 8 秒）',' (up to 8 s)'):'')
 }
 const counts=s=>z('信 ','Mail ')+M.count(s,1)+'  ·  '+z('铃 ','Bells ')+M.count(s,2)
 const hints={letters:z('盖章的信达到 3 封','Stamp at least 3 letters'),bellsong:z('盖章的铃达到 3 只','Stamp at least 3 bells'),tidehome:z('信与铃各盖章 2 次','Stamp 2 letters and 2 bells')}
 function report(s){
   return s.trek.marks.map((v,i)=>title({z:i,lane:s.trek.routes[i]})+(v?' ✓':' ×')).join('  /  ')
 }
 return {routes,title,tip,benefits,forecasts,receipt,seal,status,prompt,counts,hints,report,shore}
})()
window.NightRoad=function({el,show,content,line,button,clicks,execute,dismiss,help,home,log,newMap}){
 const M=window.Migration,N=window.NightWords,{t,say:z}=window.FieldGuide
 function mini(spec,lane){
   const a=el('canvas');a.width=a.height=99
   a.setAttribute('aria-hidden','true')
   const ctx=a.getContext('2d'),colors={'#':'#172a40','~':'#2cccb4','*':'#ff88b9','!':'#e45772','i':'#83ceff','%':'#a66d95','v':'#377771',l:'#70ba70',D:'#ffa436',G:'#ffe976',Q:lane?'#ff9948':'#a4ffdd',E:'#faf8c5',S:'#7bfff4'}
   ctx.fillStyle='#081e37';ctx.fillRect(0,0,99,99)
   spec.map.forEach((k,i)=>{
     if(k==='-')return
     const x=i%11*9,y=Math.floor(i/11)*9
     ctx.fillStyle=colors[k]||('T12'.includes(k)?'#fbbe78':'#466981')
     ctx.fillRect(x,y,8,8)
     if('QGS'.includes(k)){
       ctx.strokeStyle='#091931';ctx.lineWidth=2;ctx.strokeRect(x-1,y-1,10,10)
       ctx.fillStyle='#fff9db';ctx.fillRect(x+2,y+2,3,3)
     }
   })
   return a
 }
 function fork(s){
   const j=M.zoneOf(s),prev=log.history.find(r=>r.fast===s.trek.fast&&!!r.daily===!!s.sym?.rule&&r.seed===s.seed&&r.routes)
   show('crossroads',z('巨兽岔路  ','Crossing ')+(j+1)+' / 4   ·   '+N.counts(s),t(M.ids[j]),M.ids[j],j)
   if(j)line(N.receipt(s),'incoming')
   else line(z('替小卖部送封信，还是带只铃？','Deliver mail or carry a bell for the shop?'),'story')
   if(s.sym?.rule)line(t(s.sym.rule)+' · '+window.FieldGuide.intro(s.sym.rule),'incoming')
   const cards=el('div','','riverLanes');content.append(cards)
   for(const lane of [0,1]){
     const spec=M.board(s.seed,j,lane,s.trek.marks.at(-1)||0)
     const id=lane?'bell':'letter',b=el('button','','riverCard'),text=el('span')
     b.dataset.lane=id
     const head=el('b',N.title(spec.field));head.prepend(el('strong',N.seal(spec.field)))
     if(prev?.routes[j]===lane)head.append(el('small',z('上局','Last')+(prev.marks?.[j]?' ✓':' ×')))
     text.append(head,el('span',N.forecasts[j][lane]+' · '+t(spec.sky)),el('em','→ '+N.benefits[j][lane]))
     b.append(mini(spec,lane),text);cards.append(b);clicks(b,()=>execute(id))
   }
   line(z('拾取信物，在金色爪印上用技能。出门时盖章，下一只巨兽会回礼。','Find the token and use a gold paw. Leave to stamp it and get a gift at the next giant.'),'subtle')
   if(!j)line(z('集齐 3 封信、3 只铃或各 2 件，可解锁不同结局。','Find 3 letters, 3 bells or 2 of each for different endings.'),'smallprint')
   if(s.trek.fast&&!s.sym?.rule)button(z('换地图码','Change code'),()=>newMap(s.seed,true))
 }
 function dawn(s){
   show('nightfall',N.counts(s),z('屋顶传来一声喵','A meow on the roof'),'marmalade',3)
   line(N.receipt(s),'incoming')
   line(z('橘子用尾巴堵住了最后一道水沟。你还记得收银台的铃声吗？','Marmalade has blocked the last canal with a tail. Remember the bell by the till?'),'story')
   line(N.report(s),'smallprint')
   button(z('去找橘子','Find Marmalade'),()=>execute('finale'),true)
 }
 function guide(s){
   const f=s.field
   line(N.tip(s),'focus')
   if(f.z===4)line(z('上岸后若被困，也能在爪印上把尾巴叫回来。第二声响后 ','Use an upper paw to call the tail back. After ring two, you have ')+(f.grace/8)+z(' 秒换岸，留在旧尾巴上会被弹回。最后回下方的门。',' s to clear the old tail. Finish at the lower gate.'),'story')
   else line(z('捡','Pick up ')+(f.lane?z('金铃','the bell'):z('信封','the letter'))+z('，用过爪印再出门，可让',' and use a paw. Your next gift · ')+N.benefits[f.z][f.lane]+z('。','.'),'story')
 }
 function brief(s){
   const f=s.field,id=M.ids[f.z],fast=s.trek.fast
   show('brief',(fast?z('巨兽夜行 ','Night run ')+(f.z+1)+'/5':z('街区远征 ','Expedition ')+(1+(s.room>>2))+'–'+(1+s.room%4))+'  ·  '+t(id),N.title(f),id,Math.min(f.z,3))
   if(f.prior)line(N.receipt(s,f.z-1),'incoming')
   line(z('点亮 ','Light ')+s.lampGoal+z(' 盏灯，再去发光的门。',' beacons, then reach the glowing door.'),'story')
   guide(s)
   if(fast&&!f.z)line(z('方向键移动，空格用技能，数字换形。手机可点地砖或按下方按键。每站限时 3 分钟。','Arrows move, Space uses skills, numbers change form. Tap tiles or controls. Three minutes per stop.'),'subtle')
   if(s.gift>=0)line(z('收音机送来了回礼','A radio gift arrived'),'spark')
   line(z('地图码 ','Route ')+s.seed+'  ·  '+(log.warning?t(log.warning):t('saved')),'smallprint')
   button(s.age?z('继续前进','Resume'):z('出发','Go'),dismiss,true)
   button(z('怎么走','Guide'),help);button(z('回首页','Home'),home)
 }
 function summary(s){
   line(N.counts(s)+'  ·  '+z('隐藏结局需要 3 信、3 铃或各 2 件','Hidden endings need 3 letters, 3 bells or 2 each'),'subtle')
   if(s.trek.marks.length)line(N.report(s),'smallprint')
 }
 function compare(s){
   const [run,...earlier]=log.history
   const prev=earlier.find(r=>r.fast===s.trek.fast&&!!r.daily===!!s.sym?.rule&&r.seed===s.seed)
   if(!prev||!run)return
   const delta=n=>n>0?'+'+n:String(n)
   const stamps=r=>r.marks?.filter(Boolean).length||0
   const metrics=z('步数 ','Steps ')+delta(run.steps-prev.steps)+'  ·  '+z('琥珀 ','Amber ')+delta(run.amber-prev.amber)+'  ·  '+z('盖章 ','Stamps ')+delta(stamps(run)-stamps(prev))
   const row=line('','pace')
   row.append(el('b',z('和上次同图通关相比','Since your last win on this map')),el('span',metrics))
 }
 return {fork,dawn,guide,brief,summary,compare}
}
