// Tiny pixel badges for the six-slot rack. Work on a 28-unit grid so motifs remain
// distinguishable even when collapsed to 32 CSS pixels.
window.organStamp=function(canvas,id){
 const art=['heart','moon','magnet','tank','clock','shade','feather','coil','sail']
 if(!art.includes(id))return
 const p=canvas.getContext('2d')
 p.clearRect(0,0,112,112);p.save();p.scale(4,4)
 const ink='#13152e',white='#fffacd',red='#ff5169',pink='#ffb69f',blue='#1686a1',mint='#6df4d0',aqua='#bdffef',gold='#ffc754',rust='#c96434'
 const box=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)}
 const disk=(x,y,r,c)=>{for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));box(x-w,y+j,w*2+1,1,c)}}
 const star=(x,y,c)=>{box(x-2,y,5,1,c);box(x,y-2,1,5,c)}
 if(id==='heart'){
   const spans=[0,0,0,0,0,3,5,6,7,7,7,7,6,6,5,5,4,4,3,3,2,2,1]
   for(let layer=1;layer>=0;layer--)for(let y=5;y<spans.length;y++){
     const half=y<12?5:y<14?4:y<16?3:y<18?2:y<20?1:0
     for(const s of [-1,1])box(14+s*half-spans[y]-layer,y-layer,spans[y]*2+1+2*layer,1+layer*2,layer?ink:y<8?pink:y<15?red:'#bc2659')
   }
   box(6,8,4,2,white);box(5,10,2,3,white);star(21,7,white)
 }else if(id==='moon'){
   disk(13,14,11,ink);disk(13,14,10,gold);disk(13,13,9,white)
   p.globalCompositeOperation='destination-out';disk(18,10,9,'white');p.globalCompositeOperation='source-over'
   box(7,14,2,3,ink);box(11,17,2,2,ink);star(20,7,gold);star(23,14,aqua)
 }else if(id==='magnet'){
   for(let j=0;j<3;j++){
     const co=[ink,red,'#ae2347'][j]
     disk(14,15,[11,10,7][j],co)
     box(3+[0,1,4][j],5,23-[0,2,8][j],11,co)
   }
   disk(14,15,5,ink);box(9,3,11,13,ink)
   p.globalCompositeOperation='destination-out';disk(14,15,4,ink);box(10,2,9,14,ink);p.globalCompositeOperation='source-over'
   for(const i of [3,19]){box(i,3,7,7,ink);box(i+1,4,5,5,mint);box(i+1,4,5,2,white);box(i+1,11,2,6,pink)}
   star(14,8,gold)
 }else if(id==='tank'){
   box(6,5,16,20,ink);box(4,9,20,14,ink);box(6,10,16,12,blue);box(8,7,12,16,mint)
   box(9,10,11,11,'#155572');box(6,3,16,5,ink);box(7,4,14,3,rust);box(7,4,14,1,gold)
   for(const [x,y] of [[11,15],[17,18],[16,12]])star(x,y,white)
   box(7,11,2,6,aqua)
 }else if(id==='clock'){
   for(const x of [6,22]){disk(x,7,5,ink);disk(x,7,4,rust);disk(x,6,3,gold)}
   disk(14,15,11,ink);disk(14,15,10,gold);disk(14,15,8,rust);disk(14,15,7,white)
   box(13,10,2,7,ink);box(13,15,6,2,ink);box(13,14,2,2,red)
 }else if(id==='shade'){
   for(let y=3;y<=25;y++){
     const w=y<7?2+(y-3)*2:y<15?10:25-y
     box(14-w-1,y,w*2+3,2,ink);box(14-w,y,w*2+1,1,mint)
     if(w>=3&&y>5)box(16-w,y,w*2-3,1,blue)
   }
   box(12,12,5,7,mint);disk(14,11,4,white);box(9,11,11,2,mint)
   star(21,7,white);star(8,16,white)
 }else if(id==='feather'){
   for(let layer=1;layer>=0;layer--)for(let n=0;n<20;n++){
     const h=3+Math.round(Math.sin(n*.16)*5),y=Math.floor(5+n-h/2)
     if(layer)box(21-n,y-1,3,h+2,ink)
     else box(22-n,y,1,h,n%4===3?blue:n<11?white:mint)
   }
   for(let i=0;i<17;i++)box(19-i,10+i,2,2,gold)
   star(8,7,aqua)
 }else if(id==='coil'){
   for(let n=0;n<3;n++)for(let i=0;i<16;i++){
     const y=4+n*5+Math.floor(i/4)
     box(6+i,y,1,4,'#964932')
   }
   for(let layer=1;layer>=0;layer--)for(let n=0;n<4;n++)for(let i=0;i<16;i++){
     const y=6+n*5-Math.floor(i/4)
     if(layer)box(5+i,y-1,3,5,ink)
     else{box(6+i,y,1,3,rust);box(6+i,y,1,2,gold);if(i<6)box(6+i,y,1,1,white)}
   }
   box(3,23,22,4,ink);box(4,24,20,2,mint)
 }else{
   for(let j=0;j<3;j++){
     const x=[18,22,15][j],y=6+j*7,col=j===1?white:mint
     disk(x,y,4,ink);disk(x,y,3,col);disk(x,y,1,ink)
     box(3+j*2,y+1,x-2-j*2,4,ink);box(3+j*2,y+1,x-1-j*2,2,col)
   }
 }
 p.restore()
}
// UI-only. All reversible choices pass through the same rules and save path as a move.
window.OrganBench=function({V,L,el,badge,content,show,button,clicks,line,execute,showEntry,title,number,clock}){
 const {t,say:z,intro,en}=L
 const forms={giant:'shell',veil:'wing',prism:'crystal'}
 const fork=s=>V.modern(s)&&s.room===9
 const route=k=>({jet:z('喷气越河','Jet crossing'),spore:z('孢子栈道','Spore walk'),pipe:z('湿管绕行','Pipe route'),lily:z('睡莲小径','Lily path')})[k]||z('自由路线','Open route')
 const station=s=>s.field?NightWords.title(s.field):fork(s)?z('三岔回声','Three echoes'):title(s.room)
 const tip=s=>s.field?NightWords.tip(s):fork(s)?z('按 1、2、3 点灯。中间可喷气跨水，红圈常亮，湿管能绕行。','Light 1, 2, 3. Jet over the middle, take the red lane or climb the pipes.'):RainMaps[s.room].tip[en]
 const advice=s=>V.combo(s,'rocket')?z('换膜翼，面朝水面按技能，直飞 1 号灯。','Choose Wings and face the gap. Jet straight to relay 1.'):
   V.protectedSpore(s)?z('你能安全通过孢子栈道。沿发光的绿圈走。','You are immune. Walk the glowing green lane safely.'):
   z('红圈会持续伤壳。吸盘足能爬湿管，晶簇角能破粉晶。','Avoid the red lane. Use Suckers for pipes and Horn for quartz.')
 function active(s){
   const a=el('div','','rack')
   a.setAttribute('aria-label',z('当前变异','Current traits'))
   for(let i=0;i<V.CAP;i++){
     const k=s.genes[i],slot=el('div','',k?'filled':'empty')
     if(k){slot.append(badge(k));slot.title=t(k);slot.setAttribute('aria-label',t(k))}
     else slot.textContent=i===s.genes.length?'+':'·'
     a.append(slot)
   }
   content.append(a)
 }
 function forecast(next){
   const row=el('div','','forecast'),map=el('canvas')
   map.width=map.height=88
   const p=map.getContext('2d')
   p.fillStyle='#061630';p.fillRect(0,0,88,88)
   const colors={'-':'#0a213d','%':'#e7829a',v:'#369d91',H:'#ffa95c',K:'#ffa95c',Q:'#fffceb',G:'#76ffd0','#':'#2e415f','~':'#4bddcb','_':'#0a213d','*':'#ee88ca','X':'#ff586d','!':'#af5687','i':'#91dbff','D':'#ffae3e',E:'#fff7c1',F:'#ff4056',O:'#9468ee',A:'#98dfff',B:'#e9cd82'}
   next.map.forEach((k,i)=>{
     const x=i%11*8,y=Math.floor(i/11)*8
     p.fillStyle=colors[k]||('123Tf'.includes(k)?'#ffd367':'#577790')
     p.fillRect(x,y,7,7)
     if(i===next.pos){p.fillStyle='#091326';p.fillRect(x-2,y-2,11,11);p.fillStyle='#adffd6';p.fillRect(x,y,7,7)}
   })
   const words=el('div')
   words.append(el('b',z('下一站  ','Next  ')+number(next.room)+' · '+station(next)),el('span',fork(next)?z('中路需喷气，孢子栈道需防护，另一侧能爬湿管。','Jet through the center, block spores or climb the pipes.'):tip(next)))
   row.append(map,words);content.append(row)
 }
 function draft(s){
   const full=V.full(s),fixed=s.trial,legacy=!V.modern(s)
   const tag=fixed?z('异变试炼  /  不占存档','Trial  /  Separate run'):number(s.room)+'  ✓  ·  '+(legacy?'V1.0':z('器官 ','Organs ')+s.genes.length+' / '+V.CAP)
   show('draft',tag,full?z('六个槽位已满','All six slots are full'):z('长出新器官','Pick a mutation'))
   if(!legacy)active(s)
   const next=V.make(s.seed,s.room+1,s)
   forecast(next)
   if(full)line(fixed?z('你有喷气蜗牛。保留直飞，或试装孢子外套走栈道。','Keep your Jet or try a Spore coat for the side lane.'):z('先选新器官，再决定替下哪一个。','Pick an organ to preview a replacement.'),'benchHelp')
   const list=el('div','','entries draftChoices');content.append(list)
   s.draft.forEach((k,i)=>{
     const [a,b,pair]=V.merges.find(row=>row.includes(k)),other=k===a?b:a
     const ready=V.has(s,other),retired=!ready&&s.catalog?.includes(other)
     const entry=showEntry(list,k,'pickGene',intro(k),()=>execute('gene'+i))
     entry.dataset.trait=k
     entry.querySelector('b').prepend((i+1)+'  ')
     const caption=ready?z('组合  ','Merge  ')+t(pair)+' · '+intro(pair):retired?z('已卸下 ','Retired ')+t(other):'+ '+t(other)+' → '+t(pair)
     entry.lastElementChild.append(el('small',caption,ready?'spark':''))
   })
   if(full){
     const keep=button(z('保留现状，出发','Keep current set'),()=>execute('keep'),true)
     keep.dataset.choose='keep'
   }else line(legacy?z('旧版远征按原规则完成。','Your original adventure keeps its rules.'):z('基础形态不占槽。满六个后，可以保留或替换。','Base forms are free. Replace or keep when full.'),'benchHelp')
 }
 function fit(s){
   const id=s.draft[s.offer],preview=V.changes(s)
   show('fit',z('试装  /  计时暂停','Fitting  /  Clock paused'),z('替换哪个器官？','Which organ will go?'))
   const target=showEntry(content,id,'incoming',intro(id))
   target.querySelector('b').prepend('＋ ')
   const grid=el('div','','slots');content.append(grid)
   s.genes.forEach((gene,i)=>{
     const b=el('button','','slot'),merge=V.merges.find(([a,b,key])=>(a===gene||b===gene)&&V.combo(s,key))
     b.dataset.slot=String(i)
     b.setAttribute('aria-pressed',String(i===s.slot))
     b.append(el('kbd',String(i+1)),badge(gene),el('b',t(gene)),el('small',merge?t(merge[2]):z('独立','Solo')))
     b.title=intro(gene);clicks(b,()=>execute('slot'+i));grid.append(b)
   })
   const delta=el('div','','trade');content.append(delta)
   delta.setAttribute('aria-live','polite')
   if(!preview)delta.append(el('b',z('点选一个槽，先看会失去什么。','Select a slot to preview the cost.')))
   else{
     const v=preview
     delta.append(el('b',t(v.remove)+'  →  '+t(id)),el('div',z('失去效果  ·  ','Lose  ·  ')+intro(v.remove),'loss'))
     for(const k of v.loss)delta.append(el('div',z('组合解除  ·  ','Breaks  ·  ')+t(k)+'　'+intro(k),'loss'))
     for(const k of v.gain)delta.append(el('div',z('新组合  ·  ','New  ·  ')+t(k)+'　'+intro(k),'gain'))
     if(!v.loss.length&&!v.gain.length)delta.append(el('div',z('现有组合保留','Current combos preserved'),'gain'))
     if(s.room===8)delta.append(el('div',advice({...s,genes:v.genes}),'routeCall'))
   }
   const apply=button(z('确认替换','Replace'),()=>execute('apply'),true)
   apply.disabled=!preview;apply.dataset.choose='apply'
   button(z('重新选','Back'),()=>execute('back')).dataset.choose='back'
 }
 function shells(s){
   show('shells',z('只在下一区生效','Next district only'),z('换一副壳？','Try a new shell?'))
   line(z('过完四站会自然蜕下。现有器官和组合保留。','Shed this shell after four stages. Your organs stay.'),'benchHelp')
   const list=el('div','','entries');content.append(list)
   for(const id of ['giant','veil']){
     const entry=showEntry(list,id,'pickGene',intro(id),()=>execute(id))
     entry.dataset.shell=id
   }
   const roll=el('button','','pickGene entry')
   const note=el('div')
   note.append(el('b',z('让它自己长','Wild mutation')),el('span',z('随机长成巨壳或薄壳。每 12 次约有 1 次长出稀有棱光壳，同图结果固定。','Titan or Silkwing, with a 1 in 12 chance of Prism. Fixed by route.')))
   roll.dataset.shell='wild';roll.append(badge(forms.prism),note)
   clicks(roll,()=>execute('wild'));list.append(roll)
   button(z('不换，出发','No change'),()=>execute('next'),true)
 }
 function briefing(s){
   if(s.room%4===0&&forms[s.shellType])showEntry(content,s.shellType,'incoming',intro(s.shellType))
   if(s.change){
     const v=s.change
     const a=el('div','','newOrgan')
     const label=v.remove?t(v.remove)+' → '+t(v.add):z('长出 ','New ')+t(v.add)
     a.append(badge(v.add),el('b',label))
     content.append(a)
     for(const k of v.gain)line(z('失控！','Merged! ')+t(k)+' · '+intro(k),'gain')
     for(const k of v.loss)line(z('组合已解除  ','Lost combo  ')+t(k),'loss')
   }
   if(fork(s))line(advice(s),'story')
 }
 const results=[]
 function finish(s,trial){
    show('trialEnd',z('试炼完成  ·  地图 7','Trial complete  ·  Route 7'),route(s.route),s.route==='jet'?'wing':s.route==='spore'?'cup':'shell',2)
    const row=route(s.route)+'　'+s.steps+z(' 步',' steps')+'  ·  '+clock(s.elapsed)+'  ·  '+'♥'.repeat(s.hp)
    line(row,'focus')
    if(results.length)line(z('上一次  ','Last  ')+results.at(-1),'subtle')
    results.push(row);if(results.length>2)results.shift()
    line(z('换个器官重走一次，看看能不能更省步。远征存档没有变化。','Try a different set for fewer steps. Your expedition is untouched.'))
    button(z('重选器官','Try another set'),trial,true)
 }
 return {draft,fit,forecast,tip,fork,advice,station,shells,briefing,finish,active}
}
