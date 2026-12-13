// No directory listing, API, uploads, tracking or access to the project folder.
import {createServer} from 'node:http'
import {readFileSync,statSync} from 'node:fs'
import {networkInterfaces} from 'node:os'
import {isIP} from 'node:net'
const edition=process.argv.includes('--v1')?'':process.argv.includes('--v15')?'-V1.5':process.argv.includes('--v2')?'-V2.0':process.argv.includes('--v25')?'-V2.5':process.argv.includes('--v3')?'-V3.0':process.argv.includes('--v31')?'-V3.1':process.argv.includes('--v35')?'-V3.5':process.argv.includes('--v38')?'-V3.8':process.argv.includes('--v40')?'-V4.0':process.argv.includes('--v41')?'-V4.1':process.argv.includes('--v42')?'-V4.2':process.argv.includes('--v43')?'-V4.3':process.argv.includes('--v44')?'-V4.4':'-V5.0'
const file=new URL('../末日异变-进化失控'+edition+'.html',import.meta.url)
let stamp=statSync(file).mtimeMs,data=readFileSync(file)
const lan=process.argv.includes('--lan')
const local4=ip=>isIP(ip)===4&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.)/.test(ip)
const hosts=lan?[...new Set(Object.values(networkInterfaces()).flat().map(n=>n.address).filter(local4))]:['127.0.0.1']
const port=Number(process.env.GAME_PORT||(lan?4180:4179))
for(const host of hosts){
  const server=createServer((req,res)=>{
    const p=req.url.split('?')[0]
    if(!local4(req.socket.remoteAddress)||!['/','/index.html'].includes(p)||!['GET','HEAD'].includes(req.method)){
      res.writeHead(404);res.end();return
    }
    try {
      const now=statSync(file).mtimeMs
      if(stamp!==now){data=readFileSync(file);stamp=now}
    }catch{res.writeHead(503);res.end();return}
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':data.length,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'})
    res.end(req.method==='HEAD'?undefined:data)
  })
  server.on('error',e=>console.error(host,e.message))
  server.listen(port,host,()=>console.log((host.startsWith('127.')?'本机':'同一局域网')+'   http://'+host+':'+server.address().port+'/'))
}
console.log('关掉窗口或按 Ctrl+C 结束试玩服务。')
