window.ColonyUI=function($,sound){
 const G=Colony,{say:z,en}=FieldGuide,screen=$('colony'),dlg=$('aPop'),map=$('aMap'),key='afterglow:colony:35'
 const params=new URLSearchParams(location.search)
 const img=new Image(),land=new Image()
 const art=AntTheatre(map,img,land)
 const halt=['gecko','night','trip','daily','seed','trial'].some(k=>params.has(k))
 const number=Number(params.get('ants'))
 const code=Number.isInteger(number)&&number>0&&number<=4294967295?number:0
 const label=['',z('救援','Find'),z('救援','Find'),z('采叶','Leaf'),z('搭桥','Span'),z('掘洞','Dig'),z('接应','Save'),z('点灯','Lamp'),z('搬运','Haul')]
 const intro=[
   z('先点 1 号救援，带回两只同伴。派队搭蚁桥或挖通树根，再把发光的种子运进对岸蘑菇屋。','Tap 1 to recruit two ants. Build a living bridge or dig through a root. Carry the seed to the mushroom house.'),
   z('对岸的幼蚁困在漂叶上。倒计时结束前派出接应队。桥上要留人，采一艘叶舟能把他们接回来。','Send help before the far leaf drifts away. Collect a leaf boat to bring your bridge team home.'),
   z('隧道里没有光。过河后先点亮萤火灯，再送种子。洪水会截断没有叶舟的蚁桥。','Light the lantern before hauling. Floods can stop a bridge until a boat arrives.'),
   z('这次要运两趟，先把蚁卵送过去，再护送种子。蜻蜓飞过时吹哨，队伍能继续赶路。','Two trips. Move the egg, then the seed. Rally under the dragonfly to keep moving.'),
   z('屋顶只剩最后一座蘑菇屋。接回漂叶上的同伴，点亮萤火灯，分两趟运走蚁卵和种子。','Rescue the leaf crew, light the beacon and move both the egg and the seed to the last safe roof.')
 ]
 const perks={
   silk:[z('蛛丝绳','Silk line'),z('以后过桥自动收回桥队，省去采叶。','Retrieve bridge crews without a boat.'),6],
   jaw:[z('掘土颚','Root jaws'),z('掘洞少派一只，工期缩短约三分之一。','Dig with one fewer ant in about two thirds of the time.'),3],
   shell:[z('琥珀甲','Amber coat'),z('全队可以在暴雨、涨潮和蜻蜓下照常行动。','Weather and dragonflies no longer slow teams.'),5],
   lift:[z('举重足','Strong legs'),z('每趟少派一只搬运，工期缩短两成。','Haul with one fewer carrier in 20% less time.'),2],
   light:[z('金触角','Gold feelers'),z('吹哨加速更强，持续 8 秒，点灯也更快。','Stronger 8-second rallies and faster lighting.'),9],
   scent:[z('寻路须','Trail scent'),z('救援和接应更快，最少派一只就能出发。','Rescue teams work faster and need one fewer ant, minimum one.'),0]
 }
 const ends={
   together:[z('一只也不少','Every last ant'),z('天亮时，小卖部的铁皮屋顶冒出两片新叶。你挨个碰了碰同伴的触角，队尾那只最小的也到了。','Two leaves break through the tin roof at dawn. You count antennae all the way to the smallest ant. Everyone made it.'),11],
   bud:[z('漂叶来信','Leaf post'),z('春芽从旧屋顶探出头。远处漂来一小片叶子，背面画了另一座新巢。还有同伴在别处等你。','A shoot rises on the roof. A drifting leaf shows a second nest where some of your friends are waiting.'),5],
   guard:[z('守桥的灯','The bridge lights'),z('新巢点亮了萤火灯。沿着回家的路，一座座旧蚁桥也亮了起来。守桥的小队还在向你打信号。','The lantern glows in your new home. One by one the old bridges answer. Your bridge crews are still sending signals.'),9]
 }
 const hazards={rain:[z('暴雨','Rain'),z('雨中小队速度减半，吹哨能加速','Rain halves speed. Rally to race.')],tide:[z('涨潮','Flood'),z('蚁桥受阻，吹哨或用叶舟接应','Flood at the bridge. Rally or get a boat.')],wing:[z('巨蜻蜓','Dragonfly'),z('露天小队正在躲避，吹哨能通行','Exposed crews hide. Rally to proceed.')]}
 const whyText={absent:'',done:z('这里的任务已经完成','This job is complete.'),onbridge:z('还有队伍在对岸，等他们回来才能收桥','Let teams return before releasing the bridge.'),leaving:z('种子已出发。再点搬运可以召回','Tap Haul again to recall the seed.'),adrift:z('漂叶已离开，带上种子继续走','The leaf has drifted away. Take the seed onward.'),safe:z('现在的路线不用采叶','This route needs no boat.'),other:z('已有过河路线。搭建途中再点一次可召回','Another crossing is in place. Tap an active job to recall.'),route:z('先搭桥或掘洞，打通去对岸的路','Build a bridge or dig through the root first.'),lamp:z('先派 7 号小队点亮萤火灯','Light the lantern at 7 first.'),return:z('先等小队回来，或再点任务召回','Wait for other jobs or tap them to recall.'),short:z('人手不够，先救援或召回小队','Rescue more ants or recall a team.')}
 const txt=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text}
 const node=(tag,text='',cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el}
 const bind=(el,fn)=>{el.onclick=e=>{e.preventDefault();sound.unlock();fn()};return el}
 const clock=n=>Math.floor(Math.ceil(n/10)/60)+':'+String(Math.ceil(n/10)%60).padStart(2,'0')
 const time=n=>Math.ceil(n/10)+'s'
 const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]||35
 const count=n=>n+z(' 只',' ants')
 let s=null,record={id:'',version:G.version,run:null,history:[]},warning='',page='',previous=0,carry=0,anim=0,lastPaint=0,pace=1,tip='',until=0,active=1
 const sites=[null]
 function load(){
   try{
     const raw=localStorage.getItem(key)
     if(!raw)return
     const a=JSON.parse(raw)
     if(a?.version===G.version&&typeof a.id==='string'&&(!a.run||G.valid(a.run)&&a.run.phase!=='win')&&Array.isArray(a.history)&&a.history.length<=10&&a.history.every(h=>h&&Object.hasOwn(ends,h.ending)&&['seed','total','count','missed','left','retries'].every(k=>Number.isSafeInteger(h[k])&&h[k]>=0)))record=a
     else warning=z('旧进度异常，已保留原件。本次仅临时保存。','Old save preserved. Temporary progress only.')
   }catch{warning=z('无法使用本地存储，进度留在本页。','Storage unavailable. This page only.')}
 }
 function save(){
   if(!s||s.phase==='win'&&page==='win')return
   record.run=s.phase==='win'?null:s
   if(warning)return
   try{
      const prev=JSON.parse(localStorage.getItem(key))
      if((prev?.id||'')!==record.id){warning=z('另一页有较新的记录，本页未覆盖。','A newer save is open in another tab.');return}
      const id=crypto.getRandomValues(new Uint32Array(2)).join('-')
      localStorage.setItem(key,JSON.stringify({...record,id}));record.id=id
   }catch{warning=z('存储不可用，仅在本页保留进度。','This page only. Storage is unavailable.')}
 }
 function summary(){
   const sum=k=>s.history.reduce((n,v)=>n+v[k],0)
   return {seed:s.seed,total:s.total,ending:s.ending,count:s.history.at(-1).count,missed:sum('missed'),left:sum('left'),retries:s.retries}
 }
 function refresh(){
   const a=record.run
   $('antStart').querySelector('span').textContent=a?z('蚁群 ','Ants ')+(a.room+1)+'/5':z('最后的蚁群','Ants')
 }
 function title(){return G.here(s).title[en]}
 function setIcons(){
   for(const [k,pt] of icons.entries())art.icon(pt.firstChild,badges[k])
   const rest=screen.querySelector('[data-ant-rest]');if(rest)art.icon(rest,+rest.dataset.antRest)
   art.icon($('antIcon'),0);art.icon($('aFace'),0);art.icon($('aWorker'),1);art.icon($('aHorn'),9)
   if(s){
     art.icon($('aHero'),page==='failed'?4:page==='win'?11:0)
     art.icon($('aThing'),page==='risk'?6:page==='draft'?3:page==='win'?ends[s.ending][2]:[5,6,9,8,10][s.room])
     for(const c of dlg.querySelectorAll('canvas[data-pic]'))art.icon(c,Number(c.dataset.pic))
   }
 }
 function show(k,head){
   page=k;carry=0;dlg.dataset.page=k
   $('aText').replaceChildren();$('aOptions').replaceChildren()
   txt('aKicker',z('蚁群迁徙','Colony')+'  ·  '+s.seed+z(' 号线','')+'  /  '+(s.room+1)+'/5')
   txt('aTitle',head);txt('aToast',warning);setIcons()
   if(!dlg.open)dlg.showModal()
   dlg.scrollTop=0
 }
 function line(t,cls=''){$('aText').append(node('p',t,cls))}
 function button(t,fn,primary=false,host=$('aOptions')){
   const b=node('button',t,primary?'primary':'plaque');host.append(b);return bind(b,fn)
 }
 const focus=()=>{(dlg.querySelector('.primary')||dlg.querySelector('button'))?.focus({preventScroll:true});dlg.scrollTop=0}
 function close(){
   if(dlg.open)dlg.close()
   previous=performance.now();page='';carry=0;tip='';until=0
 }
 function home(){
   save();close();cancelAnimationFrame(anim);s=null;window.colonyOpen=false
   screen.hidden=true;$('app').hidden=false;refresh();$('antStart').focus({preventScroll:true})
 }
 function share(){
   const offline=location.protocol==='file:',u=new URL(location.href)
   u.search='?ants='+s.seed;u.hash=''
   const t=offline?z('蚁群路线 ','Colony ')+s.seed:u.href
   const fallback=()=>{txt('aToast',t)}
   if(!navigator.clipboard){fallback();return}
   navigator.clipboard.writeText(t).then(()=>txt('aToast',offline?z('路线号已复制','Code copied'):z('已复制同图链接，只有路线号。','Link copied. Route number only.')),fallback)
 }
 function select(seed){
   const change=()=>{s=G.begin(seed);pace=1;save();panel()}
   if(s.phase==='win'||s.phase==='brief'&&s.room===0){change();return}
   show('replace',z('换一条迁徙路线？','Change route?'))
   line(z('会替换当前蚁群进度。历史成绩、蜗牛与壁虎的记录都会保留。','Replaces the active colony run. Other species and history stay.'))
   button(z('继续原路线','Keep run'),panel,true);button(z('换线','Switch'),change);focus()
 }
 function archive(){
   show('archive',z('迁徙记录','Colony log'))
   if(!record.history.length)line(z('完整走完五站后，这里会保留最近十局的到达人数、守桥人数和用时。','Complete five stops to keep the latest ten results here.'))
   for(const h of record.history)line('#'+h.seed+' · '+ends[h.ending][0]+' · '+clock(h.total)+' · '+z('到达 ','Safe ')+h.count+' · '+z('守桥 ','Guard ')+h.left+' · '+z('遗漏 ','Missed ')+h.missed,'aSmall')
   button(z('返回','Back'),panel,true);button(z('随机路线','Shuffle'),()=>select(random()));button(z('同图分享','Copy link'),share);focus()
 }

 function resume(){
   close()
   hud();draw(previous)
 }
 function help(){
   show('help',title()+z(' · 指挥手册',' · Field notes'))
   line(intro[s.room],'aGold')
   line(z('点任务或按数字派队。右边的小数字是所需蚂蚁数。能同时派多队，再点进度条就能召回。队伍完成任务后自动归队。','Tap a job or press its number. The small number on the right is its crew size. Run jobs together. Tap a moving bar to recall.'))
   line(z('蚁桥更快，桥队留下撑桥。采叶可以在最后一趟接回他们。队伍全回到近岸后，点已建的桥能收队改挖树根。掘洞慢，完工后不占人手。','A bridge holds its crew until departure. Fetch a leaf boat to retrieve them. Tap a finished bridge to release it when clear. Digging is slower and frees its workers.'))
   line(z('漂叶倒计时结束前派出接应队。暴雨减速，洪水堵桥，蜻蜓逼停露天小队。吹哨能暂时保护并加速全队。','Send the far rescue before its clock expires. Rain slows crews, floods block bridges and dragonflies stop exposed teams. Rally for a protected sprint.'))
   line(z('数字 1～8 派遣，E 吹哨，X 调整倍速，P 暂停。方向键选任务，空格确认。','1–8 dispatch, E rally, X speed, P pause. Arrows select, Space confirms.'),'aSmall')
   for(const k of s.genes)line(perks[k].slice(0,2).join(' · '),'aSmall')
   button(z('继续','Resume'),resume,true);button(z('暂停','Pause'),pause);focus()
 }
 function pause(){
   save();show('pause',z('停在雨棚下','Under cover'))
   line(title()+' · '+clock(G.countdown(s))+' · '+z('队伍 ','Team ')+count(G.amount(s)),'aGold')
   if(s.genes.length)line(s.genes.map(k=>perks[k][0]).join(' · '))
   button(z('继续迁徙','Resume'),resume,true);button(z('指挥手册','Guide'),help)
   const mute=button('',()=>{$('sound').click();sync()})
   function sync(){mute.textContent=$('sound').getAttribute('aria-pressed')==='true'?z('声音开','Sound on'):z('声音关','Sound off')}
   sync();button(z('迁徙记录','Run log'),archive);button(z('同图分享','Copy link'),share);button(z('回主页','Home'),home);focus()
 }
 function panel(){
   tip='';until=0;hud();draw(performance.now())
   const k=s.phase
   if(k==='play'){pause();return}
   if(k==='brief'){
     show(k,title())
     line(intro[s.room])
     if(!s.room){
        const routes=node('div','','aRoutes');$('aText').append(routes)
        for(const [seed,name] of [[35,z('35 · 初遇','35 · Start')],[71,z('71 · 深水','71 · Rapids')],[0,z('随机','Shuffle')]]){
          const b=button(name,()=>select(seed||random()),false,routes);b.dataset.route=seed
          b.setAttribute('aria-pressed',String(seed===s.seed||!seed&&![35,71].includes(s.seed)))
        }
        line(z('点任务或按数字派队，右侧数字代表需要几只。','Tap a job or use number keys. The number on the right is the crew size.'),'aSmall')
     }else{
        const e=G.weather(s)
        line((s.plan.deep?z('深水 · 掘洞比较快','Deep · softer root'):z('浅滩 · 搭桥更省人','Shallows · lean bridge'))+' · '+z('首个预警 ','First hazard ')+hazards[e.kind][0],'aGold')
        line(z('带着 ','Starting with ')+count(s.base)+' · '+s.genes.map(g=>perks[g][0]).join(' / '),'aSmall')
     }
     button(s.room===0?z('出发','Set out'):z('继续迁徙','Continue'),()=>order('go'),true)
     button(z('迁徙记录','Run log'),archive);button(z('回主页','Home'),home)
   }else if(k==='risk'){
     show(k,z('要让种子先走吗？','Send the seed ahead?'))
     if(G.leftBehind(s))line(z('桥上还有 ','Bridge crew ')+count(G.leftBehind(s))+z('。现在出发，他们将留在这里守桥。采叶可把他们接回来。',' stay behind if you leave now. Get a leaf boat to retrieve them.'),'aGold')
     if(G.missing(s))line(z('还有 ','Still outside ')+count(G.missing(s))+z(' 没归队。','.')+(s.drifted?z('对岸的漂叶已经漂走。','The far leaf has drifted away.'):''))
     line(z('还剩 ','Remaining ')+clock(G.countdown(s))+z('，做决定时停表。',' · Clock paused.'),'aSmall')
     button(z('回去接应','Go back'),()=>order('stay'),true).dataset.risk='stay'
     button(z('现在出发','Leave now'),()=>order('leave')).dataset.risk='leave'
   }else if(k==='draft'){
     show(k,z('蚁群进化','Colony evolution'))
     const last=s.history.at(-1)
     line(title()+' · '+clock(last.time)+' · '+z('到达 ','Safe ')+count(last.count)+' · '+z('守桥 ','Guard ')+last.left,'aGold')
     line(z('下一站 · ','Next · ')+G.levels[s.room+1].title[en]+' · '+(G.levels[s.room+1].loads===2?z('两趟搬运','Two loads'):z('一趟搬运','One load')),'aSmall')
     const next=G.begin(s.seed,s.room+1).plan
     line((next.deep?z('深水，树根松软','Deep water · soft root'):z('浅滩，适合搭桥','Shallows · lean bridge'))+' · '+z('最先遇到','First hazard · ')+hazards[next.weather[0].kind][0],'aSmall')
     for(const k of s.choice){
       const [title,detail,id]=perks[k],b=button('',()=>order(k),false,$('aText')),img=node('canvas'),group=node('span')
       b.dataset.antGene=k;b.classList.add('aPerk');img.dataset.pic=id
       art.icon(img,id);group.append(node('b',title),node('small',detail));b.append(img,group)
     }
     button(z('保存回主页','Save & leave'),home)
   }else if(k==='failed'){
     show(k,z('雨水没过了渡口','The bank flooded'))
     line(z('这次没赶上。可以同时派多队，吹哨加速。手里缺人时，点桥收回队伍再挖树根。','Try parallel crews and rally. If short on ants, take down the bridge and dig.'))
     line(z('从本站重试，之前的同伴和进化都会保留。','Retry this stop with your original crew and genes.'),'aSmall')
     button(z('重试本站','Retry'),()=>order('retry'),true);button(z('回主页','Home'),home)
   }else if(k==='win'){
     const e=ends[s.ending],h=summary(),prev=record.history.slice(1).find(q=>q.seed===h.seed)
     show(k,e[0]);line(e[1]);line(z('到达 ','Safe ')+h.count+' · '+z('守桥 ','Guard ')+h.left+' · '+z('未接回 ','Missed ')+h.missed+' · '+clock(h.total),'aGold')
     if(prev){
        const d=h.count-prev.count
        line(z('上次同图到达 ','Previous crew ')+count(prev.count)+' · '+(d>0?'+':'')+d+' · '+z('上次用时 ','Last time ')+clock(prev.total),'aSmall')
     }
     button(z('同图再来','Replay'),()=>select(s.seed),true);button(z('换条路线','Shuffle'),()=>select(random()))
     button(z('迁徙记录','Run log'),archive);button(z('同图分享','Copy link'),share);button(z('回主页','Home'),home)
   }
   focus()
 }
 let pendingRoute=0
 function enterWhenReady(){
   if(!s)return
   if(!img.complete||!land.complete||!img.naturalWidth||!land.naturalWidth){
     const failed=[img,land].filter(pic=>pic.complete&&!pic.naturalWidth)
     show('loading',failed.length?z('渡口画面加载中断','Could not load the river'):z('正在赶往渡口','On the way'))
     line(failed.length?z('网络中断，进度仍然保留。','Check the connection. Your progress is safe.'):z('等同伴和地图准备好再出发。此时不计时。','Waiting for the crew and map. The clock is stopped.'))
     if(failed.length)button(z('重新加载','Try again'),()=>{
       for(const pic of failed)pic.src=pic.src
       enterWhenReady()
     },true,$('aText'))
     button(z('回主页','Home'),home,false,$('aText'))
     return
   }
   panel()
   if(pendingRoute&&s.seed!==pendingRoute)select(pendingRoute)
   pendingRoute=0
 }
 function launch(seed){
   if(s||window.geckoOpen||window.tripOpen||$('qDialog').open)return
   window.colonyOpen=true;$('app').hidden=true;screen.hidden=false
   s=record.run||G.begin(seed||35);pace=1;active=1;previous=performance.now()
   pendingRoute=seed;enterWhenReady()
   anim=requestAnimationFrame(frame)
 }
 function order(a){
   if(!s)return
   let why=typeof a==='number'?G.reason(s,a):''
   if(!G.step(s,a)){
      if(!dlg.open){
        let say=whyText[why]||z('哨声还在恢复','Rally is recharging.')
        if(why==='short'&&s.path===4&&!s.jobs.length)say=z('桥上有人。点 4 收队，再派 5 掘洞。','Release 4, then dig at 5.')
        tip=say;until=s.age+26;hud()
        sound.tone(198,.11,.035,0,127)
      }
      return
   }
   tip='';until=0
   {
      const pitch=a==='rally'?930:why==='recall'?346:577
      sound.tone(pitch,.14,.045,0,pitch*1.4)
      if(a==='rally')sound.tone(1220,.44,.034,.12,727)
   }
   save()
   if(s.phase!=='play'){panel();return}
   if(dlg.open)close()
   hud();draw(performance.now())
 }


 function guidance(pick,storm){
   if(tip&&s.age<until)return tip
   if(storm&&s.speedUntil<=s.age&&!G.has(s,'shell')&&s.jobs.some(j=>G.rate(s,j.i)<10)){
      if(s.readyAt<=s.age)return hazards[storm][1]
      if(s.jobs.some(j=>!G.rate(s,j.i)))return z('小队正在躲避，危险过去就会继续','Crews will move again once it passes.')
   }
   if(G.usesRaft(s)&&!G.job(s,6)&&s.plan.deadline-s.age<=130)return z('漂叶快走了！尽快派 6 号接应队','Hurry! Send 6 before the leaf drifts.')
   if(s.age-s.fxAt<17){
     if(s.fx==='rescued')return z('归队 +','Joined +')+G.added(s,s.fxSite)+z('，可以分头行动了',' · Split up your crews')
     if(s.fx==='leaf')return z('叶舟就绪，过河后会接回桥队','Boat ready. The bridge crew can return.')
     if(s.fx==='back')return z('小队已召回，可以重新派遣','Crew recalled. Ready for new orders.')
     if(s.fx==='safe')return z('蚁卵已安全抵达，接下来运种子','Egg safe. Now carry the seed.')
     if(s.fx==='drift')return z('漂叶被冲走了，先保护剩下的同伴','Leaf gone. Protect the remaining crew.')
   }
   if(pick===4&&s.path===4)return z('人手不够。点 4 收桥，再点 5 掘洞','Release 4 and dig at 5 for more hands.')
   if(pick===1||pick===2)return z('点 ','Tap ')+pick+z(' 救援，带回 ',' to recruit ')+count(G.added(s,pick))
   if(pick===4||pick===5)return z('搭桥要留人，掘洞后全员可用','A bridge holds ants, digging frees them.')
   if(pick===6)return z('点 6 接应，别让幼蚁漂走了','Send 6 to save the leaf crew.')
   if(pick===3)return z('点 3 采叶，接回守桥的同伴','Get the boat at 3 to save the bridge crew.')
   if(pick===7)return z('点 7 点亮萤火灯，照亮运送路线','Light 7 to guide your carriers.')
   if(pick===8)return G.final(s)?z('点对岸的 8，把种子运进蘑菇屋','Tap 8 to carry the seed to shelter.'):z('先点 8 运送蚁卵，再搬种子','Tap 8 for the egg, then haul the seed.')
   if(s.jobs.length&&s.readyAt<=s.age)return z('吹哨能加速，遇到危险也能继续走','Rally to sprint through hazards.')
   if(s.jobs.length)return z('再点进度条可召回小队','Tap an active job again to recall.')
   return intro[s.room]
 }
 function site(i){
   const b=node('button','','aSite'),tag=node('span','','aLabel')
   b.dataset.task=i;tag.append(node('i',i),node('b'),node('em'))
   b.append(tag);$('aSites').append(b)
   bind(b,()=>{active=i;order(i)})
   return b
 }
 function renderSite(i,pick){
    const b=sites[i]||(sites[i]=site(i))
    b.hidden=!G.live(s,i)
    if(b.hidden)return
    const [x,y]=s.plan.p[i],j=G.job(s,i),why=G.reason(s,i)
    const state=j?'busy':why==='release'?'release':why==='onbridge'?'held':s.done.includes(i)?'done':why
    const value=state==='done'||why==='safe'?'✓':why==='adrift'?'–':G.crew(s,i)
    const name=state==='release'?z('收桥','Free'):state==='held'?z('守桥','Hold'):i===8?(G.final(s)?z('运种','Seed'):z('运卵','Egg')):label[i]
    const inUse=i===s.path&&s.jobs.some(crew=>crew.i>=6)
    const sign=[x,y,state,name,value,i===pick,inUse,j&&G.rate(s,i)===0].join('|')
    if(b.dataset.view!==sign){
      b.style.left=x/9+'%';b.style.top=y/9+'%'
      b.dataset.view=sign;b.dataset.state=state;b.dataset.suggest=i===pick?'yes':'no'
      b.classList.toggle('halt',!!j&&!G.rate(s,i))
      b.classList.toggle('inUse',inUse)
      b.querySelector('b').textContent=name;b.querySelector('em').textContent=value
      b.setAttribute('aria-label',i+' '+name+' '+(typeof value==='number'?count(value):value)+(j?z('，点按召回',', tap to recall'):''))
      b.setAttribute('aria-pressed',String(!!j))
    }
    if(j)b.style.setProperty('--pct',(j.progress/j.limit*100).toFixed(1)+'%')
 }
 const badges=[5,6,9,8,10]
 const icons=badges.map((pic,i)=>{
   const pt=node('span'),c=node('canvas')
   pt.title=G.levels[i].title[en]
   pt.append(c);$('aTrail').append(pt)
   return pt
 })
 function tripInfo(){
   for(const [i,x] of icons.entries()){
     const status=i<s.room?'past':i===s.room?'now':'next'
     if(status!==x.dataset.status)x.dataset.status=status
   }
   const bridge=s.path===4,root=s.path===5
   let left=z('搭桥 ','Bridge ')+time(G.duration(s,4)),right=z('掘洞 ','Dig ')+time(G.duration(s,5))
   if(bridge){
     left=z('守桥 ','Holding ')+count(G.crew(s,4))
     right=G.leftBehind(s)?z('尚无叶舟','Boat needed'):z('可全员过河','All can cross')
   }else if(root){
     left=z('树根已打通','Root open')
     right=z('全员可过河','All can cross')
   }
   txt('aBanks',(s.plan.deep?z('深水','Deep'):z('浅滩','Shallows'))+'   ·   '+left+'   ·   '+right)
   const outside=G.missing(s)-(s.drifted?G.added(s,6):0)
   txt('aReady',outside?z('等待救援  ','Stranded  ')+outside:s.drifted?z('漂叶已离开','Leaf gone'):z('已全部接回','All rescued'))
   txt('aLift',s.jobs.length?z('行动中  ','Working  ')+s.jobs.length+z(' 队',''):z('等待派遣','Stand by'))
   const key=s.room+'-'+s.delivered+'-'+s.jobs.map(j=>j.i).join(',')
   const work=$('aWork')
   if(work.dataset.tasks!==key){
     work.dataset.tasks=key;work.replaceChildren()
     if(!s.jobs.length){
       const icon=node('canvas');icon.dataset.antRest=G.final(s)?5:7
       art.icon(icon,Number(icon.dataset.antRest))
       work.append(icon,node('b',G.final(s)?z('护送种子到对岸','Bring the seed across'):z('先运蚁卵，再运种子','Egg first, seed second')))
     }
     for(const j of s.jobs){
       const wrap=node('span')
       wrap.append(node('b',j.i+' '+(j.i===8?(G.final(s)?z('运种','Seed'):z('运卵','Egg')):label[j.i])),node('i'),node('em'))
       work.append(wrap)
     }
   }
   for(const [k,j] of s.jobs.entries()){
     const w=work.children[k],pct=j.progress/j.limit*100
     w.style.setProperty('--done',pct.toFixed(1)+'%')
     w.lastChild.textContent=G.rate(s,j.i)?Math.floor(pct)+'%':z('躲避','Hold')
   }
 }
 function hud(){
   tripInfo()
   const pick=G.recommended(s),storm=G.storm(s),event=G.weather(s),hot=s.speedUntil>s.age,cd=s.readyAt-s.age
   txt('aName',(s.room+1)+'/5  '+title())
   txt('aCargo',(G.final(s)?z('发光种子','Seed'):z('蚁卵','Egg'))+' · '+Math.min(s.delivered+1,G.here(s).loads)+'/'+G.here(s).loads)
   txt('aClock',clock(G.countdown(s)))
   $('aTime').classList.toggle('low',G.countdown(s)<=150)
   txt('aCount',G.free(s)+' / '+G.amount(s))
   txt('aIdle',z('待命 / 全队','Free / All'))
   txt('aCallText',hot?z('冲刺中','Sprint'):z('吹哨','Rally'))
   txt('aCD',hot?time(s.speedUntil-s.age):cd>0?z('恢复 ','Ready ')+time(cd):z('全队加速','Sprint'))
   $('aCall').classList.toggle('cool',cd>0&&!hot)
   $('aCall').classList.toggle('hot',hot)
   $('aPace').querySelector('strong').textContent=pace+'×'
   const alarm=event&&(storm||event.at-s.age<=50)
   txt('aWeather',!event?z('雨停了','Clear'):storm?'! '+hazards[storm][0]+' '+time(event.end-s.age):en?hazards[event.kind][0]+' in '+time(event.at-s.age):time(event.at-s.age)+' 后'+hazards[event.kind][0])
   $('aWeather').classList.toggle('aAlarm',!!alarm)
   txt('aHint',guidance(pick,storm))
   for(const i of G.ids)renderSite(i,pick)
 }
 function draw(now){if(s)art.scene(s,now,carry/100,$('soft').checked)}
 function frame(now){
    if(!s)return
    if(!document.hidden&&!dlg.open&&s.phase==='play'){
      carry+=Math.max(0,Math.min(now-previous,500))*pace
      sound.score(s)
      let dirty=false
      while(carry>=100&&s.phase==='play'){
        dirty=true;carry-=100
        const id=s.fxId
        G.tick(s)
        if(s.phase!=='play'){
          if(s.phase==='win'){
            record.history.unshift(summary());record.history.length=Math.min(record.history.length,10)
          }
          save();sound.end(s.phase!=='failed');panel();break
        }
        if(id!==s.fxId){
          sound.tone(s.fx==='drift'?320:744,.22,.04,0,s.fx==='drift'?125:970)
          save()
        }else if(s.age%15===0)save()
        if(G.weather(s)?.at-s.age===40){sound.tone(448,.16,.038);sound.tone(342,.18,.038,.18)}
      }
      if(!dlg.open){
         if(dirty)hud()
         if(now-lastPaint>=32){lastPaint=now;draw(now)}
      }
    }
    previous=now;anim=requestAnimationFrame(frame)
 }
 function changePace(){pace=3-pace;hud()}
 dlg.oncancel=e=>{
   e.preventDefault()
   if(page==='risk')order('stay')
   else if(page==='help'||page==='pause')resume()
   else if(page==='archive'||page==='replace')panel()
   else home()
 }
 document.addEventListener('keydown',e=>{
   if(!s||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return
   const k=e.code
   if(dlg.open){
     if(k==='KeyP'&&page==='pause'){e.preventDefault();resume()}
     return
   }
   const digit=/^(?:Digit|Numpad)([1-8])$/.exec(k)
   if(digit){e.preventDefault();if(G.live(s,+digit[1]))sites[+digit[1]].click();return}
   const keys={Escape:'aPause',KeyP:'aPause',KeyH:'aGuide',KeyE:'aCall',KeyX:'aPace'}
   if(keys[k]){e.preventDefault();$(keys[k]).click();return}
   if(k.startsWith('Arrow')){
     e.preventDefault()
     const list=G.ids.filter(i=>G.live(s,i))
     const n=list.indexOf(active),delta=k==='ArrowUp'||k==='ArrowLeft'?-1:1
     active=e.target.closest('.aSite')?list[(n+delta+list.length)%list.length]:G.recommended(s)||list[0]
     sites[active].focus({preventScroll:true})
   }else if(k==='Space'&&!e.target.closest('button')){
     e.preventDefault();sites[G.recommended(s)||active]?.click()
   }
 })
 document.addEventListener('visibilitychange',()=>{if(s&&document.hidden&&!dlg.open&&s.phase==='play')pause()})
 window.addEventListener('pagehide',save)
 bind($('aPlace'),help);bind($('aGuide'),help);bind($('aPause'),pause)
 bind($('aPace'),changePace);bind($('aCall'),()=>order('rally'))
 $('aGuide').setAttribute('aria-label',z('指挥手册','Guide'))
 $('aPause').setAttribute('aria-label',z('暂停','Pause'))
 $('aMap').setAttribute('aria-label',z('下方出发，跨过溪流前往上方的蘑菇屋','Cross the river from the bottom to the mushroom house at the top.'))
 $('aPace').querySelector('span').textContent=z('倍速','Speed')
 img.onload=land.onload=img.onerror=land.onerror=()=>{
    setIcons();draw(performance.now())
    if(s&&page==='loading')enterWhenReady()
 }
 img.src='assets/gen/'+'ants'+'.png'
 land.src='assets/gen/'+'creek'+'.png'
 load();setIcons();refresh();$('antStart').disabled=false
 bind($('antStart'),()=>launch(0))
 if(code&&!halt)launch(code)
}
