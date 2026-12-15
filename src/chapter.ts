import type {Game} from './sim'

export function chapter(){
 return {
  loadSize:0,tilted:false,braced:false,bellows:false,cuts:0,paper:0,printed:0,press:false,dry:0,books:[0,0,0],pressLevel:0,
  sorted:0,guides:[false,false,false],wishes:[0,0,0],postTime:0,postAuto:true,
  veins:[false,false,false,false],pockets:[0,0,0,0],drift:0,dig:0,mineTime:0,
  ore:0,rock:0,mined:0,haul:false,
  iron:0,smelt:0,furnaces:0,smelting:false,gear:[false,false,false,false],
  axles:0,smelted:0
 }
}
export const titles=['Straight grain','The sawyer’s tables','Clean draught']
export const bookCost=(n:number)=>[24,64,128][n]
export const gifts=['Train','Bear','Boat']
// The order is part of saved progress. A letter keeps its writer, wording and requested gift together.
export const letters=[
 ['Liv','Could I have a train with a little red engine? It has to go round the dog’s bed. I drew you a map on the back.',0],
 ['Nils','My sister says I can borrow her bear on Thursdays. Could I have one for the other days?',1],
 ['Siri','I want a boat with a mast I can take down. There’s a bridge just past our garden.',2],
 ['Asta','The wooden sailor you sent last year still hasn’t got a ship.',2],
 ['Per','Dad cut a ticket window in a shoebox for me. The station’s ready. When can the train come?',0],
 ['Kari','A brown bear please. Dark brown like the end of a loaf.',1],
 ['Eli','Please send a bear for my little brother. He can have the bottom bunk. The bear I mean.',1],
 ['Jon','Two carriages and an engine. One carriage will do if you’re short.',0],
 ['Ola','Can you make a boat that goes straight? Mine always comes back to me.',2],
 ['Mia','A ship for my walnut shell lifeboat.',2],
 ['Tove','A little boat with a blue sail and an anchor that goes all the way down.',2],
 ['Anders','A train with a whistle. Mum says it must be a small whistle.',0],
 ['Pia','Grandpa’s bear has a patch on one paw. Can you put one on mine when you make him?',1],
 ['Gunn','A bear for my sister. She likes the ones with round ears.',1],
 ['Emil','There are six chestnuts waiting at the station. They’d all like to go on the same train.',0],
 ['Sven','There’s a harbour in the washbasin now. It’s open to boats until bath time.',2],
 ['Ella','Grandad drove a green locomotive. Could mine be green too?',0],
 ['Ada','I measured my coat pocket. A bear about as big as a pear would fit.',1],
 ['Otto','Please put a bell on the engine. The cat sleeps across the tracks.',0],
 ['Einar','Could you give the bear a name before you send it? I’ve used all the good ones.',1],
 ['Jonas','My bear needs a friend for the winter. He’s very easy to get along with.',1],
 ['Rune','I made a tunnel out of books. A train can be this high. I’ve put a piece of string in to show you.',0],
 ['Iris','Could I have a fishing boat? I’ve still got the net from the oranges.',2],
 ['Lise','I’d like a dining car for my train. I can do the sandwiches.',0],
 ['Hans','I’d like a polar bear. We can keep the window open a crack.',1],
 ['Anne','I want a sailboat. My cousin says the wind will do all the work.',2],
 ['Kåre','A boat that won’t tip over when I put my penny in it.',2],
 ['Line','Please make my bear smile a bit sideways, like me.',1],
 ['Bo','My train keeps coming apart at the corners. Could you send one with hooks?',0],
 ['Mats','A ferry for two wooden cows, please.',2],
 ['Mona','We came home on the night train. I want one with a lamp like that.',0],
 ['Leif','A bear with a red ribbon. Leave the bow for me. I learnt it on Tuesday.',1],
 ['Rolf','My uncle sails to Bergen. I’d like a ship like his.',2],
 ['Maja','I’ve cut a triangle out of an old sheet. Could you send the rest of the boat?',2],
 ['Tora','Just the engine this year. I’ll ask for the rest next Christmas.',0],
 ['Odin','Could you make a bear as big as the dog? A bit smaller would do.',1]
] as const
export const letterCount=letters.length
export const kind=(n:number)=>letters[n]?.[2]??-1
export const routes=[
 {name:'West · Black ledge',p:80,b:20,pocket:90},
 {name:'East · Red bank',p:40,b:40,pocket:120},
 {name:'Lower coal seam',p:120,b:55,pocket:180},
 {name:'Lower iron seam',p:80,b:70,pocket:240}
]
export const patterns=[
 ['Steel saw',24,'Saw two extra planks in every batch.'],
 ['Twin mould',32,'Cast a third ingot from each furnace load.'],
 ['Deckle frame',20,'Double the sheets from each vat.'],
 ['Wheelwright’s jig',40,'Turn four ingots into a matched pair of train axles.']
] as const
export const cycle=(g:Game)=>10-2*g.pressLevel-Number(g.toys[1]>=6)
export const sheets=(g:Game)=>(g.gear[2]?8:4)+Number(g.studies[0])*2+Number(g.loads[2]>=12)*2
export const boardYield=(g:Game)=>(g.gear[0]?4:2)+Number(g.loads[1]>=24)
export const sawTime=(g:Game)=>(g.built[1]?3:4)-.25*g.books[1]
export const baseYield=(g:Game,i:number)=>Number(g.veins[i])+Number(g.veins[i+2])
export const mineCycle=(g:Game)=>(g.haul?4:6)-Number(g.toys[2]>=6)-Number(g.studies[4])
export const ironYield=(g:Game)=>(g.gear[1]?3:2)+Number(g.loads[0]>=24)
export const finished=(g:Game)=>g.stopsHome.every(Boolean)
export function paperBlock(g:Game){
 if(g.dry)return g.fire?'Drying · '+Math.ceil(g.dry)+'s':'Sheets still wet. Light the stove.'
 if(!g.press)return 'Press stopped'
 if(!g.fire)return 'Light the stove to dry the sheets'
 if(!g.ash)return 'Waiting for ash from Heating'
 if(g.limit&&g.spent+8>g.limit)return 'The timber limit leaves fewer than 8 logs'
 if(g.logs-g.reserve<8)return 'The vat needs 8 logs above the reserve'
 if(g.priority&&g.kilnOn&&!g.kiln&&g.logs-g.reserve<20)return 'The kiln has first pick of the logs'
 return 'Filling the vat'
}
export function unlock(g:Game){
 if(g.done&&g.door===4)g.door=5
 if(g.door===5&&g.printed>=180&&g.books.some(Boolean))g.door=6
 if(g.door===6&&g.sorted>=24)g.door=7
 if(g.door===7&&g.veins[0]&&g.veins[1]&&g.mined>=120)g.door=8
}
export function printBook(g:Game,i:number){
 const cost=bookCost(g.books[i])
 if(g.door<5||!cost||g.paper<cost)return
 g.paper-=cost;g.books[i]++;unlock(g)
}
export function sortLetter(g:Game,i:number){
 if(g.door<6||g.sorted>=letterCount||kind(g.sorted)!==i||g.paper<2)return false
 g.paper-=2;g.wishes[i]++;g.sorted++;g.postTime=0;unlock(g);return true
}
export function guide(g:Game,i:number){
 if(g.door<6||g.guides[i]||!g.wishes[i]||g.paper<40)return
 g.paper-=40;g.guides[i]=true
}
export function tunnel(g:Game,i:number){
 const r=routes[i]
 if(g.door<7||g.dig||g.veins[i]||i>=2&&!g.veins[i-2]||g.planks<r.p||g.beams<r.b)return
 g.planks-=r.p;g.beams-=r.b;g.drift=i;g.braced=false;g.dig=i<2?90:180
}
export function forge(g:Game,i:number){
 if(g.door<8||g.gear[i]||g.iron<patterns[i][1]||i===3&&!g.gear.slice(0,3).some(Boolean))return
 g.iron-=patterns[i][1];g.gear[i]=true
}
// A player may assist each batch once. The underlying job still finishes unattended.
export function assist(g:Game){
 if(g.day===5&&g.dry>2&&g.fire&&!g.tilted){
  g.dry-=2;g.tilted=true
 }else if(g.day===7&&g.dig>30&&g.beams>=6&&!g.braced){
  g.dig-=30;g.beams-=6;g.braced=true
 }else if(g.day===8&&g.smelt>4&&g.scraps>=2&&!g.bellows){
  g.smelt-=4;g.scraps-=2;g.bellows=true
 }
}
export function chapterTick(g:Game,take:(g:Game,n:number)=>boolean){
 if(g.seen<5)return
 if(g.dry){
  if(g.fire&&!(g.dry-=.25)){g.paper+=sheets(g);g.printed+=sheets(g);if(g.tracks[2])g.yard[2]=Math.min(60,g.yard[2]+2);unlock(g)}
 }else if(g.press&&g.fire&&g.ash&&take(g,8)){g.ash--;g.tilted=false;g.dry=cycle(g)}
 if(g.seen<6)return
 const k=kind(g.sorted)
 if(g.postAuto&&g.sorted<letterCount&&g.guides[k]){
  g.postTime=Math.min(15,g.postTime+.25)
  if(g.postTime===15)sortLetter(g,k)
 }
 if(g.seen<7)return
 if(g.veins.some(Boolean))g.mineTime+=.25
 if(g.mineTime>=mineCycle(g)){
  g.mineTime=0
  for(let i=0;i<4;i++)if(g.veins[i]){
   const extra=Math.min(2,g.pockets[i]);g.pockets[i]-=extra
   if(i%2){g.ore+=1+extra;g.mined+=1+extra;if(g.tracks[0])g.yard[0]=Math.min(60,g.yard[0]+1)}else g.rock+=1+extra
  }
  unlock(g)
 }
 if(g.dig&&!(g.dig-=.25)){
  g.veins[g.drift]=true;g.pockets[g.drift]=routes[g.drift].pocket
 }
 if(g.seen<8)return
 if(g.smelt){
  if(!(g.smelt-=.25)){const n=ironYield(g)*g.loadSize;g.iron+=n;g.smelted+=n;g.loadSize=0}
 }else if(g.smelting&&g.furnaces&&g.ore>=3*g.furnaces&&g.rock>=g.furnaces){
  g.loadSize=g.furnaces;g.ore-=3*g.furnaces;g.rock-=g.furnaces;g.bellows=false;g.smelt=g.toys[0]>=6?10:12
 }
}
