import type {Game} from './sim'
import {kind} from './chapter'
import {team,packageInfo} from './hills'
import {forecast,mapped,mastered} from './sky'

export function eve(){
 return {
  baubles:Array<boolean>(9).fill(false),pendulum:0,reserveTime:0,clockMode:0,beats:0,
  sealed:Array<boolean>(12).fill(false),sealing:0,wax:0,autoSeal:false,
  stopsHome:Array<boolean>(12).fill(false),routeChoice:0,routeAuto:true,destinationWish:0,
  flying:false,leg:0,legMax:0,legTarget:0,elapsedEve:0,firstLight:0,aid:0,dawnStars:0,bestEve:0,winters:0,lastStop:0
 }
}
export const ornaments=['Glass star','Carved horse','Woven heart','Brass bell','Red tassel','Gingerbread moon','Silver snowflake','Compass rose','Knitted mitten']
export const clues=['Caught in the net under the sleigh','Carve 8 planks','Fold 12 sheets of paper','Polish 3 fittings','Twist 4 wool','Bake every recipe at least once','Learn all four charms','Ink all seven landmarks','Sew Olav’s mittens']
export const sources=[20,2,5,11,13,10,17,19,14]
export const found=(g:Game)=>[true,g.planks>=8,g.paper>=12,g.parts>=3,g.wool>=4,g.bakes.every(Boolean),mastered(g)===4,mapped(g)===7,g.mittens]
export const hung=(g:Game)=>g.baubles.filter(Boolean).length
export function hang(g:Game,i:number){
 if(g.seen<21||g.baubles[i]||!found(g)[i])return
 if(i===1)g.planks-=8
 if(i===2)g.paper-=12
 if(i===3)g.parts-=3
 if(i===4)g.wool-=4
 g.baubles[i]=true
}
export const rateClock=(g:Game)=>1+g.pendulum+Number(hung(g)>=7)
export const costClock=(g:Game)=>4+g.pendulum*2
export function tune(g:Game){
 if(g.seen<22||g.pendulum>=2||g.parts<costClock(g)||g.iron<6)return
 g.parts-=costClock(g);g.iron-=6;g.pendulum++
}
export function windClock(g:Game){
 if(g.seen<22||g.reserveTime<30||g.beats>=3)return
 g.reserveTime-=30;g.beats++
}
export const places=['Bergen','Reykjavík','Halifax','Vancouver','Honolulu','Wellington','Melbourne','Kyoto','Kolkata','Cape Town','Recife','Lisbon']
export const cards=[
 'A little train goes round the dog’s bed. He lifts his chin each time it passes.',
 'A mitten hangs from the letterbox. Somebody has knitted it a thumb the size of a pea.',
 'The harbour tug gives us two short whistles. Brun answers both.',
 'On the landing, three pairs of slippers point straight at the stairs.',
 'Someone has drawn a sleigh in the sand. We land neatly between the runners.',
 'The washing is out. We miss a white sheet by the width of a whisker.',
 'Marta’s last biscuit goes on a saucer beside a bowl of cherries.',
 'A paper lantern swings in the draught as we slip out.',
 'The first tram of the morning is still asleep in its shed.',
 'A small hand reaches out from under the quilt and finds a bear’s ear.',
 'The sea breeze catches a loose ribbon. Tytte brings it back.',
 'A blue door, a brass knocker and a little boat tucked under the orange tree.'
]
export const recipients=(i:number)=>[i,i+12,i+24]
export const readyBag=(g:Game,i:number)=>recipients(i).every(n=>g.parcels[n]&&g.parcel!==n+1)
export const bags=(g:Game)=>g.sealed.filter(Boolean).length
export const visited=(g:Game)=>g.stopsHome.filter(Boolean).length
export const deadline=720
export function seal(g:Game,i:number){
 if(g.seen<23||g.sealing||g.sealed[i]||!readyBag(g,i)||g.paper<3)return
 g.paper-=3;g.sealing=i+1;g.wax=20
}
export const chooseNext=(g:Game)=>{
 const pending=g.sealed.map((v,i)=>v&&!g.stopsHome[i]?i:-1).filter(i=>i>=0)
 if(g.routeChoice===1)pending.sort((a,b)=>duration(g,a)-duration(g,b))
 if(g.routeChoice===2)pending.sort((a,b)=>forecast(g,a%3).risk-forecast(g,b%3).risk)
 return pending[0]??-1
}
export function duration(g:Game,i:number){
 const w=forecast(g,i%3)
 const detour=g.policySky===1&&w.risk>13
 const wind=detour?12:g.policySky===0&&w.risk>14?16:w.risk
 const cart=recipients(i).reduce((s,n)=>{
  const item=packageInfo(g,kind(n),g.parcels[n])
  return s+item.space+item.weight
 },0)
 const gear=g.mounted[3]?12:0
 const help=Math.floor(team(g).weight/12)+mapped(g)+mastered(g)*2+Number(g.meal>0)*4+Number(g.mounted[0])*3+Number(g.mounted[1])*4
 return Math.max(32,55+i%4*6+wind+Math.ceil(cart/3)-help-gear)
}
export function startLeg(g:Game,i:number){
 if(g.day!==24||g.leg||!g.sealed[i]||g.stopsHome[i]||g.flight||g.trek)return
 g.repeatRun=false;g.autoMap=false;g.dispatchSky=false
 g.legTarget=i+1;g.leg=g.legMax=duration(g,i);g.flying=true
}
// One optional assist per leg. The regular flight always lands on its own.
export function assistFlight(g:Game,choice:number){
 if(!g.flying||!g.leg||g.aid)return
 if(choice===1&&g.sparks){
  g.sparks--;g.leg=Math.max(.25,g.leg-15)
 }else if(choice===2&&g.meal>=30){
  g.meal-=30;g.reserveTime=Math.min(360,g.reserveTime+24)
 }else if(choice===3&&g.cloth[1]){
  g.cloth[1]--;g.leg=Math.max(.25,g.leg-22)
 }else return
 g.aid=choice
}
export function replay(g:Game){
 if(visited(g)!==12)return
 g.stopsHome.fill(false);g.lastStop=0;g.elapsedEve=0;g.firstLight=0
}
export function eveProgress(g:Game){
 if(g.door===21)return (Number(g.baubles[0])+Math.min(4,hung(g)-Number(g.baubles[0])))/5
 if(g.door===22)return g.beats/3
 if(g.door===23)return Math.min(1,bags(g)/3)
 return visited(g)/12
}
export function eveTick(g:Game){
 if(g.door===20&&g.reports.every(Boolean))g.door=21
 if(g.seen<21)return
 if(g.door===21&&hung(g)>=5&&g.baubles[0])g.door=22
 if(g.seen<22)return
 if(g.clockMode===1&&g.reserveTime>=.25)g.reserveTime-=.25
 if(g.time%10===0)g.reserveTime=Math.min(360,g.reserveTime+rateClock(g))
 if(g.door===22&&g.beats===3)g.door=23
 if(g.seen<23)return
 if(!g.sealing&&g.autoSeal&&g.paper>=3){
  const i=g.sealed.findIndex((v,i)=>!v&&readyBag(g,i))
  if(i>=0)seal(g,i)
 }
 if(g.sealing){
  g.wax=Math.max(0,g.wax-(visited(g)>=3?.5:.25))
  if(!g.wax){g.sealed[g.sealing-1]=true;g.sealing=0}
 }
 if(g.door===23&&bags(g)>=3)g.door=24
 if(g.day!==24||!g.flying||!g.leg)return
 const stretch=g.clockMode===2&&g.reserveTime>=.125
 if(stretch)g.reserveTime-=.125
 g.elapsedEve+=stretch?.125:.25
 g.leg-=.25
 if(g.leg)return
 g.aid=0;g.lastStop=g.legTarget;g.stopsHome[g.legTarget-1]=true;g.legTarget=0
 if(g.elapsedEve<=deadline)g.firstLight++
 if(visited(g)===12){
  if(g.firstLight===12)g.dawnStars++
  g.winters++;g.bestEve=Math.min(g.bestEve||Infinity,g.elapsedEve)
  g.flying=false
 }else{
  const next=chooseNext(g)
  if(g.routeAuto&&next>=0)startLeg(g,next)
  else g.flying=false
 }
}
