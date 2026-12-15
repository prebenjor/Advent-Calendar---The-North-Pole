import {test,expect} from 'vitest'
import {fresh,advance,away} from '../src/sim'
import {migrate,valid} from '../src/platform'
import {winter,layout,draw,bake,install,link,running,wishesMade,nextTray} from '../src/winter'

function eight(){
 const g=fresh()
 Object.assign(g,{version:2,day:8,seen:8,door:8,saved:1000,done:true,trained:[true,true,true],built:Array(6).fill(true),printed:240,books:[1,0,0],sorted:36,wishes:[12,12,12],veins:[true,true,false,false],mined:160,gear:[true,false,false,true],axles:2,planks:500,iron:200,paper:300,coal:1000,beams:120,rock:100,mode:4,fuel:3,sections:Array(9).fill(0)})
 const old:any={...g}
 for(const k of Object.keys(winter()))delete old[k]
 return old
}
test('eight-day save restores Liv’s order and spends her axles once',()=>{
 const g=migrate(eight())!
 expect(g.door).toBe(9);expect(g.axles).toBe(2)
 g.day=g.seen=9;g.toyOn=true;advance(g,250)
 expect(g.axles).toBe(0);expect(g.iron).toBe(200)
 const restored=migrate(structuredClone(g))!
 advance(restored,59750);expect(restored.toys[0]).toBe(1)
 advance(restored,250);expect(restored.iron).toBe(198)
})
test('line drafts are atomic, preserve work, and respect reserves',()=>{
 const g=migrate(eight())!;g.day=g.seen=9;g.toyOn=true;advance(g,10000)
 const left=g.work[0];g.iron=7
 expect(layout(g,[1,0],true,70)).toBe(false);expect(g.benches).toBe(1)
 g.iron=10;expect(layout(g,[1,0],true,70)).toBe(true)
 expect(g.work[0]).toBe(left);layout(g,[0,0],true,60);expect(g.iron).toBe(2)
 g.keep[1]=2;advance(g,120000);expect(g.toys[0]).toBe(1)
})
test('automatic benches never double-book the last recipient',()=>{
 const g=migrate(eight())!;g.day=g.seen=9;g.toyOn=true
 layout(g,[0,0],true,30);advance(g,1600000)
 expect(g.toys[0]).toBe(12);expect(g.jobs).toEqual([0,0])
})
test('bakery, belts, rail cargo and the stable receipt survive a reload',()=>{
 const g=migrate(eight())!;g.day=g.seen=9;g.toyOn=true;advance(g,60000)
 draw(g,1);draw(g,2);layout(g,[0,0],true,50);advance(g,480000)
 expect(wishesMade(g)).toBeGreaterThanOrEqual(12);expect(g.door).toBe(10)
 g.day=g.seen=10
 for(const i of [3,0,1,2]){expect(bake(g,i)).toBe(true);advance(g,37000)}
 g.day=9;draw(g,3);g.day=10;g.schedule=[0,1,2,4];g.autoBake=true
 const b=structuredClone(g);away(b,540000);advance(g,540000);expect(g).toEqual(b)
 expect(g.toys[3]).toBeGreaterThan(0);expect(g.door).toBe(11)
 g.day=g.seen=11;install(g,0);install(g,1);install(g,2)
 expect(running(g,2)).toBe(false);g.switches[1]=false;expect(running(g,2)).toBe(true)
 g.walls=0;expect(nextTray(g)).toBe(3)
 advance(g,380000);expect(g.door).toBe(12)
 g.day=g.seen=12;link(g,0);advance(g,140000)
 expect(g.loads[0]).toBeGreaterThanOrEqual(6);link(g,1);link(g,2)
 advance(g,150000);link(g,3);expect(g.tracks.every(Boolean)).toBe(true)
 g.trainSled=g.sledReady=true;g.nextStop=3;advance(g,50000)
 expect(valid(g)).toBe(true)
 const restored=migrate(structuredClone(g))!;advance(restored,180000)
 expect(restored.delivered).toBe(true);expect(restored.loads[3]).toBe(1);expect(valid(restored)).toBe(true)
})
test('standing orders permanently improve the first three freight destinations',async()=>{
 const {ironYield,boardYield,sheets}=await import('../src/chapter')
 const g=fresh()
 g.loads=[23,23,11,0]
 expect([ironYield(g),boardYield(g),sheets(g)]).toEqual([2,2,4])
 g.loads=[24,24,12,0]
 expect([ironYield(g),boardYield(g),sheets(g)]).toEqual([3,3,6])
})
