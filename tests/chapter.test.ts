import {expect,test} from 'vitest'
import {fresh,advance,promote,away} from '../src/sim'
import {assist,chapter,forge,guide,kind,printBook,sortLetter,tunnel,unlock} from '../src/chapter'
import {valid,migrate} from '../src/platform'

function legacy(){
 const g=fresh()
 Object.assign(g,{version:1,levels:[1,1,1,1,1,4,4],door:4,seen:4,day:4,done:true,trained:[true,true,true],xp:[300,300,300],logs:5000,ash:300,coal:300,planks:600,beams:220,mode:4,fuel:3,built:g.built.map(()=>true),sections:[0,1,1,1,1]})
 const old:any={...g}
 for(const key of Object.keys(chapter()))delete old[key]
 return old
}
test('old files migrate once and retain supplies',()=>{
 const old=legacy(),g=migrate(old)!
 expect(g.door).toBe(5);expect(g.sections).toEqual([0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0])
 expect(g.logs).toBe(old.logs);expect(migrate(g)).toEqual(g)
 expect(migrate({...old,done:false,trained:[true,true,false]})?.door).toBe(4)
 expect(migrate({...old,logs:-50})).toBeUndefined()
})
for(const first of [0,1])test('letters, drift order, pocket exhaustion and permanent tools '+first,()=>{
 const g=migrate(legacy())!
 g.seen=5;g.press=true;advance(g,480000);printBook(g,1)
 expect(g.door).toBe(6);g.seen=6
 expect(sortLetter(g,1)).toBe(false);expect(g.sorted).toBe(0)
 for(let i=0;i<3;i++){expect(sortLetter(g,i)).toBe(true);guide(g,i)}
 const clone=structuredClone(g);away(clone,550000);advance(g,550000)
 expect(g).toEqual(clone);expect(g.wishes).toEqual([12,12,12]);expect(sortLetter(g,kind(g.sorted))).toBe(false)
 expect(g.door).toBe(7);expect(valid(g)).toBe(true)
 expect(valid({...g,wishes:[20,20,20]})).toBe(false)
 g.seen=7;tunnel(g,first);advance(g,100000);tunnel(g,1-first);advance(g,600000)
 expect(g.door).toBe(8);expect(g.pockets).toEqual([0,0,0,0])
 const ore=g.ore;advance(g,60000);expect(g.ore-ore).toBe(10)
 g.seen=8;g.furnaces=1;g.smelting=true;advance(g,500000)
 forge(g,3);expect(g.gear[3]).toBe(false)
 forge(g,0);forge(g,3);promote(g)
 expect(g.books[1]).toBe(1);expect(g.gear).toEqual([true,false,false,true]);expect(valid(g)).toBe(true)
})
test('a cold or reserved press never loses resources',()=>{
 const g=migrate(legacy())!;g.seen=5;g.press=true;g.reserve=g.logs;g.levels.fill(0)
 advance(g,22000);expect(g.paper).toBe(0)
 g.reserve=0;advance(g,1000);g.fuel=0;advance(g,20000);expect(g.dry).toBeGreaterThan(0)
 g.fuel=3;advance(g,10000);expect(g.paper).toBe(4)
 unlock(g);expect(g.door).toBe(5)
})
test('manual work can only shorten a job once',()=>{
 const g=migrate(legacy())!;g.day=g.seen=5;g.press=true
 advance(g,250);assist(g);assist(g);expect(g.dry).toBe(8)
 g.day=7;g.dig=90;assist(g);assist(g);expect(g.dig).toBe(60);expect(g.beams).toBe(214)
 g.day=8;g.smelt=12;g.scraps=3;assist(g);assist(g);expect(g.smelt).toBe(8);expect(g.scraps).toBe(1)
})
