export const lightChoices=['Local time','Dawn','Day','Dusk','Night']
export const weatherChoices=['Changing weather','Clear','Light snow','Snowfall','Windy snow']
export function air(now:Date,light:number,weather:number){
 const hour=[now.getHours()+now.getMinutes()/60,7.5,12,17,23][light]
 const sun=Math.cos((hour-12.25)*Math.PI/12)
 const day=Math.min(1,Math.max(0,(sun-.06)*1.65))
 const dusk=Math.sin(day*Math.PI)
 // Blend weather over nine-minute intervals. Reopening the calendar keeps the same sky.
 const f=now.getTime()/540000,n=Math.floor(f)
 const phases=[.35,.8,.5,.05,.12,.65,1,.46,.22]
 const snow=weather?[0,0,.26,.65,1][weather]:phases[n%9]+(phases[(n+1)%9]-phases[n%9])*(1-Math.cos(Math.PI*(f-n)))/2
 return {day,dusk,snow:weather?snow:Math.min(1,snow*(1.16-.37*day)),hour}
}
export type Air=ReturnType<typeof air>
export function lighting(a:Air,house=false){
 const night=(1-a.day)*(house?.8:1)
 const haze=a.snow*.06
 return [1.08-night*.85-haze+a.dusk*.2,0,0,0,.012,0,1.05-night*.66-haze,0,0,.016,0,0,1-night*.36-a.dusk*.12,0,.04,0,0,0,1,0].join(' ')
}
export function paintAir(canvas:HTMLCanvasElement,read:()=>{air:Air,still:boolean}){
 const ctx=canvas.getContext('2d')!
 const flakes=Array.from({length:335},()=>[Math.random(),Math.random(),Math.random()])
 let raf=0,last=-100,prev='',elapsed=0,drift=0,fall=0
 function frame(ms:number){
  raf=requestAnimationFrame(frame)
  if(document.hidden||ms-last<40)return
  const {air:a,still}=read(),w=canvas.clientWidth,h=canvas.clientHeight
  const key=[a.hour,a.snow.toFixed(3),w,h,still].join('/')
  if(!w||!h||still&&prev===key)return
  prev=key
  const dt=still?0:Math.min(.1,(ms-last)/1000)
  last=ms;elapsed+=dt
  const t=elapsed,dpr=Math.min(1.5,devicePixelRatio)
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h)
  const night=1-a.day
  const strength=night*(1-a.snow*.56)
  ctx.globalCompositeOperation='lighter'
  function halo(x:number,y:number,r:number,color:string,power:number){
   const bloom=ctx.createRadialGradient(x,y,0,x,y,r)
   bloom.addColorStop(0,color);bloom.addColorStop(1,'transparent')
   ctx.globalAlpha=power;ctx.fillStyle=bloom;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  if(strength>.02){
   // Successive translucent curtains move at different heights and speeds.
   for(let j=0;j<2;j++){
    const length=h*(.14+j*.05)
    const ribbon=ctx.createLinearGradient(0,0,0,-length)
    ribbon.addColorStop(0,'transparent');ribbon.addColorStop(.09,j?'#46fca7':'#54f2de')
    ribbon.addColorStop(.4,j?'#4999bb':'#526db2');ribbon.addColorStop(1,'transparent')
    ctx.fillStyle=ribbon
    for(let x=0;x<w;x+=3){
     const u=x/w,k=7*u+t*.17+j*4
     const y=h*(.155+.049*Math.sin(k)+.021*Math.cos(2.5*k-t*.28)+.004*Math.sin(55*u+t)+j*.03)
     ctx.globalAlpha=strength*(.42+.21*Math.cos(k*2)+.09*Math.cos(u*112+t*.7)+.06*Math.cos(u*250-t))
     ctx.setTransform(dpr,0,-.19*dpr,dpr,x*dpr,y*dpr)
     ctx.fillRect(0,-length,3.25,length)
    }
   }
   ctx.setTransform(dpr,0,0,dpr,0,0)
  }
  halo(w*(a.hour<12?.2:.8),h*.18,w*.4,'#ffa956',a.dusk*.42)
  // Follow the stream and snow banks in the original cover-cropped painting.
  const sw=Math.max(w,h*1.5),sh=sw/1.5
  for(let i=0;i<46;i++){
   const y=.62+i*.006
   const x=.615+.13*(y-.62)+.026*Math.sin(y*28)+.025*Math.sin(i*17+t*.5)
   ctx.fillStyle=i%3?'#77f1d5':'#ffc373'
   ctx.globalAlpha=(.12+.12*Math.sin(i*7+t*1.4))*(.25+strength)
   ctx.fillRect((x-.5)*sw+w/2,(y-.5)*sh+h/2,sw*(.004+.009*Math.sin(i*11+t*.7)),1.2)
  }
  const wind=4+36*a.snow**3+Math.sin(t*.44)*9*a.snow
  drift+=dt*wind;fall+=dt*(19+a.snow*16)
  for(const [x,y,z] of flakes){
   const twinkle=Math.max(0,Math.sin(t*(.7+z)+x*83+y*31))**14
   if(twinkle>.03){
    const sx=(x-.5)*sw+w/2,sy=(y-.5)*sh+h/2
    ctx.globalAlpha=twinkle*(.75-.5*a.snow)
    ctx.fillStyle=y<.28?'#b6eeff':'#ffedbb'
    if(y>.61&&Math.abs(x-(.63+.026*Math.sin(y*28)))<.075){
     ctx.fillStyle=z<.5?'#67e8d1':'#ffc577'
     ctx.fillRect(sx+Math.sin(t+x*45)*3,sy,3+z*13,1.3)
    }else if(y>.53||y<.23&&night>.45){
     ctx.fillRect(sx-2,sy,5,1);ctx.fillRect(sx,sy-2,1,5)
    }
   }
   if(z>a.snow)continue
   const depth=.35+y*1.4
   const px=(x*w+drift*depth+12*Math.sin(t*.6+z*87)+w)%w,py=(z*3471+fall*depth)%h
   ctx.globalAlpha=Math.min(1,(a.snow-z)*24)*(.38+night*.34)*(.65+y*.35)
   ctx.fillStyle='#fff8e7';ctx.beginPath();ctx.arc(px,py,.45+y*1.55,0,Math.PI*2);ctx.fill()
  }
  ctx.globalAlpha=1
 }
 raf=requestAnimationFrame(frame)
 return ()=>cancelAnimationFrame(raf)
}
