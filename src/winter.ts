import {activeSpell} from './sky'
import type {Game} from './sim'

export function winter(){
 return {
  toys:[0,0,0,0],designs:[true,false,false,false],benches:1,lines:[0,0],share:50,
  jobs:[0,0],work:[0,0],toyOn:false,keep:[0,0,0],cursor:0,
  flour:12,grind:0,bakes:[0,0,0,0,0,0,0],schedule:[0,0,0,0],slot:0,
  oven:0,baking:0,warm:0,autoBake:false,walls:0,meal:0,
  machines:[false,false,false,false],switches:[true,true,true,true],wheel:false,
  paperAt:80,wallAt:8,automatic:true,shaft:0,parts:0,turned:0,
  tracks:[false,false,false,false],yard:[0,0,0],loads:[0,0,0,0],
  wagons:1,express:false,route:0,nextStop:0,trip:0,freight:0,destination:0,
  dispatch:true,trainSled:false,sledReady:false,delivered:false
 }
}
export const toyNames=['Red engine','Pocket bear','Pond yacht','Gingerbread house']
export const treats=['Cardamom twists','Cinnamon knots','Saffron buns','Gingerbread walls','Pepper biscuits','Christmas loaf','Almond rings']
export const dough=['Yeast dough','Dark syrup dough','Butter dough']
export const spices=['Cardamom','Cinnamon','Saffron','Ginger','Pepper','Raisins','Almonds']
export const mixes=[0,0,0,1,1,0,2]
export const warmth=[2,2,3,3,2,3,1]
export const recipes=(g:Game)=>g.bakes.filter(Boolean).length
export const sum=(a:number[])=>a.reduce((n,v)=>n+v,0)
export const wishesMade=(g:Game)=>sum(g.toys.slice(0,3))
export const demand=(g:Game,i:number)=>i===3?8:g.wishes[i]
export const availableOrders=(g:Game,i:number)=>demand(g,i)-g.toys[i]-g.jobs.filter(j=>j===i+1).length
export const fullSet=(g:Game)=>g.toys.slice(0,3).every(n=>n>0)
export const stock=(g:Game)=>[g.planks,g.iron,g.paper,g.walls]
export const units=['planks','ingots','sheets','walls']
export function materials(g:Game,i:number){
 const repeat=g.toys[i]>=3
 return [[repeat?4:6,g.axles===2?0:2,1,0],[repeat?1:2,0,repeat?4:6,0],
 [repeat?3:5,0,3,0],[1,0,1,repeat?3:4]][i]
}
export function blocking(g:Game,i:number){
 if(!g.designs[i])return 'Draw the pattern first'
 if(availableOrders(g,i)<=0)return 'All orders taken'
 const supplies=stock(g),cost=materials(g,i)
 const j=cost.findIndex((n,j)=>n>0&&supplies[j]-(g.keep[j]||0)<n)
 return j<0?'':'Need '+cost[j]+' '+units[j]+(g.keep[j]?' above reserve':'')
}
export const toySeconds=(g:Game,i:number)=>[60,48,54,36][i]-(i===0&&g.trials===10?12:0)-(g.toys[i]>=6?12:0)
export function draw(g:Game,i:number){
 if(g.day!==9||i<1||i>3||g.designs[i]||!g.toys[0]||g.paper<12||i===3&&!g.bakes[3])return
 g.designs[i]=true;g.paper-=12
}
export function layout(g:Game,lines:number[],two:boolean,split:number){
 if(g.day!==9||lines.length!==2||lines.some(i=>!Number.isInteger(i)||i<0||i>4||i&&!g.designs[i-1])||split<10||split>90||!Number.isInteger(split))return false
 if(two&&g.benches===1){
  if(g.iron<8||g.planks<30)return false
  g.iron-=8;g.planks-=30;g.benches=2
 }
 g.lines=[...lines];g.share=split
 return true
}
function startBench(g:Game,b:number){
 const assigned=g.lines[b]
 for(let k=0;k<4;k++){
  const i=assigned?assigned-1:(g.cursor+k)%4
  if(blocking(g,i)){if(assigned)return;continue}
  const [p,iron,paper,walls]=materials(g,i)
  g.planks-=p;g.iron-=iron;g.paper-=paper;g.walls-=walls
  if(i===0)g.axles=0
  g.jobs[b]=i+1;g.work[b]=toySeconds(g,i);g.cursor=(i+1)%4
  return
 }
}
export const motors=['Treadle lathe','Paper feed','Oven cam','Line shaft']
export const motorCosts=[12,8,10,16]
export const watts=[2,1,1,2]
export const power=(g:Game)=>g.wheel?6:3
export function running(g:Game,i:number){
 if(!g.machines[i]||!g.switches[i])return false
 let used=0
 for(let j=0;j<=i;j++)if(g.machines[j]&&g.switches[j]&&used+watts[j]<=power(g))used+=watts[j]
 else if(j===i)return false
 return true
}
export function install(g:Game,i:number){
 if(g.day!==11||g.machines[i]||g.iron<motorCosts[i]||g.planks<20)return
 g.iron-=motorCosts[i];g.planks-=20;g.machines[i]=true
}
export function speedFor(g:Game,b:number){
 const drive=(running(g,3)?1.5:1)*(1+Number(g.clockMode===1&&g.reserveTime>=.25)+Number(g.stopsHome.filter(Boolean).length>=2))
 if(g.benches===1||!g.jobs[1-b])return drive
 return drive*1.6*(b?100-g.share:g.share)/100
}
export function ovenTime(g:Game,i:number){
 return (activeSpell(g,1)?-6:0)+(g.warm===warmth[i]?24:36)-(g.bakes[i]>=3?6:0)-(recipes(g)===7?4:0)
}
export function bake(g:Game,i:number){
 if(g.seen<10||g.baking||!g.fire||g.flour<2||i<0||i>6||!Number.isInteger(i))return false
 g.flour-=2;g.oven=ovenTime(g,i);g.baking=i+1;return true
}
export function nextTray(g:Game){
 if(running(g,2)&&g.automatic&&g.bakes[3]&&g.walls<g.wallAt)return 3
 for(let n=0;n<4;n++){
  const j=(g.slot+n)%4
  if(g.schedule[j])return g.schedule[j]-1
 }
 return -1
}
export const stops=['Mine → Foundry','Forest → Mill','Mill → Bindery','Workshop → Stables']
export const fares=[0,12,12,36]
export function link(g:Game,i:number){
 if(g.day!==12||g.tracks[i]||sum(g.loads)<fares[i]||g.parts<4||g.beams<12||i===3&&!g.tracks.slice(0,3).every(Boolean))return
 g.parts-=4;g.beams-=12;g.tracks[i]=true
}
export const capacity=(g:Game)=>g.wagons*6
export function journey(g:Game,i:number){
 return (g.express?24:40)-(g.chart[6]===2?3:0)-(g.certified?6:0)+i*4+(g.wagons-1)*4-Math.min(6,g.toys[3])
}
function railway(g:Game){
 if(g.trip>0){
  g.trip-=.25
  if(g.trip)return
  const n=g.freight,i=g.destination
  if(i===0)g.ore+=n
  if(i===1)g.logs+=n
  if(i===2)g.paper+=n
  if(i===3)g.delivered=true
  g.loads[i]+=n;g.freight=0
 }
 if(!g.dispatch||!g.rock||g.delivered&&g.route===4)return
 for(let j=0;j<4;j++){
  const i=g.route?g.route-1:(g.nextStop+j)%4
  if(!g.tracks[i])continue
  const n=i===3?Number(g.sledReady):Math.min(g.yard[i],capacity(g))
  if(!n)continue
  if(i===3)g.sledReady=false
  else g.yard[i]-=n
  g.rock--;g.trip=journey(g,i);g.freight=n;g.destination=i;g.nextStop=(i+1)%4
  return
 }
}
export function winterTick(g:Game){
 if(g.seen<9)return
 if(g.toyOn)for(let b=0;b<g.benches;b++)if(!g.jobs[b])startBench(g,b)
 const speeds=[speedFor(g,0),speedFor(g,1)]
 for(let b=0;b<g.benches;b++)if(g.jobs[b]){
  g.work[b]=Math.max(0,g.work[b]-.25*speeds[b])
  if(g.work[b]<.00001){g.toys[g.jobs[b]-1]++;g.jobs[b]=0;g.work[b]=0}
 }
 if(g.door===9&&fullSet(g)&&wishesMade(g)>=12)g.door=10
 if(g.seen<10)return
 if(g.meal)g.meal-=.25
 g.grind+=.25
 if(g.grind>=12){g.flour=Math.min(30,g.flour+1);g.grind=0}
 if(g.baking&&g.fire){
  g.oven-=.25
  if(!g.oven){
   const i=g.baking-1;g.bakes[i]++;g.warm=warmth[i];g.baking=0
   if(i===3)g.walls+=4
   else g.meal=Math.min(900,g.meal+(i===5?120:60))
  }
 }
 if(!g.baking&&g.autoBake){
  const i=nextTray(g)
  if(bake(g,i))for(let j=0;j<4;j++)if(g.schedule[(g.slot+j)%4]===i+1){g.slot=(g.slot+j+1)%4;break}
 }
 if(g.door===10&&recipes(g)>=4&&sum(g.bakes)>=14&&g.toys[3])g.door=11
 if(g.seen<11)return
 if(running(g,1)&&g.automatic)g.press=g.paper<g.paperAt
 if(running(g,0)){
  if(!g.shaft&&g.parts<32&&g.iron>=2&&g.planks>=4){g.iron-=2;g.planks-=4;g.shaft=activeSpell(g,3)?18:30}
  if(g.shaft&&!(g.shaft-=.25)){g.parts+=2;g.turned+=2}
 }
 if(g.door===11&&g.machines.filter(Boolean).length>=3&&g.turned>=24)g.door=12
 if(g.seen>=12)railway(g)
}
export function winterProgress(g:Game){
 switch(g.day){
 case 9:return (Math.min(12,wishesMade(g))/12+g.toys.slice(0,3).filter(Boolean).length/3)/2
 case 10:return (Math.min(4,recipes(g))/4+Math.min(14,sum(g.bakes))/14+Number(g.toys[3]>0))/3
 case 11:return (Math.min(3,g.machines.filter(Boolean).length)/3+Math.min(24,g.turned)/24)/2
 default:return g.delivered?1:g.tracks.filter(Boolean).length/5
 }
}
