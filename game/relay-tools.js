// Local preferences and an opt-in phone check. No gameplay commands or network writes.
window.RelayTools=function({$,el,z,audio,icon,refresh}){
 const dlg=$('tPrefs'),main=$('prefsBody'),key='afterglow:controls:1'
 const defaults={tPass:'KeyE',tThink:'KeyH',tCombo:'KeyC',tStar:'KeyR',tPause:'KeyP',tUndo:'KeyZ',cursor:'KeyG',
   up:'KeyW',right:'KeyD',down:'KeyS',left:'KeyA',hero0:'Digit1',hero1:'Digit2',hero2:'Digit3',hero3:'Digit4'}
 const labels=z(['传种 / 进门','提示','合技','奇遇','暂停','撤回','选格','向上','向右','向下','向左','蜗牛','壁虎','小蚁','小强'],
   ['Pass / enter','Hint','Duo','Visitor','Pause','Undo','Cursor','Up','Right','Down','Left','Snail','Gecko','Ant','Roach'])
 const prefs={mirror:false,confirm:false,guide:false,contrast:false}
 const valid=code=>/^(Key[A-Z]|Digit[0-9])$/.test(code)
 let keys={...defaults},pending='',page='',fromTitle=false,probe=null
 try{
   const saved=JSON.parse(localStorage.getItem(key))
   if(saved){
     for(const k in prefs)if(typeof saved[k]==='boolean')prefs[k]=saved[k]
     const entries=Object.keys(defaults).map(k=>saved.keys?.[k])
     if(entries.every(valid)&&new Set(entries).size===entries.length)
       for(const k in defaults)keys[k]=saved.keys[k]
   }
 }catch{}
 const label=id=>keys[id].replace(/Key|Digit/,'')
 const action=code=>({ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'})[code]||Object.keys(keys).find(k=>keys[k]===code)
 function sync(write){
   for(const k of ['mirror','contrast'])$('relay').dataset[k]=prefs[k]
   if(write)try{localStorage.setItem(key,JSON.stringify({...prefs,keys}))}catch{}
   for(const id of ['tPass','tPause','tCombo','tStar','tThink','tUndo'])$(id).setAttribute('aria-keyshortcuts',label(id))
 }
 sync(false)
 function button(id,text,fn,cls='plaque'){
   const b=el('button',text,cls);b.dataset.pref=id
   b.onclick=()=>{audio.unlock();fn(b)}
   return b
 }
 function title(k,name){
   pending='';page=k;probe=null;dlg.dataset.section=k
   $('prefsTitle').textContent=name;main.replaceChildren()
   if(!dlg.open)dlg.showModal()
   $('prefsTitle').focus({preventScroll:true})
   dlg.scrollTop=0
 }
 function toggle(id,name,on,fn){
   const b=button(id,name,self=>{
     on=!on;self.setAttribute('aria-pressed',String(on));fn(on)
   },'toggle')
   b.setAttribute('aria-pressed',String(on))
   main.append(b)
 }
 function panel(){
   title('options',z('声音与操作','Sound & controls'))
   const mix=audio.mix(),sliders=el('div','','mixSliders')
   toggle('mute',z('开启声音','Sound on'),mix.active,v=>{audio.adjust('active',v);if(v){audio.unlock();audio.tone(620)}})
   for(const [id,name] of [['master',z('总音量','Master')],['music',z('音乐','Music')],['effects',z('音效','Effects')]]){
     const row=el('label',name),bar=el('input'),value=el('output',mix[id]+'%')
     bar.type='range';bar.min=0;bar.max=100;bar.step=1;bar.value=mix[id];bar.id='level-'+id
     bar.setAttribute('aria-label',name)
     bar.oninput=()=>{value.textContent=bar.value+'%';audio.adjust(id,+bar.value)}
     bar.onchange=()=>{audio.unlock();if(id==='music'&&+bar.value)audio.sample();else if(id!=='music')audio.tone(730)}
     row.append(bar,value);sliders.append(row)
   }
   main.append(sliders)
   toggle('quiet',z('轻柔声音','Soft sound'),mix.quiet,v=>audio.adjust('quiet',v))
   toggle('soft',z('减少动态','Low motion'),mix.soft,v=>audio.adjust('soft',v))
   toggle('mirror',z('左手操作','Left-handed'),prefs.mirror,v=>{prefs.mirror=v;sync(true)})
   toggle('confirm',z('点两次再走','Double tap to walk'),prefs.confirm,v=>{prefs.confirm=v;sync(true)})
   toggle('contrast',z('地图高对比','High contrast'),prefs.contrast,v=>{prefs.contrast=v;sync(true)})
   toggle('guide',z('每站自动开提示','Hint at each stop'),prefs.guide,v=>{prefs.guide=v;sync(true)})
   main.append(el('p',z('按住地图看路线，滑出地图可取消。左手模式会把传种键移到左边。','Hold a tile to preview, release outside to cancel. Left-handed mode moves Pass to the left.')))
   const row=el('div','','prefRow')
   row.append(button('keys',z('按键设置','Keys'),bindings),button('device',z('手机自检','Check device'),device))
   main.append(row,button('done',z('完成','Done'),close,'primary'))
 }
 function bindings(){
   title('keys',z('按键设置','Key bindings'))
   const info=el('p',z('选一个操作，再按字母或数字键。方向键始终可走。','Choose an action and press a letter or digit. Arrows always work.'))
   info.id='keyInfo';info.setAttribute('role','status')
   const list=el('div','','keyList')
   Object.keys(keys).forEach((id,i)=>{
     const b=button(id,labels[i],()=>{
       pending=id
       for(const other of list.children)other.setAttribute('aria-pressed',String(other===b))
       info.textContent=labels[i]+z(' · 等待按键，Esc 取消',' · Press a key, Esc cancels')
     })
     b.append(el('kbd',label(id)));list.append(b)
   })
   main.append(info,list,button('default',z('恢复默认按键','Reset keys'),()=>{keys={...defaults};sync(true);bindings()}),
     button('back',z('返回设置','Back'),panel,'primary'))
 }
 function device(){
   title('device',z('手机自检','Device check'))
   const readout=el('p','','probeReadout'),touch=el('div','','testTouch'),feedback=el('p','','probeText')
   feedback.setAttribute('role','status')
   const hits=new Set(),orientations=new Set(),seen=new Set()
   let resumed=false,hidden=false,reported=z('未确认','Unconfirmed'),painted=false,saved=false,played=false
   try{
     const k='afterglow:temp:'+Date.now()
     localStorage.setItem(k,'test');saved=localStorage.getItem(k)==='test';localStorage.removeItem(k)
   }catch{}
   try{
     const c=el('canvas'),ctx=c.getContext('2d');ctx.fillStyle='#50bbff';ctx.fillRect(0,0,10,10)
     painted=ctx.getImageData(1,1,1,1).data[0]===80
   }catch{}
   const summary=el('div','','checks')
   const check=(k,v)=>k+' '+v
   const yes=v=>v?z('通过','OK'):z('不可用','Unavailable')
   const pendingTest=v=>v?z('通过','OK'):z('待测','Pending')
   function update(){
     const landscape=innerWidth>innerHeight
     orientations.add(landscape)
     readout.textContent='V5.0 · '+innerWidth+' × '+innerHeight+' · '+(landscape?z('横屏','Landscape'):z('竖屏','Portrait'))
     summary.replaceChildren(...[
       check(z('画布','Canvas'),yes(painted)),check(z('本地读写','Storage'),yes(saved)),
       check(z('落点','Targets'),hits.size+'/5'),check(z('旋转','Rotate'),pendingTest(orientations.size===2)),
       check(z('切回前台','Resume'),pendingTest(resumed)),check(z('声音','Sound'),reported)
     ].map(t=>el('span',t)))
   }
   probe={resize:update,visibility:()=>{
     if(document.hidden)hidden=true
     else if(hidden)resumed=true
     update()
   }}
   for(let i=0;i<5;i++){
     const t=button('target'+i,String(i+1),b=>{
       hits.add(i);b.setAttribute('aria-pressed','true');b.textContent='✓';b.classList.add('hit');update()
     },'probeTarget')
     t.setAttribute('aria-label',z('落点 ','Target ')+(i+1))
     t.addEventListener('pointerdown',e=>seen.add(e.pointerType))
     touch.append(t)
   }
   const sample=el('div','','prefRow')
   sample.append(button('listen',z('播放三声','Play 3 notes'),()=>{
     const m=audio.mix()
     if(!m.active||!m.effects||!m.master){
       feedback.textContent=z('声音已关，请在设置中开启声音和音效。','Sound is off. Enable sound and effects in settings.');return
     }
     if(audio.status()==='idle'||audio.status()==='closed'){
       reported=z('不可用','Unavailable');update()
       feedback.textContent=z('浏览器未能启动音频，仍可静音游玩。','Audio unavailable. You can still play silently.');return
     }
     played=true;audio.cue('test')
     feedback.textContent=z('听到三声后点「听到了」，或记录无声。','Mark whether you heard the notes.')
   }),button('heard',z('听到了','Heard'),()=>{if(played){reported=z('听到','Heard');update()}}),
   button('silent',z('无声','Silent'),()=>{reported=z('无声','Silent');update()}))
   const row=el('div','','prefRow')
   row.append(button('report',z('查看结果','Results'),()=>{
     const t=el('textarea')
     t.readOnly=true;t.rows=5;t.setAttribute('aria-label',z('自检结果','Check results'))
     t.value=[readout.textContent,...Array.from(summary.children,b=>b.textContent),Array.from(seen).join(' ')].join('\n')
     feedback.replaceChildren(t);t.select()
   }),button('back',z('返回设置','Settings'),panel))
   main.append(readout,el('p',z('点亮五个落点，旋转屏幕，再切到后台并返回。检查在本机完成，不发送任何结果。','Tap five targets, rotate, then switch away and back. Results stay on this device.')),touch,summary,sample,feedback,row,
     button('done',fromTitle?z('去首页','Title'):z('返回游戏菜单','Return to menu'),close,'primary'))
   update()
 }
 function open(fromHome=false,check=false){fromTitle=fromHome;probe=null;check?device():panel()}
 function close(){dlg.close();pending='';probe=null;refresh()}
 dlg.oncancel=e=>{e.preventDefault();if(page==='options')close();else panel()}
 dlg.addEventListener('keydown',e=>{
   e.stopPropagation()
   if(!pending||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
   if(e.code==='Escape'){e.preventDefault();bindings();return}
   if(!valid(e.code))return
   e.preventDefault()
   const other=action(e.code)
   if(other&&other!==pending){
     $('keyInfo').textContent=z('已用于','Already used for ')+labels[Object.keys(keys).indexOf(other)]+z('，请换一个键。','. Try another key.');return
   }
   const id=pending;keys[id]=e.code;sync(true);bindings()
   main.querySelector('[data-pref="'+id+'"]').focus()
 })
 window.addEventListener('resize',()=>{if(dlg.open&&page==='device')probe?.resize()})
 document.addEventListener('visibilitychange',()=>{if(dlg.open&&page==='device')probe?.visibility()})
 return {open,prefs,action,label}
}
