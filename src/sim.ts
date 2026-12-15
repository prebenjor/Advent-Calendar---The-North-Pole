import {chapter,chapterTick,unlock,sawTime,boardYield} from './chapter'
import {eve,eveTick} from './eve'
import {sky,skyTick} from './sky'
import {hills,hillTick} from './hills'
import {winter,winterTick} from './winter'
import {projects} from './content'
export function fresh(){
 return {...eve(),...sky(),...hills(),...winter(),...chapter(),version:6,revision:0,saved:0,day:0,door:1,seen:0,time:0,rem:0,watch:0,
  logs:0,life:0,seeds:0,trees:20,growing:[] as number[],nursery:0,old:0,trunks:0,age:0,
  levels:[0,0,0,0,0,0,0],cut:0,plant:0,order:0,high:0,deposit:false,qual:0,record:0,candidate:0,steady:0,floorCredit:0,
  planks:0,beams:0,scraps:0,built:projects.map(()=>false),job:-1,left:0,target:0,mode:0,batch:0,saw:0,quota:0,
  reserve:0,priority:true,limit:0,spent:0,turn:false,kiln:0,coal:0,ash:0,kilnOn:true,fire:0,fuel:0,burn:0,heat:2,fertilized:false,proof:0,
  xp:[-1,-1,-1],trained:[false,false,false],policy:[true,true,true],promoted:false,budget:30,purse:0,done:false,
  sound:0,ambience:0,still:false,sections:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}
}
export type Game=ReturnType<typeof fresh>
export const plots=(g:Game)=>20+4*Number(g.built[2])-g.old-g.nursery
export const delay=(g:Game)=>Math.max(3,5-g.nursery*(g.fertilized?1:.5))
export const mature=(g:Game)=>Math.max(15,30-5*g.nursery)
export const price=(g:Game,i:number)=>i<5?[8,50,24,100,40][i]:24*2**g.levels[i]
export const available=(g:Game,i:number)=>g.levels[i]<(i<5?1:4)&&(![2,4].includes(i)||g.levels[1]>0)&&(![3,5,6].includes(i)||g.levels[2]>0)
export const active=(g:Game,i:number)=>g.trained[i]&&g.policy[i]
export const percent=(g:Game)=>g.promoted?50:g.built[3]?40:g.door>=2?25:0
export const floor=(g:Game)=>g.record*percent(g)/100
export const heat=(g:Game)=>g.fire>0?(g.burn>=3?4:1):0
export function rates(g:Game){
 let c=g.levels[1]*.5+g.levels[5]*.25,p=g.levels[2]*.5+g.levels[6]*.25
 const tended=Math.max(0,Math.min(g.old,Math.floor((p-.25)*10)))
 p-=tended*.1
 if(active(g,0)) c=p=(c+p)/2
 const yieldN=1+g.levels[3]+Number(g.promoted)+Number(g.mittens)
 const regular=Math.min(c,p,plots(g)/delay(g))*(yieldN+g.books[0]/10)
 const bonus=1+.1*Math.min(g.heat,heat(g))+(g.meal?.15:0)
 return {c,p,tended,yieldN,regular,bonus,rate:Math.max(floor(g),regular*bonus)}
}
export function land(g:Game,kind:'old'|'nursery',n:number){
 if(!g.levels[4]||g[kind]+n<0||plots(g)<=n||kind==='old'&&(!g.built[0]||n>0&&g.old+1>Math.floor((.25+.25*g.levels[6])*10)))return
 g[kind]+=n
 if(n<0)g.growing.push(delay(g))
 else if(g.trees)g.trees--
 else g.growing.pop()
 if(kind==='old')g.age=0
}
function income(g:Game,n:number){
 g.logs+=n
 if(g.promoted)g.purse+=n*g.budget/100
 if(g.deposit&&g.door===1)deposit(g)
}
export function deposit(g:Game){
 const n=Math.min(2400-g.order,Math.max(0,Math.floor(g.logs-g.reserve)))
 g.logs-=n;g.order+=n;g.high=Math.max(g.high,g.order)
}
export function manual(g:Game,cut:boolean){
 if(cut){
  if(!g.trees)return false
  g.trees--;g.seeds++
  const n=1+g.levels[3]+Number(g.promoted)+Number(g.mittens)+(++g.cuts%10===0?g.books[0]:0)
  if(g.tracks[1]&&g.cuts%5===0)g.yard[1]=Math.min(60,g.yard[1]+1)
  g.life+=n;income(g,n)
 }else{
  if(plots(g)<=g.trees+g.growing.length)return false
  if(g.seeds)g.seeds--
  else if(g.trees||g.growing.length)return false
  g.growing.push(delay(g))
 }
 return true
}
export function buy(g:Game,i:number){
 const cost=price(g,i)
 if(!available(g,i)||g.logs<cost)return
 g.logs-=cost;g.levels[i]++
}
export function ship(g:Game){
 if(g.door!==1||g.qual<60||g.logs+g.order<2400)return
 g.logs-=2400-g.order;g.order=0;g.door=2;g.deposit=false
}
export function build(g:Game,i:number){
 const a=projects[i]
 if(!a||g.job>=0||g.built[i]||!a.needs.every(x=>g.built[x])||g.planks<a.p||g.beams<a.b)return
 g.planks-=a.p;g.beams-=a.b;g.job=i;g.left=a.time
 const next=projects.findIndex((p,j)=>!g.built[j]&&j!==i&&p.needs.every(x=>g.built[x]||x===i))
 g.target=next
}
export function recruit(g:Game,i:number){
 const key=(['logs','planks','coal'] as const)[i],cost=[100,80,40][i]
 if(g.door<4||g.xp[i]>=0||g[key]<cost)return
 g[key]-=cost;g.xp[i]=0
 if(i===1&&g.mode===0)g.mode=1
}
export function train(g:Game,i:number){
 if(g.xp[i]!==300||g.trained[i])return
 g.trained[i]=true;g.done=g.trained.every(Boolean);unlock(g)
}
export function promote(g:Game){
 if(!g.trained[0]||g.promoted)return
 g.promoted=true;g.levels[5]=g.levels[6]=0;g.trees=0;g.growing=Array(plots(g)).fill(delay(g))
 g.cut=g.plant=g.steady=g.candidate=0
}
export function recipe(g:Game){
 if(g.mode)return g.mode
 const p=projects[g.target]
 if(!p||g.built[g.target])return 4
 if(g.planks<p.p)return 1
 if(g.beams<p.b)return g.trunks&&g.built[0]?3:2
 return 4
}
function take(g:Game,n:number){
 // Give a waiting kiln time to accumulate a full load, even between saw cycles.
 if(n!==12&&g.priority&&g.built[4]&&g.kilnOn&&!g.kiln&&(!g.limit||g.spent+12<=g.limit)&&g.logs-g.reserve<n+12)return false
 if(g.logs-g.reserve<n||g.limit&&g.spent+n>g.limit)return false
 g.logs-=n;g.spent+=n;return true
}
function mill(g:Game){
 if(g.saw||g.door<2)return
 let m=recipe(g)
 if(m===4)return
 if(m===3&&!g.trunks){
  if(g.mode!==0||!active(g,1))return
  m=2
 }
 if(!take(g,[0,4,8,2][m])){
  if(g.mode!==0||!active(g,1)||m!==1||!g.trunks||!g.built[0]||g.beams>=projects[g.target].b||!take(g,2))return
  m=3
 }
 if(m===3)g.trunks--
 g.saw=sawTime(g);g.batch=m
}
function kiln(g:Game){
 if(!g.built[4]||g.kiln)return
 if(active(g,2)){
  if(g.coal>=30)g.kilnOn=false
  if(g.coal<15)g.kilnOn=true
 }
 if(g.kilnOn&&take(g,12))g.kiln=15
}
export function sustainable(g:Game){
 const demand=recipe(g)
 const saw= g.priority||demand===4?0:[0,4,8,2][demand]/(sawTime(g))
 return g.kilnOn&&Math.min(g.limit?g.limit/60:Infinity,Math.max(floor(g),rates(g).regular))>=.8+saw
}
function tick(g:Game){
 g.time+=.25
 if(g.time%60===0)g.spent=0
 const r=rates(g)
 if(r.regular>=g.candidate&&g.candidate>g.record)g.steady+=.25
 else {g.candidate=r.regular;g.steady=.25}
 if(g.steady>=60)g.record=Math.max(g.record,g.candidate)
 g.qual=r.regular>=2?Math.min(60,g.qual+.25):0
 for(let i=g.growing.length-1;i>=0;i--){
  g.growing[i]-=.25*r.bonus
  if(g.growing[i]<=0){g.growing.splice(i,1);g.trees++}
 }
 g.age+=r.tended*.25
 while(g.age>=mature(g)){g.age-=mature(g);g.trunks++}
 g.cut=Math.min(1.5,g.cut+r.c*r.bonus*.25)
 g.plant=Math.min(1.5,g.plant+r.p*r.bonus*.25)
 const chopped=g.cut>=1&&manual(g,true)
 if(chopped)g.cut--
 if(g.plant>=1&&manual(g,false))g.plant--
 // Count bonus logs too. Carry any credit smaller than one harvest into the next tick.
 const actual=chopped?r.yieldN+(g.cuts%10===0?g.books[0]:0):0
 g.floorCredit=Math.max(0,g.floorCredit+floor(g)*.25-actual)
 if(g.floorCredit>=r.yieldN&&(!chopped||g.floorCredit>r.yieldN)){income(g,Math.floor(g.floorCredit));g.floorCredit%=1}
 if(g.door<2)return
 if(g.left&&!(g.left-=.25)){
  g.built[g.job]=true
  if(g.job===2)g.trees+=4
  if(g.job===3){g.door=3;g.fuel=1}
  if(g.job===5)g.fuel=3
  g.job=-1
 }
 if(g.saw>0){
  g.saw=Math.max(0,g.saw-.25*(1+(g.meal?.25:0)+.1*Math.min(3,Math.max(0,heat(g)-g.heat))))
  if(g.saw<1e-6){
   g.saw=0;g.scraps++
   if(g.batch===1)g.planks+=boardYield(g)
   else g.beams+=g.batch===2?1:2
   if(g.quota&&!--g.quota)g.mode=4
  }
 }
 if(g.kiln&&!(g.kiln-=.25))g.coal+=3+g.books[2]
 if(g.fire&&!(g.fire-=.25))g.ash++
 if(!g.fire&&g.door>=3){
  if(g.fuel===1&&g.scraps){g.scraps--;g.fire=10}
  if(g.fuel===2&&take(g,2))g.fire=10
  if(g.fuel===3&&g.coal){g.coal--;g.fire=6}
  if(g.fuel===4&&g.rock){g.rock--;g.fire=12}
  g.burn=g.fuel
 }
 if(g.priority){kiln(g);mill(g)}else{mill(g);kiln(g)}
 if(g.door===3){
  g.proof=heat(g)===4&&g.fuel===3&&sustainable(g)?g.proof+.25:0
  if(g.proof>=60)g.door=4
 }
 if(g.door>=4){
  chapterTick(g,take)
  winterTick(g)
  hillTick(g)
  skyTick(g)
  eveTick(g)
  const working=[chopped||r.c>0&&(g.trees>0||g.growing.length>0),g.saw>0,g.fire>0]
  for(let i=0;i<3;i++)if(g.xp[i]>=0&&working[i])g.xp[i]=Math.min(300,g.xp[i]+.25)
  if(g.promoted&&g.budget&&!(g.priority&&g.kilnOn&&!g.kiln&&g.logs-g.reserve<12)){
   const i=g.levels[5]<g.levels[6]?5:6,c=price(g,i)
   if(g.purse>=c&&g.logs-g.reserve>=c&&available(g,i)){buy(g,i);g.purse-=c}
  }
 }
}
export function advance(g:Game,ms:number,speed=false){
 const use=speed?Math.min(ms,g.watch):0
 g.watch-=use;g.rem+=ms+4*use
 while(g.rem>=250){g.rem-=250;tick(g)}
}
export function away(g:Game,ms:number){
 g.flying=false
 ms=Math.max(0,ms)
 advance(g,Math.min(ms,7200000))
 g.watch=Math.min(1800000,g.watch+Math.max(0,ms-7200000)/20)
}


