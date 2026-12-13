window.RelayUI=function($,audio,kernel){
 const G=RoofRelay,{say:z,en}=FieldGuide,root=$('relay'),map=$('tMap'),pop=$('tPop')
 const names=z(['蜗牛','壁虎','小蚁','小强'],['Snail','Gecko','Ant','Roach'])
 const tasks=z(['浇花','唤猫','搭桥','关灯'],['Bloom','Paw','Lift','Light'])
 const details=[
   z('蜗牛能下水，经过的水面会长出荷叶。走到粉花上浇水。','Snail waters the pink flower and leaves lily pads on water.'),
   z('壁虎能跳过一格空隙。踩猫爪，橘子就会推开所有木箱。','Gecko jumps one gap. Press the paw to clear all crates.'),
   z('小蚁转动绞盘，所有虚线水道都会升起木桥。','Ant turns the winch to raise bridges over striped channels.'),
   z('小强能装死穿过光带，也能钻水管。碰路灯就能熄灯。','Roach slips through light, links drains and switches off the lamp.')]
 const gear={
   wind:[z('壁虎的风尾','Tailwind'),z('可以隔 5 格传种。西风把几处断路连了起来。','Toss up to 5 tiles. Wind opens a different path.')],
   root:[z('蜗牛的蓄露壳','Deep roots'),z('每次能背种走 10 步。藤蔓会在另一侧搭出小路。','Carry for 10 steps. Vines grow paths on the other side.')],
   wings:[z('共生 · 轻翼','Shared wings'),z('所有伙伴都能像壁虎一样跨过一格断口。','Everyone can leap across one gap.')],
   dew:[z('共生 · 分享露水','Shared dew'),z('每位新伙伴首次接种，为全队加 2 步。每站刷新。','Each new carrier restores two team moves per stop.')],
   bell:[z('蚁群的补给','Colony stores'),z('此后每站全队多 4 步。','Start each remaining stop with four extra moves.')],
   pipe:[z('小强的密道','Drain key'),z('全员都能钻水管，天井里再打开一条近路。','Everyone can use drains and a new shortcut opens.')]
 }
 const pairItem=z(['铁盖','奶酪','薄荷','绿叶'],['tin','cheese','mint','leaf'])
 const weather=z(['微风','新队友首次接种多 2 步','拿到萤火罐多 3 步'],['Fair sky','First catches grant 2 extra carry steps','Bottles grant 3 team steps'])
 const acts=z(['停电的小卖部','穿过仓库','雨棚长街','屋顶日出'],['Blackout','The storeroom','Rain street','Dawn on the roof'])
 const ends={
   dawn:[z('整座城的早安','Morning, little city'),z('十六罐萤火照亮了所有楼梯。天亮时，屋顶上开出一片金色的花。第一批客人带来了土和一把旧钥匙。','Sixteen jars light every staircase. At dawn a golden garden blooms. The first visitors bring soil and an old key.')],
   street:[z('亮着灯的那条街','A street of lights'),z('一盏盏小灯沿街亮起。橘子走在最前面，把迷路的小猫带到了新家。','Lamps light the street. Marmalade leads a lost kitten to a new home.')],
   bud:[z('四个人的春天','A little spring'),z('一棵幼苗探出土来。小强掰开半块方糖，分给四个守了一夜的朋友。','One shoot pushes through. Roach splits a sugar cube for the four friends who stayed up all night.')]
 }
 const guests={
   frog:[32,z('青蛙的两片浮叶','Two lily pads'),z('小青蛙打了个喷嚏。谁能跟着它，连踩两片浮叶？','A sneeze sent Frog hopping. Follow the two pads in order.')],
   bath:[33,z('水豚的双人浴池','Capybara’s spa'),z('水面露出两朵花。水豚把靠边的两个位置留给了你们。','Two flowers float on the water. Both seats by the edge are yours.')],
   raven:[34,z('双鸦的空中邮局','Raven post'),z('一只负责发信，一只负责收信。种子得在两站间飞一趟。','One raven sends, one receives. Toss between the two stops.')],
   turtle:[35,z('陆龟的回程票','A return ticket'),z('老龟只认往返票。得让它看见种子出去，再回到原来的手里。','Turtle wants to see the acorn fly out and return to the same friend.')],
   cat:[4,z('橘子的顺风车','A lift with Marmalade'),z('橘子伸出尾巴，给种子留了一个位置。','There’s room for an acorn on the tip of his tail.')],
   dragon:[27,z('蜻蜓的雨伞','A tiny umbrella'),z('雨点砸弯了翅膀。谁能腾出手，帮它撑一会儿叶子？','The rain weighs down her wings. Can someone hold up a leaf?')],
   pup:[28,z('迷路的小蚁','The little stray'),z('那半块方糖上刻着门牌号。小家伙只认得一个熟人。','A door number is carved into a sugar cube. The little one knows just one face.')],
   house:[29,z('蘑菇屋的灯','Porch light'),z('门口有两块松动的木板，要一起压住，门铃才会响。','The mushroom doorbell needs someone on each floorboard.')],
   moth:[30,z('蝴蝶的挂号信','Signed, Butterfly'),z('收件人要站在星标上，亲手接过种子，信才算送到。','The letter needs a signature. Catch the acorn at the star.')],
   cap:[31,z('星盖发射台','Bottle-cap launch'),z('踩稳汽水瓶盖，把种子传出去。听，瓶口在冒泡。','Stand on the fizzy cap and toss the acorn. Hear the bubbles?')]
 }
 const combos={
   '01':[z('飞叶渡河','Lily glide'),z('所有水面长出荷叶，接种者多 2 点体力。','Cover water with lily pads. The catcher gains 2 energy.')],
   '02':[z('搭糖桥','Sugar bridge'),z('升起木桥，补齐地图内侧的断口。','Raise bridges and fill all interior gaps.')],
   '03':[z('深夜露水','Midnight dew'),z('全队多 5 步，接种者多 4 点体力。','Gain 5 team moves and 4 carry energy.')],
   '12':[z('开山小队','Clear the way'),z('搬走内侧的石头和纸箱，打通近路。','Clear interior rocks and crates.')],
   '13':[z('夜幕滑翔','Night flight'),z('光带熄灭，全队能跳断口、钻水管。','Lights out. Everyone can jump gaps and use drains.')],
   '23':[z('隔空取萤','Jar delivery'),z('全图传种，同时取回本站的萤火罐。','Toss at any distance and collect this stop’s jar.')]
 }
 const guest=()=>guests[s.guest]
 const remaining=()=>s.visit.until-s.spent
 function mission(v,key=s.guest){
   const h=v.lead
   switch(key){
     case 'frog':return h===undefined?z('同一位伙伴先停①，再停②','One friend stops on ①, then ②'):names[h]+z('已踩①，再去②',' goes to ② next')
     case 'bath':return z('两位伙伴分别站上①和②','One friend on ① and one on ②')
     case 'raven':return z('从①传种给站在②的伙伴','Toss from ① to the friend on ②')
     case 'turtle':return h===undefined?z('从粉星传出，原地接回来','Toss from ★ and catch it back there'):z('把种子传回粉星上的','Pass back on ★ to ')+names[h]
     case 'cat':return z('带种停在粉星上','Stop on ★ with the seed')
     case 'dragon':return z('让没背种的伙伴停在粉星上','Stop on ★ without the seed')
     case 'pup':return names[v.friend]+z('停在粉星上',' must stop on ★')
     case 'house':return z('两位伙伴一起站在粉星上','Stand two friends on ★')
     case 'moth':return z('传种给站在粉星上的伙伴','Pass to a friend on ★')
     case 'cap':return z('从粉星上传种给伙伴','Pass from ★ to a friend')
   }
 }
 function nextStar(){
   if(G.depart(s))return z('点上方「走星路」直接过站','Tap the Star exit above to leave')
   if(!s.keyed)return names[s.pair[0]]+z('先拿',' • ')+pairItem[s.room-4]
   if(G.count(s.held)<s.need)return z('传给新伙伴，再带种回星屋','Pass to a new friend, then bring the seed to the star house')
   return z('带种回星屋，点「走星路」','Bring the seed to the star house')
 }
 const credits=()=>{
   const a=G.stats(s)
   if(['play','lost'].includes(s.phase)&&G.won(s))a.stamps++
   return z('星邮 ','Stamps ')+a.stamps+'/6 · '+z('星路 ','Star exits ')+a.shortcuts+z(' 次 · 合技 ',' · Duos ')+a.combos+z(' 次','')
 }
 const Road=RoofRoad,slot=Road.slot,query=new URLSearchParams(location.search)
 const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]||43
 const images={},art=RelayArt(map,images),all=['rooftops','districts','snail/plain','geckos','ants','roaches','props/tin','props/mint','guardians']
 const el=(tag,t='',cls='')=>{const e=document.createElement(tag);e.textContent=t;e.className=cls;return e}
 const put=(id,t)=>{$(id).textContent=t}
 const bind=(e,cb)=>{e.onclick=ev=>{ev.preventDefault();clearPreview(true);audio.unlock();cb()};return e}
 const stop=()=>G.stops[s.room]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const soft=()=>$('soft').checked||reduced.matches
 const number=i=>String(i+1).padStart(2,'0')
 const age=()=>s.room+1+' / 16'
 const routeName=()=>acts[Math.floor(s.room/4)]+'  ·  '+age()
 const A=RoofAlbum
 let albumReturn=home,earned=[],toGlass=false
 const finale=RoofFinale({stamp:art.stamp,z,ends,gear,soft})
 let rec=Road.blank(),recovery=null,returnFromCard=null,warning='',s=null,actions=[],active=false,pending=0,frame=0,idleTimer=0,page=''
 let selected=0,pass=false,tiles=[],hover=-1,motion=null,guide=null,advice='',auto=false,timer=0,loading=false
 let lite=false,artFault=false,assetTimer=0,external=false,boot='',plan=[],tick=0,stalled=0
 const options=RelayTools({$,el,z,audio,icon,refresh:()=>{
   if(s&&page==='pause'){if(options.prefs.guide)auto=true;pause()}
   else if(!s)refresh()
 }})
 const heroKeys=()=>G.heroes.map(h=>options.label('hero'+h))
 const badges=()=>[s.path,s.gift,s.trait].filter(Boolean).map(k=>gear[k][0])
 const showSoon=()=>s.room<2?z('第 3 站遇见小蚁','Ant joins at stop 3'):s.room<3?z('第 4 站遇见小强','Roach joins at stop 4'):z('四位伙伴已到齐','All four together')
 function read(){
   try{
     const json=localStorage.getItem(slot)
     if(json===null)return
     const result=Road.decode(json)
     if(result){rec=result;return}
     recovery=Road.backup(localStorage,json)
     warning=z('本机记录无法读取，旧记录已保留，本页临时试玩。','Old save preserved. Temporary play only.')
   }catch{warning=z('本机无法读取记录，本页临时试玩。','Storage unavailable. Temporary play only.')}
 }
 function repair(){
   if(!recovery)return
   const old=recovery.data,r=old.run&&G.replay(old.run.seed,old.run.actions)
   const dlg=$('tRepair')
   dlg.setAttribute('aria-label',z('恢复本机副本','Restore backup'))
   dlg.replaceChildren(el('h2',z('恢复本机副本？','Restore backup?')),
     el('b',r?'#'+r.seed+' · '+(r.room+1)+'/16 · '+G.stops[r.room].name[en]:z('已完成的旅程 ','Finished journeys ')+old.log.length),
     el('p',z('副本内有 ','Contains ')+A.badges(old.album).length+z(' 项成就。恢复会替换损坏的记录，放弃本页临时进度。',' badges. This replaces the damaged record and discards temporary play.')))
   const keep=bind(el('button',z('暂不恢复','Cancel'),'plaque'),()=>dlg.close())
   const use=bind(el('button',z('确认恢复','Restore'),'primary'),()=>{
     try{
       if(!Road.restore(localStorage,recovery))throw Error('changed')
       rec=old;warning='';recovery=null;dlg.close();refresh()
     }catch{
       use.disabled=true
       dlg.append(el('p',z('存储不可用或另一页已更新，未替换记录。','Storage unavailable or changed in another tab. Original kept.')))
     }
   })
   const row=el('div','','repairActions');row.append(keep,use)
   dlg.append(row);dlg.showModal()
 }
 function save(){
   if(!s||!active||external)return
   rec.run=s.phase==='win'?null:{seed:s.seed,actions:[...actions]}
   persist()
 }
 function persist(){
   if(warning||external)return
   try{
     const id=random().toString(36)+'-'+random().toString(36)
     if(!Road.store(localStorage,rec,id))warning=z('另一页已有新进度，本页不会覆盖。','Newer save in another tab. This tab will not overwrite it.')
   }catch{warning=z('本机无法保存，进度仅留在本页。','Storage unavailable. Temporary play only.')}
 }
 function resetView(){
   stopLoop();clearPreview();cancelHint();clearTimeout(stalled);toGlass=false;earned=[];plan=[];selected=s.owner;pass=false;guide=null;hover=-1;motion=null;advice='';auto=options.prefs.guide||s.room===0&&!s.done.length
   tiles=G.paths(s,selected);clearTimeout(timer)
 }
 function nextTrip(){
   const n=random(),missing=G.visitors.filter(id=>!rec.album.stamps.includes(id))
   if(!rec.log.length||!missing.length)return n
   return A.hunt(missing[n%missing.length],n)?.seed||n
 }
 function refresh(){
   $('album').title=z('成就 ','Badges ')+A.badges(rec.album).length+'/12'
   const old=rec.run&&G.replay(rec.run.seed,rec.run.actions)
   $('relayStart').querySelector('span').textContent=old?z('继续旅程  ','Continue  ')+(old.room+1)+'/16':rec.log.length?z('再走新路线','New trail'):z('一起出发','Set off')
   put('homeSave',warning||(old?G.stops[old.room].name[en]+'  ·  '+z('萤火 ','Jars ')+(G.jars(old)+Number(old.jar&&old.phase!=='clear'))+'/16':rec.log.length&&rec.album.stamps.length<G.visitors.length?z('下一趟，优先去找还没盖戳的街坊。','The next trail favours a missing stamp.'):z('送种上屋顶，点亮 16 盏灯。','Pass the acorn. Light 16 lamps.')))
   if(recovery){
     const b=bind(el('button',z('查看副本','Review copy'),'plaque'),repair)
     b.id='reviewCopy'
     $('homeSave').replaceChildren(el('span',z('旧记录已保留','Damaged save kept')),b)
   }
 }

 function icon(canvas,id){try{art.icon(canvas,id)}catch{canvas.hidden=true}}
 function simple(){
   const grid=$('tSimple')
   const icons={W:'🌸',P:'🐾',A:'⚓',L:'💡',H:'🏠',F:'✨',o:'◉','+':'▤',K:['🥫','🧀','🌿','🍃'][s.room-4],X:'📦','=':'≋','!':'!','#':'▩','~':'≈','-':'','.' :''}
   const labels=heroKeys()
   const goal=inspect>=0?inspect:guide?.startsWith('p')?s.at[+guide[1]]:guide?+guide.slice(2):-1
   for(let p=0;p<81;p++){
     let b=grid.children[p]
     if(!b){
       b=el('button');grid.append(b)
       b.onclick=e=>{
         if(e.isTrusted&&e.detail&&'PointerEvent' in window)return
         audio.unlock();pick(p)
       }
     }
     const t=s.board[p],who=G.party(s).filter(h=>s.at[h]===p)
     const visited=t==='F'&&s.jar||t==='K'&&s.keyed||t==='X'&&(s.on&2)||t==='!'&&(s.on&8)||t==='='&&(s.on&4||s.combo==='02')||G.roles.includes(t)&&s.on&(1<<G.roles.indexOf(t))
     b.textContent=who.length?who.map(i=>labels[i]).join('·'):visited?'✓':s.lily.includes(p)?'☘':icons[t]||''
     if(!b.textContent&&tiles[p]?.length<=G.limit(s,selected)&&!pass)b.textContent='·'
     b.className=[who.includes(s.owner)?'owner':'',who.length>1?'mates':'','#-'.includes(t)?'wall':'',t==='~'?'water':'',
       (pass?who.some(i=>G.canPass(s,i)):who.includes(selected))?'lit':'',p===goal?'target':''].join(' ')
     if((s.visit?.status==='live'||G.won(s))&&(p===s.visit.p||G.won(s)&&t==='F')){
       b.classList.add(G.won(s)?'warp':'chase')
       if(!who.length&&(t!=='F'||s.jar))b.textContent='★'
     }
     delete b.dataset.mark
     if(s.visit?.status==='live'&&s.visit.q!==undefined&&(p===s.visit.p||p===s.visit.q)){
       b.dataset.mark=p===s.visit.p?'②':'①'
       if(p===s.visit.q)b.classList.add('first')
       if(!who.length)b.textContent=''
     }
     if(G.flowerPath(s)&&'FH'.includes(t)){b.dataset.mark='✿';b.classList.add('sugar')}
     b.setAttribute('aria-label',(b.dataset.mark||'')+(who.map(h=>names[h]).join(' ')||b.textContent||String(p+1)))
   }
 }
 function switchView(value){
   if(value){stopLoop();clearPreview()}
   if(value)$('tTarget').hidden=true
   lite=value;map.hidden=lite;$('tSimple').hidden=!lite
   root.dataset.lite=String(lite)
 }
 function draw(now){
   if(!s)return
   if(lite){simple();return}
   try{art.paint(s,now,{selected,pass,guide:inspect>=0?null:guide,hover:inspect>=0?inspect:hover,
     tiles,motion,labels:heroKeys(),style:rec.album.style,guestIcon:guest()?.[0],soft:soft(),inspect,contrast:options.prefs.contrast})
     schedule()
   }
   catch{
     // Gameplay was committed before this frame. Never replay its action.
     artFault=true;switchView(true);simple()
     put('tHint',z('画面已切到省电模式，标记对应伙伴。可在暂停里恢复。','Low-power view. Labels match friends. Restore in Pause.'))
   }
 }
 function interrupt(){
   if(!motion)return
   if(motion.toss&&motion.progress>=1&&s.phase==='play')audio.cue('catch')
   stopLoop();motion=null;clearTimeout(stalled);after()
 }
 // Request full-rate frames only while a turn is animating. A static
 // accessible board and an open menu have no frame callback at all.
 function stopLoop(){
   cancelAnimationFrame(frame);clearTimeout(idleTimer);frame=idleTimer=0
 }
 function schedule(){
   if(!s||document.hidden||pop.open||lite||frame||idleTimer)return
   if(motion)frame=requestAnimationFrame(loop)
   else if(!soft())idleTimer=setTimeout(()=>{
     idleTimer=0
     if(s&&!document.hidden&&!pop.open&&!lite&&!soft())frame=requestAnimationFrame(loop)
   },108)
 }
 function loop(now){
   frame=0
   if(!s||pop.open||document.hidden||lite)return
   if(motion){
     // The frame's timestamp may precede the input event.
     motion.progress=Math.min(1,Math.max(0,(now-motion.start)/motion.duration))
     if(motion.progress>=1){interrupt();return}
   }
   draw(now)
 }
 reduced.addEventListener?.('change',()=>{
   stopLoop()
   if(s&&!pop.open){interrupt();draw(performance.now())}
 })
 map.addEventListener('contextlost',e=>{
   e.preventDefault();artFault=true;switchView(true)
   if(s){interrupt();draw(performance.now())}
 })
 map.addEventListener('contextrestored',()=>{art.reset();artFault=false})
 document.addEventListener('visibilitychange',()=>{
   if(!s||pop.open)return
   if(document.hidden){stopLoop();clearPreview();interrupt();if(s.phase==='play')pause()}
   else draw(performance.now())
 })
 window.addEventListener('pageshow',()=>{if(s&&!pop.open){interrupt();if(s.phase==='play')audio.score(s.room);draw(performance.now())}})
 function show(key,title,thing=10,hero=s.owner){
   stopLoop();clearPreview();audio.score(-1);cancelHint();finale.stop()
   $('tDawn')?.remove();$('tScene').classList.remove('dawnReady')
   delete pop.dataset.evolution;page=key;pop.dataset.page=key
   put('tTag',z('屋顶花园','Rooftop Garden')+'  ·  #'+s.seed+'  ·  '+age())
   put('tHead',title);put('tNotice',warning||(lite?z('省电模式 · 地图标记对应伙伴','Low power · labels indicate friends'):''))
   $('tActions').replaceChildren();$('tBody').replaceChildren()
   icon($('tHero'),hero);icon($('tThing'),thing)
   if(!pop.open)pop.showModal()
   pop.scrollTop=0
 }
 function focus(){
   const b=pop.querySelector('#tActions .primary')||pop.querySelector('#tActions button')||pop.querySelector('button')
   b?.focus({preventScroll:true});pop.scrollTop=0
 }
 function line(t,cls=''){$('tBody').append(el('p',t,cls))}
 function btn(id,t,fn,main=false){
   const b=el('button',t,main?'primary':'plaque')
   b.dataset.do=id;$('tActions').append(b);return bind(b,fn)
 }
 function close(){finale.stop();if(pop.open)pop.close();page='';returnFromCard=null}
 function home(){
   stopLoop();clearPreview();audio.score(-1);clearTimeout(assetTimer);clearTimeout(stalled);cancelHint();dropWorker();close();s=null;active=false;loading=false;external=false;motion=null
   window.__GA_READY__=true
   $('relayStart').dataset.gaUi='start'
   document.documentElement.dataset.gaState='ready'
   root.hidden=true;window.relayOpen=false;$('app').hidden=false;refresh()
   $('relayStart').focus({preventScroll:true})
 }
 function copy(seed=s.seed){
   const u=new URL(location.href);u.search='?relay='+seed;u.hash='';if(en)u.searchParams.set('lang','en')
   const value=location.protocol==='file:'?z('屋顶路线 ','Relay ')+seed:u.href
   const before=page
   const fallback=()=>{
     if(page!==before)return
     const box=el('input');box.value=value;box.readOnly=true
     box.setAttribute('aria-label',z('复制路线','Copy route'))
     $('tNotice').replaceChildren(box);box.scrollIntoView({block:'nearest'});box.select()
   }
   if(!navigator.clipboard)return fallback()
   try{navigator.clipboard.writeText(value).then(()=>{
     if(page!==before)return
     put('tNotice',z('已复制 #','Copied #')+seed+z('，朋友可从第一站开始。',' · Friends start from stop 1.'))
     $('tNotice').scrollIntoView({block:'nearest'})
   },fallback)}catch{fallback()}
 }
 const book=RoofBook({z,el,bind,guests,combos,ends,gear,mission,icon,art,show,focus,btn,body:$('tBody'),pop,put,
   back:()=>albumReturn(),profile:()=>rec.album,request,random,
   commit:next=>{if(!external&&A.valid(next)){rec.album=next;persist();root.dataset.style=next.style}}
 })
 function openAlbum(returnTo=panel,index=-1){
   albumReturn=returnTo
   book.open(0,index)
 }
 function achievements(){
   if(!earned.length)return
   const names=earned.map(i=>book.medals[i][1])
   const b=el('button','✦ '+z('新成就 · ','Unlocked · ')+names.join(' / ')+'  ›','achievement')
   b.dataset.do='earned'
   $('tBody').append(bind(b,()=>openAlbum(panel,earned[0])))
 }
 function menu(){
   btn('copy',z('分享路线','Share route'),copy)
   btn('log',z('旅途手记','Journey log'),historyPanel)
   btn('album',z('屋顶图鉴','Field album'),()=>openAlbum(page==='pause'?pause:panel))
   btn('home',z('回首页','Title'),home);focus()
 }
 function preview(q){
   const title=q.until-s.spent+z(' 步内，',' moves · ')+mission(q)+z('。','.')
   const target=el('div','','contract')
   const c=el('canvas')
   c.width=c.height=270
   const words=el('div')
   const spot=p=>z('第 ','Row ')+(Math.floor(p/9)+1)+z(' 行 · 第 ',' · Col ')+(p%9+1)+z(' 列','')
   words.append(el('b',title))
   if(q.q!==undefined)words.append(el('small','① '+spot(q.q)))
   words.append(el('small',(q.q===undefined?'':'② ')+spot(q.p)))
   if(!lite)try{
     const g=c.getContext('2d')
     g.imageSmoothingEnabled=false;g.drawImage(map,0,0,270,270)
     g.fillStyle='#040b2390';g.fillRect(0,0,270,270)
     g.textAlign='center';g.textBaseline='middle';g.font='900 38px system-ui'
     g.lineWidth=7;g.strokeStyle='#441448';g.fillStyle='#ffddf9'
     function mark(p,text,color){
       const a=15+30*(p%9),b=15+30*Math.floor(p/9)
       g.fillStyle=color;g.strokeText(text,a,b);g.fillText(text,a,b)
     }
     if(q.q!==undefined){g.font='900 29px system-ui';mark(q.q,'①','#80f4ff')}
     mark(q.p,q.q===undefined?'★':'②','#ffddf9')
     target.append(c)
   }catch{}
   target.append(words);$('tBody').append(target)
 }
 function comboPanel(){
   interrupt()
   if(!s||pop.open||!s.room)return
   if(pass){pass=false;hud();draw(performance.now())}
   show('duo',s.combo?combos[s.combo][0]:z('把种子传给谁？','Choose a partner'),10)
   if(s.combo){
     line(combos[s.combo][1],'tGold')
     line(z('本站合技已用，下一站恢复。','Duo used. It recharges next stop.'))
   }else{
     line(names[s.owner]+z('传出种子，花 1 步。合技每站一次。',' throws for 1 move. One duo per stop.'),'tGold')
     for(const h of G.party(s))if(h!==s.owner){
       const id=G.pairOf(s,h),can=G.canLink(s,h),dist=G.distance(s.at[h],s.at[s.owner])
       const label=names[h]+' · '+combos[id][0],max=G.span(s,h)
       const b=btn('c'+h,'',()=>act('c'+h))
       b.disabled=!can;b.classList.add('duo')
       const portrait=el('canvas'),info=el('span')
       icon(portrait,h)
       const effect=id==='01'&&!s.board.includes('~')?z('接种者多 2 点体力。遇到水面还能铺满荷叶。','Gain 2 carry energy. Water tiles also get lily pads.'):
         id==='23'&&s.jar?z('萤火罐已到手。这次可全图传种。','Jar collected. Toss anywhere.'):combos[id][1]
       info.append(el('b',label),el('small',effect))
       b.append(portrait,info,el('em',id==='23'?z('全图','All'):dist+'/'+max+z(' 格','')))
       b.style.setProperty('--hero',art.colors[h])
     }
     line(z('亮起就能传。太远时可以先让伙伴靠近。','Choose a lit friend. If dim, bring them closer.'))
   }
   btn('back',z('返回地图','Back'),resume);focus()
 }
 function starPanel(){
   interrupt()
   if(!s||pop.open||!s.guest)return
   if(pass){pass=false;hud();draw(performance.now())}
   const v=s.visit,g=guest()
   show('star',g[1],g[0])
   if(!v){
     const q=G.invite(s)
     line(g[2])
     if(q){
       preview(q)
       line(z('接应可盖邮戳、开星路。带罐走温室能收花种，下一站起步体力多 3 点。两样都能拿。','Meet for a stamp and star exit. Bring a jar to the greenhouse for a bloom and +3 starting energy next stop. Both can be earned.'))
       btn('meet',z('去接应','Meet them'),()=>act('meet'),true)
     }else line(z('现在离得太远，换个位置再来，或收下补给。','Out of reach. Move closer or take the sugar.'))
     if(G.left(s)){
       const h=G.helper(s)
       const b=btn('sugar',z('方糖花径 · 放弃邮戳','Sugar path · Skip stamp'),()=>act('sugar'),!q)
       b.append(el('small',z('多 4 步，接力少 1 人。花标间只需 1 步。','+4 moves, one fewer carrier. Flowers link in one step.')+(h<0?'':z('街坊帮忙',' Help with ')+tasks[h]+z('。','.'))))
     }
   }else if(v.status==='live'){
     line(mission(v),'tGold')
     line(z('还剩 ','You have ')+remaining()+z(' 步。移动和传种算步数，停下思考不扣步。',' moves. Only walking and tossing count.'))
     line(z('走到标记时要停下。可以点「提示」帮忙。','Stop on each marker. Tap Hint for help.'))
   }else if(G.won(s)){
     line(z('已盖星邮戳！两颗绿星之间只要走 1 步。','Stamped! Move between green stars for 1 step.'),'tGold')
     line(z('集齐本站接力人数，带种回星屋就能跳过机关。若有合作道具，要先取到。','Meet the carrier count, take any required item and bring the seed to the star house to skip the switches.'))
     line(nextStar(),'tGold')
     if(!G.ready(s)&&G.left(s)){
       line(z('带罐走温室能同时带回邮戳和花种。走星路只拿邮戳。','Take the jar to the greenhouse for a bloom as well as the stamp.'))
       btn('aim',toGlass?z('提示改走星路','Guide to star'):z('提示改走温室','Guide to greenhouse'),()=>{
         toGlass=!toGlass;auto=true;plan=[];resume()
       })
     }
     if(G.depart(s)){
       if(!s.jar)line(z('还有一罐萤火没拿。现在离开会错过它。','The jar is still out there. Leave now to skip it.'))
       btn('star',z('走星路 · 前往下一站','Take the star exit'),()=>act('star'),true)
     }
   }else line(v.status==='sugar'?z('接力少 1 人，全队多 4 步。萤火罐和温室之间有花径，只走 1 步。','One fewer carrier, four extra moves. Move between the jar and the greenhouse in one step.'):z('街坊先走了。温室这条路还在。','Your visitor left. The greenhouse route is open.'))
   btn('back',z('返回地图','Back'),resume);focus()
 }
 function updateBeacon(){
   const v=s.visit,show=!!s.guest
   $('tProgress').hidden=show;$('tStar').hidden=!show
   if(!show)return
   const state=G.depart(s)?'exit':v?.status||'offer'
   const b=$('tStar')
   if(b.dataset.visitor!==s.guest){
     b.dataset.visitor=s.guest;icon($('tVisitor'),guest()[0])
   }
   b.dataset.state=state
   const label=state==='offer'?z('奇遇','Meet'):state==='live'?remaining()+z(' 步',' left'):state==='exit'?z('走星路','Exit'):state==='won'?z('星屋','Star'):state==='sugar'?z('花径','Path'):z('错过','Gone')
   put('tBeacon',label);b.setAttribute('aria-label',guest()[1]+' · '+label)
 }
 function postcard(a,back){
   returnFromCard=back
   show('postcard',ends[a.ending][0],10)
   put('tTag',z('屋顶明信片','Rooftop postcard')+'  ·  #'+a.seed)
   let uri=null
   try{if(all.every(id=>images[id]?.naturalWidth))uri=finale.card(a)}catch{}
   if(uri){
     const img=el('img');img.id='tripCard';img.alt=ends[a.ending][0]+' · #'+a.seed+' · '+a.steps+z(' 步',' moves');img.src=uri
     $('tBody').append(img)
     line(z('可长按图片保存。分享路线只复制编号或链接。','Hold the picture to save. Share copies the route only.'))
     btn('saveCard',z('保存明信片','Save picture'),()=>{
       const link=el('a')
       link.href=uri;link.download='Afterglow-'+a.seed+'-'+a.ending+'-'+a.steps+'.'+'png'
       document.body.append(link);link.click();link.remove()
     },true)
   }else{
     line(z('暂时无法生成图片，可以直接分享路线。','Picture unavailable. You can still share this route.'))
     line(z('萤火 ','Jars ')+a.jars+'/16  ·  '+a.steps+z(' 步',' moves'),'tGold')
   }
   btn('copy',z('分享路线','Share route'),()=>copy(a.seed))
   btn('runAgain',z('挑战同路','Replay'),()=>request(a.seed,()=>postcard(a,back)))
   btn('back',z('返回','Back'),back);focus()
 }
 function routeForm(){
   const row=el('form','','routeForm'),code=el('input'),go=el('button',z('挑战同路','Replay'),'plaque')
   code.type='text';code.inputMode='numeric';code.autocomplete='off'
   code.id='routeCode';code.placeholder=z('输入朋友的路线编号','Enter route number')
   code.setAttribute('aria-label',code.placeholder)
   const state=el('span');state.id='routeError';state.setAttribute('role','status')
   code.oninput=()=>{state.textContent='';code.removeAttribute('aria-invalid')}
   row.onsubmit=e=>{
     e.preventDefault()
     const n=Road.seed(code.value)
     if(!n){
       code.setAttribute('aria-invalid','true')
       state.textContent=z('请输入 1 到 4294967295 的整数。','Enter a whole number from 1 to 4294967295.');return
     }
     code.blur();audio.unlock();request(n,historyPanel)
   }
   go.type='submit';row.append(code,go,state);$('tBody').append(row)
 }
 function paceLine(done=false){
   const past=Road.compare(s,done&&!external?rec.log.slice(1):rec.log)
   if(!past)return
   const n=Math.abs(past.diff)
   const change=past.diff===0?z('追平最佳','Matched best'):past.diff<0?
     z('少走 ','Saved ')+n+z(' 步',' moves'):z('多走 ','Spent ')+n+z(' 步',' more')
   const label=done?z('同路线、同收集','Same route & haul'):z('截至本站','So far')
   const line=el('p',label+' · '+z('此前最佳 ','Prior best ')+past.best+z(' 步',' moves')+' · '+change,'pace')
   line.dataset.diff=past.diff
   $('tBody').append(line)
 }
 function stopSummary(){
   const seq=el('div','','tripLights')
   seq.setAttribute('role','img')
   seq.setAttribute('aria-label',z('沿途点亮的站点 ','Lit stops ')+s.done.flatMap((d,i)=>d.jar?[i+1]:[]).join(', '))
   for(const [i,d] of s.done.entries()){
     const cell=el('i','',d.jar?'lit':'');cell.title=(i+1)+' · '+G.stops[i].name[en]+'  '+d.spent+z(' 步',' moves')
     seq.append(cell)
   }
   $('tBody').append(seq)
 }
 function historyPanel(){
   show('log',z('旅途手记','Journey log'),10)
   routeForm()
   const last=!active&&boot==='book'&&rec.log[0]
   if(last){
     put('tTag',z('上一次旅程  ·  #','Last journey  ·  #')+last.seed)
     line(ends[last.ending][0]+' · '+last.steps+z(' 步',' moves')+' · '+z('萤火 ','Jars ')+last.jars+'/16','tGold')
     line(z('星邮 ','Stamps ')+last.stamps+'/6  ·  '+z('花种 ','Blooms ')+last.flowers+'/4  ·  '+z('传种 ','Throws ')+last.passes)
   }else if(active||s.phase==='win'){
     line(showSoon()+'  ·  '+z('萤火 ','Jars ')+(G.jars(s)+Number(s.jar&&(s.phase==='play'||s.phase==='lost')))+'/16','tGold')
     line(credits()+' · '+z('花种 ','Blooms ')+G.flowers(s).length+'/4','tGold')
   }else{
     put('tTag',z('屋顶花园  ·  16 站','Rooftop Garden  ·  16 stops'))
     line(z('收集 3 枚、6 枚星邮戳，屋顶会有不同的客人。','Collect 3 or 6 stamps to meet visitors on the roof.'))
   }
   const road=el('div','','road')
   G.stops.forEach((v,i)=>{
     const row=last&&last.stops[i]
     const result=row?{spent:row[0],stamp:row[2]&2,jar:row[2]&1}:s.done[i]
     const cell=el('div','',result?'passed':i===s.room?'at':'')
     cell.append(el('b',number(i)+(result?.stamp||i===s.room&&G.won(s)?' ★':'')+(result?.jar?' ✦':result?' ✓':'')),el('span',v.name[en]))
     if(result)cell.append(el('small',result.spent+z(' 步',' moves')))
     road.append(cell)
   })
   $('tBody').append(road)
   const upgrades=last?[last.path,last.gift,last.trait].map(id=>gear[id][0]):badges()
   line(upgrades.join('  ·  ')||z('第 4、8、12 站，选择全队的进化方向。','Team upgrades at stops 4, 8 and 12.'),'tGold')
   if(rec.log.length)line(z('最近的旅程 · 点开看明信片','Recent trips · Open a postcard'))
   for(const a of rec.log){
     const b=el('button','','tripLog')
     b.append(el('b',ends[a.ending][0]),el('small','#'+a.seed+'  ·  '+a.steps+z(' 步',' moves')+'  ·  ✦ '+a.jars+'/16  ·  ★ '+a.stamps),el('em','›'))
     $('tBody').append(bind(b,()=>postcard(a,historyPanel)))
   }
   btn('back',z('返回','Back'),boot==='book'?home:panel,true)
   btn('album',z('屋顶图鉴','Field album'),()=>openAlbum(historyPanel));focus()
 }

 function intro(){
   show('intro',number(s.room)+'  '+stop().name[en],stop().item||10)
   line(stop().intro[en])
   const path=el('ol','','firstRoute')
   const labels=z(['浇粉花','传给壁虎','送进温室'],['Water','Pass to Gecko','Deliver'])
   ;[21,1,11].forEach((id,i)=>{
     const li=el('li'),art=el('canvas')
     icon(art,id);li.append(art,el('b',labels[i]));path.append(li)
   })
   $('tBody').append(path)
   line(z('跟着金色箭头走。顺路捡起萤火罐，会改变旅程的结局。','Follow the gold arrow. A firefly jar along the way can change the ending.'),'tGold')
   delete $('relayStart').dataset.gaUi
   btn('begin',z('出发','Set off'),()=>{active=true;save();resume()},true).dataset.gaUi='start'
   if(!active)btn('random',z('随机路线','Shuffle'),()=>request(random()))
   menu()
 }
 function request(n,back=panel){
   if(!G.valid(n))return
   if(active&&s.phase!=='win'||rec.run){
     pending=n;show('replace',z('换一条路线？','Switch routes?'))
     line('#'+s.seed+'  →  #'+pending,'tGold')
     line(z('将从第一站重新出发，替换当前旅程。已通关的记录会保留。','Start again and replace the current journey. Your history stays safe.'))
     btn('back',z('保留进度','Keep progress'),back,true)
     btn('replace',z('从头出发','Start over'),()=>fresh(pending));focus()
   }else fresh(n)
 }
 function fresh(n){
   boot='';pending=0;actions=[];s=G.create(n);active=true;resetView();hud();draw(performance.now());save();resume()
 }
 function pause(){
   if(!s||s.phase!=='play')return
   show('pause',stop().name[en],stop().item||12)
   line(stop().intro[en])
   line(z('剩余 ','Steps left ')+G.left(s)+'  ·  '+z('萤火罐 ','Jars ')+(G.jars(s)+Number(s.jar))+'/16')
   if(s.path)line([...badges(),weather[s.weather]].join(' · '),'tGold')
   const previous=rec.log.find(item=>item.seed===s.seed)
   if(previous){
     const [spent,,flags]=previous.stops[s.room]
     line(z('上次同路 · 本站 ','Last time here · ')+spent+z(' 步',' moves')+(flags&1?'  ✦':'')+(flags&2?'  ★':''),'pace')
   }
   btn('resume',z('继续','Continue'),resume,true).dataset.gaUi='resume'
   btn('settings',z('声音与操作','Settings'),()=>options.open())
   btn('manual',z('玩法','Guide'),help)
   btn('retry',z('重走本站','Retry stop'),()=>act('retry')).dataset.gaUi='reset'
   btn('sound',$('sound').getAttribute('aria-pressed')==='true'?z('静音','Mute'):z('开启音效','Sound on'),()=>{$('sound').click();pause()})
   btn('soft',$('soft').checked?z('恢复动态','Motion on'):z('减少动态','Low motion'),()=>{
     $('soft').checked=!$('soft').checked;$('soft').dispatchEvent(new Event('change'));pause()
   })
   btn('lite',lite?z('恢复像素画面','Pixel view'):z('省电模式','Low power'),()=>{
     if(lite&&all.some(id=>!images[id]?.naturalWidth)){startLoading('restore');return}
     art.reset();switchView(!lite);artFault=false;resume()
   })
   btn('random',z('随机新路线','Shuffle route'),()=>request(random()));menu()
 }
 function help(){
   show('guide',z('同行手册','Team guide'),10,selected)
   line(z('点格子自动找路。走一格或传一次种花 1 步，换人免费。每站要让指定数量的伙伴接过种子。','Tap to walk. Each step or toss costs one move. Switch freely. Meet the carrier count each stop.'))
   line(z('每次能背种走 ','Carry for ')+G.capacity(s)+z(' 步，隔墙也能传，最远 ',' steps. Toss across walls within ')+G.range(s)+z(' 格。接到种子就恢复体力。',' tiles. A catch restores energy.'),'tGold')
   for(const h of G.heroes)line(options.label('hero'+h)+'  '+details[h])
   line(z('第 2 站起，点「合技」选接种人，每站一次。比普通传种远 2 格，小蚁和小强可全图传种。','From stop 2, Duo throws reach 2 tiles farther, once per stop. Ant and Roach reach anywhere.'),'tGold')
   line(z('遇到街坊，点「奇遇」选接应或补给。接应成功，两颗绿星可互通。带种回星屋，满足接力人数并取到合作道具，就能从上方「走星路」过站。','Tap Meet to take a visitor challenge or supplies. A stamp links the green stars. Reach the star house with the seed, carrier count and any paired item, then tap Exit.'))
   line(z('奇遇站带罐走温室，能拿到本街区的花种。接应后还可以点街坊，改让提示带你去温室。成就和图鉴在过站时保存。','Take a jar to the greenhouse at a visitor stop for a bloom. After meeting a visitor, tap them to switch your hints to the greenhouse. Collections save at each exit.'))
   if(s.pair)line(stop().intro[en],'tGold')
   if(s.path)line([s.path,s.gift,s.trait].filter(Boolean).map(h=>gear[h][1]).join(' '))
   line(z('按住格子看路线和步数，滑出地图取消。按键可在暂停菜单里更换。','Hold to preview. Slide off to cancel. Change keys in Pause.'))
   line(z('方向键走 · ','Arrows walk · ')+['cursor','tPass','tCombo','tStar','tUndo','tThink','tPause']
     .map((id,i)=>options.label(id)+' '+z(['选格','传种','合技','奇遇','撤回','提示','暂停'],['cursor','pass','duo','visit','undo','hint','pause'])[i]).join(' · '),'tGold')
   btn('resume',z('明白了','Got it'),resume,true);focus()
 }
 function evolution(id){
   const state=G.step(s,id),group=G.party(state),can=group.filter(h=>G.canPass(state,h))
   const reach=can.map(h=>names[h]).join(z('、',' & '))
   const summary={
     wind:[z('传种 3 → ','Range 3 → ')+G.range(state)+z(' 格',' tiles'),
       reach?z('下站起点就能传给','Pass immediately to ')+reach:z('在断路两边交接，西风会开一条新路。','Throw across gaps. Wind opens a new path.')],
     root:[z('背种 7 → ','Carry 7 → ')+G.capacity(state)+z(' 步',' moves'),
       z('下一站开场可背种走 ','Next stop starts with ')+state.power+z(' 步，适合绕路捡罐。',' carry moves for detours.')],
     bell:[z('每站余步 +4','+4 team moves per stop'),
       z('下一站全队有 ','Next stop gives you ')+state.budget+z(' 步，留出时间接应街坊。',' moves to meet visitors.')],
     pipe:[z('全员钻管','Drains for all'),z('第 10 站起可钻管，最后四站各多一条近路。','Use drains from stop 10. Extra paths at the last four stops.')],
     wings:[z('全员跨断口','Everyone leaps'),z('能跳过一格缺口，落脚点仍要能走。','Leap a one-tile gap onto open ground.')],
     dew:[z('每站最多 +6 步','Up to 6 extra moves'),z('每位新接手的伙伴给全队加 2 步。','Each new carrier adds two team moves per stop.')]
   }[id]
   const b=btn(id,'',()=>act(id))
   const face=el('canvas'),text=el('span')
   const artId={wind:1,root:0,bell:2,pipe:3,wings:27,dew:21}
   icon(face,artId[id])
   text.append(el('b',gear[id][0]),el('strong',summary[0]),el('small',summary[1]))
   b.dataset.choice=id
   b.append(face,text,el('i','›'))
 }
 function failure(){
   const miss=G.missing(s),need=s.need-G.count(s.held)
   const why=!s.keyed?z('先让','Send ')+names[s.pair[0]]+z('去拿',' for ')+pairItem[s.room-4]:
     miss.length?z('还差','Still needed · ')+miss.map(h=>names[h]+z('',' ')+tasks[h]).join(z('、',', ')):
     need>0?z('还需让 ','Pass to ')+need+z(' 位新伙伴接种',' more new carriers'):
     z('出口已开，最后一段可以让靠近温室的伙伴接种','The exit is open. Pass to a friend near the greenhouse')
   line(z('步数用完了。','Out of moves. ')+why+z('。','.'))
   line(z('撤回只退一步。重走会保留前面各站和已有进化。','Undo one move or retry this stop. Earlier stops and upgrades stay.'))
   btn('undo',z('撤回上一步','Undo last move'),()=>act('undo'),true)
   btn('retryGuide',z('重走并带路','Retry with hints'),()=>act('retry',true))
   btn('retry',z('重走本站','Retry stop'),()=>act('retry'));btn('home',z('回首页','Title'),home);focus()
 }
 function panel(){
   if(s.phase==='clear'){
     const next=G.choices(s),station=G.stops[s.room+1]
     show('clear',next.length?z('全队进化','Team evolution'):station.name[en],station.item||11)
     if(next.length)pop.dataset.evolution='true'
     const last=s.done.at(-1)
     line(last.shortcut?z('星屋的灯亮了。街坊把你们送到了下一站。','The star house lights up. Your visitor gives you a lift.'):stop().story[en])
     if(Number.isInteger(last.bloom)){
       const flower=z(['糖纸菊','奶酪铃','雨棚兰','晨星花'],['Candy daisy','Cheese bell','Rain orchid','Dawn star'])[last.bloom]
       line('✿ '+flower+z('  ·  下一站起步体力 +3','  ·  +3 starting energy next stop'),'tGold')
     }
     achievements()
     if(last.stamp)line('★ '+guests[last.stamp][1]+' · '+z('星邮戳 ','Stamps ')+G.stats(s).stamps+'/6','tGold')
     if(G.guests(s.seed)[s.room+1])line(z('下一站有街坊来访，点上方「奇遇」看看。','Look for Meet at the next stop.'),'tGold')
     line(names[s.owner]+z('继续背种',' carries on')+' · '+s.spent+z(' 步',' steps')+' · '+z('萤火 ','Jars ')+G.jars(s)+'/16','tGold')
     paceLine()
     line(number(s.room+1)+'  '+station.intro[en])
     if(next.length){
       line(z('选一种能力，直到抵达屋顶。','Choose a lasting upgrade for the team.'),'tGold')
       for(const id of next)evolution(id)
     }else btn('next',z('出发','Go')+'  ›  '+station.name[en],()=>act('next'),true)
     btn('album',z('屋顶图鉴','Field album'),()=>openAlbum())
     btn('home',z('回首页','Title'),home);focus()
   }else if(s.phase==='lost'){
     show('lost',z('天快亮了','Out of steps'),16)
     failure()
   }else if(s.phase==='win'){
     const a=Road.record(s)
     show('win',ends[a.ending][0],21)
     if(all.every(id=>images[id]?.naturalWidth))finale.scene($('tScene'),a)
     line(ends[a.ending][1]);stopSummary()
     line(badges().join(' · '),'tGold')
     line(z('萤火罐 ','Jars ')+a.jars+'/16  ·  '+a.steps+z(' 步  ·  ',' steps  ·  ')+a.passes+z(' 次传种',' throws'),'tGold')
     line(credits()+' · '+z('花种 ','Blooms ')+a.flowers+'/4','tGold')
     achievements()
     if(a.flowers===4)line(z('四季来信 · 糖纸菊沿着水管开上屋顶。卷帘门刚拉起，整条街都闻到了春天。','Four seasons · Daisies climbed the pipes to the roof. The whole street smells of spring.'))
     if(a.stamps>=3){
       const scene=el('div','','visitors')
       for(const d of s.done)if(d.stamp){const c=el('canvas');icon(c,guests[d.stamp][0]);scene.append(c)}
       $('tBody').append(scene)
       line(a.stamps===6?z('屋顶夜市 · 六枚邮戳拼成一张请柬，街坊全到了。橘子翻个身，露出尾巴下藏着的第七份早餐。','Rooftop fair · All six visitors arrive. Marmalade rolls over to reveal a seventh breakfast.'):z('屋顶来信 · 邮戳在晨光里亮起来。信上只有四个字，「明天见呀」。','A rooftop letter · The stamps glow at dawn. “See you tomorrow.”'))
     }else line(z('集到 3 枚星邮戳，会有街坊来敲门。','Three stamps bring visitors to your roof.'))
     paceLine(true)
     line(z('结局 ','Endings ')+rec.album.endings.length+'/3  ·  '+z('收集 10 罐和 16 罐会改变结局','10 and 16 jars change the ending'))
     btn('random',z('换条路再来','New route'),()=>fresh(nextTrip()),true)
     btn('postcard',z('查看明信片','Postcard'),()=>postcard(a,panel))
     btn('again',z('挑战同路线','Same route'),()=>fresh(s.seed));menu()
   }else if(active&&actions.length)pause()
   else intro()
 }
 function firstSteps(ok){
   // Base prompts on the actual tile / carrier. Detours and undos can
   // change their order, and collecting the jar is always optional.
   const target=guide?.[0]==='p'?s.at[+guide[1]]:guide?+guide.slice(2):-1
   const tile=s.board[target],needsPass=guide?.[0]==='p'
   const step=ok?4:pass||needsPass?2:tile==='W'||!(s.on&1)?1:tile==='F'?3:4
   const heading=pass?z('让亮着的伙伴接种','Choose a catcher'):ok?z('把种子送进温室','Deliver the seed'):
     needsPass?z('把种子传到对岸','Pass across the water'):
     tile==='F'?z('顺手收一罐萤火','Optional firefly jar'):
     step===1?z('给河中央的粉花浇水','Water the pink flower'):z('带种子走到温室','Reach the greenhouse')
   root.dataset.lesson=step
   const p=$('tProgress')
   p.setAttribute('aria-label',heading)
   p.replaceChildren(...[1,2,3,4].map((i)=>el('i',String(i),i===step?'here':
     [false,s.on&1,G.count(s.held)>=s.need,s.jar,ok][i]?'lit':'')))
   put('tObjective',heading)
   if(ok)put('tHint',s.jar?z('点「进入温室」，带上萤火去下一站。','Tap Deliver to take your jar to the next stop.'):z('可以进门了。萤火罐也可以留给下一趟。','Deliver now or collect the jar first.'))
   else if(pass&&needsPass)put('tHint',z('点下方的','Tap ')+names[+guide[1]]+z('头像，接住种子。',' below to catch the seed.'))
   else if(needsPass)put('tHint',z('点「传种」，再点','Tap Pass, then ')+names[+guide[1]]+z('的头像。','.'))
   else if(!s.stack.length&&tile==='W')put('tHint',z('点箭头下的粉花。按住可预览路线和步数。','Tap the flower. Hold to preview your steps.'))
   else if(tile==='F')put('tHint',z('点箭头下的萤火罐。多带几罐，结局会变。','Tap the jar. More jars can change your ending.'))
 }
 function hud(){
   const miss=G.missing(s),ok=G.ready(s)
   root.dataset.style=rec.album.style;root.dataset.aim=toGlass?'glass':'star'
   root.dataset.part=Math.floor(s.room/4)
   document.documentElement.dataset.gaState=s.phase==='win'?'ended':'playing'
   $('tSteps').classList.toggle('low',G.left(s)<=5)
   if(kernel.S.run!==s){kernel.S.run=s;kernel.S.seed=s.seed;kernel.S.turn=actions.length}
   root.dataset.room=s.room;root.dataset.guide=guide||'';root.dataset.selected=selected;root.dataset.owner=s.owner
   root.dataset.pass=pass;root.dataset.busy=!!motion
   const upgrade=!s.stack.length&&s.phase==='play'&&({4:s.path,8:s.gift,12:s.trait})[s.room]
   root.dataset.evolved=upgrade&&!soft()&&!lite?'true':'false'
   put('tAct',upgrade?gear[upgrade][0]+'  ·  '+age():routeName());put('tName',stop().name[en])
   $('tProgress').replaceChildren(...G.stops.map((a,i)=>el('i','',i<s.room?'lit':i===s.room?'here':'')))
   updateBeacon()
   $('tCombo').disabled=!s.room
   $('tCombo').classList.toggle('spent',!!s.combo)
   put('tCombo',s.combo?z('已合技','Used'):z('合技','Duo'))
   $('tCombo').title=s.room?z('每站一次 · ','Once per stop · ')+options.label('tCombo'):z('第 2 站开启','Unlocks at stop 2')
   put('tSteps',z('余步 ','Moves ')+G.left(s))
   put('tCharge',names[s.owner]+z(' 背种 ',' ⚡ ')+s.power)
   $('tCharge').style.color=art.colors[s.owner]
   put('tJars',z('萤火 ','Jars ')+(G.jars(s)+Number(s.jar&&s.phase!=='clear'&&s.phase!=='win'))+'/16')
   put('tMarks',z('接力 ','Team ')+(G.count(s.held)>s.need?'✓':G.count(s.held)+'/'+s.need))
   put('tObjective',pass?z('由','From ')+names[s.owner]+z('传出 · 1 步',' · 1 move'):
      !ok&&s.visit?.status==='live'?mission(s.visit):
      !ok&&G.won(s)&&!toGlass?nextStar():
      !s.keyed?names[s.pair[0]]+z('先找',' • ')+pairItem[s.room-4]+'  →  '+names[s.pair[1]]+z('',' ')+tasks[s.pair[1]]:ok?z('温室已经打开','Greenhouse open'):miss.length?
     miss.map(h=>options.label('hero'+h)+' '+tasks[h]).join(' · '):G.count(s.held)<s.need?z('把种子交给没接过的伙伴','Pass to someone new'):z('把种子送到金色温室','Reach the greenhouse'))
   
   for(const h of G.heroes){
     const b=$('tFriend'+h),near=G.canPass(s,h)
     b.disabled=h>=s.size
     b.classList.toggle('suggested',pass&&near&&guide==='p'+h)
     b.setAttribute('aria-keyshortcuts',options.label('hero'+h))
     b.querySelector('b').textContent=options.label('hero'+h)+' '+names[h]
     b.classList.toggle('carry',h===s.owner)
     b.setAttribute('aria-pressed',String(h===selected))
     b.classList.toggle('near',pass&&near)
     b.classList.toggle('dim',pass&&!near)
     b.querySelector('small').textContent=b.disabled?z('第','Stop ')+(h+1)+z('站',''):pass?(h===s.owner?z('持种','Seed'):near?z('能接','Catch'):G.distance(s.at[h],s.at[s.owner])+z(' 格',' away')):
       h===s.owner?z('持种','Seed'):miss.includes(h)?tasks[h]:(s.held&(1<<h))?z('已接','Done'):z('待接','Ready')
   }
   const instruction=pass?z('选亮起的伙伴接种，最远 ','Choose a catcher, range ')+G.range(s)+z(' 格。','.') :
     !ok&&s.visit?.status==='live'?z('还剩 ','Still ')+remaining()+z(' 步，点上方头像查看约定。',' moves. Tap the visitor for details.'):
     !ok&&G.flowerPath(s)?z('花径开了，萤火罐到温室只走 1 步。','Follow the flowers. One step between jar and door.'):
     !ok&&G.won(s)&&toGlass?z('去温室拿花种，点街坊可改回星路。','Aim for the greenhouse. Tap the visitor to switch.'):
     !ok&&G.won(s)?z('两颗绿星之间只需 1 步。也能照常走温室。','One step between green stars. The greenhouse stays open.'):
     !s.power&&s.owner===selected?z('背不动了，传种或换伙伴过来接。','Out of energy. Pass or move a friend closer.'):
     !s.keyed?stop().intro[en]:miss.includes(selected)?details[selected]:z('点浅色小点移动，点头像换伙伴。','Tap dots to walk. Tap portraits to switch.')
   put('tHint',advice||(s.phase==='play'&&!s.stack.length&&s.room>0&&!pass?(s.room===1?z('点上方「奇遇」找街坊，或用壁虎跳过断口踩爪印。','Try Meet above, or jump the gap with Gecko to press the paw.'):stop().intro[en]):instruction))
   put('tPass',G.depart(s)&&!G.left(s)?z('走星路','Star exit'):ok?z('进入温室','Deliver'):pass?z('取消传种','Cancel'):z('传种','Pass'))
   root.dataset.lesson=''
   $('tProgress').removeAttribute('aria-label')
   if(!s.room&&s.phase==='play'&&auto&&!motion&&(guide||ok))firstSteps(ok)
   root.dataset.coach=ok?'deliver':guide?.[0]==='p'&&!motion?(pass?'catch':'give'):''
   // The actual guide tile doubles as a labelled focus target for players
   // who cannot point accurately at the canvas. It uses the same input path.
   const target=$('tTarget'),goal=guide?.[1]===':'?+guide.slice(2):-1
   target.hidden=lite||pass||!!motion||goal<0||s.phase!=='play'
   if(!target.hidden){
     target.style.setProperty('--dx',(goal%9-4)/9)
     target.style.setProperty('--dy',(Math.floor(goal/9)-4)/9)
     target.dataset.gaAction=guide
     target.setAttribute('aria-label',advice+' '+coords(goal)+' · '+tiles[goal].length+z(' 步',' moves'))
   }else delete target.dataset.gaAction
   $('tUndo').disabled=!s.stack.length
   $('tThink').setAttribute('aria-pressed',String(auto))
   put('tThink',auto?z('关提示','Hint off'):z('提示','Hint'))
 }

 // Work in short slices. Cancel if the player moves, changes goal, pauses or leaves.
 let worker=null,workerBusy=false,localOnly=false
 function dropWorker(){worker?.terminate();worker=null;workerBusy=false}
 function cancelHint(){
   tick++;clearTimeout(timer)
   if(workerBusy)dropWorker()
   root.dataset.thinking='false'
 }
 function newWorker(){
   // Only bundled rules and map definitions go here. No save or personal data.
   const code='const SkyStops='+JSON.stringify(SkyStops)+';globalThis.SkyStops=SkyStops;'+
     'const RoofRelay=('+makeRelay.toString()+')();const RoofSearch='+RoofSearch.toString()+
     ';const RoofGuide='+RoofGuide.toString()+
     ';self.onmessage=({data:s})=>self.postMessage(RoofGuide(s,!s.jar)||(!s.jar&&RoofGuide(s,false))||[])'
   const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
   try{return new Worker(url)}finally{URL.revokeObjectURL(url)}
 }
 function mark(){
   guide=plan[0]||null
   if(!guide&&G.depart(s)&&!toGlass){advice=nextStar();return}
   if(!guide&&s.visit?.status==='live'){advice=z('暂时找不到限步走法。可以撤回，或继续走温室。','No meeting path found. Undo or continue to the greenhouse.');return}
   if(!guide){advice=z('暂时找不到路线，试试撤回一步或重走本站。','No path found. Undo or retry this stop.');return}
   const passNow=guide[0]==='p',h=+guide[passNow?1:0]
   if(selected!==(passNow?s.owner:h))clearPreview()
   if(passNow){
     selected=s.owner
     advice=z('点「传种」，再点','Press Pass, then choose ')+names[h]+z('接种。','.')
   }else{
     selected=h
     const t=s.board[+guide.slice(2)],dest=s.visit?.status==='live'&&s.visit?.q===+guide.slice(2)?'①':s.visit?.p===+guide.slice(2)?(s.visit.q!==undefined&&!G.won(s)?'②':z('星标','the star')):t==='F'?z('萤火罐','the jar'):t==='K'?pairItem[s.room-4]:t==='H'?z('温室','the door'):
       G.roles.indexOf(t)===h?z(['粉花','爪印','绞盘','路灯'],['the flower','the paw','the winch','the lamp'])[h]:z('箭头','the arrow')
     advice=names[h]+z('已选中，点',' selected · tap ')+dest+z('。','.')
   }
   tiles=G.paths(s,selected)
 }
 function hint(){
   cancelHint();guide=null;advice=''
   if(!auto||s.phase!=='play'||G.ready(s)||pass||!toGlass&&G.depart(s)&&(s.jar||!G.left(s)))return
   if(plan.length){mark();return}
   const job=tick,source=s,search={...source,toGlass,done:[],stack:[]}
   let jars=!s.jar,iter=RoofSearch(search,jars)
   root.dataset.thinking='true'
   advice=z('正在找路，随时可以继续走。','Looking for a path. Keep playing.')
   function slice(){
     if(job!==tick||source!==s||pop.open||!auto||pass)return
     const end=performance.now()+3
     try{
       do{
         const res=iter.next()
         if(!res.done)continue
         if(!res.value&&jars){jars=false;iter=RoofSearch(search,false);continue}
         plan=res.value||[]
         root.dataset.thinking='false'
         mark();hud();draw(performance.now());return
       }while(performance.now()<end)
       timer=setTimeout(slice,0)
     }catch{
       cancelHint();auto=false;advice=z('提示暂不可用，可继续移动或撤回。','Hint unavailable. Play or undo.');hud()
     }
   }
   function fallback(){
     if(job!==tick)return
     clearTimeout(timer);dropWorker();localOnly=true
     timer=setTimeout(slice,0)
   }
   function dispatch(){
     if(job!==tick)return
     if(localOnly||typeof Worker!=='function'){slice();return}
     try{
       if(!worker)worker=newWorker()
       workerBusy=true
       worker.onmessage=({data})=>{
         if(job!==tick||s!==source||pop.open||!auto||pass)return
         clearTimeout(timer);workerBusy=false;worker.onmessage=worker.onerror=null
         plan=data;root.dataset.thinking='false'
         mark();hud();draw(performance.now())
       }
       worker.onerror=e=>{e.preventDefault();fallback()}
       worker.postMessage(search)
       timer=setTimeout(fallback,4000)
     }catch{fallback()}
   }
   // Quick toggles never create a worker. Reuse the prior plan after each correct step.
   timer=setTimeout(dispatch,12)
 }
 function resume(){
   close();motion=null;pass=false
   if(s.phase==='play')audio.score(s.room)
   if(auto)hint()
   hud();draw(performance.now())
 }
 function after(){
   if(s.phase!=='play'){hud();draw(performance.now());panel();return}
   if(auto)hint()
   if(G.ready(s))advice=s.jar?z('带上萤火，进入温室吧。','Take the jar inside.'):z('还有一罐萤火。也可以直接进温室。','A jar remains. You can still deliver.')
   hud();draw(performance.now())
 }
 function act(a,retryGuide=false){
   if(!s)return
   if(motion){interrupt();if(pop.open&&a!=='undo')return}
   clearPreview();const prev=s,next=G.step(prev,a)
   if(!next)return
   cancelHint();close()
   plan=plan[0]===a?plan.slice(1):[]
   const old=actions.at(-1)
   if(a==='undo')actions.pop()
   else if(a==='retry'){
     while(actions.length&&!['next','root','wind','bell','pipe','wings','dew','retry'].includes(actions.at(-1)))actions.pop()
     actions.push('retry')
   }else actions.push(a)
   s=next;active=true;earned=[]
   if(!G.won(s))toGlass=false
   if(!external&&(a==='finish'||a==='star'||prev.phase==='clear')){
     const before=A.badges(rec.album)
     rec.album=A.bank(rec.album,s)
     earned=A.badges(rec.album).filter(k=>!before.includes(k))
   }
   if(s.phase==='win'){
     if(!external)rec.log=[Road.record(s),...rec.log].slice(0,10)
     audio.cue('win')
   }
   if(s.phase==='play')audio.score(s.room)
   if(s.phase==='lost')audio.cue('lost')
   save()
   if(prev.room!==s.room||a==='retry'){
     if(a==='retry'||prev.phase==='clear'&&a!=='next')audio.cue(a==='retry'?'retry':'evolve')
     const unlocked=earned
     resetView()
     if(retryGuide)auto=true
     resume()
     if(unlocked.length)put('tHint',z('新成就 · ','Unlocked · ')+unlocked.map(i=>book.medals[i][1]).join(' / '))
     return
   }
   pass=false;hover=-1;guide=null;advice=''
   const joint=/^c[0-3]$/.test(a),toss=joint||/^p[0-3]$/.test(a),walk=a[1]===':',hero=walk?+a[0]:null
   selected=walk?hero:a==='undo'&&old?.[1]===':'?+old[0]:s.owner
   tiles=G.paths(s,selected)
   if(a==='undo')audio.cue('undo')
   else if(a==='meet'||a==='sugar'){
     audio.cue('meet')
     advice=a==='meet'?z('走到标记时要停下，点提示可带路。','Stop on the marker. Hint can guide you.'):z('花径已开，萤火罐到温室只要 1 步。','Path open! One step from jar to greenhouse.')
   }
   else if(a==='finish'||a==='star'){if(s.phase!=='win')audio.cue(a)}
   else{
     const on=prev.on!==s.on,jar=s.jar&&!prev.jar
     const route=walk?[prev.at[hero],...G.paths(prev,hero)[s.at[hero]]]:[]
     if(s.phase!=='lost'&&s.visit?.status===prev.visit?.status){
       if(G.left(prev)>5&&G.left(s)<=5&&!on&&!jar&&!toss)audio.cue('low')
       else audio.cue(toss?(joint?'duo':'give'):on?['water','paw','lift','night'][hero]:jar?'jar':!prev.keyed&&s.keyed?'meet':'step')
     }
     if(!soft()&&!lite){
       const anim=motion={start:performance.now(),duration:toss?(joint?460:320):Math.min(720,Math.max(on?440:120,route.slice(1).reduce((v,p,i)=>v+(G.distance(route[i],p)>1?195:88),0))),
         progress:0,hero,route,toss,joint,from:prev.owner,switch:on?hero:-1}
       stalled=setTimeout(()=>{if(motion===anim)interrupt()},anim.duration+120)
     }
     if(joint){
       advice=combos[s.combo].join(' · ')
     }
     if(s.visit?.status!==prev.visit?.status)plan=[]
     if(on)advice=z(['荷叶铺好了！','橘子推开了木箱！','桥升起来了！','灯灭了！'],['Pads ready!','Crates cleared!','Bridge raised!','Lights out!'])[hero]
     if(jar)advice=z('萤火罐到手了！','Got the firefly jar!')
     if(!prev.keyed&&s.keyed)advice=z('准备好了，换','Ready! Use ')+names[s.pair[1]]+z('去',' • ')+tasks[s.pair[1]]+'！'
   }
   if(G.won(s)&&!G.won(prev)){
     audio.cue('won')
     advice=z('星邮戳到手！从星屋到萤火罐只要 1 步。','Stamped! One step from the star house to the jar.')
   }
   if(s.visit?.status==='missed'&&prev.visit?.status==='live')advice=z('晚了一步，照常去温室就好。','They had to leave. Head to the greenhouse.')
   if(s.visit?.status==='missed'&&prev.visit?.status==='live')audio.cue('missed')
   if(motion){hud();stopLoop();schedule()}else after()
 }
 function cancelGuide(){cancelHint();auto=false;guide=null;advice=''}
 function choose(h){
   if(!s||pop.open||h>=s.size)return
   interrupt();if(pop.open)return
   if(pass){
     if(G.canPass(s,h)){act('p'+h);return}
     advice=z('请选择亮起的伙伴。太远时可取消传种，先走近。','Choose a lit friend, or cancel to move closer.');hud();return
   }
   if(selected!==h||root.dataset.thinking==='true')cancelGuide()
   selected=h;tiles=G.paths(s,h);hover=-1;hud();draw(performance.now())
 }
 function passButton(){
   interrupt()
   if(pop.open||!s)return
   if(G.depart(s)&&!G.left(s)){starPanel();return}
   if(G.ready(s)){act('finish');return}
   if(!G.party(s).some(h=>G.canPass(s,h))){
     // Find a reachable catching position, without moving anyone.
     let nearest=null
     for(const h of G.party(s)){
       if(h===s.owner)continue
       G.paths(s,h).forEach((r,p)=>{
         if(r.length<=G.left(s)-1&&G.distance(p,s.at[s.owner])<=G.range(s)&&(!nearest||r.length<nearest.n))
           nearest={h,n:r.length}
       })
     }
     advice=nearest?z('先选','Select ')+names[nearest.h]+z('，向持种者靠近，最快 ',' and approach the carrier. ')+nearest.n+z(' 步能接。',' moves to get in range.'):
       z('先让伙伴靠近到 ','Bring a friend within ')+G.range(s)+(s.room&&!s.combo?z(' 格内，或试试合技。',' tiles or try Duo.'):z(' 格内。',' tiles.'))
     hud();return
   }
   cancelHint();pass=!pass;advice='';selected=s.owner;tiles=G.paths(s,selected)
   if(!pass&&auto)hint()
   if(pass&&!guide?.startsWith('p'))guide=null
   hud();draw(performance.now())
 }
 function walk(p){
   if(pop.open||!s)return
   interrupt();if(pop.open)return
   if(pass){
     const h=G.party(s).find(h=>s.at[h]===p&&G.canPass(s,h))
     if(h!==undefined)choose(h)
     else{advice=z('点亮着的头像接种。','Tap a lit portrait to catch.');hud()}
     return
   }
   const route=tiles[p],t=s.board[p],i=G.roles.indexOf(t),allow=G.limit(s,selected)
   if(!route?.length){
     advice=!s.keyed&&(t==='K'||i===s.pair[1])?stop().intro[en]:i>=0?details[i]:t==='~'?details[0]:t==='X'?details[1]:t==='='?details[2]:t==='!'?details[3]:
       t==='H'||p===s.at[selected]?z('完成上面的目标，带种到温室。','Complete the goals and bring the acorn.'):z('这里走不通，试试换个伙伴。','Blocked. Try another friend.')
     hud();return
   }
   if(!allow){advice=z('先把种子交给伙伴，再继续走。','Pass to restore carry energy.');hud();return}
   act(selected+':'+route[Math.min(allow,route.length)-1])
 }
 // A gesture only owns its initial turn. Rotating, leaving the board, or
 // opening a sheet discards that gesture. Synthetic/keyboard clicks share pick().
 let gesture=null,holdTimer=0,cursor=-1,promiseCell=-1,inspect=-1
 const tilePreview=$('tPreview')
 const coords=p=>z('第 ','Row ')+(Math.floor(p/9)+1)+z(' 行 第 ',' · Col ')+(p%9+1)+z(' 列','')
 function previewTile(p,mode){
   if(!s||pop.open||p<0||p>80)return
   inspect=p
   const tile=s.board[p],path=tiles[p],cap=G.limit(s,selected)
   const terrain={W:z('粉花','Bloom'),P:z('猫爪','Paw'),A:z('绞盘','Winch'),L:z('路灯','Lamp'),
     H:z('温室','Greenhouse'),F:s.jar?z('空罐','Jar taken'):z('萤火罐','Jar'),K:pairItem[s.room-4],
     '#':z('石墙','Wall'),'-':z('断口','Gap'),'~':z('水面','Water'),'!':z('光带','Light'),'=':z('水道','Canal'),X:z('纸箱','Crate'),o:z('水管','Drain')}
   const who=G.party(s).filter(h=>s.at[h]===p).map(h=>names[h]).join('·')
   const site=s.visit?.p===p?z('星标','Star'):s.visit?.q===p?'①':terrain[tile]
   const name=[who,site].filter(Boolean).join(' ')||coords(p)
   const n=path?.length??-1
   // Use the real outcome, including extra moves from jars in some weather.
   const forecast=!pass&&n>0&&n<=cap?G.step(s,selected+':'+p):null
   let cost=n<0?z('走不通','Blocked'):!n?z('当前位置','Here'):n>cap?z('需 ','Need ')+n+z(' 步，能走 ',' · Can move ')+cap:n+z(' 步 · 余 ',' moves · ')+(forecast?G.left(forecast):G.left(s)-n)+z(' 步',' left')
   if(n>0&&!cap)cost=z('体力不足，先传种','No energy. Pass first.')
   if(forecast?.phase==='lost')cost=z('会用光余步','Last move · would fail')
   if(pass){
     const h=G.party(s).find(h=>s.at[h]===p&&G.canPass(s,h))
     const caught=h!==undefined&&G.step(s,'p'+h)
     cost=caught?z('接种后余 ','Moves after catch ')+G.left(caught)+z(' 步',''):z('点发亮的头像接种','Tap a lit portrait')
   }
   let message=mode==='key'?coords(p)+z(' · 回车确认',' · Enter picks'):mode==='again'?
     (n>cap&&cap>0?z('再点一次，先走 ','Tap again to move ')+cap+z(' 步',' steps'):z('再点同一格确认，点别处重选','Tap again to confirm or pick another tile')):
     z('松开确认，滑出地图取消','Release here or slide off to cancel')
   if(mode==='hold'&&options.prefs.confirm&&!pass&&n>0&&cap>0)message=z('松开选中，再点一次确认','Release to select, tap to confirm')
   if(mode==='hold'&&n>cap&&cap>0&&!pass)message=z('超出步数，松开后再点一次确认','Out of range. Tap again after release.')
   tilePreview.replaceChildren(el('b',name+'  ·  '+cost),el('span',message))
   tilePreview.hidden=false
   draw(performance.now())
 }
 function clearPreview(redraw=false){
   const was=inspect>=0
   clearTimeout(holdTimer)
   gesture=null;cursor=-1;promiseCell=-1;inspect=-1
   tilePreview.hidden=true
   if(was&&redraw&&s&&!pop.open)draw(performance.now())
 }
 function pick(p,confirmed=false){
   if(!s||pop.open||p<0||p>80)return
   interrupt()
   if(!s||pop.open)return
   const ask=promiseCell!==p&&!pass&&!!tiles[p]?.length&&G.limit(s,selected)>0&&
     (tiles[p].length>G.limit(s,selected)||options.prefs.confirm&&!confirmed)
   clearPreview()
   if(ask){
     promiseCell=p;previewTile(p,'again');return
   }
   walk(p)
   if(!motion&&!pop.open)draw(performance.now())
 }
 function spot(e){
   const r=(lite?$('tSimple'):map).getBoundingClientRect()
   if(!r.width||!r.height||e.clientX<r.left||e.clientY<r.top||e.clientX>=r.right||e.clientY>=r.bottom)return -1
   return art.spot((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
 }
 map.onpointerdown=e=>{
   if(!s||pop.open||e.button!==0||!e.isPrimary||gesture)return
   interrupt()
   if(pop.open||!s)return
   audio.unlock()
   const p=spot(e)
   if(p<0)return
   if(cursor>=0)clearPreview()
   const hand=gesture={id:e.pointerId,p,source:s,hero:selected,pass}
   try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
   holdTimer=setTimeout(()=>{if(gesture===hand&&hand.p>=0&&!pop.open)previewTile(hand.p,'hold')},165)
 }
 map.onpointermove=e=>{
   const p=spot(e)
   if(!gesture){if(s&&!pop.open&&!lite&&e.pointerType==='mouse'&&p!==hover){hover=p;if(soft()&&!motion)draw(performance.now())}return}
   if(gesture.id!==e.pointerId||p===gesture.p)return
   clearTimeout(holdTimer);gesture.p=p
   if(p<0){inspect=-1;tilePreview.hidden=true;hover=-1;draw(performance.now())}
   else previewTile(p,'hold')
 }
 map.onpointerup=e=>{
   const hand=gesture
   if(!hand||hand.id!==e.pointerId)return
   const p=spot(e)
   clearTimeout(holdTimer);gesture=null
   if(p<0||hand.source!==s||hand.hero!==selected||hand.pass!==pass||pop.open){clearPreview(true);return}
   pick(p)
 }
 map.onpointercancel=map.onlostpointercapture=e=>{if(gesture?.id===e.pointerId)clearPreview(true)}
 map.onclick=e=>{
   // Real pointer taps already committed on release. Keep assistive clicks.
   if(e.isTrusted&&e.detail&&'PointerEvent' in window)return
   audio.unlock()
   if(e.isTrusted&&!e.detail)toggleCursor()
   else pick(spot(e))
 }
 map.onpointerleave=()=>{hover=-1;if(s&&!pop.open&&soft()&&!motion)draw(performance.now())}
 function toggleCursor(){
   if(cursor>=0){clearPreview(true);return}
   interrupt();if(!s||pop.open)return
   clearPreview()
   cursor=guide?(guide[0]==='p'?s.at[+guide[1]]:+guide.slice(2)):s.at[selected]
   previewTile(cursor,'key')
 }
 function resetPointer(){if(gesture||inspect>=0)clearPreview(true)}
 window.addEventListener('blur',resetPointer)
 window.addEventListener('resize',resetPointer)
 window.addEventListener('orientationchange',resetPointer)

 map.oncontextmenu=e=>e.preventDefault()
 for(const name of ['onpointerdown','onpointermove','onpointerup','onpointercancel','onlostpointercapture','oncontextmenu']){
   $('tSimple')[name]=map[name]
   $('tTarget')[name]=map[name]
 }
 $('tTarget').onclick=e=>{
   if(e.isTrusted&&e.detail&&'PointerEvent' in window)return
   if(!pass&&guide?.[1]===':'){audio.unlock();pick(+guide.slice(2))}
 }
 function loadArt(id){
   const img=images[id]=new Image()
   img.onload=img.onerror=()=>{
     if(images[id]!==img)return
     if(id==='rooftops')icon($('relayIcon'),10)
     if(loading)check()
   }
   img.src=window.embeddedArt?.[id]||'assets/gen/'+id+'.png'
 }
 function stalledArt(){
   if(!loading)return
   window.__GA_READY__=true
   show('loading',z('画面还没到齐','Still loading'))
   line(z('可以先用简易地图玩，进度和规则相同。','Play on a simple map while the art loads. Same journey, same save.'))
   btn('simple',z('省电模式进入','Play in low power'),()=>{switchView(true);finishBoot()},true)
   btn('reload',z('重新载入','Retry'),()=>startLoading(boot))
   btn('home',z('回首页','Title'),home);focus()
 }
 function check(){
   if(!loading)return
   if(all.some(id=>!images[id]?.complete)){
     if(!warning)put('tNotice',z('旅途插画  ','Artwork  ')+all.filter(id=>images[id]?.naturalWidth).length+' / '+all.length)
     return
   }
   if(all.some(id=>!images[id].naturalWidth)){stalledArt();return}
   switchView(false);art.reset();artFault=false;finishBoot()
 }
 function finishBoot(){
   loading=false;clearTimeout(assetTimer);delete $('tStar').dataset.visitor
   for(const h of G.heroes)icon($('tFace'+h),h)
   hud();draw(performance.now())
   if(boot==='book')historyPanel()
   else if(boot==='album')openAlbum(home)
   else if(boot==='restore'){boot='';resume()}
   else if(pending&&pending!==s.seed)request(pending)
   else if(s.phase!=='play')panel()
   else if(active||external)resume()
   else intro()
   window.__GA_READY__=true
   if(!performance.getEntriesByName?.('ga:first-playable-frame')?.length)performance.mark?.('ga:first-playable-frame')
 }
 function startLoading(mode){
   window.__GA_READY__=false
   boot=mode;clearTimeout(assetTimer);loading=false
   show('loading',z('伙伴们正在集合…','Gathering friends…'))
   btn('simple',z('先用省电模式','Low power'),()=>{switchView(true);finishBoot()},true)
   btn('home',z('回首页','Title'),home)
   for(const id of all)if(!images[id]?.naturalWidth||!images[id].complete)loadArt(id)
   loading=true;assetTimer=setTimeout(stalledArt,7000);check()
 }
 function enter(n,mode=''){
   pending=n;active=!!rec.run
   actions=rec.run?[...rec.run.actions]:[]
   s=rec.run?G.replay(rec.run.seed,actions):G.create(n||43)
   resetView();$('app').hidden=true;root.hidden=false
   startLoading(mode)
 }
 pop.oncancel=e=>{
   e.preventDefault()
   if(['pause','guide','duo','star'].includes(page))resume()
   else if(page==='postcard')returnFromCard?.()
   else if(page==='album')albumReturn()
   else if(page==='replace')$('tActions').querySelector('[data-do=back]')?.click()
   else if(page==='log'&&boot==='book')home()
   else if(page==='log')panel()
   else home()
 }
 const steps=['up','right','down','left']
 document.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||$('tPrefs').open||$('tRepair').open)return
   const key=options.action(e.code)
   if(!s){
     if(['Enter','Space'].includes(e.code)&&!e.target.closest?.('button')){e.preventDefault();$('relayStart').click()}
     return
   }
   const h=key?.startsWith('hero')?Number(key.at(-1)):-1
   if(pop.open&&page==='duo'&&h>=0){e.preventDefault();$('tActions').querySelector('[data-do=c'+h+']')?.click();return}
   if(pop.open){if(key==='tPause'&&page==='pause'){e.preventDefault();resume()}return}
   if(e.code==='Escape'&&inspect>=0){e.preventDefault();clearPreview(true);return}
   if(e.code==='Tab'){clearPreview(true);return}
   const d=steps.indexOf(key)
   if(cursor>=0||promiseCell>=0){
     if(cursor<0)cursor=promiseCell
     if(d>=0){
       e.preventDefault();const t=cursor+G.dirs[d]
       if(t>=0&&t<=80&&G.distance(t,cursor)===1){cursor=t;previewTile(t,'key')}
       return
     }
     if(e.code==='Enter'||e.code==='Space'){
       e.preventDefault();audio.unlock();const p=cursor
       pick(p,true);return
     }
   }
   if(key==='cursor'||(e.target===map&&['Enter','Space'].includes(e.code))){
     e.preventDefault();toggleCursor();return
   }
   if(!key&&e.code!=='Escape')return
   if(gesture)clearPreview(true)
   e.preventDefault();audio.unlock()
   if(d>=0){
     clearPreview()
     if(!pass)walk(G.neighbor(s,selected,s.at[selected],G.dirs[d]))
     return
   }
   if(h>=0){clearPreview();choose(h);return}
   const id=e.code==='Escape'?(pass?'tPass':'tPause'):key
   if(id)$(id).click()
 })

 for(const h of G.heroes){
   const b=el('button','','plaque');b.id='tFriend'+h
   const face=el('canvas'),label=el('span')
   face.id='tFace'+h;b.style.setProperty('--hero',art.colors[h])
   label.append(el('b',(h+1)+' '+names[h]),el('small'))
   b.append(face,label);bind(b,()=>choose(h));$('tTeam').append(b)
 }
 bind($('tPause'),()=>{interrupt();if(!pop.open)pause()})
 bind($('tGuide'),()=>{interrupt();if(!pop.open)help()})
 bind($('tCombo'),comboPanel)
 bind($('tStar'),starPanel)
 bind($('tPass'),passButton)
 bind($('tUndo'),()=>act('undo'));put('tUndo',z('撤回','Undo'))
 bind($('tThink'),()=>{
   interrupt();if(pop.open)return
   pass=false;auto=!auto;hint();hud();draw(performance.now())
 })
 $('tPause').setAttribute('aria-label',z('暂停','Pause'));$('tGuide').setAttribute('aria-label',z('手册','Guide'))
 map.setAttribute('aria-label',z('选择伙伴，点地图移动，护送种子到温室。','Select a friend and tap tiles to bring the acorn to the greenhouse.'))
 $('options').setAttribute('aria-label',z('声音与操作','Sound and controls'))
 put('optionsText',z('设置','Settings'))
 bind($('options'),()=>options.open(true))
 read();refresh();loadArt('rooftops')
 bind($('relayStart'),()=>enter(!rec.run&&rec.log.length?nextTrip():0))
 bind($('album'),()=>enter(0,'album'))
 bind($('journal'),()=>enter(0,'book'))
 bind($('today'),()=>enter(Number(new Date(Date.now()+28800000).toISOString().slice(0,10).replaceAll('-',''))))
 for(const id of ['today','relayStart','journal','album'])$(id).disabled=false
 // Isolate harness resets and probes from all player records.
 kernel.on(()=>{
   external=true;active=false;pending=0
   if(!s){$('app').hidden=true;root.hidden=false}
   s=kernel.S.run;actions=[];resetView();auto=false
   if(!all.every(id=>images[id]?.naturalWidth)){startLoading('probe');return}
   close();hud();draw(performance.now())
   if(s.phase!=='play')panel()
 })
 const num=Number(query.get('relay')||query.get('seed'))
 if(query.get('check')==='1')options.open(true,true)
 else if(G.valid(num))enter(num)
}
