;(function(){
 const L=window.FieldGuide,S=window.Symbiosis,{say:z}=L
 // Display strings only. The simulation saves stable identifiers in all locales.
 Object.assign(L.names,{
   frogDNA:['围巾蛙舌','Scarf tongue','卷回三格内的信物、琥珀或光露。长按连走慢 35%。','Reel in items within three tiles. Held movement takes 35% longer.'],
   poolDNA:['浮水豚','Yuzu float','面朝水面，一次漂过最多五格。每次转向移动花 0.25 秒。','Float over up to five water tiles. Turning while moving costs 0.25 s.'],
   ravenDNA:['双头鸦影','Mirror crow','唤出走七步的分身。它反向移动，也能收物、点灯，会被墙挡住。','Call a twin for seven steps. It moves oppositely and picks up items or lights. Walls block it.'],
   groveDNA:['龟背花园','Walking garden','催生附近的桥和一侧睡莲，护盾 3 秒。足迹清除冰和孢子，跳飞距离少一格。','Grow a nearby bridge and one lily bank. Gain 3 s of cover. Clear ice and spores as you leave. Lose one tile of range.'],
   tabbyDNA:['橘猫扑跃','Tabby leap','沿面朝方向扑出二至三格，之后打盹约 6 秒，仍可正常走动。','Pounce two or three tiles forward, then doze about 6 s. You can still walk.'],
   slinger:['弹射蜗牛','Slingshot snail','长舌能隔空取物或点灯，范围五格。优先信物和琥珀。','Reach items and lights up to five tiles away. Tokens and amber first.'],
   raftTown:['移动生态岛','Wandering island','两侧睡莲同时生长，附近水面铺路，获得 8 秒护盾。','Grow both lily bridges and gain 8 s of cover.'],
   skyPair:['双体飞行蜗牛','Twin fliers','鸦影飞行十步，能穿墙，沿途顺便收取相邻物品和灯光。','Your twin flies through walls for ten steps and reaches adjacent items and lights.'],
   tigerShell:['橘猫寄居蜗牛','Armoured tabby','扑跃前获得 5 秒护盾，能安全穿过亮起的孢子。','Pounce with 5 s of cover, even through active spores.'],
   glassCoil:['琉璃壳','Glass shell','成功使用一次共生能力。','Use a symbiotic power once.'],
   novaCoil:['星空壳','Galaxy shell','发现两种不同的组合形态。','Discover two different hybrid forms.'],
   gearCoil:['发条壳','Clockwork shell','集齐四枚印章通关，或完成每日异变。','Finish with four stamps or win a daily.'],
   pureRun:['原生本色','Pure snail','全程拒绝巨兽基因并通关。','Finish without accepting a giant gene.'],
   unbroken:['完好如初','Unbroken','本局通关路线没有受伤或失败。','Finish with no injury or defeat on the completed route.'],
   sealedFour:['四街邮差','Night post','带四枚印章回到小卖部。','Reach the shop with all four stamps.'],
   geneFive:['一壳五兽','Five in one','同一局继承全部五种基因并通关。','Inherit all five genes and finish.'],
   foundVault:['末班车乘客','Last train','找到隐秘站台的钥匙并抵达出口。','Find the key and exit the hidden station.'],
   dailyWin:['今日幸存者','Daily survivor','完成一轮每日异变。','Complete a daily night run.']
 })
 const meta={
  acid:['酸雨来袭','Acid rain','15 秒内到伞下，或用护盾、龟背、孢子抗性挡雨。成功加时 15 秒，超时扣 4 秒。','Reach the umbrella or resist with cover, a turtle gene or spore immunity in 15 s. Gain 15 s, or lose 4 s on timeout.'],
  caravanWay:['巨兽迁徙','Giant parade','巨兽踏出一对永久脚印。站在脚印上按 F 或点「穿行」往返，第一次加时 15 秒。','A pair of tracks appears. Use F or Cross on them to travel. First crossing grants 15 s.'],
  fruitRoll:['神秘变异果','Mutant fruit','果肉里闪着微光。吃下后，效果立刻生效。','A faint glow in the fruit. The change is instant.'],
  shopCall:['小卖部广播','Shop radio','店主在找送信员。把小票送到信封标记处，加时 15 秒。','A receipt needs delivery. Visit the envelope marker for 15 s.'],
  metro:['地铁来电','Last metro','走进隐藏站台。九步内拿到钥匙再去出口，可获得 15 秒和 8 秒护盾。可以随时原路返回。','Enter a hidden platform. Get the key and exit in nine steps for 15 s and 8 s of cover. Leave freely.'],
  catWake:['橘子醒了','Cat awake','猫尾在两个落点间来回摆。12 秒内点「搭尾」跳到 F 标记，加时 15 秒。可免费返程一次。','The tail alternates between two landings. Use F in 12 s to ride for +15 s. One free return.'],
  quickRegen:['基因沸腾','Fast genes','普通共生能力只需冷却两秒。','Basic powers recharge in two seconds.'],
  shortClock:['匆忙一夜','Short night','每站少一分钟，留意路边的光露。','One less minute per stop. Find dew.'],
  nightRain:['绵绵雨季','Rainy season','每 15 秒随机长出光露。','New dew grows every 15 seconds.'],
  glassHeart:['薄壳出门','Fragile shell','每站出发时少一颗心。','Start each stop with one less heart.'],
  powerGarden:['绿荫庇护','Green cover','每站出发自带 12 秒护盾。','Begin each stop with 12 s of cover.'],
  shyCat:['浅眠橘子','Light sleeper','橘猫打盹 8 秒，屋顶额外增加 10 秒。','Cat rests 8 s after each pounce. Extra 10 s on the roof.'],
  brightDew:['浓缩光露','Strong dew','每颗光露额外加时 4 秒。','Each drop of dew grants 4 extra seconds.']
 }
 const words={
  bodyOn:['共生成功！点上方绿色按钮或按 E 使用','Bonded! Use the green button or E.'],bodyOff:['回到普通形态，可随时换回','Basic form. Switch back any time.'],
  refused:['未继承，时间增加 15 秒','Gene passed. +15 s'],drawnIn:['长舌够到了！','Got it!'],twinStart:['鸦影出现，试着朝目标反方向走','Twin ready. Walk away from the target.'],twinFound:['鸦影有发现！','Your twin found something!'],rootsUp:['桥长好了，护盾已开启','Bridge grown. Shield on.'],
  selectGene:['点左上角选择基因','Choose a gene at top left.'],restGene:['能力恢复中，仍可移动','Recharging. You can walk.'],twinWalking:['分身在跟着你走','Your twin mirrors you.'],faceWater:['先贴近水边，朝水面走一步','Stand by the water and face it.'],noParcel:['靠近信物、琥珀或灯再试','Move closer to items or lights.'],faceLeap:['面朝有落点的方向再扑','Face a landing before pouncing.'],backShell:['先按技能收回壳','Recall your shell first.'],
  heard:['有新动静！点上方橙色按钮或按 F','New signal. Tap the amber button or F.'],notReady:['再往前走几步，留意广播','Move a few steps and watch the radio.'],
  wet:['没赶到伞下，扣 4 秒','Caught in the rain. −4 s'],safeRain:['躲过酸雨，加时 15 秒','Safe from rain. +15 s'],eventOver:['机会过去了，仍可正常过关','Window closed. Keep going.'],metroLeave:['回到原站，未消耗步数','Back at the stop. No steps spent.'],metroFound:['末班车赶上了！加时 15 秒，护盾 8 秒','Last train! +15 s and 8 s cover.'],
  passSignal:['继续赶路','Back on the trail.'],hideRain:['快去绿色雨伞处躲雨','Reach the green umbrella!'],dropShop:['去绿色信封处送小票','Visit the green envelope.'],parcelHome:['送达小票，加时 15 秒','Receipt delivered. +15 s'],passage:['脚印已连通，现在可以点「穿行」','Tracks linked. Tap Cross now.'],
  catLift:['搭尾加时 15 秒，可按 F 免费返程','+15 s. Use F to return once.'],rideHome:['橘子把你送回来了','Back with Marmalade.'],catRoad:['看准 F 标记，点「搭尾」跳过去','Time your ride to the F marker.'],seekMark:['站到发光标记处','Stand on the glowing marker.'],shortcut:['抄近路，加时 15 秒','Shortcut! +15 s'],
  fruit0:['回满生命，扣 8 秒','Full health, lose 8 s'],fruit1:['加时 20 秒，扣一颗心，至少保留一颗','Gain 20 s, lose one heart, minimum one'],fruit2:['护盾 16 秒，连走减速 8 秒','16 s of cover, slower movement for 8 s']
 }
 const oldT=L.t,oldIntro=L.intro
 L.t=k=>words[k]?.[L.en]??meta[k]?.[L.en]??oldT(k)
 L.intro=k=>meta[k]?.[2+L.en]??oldIntro(k)
})()
window.SymUI=function({$,log,L,el,show,content,actions,button,clicks,badge,line,dismiss,execute,home,help,lab,album,read,refresh}){
 const S=window.Symbiosis,M=window.Migration,N=window.NightWords,{t,intro,say:z}=L
 const activeName=id=>({frogDNA:z('卷物','Reel'),slinger:z('弹舌','Fling'),poolDNA:z('漂浮','Float'),ravenDNA:z('分身','Twin'),skyPair:z('飞影','Fly'),groveDNA:z('生长','Grow'),raftTown:z('筑岛','Isle'),tabbyDNA:z('扑跃','Leap'),tigerShell:z('甲跃','Leap')})[id]
 const formula=id=>({
   slinger:z('围巾蛙舌 ＋ 弹簧腿','Scarf tongue + Springs'),
   skyPair:z('双头鸦影 ＋ 膜翼','Mirror crow + Wings'),
   raftTown:z('浮水豚 ＋ 龟背花园','Yuzu float + Walking garden'),
   tigerShell:z('橘猫扑跃 ＋ 龟背花园或重甲巨壳','Tabby + Walking garden or Titan shell')
 })[id]
 const benefits=[z('卷回三格内的物品。','Reel in items within three tiles.'),z('靠近水边，朝水面走一步，再按 E 漂过最多五格。','Face the water at its edge. E crosses up to five tiles.'),z('唤出分身，替你收物、点灯，持续七步。换膜翼能让它飞过墙。','Call a twin for seven steps. Switch to Wings to fly over walls.'),z('长出一侧睡莲和附近的桥，获得 3 秒护盾。','Grow one bank of lilies and gain 3 s of cover.'),z('朝面前扑出二到三格，打盹时仍可正常走动。','Leap two or three tiles. Walk while dozing.')]
 const limits=[z('长按连走耗时多 35%','Held steps take 35% longer'),z('转向移动多花 0.25 秒','Turns cost 0.25 s'),z('分身反向移动','Twin moves in reverse'),z('跳跃、滑翔少一格','One less tile of range'),z('扑跃后暂时不能再扑','Brief rest after each pounce')]
 const art=['mint','village','bloom','radio','crystal','awake']
 const jobLabel=j=>t(j.id)+(j.state==='open'?' !':'')
 function splice(s){
   const id=S.donor(s),form=S.idOf(s,id),f=s.field
   show('splice',(s.trek.fast?z('共生夜行 ','Night ')+(f.z+1)+'/5':z('远征 ','Trip ')+(s.room+1)+'/16')+'  ·  '+N.title(f),z('继承','Bond with ')+t(M.ids[f.z])+z('的基因？','?'),form,Math.min(3,f.z))
   const box=el('div','','spliceCard')
   const stamp=el('div','','dnaStrip')
   const mixWith=form==='raftTown'?'poolDNA':form==='tigerShell'?(s.sym.owned.includes('groveDNA')?'groveDNA':'giant'):s.form
   stamp.append(badge(M.ids[f.z]),el('span','+'),badge(mixWith),el('span','→'),badge(form))
   const info=el('div')
   info.append(el('b',t(form)),el('span',formula(form)||z('独立共生能力','Giant power')))
   box.append(stamp,info)
   content.append(box)
   line(form===id?benefits[f.z]:intro(form),'story')
   line(z('代价 · ','Cost · ')+limits[f.z],'caution')
   if(f.prior)line(N.receipt(s,f.z-1),'incoming')
   line(z('点亮 ','Light ')+s.lampGoal+z(' 盏灯后去门口。',' beacons, then reach the gate. ')+N.tip(s),'focus')
   if(!f.z)line(z('方向键或点地砖移动。空格用爪印，E 用共生能力。点左上角或按 G 换基因。','Move with arrows or taps. Space at paws, E for your gene. Pick up the token to stamp it.'),'subtle')
   else if(f.z<4)line(z('捡信物并使用爪印，回礼是','Collect the token and use a paw for ')+N.benefits[f.z][f.lane],'subtle')
   else line(z('第二响后 ','After ring two, ')+(f.grace/8)+z(' 秒换岸。被困在上方也能响铃叫回橘子。',' s to clear the tail. Upper paws call it back.'),'subtle')
   button(z('继承并出发','Inherit'),()=>execute('inherit'),true).dataset.dna='inherit'
   button(z('放弃 · +15 秒','Pass · +15 s'),()=>execute('passGene')).dataset.dna='passGene'
   button(z('帮助','Guide'),help);button(z('回首页','Home'),home)
 }
 function gear(s){
   show('genome',z('共生基因  ·  ','Genes  ·  ')+s.sym.owned.length+'/5',z('选择共生基因','Choose a gene'))
   line(z('每次激活一种基因。普通形态能解除副作用。','One active gene. Return to normal to remove its tradeoff.'),'subtle')
   const list=el('div','','entries');content.append(list)
   for(const id of [...s.sym.owned,'']){
     const form=S.idOf(s,id),b=el('button','','entry pickGene'),words=el('div')
     words.append(el('b',form?t(form):z('普通形态','Neutral')),el('span',form?intro(form):z('保留学过的基因，穿戴收藏外观。','Keep your genes and wear your collectible shell.')))
     b.dataset.equip=id||'neutral'
     b.append(badge(form||window.bondLook||'plain'),words)
     if(id){const k=[0,2,3,4].indexOf(S.bases.indexOf(id)),recipe=S.blends[k<0&&id==='poolDNA'?1:k]
        words.append(el('small',limits[S.bases.indexOf(id)]+' · '+formula(recipe)))}
     b.setAttribute('aria-pressed',String(s.sym.active===id))
     if(s.sym.active===id)b.classList.add('chosen')
     list.append(b);clicks(b,()=>{dismiss();execute(id||'neutral')})
   }
   button(z('返回','Back'),dismiss,true)
 }

 function hall(mode=0){
   const record=log.data,seen=k=>record.book.includes(k)
   const groups=[[...S.bases,...S.blends],S.looks,S.badges]
   const labels=[z('共生','Genes'),z('外观','Shells'),z('成就','Feats')]
   const list=groups[mode],title=z('进化馆','Gene gallery')
   show('gallery',title+'  ·  '+list.filter(seen).length+' / '+list.length,labels[mode])
   const tabs=el('div','','tabs');content.append(tabs)
   labels.forEach((label,i)=>{const b=button(label,()=>hall(i),false,tabs);b.classList.toggle('chosen',mode===i);b.dataset.tab=i})
   const grid=el('div','','showcase');content.append(grid)
   const preview=el('div','','dnaCaption');content.append(preview)
   function pick(k){
     for(const x of grid.children)x.setAttribute('aria-pressed',String(x.dataset.view===k))
     preview.replaceChildren()
     preview.append(el('b',t(k)+(seen(k)?' ✓':' · '+z('未发现','Locked'))))
     if(formula(k))preview.append(el('small',formula(k)))
     preview.append(el('span',intro(k)))
     if(mode===1&&seen(k)){
       const wearing=record.look===k
       button(wearing?z('恢复原壳','Reset shell'):z('穿戴外观','Wear shell'),()=>{
         log.equip(wearing?'':k);window.bondLook=log.data.look;hall(1)
       },false,preview).dataset.wear=k
     }
   }
   const marks=['plain','shell','reed','skyPair','radio','novaCoil']
   list.forEach((k,i)=>{
     const b=el('button','',seen(k)?'discovered':'unseenSkin')
     b.dataset.view=k;b.append(badge(mode===2?marks[i]:k),el('b',t(k)))
     if(seen(k))b.append(el('i',k===record.look?'★':'✓'))
     grid.append(b);clicks(b,()=>pick(k))
   })
   pick(mode===1&&record.look||list.find(seen)||list[0])
   if(mode===1)line(z('外观只在普通形态显示。点左上角可以切换。','Skins appear in neutral form. Switch at top left.'),'subtle')
   button(z('返回','Back'),()=>{if(window.tripOpen)album();else{dismiss();refresh()}},true)
   if(!window.tripOpen)button(z('六槽试炼','Six-slot trial'),lab)
 }
 function omen(s){
   const j=s.sym.job
   show('omen',z('异变信号  ·  ','Signal  ·  ')+N.title(s.field),t(j.id),art[S.events.indexOf(j.id)],Math.min(3,s.field.z))
   line(intro(j.id),'story')
   if(j.id==='fruitRoll')line(t('fruit'+j.roll),'focus')
   line(z('可以不接，本站目标不会改变。','Optional. Your main objective stays the same.'),'subtle')
   button(j.id==='metro'?z('进入站台','Enter'):z('接受','Accept'),()=>execute('accept'),true).dataset.signal='accept'
   button(z('继续赶路','Pass'),()=>execute('decline')).dataset.signal='decline'
   button(z('回首页','Home'),home)
 }
 function vault(s){
   const j=s.sym.job,rows=S.metroMaps[j.roll]
   show('vault',z('隐藏站台  ·  剩 ','Hidden platform  ·  ')+j.moves+z(' 步',' moves'),j.key?z('钥匙到手，去右下角','Key found. Reach the exit.'):z('取钥匙，再去右下角','Find the key, then leave.'))
   const grid=el('div','','platform');content.append(grid)
   rows.join('').split('').forEach((tile,p)=>{
     const isHere=j.index===p,delta=p-j.index
     const b=el('button','',isHere?'standing':tile==='#'?'closed':'')
     if(isHere)b.append(badge(S.idOf(s)||'plain'))
     else if(tile==='K'&&!j.key)b.textContent='⚿'
     else if(tile==='E')b.append(badge('door'))
     else b.textContent=tile==='#'?'▥':'·'
     if(tile==='K'&&!j.key&&!isHere){b.classList.add('brass');b.textContent=z('钥匙','Key')}
     b.disabled=isHere||tile==='#'||(Math.abs(delta)!==4&&(Math.abs(delta)!==1||Math.abs(p%4-j.index%4)!==1))
     b.dataset.floor=p;grid.append(b)
     clicks(b,()=>execute(VaultDir(delta)))
   })
   line(z('点相邻亮格，或按方向键。主关卡计时已暂停。','Tap adjacent lit tiles or use arrow keys. The main timer is paused.'),'subtle')
   button(z('离开站台','Leave'),()=>execute('quitCave'))
   button(z('回首页','Home'),home)
 }
 const VaultDir=d=>({[-4]:'up',4:'down',[-1]:'left',1:'right'})[d]
 function hud(s){
   const gear=$('where'),act=$('abilityKey'),news=$('news')
   gear.disabled=!s.sym;gear.title=z('更换共生基因 · G','Change gene · G')
   gear.classList.toggle('selectable',!!s.sym?.owned.length)
   const b=s.sym,j=b?.job
   act.hidden=!b?.active;news.hidden=!j||['passed','late'].includes(j.state)||j.state==='won'&&j.id!=='caravanWay'&&j.back==null
   const set=(item,label)=>{if(item.textContent!==label)item.textContent=label}
   if(!act.hidden){
     const a=S.plan(s),cd=Math.max(b.timer,b.nap)
     const name=cd?Math.ceil(cd/8)+'s':b.echo?z('影 ','Twin ')+b.echo.n:activeName(S.idOf(s))||z('收壳','Shell')
     set(act,'E '+name)
     act.classList.toggle('faded',!a.ok);act.title=t(S.idOf(s))+' · '+(a.ok?intro(S.idOf(s)):t(a.reason))
   }
   if(!news.hidden){
     const waiting=j.state==='waiting',open=j.state==='open'
     const label=waiting?z('预告','Soon'):open?t(j.id):j.id==='catWake'?(j.state==='won'?z('返程','Return'):z('搭尾','Ride')):j.id==='caravanWay'?z('穿行','Cross'):j.id==='acid'?z('避雨','Rain'):j.id==='metro'?z('站台','Metro'):z('送信','Mail')
     set(news,(waiting?'':'F ')+label+(j.left&&j.state==='active'?' '+Math.ceil(j.left/8)+'s':''))
     news.dataset.state=j.state;news.title=jobLabel(j)
   }
 }
 function extra(s){
   const b=s.sym,id=S.idOf(s)
   if(!b)return
   if(id)line(t(id)+' · '+intro(id),'story')
   line(z('点左上角或按 G 换基因，E 发动共生，F 查看橙色事件。原技能仍用空格。','Top left or G changes genes. E uses a gene, F handles events. Space uses the base skill.'),'subtle')
   if(b.rule)line(t(b.rule)+' · '+intro(b.rule),'incoming')
 }
 function signal(s){
   const j=s.sym.job
   if(!j)return
   if(j.state==='waiting'||j.state==='active'&&S.jumpTarget(s)<0){
     show('forecast',z('街区异变','Signal'),t(j.id),art[S.events.indexOf(j.id)],Math.min(3,s.field.z))
     line(intro(j.id),'story')
     if(j.state==='waiting')line(z('再走 ','Walk ')+Math.max(0,j.trigger-s.steps)+z(' 步，或等信号亮起，按 F 接听。',' more steps or wait for the signal, then use F.'),'focus')
     button(z('返回','Back'),dismiss,true);return
   }
   execute('listen')
 }
 function daily(seed,slot,go,resume){
   show('calendar',z('每日异变  ·  ','Daily  ·  ')+seed,t(S.dailyKey(seed)),'novaCoil',2)
   line(intro(S.dailyKey(seed)),'focus')
   line(z('五站独立挑战。北京时间零点换规则和地图。通关解锁发条壳。','Five separate stops. New rule and map at midnight Beijing time. Win the clockwork shell.'),'story')
   if(slot&&slot.state.seed!==seed){
     line(z('新挑战会替换未完成的每日进度。夜行和远征保留。','Starting replaces the previous daily only.'),'caution')
     button(z('继续原挑战','Resume previous'),()=>resume(slot))
   }
   button(slot?.state.seed===seed?z('继续挑战','Resume'):z('开始挑战','Start'),go,true)
   button(z('回首页','Home'),dismiss)
 }
 function summary(s){
   const b=s.sym
   line(z('继承 ','Genes ')+b.owned.length+'/5 · '+z('能力发动 ','Powers ')+b.uses+z(' 次  ·  事件完成 ',' · Signals ')+b.successes,'incoming')
   const earned=b.seen.filter(k=>S.badges.includes(k)||S.blends.includes(k))
   if(earned.length)line(earned.map(t).join('  /  '),'subtle')
 }
 return {gear,splice,omen,vault,hall,extra,signal,hud,daily,summary}
}
