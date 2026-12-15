<script lang="ts">
 import {onMount} from 'svelte'
 import {Application,Graphics} from 'pixi.js'
 export let day:number
 export let still:boolean
 export let lit:number
 import {paintAir,type Air} from './air'
 export let atmosphere:Air
 let host:HTMLDivElement,skyCanvas:HTMLCanvasElement
 onMount(()=>{
  if(!day)return paintAir(skyCanvas,()=>({air:atmosphere,still}))
  let disposed=false
  const app=new Application()
  let ready=false
  const destroy=()=>app.destroy(true,{children:true})
  app.init({backgroundAlpha:0,resizeTo:host,antialias:true,resolution:Math.min(devicePixelRatio,2),autoDensity:true}).then(()=>{
   if(disposed){destroy();return}
   ready=true;host.appendChild(app.canvas)
   const paint=new Graphics()
   app.stage.addChild(paint);app.ticker.maxFPS=30
   const flakes=Array.from({length:125},()=>[Math.random(),Math.random(),Math.random()])
   app.ticker.add(()=>{
    paint.clear()
    if(still||document.hidden)return
    const t=performance.now()/1000,w=app.screen.width,h=app.screen.height
    if(day<3||day===12||day===13||day===18||day===20||day===21)for(const [x,y,z] of flakes){
     if(x>atmosphere.snow*1.7)continue
     paint.circle((x*w+Math.sin(t*.45+y*35)*16+t*6)%w,(y*h+t*(8+z*22))%h,.55+1.6*z).fill({color:0xfff9e9,alpha:.25+z*.6})
    }
    if(day===24||day===21)for(const [x,y,z] of flakes.slice(0,72)){
     const u=day===24?(x+t*.028*(1+z))%1:.5+(x-.5)*(.08+y*.43)
     const v=day===24?y*.57:y*.66+.09
     const glow=Math.max(0,Math.sin(t*(1.6+z)+x*80))**6
     paint.circle(w*u,h*v,1.5+glow*2).fill({color:0xffdf93,alpha:.75*glow})
     paint.circle(w*u,h*v,9).fill({color:0xffd673,alpha:.14*glow})
    }
    if(day===17)for(const [x,y,z] of flakes.slice(0,36)){
     const a=t*.45+x*6.28,r=w*(.07+y*.18)
     paint.circle(w*.53+Math.cos(a)*r,h*.56+Math.sin(a)*r*.6+Math.sin(t+z*9)*8,1+z).fill({color:0xffdf88,alpha:.5+.5*Math.sin(t*2+y*55)})
    }
    if(day===3&&lit||day===4||day===8||day===10){
     for(let i=0;i<8;i++)paint.circle(w*.5,h*.55,h*(.07+.032*i)).fill({color:0xffac38,alpha:.017+.008*Math.sin(t*5)})
    }
   })
  }).catch(()=>{})
  return ()=>{disposed=true;if(ready)destroy()}
 })
</script>
<div bind:this={host} class="scene" class:village={!day} class:chapter={day>=5&&day<9} class:rail={day>=9&&day<13} class:hill={day>=13&&day<17} class:sky={day>=17&&day<21} class:eve={day>=21} class:treeScene={day===21} style:background-position={day?(day%2?'0%':'100%')+' '+((day-1)%4>=2?'100%':'0%'):'center'}>{#if !day}<div class="land"></div><canvas class="air" bind:this={skyCanvas}></canvas>{/if}</div>
<style>
.scene{position:absolute;inset:0;background:url(/work.png) no-repeat;background-size:200% 200%;overflow:hidden;pointer-events:none}
.hill{background-image:url(/hill.png)}
.rail{background-image:url(/rail.png)}
.chapter{background-image:url(/chapter.png)}
.eve{background-image:url(/eve.png)}
.sky{background-image:url(/sky.png)}
.village{background:#152948}
.land,.air{position:absolute;inset:0;width:100%;height:100%}
.land{background:url(/village.png) center/cover;filter:url(#land-light)}
.air{mix-blend-mode:screen;z-index:1}
</style>
