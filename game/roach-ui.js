window.RoachUI=function($,audio){
 const G=CrumbRun,{en,say:z}=FieldGuide,screen=$('roach'),dialog=$('rPop'),map=$('rMap')
 const img=new Image(),wood=new Image(),art=NightPantry(map,img,wood)
 const params=new URLSearchParams(location.search),slot='afterglow:roach:38',num=Number(params.get('roach'))
 const validCode=n=>Number.isSafeInteger(n)&&n>0&&n<=4294967295
 const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]||38
 const facts={
   wing:[z('飞天小强','Sky skipper'),z('飞翼蛋糕','Wing cake'),z('花 1 格飞过障碍。风会改变距离，先看落点。','Spend 1 to fly over obstacles. Check wind-dependent landings.'),11],
   veil:[z('透明甲壳','Glass shell'),z('隐形汽水','Invisible fizz'),z('花 1 格隐身 4.6 秒。安全，但走得慢。','Spend 1 for 4.6 s of invisibility. You move slower.'),10],
   twin:[z('分身繁殖','Stunt doubles'),z('双生奶酪','Twin cheese'),z('花 2 格放出分身，引开灯光和扫帚 6.4 秒。','Spend 2 on decoys that distract lights and brooms for 6.4 s.'),4],
   iron:[z('铁胃','Iron gut'),z('硬壳脆饼','Crate cracker'),z('能直接啃穿木箱补能量。体型变大，步子慢一点。','Eat crates for energy. A bigger belly slows you down.'),6],
   feel:[z('超长触须','Long feelers'),z('发光薄荷','Neon mint'),z('提前 4 秒感知开灯。触须经过家具时容易被绊住。','See lights 4 s ahead. Feelers snag beside furniture.'),5],
   life:[z('不死之躯','Second chance'),z('复生糖浆','Phoenix syrup'),z('受伤耗尽体力时复活一次，随后随机变异。超时无效。','Revive after a fatal hit once, then mutate. Does not stop the clock.'),10]
 }
 const story=[
  z('小卖部的夜宵还剩两块奶酪。点地板走过去，吃齐再钻进上方的通风口。','Tap the floor to walk. Eat both cheeses, then enter the vent at the top.'),
  z('冰柜门没关严。蓝光里的暴露速度翻倍，关灯后还要等蓝光退去。','The fridge is ajar. Its blue beam doubles exposure and lingers after lights out.'),
  z('有人在搬货。橙色格子会被推车占住，小心回去时路已经变了。','Stock is moving. The trolley takes the orange tile and changes the route.'),
  z('打烊前的最后一次大扫除。看清红线，来不及就试试垃圾桶的秘密出口。','Closing time. Watch the red row. The bin has a secret way out.'),
  z('天亮前最后一趟。带齐四块奶酪，回到小卖部屋顶。五枚星盖能打开一桌秘密夜宵。','Bring four cheeses to the roof. Five star caps unlock a secret banquet.')
 ]
 const ends={
   feast:[z('星盖夜宴','Midnight feast'),z('五枚星盖拼成一张桌子。蜗牛切奶酪，壁虎点灯，蚁群抬来了草莓蛋糕。今晚没人再把你扫走。','Five caps make a table. Snail slices cheese, Gecko lights the lamp and the ants bring cake. You have a seat.'),11],
   bin:[z('垃圾桶头等舱','First class trash'),z('别人走了五站，你却发现垃圾车直达屋顶。小强叼着奶酪，在桶盖上挂了块牌子。下班车，明晚见！','The rubbish cart goes straight to the roof. You hang a sign on its lid. Last ride tomorrow night!'),7],
   home:[z('灯灭了，开饭！','Lights out, dinner!'),z('卷帘门合上了。你把奶酪分给屋顶的新邻居，悄悄藏起最后一角，留作明天的早餐。','The shutters close. You share the haul with your rooftop neighbours and save one corner for breakfast.'),4]
 }
 const eventName={broom:z('扫帚','Broom'),fridge:z('冰柜','Fridge'),cart:z('推车','Cart')}
 const clock=n=>Math.floor(Math.ceil(n/10)/60)+':'+String(Math.ceil(n/10)%60).padStart(2,'0')
 const sec=n=>Math.ceil(Math.max(0,n)/10)+'s'
 const name=()=>G.rooms[s.room].name[en]
 const node=(tag,txt='',cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=txt;return el}
 const put=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t}
 const bind=(el,act)=>{el.onclick=e=>{e.preventDefault();audio.unlock();act()};return el}
 let record={version:38,id:'',run:null,log:[]},warning='',s=null,actions=[],pending=0,page='',prev=0,carry=0,lastDraw=0,anim=0
 let path=[],held=null,buffer=null,aim=false,tip='',tipEnd=0
 function load(){
   try{
     const raw=localStorage.getItem(slot)
     if(!raw)return
     const val=JSON.parse(raw)
     const restored=val.run&&G.replay(val.run.seed,val.run.actions)
     if(val.version!==38||typeof val.id!=='string'||!Array.isArray(val.log)||val.log.length>10||
        !val.log.every(h=>validCode(h.seed)&&Object.hasOwn(ends,h.ending)&&['total','stars','bins','hits','retries','flips'].every(k=>Number.isSafeInteger(h[k])&&h[k]>=0))||
        val.run&&(!restored||restored.phase==='win'))throw Error('save')
     record=val
   }catch{warning=z('原记录保留，本页只做临时记录。','Save unavailable. This session stays in memory.')}
 }
 function save(){
   if(!s)return
   record.run=s.phase==='win'?null:{seed:s.seed,actions}
   if(warning)return
   try{
     const old=JSON.parse(localStorage.getItem(slot))
     if((old?.id||'')!==record.id){warning=z('另一页已有新记录，这一页不会覆盖它。','A newer save exists in another tab.');return}
     record.id=random().toString(36)+'-'+random().toString(36)
     localStorage.setItem(slot,JSON.stringify(record))
   }catch{warning=z('浏览器存储不可用，进度留在本页。','Storage unavailable. Progress stays in this tab.')}
 }
 function refresh(){
   const old=record.run&&G.replay(record.run.seed,record.run.actions)
   $('roachStart').querySelector('span').textContent=old?z('小强 ','Roach ')+(old.room+1)+'/5':z('小强夜盗','Roach')
 }
 function icons(){
   for(const [id,i] of [['roachIcon',0],['rPortrait',0],['rWedge',4],['rLid',5],['rPotion',10],['rNap',2]])art.icon($(id),i)
 }
 function stop(){held=null;buffer=null;path=[];aim=false}
 function paint(t){if(s)art.scene(s,t,carry/100,path,$('soft').checked,aim)}
 function show(k,title,id=4,hero=0){
   stop();page=k;dialog.dataset.page=k
   $('rBody').replaceChildren();$('rActions').replaceChildren()
   put('rTag',z('小强夜盗','Night shift')+'  ·  #'+s.seed+'  /  '+(s.room+1)+'/5')
   put('rHead',title);put('rToast',warning)
   art.icon($('rStar'),hero);art.icon($('rProp'),id)
   if(!dialog.open)dialog.showModal()
   dialog.scrollTop=0
 }
 const focus=()=>{(dialog.querySelector('.primary')||dialog.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});dialog.scrollTop=0}
 function line(t,cls=''){$('rBody').append(node('p',t,cls))}
 function btn(t,fn,main=false,container=$('rActions')){
   const b=node('button',t,main?'primary':'plaque');container.append(b);return bind(b,fn)
 }
 function close(){
   if(dialog.open)dialog.close()
   tip='';tipEnd=0;page='';prev=performance.now();carry=0;stop()
 }
 function home(){
   save();cancelAnimationFrame(anim);close();s=null
   window.roachOpen=false;screen.hidden=true;$('app').hidden=false;refresh()
   $('roachStart').focus({preventScroll:true})
 }
 function resume(){close();hud();paint(prev)}
 function share(){
   const u=new URL(location.href);u.search='?roach='+s.seed;u.hash=''
   const t=location.protocol==='file:'?z('小强路线 ','Roach ')+s.seed:u.href
   const fallback=()=>put('rToast',t)
   if(!navigator.clipboard){fallback();return}
   navigator.clipboard.writeText(t).then(()=>put('rToast',z('已复制同图挑战，只带路线号。','Copied the route only.')),fallback)
 }
 function choose(seed){
   const swap=()=>{s=G.fresh(seed);actions=[];save();panel()}
   if(s.phase==='win'||s.phase==='brief'&&!s.room){swap();return}
   show('replace',z('换一条夜路？','Switch routes?'),9)
   line(z('会替换当前小强的进度。已通关的记录和其他物种都会保留。','Replaces this roach run. Past results and other species stay.'))
   btn(z('保留原进度','Keep run'),panel,true);btn(z('换路线','Switch'),swap);focus()
 }
 function archive(){
   show('log',z('深夜记录','Night log'),5)
   if(!record.log.length)line(z('走完五站后，这里会保留最近十次结果。','Complete five stops to keep your ten latest results here.'))
   for(const h of record.log)line('#'+h.seed+' · '+ends[h.ending][0]+' · '+clock(h.total)+' · '+z('星盖 ','Caps ')+h.stars+' · '+z('进桶 ','Bins ')+h.bins,'rSmall')
   btn(z('返回','Back'),panel,true);btn(z('随机路线','Shuffle'),()=>choose(random()));btn(z('同图分享','Copy link'),share);focus()
 }
 function pause(){
   save();show('pause',z('躲在货架下','Under cover'),9)
   line(name()+' · '+clock(G.left(s))+' · '+z('星盖 ','Caps ')+(G.totalStars(s)+Number(s.star))+'/5','rGold')
   if(s.genes.length)line(s.genes.map(k=>facts[k][0]).join(' · '),'rSmall')
   btn(z('继续','Resume'),resume,true);btn(z('玩法','Guide'),help)
   const mute=btn('',()=>{$('sound').click();sync()})
   function sync(){mute.textContent=$('sound').getAttribute('aria-pressed')==='true'?z('声音开','Sound on'):z('声音关','Sound off')}
   sync();btn(z('深夜记录','Night log'),archive);btn(z('同图分享','Copy link'),share);btn(z('回主页','Home'),home);focus()
 }
 function help(){
   show('guide',z('小强生存手册','Survival guide'),4)
   line(story[s.room],'rGold')
   line(z('点目标自动走，或按方向键 / WASD。吃奶酪恢复一颗心，吃齐钻进通风口。每站还有一枚绿色星盖，可以绕路收集。','Tap a destination or use arrows / WASD. Cheese heals one heart. Eat it all to exit through the vent. Look for one green cap per stop.'))
   line(z('灯亮后，暴露条满就会受伤。走进月牙格或按 F / 空格装死。移动就能爬起来。躲在月牙格不动 3 秒会长回小短腿，能量也会恢复。','In the light, a full exposure bar costs a heart. Hide on a crescent or press F / Space to play dead. Move to stand. Rest on a crescent for 3 s to regrow legs and recharge.'))
   line(z('红线是扫帚的路线，装死也会被扫进桶。蓝光会加倍暴露，橙色格有推车。E 查看进化和使用能力，P 暂停。','Red row? The broom can sweep you into the bin while playing dead. Blue light doubles exposure. A trolley moves to orange. E for mutations, P to pause.'))
   btn(z('继续','Resume'),resume,true);btn(z('暂停','Pause'),pause);focus()
 }


 function card(key,meal){
   const info=facts[key],b=btn('',()=>{
     if(meal)act(key)
     else if(key==='wing'){resume();aim=true;hud();paint(prev)}
     else if(key==='veil'||key==='twin'){resume();act(key)}
   },false,$('rBody'))
   b.classList.add('rCard');b.dataset[meal?'meal':'power']=key
   const c=node('canvas'),words=node('span')
   art.icon(c,info[3])
   const canUse=key==='wing'||key==='veil'||key==='twin'
   const price=key==='twin'?2:1
   const ok=canUse&&s.energy>=price&&s.age>=s.glide&&!(key==='veil'&&s.ghost>s.age||key==='twin'&&s.decoy>s.age)
   if(!meal&&!ok)b.disabled=true
   const status=meal?info[1]:!canUse?z('被动','Passive'):ok?z('使用','Use'):s.energy<price?z('能量不足','No charge'):z('稍候','Wait')
   words.append(node('b',info[0]+' · '+status),node('small',info[2]))
   b.append(c,words)
 }
 function powers(){
   if(aim){aim=false;hud();paint(prev);return}
   show('skills',z('口袋进化','Mutations'),10)
   line(z('能量 ','Charge ')+s.energy+'/3  ·  '+z('吃东西或在月牙格休息可恢复','Recharge with food or rest on a crescent.'),'rGold')
   if(!s.genes.length)line(z('先找到一块奶酪，选一份会改变身体的夜宵。','Get the first cheese and pick a mutating snack.'))
   for(const key of s.genes)card(key,false)
   btn(z('返回','Back'),resume,true);focus()
 }
 function panel(){
   const k=s.phase;stop();hud();paint(performance.now())
   if(k==='play'){pause();return}
   if(k==='brief'){
     show(k,name(),[4,10,7,8,9][s.room],s.room===3?2:0)
     line(story[s.room])
     if(!s.room){
       line(z('灯亮时，躲进月牙格或按装死。红线扫来要起身躲开！','Lights on? Hide on a crescent or play dead. Dodge the red broom row!'),'rGold')
       const r=node('div','','rRoutes');$('rBody').append(r)
       for(const [seed,t] of [[38,z('38 · 初夜','38 · Start')],[71,z('71 · 冷柜','71 · Cold')],[0,z('随机','Shuffle')]]){
         const b=btn(t,()=>choose(seed||random()),false,r);b.dataset.roachRoute=seed
         b.setAttribute('aria-pressed',String(seed===s.seed||!seed&&![38,71].includes(s.seed)))
       }
     }else{
       line(z('奶酪 ','Cheese ')+s.food.length+' · '+z('预警 ','First ')+eventName[s.map.events[0].kind]+' · '+clock(G.left(s)),'rGold')
       line(s.genes.map(k=>facts[k][0]).join('  /  '),'rSmall')
     }
     btn(z('出发','Go'),()=>act('go'),true);btn(z('深夜记录','Night log'),archive);btn(z('回主页','Home'),home)
   }else if(k==='meal'){
     show(k,z('这口吃什么？','Pick a bite'),11,1)
     line(z('尝一份异变夜宵，效果会跟到最后一站。','Pick a snack. The change lasts for the rest of the run.'),'rSmall')
     for(const key of s.options)card(key,true)
     line(z('选好后点「进化」或按 E 使用。被动能力自动生效。','Tap Skills or E to use active powers. Passive effects are automatic.'),'rGold')
     btn(z('保存回主页','Save & leave'),home)
   }else if(k==='bin'){
     show(k,z('装得太像了！','Too convincing!'),7,2)
     line(z('扫帚把你当成了饼干渣。桶底有两条路，你听见一包薯片在叫你。','The broom thought you were a crumb. Two ways out, and a bag of crisps calling your name.'))
     line(z('爬出去回到起点。翻找补给会花 6 秒，回满体力和能量，再从靠近目标的月牙格钻出来。','Climb back to the start or spend 6 s to refill hearts and charge and emerge near your next goal.'),'rGold')
     btn(z('马上爬出','Climb out'),()=>act('out'),true).dataset.bin='out'
     const loot=btn(z('翻找 · 6 秒','Loot · 6 s'),()=>act('loot'));loot.dataset.bin='loot';loot.disabled=G.left(s)<=60
   }else if(k==='vent'){
     show(k,z('还差一枚星盖','A cap remains'),5)
     line(z('通风口就在脚下。现在离开就会错过本站的星盖，集齐五枚能开秘密夜宴。','Leaving now skips this cap. All five unlock a hidden banquet.'))
     line(z('还剩 ','Remaining ')+clock(G.left(s))+z(' · 选择时停表',' · Clock paused'),'rGold')
     btn(z('继续找','Keep looking'),()=>act('stay'),true).dataset.vent='stay'
     btn(z('现在走','Leave now'),()=>act('leave')).dataset.vent='leave'
   }else if(k==='clear'){
     show(k,z('溜过去了！','Made it!'),s.star?5:9,3)
     line(name()+'  ·  '+clock(s.age+s.penalty)+'  ·  '+z('装死 ','Flops ')+s.flips+z(' 次',''),'rGold')
     line(z('星盖 ','Caps ')+G.totalStars(s)+'/5  ·  '+z('下一站 ','Next ')+G.rooms[s.room+1].name[en])
     btn(z('下一站','Next stop'),()=>act('next'),true);btn(z('保存回主页','Save & leave'),home)
   }else if(k==='failed'){
     show(k,s.fx==='time'?z('天亮了！','Dawn!'):z('小短腿跑不动了','Out of legs'),8,2)
     line(z('灯亮时可以装死。红线扫到你之前，赶快走到旁边一排。停在月牙格 3 秒可以长回小短腿。','Play dead in the light. Step out of the red row before the broom arrives. Rest on crescents for 3 s to heal.'))
     line(z('重试会恢复进站时的变异和体力。','Retry with your starting mutations and health for this stop.'),'rSmall')
     btn(z('重试本站','Retry'),()=>act('retry'),true);btn(z('回主页','Home'),home)
   }else if(k==='win'){
     const [head,story,id]=ends[s.ending],h=record.log[0],past=record.log.slice(1).find(q=>q.seed===s.seed)
     show(k,head,id,s.ending==='bin'?2:0);line(story)
     line(z('星盖 ','Caps ')+h.stars+'/5 · '+z('进桶 ','Bins ')+h.bins+' · '+z('受伤 ','Hits ')+h.hits+' · '+clock(h.total),'rGold')
     if(past)line(z('上次同图 ','Last run ')+past.stars+'/5 · '+clock(past.total)+' · '+z('受伤 ','Hits ')+past.hits,'rSmall')
     btn(z('同图再来','Replay'),()=>choose(s.seed),true);btn(z('换路线','Shuffle'),()=>choose(random()));btn(z('深夜记录','Night log'),archive)
     btn(z('同图分享','Copy link'),share);btn(z('回主页','Home'),home)
   }
   focus()
 }
 function whenReady(){
   if(!s)return
   const list=[img,wood],failed=list.filter(pic=>pic.complete&&!pic.naturalWidth)
   if(!list.every(pic=>pic.complete&&pic.naturalWidth)){
     show('loading',failed.length?z('夜路中断了','Loading failed'):z('正在溜进小卖部','Sneaking in…'))
     line(z('准备好后再出发，等待期间不计时。','The clock will wait for you.'))
     if(failed.length)btn(z('重新加载','Retry'),()=>{for(const pic of failed)pic.src=pic.src},true,$('rBody'))
     btn(z('回主页','Home'),home,false,$('rBody'));return
   }
   panel()
   if(pending&&s.seed!==pending)choose(pending)
   pending=0
 }
 function launch(seed){
   if(s||window.tripOpen||window.colonyOpen||window.geckoOpen||$('qDialog').open)return
   window.roachOpen=true;screen.hidden=false;$('app').hidden=true
   actions=record.run?.actions.slice()||[]
   s=record.run?G.replay(record.run.seed,actions):G.fresh(seed||38)
   pending=seed;prev=performance.now();carry=0;whenReady();anim=requestAnimationFrame(frame)
 }
 function stamp(){
   const sum=k=>s.results.reduce((n,v)=>n+v[k],0)
   record.log.unshift({seed:s.seed,total:s.total,ending:s.ending,stars:G.totalStars(s),hits:sum('hits'),flips:sum('flips'),bins:sum('bins'),retries:s.retries})
   record.log.length=Math.min(10,record.log.length)
 }
 function message(t,d=21){tip=t;tipEnd=s.age+d;hud()}
 function act(a){
   const old=s.fxN
   if(!G.step(s,a))return false
   G.push(actions,a)
   if(a!=='tick'){tip='';tipEnd=0}
   if(s.fxN!==old){
     if(['star','cheese','gain','crunch','regrow','charge','revive'].includes(s.fx)){
       audio.tone(709,.12,.04,0,980);audio.tone(1107,.2,.03,.09,1323)
     }else if(['swept','seen','bin'].includes(s.fx)){
       stop();audio.tone(330,.28,.05,0,77)
     }else if(s.fx==='on')audio.tone(399,.14,.035,0,622)
     else if(s.fx==='down'||s.fx==='up')audio.tone(s.lying?600:248,.18,.045,0,s.lying?171:702)
     else if(['fly','veil','twin'].includes(s.fx))audio.tone(545,.37,.036,0,1320)
     else if(s.fx==='walk')audio.tone(s.steps%2?230:270,.045,.012,0,124)
   }
   if(s.phase==='win')stamp()
   if(a!=='tick'||s.phase!=='play'||s.age%15===0)save()
   if(s.phase!=='play'){
     if(['win','failed','clear'].includes(s.phase))audio.end(s.phase!=='failed')
     panel()
   }else if(a!=='tick'){
     if(dialog.open)close()
     hud();paint(performance.now())
   }
   return true
 }

 const notes={
   locked:z('奶酪吃齐，通风口才会打开','Collect every cheese to open the vent.'),
   regrow:z('小短腿长回来了！','A pair of legs grew back!'),charge:z('月牙格补充了能量','Rest restored a charge.'),
   swept:z('被扫帚撞了！躲到月牙格休息','Swept! Rest on a crescent.'),seen:z('被发现了！赶紧装死','Spotted! Play dead.'),
   star:z('捡到星盖，能量全满','Star cap! Charge refilled.'),gain:z('进化成功。点进化查看能力','New mutation. Open Skills to inspect it.'),
   snag:z('触须被绊住了一下','Your feelers snagged.'),loot:z('饱餐一顿，从暗道钻出来了','Fed and back through a shortcut.'),
   out:z('从桶里爬回起点，奶酪还在','Back at the start with your cheese.'),
   push:z('推车占了原来的路，重新选个落点','Cart moved. Choose a new path.'),crunch:z('木箱也能吃，补充能量！','Crate eaten for energy!')
 }
 function hint(){
   if(aim)return z('点亮格或按方向键飞行。再按进化取消','Tap a marked tile or use arrows. Skills cancels.')
   const b=G.broom(s)
   if(b&&b.y===G.row(s.pos)&&!G.shade(s)&&s.immune<=s.age&&s.ghost<=s.age&&s.decoy<=s.age)return z('红线危险！换一排，装死会被扫进桶','Leave the red row! Playing dead leads to the bin.')
   if(G.exposure(s))return G.frozen(s)?z('蓝光加倍暴露，装死或躲进月牙格','Blue light! Play dead or reach a crescent.'):z('被灯照到了！装死或躲进月牙格','In the light! Play dead or seek a crescent.')
   if(tip&&s.age<tipEnd)return tip
   if(s.age-s.fxAt<20){
     if(s.fx==='revive')return z('复活成功！变成了','Revived as ')+facts[s.revival][0]
     if(notes[s.fx])return notes[s.fx]
   }
   if(s.lying)return G.lit(s)||G.frozen(s)?z('保持不动，留意红色扫帚线','Stay still. Watch the red row.'):z('安全了，点地面就能爬起来','Clear! Tap the floor to get up.')
   if(G.alert(s))return z('快开灯了，找月牙格或准备装死','Lights soon. Seek a crescent or play dead.')
   if(!s.food.length)return z('通风口已打开，沿绿箭头离开','The vent is open. Exit at the green arrow.')
   if(G.shade(s)&&s.legs<3)return z('休息 3 秒，长回一对小短腿','Rest for 3 s to regrow your legs.')
   if(G.lit(s)&&G.shade(s))return z('这里是阴影，等灯熄灭再走','Safe in shadow. Wait for lights out.')
   if(s.ghost>s.age||s.decoy>s.age)return z('现在可以穿过灯光，快去拿奶酪','Protected! Go for the cheese.')
   if(!s.steps)return z('点奶酪自动走，点月牙格躲藏','Tap cheese to walk. Crescents hide you.')
   if(path.length)return z('点别处改道，再点自己停下','Tap to reroute. Tap yourself to stop.')
   return !s.star?z('绿色星盖可选，吃齐奶酪就能离开','Green cap optional. Eat the cheese to exit.'):z('拿齐奶酪，钻进通风口','Get the cheese and find the vent.')
 }
 const marks=[4,10,7,8,9].map(i=>{
   const mark=node('span'),pic=node('canvas')
   mark.append(pic);$('rTrail').append(mark);return mark
 })
 function extra(){
   for(const [i,mark] of marks.entries()){
     const status=i<s.results.length?s.results[i].star?'cap':'done':i===s.room?'active':'todo'
     if(mark.dataset.visit!==status&&img.naturalWidth){
       mark.dataset.visit=status
       art.icon(mark.firstChild,status==='cap'?5:[4,10,7,8,9][i])
     }
   }
   const bar=$('rMutations'),key=s.genes.join('-')+en
   if(bar.dataset.key!==key){
     bar.dataset.key=key;bar.replaceChildren()
     if(!s.genes.length){
       bar.append(node('b',z('月牙格','Crescents')),node('span',z(' 躲避灯光 · 休息回血',' Hide & heal')))
     }else for(const k of s.genes){
       const c=node('canvas'),part=node('span')
       art.icon(c,facts[k][3])
       part.append(c,node('small',facts[k][0]));bar.append(part)
     }
   }
 }
 function hud(){
   extra()
   const hot=G.lit(s),e=G.now(s),warn=G.alert(s),alarm=G.exposure(s)
   put('rName',(s.room+1)+'/5  '+name())
   put('rLife','♥'.repeat(s.legs)+'♡'.repeat(3-s.legs))
   put('rClock',clock(G.left(s)));$('rTime').classList.toggle('low',G.left(s)<150)
   put('rFood',(s.map.food.length-s.food.length)+'/'+s.map.food.length)
   put('rStars',(G.totalStars(s)+Number(s.star&&!['clear','win'].includes(s.phase)))+'/5')
   const ice=e&&e.at<=s.age&&!hot&&e.kind==='fridge'
   put('rStorm',hot?eventName[e.kind]+z(' · 亮灯 ',' · Lit ')+sec(e.end-s.age):ice?z('冰柜余光 ','Afterglow ')+sec(e.end+28-s.age):
      e?(warn?eventName[warn.kind]+' · ':'')+z('开灯前 ','Lights in ')+sec(e.at-s.age):z('夜深了','Clear'))
   $('rAlarm').dataset.status=alarm?'alert':hot||ice?'lit':warn?'soon':'off'
   $('rGauge').style.setProperty('--heat',Math.min(100,100*s.heat/18)+'%')
   put('rMode',aim?z('选落点','Aim'):s.lying?z('装死中','Still'):alarm?z('暴露','Seen'):s.ghost>s.age?z('隐身 ','Hidden ')+sec(s.ghost-s.age):s.decoy>s.age?z('分身 ','Twin ')+sec(s.decoy-s.age):G.shade(s)?z('阴影','Shade'):z('潜行','Sneak'))
   $('rMode').classList.toggle('warn',alarm);put('rHint',hint())
   put('rFlipText',s.lying?z('起身','Stand'):z('装死','Flop'))
   $('rFlip').setAttribute('aria-pressed',String(s.lying))
   put('rSkillName',aim?z('取消','Cancel'):z('进化','Skills'))
   put('rFuel','◆'.repeat(s.energy)+'◇'.repeat(3-s.energy))
   if($('rNap').dataset.pose!==String(s.lying)){
     $('rNap').dataset.pose=String(s.lying);art.icon($('rNap'),s.lying?1:2)
   }
 }
 function drive(){
   if(!s||dialog.open||s.phase!=='play'||aim||s.age<s.ready)return
   let dest
   if(buffer!==null||held!==null){
     dest=s.pos+G.dirs[buffer??held];buffer=null
   }else if(path.length)dest=path.shift()
   else return
   if(!act(dest)){stop();message(z('这里过不去，换个方向','Blocked. Try another way.'),10)}
 }
 function move(i){
   audio.unlock()
   if(aim){
     if(G.flight(s,G.dirs[i])<0){message(z('这个方向无法着陆','No landing here.'));return}
     stop();act('wing'+i);return
   }
   path=[];held=i;buffer=i;drive()
 }
 function flip(){stop();act('flip')}
 map.addEventListener('click',e=>{
   if(!s||dialog.open)return
   audio.unlock()
   const b=map.getBoundingClientRect(),p=art.spot((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
   if(aim){
     const i=G.dirs.findIndex(d=>G.flight(s,d)===p)
     if(i>=0)move(i)
     else if(p===s.pos)powers()
     return
   }
   stop()
   if(p===s.pos){if(s.lying)act('flip');else message(z('停下来了','Stopped.'),10);return}
   path=G.route(s,p)
   if(!path.length){message(z('路被挡住了，点空地或目标','Blocked. Tap the floor or a goal.'));return}
   drive();paint(performance.now())
 })
 function frame(now){
   if(!s)return
   if(!document.hidden&&!dialog.open&&!aim&&s.phase==='play'){
     audio.score(s)
     carry+=Math.min(500,Math.max(0,now-prev))
     let dirty=false
     while(carry>=100&&s.phase==='play'&&!dialog.open){
       dirty=true;carry-=100
       act('tick')
       if(s.phase!=='play')break
       if(G.alert(s)?.at-s.age===20){audio.tone(577,.13,.045);audio.tone(390,.2,.04,.15)}
       if(s.fx==='push'&&s.fxAt===s.age)stop()
       drive()
     }
     if(!dialog.open){
       if(dirty)hud()
       if(now-lastDraw>=32){paint(now);lastDraw=now}
     }
   }
   prev=now;anim=requestAnimationFrame(frame)
 }
 function back(){
   if(page==='pause'||page==='guide'||page==='skills')resume()
   else if(page==='replace'||page==='log')panel()
   else if(page==='vent')act('stay')
   else home()
 }
 dialog.oncancel=e=>{e.preventDefault();back()}
 const keys={ArrowUp:0,KeyW:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3}
 document.addEventListener('keydown',e=>{
   if(!s||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
   const k=e.code
   if(dialog.open){
     if(k==='KeyP'&&page==='pause'||k==='KeyE'&&page==='skills'){e.preventDefault();resume()}
     if((page==='meal'||page==='skills')&&/^Digit[1-6]$/.test(k)){
       e.preventDefault();dialog.querySelectorAll('.rCard')[+k.at(-1)-1]?.click()
     }
     return
   }
   if(Object.hasOwn(keys,k)){e.preventDefault();move(keys[k]);return}
   const id={KeyP:'rPause',Escape:aim?'rSpell':'rPause',KeyH:'rHelp',KeyE:'rSpell',Space:'rFlip',KeyF:'rFlip'}[k]
   if(id){e.preventDefault();$(id).click()}
 })
 document.addEventListener('keyup',e=>{if(s&&held===keys[e.code])held=null})
 for(const b of screen.querySelectorAll('[data-r-dir]')){
   const i=Number(b.dataset.rDir)
   b.setAttribute('aria-label',[z('上','Up'),z('右','Right'),z('下','Down'),z('左','Left')][i])
   b.onpointerdown=e=>{
     if(!s||dialog.open||e.button!==0)return
     e.preventDefault();b.setPointerCapture(e.pointerId);move(i)
   }
   b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{if(held===i)held=null}
   b.onclick=e=>{if(e.detail===0&&s&&!dialog.open){move(i);held=null}}
 }
 window.addEventListener('pagehide',save)
 window.addEventListener('blur',()=>{held=buffer=null})
 document.addEventListener('visibilitychange',()=>{if(s&&document.hidden&&!dialog.open)pause()})
 bind($('rTitle'),help);bind($('rHelp'),help);bind($('rPause'),pause)
 bind($('rFlip'),flip);bind($('rSpell'),powers)
 $('rPause').setAttribute('aria-label',z('暂停','Pause'));$('rHelp').setAttribute('aria-label',z('手册','Guide'))
 map.setAttribute('aria-label',z('避光，拿齐奶酪，从绿色通风口离开。','Stay in shadow, collect cheese and exit through the vent.'))
 img.onload=wood.onload=img.onerror=wood.onerror=()=>{
   icons();paint(performance.now())
   if(s&&page==='loading')whenReady()
 }
 img.src='assets/gen/'+'roaches'+'.png'
 wood.src='assets/gen/'+'pantry'+'.png'
 load();icons();refresh()
 bind($('roachStart'),()=>launch(0));$('roachStart').disabled=false
 if(validCode(num)&&!['gecko','night','ants','trip','daily','seed','trial'].some(k=>params.has(k)))launch(num)
}
