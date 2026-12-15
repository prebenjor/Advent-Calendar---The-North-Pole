import {test,expect} from 'vitest'
import {fresh,advance,train} from '../src/sim'
import {paperBlock,tunnel,letters,kind} from '../src/chapter'
import {migrate,valid} from '../src/platform'

test('a busy sawmill cannot take the last logs promised to the kiln',()=>{
 const g=fresh()
 g.door=3;g.built.fill(true);g.mode=1;g.logs=8;g.priority=true
 advance(g,250)
 expect(g.logs).toBe(8)
 g.logs+=4;advance(g,250)
 expect(g.kiln).toBe(15)
})
test('switching off a press with wet sheets reports drying until the batch ends',()=>{
 const g=fresh();g.dry=6;g.fire=8
 expect(paperBlock(g)).toContain('Drying')
})
test('underground crews cannot finish a new seam and instantly claim a full cart',()=>{
 const g=fresh();g.seen=g.door=7;g.planks=g.beams=100
 tunnel(g,1);advance(g,90000)
 expect(g.ore).toBe(0)
 advance(g,6000);expect(g.ore).toBe(3)
})
test('a full minute of automation qualifies even when sapling supply nearly runs out',()=>{
 const g=fresh();g.levels=[1,1,1,1,1,2,2]
 advance(g,60000);expect(g.qual).toBe(60)
})
test('a day cannot be played before it has been opened in an imported save',()=>{
 const g=fresh();g.day=1;expect(valid(g)).toBe(false)
})
test('the sawmill makes no boards when ordered to wait for beams',()=>{
 const g=fresh();g.door=5;g.mode=2;g.logs=4;g.trained[1]=true
 advance(g,5000)
 expect(g.planks).toBe(0)
})
test('training Arne does not require restarting the kiln by hand',()=>{
 const g=fresh();g.door=4;g.xp[2]=300;g.logs=15;g.built.fill(true);g.mode=4;g.kilnOn=false
 train(g,2);advance(g,250);expect(g.kiln).toBe(15)
})
test('in-progress saves predate the second furnace load counter',()=>{
 const g=fresh()
 Object.assign(g,{day:8,door:8,seen:8,trained:[true,true,true],done:true,built:Array(6).fill(true),
  printed:180,sorted:36,wishes:[12,12,12],books:[1,0,0],veins:[true,true,false,false],mined:120,
  smelt:6,smelting:true,furnaces:1,ore:30,rock:30})
 const {loadSize,...old}=g
 Object.assign(old,{version:2,sections:old.sections.slice(0,9)})
 const restored=migrate(old)!
 expect(restored.loadSize).toBe(1)
 restored.furnaces=2
 const next=migrate(JSON.parse(JSON.stringify(restored)))!
 advance(next,6000)
 expect(next.iron).toBe(2)
 advance(next,12250)
 expect(next.iron).toBe(6)
 expect(next.loadSize).toBe(0)
 expect(valid(next)).toBe(true)
})
test('each of the 36 writers keeps the same position in an existing wish ledger',()=>{
 const archived=[0,1,2,2,0,1,1,0,2]
 expect(new Set(letters.map(l=>l[0])).size).toBe(36)
 expect(new Set(letters.map(l=>l[1])).size).toBe(36)
 for(let n=0;n<36;n++)expect(kind(n)).toBe(archived[(n%9+Math.floor(n/9)*2)%9])
})
