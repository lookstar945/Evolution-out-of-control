window.RainJourney=async function($,audio){
 const V=window.Crossing,L=window.FieldGuide,{t,say:z,intro,en}=L
 const art={plain:'snail/plain',spring:'snail/spring',cup:'snail/cup',awake:'cast/yawn',cat:'cast/sleep',door:'props/gate',mint:'props/mint',exp:'expedition',guardians:'guardians',sym:'symbiotes',zones:'districts'}
 const files={},log=FieldLog($,V,L,25),clone=log.clone
 const names=['spring','cup','wing','slug','horn','bloom']
 const pic=id=>names.includes(id)?id:({marmalade:'cat',letters:'reed',bellsong:'twins',tidehome:'village',giant:'shell',veil:'wing',prism:'crystal',r:'frog',c:'crab',caravan:'crab',sun:'bloom',porch:'cat',coil:'spring',sail:'wing',magnet:'fly',thermo:'shell',pollen:'bell',echo:'crystal',shade:'cup',tank:'fly',moss:'mint',feather:'wing',drum:'horn',heart:'shell',moon:'bell',clock:'radio',rocket:'wing',singer:'radio',orchard:'bloom',ghost:'slug',steam:'fan',pulse:'crystal',eclipse:'bell'})[id]||id
 const params=new URLSearchParams(location.search)
 const challenge=Number(params.get('trip'))>>>0,quickCode=Number(params.get('night'))>>>0
 const S=window.Symbiosis,dailyCode=Number(params.get('daily'))>>>0
 window.bondLook=log.data.look||''
 const N=window.NightWords,M=window.Migration
 const today=()=>Number(new Date(Date.now()+8*3600*1000).toISOString().slice(0,10).replaceAll('-',''))
 const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]||1
 let s,base,scene,trail=[],stack=[],held,motion={},aim=false,carryTime=0,last=0,due=0,anim=0,actMode='',formKey=''
 let refreshTimer=0
 const dialog=$('qDialog'),screen=$('journey'),content=$('qContent'),actions=$('qActions')
 const txt=(id,str)=>{const el=$(id);if(el.textContent!==str)el.textContent=str}
 const clock=n=>Math.floor(Math.ceil(n/8)/60)+':'+String(Math.ceil(n/8)%60).padStart(2,'0')
 const bio=n=>L.biomes[n>>2][en]
 const title=n=>RainMaps[n].title[en]
 const number=n=>(1+(n>>2))+'–'+(1+n%4)
 const countInfo=x=>z('琥珀 ','Amber ')+x.amber+(x.trek?.fast?'/5':'/16')+'  ·  '+z('伙伴 ','Pals ')+x.pals.length+'/2'
 const place=x=>z('第 ','')+(x.trek?.fast?(x.field.z+1)+'/5':number(x.room))+z(' 站  ·  ','  ·  ')+bench.station(x)
 const clicks=(el,fn)=>{el.onclick=e=>{e.preventDefault();audio.unlock();fn()};return el}
 const el=(tag,text='',cls='')=>{let a=document.createElement(tag);a.textContent=text;a.className=cls;return a}
 const badge=(id,size='')=>{let a=el('canvas','',size);scene.thumb(a,pic(id));organStamp(a,id);return a}
 const line=(str,c='')=>{const p=el('p',str,c);content.append(p);return p}
 const button=(text,fn,selected=false,root=actions)=>{let b=el('button',text,selected?'primary':'plaque');root.append(b);return clicks(b,fn)}
 const town=()=>V.zone(s)
 const qNote=(str,warn=false)=>{txt('qnote',str);$('qnote').classList.toggle('bad',warn)}
 const bench=OrganBench({V,L,el,badge,content,show,button,clicks,line,execute,showEntry,title,number,clock})
 const night=NightRoad({el,show,content,line,button,clicks,execute,dismiss,help,home,log,newMap})
 const sym=SymUI({$,log,L,el,show,content,actions,button,clicks,badge,line,dismiss,execute,home,help,lab,album,read:()=>s,refresh})
 function daily(seed=today()){
    const slot=log.data.daily
    sym.daily(seed,slot,()=>slot?.state.seed===seed?resume(slot):start(seed,true,true),resume)
 }
 function release(){held=null;aim=false;trail=[];$('power').classList.remove('aiming')}
 function lab(){
   s=V.trial();base=clone(s);arrive()
 }
 function show(kind,label,head,icon,area=-1){
   release();actMode=kind
   dialog.dataset.kind=kind;content.replaceChildren();actions.replaceChildren()
   txt('qToast','');txt('qKicker',label);txt('qTitle',head)
   const banner=$('qScene')
   banner.hidden=!icon;banner.className=area>=0?'panorama':''
   banner.style.backgroundPosition=(area%2?'right':'left')+' '+(area>=2?'bottom':'top')
   if(icon)scene.thumb(banner.querySelector('canvas'),pic(icon))
   if(!dialog.open)dialog.showModal()
   dialog.scrollTop=0
   requestAnimationFrame(()=>{
     if(!dialog.open||actMode!==kind)return
     let b=actions.querySelector('.primary:enabled')||content.querySelector('button[aria-pressed=true]')||content.querySelector('button')||actions.firstElementChild
     b?.focus({preventScroll:true});dialog.scrollTop=0
     if(kind==='fit'&&s.slot>=0&&dialog.scrollHeight>dialog.clientHeight)dialog.scrollTop=dialog.scrollHeight
   })
 }
 function dismiss(){
   if(dialog.open)dialog.close()
   actMode='';last=performance.now();release()
   document.activeElement?.blur()
 }
 function refresh(){
   const v=log.data.live?.state,w=log.data.short?.state
   document.querySelector('.logo h2').textContent=z('V4.0  ·  屋顶重逢','V4.0  ·  Rooftop Reunion')
   document.title=z('末日异变：进化失控 · 最后的蚁群','Afterglow · The Last Colony')
   $('labStart').querySelector('small').textContent=log.data.book.filter(k=>S.sprite.includes(k)).length+'/12'
   $('dailyStart').textContent=log.data.daily?.state.seed===today()?z('继续每日','Resume day'):z('每日异变','Daily')
   $('wildStart').querySelector('span').textContent=quickCode&&w?.seed!==quickCode?z('同图夜行','Night code'):w?z('继续夜行 ','Resume ')+Math.min(5,w.completed.length+1)+'/5':z('蜗牛夜行','Snail Run')
   $('longRun').querySelector('span').textContent=challenge&&v?.seed!==challenge?z('同图远征','Trip code'):v?z('继续远征 ','Resume ')+number(v.room)+(V.modern(v)?'':' · 1.0'):z('16站远征','16 stops')
   $('start').querySelector('span').textContent=z('橘猫快玩','Cat run')
   $('collection').querySelector('span').textContent=z('异变图鉴','Journal')+' '+log.data.book.length+'/'+Object.keys(L.names).length
 }
 function persist(now=false){if(window.tripOpen&&s&&!s.trial&&!s.ending)log.save(s,base,now)}
 function home(){
   persist(true);dismiss();window.tripOpen=false;screen.hidden=true;$('app').hidden=false;cancelAnimationFrame(anim)
   refresh();$('wildStart').focus({preventScroll:true})
 }
 function share(id){
   const u=new URL(location.href)
   u.search='';u.hash='';u.searchParams.set(s.sym?.rule?'daily':s.trek?.fast?'night':'trip',id)
   const code=location.protocol==='file:'?String(id):u.href
   const reveal=()=>{
     const area=$('qToast');area.replaceChildren()
     area.append(el('span',z('复制地图码或链接','Copy the code or link')))
     const copy=el('input');copy.readOnly=true;copy.value=code;area.append(copy);copy.focus();copy.select()
   }
   if(navigator.clipboard?.writeText)navigator.clipboard.writeText(code).then(()=>txt('qToast',location.protocol==='file:'?z('地图码已复制','Code copied'):z('同图链接已复制，只包含地图码','Route link copied. No save data included.')),reveal)
   else reveal()
 }
 function resetMotion(){
   stack=[];motion={};formKey='';carryTime=0;refreshTimer=0;release()
   hud();draw(performance.now())
 }
 function arrive(){
   dismiss();$('app').hidden=true;screen.hidden=false;window.tripOpen=true
   resetMotion();last=performance.now();cancelAnimationFrame(anim);anim=requestAnimationFrame(loop)
   if(s.phase==='move')briefing()
   else inspect()
 }
 function start(seed,fast=false,isDay=false){
   s=V.ascend(seed,fast,isDay);base=clone(s);log.save(s,base,true);arrive()
 }
 function resume(slot){
   if(!slot)return
   s=clone(slot.state);base=clone(slot.base);arrive()
 }
 function begin(fast=false){
   const slot=fast?log.data.short:log.data.live,code=fast?quickCode:challenge
   if(!slot){start(code||random(),fast);return}
   if(!code||slot.state.seed===code){resume(slot);return}
   newMap(code,fast)
 }
 function newMap(seed,fast=false){
   const slot=fast?log.data.short:log.data.live,prev=slot?.state
   show('route',fast?z('巨兽夜行','Night of Giants'):z('街区远征','Expedition'),z('走哪条路？','Choose a route'),'radio',0)
   if(prev)line(z('仅替换此模式进度，另一模式和图鉴保留。','A new run replaces the current checkpoint. The journal stays.')+' '+place(prev),'caution')
   if(seed===today())line(z('今日路线 · 每天零点换图（北京时间）','Daily route · Changes at midnight in Beijing'),'focus')
   line(z('输入朋友的地图码，就能遇到相同的路线和变异。','Enter a friend’s code to get the same routes and mutations.'))
   let field=el('input');field.inputMode='numeric';field.value=String(seed||random());field.maxLength=10;field.setAttribute('aria-label',z('地图码','Route code'));content.append(field)
   button(z('出发','Depart'),()=>{const id=Number(field.value);if(!/^\d+$/.test(field.value)||!(id>0&&id<=4294967295))txt('qToast',z('请输入 1 至 4294967295 的整数','Enter a whole number from 1 to 4294967295'));else start(id,fast)},true)
   if(prev)button(z('继续原路','Resume run'),()=>resume(slot))
   button(z('返回','Back'),()=>window.tripOpen?inspect():dismiss())
 }
 function gift(n){
   return [z('12 秒护盾','12 s of cover'),z('加时 10 秒','10 extra seconds'),z('两片额外睡莲','two extra lilies')][n]
 }
 function briefing(){
   if(s.phase==='splice'){sym.splice(s);return}
   if(s.field){night.brief(s);return}
   const first=s.room%4===0
   show('brief',number(s.room)+'  /  '+bio(s.room),bench.station(s),['fly','wing','r','bell','shell','cup','c','shell','horn','radio','crystal','bell','wing','radio','fly','awake'][s.room],town())
   const st=[z('小卖部又停电了。橘子守在屋顶，等你把光带回来。','The shop went dark again. Marmalade is waiting on the roof for your light.'),
     z('冷库的门断了电。幸好，你有一栋能搬走的房子。','The cold store gates have no power. Your shell is heavy enough to hold a switch.'),
     z('列车停在昨天，晶矿却还在长。你长出了一根晶簇角。','The last train stopped yesterday. Quartz still grows. So does your new horn.'),
     z('屋顶的天线在呼吸。风里夹着两声熟悉的猫叫。','Antennas hum on the rooftops. Two familiar meows ride the wind.')]
   if(first)line(st[town()],'story')
   bench.briefing(s)
   if(s.gift>=0)line(z('收音机旁的回礼  ·  ','Radio gift  ·  ')+gift(s.gift),'spark')
   line(bench.tip(s),'focus')
   if(s.room===0){
     const pad=el('div','','pair');content.append(pad)
     for(const id of ['spring','cup']){const b=el('div','','mini');b.append(badge(id),el('b',t(id)),el('span',id==='spring'?z('跨水面','Cross water'):z('爬湿管','Grip pipes')));pad.append(b)}
     line(z('方向键移动，数字换形，空格用技能。手机可用下方按键，或直接点地砖。每区四站，共用六分钟。','Arrows move. Number keys change form. Space uses a skill. Tap tiles or controls on mobile. Six minutes per four stops.'))
   }else if(s.trial)line(z('用方向键或点地砖移动。面朝障碍后，按住技能瞄准，松手发动。','Use arrows or tap tiles. Face an obstacle. Hold the skill to aim, release to use.'),'subtle')
   else line(t(s.event)+' · '+t('e_'+s.event),'subtle')
   line(s.trial?z('独立试炼 · 不影响远征','Separate trial · Expedition safe'):z('地图码 ','Route ')+s.seed+'  ·  '+(log.warning?t(log.warning):t('saved')),'smallprint')
   button(s.age?z('继续前进','Resume'):z('出发','Go'),dismiss,true)
   button(z('怎么走','Guide'),help)
   button(z('回首页','Home'),home)
 }
 function showEntry(root,id,mode='journal',information='',fn=null){
   const a=el(fn?'button':'div','',mode+' entry')
   const label=el('div')
   label.append(el('b',t(id)),el('span',information||intro(id)))
   a.append(badge(id),label)
   if(fn)clicks(a,fn)
   root.append(a);return a
 }
 function album(){
   const fromTrip=!!window.tripOpen
   show('album',z('异变图鉴  ·  ','Journal  ·  ')+log.data.book.length+' / '+Object.keys(L.names).length,z('雨夜见闻','Rainy night field notes'))
   const tabs=el('div','','tabs'),list=el('div','','entries');content.append(tabs,list)
   const rows=[[z('形态','Forms'),[...names,'giant','veil','prism']],[z('变异','Traits'),V.traits],[z('失控','Combos'),V.merges.map(a=>a[2])],[z('巨兽','Giants'),M.ids],[z('故事','Tales'),['r','c','porch','caravan','sun',...Object.keys(N.hints)]]]
   function tab(n){
      for(const b of tabs.children)b.classList.toggle('chosen',b===tabs.children[n])
      list.replaceChildren()
      for(const key of rows[n][1]){
        const seen=log.data.book.includes(key),pair=V.merges.find(v=>v[2]===key)
        let tip=N.hints[key]||(M.ids.includes(key)?z('在对应的金色爪印上使用技能','Use the gold paw at this crossing'):null)||(pair?t(pair[0])+' + '+t(pair[1]):({
          bloom:z('同一局集齐四块琥珀','Find 4 amber in one run'),caravan:z('两位伙伴与 6 块琥珀，夜行只需 3 块','Two pals and 6 amber (3 in Night)'),sun:z('收集 12 块琥珀，夜行需 5 块','12 amber (5 in Night)'),porch:z('抵达第四区最后一站','Reach the last rooftop'),
          horn:z('进入晶矿地铁','Reach the metro'),slug:z('在压盘上留壳','Drop your shell on a plate'),wing:z('温室第二站','Second greenhouse stop')})[key])
        const a=showEntry(list,key,'journal',seen?(pair?tip+' · ':'')+intro(key):tip||intro(key))
        if(!seen){a.classList.add('unseen');a.querySelector('b').textContent=n>=2?'???':t(key)+' · '+z('未发现','Unseen')}
      }
   }
   rows.forEach(([name],i)=>button(name,()=>tab(i),false,tabs));tab(0)
   line(z('通关 ','Wins ')+log.data.wins+'  ·  '+z('最高琥珀 ','Best amber ')+log.data.best+'/16','smallprint')
   button(z('返回','Back'),()=>fromTrip?inspect():dismiss(),true)
   if(log.history.length)button(z('最近五局','History'),()=>historyList(album))
   button(z('进化馆','Gallery'),()=>sym.hall())
   if(!fromTrip)button(z('每日异变','Daily'),()=>daily())
   if(!fromTrip)button(z('远征地图码','Trip code'),()=>newMap(challenge))
   if(!fromTrip)button(z('夜行地图码','Night code'),()=>newMap(quickCode,true))
 }
 function help(){
    show('help',place(s),z('蜗牛出门手册','Snail field guide'))
    sym.extra(s)
    if(s.field)night.guide(s)
    else line(bench.tip(s),'focus')
    line(z('点相邻地砖或按方向键移动，朝障碍走一步就是瞄准。换好形态后按技能。蓝圈能到，黄圈表示条件还不够。按 R 或 ↶ 撤一步，时间会继续走。','Move with arrows or tap nearby tiles. Face a gap, pick a form and use the skill. Mint marks a valid landing. R or ↶ undoes a move. Time keeps running.'))
    const list=el('div','','entries');content.append(list)
    const a=[...V.usable(s)]
    if(s.room>=4)a.push('slug')
    if(s.shellType&&s.shellType!=='plain')showEntry(list,s.shellType)
   for(const id of a)showEntry(list,id)
    if(s.field)line(z('踩亮所有灯就能出门。信物和琥珀可选。红圈变暗再走。爪印互动和拾取信物后，不能撤回之前的步数。','Light each beacon to leave. Tokens and amber are optional. Wait for red to darken. Using a paw or finding a token clears Undo.'))
    else line(z('萤火虫送到红花，信标按顺序触碰，漩涡成对相通。红圈会伤壳。琥珀是额外目标。每区六分钟，暂停和选变异时停表。','Return fireflies to flowers. Touch relays in order. Swirls connect. Red pulses hurt. Amber is optional. Six minutes per district. Pause and mutation choices stop the clock.'))
    line(z('按住技能看落点，松开执行。手指滑到按钮外再松开可取消。蓝绿圈能到，黄圈不能到。','Hold Skill to aim, release to use. Slide off to cancel. Mint means reachable. Amber means blocked.'),'subtle')
   if(bench.fork(s))line(bench.advice(s),'focus')
   else if(!s.field||s.event!=='dawn')line(t(s.event)+' · '+t('e_'+s.event),'focus')
    button(z('继续','Continue'),()=>s.phase==='splice'?sym.splice(s):dismiss(),true)
    button(z('回首页','Home'),home)
 }
 function pause(){
   persist(true)
   show('pause',place(s),z('在叶子下歇一会','Under a leaf'),V.animal(s))
   line(countInfo(s)+'  ·  '+clock(s.left),'focus')
   line(s.trial?z('独立试炼 · 不影响远征','Separate trial · Expedition safe'):z('地图码 ','Route ')+s.seed+' · '+(log.warning?t(log.warning):t('saved')),'smallprint')
   if(s.trek)night.summary(s)
   if(s.sym)sym.extra(s)
   const toggle=el('div','','tabs');content.append(toggle)
   for(const [id,label] of [['sound',z('声音','Sound')],['bgm',z('音乐','Music')],['sfx',z('音效','Effects')],['soft',z('轻柔','Soft')]]){
     const read=()=>id==='sound'?$(id).getAttribute('aria-pressed')==='true':$(id).checked
     let b=button(label,()=>{$(id).click();b.classList.toggle('chosen',read());b.setAttribute('aria-pressed',String(read()))},false,toggle)
     b.classList.toggle('chosen',read());b.setAttribute('aria-pressed',String(read()))
   }
   const list=el('div','','entries');content.append(list)
   if(s.shellType&&s.shellType!=='plain')showEntry(list,s.shellType)
   for(const k of [...s.pals,...s.genes])showEntry(list,k)
   for(const [a,b,k] of V.merges)if(V.combo(s,k))showEntry(list,k)
   button(z('继续','Resume'),dismiss,true);button(z('重试本站','Retry stop'),retry)
   if(s.trial){button(z('重新试装','Refit'),lab);button(z('回首页','Home'),home);return}
   button(z('图鉴','Journal'),album);button(z('分享同图','Share route'),()=>share(s.seed))
   if(s.sym?.owned.length)button(z('换基因','Genes'),()=>sym.gear(s))
   if(!s.sym?.rule)button(z('今日路线','Daily route'),()=>newMap(today(),!!s.trek?.fast))
   if(!s.sym?.rule)button(z('另开一局','New route'),()=>newMap(undefined,!!s.trek?.fast))
   button(z('回首页','Home'),home)
 }
 function historyList(back){
   show('history',z('远征记录','Expeditions'),z('最近五次通关','Last five wins'))
   const full=log.history.filter(r=>!r.fast&&Number.isFinite(r.elapsed)&&r.elapsed>0)
   if(full.length){
     const measured=full.map(v=>v.elapsed).sort((a,b)=>a-b),mid=Math.floor(full.length/2)
     const median=(measured[mid]+measured[(full.length-1)>>1])/2
     line(z('16 站远征 · ','16 stops · ')+full.length+z(' 局 · 用时中位数 ',' runs · median ')+clock(median),'focus')
     line(z('按关内时间统计，含重试，暂停和选进化时停表。','Active play includes retries. Pauses and choices stop the clock.'),'smallprint')
   }
   const list=el('div','','entries');content.append(list)
   for(const run of log.history){
     const msg=(run.daily?z('每日 ','Daily '):run.fast?z('夜行 ','Night '):z('远征 ','Trip '))+run.seed+'  ·  '+clock(run.elapsed)+'  ·  '+run.steps+z(' 步',' steps')+'  ·  '+run.amber+(run.fast?'/5':'/16')+(run.marks?' · '+N.counts({trek:{marks:run.marks}}):'')+(run.routes?' · '+run.routes.map(l=>N.seal({lane:l})).join(' / '):'')
     showEntry(list,run.ending,'journal',msg+(run.sym?.length?' · '+run.sym.map(t).join(' / '):'')+(run.genes?' · '+run.genes.map(t).join(' / '):''))
   }
   line(z('用相同的地图码再走一遍，试试少换几次路，或去找漏掉的琥珀。','Replay a code for fewer steps or more amber.'),'subtle')
   button(z('返回','Back'),back,true)
 }
 function retry(){
   const elapsed=s.elapsed,failed=s.status==='lost',deaths=s.deaths+(failed?1:0)
   s=clone(base);s.elapsed=elapsed;s.deaths=deaths
   if(failed)s.left=Math.max(960,s.left)
   base=clone(s);persist(true);dismiss();resetMotion()
   qNote(z('已回到本站入口','Back at the entrance'))
 }
 function inspect(){
   const stamp=place(s)
   if(s.phase==='move'){pause();return}
   if(s.phase==='splice'){sym.splice(s);return}
   if(s.phase==='omen'){sym.omen(s);return}
   if(s.phase==='vault'){sym.vault(s);return}
   const cleared=()=>line((s.completed.at(-1)?.found?z('琥珀入袋','Amber secured'):z('未取得琥珀','Missed amber'))+'  ·  '+countInfo(s),'smallprint')
   if(s.phase==='crossroads')night.fork(s)
   else if(s.phase==='nightfall')night.dawn(s)
   else if(s.phase==='draft')bench.draft(s)
   else if(s.phase==='fit')bench.fit(s)
   else if(s.phase==='trialEnd')bench.finish(s,lab)
   else if(s.phase==='district'){
     show('district',bio(s.room)+'  ✓',z('下一站，','Next · ')+bio(s.room+1),['shell','horn','wing'][town()],town()+1)
     cleared()
     line([z('穿过一扇结了冰的门。压盘的宽度，刚好够放下一只壳。','A frozen door awaits. A plate just fits your shell.'),z('脚下是废弃的月台。一根粉色的角从壳里冒出来了。','An abandoned platform below. A pink horn sprouts.'),z('夕阳下，橘子伸了个懒腰。最后几盏灯就靠你了。','Marmalade stretches in the sunset. Just a few lights left.')][town()],'story')
     line(z('形态与变异保留，计时恢复到六分钟。','Keep your mutations. The timer resets to six minutes.'))
     if(V.modern(s)){
       button(z('挑一副新壳','Choose a shell'),()=>bench.shells(s),true)
       button(z('用普通壳出发','Use plain shell'),()=>execute('next')).dataset.choose='next'
     }else button(z('继续远征','Continue'),()=>execute('next'),true)
   }else if(s.phase==='event'){
     show('event',stamp,z('收音机里有人','A voice on the radio'),'radio',town())
     line([z('“能帮忙拨一下发条吗？”','“Can you wind the clock for me?”'),z('“楼上的风扇坏了，能匀我一点时间吗？”','“My fan is broken. Got a moment to spare?”'),z('“一丁点花粉，就能补好你的壳。”','“A pinch of pollen will mend that shell.”')][s.stranger],'story')
     line([z('多 20 秒和短暂保护，本站的孢子会更活跃。','Gain 20 seconds and brief cover. Longer spore pulses.'),z('用 5 秒换本站持续顺风。','Trade 5 seconds for permanent gusts this stop.'),z('恢复到至少三颗心，增加两片叶子。本站弹簧腿多跳一格。','Restore up to three hearts and two leaves. Leap one tile farther here.')][s.stranger],'focus')
     if(s.room<15)line(z('帮忙后，下一站会收到','Help to receive ')+gift(s.stranger)+z('。',' at the next stop.'),'subtle')
     button(z('帮忙','Help'),()=>execute('deal'),true)
     button(z('挥手道别','Pass'),()=>execute('skip'))
   }else if(s.phase==='failed'){
     show('failed',stamp,s.reason==='dark'?z('夜色追上了你','Night fell'):z('壳裂了一道缝','Cracked shell'),'slug',town())
     line(s.reason==='dark'?z('重试本站至少有两分钟。光露能加时，琥珀可以绕过。','Retry with at least two minutes. Look for dew or skip some amber.'):z('等红圈变暗紫再走。受伤后有三秒保护。','Cross when pulses turn purple. Each hit gives three seconds of cover.'),'focus')
     line(bench.tip(s))
     button(z('重试本站','Retry'),retry,true)
     if(s.trial)button(z('重新试装','Refit'),lab)
   }else if(s.phase==='ending'){
     show('ending',stamp+'  ✓',z('最后一点光，留给谁？','Where will your light go?'),'awake',3)
     cleared()
     const list=el('div','','entries');content.append(list)
     const fast=!!s.trek?.fast
     const hints={...N.hints,porch:z('点亮小卖部门前的灯','Light the porch'),caravan:fast?z('带两位伙伴和三块琥珀回家','Two pals and 3 amber'):z('带两位伙伴和六块琥珀回家','Bring two pals and 6 amber home'),sun:fast?z('收集全部五块琥珀','Collect all 5 amber'):z('把十二块琥珀种上屋顶','Plant 12 amber on the roof')}
     list.before(el('p',N.counts(s),'incoming'))
     const endings=V.endings(s)
     for(const k of Object.keys(hints).sort((a,b)=>Number(endings.includes(b))-Number(endings.includes(a)))){
       const ok=V.endings(s).includes(k)
       const row=showEntry(list,k,'pickGene',hints[k],ok?()=>execute(k):null)
       if(ok)row.dataset.end=k
       if(!ok){row.classList.add('unseen');row.querySelector('b').textContent=z('未达成','Locked')}
     }
   }else if(s.ending){
     show('result',s.trek?.fast?z('夜行完成  ·  5 / 5','Night complete  ·  5 / 5'):z('远征完成  ·  16 / 16','Journey complete  ·  16 / 16'),t(s.ending),s.ending,3)
     line(intro(s.ending),'story')
     line(N.counts(s)+'  ·  '+N.report(s),'smallprint')
     line(countInfo(s)+'  ·  '+clock(s.elapsed)+'  ·  '+s.deaths+z(' 次失败',' losses'),'focus')
     if(s.sym)sym.summary(s)
     night.compare(s)
     const combos=V.merges.filter(v=>V.combo(s,v[2])).map(v=>t(v[2]))
     if(combos.length)line(z('失控组合  ·  ','Combos  ·  ')+combos.join(' / '),'subtle')
     line(z('地图码 ','Route ')+s.seed+'  ·  '+z('图鉴 ','Journal ')+log.data.book.length+'/'+Object.keys(L.names).length,'smallprint')
     if(!s.sym?.rule)button(z('随机新局','New route'),()=>start(random(),s.trek.fast),true)
     button(z('再走同图','Replay'),()=>start(s.seed,s.trek.fast,!!s.sym?.rule),!!s.sym?.rule)
     button(z('分享同图','Share route'),()=>share(s.seed))
     button(z('最近五局','History'),()=>historyList(inspect))
   }
   button(z('回首页','Home'),home)
 }
 function undo(){
   release()
   if(!stack.length||s.phase!=='move'||s.field?.warn)return
   const prev=stack.pop()
   // A second chance to route, without reclaiming spent time or banking a dew twice.
   prev.age=s.age;prev.elapsed=s.elapsed;prev.left=Math.max(1,Math.min(s.left,prev.left))
   prev.shield=Math.min(prev.shield,s.shield);prev.shieldUsed=s.shieldUsed;prev.rewinds=s.rewinds+1
   if(s.sym){
     for(const k of ['timer','nap','slow','hits'])prev.sym[k]=s.sym[k]
     prev.sym.seen=s.sym.seen.slice()
     if(s.sym.job)prev.sym.job=clone(s.sym.job)
   }
   s=prev;s.fx='rewind';s.note='undo';s.noteAt=s.age;motion={}
   audio.tone(405,.16,.044,0,200)
   persist();hud();draw(performance.now())
 }
 function execute(id){
   if(!window.tripOpen||!V.actions(s).includes(id))return
   const oldPhase=s.phase
   const fitting=['fit','draft'].includes(oldPhase)
   if(oldPhase!=='move'&&!fitting)dismiss()
   const old=clone(s),prev=V.preview(s),now=performance.now()
   V.step(s,id)
   if(oldPhase==='splice'&&s.phase==='move'){
     base=clone(s);persist(true);resetMotion()
     if(id==='inherit'){audio.tone(392,.15,.043);audio.tone(554,.19,.044,.078);audio.tone(932,.23,.047,.172)}
   }
   if(s.room!==old.room||oldPhase==='crossroads'&&['move','splice'].includes(s.phase)){
     base=clone(s);persist(true);resetMotion()
     if(s.change||s.shellType!=='plain'){
       audio.tone(392,.14,.05);audio.tone(587,.16,.055,.085);audio.tone(s.change?.gain.length?988:784,.31,.045,.17)
     }
     briefing();return
   }
   if(fitting&&s.phase==='fit')audio.tone(s.slot<0?470:620,.095,.032)
   if(s.phase==='move'&&oldPhase==='move'){
     if(old.steps!==s.steps||old.dir!==s.dir||old.form!==s.form||old.shell!==s.shell||s.breaks!==old.breaks||s.petals!==old.petals||s.lamps!==old.lamps){
       stack.push(old);if(stack.length>48)stack.shift()
     }
   }else stack=[]
   const changed=s.sym&&(['ability','listen','neutral',...S.bases].includes(id)||s.sym?.job?.state!==old.sym?.job?.state)
   const sealed=changed||s.field&&old.field&&((id==='skill'&&old.map[old.pos]==='G'&&prev.ok)||s.field.grabbed!==old.field.grabbed)
   if(sealed)stack=[]
   if(old.effect!==s.effect){
     const kind=id==='skill'&&['glide','leap','tongue','ride'].includes(prev.kind)?prev.kind:s.fx
     const leap=['glide','leap','tongue','ride','swim','pounce'].includes(kind)
     const burst=!['walk','face','no','slide'].includes(s.fx)
     motion={from:s.fx==='warp'?s.pos:old.pos,since:now,ms:kind==='ride'||kind==='swim'?660:kind==='tongue'||kind==='pounce'?480:leap?Math.min(345,175+28*V.distance(old.pos,s.pos)):119,kind,
       flip:s.dir===3?true:s.dir===1?false:motion.flip,burst:burst?now:motion.burst}
     const sounds={tongueGrab:755,news:714,burstGene:650,pounce:390,swim:373,reward:1077,green:911,double:462,whistle:920,ring:1200,roll:348,stamp:1010,garden:777,raven:313,parcel:875,grow:615,amber:1050,firefly:818,relay:987,home:760,no:147,smash:285,hurt:138,shell:327,walk:236,face:184,plant:733,slide:395,dew:705,warp:480}
     const n=sounds[s.fx]||466
     if(leap)audio.tone(274,.19,.04,0,kind==='glide'?894:570)
     audio.tone(n,burst?.14:.062,burst?.046:.018,0,n*(s.fx==='hurt'?.5:1.2))
     if(burst&&s.fx!=='hurt')audio.tone(n*1.5,.15,.035,.088)
   }
   if(s.status==='won'){audio.end(true);if(!s.trial)window.dispatchEvent(new Event('snailwon'))}
   if(s.status==='lost')audio.end(false)
   if(V.ids.includes(id)&&(old.pos===s.pos||s.map[s.pos]==='a'||s.map[s.pos]==='b'||s.fx==='warp'))held=null
   if(changed||s.field&&(s.map[s.pos]==='G'||old.map[s.pos]==='Q'||sealed))release()
   if(old.hp>s.hp||oldPhase!=='move'||s.phase!=='move')release()
   log.save(s,base,sealed||oldPhase!=='move'||s.phase!=='move')
   hud();draw(now)
   if(s.phase!=='move')inspect()
 }
 function hud(){
   sym.hud(s)
   const ready=V.unlocked(s),wind=V.cycle(s),power=V.aimAt(s),forms=V.usable(s)
   const fast=!!s.trek?.fast,stage=fast?s.field.z:s.room%4
   txt('region',fast?(s.sym?.rule?z('每日 ','Day '):z('夜行 ','Night '))+(stage+1)+'/5':bio(s.room)+'  '+number(s.room))
   txt('tripLife','♥'.repeat(s.hp)+'♡'.repeat(Math.max(0,V.maxHP(s)-s.hp)))
   txt('remains',clock(s.left))
   $('remains').classList.toggle('urgent',s.left<=240)
   txt('pieces',String(s.amber+Number(s.found)))
   if($('ticks').dataset.room!==s.room+'-'+fast){
     $('ticks').dataset.room=s.room+'-'+fast;$('ticks').replaceChildren()
     for(let i=0;i<(fast?5:4);i++)$('ticks').append(el('i','',i<stage?'done':i===stage?'here':''))
   }
   const todo=[]
   if(s.flyGoal)todo.push(z('送萤火','Rescue ')+s.drop+'/'+s.flyGoal+(s.carry?' (+'+s.carry+')':''))
   if(s.lampGoal)todo.push(z('点灯','Relay ')+s.lamps+'/'+s.lampGoal)
   txt('qtarget',ready?(s.field?z('去发光的门','Go to the gate'):s.room===15?z('去找橘子','Find Marmalade'):z('出口已开，去亮着的门','Go to the glowing gate')):todo.join('  ·  '))
   const risk=bench.fork(s)?!V.protectedSpore(s):wind.pulse&&s.map.includes('!')
   txt('qweather',s.field?N.status(s):bench.fork(s)?risk?z('红圈常亮','Red path'):z('孢子免疫','Immune'):risk?z('红圈危险','Red alert'):s.room===0?t(s.event):t(s.event)+' · '+(wind.breeze?z('顺风','Gust'):(wind.gust?z('风','Gust '):z('静','Calm '))+Math.ceil(wind.left/8)+'s'))
   $('qweather').classList.toggle('bad',s.field?!!s.field.warn:risk)
   const k=[s.room,S.idOf(s)||window.bondLook,forms.join('/'),s.form,V.animal(s),s.petals].join(',')
   if(k!==formKey){
     formKey=k
     scene.thumb($('traveller'),S.idOf(s)||window.bondLook||V.animal(s))
     const list=$('qForms');list.replaceChildren()
     for(const [i,f] of forms.entries()){
       const b=el('button','','plaque');b.dataset.form=f
       b.setAttribute('aria-pressed',String(V.animal(s)===f));b.title=intro(f)
       b.append(badge(f),el('span',t(f)+(f==='bloom'?' '+s.petals:'')),el('kbd',String(i+1)))
       clicks(b,()=>{release();execute(f);b.blur()});list.append(b)
     }
   }
   $('undo').disabled=stack.length===0||!!s.field?.warn
   const b=$('power').querySelector('b'),name=power.ok?t(power.kind):z('技能','Skill')
   if(b.textContent!==name)b.textContent=name
   $('power').classList.toggle('waiting',!power.ok)
   const note=s.note&&s.age-s.noteAt<=24?s.note:''
   if(s.field?.warn)qNote(t('tailWarn'),true)
   else if(aim&&power.danger)qNote(z('落点有孢子，松手会踏入红圈','Spores at landing. Release to step in.'),true)
   else if(aim&&power.slides)qNote(z('冰面会滑到标记处，吸盘足可停住','Slide to marker. Suckers grip ice.'))
   else if(aim&&power.warps)qNote(z('落在漩涡，从另一端出来','The hatch leads to the marked exit.'))
   else if(aim)qNote(power.ok?z('松开发动  ·  ','Release  ·  ')+t(power.kind)+(power.kind==='glide'||power.kind==='leap'?'  × '+(V.distance(s.pos,power.to)-1):''):t(power.kind),!power.ok)
   else if(s.sym&&note==='bodyOn')qNote(t(S.idOf(s)||s.sym.active)+' · '+z('点绿色按钮或按 E 发动','Use green button or E'))
   else if(note&&note.startsWith('on.'))qNote(N.prompt(s))
   else if(note&&note.startsWith('form.'))qNote(s.form==='wing'?z('膜翼可跨 ','Wing range ')+V.range(s)+z(' 格水面',' tiles')+(s.carry?' · '+z('乘客 ','Passengers ')+s.carry:''):intro(note.slice(5)))
   else if(note&&['leap','glide','smash','plant','cling','drop','recall','sonar'].includes(note))qNote(z('按技能','Use skill')+'  ·  '+t(note))
   else if(note)qNote(t(note),note==='hurt')
   else if(s.field&&s.map[s.pos]==='G')qNote(N.prompt(s))
   else if(s.map[s.pos]==='X'&&!V.protectedSpore(s))qNote(z('快离开红圈，护盾只能维持三秒','Get off red. Cover only lasts 3 s.'),true)
   else if(power.ok&&power.kind!=='step')qNote(z('按技能','Use skill')+'  ·  '+t(power.kind))
   else if(bench.fork(s)&&!s.lamps&&!s.route)qNote(bench.advice(s))
   else if(!power.ok&&!['void','turn'].includes(power.kind))qNote(t(power.kind))
   else if(ready)qNote(s.found?z('带着琥珀去出口','Carry the amber to the exit'):z('出口亮了。琥珀可拿可不拿。','The gate is open. Amber is optional.'))
   else if(s.carry)qNote(t('aboard'))
   else qNote(bench.tip(s))
   $('terrain').setAttribute('aria-label',place(s)+' · '+$('qtarget').textContent)
 }
 const draw=now=>scene.render(s,now,motion,aim,trail)
 function loop(now){
   if(!window.tripOpen)return
   anim=requestAnimationFrame(loop)
   const dt=Math.min(500,Math.max(0,now-last));last=now
   if(dialog.open||document.hidden||s.phase!=='move')return
   audio.score(s)
   carryTime+=dt
   while(carryTime>=125){
     carryTime-=125;const hp=s.hp,tail=s.field?.tail,here=s.pos,job=s.sym?.job?.state;V.step(s,'wait')
     if(job!==s.sym?.job?.state){stack=[];persist(true);audio.tone(676,.11,.031)}
     if(tail!==s.field?.tail){
       release();stack=[];motion={from:here,kind:s.fx,since:now,burst:now,ms:275}
       audio.tone(334,.21,.05,0,s.pos===here?631:141);persist(true)
     }
     if(hp>s.hp){audio.tone(196,.22,.07,0,72);motion={...motion,kind:'hurt',burst:now};release()}
     if(s.phase==='failed'){
       log.save(s,base,true);audio.end(false);hud();draw(now);inspect();return
     }
     if(++refreshTimer>=24){refreshTimer=0;persist(true)}
     hud()
   }
   if(now>=due){
     if(held){due=now+166*S.pace(s,V.ids.indexOf(held.id)!==s.dir);execute(held.id)}
     else if(trail.length){
       const to=trail.shift(),d=V.ids.findIndex((id,i)=>V.at(s.pos,i)===to)
       if(d>=0&&V.ground(s,s.map[to])){due=now+153*S.pace(s,d!==s.dir);execute(V.ids[d])}
       if(s.pos!==to)trail=[]
     }
   }
   if(!dialog.open)draw(now)
 }
 function beginHold(id,source){
   if(dialog.open||s.phase!=='move')return
   release();audio.unlock()
   if(id==='skill'){
     aim={source};$('power').classList.add('aiming');hud();draw(performance.now());return
   }
   held={id,source};due=performance.now()+314
   execute(id)
 }
 function letGo(source,cancel=false){
   if(held?.source===source)held=null
   if(aim?.source!==source)return
   release()
   if(!window.tripOpen||dialog.open)return
   if(!cancel)execute('skill')
   else hud()
 }
 // Only plan across safe, ordinary tiles. Ice, hazards and hatches need explicit choices.
 function route(dest){
   const open=[s.pos],prev=new Map([[s.pos,-1]])
   for(const here of open){
     if(here===dest)break
     for(let d=0;d<4;d++){
       const p=V.at(here,d),c=s.map[p]
       if(prev.has(p)||!V.ground(s,c)||p!==dest&&('!iO?EGQ'.includes(c)||c==='X'&&!V.protectedSpore(s)))continue
       prev.set(p,here);open.push(p)
     }
   }
   if(!prev.has(dest))return []
   const path=[]
   for(let p=dest;p!==s.pos;p=prev.get(p))path.unshift(p)
   return path
 }
 function tap(e){
   if(dialog.open||s.phase!=='move')return
   audio.unlock();release()
   const dest=scene.hit(e)
   if(dest<0)return
   const a=V.aimAt(s)
   if(a.ok&&(a.to===dest||a.landing===dest)&&a.kind!=='step'){execute('skill');return}
   if(dest===s.pos)return
   const d=V.ids.findIndex((id,j)=>V.at(s.pos,j)===dest)
   if(d>=0){execute(V.ids[d]);return}
   const line=V.ids.findIndex((id,i)=>{
     let p=V.at(s.pos,i)
     if(s.map[p]!=='_')return false
     while(s.map[p]==='_'){if(p===dest)return true;p=V.at(p,i)}
     return p===dest
   })
   if(line>=0){execute(V.ids[line]);return}
   trail=route(dest);due=0
   if(!trail.length){s.note='turn';s.noteAt=s.age;hud()}
 }
 await Promise.all(Object.entries(art).map(async([name,id])=>{
   const img=files[name]=new Image()
   img.src='assets/gen/'+id+'.png'
   if(name!=='zones')await img.decode()
 }))
 scene=Overpass($('terrain'),$('district'),files)
 scene.thumb($('albumIcon'),'bloom')
 scene.thumb($('labIcon'),'skyPair')
 scene.thumb($('wildIcon'),'slinger')
 $('labStart').querySelector('span').textContent=z('进化馆','Gallery')
 clicks($('labStart'),()=>sym.hall())
 clicks($('dailyStart'),()=>daily())
 clicks($('where'),()=>{if(s?.sym&&!dialog.open){release();sym.gear(s)}})
 clicks($('news'),()=>{if(s?.sym&&!dialog.open){release();sym.signal(s);$('news').blur()}})
 clicks($('abilityKey'),()=>{if(s?.sym&&!dialog.open){release();execute('ability');$('abilityKey').blur()}})
 clicks($('wildStart'),()=>begin(true));clicks($('longRun'),()=>begin(false));clicks($('collection'),album)
 clicks($('qPause'),pause);clicks($('guide'),help);clicks($('undo'),undo)
 $('undo').setAttribute('aria-label',z('撤一步','Undo'))
 $('guide').setAttribute('aria-label',z('玩法','Guide'))
 $('power').querySelector('kbd').textContent=z('空格','Space')
 $('terrain').onclick=tap
 for(const el of screen.querySelectorAll('[data-move]')){
   const id=el.dataset.move
   if(id!=='skill')el.setAttribute('aria-label',z(['上','右','下','左'][V.ids.indexOf(id)],id))
   el.onpointerdown=e=>{
     if(e.button!==0)return
     e.preventDefault();el.setPointerCapture(e.pointerId);beginHold(id,e.pointerId)
   }
   el.onpointerup=e=>{
     const r=el.getBoundingClientRect()
     letGo(e.pointerId,e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
   }
   for(const evt of ['lostpointercapture','pointercancel'])el.addEventListener(evt,e=>letGo(e.pointerId,true))
   el.onclick=e=>{if(e.detail===0){release();execute(id)}}
 }
 dialog.oncancel=e=>{
   e.preventDefault()
   if(actMode==='help'&&s.phase==='splice')sym.splice(s)
   else if(['pause','help','brief','genome','forecast','calendar'].includes(actMode))dismiss()
   else if(actMode==='gallery'){if(window.tripOpen)album();else{dismiss();refresh()}}
   else if(actMode==='omen')execute('decline')
   else if(actMode==='vault')execute('quitCave')
   else if(actMode==='history')window.tripOpen?inspect():album()
   else if(['route','album'].includes(actMode))window.tripOpen?inspect():dismiss()
   else if(actMode==='fit')execute('back')
   else if(actMode==='shells')inspect()
   else if(['result','trialEnd'].includes(actMode))home()
 }
 const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Space:'skill'}
 document.addEventListener('keydown',e=>{
   if(!window.tripOpen||e.altKey||e.ctrlKey||e.metaKey)return
   const n=Number(e.key)-1
   if(dialog.open){
     if(!e.repeat&&actMode==='vault'&&V.ids.includes(keys[e.code])){e.preventDefault();execute(keys[e.code]);return}
     if(!e.repeat&&actMode==='draft'&&(n===0||n===1)){e.preventDefault();execute('gene'+n)}
     if(!e.repeat&&actMode==='fit'&&n>=0&&n<V.CAP){e.preventDefault();execute('slot'+n)}
     if(!e.repeat&&e.code==='KeyP'&&actMode==='pause'){e.preventDefault();dismiss()}
     return
   }
   const code=e.code,id=keys[code],form=V.usable(s)[n]
   if(s.sym&&['KeyE','KeyF','KeyG'].includes(code)){
     e.preventDefault();if(e.repeat)return
     release()
     if(code==='KeyE')execute('ability')
     if(code==='KeyF')sym.signal(s)
     if(code==='KeyG')sym.gear(s)
     return
   }
   if(!id&&!form&&!['Escape','KeyP','KeyR','KeyH'].includes(code))return
   if(code==='Space'&&e.target.matches('button:focus-visible'))return
   e.preventDefault()
   if(e.repeat)return
   if(id)beginHold(id,code)
   else if(form){release();execute(form)}
   else if(code==='KeyR')undo()
   else if(code==='KeyH')help()
   else pause()
 })
 document.addEventListener('keyup',e=>letGo(e.code))
 addEventListener('blur',release)
 addEventListener('pagehide',()=>persist(true))
 document.addEventListener('visibilitychange',()=>{
   if(!document.hidden||!window.tripOpen)return
   if(!dialog.open&&s.phase==='move')pause()
   else persist(true)
 })
 refresh();$('dailyStart').disabled=$('wildStart').disabled=$('longRun').disabled=$('collection').disabled=$('labStart').disabled=false
 if(dailyCode)daily(dailyCode)
 else if(quickCode)begin(true)
 else if(params.get('trial')==='1'&&!challenge)lab()
}
