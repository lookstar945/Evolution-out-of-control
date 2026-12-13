// Scores and replayable inputs stay in this browser. No network or player identity.
window.Practice=function($,t){
  const key='afterglow:forks:v1'
  const blank=()=>({version:'1.0.0',seed:7,runs:[],quiz:1,answer:null})
  let data=blank(),stored=true,trace=[],inRun=false
  try{
    const found=JSON.parse(localStorage.getItem(key))
    if(found?.version===data.version&&Array.isArray(found.runs)&&found.runs.length<=5)data=found
  }catch{stored=false}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{stored=false}}
  const count=()=>data.runs.length
  function label(){$('practice').textContent=count()===5?t('view'):t('practice',{n:count()})}
  function start(active){trace=[];inRun=active}
  function step(s,id){
    if(!inRun)return
    if(id!=='wait')trace.push([s.ticks,id])
    if(s.status==='playing')return
    inRun=false
    if(count()===5)return
    data.runs.push({at:new Date().toISOString(),ticks:s.ticks,status:s.status,win:s.crossed.length,choices:s.choices,misses:s.misses,
      cracks:s.cracks,returns:s.returns,knocks:s.knocks,route:s.crossed,actions:trace})
    save();label()
  }
  function report(){
    const lines=data.runs.map((r,i)=>t('line',{n:i+1,good:r.choices.filter(c=>c.valid).length,all:r.choices.length,time:Math.ceil(r.ticks/8),win:r.win}))
    const full=count()===5
    if(full) {
      const x=data.runs[0].choices,y=data.runs[4].choices
      const pairs=x.map(c=>[c,y.find(d=>d.room===c.room&&c.gap===d.gap)]).filter(v=>v[1])
      const n=pairs.length,a=pairs.filter(v=>v[0].valid).length,b=pairs.filter(v=>v[1].valid).length
      if(n)lines.push(t('pair',{n,a,b}))
      lines.push(t(n<3?'few':a===n&&b===n?'steady':b>a?'uptrend':'noTrend'))
      if(data.answer)lines.push(t(data.answer===(data.quiz?'spring':'cup')?'rightAnswer':'wrongAnswer'))
    }else lines.push(t('scope'))
    if(!stored)lines.push(t('noStore'))
    $('report').textContent=lines.join('\n')
    $('trial').hidden=!full||!!data.answer
    $('exam').textContent=t(data.quiz?'quiz2':'quiz')
    $('archive').hidden=!full
  }
  function answer(key){
    if(count()!==5||data.answer)return
    data.answer=key;data.answeredAt=new Date().toISOString();save();report()
  }
  $('testA').onclick=()=>answer('spring')
  $('testB').onclick=()=>answer('cup')
  $('save').onclick=()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
    const a=document.createElement('a');a.href=url;a.download='afterglow-runs.json';a.click()
    setTimeout(()=>URL.revokeObjectURL(url),3000)
  }
  function group(){
    try{localStorage.setItem(key+':previous:'+Date.now(),JSON.stringify(data))}catch{}
    data=blank();save();label()
  }
  label()
  return {count,start,step,report,group}
}
