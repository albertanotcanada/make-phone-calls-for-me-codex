const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),EventEmitter=require('node:events')
let handler,socket,requests=[]
class MockSocket extends EventEmitter{constructor(){super();socket=this}readyState=1;sent=[];send(s){this.sent.push(JSON.parse(s))}close(){}}
const env={OPENAI_API_KEY:'test',SIP_URL:'sips:test.example:5061',SIP_USERNAME:'example',SIP_PASSWORD:'secret',CALLER_NUMBER:'+12125550100'}
vm.runInNewContext(fs.readFileSync(__dirname+'/server.cjs','utf8'),{
require:x=>x==='node:http'?{createServer:f=>{handler=f;return{listen(){}}}}:x==='./ws'?MockSocket:require(x),
process:{env,on(){}},setTimeout,clearTimeout,AbortSignal,fetch:async(url,p)=>{requests.push({url,p});return{ok:true,text:async()=>JSON.stringify({session:{id:'live_test'},output:[{content:[{type:'output_text',text:'Confirmed'}]}]})}}})
async function post(url,b={},origin='http://127.0.0.1:4876'){
 let status=200,result
 await handler({url,method:'POST',headers:{host:'127.0.0.1:4876',origin,'content-type':'application/json'},async *[Symbol.asyncIterator](){yield JSON.stringify(b)}},{setHeader(){},writeHead(n){status=n;return this},end(s){result=s&&JSON.parse(s)}})
 return {status,...result}
}
;(async()=>{
 const b={number:'+12125550142',name:'Alex',contact:'Max',voice:'cedar',goal:'Ask about hours'}
 assert.equal((await post('/dial',b)).status,400)
 b.consent=true
 assert.equal((await post('/dial',b,'https://example.com')).status,403)
 const x=await post('/dial',b)
 assert.equal(x.status,200);assert(!JSON.stringify(x).includes('secret'))
 assert.equal((await post('/dial',b)).status,400)
 assert.equal(requests.length,1)
 assert.equal(JSON.parse(requests[0].p.body).transport.destination,b.number)
 assert.equal(JSON.parse(requests[0].p.body).session.audio.output.voice,'cedar')
 assert.equal(x.call.contact,'Max');assert(!x.call.started)
 const send=(type,event_id,delta)=>socket.emit('message',JSON.stringify({type,event_id,delta}))
 send('transport.answered','1');send('session.input_transcript.delta','2','Hi');send('session.input_transcript.delta','2','Hi');send('session.output_transcript.delta','3','Hello')
 const {call}=await post('/state');assert(call.started);assert.equal(call.lines.length,2);assert.equal(call.lines[0].text,'Hi');assert.equal(call.status,'Call in progress')
 assert.equal((await post('/note',{id:call.id,note:'Tuesday works'})).status,200)
 assert(socket.sent.at(-1).content.includes('Tuesday'))
 send('session.input_transcript.delta','menu','For customer service, press three.')
 await new Promise(r=>setTimeout(r,1700))
 assert.equal(socket.sent.at(-1).event,'3')
 await post('/end',{id:call.id});assert(requests[1].url.endsWith('/live_test/hangup'))
 send('session.closed','4');await new Promise(setImmediate)
 assert.equal((await post('/state')).call.summary,'Confirmed')
 assert.equal((await post('/clear')).call,null)
 console.log('Simulated call tests passed')
})()
