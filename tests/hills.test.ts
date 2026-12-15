import {test,expect} from 'vitest'
import {fresh,advance,away} from '../src/sim'
import {migrate,valid} from '../src/platform'
import {finished,mineCycle,sheets} from '../src/chapter'
import {hills,team,chooseTrail,hitch,swatch,patterns,wrap,wrapped,batch,manifest,readyGift,learn,trial,prove,points} from '../src/hills'

function stable(){
 const old:Record<string,unknown>={...fresh(),version:3,door:12,day:12,seen:12,sections:Array(13).fill(0),spent:27,
 done:true,trained:[true,true,true],built:Array(6).fill(true),printed:240,books:[1,0,0],sorted:36,wishes:[12,12,12],
 veins:[true,true,false,false],mined:160,gear:[true,false,false,true],planks:500,iron:200,paper:300,parts:32,
 toys:[12,12,12,1],bakes:[5,5,4,1,0,0,0],turned:40,machines:[true,true,true,false],switches:[false,false,false,false],
 tracks:[true,true,true,true],loads:[12,12,12,1],delivered:true}
 for(const k of Object.keys(hills()))delete old[k]
 return migrate(old)!
}
function hall(){
 const g=stable()
 Object.assign(g,{seen:16,day:16,door:16,lined:true,woven:24,cloth:[5,5,4,4],runs:[4,3,1],trail:2})
 g.parcels.fill(2)
 return g
}
test('a delivered v3 sled opens the gate and keeps timber spending separate',()=>{
 const g=stable()
 expect(g.door).toBe(13);expect(g.spent).toBe(27);expect(g.notesUsed).toBe(0)
 expect(valid(g)).toBe(true);expect(migrate(g)).toEqual(g)
 expect(valid({...g,mate:g.lead})).toBe(false)
 expect(valid({...g,parcels:Array(35).fill(0)})).toBe(false)
})
test('favourite pairs, personal records and route recall survive a reload',()=>{
 const g=stable();g.day=g.seen=13
 const slow=team(g)
 g.repeatRun=true;advance(g,140000);g.repeatRun=false;advance(g,50000)
 expect(team(g).familiar).toBe(true);expect(team(g).seconds).toBeLessThan(slow.seconds)
 chooseTrail(g,1);g.lead=2;g.mate=3;hitch(g);chooseTrail(g,0)
 expect(g.trail).toBe(1);advance(g,90000);chooseTrail(g,0)
 expect([g.lead,g.mate]).toEqual([0,1]);expect(g.best[1]).toBeGreaterThan(0)
 expect(valid(g)).toBe(true)
})
test('a counted loom order keeps its paid first bolt and stops offline',()=>{
 const g=hall();g.shuttle=true
 for(let i=0;i<4;i++){g.warp=patterns[i].slice();expect(swatch(g).type).toBe(i)}
 g.wool=5;g.weaving=true;g.remaining=3;advance(g,1000)
 g.warp=patterns[1].slice()
 const copy=migrate(structuredClone(g))!
 advance(g,120000);away(copy,120000);expect(copy).toEqual(g)
 expect(g.wool).toBe(2);expect(g.weaving).toBe(false);expect(g.cloth).toEqual([5,7,4,5])
})
test('repacking respects the named ledger, materials and batch forecast',()=>{
 const g=hall();g.method=3;g.refit=true;g.filterGift=1
 const before=manifest(g),plan=batch(g)
 expect(plan.count).toBe(12);expect(plan.space).toBe(-24)
 g.packing=true;advance(g,150000)
 expect(g.cloth[3]).toBe(0);expect(wrapped(g)).toBe(36);expect(manifest(g).space).toBe(before.space-8)
 expect(g.parcels[0]).toBe(3);expect(g.parcels[1]).toBe(2);expect(valid(g)).toBe(true)
 g.toys[0]=1;expect(readyGift(g,4)).toBe(false);expect(valid(g)).toBe(false)
})
test('Liv gets the first parcel by hand and editing the method does not spend twice',()=>{
 const g=hall();g.parcels.fill(0);g.packing=true
 advance(g,20000);expect(wrapped(g)).toBe(0)
 wrap(g);g.method=2;wrap(g);advance(g,8000)
 expect(g.paper).toBe(294);expect(g.parcels[0]).toBe(1)
})
test('both trials stay finished with twelve engines, including after a long absence',()=>{
 const g=hall(),vat=sheets(g),cycle=mineCycle(g)
 learn(g,1);expect(points(g)).toBe(28)
 for(let i=0;i<5;i++)learn(g,i)
 expect(points(g)).toBe(4);expect(sheets(g)).toBe(vat+2)
 trial(g);g.testing=true;prove(g)
 expect(valid(g)).toBe(true);away(g,7200000)
 expect(g.trials).toBe(10);expect(g.testing).toBe(false);expect(g.door).toBe(17);expect(finished(g)).toBe(false)
 expect(g.parts).toBe(18);expect(g.spent).toBe(0)
 learn(g,4);expect(mineCycle(g)).toBe(cycle-1);expect(valid(g)).toBe(true)
})
