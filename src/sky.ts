import type {Game} from './sim'
import {kind,letters} from './chapter'
import {team,packageInfo} from './hills'

export function sky(){
 return {
  lightMode:0,snowMode:0,sparks:3,glow:0,charm:0,focus:0,practice:[0,0,0,0],recast:false,
  fittings:[false,false,false,false],mounted:[false,false,false,false],
  aboard:letters.map(()=>false as boolean),tests:[false,false,false],
  chart:[0,0,0,0,0,0,0],pin:0,autoMap:false,highRoad:false,
  weatherClock:0,stations:[false,false,false],reports:[0,0,0],region:0,policySky:0,dispatchSky:false,
  flight:0,flightMax:0,mission:0,recordSky:[0,0,0]
 }
}
export const spells=['Feather stone','Hearth glow','Dancing shuttle','Silver sparks']
export const activeSpell=(g:Game,i:number)=>g.practice[i]===3||g.charm===i+1
export const mastered=(g:Game)=>g.practice.filter(n=>n===3).length
export function cast(g:Game,i:number){
 if(g.seen<17||g.charm||g.practice[i]===3||!g.sparks)return
 g.focus=i;g.sparks--;g.charm=i+1;g.glow=60
}
export const modules=['Ash sideboards','Copper springs','Wind shield','Silk sail']
export const bills=[[16,2,0],[0,5,0],[8,3,0],[0,2,2]]
export function buyModule(g:Game,i:number){
 const [beams,parts,cloth]=bills[i]
 if(g.seen<18||g.fittings[i]||g.beams<beams||g.parts<parts||g.cloth[3]<cloth)return
 g.beams-=beams;g.parts-=parts;g.cloth[3]-=cloth;g.fittings[i]=true
}
export function payload(g:Game){
 let size=0,kg=0
 const types=[0,0,0]
 g.aboard.forEach((v,i)=>{
  if(!v)return
  const k=kind(i),p=packageInfo(g,k,g.parcels[i])
  types[k]++;size+=p.space;kg+=p.weight
 })
 const [rails,springs]=g.mounted
 return {size,kg,types,count:types.reduce((a,b)=>a+b),space:team(g).space+(rails?36:0),limit:team(g).weight+24+(springs?32:0)-(rails?8:0)}
}
export function loadRack(g:Game,mode:number){
 if(g.flight)return
 g.aboard.fill(false)
 if(!mode)return
 const order=g.parcels.map((_,i)=>i).filter(i=>g.parcels[i])
 if(mode===2)order.sort((a,b)=>packageInfo(g,kind(a),g.parcels[a]).space-packageInfo(g,kind(b),g.parcels[b]).space)
 for(const i of order){
  g.aboard[i]=true
  const p=payload(g)
  if(p.size>p.space||p.kg>p.limit)g.aboard[i]=false
 }
}
export const circuits=['Yard','Bell tower','Across the lake']
export const sites=['Home pier','Pine inlet','High cairn','Lighthouse','Goat bridge','Glacier','North cape']
export const parents=[[],[0],[0],[1],[1,2],[2],[3,4,5]]
export const mapped=(g:Game)=>g.chart.filter(n=>n===2).length
export const openSite=(g:Game,i:number)=>g.chart[i]<2&&(!i||parents[i].some(n=>g.chart[n]===2))
export const coasts=['Fjord','Valley','Ridge']
export const policies=['Wait for clear skies','Follow the shelter','Fly direct']
const fronts=[1018,1014,1006,998,994,1002,1012,1020,1024,1022,1018,1016]
export function forecast(g:Game,i:number,ahead=0){
 const n=(Math.floor(g.weatherClock/60)+ahead+i*2)%12
 const pressure=fronts[n]-i*3,change=fronts[n]-fronts[(n+11)%12]
 const wind=Math.abs(change)*2+[6,2,10][i]
 const snow=Math.max(0,Math.ceil((1010-pressure)/5))
 const risk=Math.max(0,wind+snow*4-(g.mounted[2]?10:0))
 return {pressure,change,wind,snow,risk}
}
export const cleared=(g:Game)=>g.reports.filter(Boolean).length
export function plan(g:Game,i:number,ahead=0){
 const w=forecast(g,i,ahead)
 const shelter=g.policySky===1&&w.risk>13
 const risk=Math.max(0,w.risk-(shelter?18:0))
 const wait=g.policySky===0&&risk>14
 const seconds=90+i*14+risk*3+(shelter?28:0)-(g.mounted[3]?20:0)
 return {seconds,wait,shelter}
}
export function obstruction(g:Game){
 const p=payload(g)
 if(g.leg)return 'On the Christmas run'
 if(g.flight)return 'Sleigh away'
 if(p.size>p.space||p.kg>p.limit)return 'Reduce the load or change the fittings'
 if(g.day===18){
  const i=g.tests.indexOf(false)
  if(i<0)return 'All three circuits flown'
  if(!g.mounted.some(Boolean))return 'Fit a module first'
  if(i===1&&!p.types.every(Boolean))return 'Take one of each toy'
  if(i===2&&g.mounted.filter(Boolean).length<2)return 'Fit two modules'
  return p.count<[6,9,12][i]?'Load at least '+[6,9,12][i]+' parcels':''
 }
 if(p.count<6)return 'Load six parcels at the sleigh'
 if(g.day===19){
  if(!openSite(g,g.pin))return 'Choose an open landmark'
  if(g.paper<6)return 'Bring six sheets from the vat'
 }
 if(g.day===20){
  if(!g.stations[g.region])return 'Set up an instrument here'
  if(plan(g,g.region).wait)return 'Waiting for a break in the weather'
 }
 return ''
}
function launch(g:Game,id:number,seconds:number){
 g.mission=id;g.flight=g.flightMax=seconds
}
function survey(g:Game,i:number){
 if(g.paper<6||!openSite(g,i))return
 g.paper-=6
 const fast=g.highRoad&&g.mounted[2]
 launch(g,i+4,60+10*i+(g.highRoad?(fast?-22:20):0)-(g.mounted[3]?12:0))
}
export function fly(g:Game){
 if(obstruction(g))return
 if(g.day===18){
  const i=g.tests.indexOf(false)
  launch(g,i+1,48+i*30-(g.mounted[3]?12:0))
 }else if(g.day===19)survey(g,g.pin)
 else if(g.day===20)launch(g,11+g.region,plan(g,g.region).seconds)
}
export function instrument(g:Game,i:number){
 if(g.seen<20||g.stations[i]||g.parts<3||g.beams<6)return
 g.parts-=3;g.beams-=6;g.stations[i]=true
}
export function skyProgress(g:Game){
 if(g.door===17)return (g.practice[0]/3+Math.max(...g.practice.slice(1))/3)/2
 if(g.door===18)return g.tests.filter(Boolean).length/3
 if(g.door===19)return Math.min(1,mapped(g)/5)
 return cleared(g)/3
}
export function skyTick(g:Game){
 if(g.door===16&&g.certified&&g.trials===10)g.door=17
 if(g.seen<17)return
 if(g.time%45===0)g.sparks=Math.min(5,g.sparks+1)
 if(g.glow&&!(g.glow-=.25)){
  g.practice[g.charm-1]++;g.charm=0
  if(g.practice[g.focus]===3)g.recast=false
 }
 if(g.recast&&!g.charm)cast(g,g.focus)
 if(g.door===17&&g.practice[0]===3&&mastered(g)>=2)g.door=18
 if(g.seen<18)return
 if(g.seen>=20)g.weatherClock=(g.weatherClock+.25)%720
 if(g.flight&&!(g.flight-=.25)){
  const id=g.mission
  if(id<=3)g.tests[id-1]=true
  else if(id<=10)g.chart[id-4]++
  else{
   const i=id-11
   g.reports[i]++
   g.recordSky[i]=Math.min(g.recordSky[i]||Infinity,g.flightMax)
  }
  g.mission=0
 }
 if(g.door===18&&g.tests.every(Boolean))g.door=19
 if(g.door===19&&mapped(g)>=5)g.door=20
 if(g.leg||g.flight||g.seen<19||!g.autoMap&&!g.dispatchSky)return
 const p=payload(g)
 if(p.count<6||p.size>p.space||p.kg>p.limit)return
 if(g.seen>=20&&g.dispatchSky){
  const i=g.stations.findIndex((v,i)=>v&&!g.reports[i]&&!plan(g,i).wait)
  if(i>=0){launch(g,i+11,plan(g,i).seconds);return}
 }
 if(g.autoMap&&g.paper>=6){
  const i=openSite(g,g.pin)?g.pin:g.chart.findIndex((_,n)=>openSite(g,n))
  if(i>=0){g.pin=i;survey(g,i)}
 }
}
