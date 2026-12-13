// Only the connected campaign and its actual artwork are packaged.
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const base=new URL('../',import.meta.url)
const path=f=>new URL(f,base)
const read=f=>readFileSync(path('game/'+f),'utf8')
const scripts=['ga-kernel.js','sound.js','relay-stages.js','relay.js','relay-album.js','relay-art.js','relay-tools.js','relay-road.js','relay-finale.js','relay-ui.js','main.js']
const ids=['districts','rise','geckos','ants','roaches','rooftops','dawn','guardians']
const inside=['snail/plain','props/tin','props/mint']
const art=[...ids,...inside]
const sha=b=>createHash('sha1').update(b).digest('hex')
const uri=(b,kind)=>'data:image/'+kind+';base64,'+b.toString('base64')
const license=readFileSync(path('tools/game-anything-LICENSE.txt'),'utf8')
const file=f=>'assets/gen/'+f
const raw=id=>readFileSync(path('game/'+file(id)+'.png'))
const input=read('index.html')
assert.deepEqual(Array.from(input.matchAll(/<script defer src="([^"]+)"><\/script>/g),m=>m[1]),scripts)
function shell(data){
 const css=read('relay.css').replace(/url\('assets\/gen\/(\w+).png'\)/g,(_,id)=>'var(--img-'+id+')')
 const js='window.embeddedArt='+JSON.stringify(data)+';\n'+
   "for(const name of ['rise','dawn'])document.documentElement.style.setProperty('--img-'+name,'url('+window.embeddedArt[name]+')');\n"+
   scripts.map(id=>read(id).replace("window.embeddedArt?.[id]||'assets/gen/'+id+'.png'","window.embeddedArt[id]")).join('\n;\n')
 const html=input.replace('<head>','<head>\n<!-- Game Anything\n'+license+'\n-->')
   .replace('<link rel="stylesheet" href="relay.css">',()=>'<style>'+css+'</style>')
   .replace('assets/gen/snail/plain.png',()=>data['snail/plain'])
   .replace(/<script defer src="[^"]+"><\/script>/g,'')
   .replace('</body>',()=>'<script>'+js.replaceAll('</script','<\\/script')+'</script></body>')
 assert.ok(!html.includes('<script defer')&&!html.includes('.png')&&!/https?:\/\//i.test(html))
 return html
}
function offline(html,suffix){
 assert.ok(!html.includes('assets/gen/'))
 const name='末日异变-进化失控-V5.0'+suffix+'.html'
 writeFileSync(path(name),html)
 console.log(name,Buffer.byteLength(html),sha(html))
}
export async function web(){
 const manifest=[],data={}
 mkdirSync(path('web-v50/assets/gen/'),{recursive:true})
 function save(f,b){
   writeFileSync(path('web-v50/'+f),b)
   manifest.push({file:f,sha:sha(b),size:Buffer.byteLength(b)})
 }
 for(const id of art){
   let img=sharp(raw(id))
   if(inside.includes(id))img=img.resize({width:142,withoutEnlargement:true})
   if(['geckos','ants','roaches','guardians'].includes(id))img=img.resize({width:724})
   if(id==='rooftops')img=img.resize({width:1086})
   if(id==='dawn')img=img.resize({width:1120})
   if(id==='districts')img=img.resize({width:1248})
   if(id==='rise')img=img.resize({width:1344})
   const b=await img.webp({quality:id==='rise'?81:78,effort:5}).toBuffer()
   if(ids.includes(id)){
     data[id]=file(id)+'.webp'
     save(data[id],b)
   }else data[id]=uri(b,'webp')
 }
 // Browsers isolate neighbouring file: URLs. Inline the four small cutouts
 // that the card exporter would otherwise read from external sprite sheets.
 const pieces={1:['geckos',12,40,337,280],2:['ants',8,14,344,320],3:['roaches',24,23,335,323],10:['rooftops',31,21,298,326]}
 for(const [id,[name,left,top,width,height]] of Object.entries(pieces)){
   const mini=await sharp(raw(name)).extract({left,top,width,height})
      .resize({width:100,height:100,fit:'inside'}).webp({quality:90,effort:5}).toBuffer()
   data['card'+id]=uri(mini,'webp')
 }
 save('index.html',shell(data))
 writeFileSync(path('qa/v50-assets.json'),JSON.stringify(manifest,null,2))
 console.log('web-v50',manifest.length,manifest.reduce((n,f)=>n+f.size,0))
}
export function light(){
 const index=JSON.parse(readFileSync(path('qa/v50-assets.json'),'utf8'))
 assert.deepEqual(index.map(r=>r.file),[...ids.map(id=>file(id)+'.webp'),'index.html'])
 function checked(m){
   const b=readFileSync(path('web-v50/'+m.file))
   assert.equal(sha(b),m.sha)
   return b
 }
 let html=checked(index.at(-1)).toString()
 for(const m of index.slice(0,-1)){
   assert.equal(html.split(m.file).length,2)
   html=html.replace(m.file,()=>uri(checked(m),'webp'))
 }
 offline(html,'-轻量版')
}
export function hd(){offline(shell(Object.fromEntries(art.map(id=>[id,uri(raw(id),'png')]))),'')}
if(process.argv.includes('--all')){await web();light();hd()}
