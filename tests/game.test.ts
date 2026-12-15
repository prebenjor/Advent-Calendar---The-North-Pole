import {test,expect} from 'vitest'
import {fresh,advance,away,manual,buy,ship,build,land,recruit,train,promote,rates,floor,deposit} from '../src/sim'
import {projects} from '../src/content'
test('watch and elapsed time',()=>{
 const g=fresh();away(g,28800000);expect(g.watch).toBe(1080000);expect(g.time).toBe(7200)
 advance(g,1000,true);expect(g.time).toBe(7205);away(g,999999999);expect(g.watch).toBe(1800000)
})
test('fractional frames and absence agree',()=>{
 const g=fresh();g.levels=[1,1,1,1,1,3,3];const other=structuredClone(g)
 for(let i=0;i<600;i++)advance(g,100)
 away(other,60000);expect(g).toEqual(other)
})
for(const reverse of [false,true])test('four doors '+reverse,()=>{
 const g=fresh()
 const wait=(condition:()=>boolean)=>{let n=0;while(!condition()&&n++<4000)advance(g,1000);expect(condition(),JSON.stringify(g)).toBe(true)}
 for(let i=0;i<100;i++){manual(g,true);manual(g,false);advance(g,500)}
 for(let i of [0,1,2,5,6,5,6,3,4,5,6,5,6]){
  const l=g.levels[i];wait(()=>{buy(g,i);return g.levels[i]>l})
 }
 deposit(g);wait(()=>g.logs+g.order>=2400&&g.qual===60);ship(g);expect(g.door).toBe(2)
 console.log('order',g.time)
 for(const i of reverse?[0,2,1,3,4,5]:[0,1,2,3,4,5]){
  g.target=i
  wait(()=>g.planks>=projects[i].p&&g.beams>=projects[i].b);build(g,i);wait(()=>g.built[i])
  if(i===0&&!reverse){land(g,'old',1);land(g,'nursery',1)}
  if(i===3)console.log('roof',g.time)
 }
 wait(()=>g.door===4)
 for(const i of [0,1,2]){
  if(i===1)g.mode=1
  wait(()=>{recruit(g,i);return g.xp[i]>=0})
 }
 wait(()=>g.xp.every(x=>x===300));[0,1,2].forEach(i=>train(g,i))
 console.log('end',g.time);expect(g.done).toBe(true)
 if(reverse)return
 g.mode=4;promote(g);expect(rates(g).rate).toBeGreaterThanOrEqual(floor(g))
 const old=g.time
 wait(()=>rates(g).regular>=3)
 console.log('recovery',g.time-old)
 expect(g.door).toBe(5);expect(g.logs).toBeGreaterThanOrEqual(0)
})
test('reserves and partial batches',()=>{
 const g=fresh();g.door=2;g.logs=10;g.reserve=7;advance(g,5000);expect(g.planks).toBe(0)
 g.reserve=6;advance(g,2000);const b=structuredClone(g);advance(b,3000)
 expect(b.planks).toBe(2);expect(b.logs).toBe(6)
})
import {valid} from '../src/platform'
test('invalid saves stay out',()=>{
 const g=fresh();expect(valid(g)).toBe(true)
 for(const data of [{logs:-1},{version:6},{levels:[1]},{old:20},{trees:NaN},{watch:2000000},{door:4},{age:1e9}])expect(valid({...g,...data})).toBe(false)
})
test('a cold furnace loses the last quarter second and can recover',()=>{
 const g=fresh();g.levels=[1,1,1,1,1,2,2];g.door=3;g.built.fill(true);g.trees=24;g.logs=200;g.mode=4;g.fuel=3;g.coal=10
 advance(g,59750);expect(g.proof).toBe(59.75);g.fuel=0;advance(g,250);expect(g.proof).toBe(0)
 g.fuel=3;advance(g,60000);expect(g.door).toBe(4)
})
test('partial credit, no reversed time, real and accelerated equivalence',()=>{
 const g=fresh();away(g,-500);expect(g.time).toBe(0);away(g,7800000);expect(g.watch).toBe(30000)
 g.levels=[1,1,1,1,1,3,3];const regular=structuredClone(g);advance(g,30000,true);advance(regular,150000)
 regular.watch=0;expect(g).toEqual(regular)
})
