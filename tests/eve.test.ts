import {test,expect} from 'vitest'
import {fresh,advance,away} from '../src/sim'
import {valid,migrate} from '../src/platform'
import {eve,visited,hang,windClock,seal,recipients,startLeg,assistFlight,deadline,replay} from '../src/eve'
import {nextGift} from '../src/hills'

function december(){
 const old:Record<string,unknown>={...fresh(),version:5,door:20,seen:20,day:20,sections:Array(21).fill(0),
 done:true,trained:[true,true,true],built:Array(6).fill(true),printed:240,books:[1,0,0],sorted:36,wishes:[12,12,12],
 veins:[true,true,false,false],mined:160,gear:[true,false,false,true],planks:500,iron:200,paper:300,parts:32,
 toys:[12,12,12,1],bakes:[5,5,4,1,0,0,0],turned:40,machines:[true,true,true,false],switches:[false,false,false,false],
 tracks:[true,true,true,true],loads:[12,12,12,1],delivered:true,lined:true,woven:24,runs:[4,3,1],wool:8,
 parcels:Array(36).fill(1),trials:10,studies:[true,true,true,true,false],notesUsed:24,certified:true,
 practice:[3,3,0,0],tests:[true,true,true],chart:[2,2,2,2,2,0,0],reports:[1,1,1],stations:[true,true,true]}
 for(const k of Object.keys(eve()))delete old[k]
 return migrate(old)!
}
function night(){
 const g=december()
 g.day=g.seen=g.door=24;g.baubles.fill(true);g.beats=3;g.sealed.fill(true)
 return g
}
test('version five opens the tree and leads to an early departure with nine parcels',()=>{
 const g=december();expect(g.door).toBe(21);g.day=g.seen=21
 for(let i=0;i<5;i++){hang(g,i);hang(g,i)}
 expect(g.parts).toBe(29);advance(g,250);expect(g.door).toBe(22)
 g.day=g.seen=22;advance(g,900000)
 for(let i=0;i<3;i++)windClock(g)
 advance(g,250);expect(g.door).toBe(23);g.day=g.seen=23
 g.autoSeal=true;advance(g,61000)
 expect(g.door).toBe(24);expect(g.sealed.filter(Boolean)).toHaveLength(3);expect(valid(g)).toBe(true)
})
test('every letter goes to one stop and a sealed parcel cannot be repacked',()=>{
 const g=night()
 expect(new Set(g.sealed.flatMap((_,i)=>recipients(i))).size).toBe(36)
 g.method=2;g.refit=true;expect(nextGift(g)).toBe(-1)
 g.sealed[1]=false;g.parcels[1]=0;seal(g,1);expect(g.sealing).toBe(0)
 expect(valid({...g,sealed:Array(12).fill(true)})).toBe(false)
})
test('workshops continue while a saved sleigh and its deadline stay frozen',()=>{
 const g=night();g.sealed[11]=false;g.autoSeal=true;startLeg(g,0);advance(g,10000)
 const copy=migrate(structuredClone(g))!
 expect(copy.flying).toBe(false)
 away(copy,600000)
 expect(copy.leg).toBe(g.leg);expect(copy.elapsedEve).toBe(10);expect(copy.sealed[11]).toBe(true)
 expect(copy.reserveTime).toBeGreaterThan(g.reserveTime)
})
test('stretching time, one favour per flight and manual stop selection',()=>{
 const g=night();g.clockMode=2;g.reserveTime=120;g.routeAuto=false
 startLeg(g,3);advance(g,8000);expect(g.elapsedEve).toBe(4)
 const before=g.leg
 assistFlight(g,1);assistFlight(g,1);expect(g.leg).toBe(before-15)
 advance(g,200000);expect(visited(g)).toBe(1);expect(g.stopsHome[3]).toBe(true)
 expect(g.flying).toBe(false);expect(valid(g)).toBe(true)
})
test('late deliveries still earn the ending and replay retains the workshop and best time',()=>{
 const g=night();g.elapsedEve=deadline+1;startLeg(g,0);advance(g,2000000)
 expect(visited(g)).toBe(12);expect(g.firstLight).toBe(0);expect(g.winters).toBe(1)
 const best=g.bestEve;replay(g);expect(g.bestEve).toBe(best);expect(g.sealed.every(Boolean)).toBe(true)
 expect(visited(g)).toBe(0);expect(g.certified).toBe(true);expect(valid(g)).toBe(true)
 g.clockMode=2;g.reserveTime=360;startLeg(g,0);advance(g,2000000)
 expect(g.dawnStars).toBe(1);expect(g.winters).toBe(2);expect(g.bestEve).toBeLessThan(best)
})
