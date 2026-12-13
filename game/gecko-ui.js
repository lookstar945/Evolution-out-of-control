window.TillNight=async function($,audio){
 const G=Gecko,{say:z}=FieldGuide,screen=$('gek'),dialog=$('gDialog'),cv=$('gWorld')
 const words={
   molt:[z('蜕皮','Moult'),z('尾巴再生只要 4.8 秒。','Regrow a tail in 4.8 seconds.')],
   ear:[z('猫耳','Cat ears'),z('橘子多观察 0.6 秒，红圈多预警 0.4 秒。','Gain 0.6 s to hide and 0.4 s to dodge.')],
   veil:[z('变色鳞','Veil'),z('停下 0.3 秒即可隐身，近身也有效。红圈锁定后要移开。','Hide even up close after 0.3 s. Dodge a locked paw.')],
   wings:[z('蝶翼','Wings'),z('在货架顶按攀爬键，向两格内的空地滑翔。','Use Climb to glide up to two tiles off a shelf.')],
   double:[z('双尾','Twin tails'),z('最多储备两条。再断一次，橘子会改追新尾巴。','Store two tails. A new lure replaces the old one.')],
   heart:[z('暖血','Warm heart'),z('每站多一颗心。','Start each stop with one extra heart.')],
   glitter:[z('磷光尾','Glow tail'),z('尾巴留得更久，橘子抓到尾巴后多晕 2.1 秒。','Your tail lasts longer and stuns for 2.1 s more.')]
 }
 const titles=[z('收银台','The till'),z('通风井','Air duct'),z('冷柜河','Cold river'),z('霓虹廊','Neon aisle'),z('末班车','Last bus')]
 const tips=[
   z('走到金爪印上按断尾，引橘子撞开纸箱。捡齐两颗橘子，去亮起的门。','Shed your tail on the gold paw. Let Marmalade smash the box, take both oranges and reach the lit door.'),
   z('踩上绿梯按攀爬，沿着货架和通风管去拿高处的橘子。在梯子或管道上可以落地。','Climb the green ladder. Walk on the shelves and ducts for the high fruit. Drop from a duct or ladder.'),
   z('金爪印旁的红货架能搭桥。引猫撞倒它，再沿梯子上架取果。','Lure the cat from the gold paw to topple the red shelf into a bridge. Use the ladder for the high fruit.'),
   z('想从上面溜走，还是引猫撞开纸箱？两颗橘子在货架顶，沿绿边找路。','Take the overhead route or lure the cat through the box. Follow the green edges for two high fruits.'),
   z('在近处的金爪印上连续引猫两次。先等货架倒下，再断尾撞箱。河对岸还有一颗高处的橘子。','Use the near gold paw twice. Wait for the shelf to fall, then shed again for the box. Climb for the fruit across the river.')
 ]
 const moods={sleep:z('打盹','Asleep'),patrol:z('巡店','Patrol'),alert:z('盯住了','Spotted'),chase:z('追来了','Chase'),aim:z('要扑了','Pounce'),sniff:z('找气味','Sniff'),bait:z('追尾巴','Decoy'),push:z('蓄力撞','Charge'),dizzy:z('晕乎乎','Dizzy')}
 const notes={dropFloor:z('先落地，再断尾','Drop before shedding'),regrowing:z('尾巴在长，绿瓶能立刻补满','Green tonic refills your tail'),runAway:z('橘子在追尾巴，趁现在溜走','It took the bait. Move!'),bridge:z('货架倒了，水面上多了一座桥','The shelf is now a bridge'),box:z('纸箱撞开了，穿过去吧','The box broke. Cross now'),ouch:z('被拍到了！绿瓶能补一颗心','Ouch! Green tonic heals one heart'),blocked:z('气味散了，再试一次','Scent lost. Try again'),again:z('桥搭好了！再断尾引猫撞箱','Bridge ready. Shed again for the box'),go:z('橘子齐了，去发光的门','All fruit found. Head to the lit door'),fruit:z('捡到橘子了','Got an orange'),ticket:z('小票收好啦，五张能拼出一封信','Receipt found. Five reveal a letter'),grow:z('尾巴补满，恢复一颗心','Tails full. Restored a heart'),locked:z('门还锁着，先找齐橘子','Collect every orange to open the door'),ladder:z('踩着绿梯，按攀爬上架','Use Climb on this ladder'),ring:z('在金爪印上断尾，撞开障碍就回满','Shed here. A crash refills tails'),barrier:z('断尾引猫撞开挡路的货物','Shed a tail to break the barrier'),down:z('去绿梯或通风管上落地','Drop at a ladder or duct'),up:z('走到绿梯上才能攀爬','Climb from a green ladder')}
 const ends={
  letter:[z('第五张小票','The fifth receipt'),z('五张小票排成一行，背面的铅笔字终于连了起来。\n「橘子，见到那条蓝尾巴，记得送它去车站。」\n原来每次撞翻货架，都是它在给你开路。','Five slips form one message. “Marmalade, see that blue tail safely to the bus.” The cat was clearing your way all along.')],
  ghost:[z('无声的乘客','A silent passenger'),z('五站没挨一爪，车铃响时橘子还在找你。后视镜里，一条蓝尾巴正朝它挥手。','Five stops without a scratch. A blue tail waves goodbye in the mirror.')],
  porch:[z('赶上末班车','Just in time'),z('小卖部的雨棚下，橘子把你落下的尾巴全拢进怀里。末班车出发了。','Marmalade curls around a pile of lost tails. The last bus pulls away.')],
  practice:[z('分段练习完成','Practice complete'),z('从第一站出发，试着集齐五张小票。','Start at the till to collect all five receipts.')]
 }
 const forms={
   star:[z('星尾','Star tail'),z('流星尾','Comet'),z('卷回','Reel'),z('隔墙卷回三格内的果实或小票','Reel in fruit or a slip within 3 steps'),z('卷回距离增至五格','Reel from 5 steps')],
   moss:[z('苔爪','Moss paw'),z('花冠爪','Blossom'),z('抓墙','Grip'),z('从旁边抓上货架，空格跳下','Climb an adjacent rack, Space to drop'),z('两格内抓墙或落地','Grip or drop within 2 steps')],
   wing:[z('风羽','Swift'),z('日冕翼','Sunwing'),z('飞越','Soar'),z('沿直线飞两到三格，可越过水沟','Fly 2–3 tiles over shelves or water'),z('最远能飞四格','Fly up to 4 tiles')]
 }
 const pairText=[
   ['star','moss',z('探宝 · 贴近一格自动收小票','Forager · pick up slips one tile away')],
   ['star','wing',z('回旋 · 首颗架顶果实补一次技能','Return · first high fruit restores one use')],
   ['moss','wing',z('轻落 · 落地后保护 2.2 秒','Drift · safe for 2.2 s on landing')]
 ]
 const names={nova:z('坠落的星种','Fallen star'),watch:z('倒走的怀表','Lost watch'),purr:z('猫薄荷罐','Catnip tin'),tram:z('末班萤火车','Firefly ride'),awning:z('雨棚下的伞','Lost umbrella')}
 const offers={
   bloom:[z('孵化星种','Hatch'),z('用一颗心换稀有形态，每站多一次技能。','Spend a heart for a rare form and +1 use each stop.')],
   stock:[z('带走补给','Refill'),z('补满技能和尾巴，恢复一颗心。','Refill skills and tails. Heal a heart.')],
   nap:[z('哄猫睡觉','Lullaby'),z('橘子睡 15 秒。新的断尾会叫醒它。','The cat sleeps for 15 s or until a new lure.')],
   cloak:[z('借雨隐身','Rain veil'),z('接下来 10 秒可以安全穿过猫爪。','Stay safe from paws for 10 seconds.')],
   wind:[z('借点时间','Borrow time'),z('给本站多加 30 秒。','Gain 30 seconds here.')],
   ride:[z('搭车','Ride'),z('坐到萤火车的终点，落地保护 2.4 秒。','Ride to the marked tile with 2.4 seconds of safety.')],
   pass:[z('路过','Pass'),z('保留当前状态','Keep going')]
 }
 const formTitle=a=>G.shape(a)?forms[G.shape(a)][Number(a.rare)]:''
 const activeName=a=>G.shape(a)?forms[G.shape(a)][2]:''
 function pairs(a){return pairText.filter(([x,y])=>G.mix(a,x,y)).map(r=>r[2])}
 function geneChoice(k){
   const next={genes:[...s.genes,k],rare:s.rare},entry=!s.genes.length,f=G.families[k]
   const b=button('',()=>{audio.tone(623,.3,.04,0,940);G.step(s,k);persist();inspect()},false,$('gText'))
   b.classList.add('gGene','gSelect');b.dataset.gene=k;b.dataset.line=f
   const img=node('canvas',''),box=node('span',''),bonus=pairs(next).filter(v=>!pairs(s).includes(v))
   const lead=!entry&&G.cap(next)>G.cap(s)?z('同系强化 · 每站多一次技能','Resonate · +1 use per stop'):bonus.join(' / ')
   const title=entry?forms[f][0]+' · '+words[k][0]:words[k][0]+' · '+forms[f][0]+z('系','')
   box.append(node('strong',title),node('span',entry?forms[f][3]:words[k][1]))
   if(!entry&&lead)box.append(node('small',lead))
   if(entry)box.append(node('small',words[k][1]))
   b.append(img,box);art.icon(img,art.formIndex(f,!!(s.rare&&G.shape(s)===f)))
 }
 function visit(){
   const e=s.event;show('encounter',names[e.type])
   if(e.type==='nova'){
     if(G.shape(s))line(formTitle(s)+' → '+forms[G.shape(s)][1]+' · '+forms[G.shape(s)][4],'gGold')
     if(!G.shape(s)||s.life<2)line(z('孵化需要已有形态，至少剩两颗心。','You need a shape and two hearts to hatch.'),'gFine')
   }
   if(e.type==='tram')line(z('车票终点 · 第 ','Drop · row ')+(G.y(e.end)+1)+z(' 行第 ',', col ')+(G.x(e.end)+1)+z(' 列',''),'gGold')
   for(const k of G.deals[e.type]){
      const b=button('',()=>{G.step(s,k);audio.tone(530,.21,.045,0,1040);begin()},false,$('gText'))
      b.classList.add('gGene','gDeal');b.dataset.deal=k
      b.disabled=k==='bloom'&&(!G.shape(s)||s.life<2)
      b.append(node('strong',offers[k][0]),node('span',offers[k][1]))
   }
   const skip=button(offers.pass[0],()=>{G.step(s,'pass');begin()});skip.dataset.deal='pass'
   button(z('保存回主页','Save & leave'),home)
 }
 Object.assign(notes,{
   stock:z('补给已装好','Supplies restored'),bloom:z('星种开花了！新的能力已就绪','Rare form ready'),
   ride:z('到站了！短暂保护中','Arrived. Safe for a moment'),pass:z('继续往前走','Onward'),wind:z('本站增加 30 秒','30 extra seconds'),
   nap:z('橘子睡着了','The cat is asleep'),cloak:z('雨幕保护 10 秒','Safe for 10 seconds'),
   grow:z('尾巴补满，技能和心各补一格','Tails full. +1 skill and heart')
 })
 const key='afterglow:gecko:31',params=new URLSearchParams(location.search)
 const code=Number(params.get('gecko'))>>>0,rich=Number.isInteger(Number(params.get('gecko')))
 let record={v:3,revision:'',open:false,run:null,history:[]},warn='',s=null,page='',queue=[],held=null,next=0,anim=0,last=0,lag=0,stamp=0,over=0
 const text=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
 const artImg=new Image(),id='geckos';artImg.src='assets/gen/'+id+'.png'
 const bloom=new Image();bloom.src='assets/gen/'+'bloom'+'.png'
 const art=TillArt(cv,artImg,bloom),icon=()=>{art.icon($('geckoIcon'),1);art.icon($('gTailIcon'),3,64,64)}
 if(artImg.complete)icon()
 artImg.onload=bloom.onload=()=>{icon();if(s){avatar='';hud();portrait();draw(performance.now())
   for(const el of document.querySelectorAll('.gSelect'))art.icon(el.querySelector('canvas'),art.formIndex(el.dataset.line,!!(s.rare&&G.shape(s)===el.dataset.line)))
 }}
 const int=n=>Number.isSafeInteger(n)&&n>=0
 const memory=z('仅本次页面内保留进度。','Progress lasts until you leave this page.')
 try{
   const raw=localStorage.getItem(key)
   if(raw){
     const a=JSON.parse(raw)
     if(a?.v===3&&typeof a.revision==='string'&&typeof a.open==='boolean'&&(!a.run||G.valid(a.run))&&Array.isArray(a.history)&&a.history.length<=8&&a.history.every(h=>h&&['seed','total','hits','tickets','tries','throws','steps','uses'].every(k=>int(h[k]))&&Array.isArray(h.genes)&&h.genes.length===4&&h.genes.every(k=>G.genes.includes(k))&&['letter','ghost','porch'].includes(h.end)))record=a
     else warn=z('旧记录异常，已保留原件。','Invalid save preserved. ')+memory
   }
   if(JSON.parse(localStorage.getItem('afterglow:street:25'))?.wins>0)record.open=true
 }catch{warn=memory}
 function commit(){
   if(warn)return
   try{
     const old=JSON.parse(localStorage.getItem(key))
     if((old?.revision||'')!==record.revision){warn=z('另一页已有更新，未覆盖。','Newer save in a different tab. ')+memory;return}
     record.revision=crypto.getRandomValues(new Uint32Array(2)).join('-')
     localStorage.setItem(key,JSON.stringify(record))
   }catch{warn=memory}
 }
 addEventListener('snailwon',()=>{record.open=true;commit()})
 const persist=()=>{if(s&&s.phase!=='win'){record.run=s;commit()}}
 function finish(){
   if(!s.startRoom){
     const sum=k=>s.finished.reduce((a,r)=>a+Number(r[k]),0)
     record.history.unshift({end:s.ending,seed:s.seed,total:s.total,tries:s.retries,steps:sum('steps'),uses:sum('uses'),hits:sum('hits'),throws:sum('throws'),tickets:sum('ticket'),genes:s.genes.slice()})
     record.history.length=Math.min(8,record.history.length)
   }
   record.run=null;commit()
 }
 const clock=n=>Math.floor(Math.ceil(n/10)/60)+':'+String(Math.ceil(n/10)%60).padStart(2,'0')
 const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]||7
 const pic=()=>G.shape(s)?art.formIndex(G.shape(s),s.rare):0
 const release=()=>{held=null;queue=[]}
 let aim=null,tipUntil=0,tip=''
 function aimOff(){
   aim=null;tipUntil=0;screen.dataset.aim='no';last=performance.now();release()
 }
 function openAim(){
   if(!s||dialog.open||s.phase!=='move'||!G.shape(s))return
   if(aim){commitAim(aim.opts[aim.sel]);return}
   release()
   const opts=G.candidates(s)
   if(!opts.length){
     tipUntil=s.time+24
     tip=s.energy?G.shape(s)==='moss'?(s.high?z('靠近边缘，再选落点','Get closer to an edge'):z('走近货架，从侧面上墙','Move next to a shelf')):G.shape(s)==='star'?z('靠近果实或小票再卷回','Move closer to fruit or a slip'):z('前方缺少落脚点','No landing in range'):z('喝绿瓶可补充一次技能','A green bottle restores one skill')
     audio.tone(212,.15,.03);hud();return
   }
   aim={opts,sel:0};tipUntil=0;screen.dataset.aim='yes'
   audio.tone(720,.14,.03);hud();draw(performance.now())
 }
 function commitAim(p){
   if(!aim||!aim.opts.includes(p))return
   aimOff();apply('skill:'+p);draw(performance.now())
 }
 function cycle(d){
   if(!aim)return
   const n=aim.opts.length
   aim.sel=(aim.sel+d+n)%n;hud();draw(performance.now())
 }
 const close=()=>{aimOff();if(dialog.open)dialog.close();page='';last=performance.now();lag=0}
 const shot=(i,el)=>art.icon($(el),i)
 function portrait(){
   shot(page==='failed'?2:page==='encounter'&&s.event?.type==='nova'&&G.shape(s)?art.formIndex(G.shape(s),true):pic(),'gPic')
   shot(page==='failed'?4:page==='win'?8:page==='draft'?9:page==='pause'?8:7,'gCat')
 }
 const node=(tag,value,cls='')=>{const el=document.createElement(tag);el.textContent=value;el.className=cls;return el}
 const line=(v,cls='')=>$('gText').append(node('p',v,cls))
 const bind=(el,fn)=>{el.onclick=e=>{e.preventDefault();audio.unlock();fn()};return el}
 function button(name,fn,gold=false,host=$('gOptions')){
   const b=node('button',name,gold?'primary':'plaque')
   host.append(b);return bind(b,fn)
 }
 function show(k,title){
   aimOff();page=k;text('gRoute',z('壁虎夜逃','Gecko')+'  ·  '+s.seed+z(' 号线','')+'  /  '+(s.room+1)+'–5')
   dialog.dataset.page=k;text('gTitle',title);$('gText').replaceChildren();$('gOptions').replaceChildren()
   text('gWarn',warn);portrait()
   if(!dialog.open)dialog.showModal()
   dialog.scrollTop=0
 }
 function focus(){(dialog.querySelector('.primary')||dialog.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});dialog.scrollTop=0}
 function refresh(){
    const a=record.run
    $('geckoStart').querySelector('span').textContent=a?z('继续壁虎 ','Gecko ')+(a.room+1)+'/5':z('壁虎夜逃','Gecko Run')
 }
 function home(){
   persist();close();cancelAnimationFrame(anim);s=null;window.geckoOpen=false;screen.hidden=true;$('app').hidden=false
   refresh();$('geckoStart').focus({preventScroll:true})
 }
 function begin(){
   close();if(s.phase==='brief')G.step(s,'start')
   persist();hud();draw(performance.now())
 }
 function share(){
   const local=location.protocol==='file:'
   const link=new URL(location.href);link.search='?gecko='+s.seed;link.hash=''
   const code=local?z('壁虎路线 ','Gecko ')+s.seed:link.href
   const fail=()=>{text('gWarn',code)}
   if(!navigator.clipboard){fail();return}
   navigator.clipboard.writeText(code).then(()=>text('gWarn',local?z('已复制路线号','Route copied'):z('同图链接已复制，只含路线号','Link copied. Only the route is shared.')),fail)
 }
 function back(){
   if(s.phase==='move')pause()
   else inspect()
 }
 function replace(seed,room=0){
   const play=()=>{s=G.start(seed,room);persist();inspect()}
   if(s.phase==='win'||s.phase==='brief'&&!s.finished.length&&!s.total&&!s.retries){play();return}
   show('replace',z('改走另一条路？','Switch route?'))
   line(z('这会替换正在玩的壁虎进度。蜗牛和历次成绩都会保留。','This replaces the current gecko run. Snail saves and history stay.'))
   button(z('保留进度','Keep run'),back,true);button(z('换线出发','Switch'),play);focus()
 }
 function compare(h){
   const old=record.history.slice(1).find(a=>a.seed===h.seed)
   if(!old)return
   const delta=n=>n>0?'+'+n:String(n)
   line(z('和上次同图相比','Vs. your last run here')+' · '+delta((h.total-old.total)/10)+z(' 秒',' s')+' · '+z('挨爪 ','Hits ')+delta(h.hits-old.hits)+' · '+z('步数 ','Steps ')+delta(h.steps-old.steps),'gGold')
   line(z('上次','Prev')+'  '+old.genes.map(k=>words[k][0]).join(' · ')+'\n'+z('这次','Now')+'  '+h.genes.map(k=>words[k][0]).join(' · '),'gFine')
 }
 function archive(){
    show('archive',z('夜班记录','Night log'))
    if(record.open){
       line(z('蜗牛已通关。任选一站出发，或换一条随机路线。','Snail clear. Pick a stop or a fresh route.'))
       const strip=node('div','','gStrip');$('gText').append(strip)
       titles.forEach((t,i)=>button((i+1)+' · '+t,()=>replace(s.seed,i),false,strip))
       button(z('随机五站','Shuffle'),()=>replace(random()),true)
    }else line(z('先通关一次蜗牛冒险、夜行或远征，就能换随机路线和选站练习。7 号线和 31 号线已开放。','Clear a snail run for shuffle and stop select. Routes 7 and 31 are open.'))
    if(record.history.length){
      compare(record.history[0]);line(z('最近的完整夜逃','Recent full runs'),'gGold')
      for(const h of record.history.slice(0,5))line('#'+h.seed+' · '+ends[h.end][0]+' · '+clock(h.total)+' · '+z('挨爪 ','Hits ')+h.hits+' · '+z('断尾 ','Tails ')+h.throws,'gFine')
    }else line(z('跑完五站后，这里会留下用时、挨爪和断尾次数。','Finish five stops for a record of time, hits and tails.'))
    button(z('返回','Back'),back,!record.open);button(z('复制同图','Copy route'),share);focus()
 }
 function help(){
    show('help',titles[s.room]+' · '+z('走法','Guide'));line(tips[s.room],'gGold')
    line(z('方向键、WASD 或点格移动。点第二次自己的格子可以攀爬或落地。高处的橘子下面有绿环。','Move with arrows, WASD or tap. Tap your own tile to climb or drop. Mint rings mark high fruit.'))
    line(z('F 在脚下断尾，金爪印能在撞开障碍后补满尾巴。拿绿瓶也能补满并回一颗心。','F sheds a tail. A crash from a gold paw refills it. Tonics refill tails and heal a heart.'))
    line(z('空格上下绿梯。货架顶、通风管、草丛能藏身。离猫两格时停住片刻也能隐身。脚下出现红圈，马上离开或断尾。','Space uses a green ladder. Hide above, in leaves or stand still two tiles away. Dodge the red ring or shed.'))
    if(G.shape(s)){
      const f=forms[G.shape(s)]
      line(formTitle(s)+' · '+f[3]+(s.rare?' · '+f[4]:'')+z('。','. ')+z('按 E 或技能键查看落点，方向键选择，再按 E 确认。绿瓶补一次。','E previews. Arrows select. E confirms. Tonics restore a use.'),'gGold')
      for(const t of pairs(s))line(t,'gFine')
    }
    if(s.genes.length)for(const k of s.genes)line(words[k].join(' · '),'gFine')
    button(z('继续','Continue'),begin,true);button(z('暂停','Pause'),pause);focus()
 }
 function pause(){
   persist();show('pause',z('夜雨暂停','Paused'))
   line(titles[s.room]+' · '+clock(s.left)+' · '+z('小票 ','Slips ')+(s.finished.filter(r=>r.ticket).length+Number(s.ticket))+'/5','gGold')
   if(s.genes.length)line(s.genes.map(k=>words[k][0]).join(' · '))
   button(z('继续夜逃','Resume'),begin,true);button(z('玩法','Guide'),help)
   const mute=button('',()=>{$('sound').click();label()})
   function label(){mute.textContent=$('sound').getAttribute('aria-pressed')==='true'?z('声音开','Sound on'):z('声音关','Sound off')}
   label();button(z('夜班记录','Run log'),archive);button(z('复制同图','Copy route'),share);button(z('回主页','Home'),home);focus()
 }
 function inspect(){
    hud();draw(performance.now())
    const head=titles[s.room]
    if(s.phase==='encounter'){visit()}
    else if(s.phase==='brief'){
      show('brief',s.back?head+z(' · 后巷',' · Alley'):head)
      line(tips[s.room],'gLead')
      if(s.room===0){
         line(z('点格或按方向键移动。F 断尾，空格攀爬。','Tap or use arrows. F sheds, Space climbs.'),'gFine')
         if(s.seed===7||s.seed===31){
            const lines=node('div','','gSwitch');$('gText').append(lines)
            for(const [id,name] of [[7,z('7 号 · 店内','7 · Shop')],[31,z('31 号 · 后巷','31 · Alley')]]){
               const el=button(name,()=>{if(id!==s.seed)replace(id)},false,lines)
               el.dataset.lineId=id;el.setAttribute('aria-pressed',String(s.seed===id))
            }
         }
      }
      else {
         if(G.shape(s))line(formTitle(s)+' · '+forms[G.shape(s)][3]+' · '+z('按 E 或点技能','E or tap skill'),'gGold')
         line((s.event.type==='nova'?'✦ ':'◆ ')+names[s.event.type]+(s.event.type==='nova'?z(' · 找金星，能孵化稀有形态。',' · Find the gold star for a rare form.'):z(' · 踩上紫色问号触发奇遇。',' · Step onto the violet ? to meet a visitor.')),'gFine')
      }
      button(s.room===0?z('开始夜逃','Start run'):z('出发','Set out'),begin,true)
      button(z('夜班记录','Run log'),archive);button(z('回主页','Home'),home)
    }else if(s.phase==='draft'){
      show('draft',s.genes.length?z('选择进化','Evolve'):z('选择进化方向','Choose a shape'))
      line(head+' · '+clock(s.time)+' · '+(s.ticket?z('拿到小票','Receipt found'):z('小票落下了','Receipt missed')),'gFine')
      const preview=[z('下一站有高架通风管，橘子也在你这一侧。','Next stop has ducts. The cat starts on your side.'),z('下一站要引猫搭桥，还要爬上架顶。','Next, lure the cat to build a bridge and climb a rack.'),z('下一站有两颗架顶果实，可从高处绕过箱子。','Next, two high fruits and an overhead shortcut.'),z('下一站需要断尾两次，留意再生时间。','Next, two lures. Plan for regrowth.')]
      line(preview[s.room],'gFine')
      for(const k of s.choice)geneChoice(k)
      button(z('保存回主页','Save & leave'),home)
    }else if(s.phase==='failed'){
      show('failed',s.life?z('车铃响了','Too late'):z('被猫爪按住了','Caught!'))
      line(s.life?tips[s.room]:z('黄光是橘子的视野。先别动，藏在草里。红圈已经锁定时记得移开或断尾。','Yellow tiles show the cat’s view. Hide in ferns. Move or shed when the red ring appears.'))
      line(z('从本站入口重试，之前的进化和小票都会保留。','Retry here with earlier genes and receipts.'),'gFine')
      button(z('重试本站','Retry stop'),()=>{G.step(s,'retry');begin()},true);button(z('回主页','Home'),home)
    }else if(s.phase==='win'){
      const e=ends[s.ending]
      show('win',e[0]);line(e[1])
      line(clock(s.total)+' · '+z('断尾 ','Tails ')+s.finished.reduce((v,r)=>v+r.throws,0)+' · '+z('重试 ','Retries ')+s.retries,'gGold')
      if(!s.startRoom){
         const latest=record.history[0]
         line(formTitle(s)+' · '+latest.steps+z(' 步',' steps')+' · '+z('技能 ','Skills ')+latest.uses,'gFine')
         compare(latest)
      }
      button(z('同图再来','Replay'),()=>replace(s.seed),true)
      if(s.seed===7||s.seed===31)button(s.seed===7?z('换到 31 号线','Try route 31'):z('换到 7 号线','Try route 7'),()=>replace(s.seed===7?31:7))
      button(z('夜班记录','Run log'),archive);button(z('分享同图','Share route'),share);button(z('回主页','Home'),home)
    }else{pause();return}
    focus()
 }
 function launch(seed){
   if(window.tripOpen||$('qDialog').open||window.geckoOpen)return
   window.geckoOpen=true;$('app').hidden=true;screen.hidden=false
   s=record.run||G.start(seed||7)
   inspect()
   if(seed&&seed!==s.seed)replace(seed)
   last=performance.now();anim=requestAnimationFrame(frame)
 }
 let avatar=''
 function hud(){
   const nick=pic()+':'+s.genes.join()
   if(nick!==avatar){
     avatar=nick;shot(pic(),'gAvatar')
     text('gTraits',s.genes.length?s.genes.map(k=>words[k][0]).join(' · '):z('方向键 / WASD  移动','Arrows or WASD to move'))
   }
   $('gCast').hidden=!G.shape(s)
   screen.dataset.body=G.shape(s)||'plain'
   if(G.shape(s)){
     text('gSpell',aim?z('确认','Go'):activeName(s))
     text('gCharge',aim?(aim.sel+1)+'/'+aim.opts.length:s.energy+'/'+G.cap(s))
     screen.dataset.power=s.energy?'yes':'no'
     if($('gMorph').dataset.icon!==String(pic())||!$('gMorph').dataset.loaded){
       art.icon($('gMorph'),pic(),88,74);$('gMorph').dataset.icon=String(pic())
       if(bloom.naturalWidth)$('gMorph').dataset.loaded='yes'
     }
   }
   const spot=s.map[s.pos],c=s.cat,top=G.zone(s)
   const side=top==='ceiling'?z('天花板','Duct'):s.high?z('货架顶','Shelf'):G.concealed(s)?s.grace?z('保护中','Safe'):z('隐身中','Hidden'):z('地面','Floor')
   text('gName',(s.room+1)+'/5 '+titles[s.room]);text('gFloor',side+' · '+z('小票 ','Slips ')+(s.finished.filter(r=>r.ticket).length+Number(s.ticket&&s.phase!=='draft'&&s.phase!=='win'))+'/5')
   text('gLife','♥'.repeat(s.life));text('gTime',clock(s.left));text('gGoal',G.collected(s)+'/'+s.need);text('gTicket',s.ticket?'✓':'')
   text('gClimb',s.high?spot==='#'&&G.has(s,'wings')?z('滑翔','Glide'):z('落地','Drop'):z('攀爬','Climb'))
   text('gTail',s.stock?z('断尾','Shed')+(G.capacity(s)>1?' ×'+s.stock:''):Math.ceil(s.regen/10)+'s')
   screen.dataset.ready=s.high?G.dropAt(s)>=0?'yes':'no':spot==='U'?'yes':'no'
   screen.dataset.tail=!s.high&&s.stock?'yes':'no'
   screen.dataset.warn=['alert','chase','aim'].includes(c.state)?'yes':'no'
   text('gMood',z('橘子','Cat')+' · '+moods[c.state])
   const danger=c.state==='aim',onRing=spot==='!'&&!s.high&&s.map.some(t=>'AB'.includes(t))
   const hint=danger?z('离开红圈！也可以断尾','Move off red or shed!'):
    c.state==='alert'&&G.dist(s.pos,c.pos)>1?z('停住隐身，或溜进草丛','Freeze or hide in leaves'):
    c.state==='chase'?z('快断尾，或爬上绿梯','Shed or climb the ladder'):
    s.note&&s.time<s.noteUntil&&Object.hasOwn(notes,s.note)?notes[s.note]:
    G.open(s)?s.high?notes.down:notes.go:onRing?notes.ring:
    s.high?spot===':'||spot==='U'?z('这里可以落地','Drop here'):z('沿绿边移动，梯子或管道能落地','Follow green edges. Drop from a duct or ladder'):
    s.tail?z('趁它分心，去捡果实','Quick, collect the fruit'):s.map.some(t=>'AB'.includes(t))?z('走到金爪印上断尾','Shed on a gold paw'):
    s.top.length?z('踩绿梯攀爬，找绿环上的橘子','Climb for fruit on mint rings'):z('捡齐橘子，再去门口','Get the oranges and reach the door')
   if(aim){
      text('gMood',activeName(s));text('gHint',z('点亮格，或方向键选中再确认','Tap a lit tile or select and confirm'))
      text('gClimb',z('取消','Back'));text('gTail',z('下一格','Next'))
   }else text('gHint',s.time<tipUntil?tip:hint)
 }
 function draw(now){art.draw(s,now,queue,$('soft').checked,aim)}
 function apply(a){
   if(!s||s.phase!=='move'||dialog.open)return
   if(a!=='wait')tipUntil=0
   const old=s.fxId
   G.step(s,a)
   if(old!==s.fxId){
      const k=s.fx,f=({moss:534,wing:777,fruit:784,ticket:930,climb:467,land:320,shed:525,grown:630,seen:263,aim:170,ouch:135,bridge:96,box:125,brace:180,fooled:432,grow:644,vanish:549,miss:191})[k]
      if(f)audio.tone(f,.19,.048,0,['shed','ouch','bridge','box','miss'].includes(k)?f*.36:f*1.42)
      if(k==='fruit'||k==='ticket')audio.tone(f*1.5,.18,.049,.1)
      if(k==='ouch')release()
   }
   if(s.phase!=='move'){
     if(s.phase==='win')finish()
     else persist()
     if(s.phase==='encounter')audio.tone(642,.28,.042,0,960);else audio.end(s.phase!=='failed');inspect();return
   }
   if(a!=='wait'||s.time%12===0||old!==s.fxId)persist()
   hud()
 }
 function motion(now){
   if(!s||dialog.open||now<next)return
   if(held){next=now+172;apply(held.a);return}
   if(queue.length){
     const p=queue.shift(),a=G.DIR.find((v,d)=>G.at(s.pos,d)===p)
     if(a){next=now+167;apply(a)}
     else release()
   }
 }
 function frame(now){
   if(!s)return
   if(!dialog.open&&!document.hidden&&aim){if(now-over>=50){draw(now);over=now}}
   else if(!dialog.open&&!document.hidden){
     audio.score(s)
     lag+=Math.max(0,Math.min(500,now-last));motion(now)
     while(lag>=100&&!dialog.open){lag-=100;apply('wait')}
     if(now-over>=29){draw(now);over=now}
   }
   last=now;anim=requestAnimationFrame(frame)
 }
 const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',KeyF:'tail',Space:'climb'}
 function press(a,id){
   if(!s||dialog.open)return
   audio.unlock();release()
   if(aim){
     if(a==='climb'){aimOff();hud();draw(performance.now())}
     else cycle(['up','left'].includes(a)?-1:1)
     return
   }
   if(G.DIR.includes(a)){held={a,id};next=performance.now()+231}
   apply(a)
 }
 function up(id){if(held?.id===id)held=null}
 for(const b of screen.querySelectorAll('[data-g]')){
   const a=b.dataset.g
   b.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);press(a,e.pointerId)})
   for(const k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,e=>up(e.pointerId))
   b.addEventListener('click',e=>{if(!e.detail){press(a,'click');up('click')}})
 }
 cv.addEventListener('pointerdown',e=>{
   if(e.button!==0||dialog.open||!s)return
   e.preventDefault();audio.unlock();release()
   const p=art.pick(e)
   if(aim){if(aim.opts.includes(p))commitAim(p);else{aimOff();hud();draw(performance.now())}return}
   if(p===s.pos){if(s.high||s.map[p]==='U')apply('climb');return}
   queue=G.path(s,p)
   if(!queue.length&&p>=0){
     s.note=s.high?'down':'AB'.includes(s.map[p])?'barrier':s.map[p]==='#'?'up':'blocked'
     s.noteUntil=s.time+16;hud();return
   }
   next=0;motion(performance.now())
 })
 document.addEventListener('keydown',e=>{
   if(!s||e.altKey||e.ctrlKey||e.metaKey)return
   if(dialog.open){
     if(e.code==='KeyP'&&page==='pause'&&!e.repeat){e.preventDefault();begin()}
     return
   }
   if(e.code==='KeyE'||aim&&e.code==='Enter'){
      e.preventDefault();if(!e.repeat)openAim();return
   }
   if(aim&&e.code==='Escape'){
      e.preventDefault();aimOff();hud();draw(performance.now());return
   }
   if(aim&&/^Digit[1-9]$/.test(e.code)){
      e.preventDefault();if(!e.repeat)commitAim(aim.opts[Number(e.code.slice(5))-1]);return
   }
   if(!keys[e.code]&&!['KeyH','Escape','KeyP'].includes(e.code))return
   e.preventDefault()
   if(e.repeat)return
   if(keys[e.code])press(keys[e.code],e.code)
   else if(e.code==='KeyH')help()
   else pause()
 })
 document.addEventListener('keyup',e=>up(e.code))
 addEventListener('blur',release)
 addEventListener('pagehide',persist)
 document.addEventListener('visibilitychange',()=>{
   if(!s||!document.hidden)return
   if(!dialog.open)pause()
   else persist()
 })
 dialog.oncancel=e=>{e.preventDefault();if(page==='help'||page==='pause')begin();else if(['archive','replace'].includes(page))back();else home()}
 $('gPause').ariaLabel=z('暂停','Pause');$('gHelp').ariaLabel=z('帮助','Help');cv.ariaLabel=z('壁虎夜逃，捡齐橘子去出口','Collect all oranges and reach the exit')
 bind($('gCast'),openAim);bind($('gPause'),pause);bind($('gHelp'),help);bind($('gPlace'),help)
 bind($('geckoStart'),()=>launch(0))
 refresh();$('geckoStart').disabled=false
 if(code&&rich&&!['trip','night','daily','trial','seed'].some(k=>params.has(k)))launch(code)
}
