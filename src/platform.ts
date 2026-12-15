import {eve} from './eve'
import {sky} from './sky'
import {hills,readyGift,wrapped,pathOpen,fees,points} from './hills'
import {fresh,type Game} from './sim'
import {winter,fullSet,wishesMade,recipes,sum} from './winter'
import {chapter,kind,routes} from './chapter'
export function migrate(x:any):Game|undefined{
 if(x?.version===1){
  if(!Array.isArray(x.sections)||x.sections.length!==5||x.door>4||x.day>4||x.seen>4)return
  x={...x,...chapter(),version:2,sections:[...x.sections,0,0,0,0],door:x.done?5:x.door}
 }
 if(x?.version===2){
  if(!Array.isArray(x.sections)||x.sections.length!==9||x.day>8||x.door>8||x.seen>8)return
  x={loadSize:x.smelt?x.furnaces:0,tilted:false,braced:false,bellows:false,...x,...winter(),version:3,sections:[...x.sections,0,0,0,0],door:x.axles===2?9:x.door}
 }
 if(x?.version===3){
  if(!Array.isArray(x.sections)||x.sections.length!==13||x.day>12||x.door>12||x.seen>12)return
  x={...x,...hills(),version:4,sections:[...x.sections,0,0,0,0],door:x.delivered?13:x.door}
 }
 if(x?.version===4){
  if(!Array.isArray(x.sections)||x.sections.length!==17||x.day>16||x.door>16||x.seen>16)return
  x={...x,...sky(),version:5,sections:[...x.sections,0,0,0,0],door:x.certified&&x.trials===10?17:x.door}
 }
 if(x?.version===5){
  if(!Array.isArray(x.sections)||x.sections.length!==21||x.day>20||x.door>20||x.seen>20||!Array.isArray(x.reports))return
  x={...x,...eve(),version:6,sections:[...x.sections,0,0,0,0],door:x.reports.every(Boolean)?21:x.door}
 }
 return valid(x)?{...x,flying:false}:undefined
}
export function valid(x:any):x is Game{
 if(!x||x.version!==6||Object.keys(x).length!==Object.keys(fresh()).length)return false
 for(const [k,v] of Object.entries(fresh())){
  const a=x[k]
  if(Array.isArray(v)){
   if(!Array.isArray(a)||a.length>(v.length||24)||v.length&&v.length!==a.length||a.some(n=>typeof n!==(v.length?typeof v[0]:'number')||typeof n==='number'&&(!Number.isFinite(n)||n< (k==='xp'?-1:0)||n>1e12)))return false
  }else if(typeof a!==typeof v||typeof a==='number'&&(!Number.isFinite(a)||a<(['target','job'].includes(k)?-1:0)||a>1e14))return false
 }
 if(x.day>x.seen||x.seen>x.door||x.old+x.nursery>=20+4*Number(x.built[2])||
    x.sections.some((n:number,i:number)=>!Number.isInteger(n)||n>[0,3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2][i])||
    x.growing.some((n:number)=>n>5)||x.job<0&&x.left>0||
    x.done!==x.trained.every(Boolean)||x.promoted&&!x.trained[0]||
    x.door>=3&&!x.built[3]||x.door>=4&&!x.built[5]||
    x.record>5||x.candidate>5||x.rem>=250)return false
 const caps:Record<string,number>={aid:3,day:24,door:24,seen:24,pendulum:2,clockMode:2,beats:3,sealing:12,routeChoice:2,destinationWish:11,legTarget:12,firstLight:12,lastStop:12,lightMode:4,snowMode:4,sparks:5,charm:4,focus:3,mission:13,pin:6,region:2,policySky:2,remaining:36,lead:3,mate:3,trail:2,haulWool:12,bolt:4,method:3,filterGift:3,parcel:36,fold:3,trials:10,share:90,benches:2,cursor:3,flour:30,slot:3,baking:7,warm:3,wagons:3,route:4,nextStop:3,destination:3,paperAt:500,wallAt:40,sorted:36,pressLevel:2,drift:3,furnaces:2,loadSize:2,axles:2,mode:4,job:5,target:5,batch:3,fuel:4,burn:4,order:2400,heat:3,watch:1800000,nursery:23,old:23,trees:24,age:60,sound:100,ambience:100,budget:100}
 if(Object.entries(caps).some(([k,max])=>x[k]>max||!['rem','age','watch'].includes(k)&&!Number.isInteger(x[k])))return false
 if(x.benches<1||x.share<10||x.wagons<1||!x.designs[0]||x.trip>80||x.shaft>30||x.oven>36||x.meal>900||
    [x.trip,x.grind,x.shaft,x.meal,x.oven].some(t=>t%.25)||!!x.trip!==!!x.freight||!!x.baking!==!!x.oven||
    [...x.jobs,...x.lines].some(i=>!Number.isInteger(i)||i>4||i&&!x.designs[i-1])||
    x.jobs.some((i:number,b:number)=>!!i!==!!x.work[b]||x.work[b]>60||i&&b>=x.benches)||
    x.toys.some((n:number,i:number)=>!Number.isInteger(n)||n+x.jobs.filter((v:number)=>v===i+1).length>(i===3?8:x.wishes[i]))||
    x.schedule.some((i:number)=>!Number.isInteger(i)||i>7||i&&!x.bakes[i-1])||
    x.door>=9&&(!x.gear[3]||Number(x.axles===2)+Number(x.toys[0]>0||x.jobs.includes(1))!==1)||
    x.door>=10&&(!fullSet(x)||wishesMade(x)<12)||x.door>=11&&(recipes(x)<4||sum(x.bakes)<14||!x.toys[3])||
    x.door>=12&&(x.turned<24||x.machines.filter(Boolean).length<3)||x.delivered&&(!x.tracks[3]||!x.loads[3]))return false
 if(x.aid&&!x.leg||x.dawnStars>x.winters||!Number.isInteger(x.winters)||!Number.isInteger(x.dawnStars)||
    x.stopsHome.every(Boolean)&&!x.winters||x.leg&&x.seen<24||x.sealing&&x.sealed[x.sealing-1])return false
 if(x.door>=21&&!x.reports.every(Boolean)||x.door>=22&&(!x.baubles[0]||x.baubles.filter(Boolean).length<5)||
    x.door>=23&&x.beats!==3||x.door>=24&&x.sealed.filter(Boolean).length<3||
    x.reserveTime>360||x.reserveTime%.125||x.wax>20||x.wax%.25||!!x.wax!==!!x.sealing||
    x.leg>x.legMax||x.legMax>200||x.leg%.25||!!x.leg!==!!x.legTarget||x.flying&&(!x.leg||x.day!==24)||
    x.legTarget&&(!x.sealed[x.legTarget-1]||x.stopsHome[x.legTarget-1])||
    x.sealed.some((v:boolean,i:number)=>(v||x.sealing===i+1)&&(x.seen<23||!x.parcels[i]||!x.parcels[i+12]||!x.parcels[i+24]))||
    x.stopsHome.some((v:boolean,i:number)=>v&&(x.seen<24||!x.sealed[i]))||x.firstLight>x.stopsHome.filter(Boolean).length)return false
 if(x.practice.some((v:number)=>!Number.isInteger(v)||v>3)||x.chart.some((v:number)=>!Number.isInteger(v)||v>2)||
    x.aboard.some((v:boolean,i:number)=>v&&!x.parcels[i])||x.mounted.some((v:boolean,i:number)=>v&&!x.fittings[i])||x.mounted.filter(Boolean).length>2||
    [x.weatherClock,x.flight,x.flightMax,x.glow].some(n=>n%.25)||x.weatherClock>=720||x.flight>x.flightMax||x.flightMax>300||!!x.mission!==!!x.flight||
    x.glow>60||!!x.glow!==!!x.charm||x.charm&&x.practice[x.charm-1]>=3||
    x.door>=17&&(!x.certified||x.trials!==10)||x.door>=18&&(x.practice[0]!==3||x.practice.filter((n:number)=>n===3).length<2)||
    x.door>=19&&!x.tests.every(Boolean)||x.door>=20&&x.chart.filter((n:number)=>n===2).length<5||
    x.reports.some((v:number,i:number)=>v&&(!x.stations[i]||x.seen<20)))return false
 if(x.pairs.some((v:number,i:number)=>!Number.isInteger(v)||v>3||i%2&&v===x.pairs[i-1])||
    x.studies[4]&&(!x.certified||x.trials!==10)||x.trials===10&&x.trialTime||
    x.lead===x.mate||!pathOpen(x,x.trail)||x.method<1||
    [x.trek,x.trekTime,x.loom,x.wrapTime,x.trialTime].some(n=>n%.25)||x.trek>x.trekTime||x.trekTime>150||x.loom>24||x.wrapTime>16||x.trialTime>24||
    !!x.loom!==!!x.bolt||!!x.wrapTime!==!!x.parcel||!!x.wrapTime!==!!x.fold||
    x.training.some((n:number)=>!Number.isInteger(n)||n>12)||[...x.warp,...x.card].some((n:number)=>!Number.isInteger(n)||n>2)||
    x.parcels.some((m:number,i:number)=>!Number.isInteger(m)||m>3||m&&!readyGift(x,i))||
    x.parcel&&!readyGift(x,x.parcel-1)||x.trials+Number(!!x.trialTime)>wrapped(x,0)||
    x.notesUsed!==fees.reduce((s,f,i)=>s+(x.studies[i]?f:0),0)||points(x)<0||x.studies.some((v:boolean,i:number)=>v&&(x.seen<16||i%2&&!x.studies[i-1]))||
    (x.trials||x.trialTime)&&!x.studies[1]||x.proofRun&&(!x.trek||x.trail!==2)||(x.certified||x.proofRun)&&!x.studies[3]||
    x.door>=13&&!x.delivered||x.door>=14&&(x.runs[0]<2||x.runs[1]<2)||x.door>=15&&(!x.lined||!x.runs[2]||x.woven<12)||x.door>=16&&wrapped(x)<18)return false
 const totals=[0,0,0]
 for(let n=0;n<x.sorted;n++)totals[kind(n)]++
 if(x.loadSize>x.furnaces||!!x.loadSize!==!!x.smelt||x.smelt>12||x.dry>10||x.postTime>15||
    x.kiln>15||x.fire>12||x.saw>4||x.left>120||x.job>=0&&!x.left||
    x.wishes.some((v:number,i:number)=>v!==totals[i])||x.books.some((n:number)=>!Number.isInteger(n)||n>3)||
    x.pockets.some((v:number,i:number)=>v>routes[i].pocket||!Number.isInteger(v))||
    [x.dig,x.dry,x.smelt,x.mineTime,x.postTime].some(n=>n>.25*720||n%.25)||
    (x.door>=5)!==x.done||x.door>=6&&(!x.books.some(Boolean)||x.printed<180)||
    x.door>=7&&x.sorted<24||x.door>=8&&(!x.veins[0]||!x.veins[1]||x.mined<120)||
    x.axles&&(!x.gear[3]||x.axles!==2))return false
 return x.door>=1&&x.day<=x.door&&x.levels.every((n:number,i:number)=>Number.isInteger(n)&&n<=(i<5?1:4))&&x.xp.every((n:number)=>n<=300)&&x.old+x.nursery+x.trees+x.growing.length<=20+4*Number(x.built[2])&&x.left%0.25===0&&x.fire%0.25===0&&x.kiln%0.25===0
}
let db:IDBDatabase,revision=0
const pendingKey='pole-workshop-pending'
// A page can close before its IndexedDB transaction commits. Only recover a
// snapshot based on the same revision, never over a newer writer or corrupt slot.
function pendingSave(current:any){
 try{
  const data=JSON.parse(localStorage.getItem(pendingKey)??'null')
  if(data&&data.revision===revision&&(!current||data.saved>current.saved))return migrate(data)
 }catch{/* Storage may be unavailable in private browsing. */}
}
export async function load(){
 db=await new Promise<IDBDatabase>((resolve,reject)=>{
  const r=indexedDB.open('pole-workshop',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('saves')
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 })
 const [backup,current]=await new Promise<any[]>((resolve,reject)=>{
  const r=db.transaction('saves').objectStore('saves').getAll()
  r.onsuccess=()=>resolve(r.result.length===1?[null,r.result[0]]:r.result);r.onerror=()=>reject(r.error)
 })
 revision=current?.revision??0
 if(current?.version>6)throw Error('Newer save format')
 const restored=pendingSave(current)??migrate(current)??migrate(backup)
 if(restored)return restored
 if(current)throw Error('Damaged save')
 return fresh()
}
export function save(g:Game){
 const copy=structuredClone(g)
 copy.revision=revision
 try{localStorage.setItem(pendingKey,JSON.stringify(copy))}catch{/* IndexedDB remains authoritative. */}
 return new Promise<void>((resolve,reject)=>{
  const t=db.transaction('saves','readwrite'),s=t.objectStore('saves'),r=s.get('current')
  let conflict=false
  r.onsuccess=()=>{
   if((r.result?.revision??0)!==revision){conflict=true;t.abort();return}
   if(migrate(r.result))s.put(r.result,'backup')
   copy.revision=revision+1
   s.put(copy,'current')
  }
  t.oncomplete=()=>{revision++;g.revision=revision;resolve()}
  t.onabort=()=>reject(Error(conflict?'Another tab saved first. Reload to continue.':'Save failed. Export a copy.'))
 })
}
let audio:AudioContext,wind:GainNode
export function carol(g:Game){
 if(!g.sound||document.hidden)return
 sound(g,0)
 if(!audio)return
 const ctx=audio
 for(const [i,n] of [0,4,7,12,11,7,4,2,0,7,12,16].entries()){
  const o=ctx.createOscillator(),v=ctx.createGain(),at=ctx.currentTime+i*.26
  o.frequency.value=392*2**(n/12)
  v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(g.sound/1600,at+.025)
  v.gain.exponentialRampToValueAtTime(.0001,at+1.6)
  o.connect(v).connect(ctx.destination);o.start(at);o.stop(at+1.65)
 }
}
export function sound(g:Game,hz=550){
 if(!g.sound&&!g.ambience&&!audio)return
 if(!audio){
  audio=new AudioContext()
  const b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
  const samples=b.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()-.5
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter()
  filter.frequency.value=420;source.buffer=b;source.loop=true;wind=audio.createGain()
  source.connect(filter).connect(wind).connect(audio.destination);source.start()
 }
 wind.gain.value=document.hidden?0:g.ambience/300
 if(!hz||document.hidden||!g.sound)return
 const tone=audio.createOscillator(),vol=audio.createGain()
 tone.frequency.value=hz;vol.gain.value=g.sound/900
 vol.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.38)
 tone.connect(vol).connect(audio.destination);tone.start();tone.stop(audio.currentTime+.4)
}
