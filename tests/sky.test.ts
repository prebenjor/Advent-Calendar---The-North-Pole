import {test,expect} from 'vitest'
import {fresh,advance,away} from '../src/sim'
import {sky,activeSpell,cast,loadRack,payload,fly,forecast,plan,skyTick} from '../src/sky'
import {migrate,valid} from '../src/platform'
import {air} from '../src/air'

test('version four keeps the chapter tabs and defaults to local light',()=>{
 const old:Record<string,unknown>={...fresh(),version:4,sections:Array(17).fill(0)}
 for(const k of Object.keys(sky()))delete old[k]
 const g=migrate(old)!
 expect(g.lightMode).toBe(0);expect(g.sections).toHaveLength(21)
 expect(valid({...g,weatherClock:720})).toBe(false)
 expect(valid({...g,aboard:Array(36).fill(true)})).toBe(false)
})
test('a sustained charm becomes permanent and doesn’t consume more sparks',()=>{
 const g=fresh();g.day=g.seen=g.door=17
 cast(g,0);g.recast=true
 expect(activeSpell(g,0)).toBe(true)
 const copy=structuredClone(g)
 away(g,360000);advance(copy,360000);expect(copy).toEqual(g)
 expect(g.practice[0]).toBe(3);expect(g.charm).toBe(0);expect(activeSpell(g,0)).toBe(true)
 expect(g.door).toBe(17);cast(g,1);g.recast=true;advance(g,200000);expect(g.door).toBe(18)
})
test('only named cargo is loaded and a paid survey survives a change of target',()=>{
 const g=fresh();g.seen=g.day=g.door=19
 g.paper=6;g.parcels.fill(1,0,8);loadRack(g,1)
 expect(payload(g).count).toBe(7);expect(payload(g).size).toBe(73)
 fly(g);expect(g.paper).toBe(0);g.pin=1;g.autoMap=true
 for(let i=0;i<400;i++)skyTick(g)
 expect(g.chart[0]).toBe(1);expect(g.flight).toBe(0);expect(g.parcels.filter(Boolean)).toHaveLength(8)
})
test('shelter and waiting respond to the same front, forecasts wrap at twelve minutes',()=>{
 const g=fresh();g.weatherClock=180
 expect(plan(g,0).wait).toBe(true)
 g.policySky=1;const detour=plan(g,0);expect(detour.shelter).toBe(true)
 g.policySky=2;expect(plan(g,0).seconds).toBeGreaterThan(detour.seconds)
 expect(forecast(g,0,12)).toEqual(forecast(g,0))
})
test('light follows local hours with independent weather and light overrides',()=>{
 const noon=new Date(2026,11,12,12)
 expect(air(noon,0,1).day).toBe(1)
 expect(air(noon,4,1).day).toBe(0)
 expect(air(noon,4,1).snow).toBe(0)
 expect(air(new Date(2026,11,12,23),0,4).snow).toBe(1)
})
