import {activeSpell} from './sky'
import type {Game} from './sim'
import {kind,letters} from './chapter'

export function hills(){
 return {
  lead:0,mate:1,trail:0,training:[0,0,0,0],runs:[0,0,0],pairs:[0,1,0,1,0,1],best:[0,0,0],trek:0,trekTime:0,repeatRun:false,
  wool:0,haulWool:0,lined:false,mittens:false,shuttle:false,
  card:[0,1,0,1,2,2],warp:[0,1,0,1,2,2],loom:0,bolt:0,weaving:false,remaining:0,cloth:[0,0,0,0],woven:0,
  parcels:letters.map(()=>0 as number),method:1,filterGift:0,refit:false,packing:false,wrapTime:0,parcel:0,fold:0,
  notesUsed:0,studies:[false,false,false,false,false],trials:0,trialTime:0,testing:false,proofRun:false,certified:false
 }
}
export const herd=['Rim','Brun','Tytte','Grå']
export const trails=['Birch lane','River ice','The pass']
export const pace=[5,2,4,3],pull=[2,5,3,4],grip=[3,2,5,4]
export const rank=(g:Game,i:number)=>Math.floor(g.training[i]/4)
export const runs=(g:Game)=>g.runs.reduce((a,b)=>a+b)
export function team(g:Game){
 const a=g.lead,b=g.mate,t=g.trail
 const footing=grip[a]*2+grip[b]
 const speed=pace[a]*2+pace[b]+rank(g,a)+rank(g,b)
 const load=pull[a]+pull[b]*2+rank(g,b)*2+Number(g.lined)*3
 const familiar=[a===0&&b===1,a===2&&b===3,a===3&&b===1][t]&&rank(g,a)>0&&rank(g,b)>0
 const delay=Math.max(0,[0,12,14][t]-footing)*5
 const seconds=[54,78,110][t]-(g.reports[t]?4:0)-speed*2+delay-(g.studies[2]?8:0)-(familiar?4:0)
 const wool=[2,4,6][t]+Math.floor(load/5)+(familiar?2:0)
 return {seconds,wool,delay,familiar,weight:load*4+(activeSpell(g,0)?16:0),space:g.certified?112:80}
}
export const pathOpen=(g:Game,i:number)=>!i||(i===1?g.runs[0]>=2:g.lined&&g.runs[1]>=2)
export function chooseTrail(g:Game,i:number){
 if(g.trek||!pathOpen(g,i))return
 g.trail=i
 if(!g.runs[i])return
 g.lead=g.pairs[i*2];g.mate=g.pairs[i*2+1]
}
export function hitch(g:Game){
 if(g.leg||g.seen<13||g.trek||!pathOpen(g,g.trail))return
 g.pairs[g.trail*2]=g.lead;g.pairs[g.trail*2+1]=g.mate
 const trip=team(g)
 g.haulWool=trip.wool
 g.trek=g.trekTime=trip.seconds
}
export const threads=['Red wool','Blue linen','Fleece']
export const fabrics=['Webbing','Blanket','Pile','Double cloth']
export const patterns=[[0,1,0,1,0,1],[0,0,2,0,2,0],[2,2,2,1,2,1],[0,1,0,1,2,2]]
export function swatch(g:Game){
 const row=g.warp.slice(0,g.shuttle?6:4)
 const count=(v:number)=>row.filter(x=>x===v).length
 const crosses=row.filter((v,i)=>v===1&&row[(i+1)%row.length]===0).length
 const strength=count(1)+crosses,warmth=count(0)+count(2),soft=count(2)
 const type=strength>=3?(warmth>=4&&soft>=2?3:0):soft>=3?2:1
 return {strength,warmth,soft,type,time:(g.shuttle?16:24)-(activeSpell(g,2)?6:0)}
}
export function weave(g:Game){
 if(g.seen<14||g.loom||!g.wool)return
 const cloth=swatch(g)
 g.wool--;g.loom=cloth.time;g.bolt=cloth.type+1
}
export function sew(g:Game,item:number){
 if(g.seen<14)return
 const c=g.cloth
 if(item===0&&!g.lined&&c[0]>=3&&c[1]>=3&&g.parts>=2){
  c[0]-=3;c[1]-=3;g.parts-=2;g.lined=true
 }
 if(item===1&&!g.mittens&&c[2]>=4&&c[1]>=2){
  c[2]-=4;c[1]-=2;g.mittens=true
 }
 if(item===2&&!g.shuttle&&g.parts>=6&&g.iron>=8){
  g.parts-=6;g.iron-=8;g.shuttle=true
 }
}
export const methods=['Loose','Quick fold','Fitted box','Cloth wrap']
const order=letters.map((l,i)=>letters.slice(0,i+1).filter(p=>p[2]===l[2]).length)
export const readyGift=(g:Game,i:number)=>i<g.sorted&&order[i]<=g.toys[kind(i)]
export const wrapped=(g:Game,k=-1)=>g.parcels.filter((m,i)=>m&&(k<0||kind(i)===k)).length
export function packageInfo(g:Game,k:number,m:number){
 const slim=k===0&&g.trials===10
 const space=[0,12,10,8][m]-(k===1?3:k===2?1:slim?2:0)
 const weight=[0,4,5,3][m]+[1,-1,0][k]
 const paper=[0,6,2,0][m]-(m===1&&g.studies[0]?2:0)
 const wood=m===2?2:0,cloth=m===3?1:0,time=[0,8,16,10][m]
 return {space,weight,paper,wood,cloth,time}
}
export function manifest(g:Game,limit=36){
 let space=0,weight=0
 g.parcels.forEach((m,i)=>{
  if(!m||limit--<=0)return
  const box=packageInfo(g,kind(i),m)
  space+=box.space;weight+=box.weight
 })
 const sled=team(g)
 return {space,weight,trips:Math.max(Math.ceil(space/sled.space),Math.ceil(weight/sled.weight))}
}
export function nextGift(g:Game){
 if(!g.parcels[0])return readyGift(g,0)?0:-1
 return g.parcels.findIndex((m,i)=>!g.sealed[i%12]&&g.sealing!==i%12+1&&readyGift(g,i)&&(!g.filterGift||kind(i)===g.filterGift-1)&&(g.refit?m>0&&m<g.method:!m))
}
export function batch(g:Game){
 const copy={...g,parcels:g.parcels.slice()}
 if(g.parcel)copy.parcels[g.parcel-1]=g.fold
 const before=manifest(copy)
 let count=0
 if(copy.parcels[0]){
  for(let i=nextGift(copy);i!==-1;i=nextGift(copy)){
   copy.parcels[i]=g.method
   count++
  }
 }
 const after=manifest(copy),p=packageInfo(g,0,g.method)
 return {count,space:after.space-before.space,weight:after.weight-before.weight,seconds:p.time*count,paper:p.paper*count,wood:p.wood*count,cloth:p.cloth*count}
}
export function short(g:Game,m:number){
 const p=packageInfo(g,0,m)
 return g.paper<p.paper?'Need '+p.paper+' sheets':g.planks<p.wood?'Need two planks':g.cloth[3]<p.cloth?'Need double cloth':''
}
export function wrap(g:Game){
 if(g.seen<15||g.wrapTime||short(g,g.method))return
 const i=nextGift(g)
 if(i<0)return
 const p=packageInfo(g,kind(i),g.method)
 g.paper-=p.paper;g.planks-=p.wood;g.cloth[3]-=p.cloth
 g.parcel=i+1;g.fold=g.method;g.wrapTime=p.time
}
export const studies=['Cutting plan','Loose chimney','Slip runners','Spring rack','Return freight']
export const fees=[5,7,5,7,4]
export const points=(g:Game)=>Math.min(8,runs(g))+Math.min(8,Math.floor(g.woven/3))+Math.floor(wrapped(g)/3)-g.notesUsed
export function learn(g:Game,i:number){
 if(i===4&&(!g.certified||g.trials!==10))return
 if(g.seen<16||g.studies[i]||points(g)<fees[i]||i%2&&!g.studies[i-1])return
 g.notesUsed+=fees[i];g.studies[i]=true
}
export function trial(g:Game){
 if(g.trials>=10||!g.studies[1]||g.trialTime||g.parts<1||wrapped(g,0)<=g.trials)return
 g.parts--;g.trialTime=24
}
export function proofBlock(g:Game){
 if(!g.studies[3])return 'Draw the spring rack first'
 if(g.certified)return 'Rack fitted'
 if(g.trek)return 'Wait for the team to return'
 if(g.trail!==2)return 'Choose the pass at the stables'
 if(wrapped(g)<24)return 'Pack at least 24 gifts'
 const cargo=manifest(g,24),sled=team(g)
 if(cargo.space>216)return 'Repack to fit 216 spaces'
 if(cargo.weight>3*(sled.weight-16))return 'Lighten the load or train a stronger pair'
 if(g.parts<4||g.cloth[0]<2)return 'Need 4 fittings and 2 webbing'
 return ''
}
export function prove(g:Game){
 if(proofBlock(g))return
 g.parts-=4;g.cloth[0]-=2;g.proofRun=true;hitch(g)
}
export function hillProgress(g:Game){
 if(g.door===13)return (Math.min(2,g.runs[0])+Math.min(2,g.runs[1]))/4
 if(g.door===14)return (Number(g.lined)+Number(g.runs[2]>0)+Math.min(1,g.woven/12))/3
 if(g.door===15)return Math.min(1,wrapped(g)/18)
 return (g.trials/10+Number(g.certified))/2
}
export function hillTick(g:Game){
 if(g.door===12&&g.delivered)g.door=13
 if(g.seen<13)return
 if(!g.trek&&g.repeatRun&&g.wool<80)hitch(g)
 if(g.trek&&!(g.trek-=.25)){
  g.runs[g.trail]++
  g.best[g.trail]=Math.min(g.best[g.trail]||Infinity,g.trekTime)
  for(const i of [g.lead,g.mate])g.training[i]=Math.min(12,g.training[i]+1)
  g.wool+=g.haulWool
  if(g.proofRun){g.certified=true;g.proofRun=false}
 }
 if(g.door===13&&g.runs[1]>=2)g.door=14
 if(g.seen<14)return
 if(!g.loom&&g.weaving)weave(g)
 if(g.loom&&!(g.loom-=.25)){g.cloth[g.bolt-1]++;g.woven++;g.bolt=0
  if(g.remaining&&!--g.remaining)g.weaving=false}
 if(g.door===14&&g.runs[2]&&g.woven>=12)g.door=15
 if(g.seen<15)return
 if(!g.wrapTime&&g.packing&&g.parcels[0])wrap(g)
 if(g.wrapTime&&!(g.wrapTime=Math.max(0,g.wrapTime-.25*(1+Number(g.clockMode===1&&g.reserveTime>=.25)+Number(g.stopsHome.some(Boolean)))))){
  g.parcels[g.parcel-1]=g.fold;g.fold=g.parcel=0
 }
 if(g.door===15&&wrapped(g)>=18)g.door=16
 if(g.seen<16)return
 if(!g.trialTime&&g.testing&&g.trials)trial(g)
 if(g.trialTime&&!(g.trialTime-=.25)&&++g.trials===10)g.testing=false
}
