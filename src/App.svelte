<script lang="ts">
 import {onMount,tick} from 'svelte'
 import Scene from './Scene.svelte'
 import {names,entries,projects,workers,tools,effects} from './content'
 import {fresh,advance,away,plots,delay,mature,rates,percent,floor,manual,price,available,buy,deposit,ship,build,recipe,heat,sustainable,land,recruit,train,promote,type Game} from './sim'
 import {air,lightChoices,weatherChoices,lighting} from './air'
 import Eve from './Eve.svelte'
 import {eveProgress,hung,bags,visited,places} from './eve'
 import Sky from './Sky.svelte'
 import {skyProgress,mastered,cleared,mapped,payload,spells,sites,coasts} from './sky'
 import Hills from './Hills.svelte'
 import {herd,rank,trails,threads,fabrics,wrapped,points,hillProgress,manifest,team} from './hills'
 import Winter from './Winter.svelte'
 import {toyNames,treats,recipes,sum,motors,speedFor,power,running,stops,wishesMade,winterProgress} from './winter'
 import Chapter from './Chapter.svelte'
 import {finished,baseYield,mineCycle,sawTime,paperBlock,kind,boardYield} from './chapter'
 import {load,save,migrate,sound,carol} from './platform'
 let g=fresh(),ready=false,writing=false,warning='',notice='',modal='',page=1,preview=0,speed=false
 let wallTime=new Date()
 $: atmosphere=air(wallTime,g.lightMode,g.snowMode)
 let file:HTMLInputElement
 let pending:Game|undefined,confirmAction=()=>{},question='',dialog:HTMLDialogElement,panel:HTMLElement
 let last=Date.now(),hold=0,held=false,cutting=false,planting=false,cutTime=0,plantTime=0
 let lockRelease:()=>void=()=>{}
 function estimate(g:Game,i:number){
  const p=projects[i],boards=Math.ceil(Math.max(0,p.p-g.planks)/boardYield(g)),beams=Math.max(0,p.b-g.beams)
  const joints=Math.min(Math.ceil(beams/2),g.trunks),ordinary=Math.max(0,beams-joints*2)
  return {time:(boards+joints+ordinary)*(sawTime(g)),logs:4*boards+2*joints+8*ordinary,saved:8*(beams-ordinary)-2*joints}
 }
 const fmt=(n:number)=>Math.floor(n).toLocaleString('en-US')
 const unit=(n:number,word:string)=>word+(n===1?'':'s')
 const amount=(n:number,word:string)=>fmt(n)+' '+unit(n,word)
 const sec=(n:number)=>Math.floor(n/60)+'m '+Math.floor(n%60)+'s'
 const labels=[[],['Grove','Tools','Land','Order'],['Blueprint','Sawmill','Supply'],['Stove','Heat','Supply'],['Crew','Promotion','Supply'],['Vat','Bindery','Supply'],['Letters','Guides','Filed letters'],['Tunnels','Haulage','Supply'],['Furnace','Patterns','Liv’s order'],['Catalogue','Line','Names'],['Oven','Rota','Recipe book'],['Machines','Power','Controls'],['Stations','Train','Sled'],['Pair','Trails','Training'],['Loom','Patterns','Sewing'],['Table','Batch','Cargo'],['Studies','Engines','Field test'],['Charms','Practice','Gifts'],['Fittings','Load','Circuits'],['Chart','Survey','Logbook'],['Outlook','Instruments','Flights'],['Branches','Keepsakes','Collection'],['Clock','Gears','Allocation'],['Bags','Tags','Yard'],['Flight','Route','Postcards']]
 const goals=['','Send 2,400 logs to the workshop','Finish the workshop roof','Run the furnace on charcoal for one minute','Train all three workers','Make 180 sheets and print a book','File 24 Christmas wishes','Open the upper seams and mine 120 iron ore','Turn two axles for Liv’s train','Fill 12 wishes across all three toys','Bake 14 trays, learn four recipes and make a house','Build three machines and turn 24 fittings','Deliver the practice sled by rail','Run Birch lane twice, then cross the river twice','Weave 12 bolts and cross the pass in a lined harness','Wrap 18 named gifts','Fit ten engines and test the spring rack','Master Feather stone and one other charm','Fly all three practice circuits','Chart five landmarks','Bring a report home from each valley and coast','Hang the glass star and four more ornaments','Wind all three clock weights','Seal three bags to leave early','Deliver all 36 wishes before heading home']
 $: d=g.day
 $: tab=labels[d][g.sections[d]]
 $: r=rates(g)
 $: empty=plots(g)-g.trees-g.growing.length
 $: next=g.levels[1]?g.levels[2]?3:2:g.levels[0]?1:0
 $: total=g.logs+g.order
 $: canShip=g.door===1&&g.qual>=60&&total>=2400
 $: bill=projects[g.target]
 $: ended=finished(g)
 $: flame=heat(g)
 $: status=['',amount(g.logs,'log')+' · '+r.rate.toFixed(2)+'/s',amount(g.planks,'plank')+' · '+amount(g.beams,'beam'),flame+' heat · '+fmt(g.coal)+' charcoal',g.trained.filter(Boolean).length+' of 3 trained',fmt(g.paper)+' sheets · '+amount(g.books.reduce((a,b)=>a+b,0),'book'),g.sorted+' / 36 letters · '+g.paper+' sheets',fmt(g.rock)+' coal · '+fmt(g.ore)+' ore',fmt(g.iron)+' ingots · '+amount(g.gear.filter(Boolean).length,'pattern')+' fitted',wishesMade(g)+(wishesMade(g)===1?' wish':' wishes')+' filled · '+amount(g.walls,'wall'),recipes(g)+' of 7 recipes · '+amount(sum(g.bakes),'tray'),g.parts+' fittings · '+g.turned+' turned',sum(g.loads)+' freight delivered · '+g.rock+' coal',g.wool+' wool · '+team(g).weight+' kg pull',g.wool+' wool · '+g.woven+' bolts woven',wrapped(g)+' / 36 wrapped · '+manifest(g).space+' spaces',points(g)+' notes · '+g.trials+' / 10 engines',mastered(g)+' charms learned · '+g.sparks+' sparks',payload(g).count+' parcels · '+payload(g).kg+' kg',mapped(g)+' / 7 landmarks · '+g.paper+' sheets',cleared(g)+' / 3 weather reports',hung(g)+' / 9 ornaments',Math.floor(g.reserveTime)+' seconds saved',bags(g)+' / 12 sealed',visited(g)*3+' / 36 wishes delivered']
 $: hints=['',
  !g.trees&&!g.growing.length?'Plant saplings':tools.some((_,i)=>available(g,i)&&price(g,i)<=g.logs)?'Tools available':r.c>r.p?'Planting is behind':'',
  g.job>=0?projects[g.job].name+' · '+sec(g.left):recipe(g)!==4&&!g.saw?'Check saw supplies':bill&&g.planks>=bill.p&&g.beams>=bill.b?'Ready to build':'',
  !flame?'Fire out':g.ash>=20&&!g.fertilized?'Ready to fertilize':'',
  g.xp.some((n,i)=>n===300&&!g.trained[i])?'Training ready':'',paperBlock(g),g.sorted===36?'Post cleared':g.paper<2?'Out of paper':g.guides[kind(g.sorted)]&&g.postAuto?'Sorting':'Sort by hand',g.dig?'Digging':'',g.smelting&&!g.smelt?'Check mine supplies':'']
 function checkpoint(){
  if(!writing)return
  g.saved=Date.now()
  save(g).catch(e=>{writing=false;warning=e.message})
 }
 function open(m:string){
  g.flying=false
  modal=m
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
 }
 function close(){modal='';dialog.close()}
 function ask(text:string,fn:()=>void){question=text;confirmAction=fn;open('Confirm')}
 function journal(i:number){page=i;open('Workshop journal')}
 function update(fn:()=>void){
  const previousStop=g.lastStop,oldDoor=g.door,wasFinished=finished(g),done=g.done,bench=g.built[0],door=g.door
  fn();if(g.door===8&&g.axles===2)g.door=9;g=g
  if(g.lastStop&&previousStop!==g.lastStop&&!finished(g))sound(g,523+visited(g)*32)
  if(!wasFinished&&finished(g)){checkpoint();carol(g);journal(32)}
  else if(oldDoor===20&&g.door===21)journal(31)
  else if(oldDoor===16&&g.door===17)journal(30)
  else if(oldDoor===12&&g.door===13)journal(29)
  else if(oldDoor===8&&g.door===9)journal(28)
  else if(!done&&g.done){checkpoint();journal(27)}
  else if(!bench&&g.built[0]&&!dialog.open)journal(25)
  if(door<g.door){notice='Door '+g.door+' is ready';sound(g,880);checkpoint()}
 }
 function select(i:number){g.sections[g.day]=i;if(panel)panel.scrollTop=0}
 function enter(i:number,s?:number){
  preview=0
  if(i>g.door){notice=goals[i-1]+' to open door '+i+'.';return}
  if(i!==24)g.flying=false
  if(i===24){speed=false;g.autoMap=false;g.repeatRun=false;g.dispatchSky=false}
  notice='';cutting=planting=false;g.day=i;sound(g,660)
  if(s!==undefined)select(s)
  if(i>g.seen){g.seen=i;journal(i)}
  tick().then(()=>{if(panel)panel.scrollTop=0;document.querySelector('aside button.on')?.scrollIntoView({block:'nearest'})})
  checkpoint()
 }
 function purchase(i:number){
  const go=()=>update(()=>buy(g,i))
  if(g.logs-price(g,i)<g.reserve)ask('Use reserved logs for '+tools[i]+'?',go);else go()
 }
 function hire(i:number){
  const go=()=>update(()=>recruit(g,i))
  if(i===0&&g.logs-100<g.reserve)ask('Use reserved logs to recruit Olav?',go)
  else go()
 }
 function action(c:boolean){
  if(c){cutting=!cutting;cutTime=0}
  else{planting=!planting;plantTime=0}
  if(c?cutting:planting){manual(g,c);g=g;sound(g,c?196:330)}
 }
 function run(ms:number){
  if(warning.startsWith('Another')||!ready)return
  update(()=>{
   if(document.hidden)g.flying=false
   if(!document.hidden&&ms<2000){
    if(cutting){cutTime+=ms;while(cutTime>=1000/(2+g.levels[0])){manual(g,true);cutTime-=1000/(2+g.levels[0])}}
    if(planting){plantTime+=ms;while(plantTime>=500){manual(g,false);plantTime-=500}}
   }
   if(ms>7200000&&!document.hidden)away(g,ms)
   else advance(g,ms,speed&&!document.hidden)
   if(!g.watch)speed=false
  })
 }
 function poll(){const now=Date.now();run(Math.max(0,now-last));last=now}
 function pauseTrip(){if(g.flying){g.flying=false;checkpoint()}}
 function visibility(){g.flying=false;poll();speed=cutting=planting=false;checkpoint();sound(g,0)}
 async function start(){
  try{
   g=await load();writing=true
   if(g.saved){
    const elapsed=Math.max(0,Date.now()-g.saved),old=g.watch
    away(g,elapsed)
    if(elapsed>=60000)notice='Away for '+sec(elapsed/1000)+' · Worked '+sec(Math.min(7200,elapsed/1000))+' · Banked '+sec((g.watch-old)/1000)
   }
   checkpoint()
  }catch{warning='Temporary session. Save unavailable. Export a copy before leaving.'}
  last=Date.now();ready=true
 }
 onMount(()=>{const timer=setInterval(()=>wallTime=new Date(),10000);return ()=>clearInterval(timer)})
 onMount(()=>{
  if(navigator.locks)navigator.locks.request('north-pole-save',{ifAvailable:true},async lock=>{
   if(!lock){
    try{g=await load()}catch{}
    warning='Another tab is playing. Close it, then reload here.';ready=true;return
   }
   await start();await new Promise<void>(resolve=>lockRelease=resolve)
  })
  else start()
  const id=setInterval(poll,100),auto=setInterval(checkpoint,15000)
  window.addEventListener('blur',pauseTrip);document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',checkpoint)
  Object.assign(window,{render_game_to_text:()=>JSON.stringify({screen:names[d],modal,tab,goal:goals[g.door],rates:r,warning,...g}),advanceTime:(ms:number)=>{run(ms);last=Date.now()}})
  return ()=>{clearInterval(id);clearInterval(auto);window.removeEventListener('blur',pauseTrip);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',checkpoint);lockRelease()}
 })
 function download(){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...g,saved:Date.now()})],{type:'application/json'}));a.download='North-Pole.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 async function read(file?:File){
  if(!file)return
  try{pending=migrate(JSON.parse(await file.text()));if(!pending)throw Error()
   ask('Load the save at door '+pending.door+' and '+fmt(pending.logs)+' logs? This replaces your current game.',()=>{g=pending!;speed=cutting=planting=false;notice='';sound(g,0);checkpoint()})
  }catch{question='That file is damaged or belongs to another edition. Your shift is unchanged.';open('Import failed')}
 }
 function point(i:number){clearTimeout(hold);held=false;hold=window.setTimeout(()=>{preview=i;held=true},480)}
 
</script>

{#snippet object(i:number)}
 <span class="object" class:miniToy={i>=4&&i<8} aria-hidden="true" style:background-position={(i%4)*100/3+'% '+Math.floor(i/4)*100/3+'%'}></span>
{/snippet}
{#snippet picture(index:number)}
 <span aria-hidden="true" class="art" style:background-position={(index%4)*100/3+'% '+Math.floor(index/4)*100/3+'%'}></span>
{/snippet}
{#snippet upgrade(i:number)}
 {#if available(g,i)}
 <button class="row" disabled={g.logs<price(g,i)} onclick={()=>purchase(i)}>
 <span><b>{tools[i]} {i>4?g.levels[i]+1:''}</b><small>{effects[i]}</small></span><strong>{price(g,i)} logs</strong>
 </button>
 {/if}
{/snippet}

{#snippet supply()}
 <h2>Timber stores</h2>
 <p>{amount(g.logs,"log")} in store · {r.rate.toFixed(2)}/s from Forestry</p>
 <label>Hold in reserve <input type="number" min="0" value={g.reserve} onchange={e=>g.reserve=Math.max(0,Math.floor(+e.currentTarget.value))}></label>
 <label>Limit per minute <input type="number" min="0" value={g.limit} onchange={e=>g.limit=Math.max(0,Math.floor(+e.currentTarget.value))}></label>
 <small>Zero allows unlimited use. Spent {g.spent} this minute.</small>
 <label>First claim <select bind:value={g.priority}><option value={true}>Kiln</option><option value={false}>Sawmill</option></select></label>
 <p>Sawmill · {recipe(g)===4?'Idle':g.saw?'Sawing':recipe(g)===3&&!g.trunks?'Needs a mature trunk':'Waiting for logs or allowance'}</p>
 {#if g.built[4]}<p>Kiln · {g.kiln?'Firing':g.kilnOn?'Needs 12 available logs':'Paused'}</p>{/if}
 <button onclick={()=>enter(1,1)}>Visit Forestry →</button>
{/snippet}

{#if ready}
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
 <defs>
 {#each ['house-light','land-light'] as id,i}
 <filter {id} color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%">
 <feColorMatrix in="SourceGraphic" values={lighting(atmosphere,!i)} result="base"/>
 <feColorMatrix in="SourceGraphic" values="0 0 0 0 1 0 0 0 0 .62 0 0 0 0 .16 2 2 -2 0 -2.12" result="amber"/>
 <feComposite in="amber" in2="SourceAlpha" operator="in" result="window"/>
 <feGaussianBlur in="window" stdDeviation={i?6:2} result="halo"/>
 <feComposite in="window" in2="halo" operator="arithmetic" k2={.12+.75*(1-atmosphere.day)} k3={.15+1.7*(1-atmosphere.day)} result="lit"/>
 <feBlend in="base" in2="lit" mode="screen"/>
 </filter>
 {/each}
 </defs>
</svg>
<main class:holy={d===24} class:still={g.still} class:home={!d}>
 {#if warning}<div class="warn">{warning} <button onclick={()=>location.reload()}>Reload</button></div>{/if}
 {#if warning.startsWith('Another')}
 <div style="margin:auto">Read only · Door {g.door} · {amount(g.logs,"log")} · {amount(g.planks,"plank")}</div>
 {:else if !d}
 <Scene {atmosphere} day={0} still={g.still} lit={g.seen}/>
 <div class="shade"></div>
 <header><button onclick={()=>journal(ended?32:g.seen||1)}>✧　Journal</button>
 <div class="title"><div>✦　 A N　 A D V E N T　 C A L E N D A R　 ✦</div><h1>The North Pole</h1></div>
 <button onclick={()=>open('Settings')}>⚙　Settings</button></header>
 <div class="grid">
 {#each Array(24) as _,j}
 {@const i=j+1}
 <button class="door" class:opened={i<=g.seen} class:ready={i===g.door&&i>g.seen}
 aria-label={'Door '+i+' '+(names[i]||'Beyond the demo')}
 onpointerenter={e=>{if(e.pointerType==='mouse')preview=i}} onpointerleave={()=>{preview=0;clearTimeout(hold)}}
 onfocus={()=>preview=i} onblur={()=>preview=0} onpointerdown={()=>point(i)} onpointerup={()=>clearTimeout(hold)} onpointercancel={()=>clearTimeout(hold)}
 onclick={event=>{if(!held||event.detail===0)enter(i);held=false}}>
 {#if i<=g.seen}{#if i<5}{@render picture(i-1)}{:else}<span class="art site" class:later={i>8&&i<17} class:hill={i>12&&i<17} class:sky={i>=17&&i<21} class:eve={i>=21} style:background-position={i>8&&i<17?(i-9)%4*100/3+'% 0%':(i%2?0:100)+'% '+((i-1)%4<2?0:100)+'%'}></span>{/if}<small>{names[i]}</small>
 {:else}<span>{i}</span>{#if i===g.door}<small>Open</small>{/if}{/if}
 </button>
 {/each}
 </div>
 <footer>
 {#if preview&&preview<=g.seen}<b>{names[preview]}</b>　{status[preview]}　·　{hints[preview]||'Enter ↗'}
 {:else if preview>g.door}{goals[preview-1]} to open {names[preview]}
 {:else if notice}{notice}
 {:else if !g.seen}✦　 Open door 1 to begin　 ✦
 {:else if ended}All 36 wishes delivered. There’s a letter from Liv in the journal.
 {:else}{g.seen} of 24 workshops open　·　{goals[g.door]}{/if}
 </footer>
 {:else}
 <nav>
 <button onclick={()=>enter(0)}>❄　Calendar</button>
 <div class="stocks"><b>{fmt(g.logs)}</b> {unit(g.logs,"log")}　 <b>{r.rate.toFixed(2)}</b>/s
 {#if g.door>=2}　 ·　 {amount(g.planks,"plank")}　 {amount(g.beams,"beam")}{/if}
 {#if g.door>=3}　 ·　 {fmt(g.coal)} charcoal{/if}</div>
 {#if g.seen===24&&d!==24}<button onclick={()=>enter(24,0)}>Christmas Eve</button>{/if}
 <button class="watch" onclick={()=>open('Pocket watch')}>{@render picture(15)} {speed?'5× ':''}{sec(g.watch/1000)}</button>
 <button onclick={()=>journal(d)}>Journal</button><button aria-label="Settings" onclick={()=>open('Settings')}>⚙</button>
 </nav>
 <div class="spread">
 <aside>{#each names.slice(1,g.door+1) as name,i}<button aria-label={name} class:on={d===i+1} onclick={()=>enter(i+1)}>{i+1}</button>{/each}</aside>
 <article>
 <div class="heading"><span>DECEMBER　{d}</span><h1>{names[d]}</h1></div>
 <div class="painting">
 <Scene {atmosphere} day={d} still={g.still} lit={flame}/>
 <button class="pin" onclick={()=>select(0)}>{['','Woodlot','Worksite','Hearth','Roster','Vat','Letters','Tunnels','Furnace','Catalogue','Oven','Machines','Stations','Pair','Loom','Table','Studies','Charms','Fittings','Chart','Outlook','Branches','Clock','Bags','Flight'][d]}　→</button>
 <button class="pin second" onclick={()=>select(1)}>{['','Tool shed','Sawmill','Flue','Olav','Bindery','Guides','Haulage','Patterns','Line','Rota','Power','Train','Trails','Patterns','Batch','Engines','Practice','Load','Survey','Instruments','Keepsakes','Gears','Tags','Route'][d]}　→</button>
 {#if d===21}
 {#each [[50,8],[43,29],[56,34],[46,42],[61,48],[37,51],[52,56],[41,63],[59,66]] as loc,i}
 {#if g.baubles[i]}<span class="ornament" aria-hidden="true" style:left={loc[0]+'%'} style:top={loc[1]+'%'}>{['✦','♞','♥','♢','❧','☾','❄','✧','♥'][i]}</span>{/if}
 {/each}
 <div class="buildings">{#each labels[d] as title,i}<button class:marked={title===tab} onclick={()=>select(i)}>{title}</button>{/each}</div>
 {:else if d===1}<div class="treebar">{#each Array(plots(g)) as _,i}{@render picture(i<g.trees?4:i<g.trees+g.growing.length?5:6)}{/each}</div>
 {:else if d===2}<div class="buildings">{#each projects.slice(0,4) as p,i}
 <button class:finished={g.built[i]} class:marked={g.target===i} disabled={g.built[i]||g.job===i||!p.needs.every(x=>g.built[x])} onclick={()=>{select(0);g.target=i;g.mode=0;g.quota=0}}>{@render picture(i+8)}{g.built[i]?'✓ ':''}{i===0?'Bench':p.name}</button>
 {/each}</div>
 {:else if d===3}<div class="treebar">{flame?flame+' heat · '+Math.ceil(g.fire)+'s left':'Cold stove'}　{g.fuel===3?sec(g.coal*6)+' in reserve':''}</div>
 {:else if d===24}
 <div class="trailLights">{#each places as place,i}<button title={place} aria-label={place+' bag'} class:homeward={g.stopsHome[i]} class:bound={g.legTarget===i+1&&!g.stopsHome[i]} onclick={()=>{g.destinationWish=i;select(1)}}>{g.stopsHome[i]?'✦':i+1}</button>{/each}</div>
 {:else if d>=17}
 <div class="buildings">{#each labels[d] as title,i}<button class="finished" class:marked={title===tab} onclick={()=>select(i)}>{title}</button>{/each}</div>
 {:else if d>=13}
 <div class="buildings">
 {#each (d===13?herd:d===14?threads.concat('Sewing'):d===15?['Trains','Bears','Boats','Cargo']:['Engines','Field test']) as title,i}
 <button class:finished={d!==13||g.lead===i||g.mate===i} class:working={d===13&&!!g.trek&&(g.lead===i||g.mate===i)||d===14&&!!g.loom&&g.warp.includes(i)} onclick={()=>select(d===13?2:d===14?i===3?2:0:d===15?2:i+1)}>
 <span class="object hill" style:background-position={(d===16?i?0:100:i*100/3)+'% '+(d===16&&i?'33.333%':Math.min(3,d-12)*100/3+'%')}></span>{title}{d===13?' · '+rank(g,i):d===15&&i<3?' · '+wrapped(g,i):''}</button>
 {/each}</div>
 {:else if d>=9}
 <div class="buildings">
 {#if d===9}
 {#each toyNames as name,i}{#if g.designs[i]}<button class:finished={g.toys[i]>0} class:working={g.jobs.includes(i+1)} onclick={()=>select(0)}>{@render object(i+4)}{name} · {g.toys[i]}</button>{/if}{/each}
 {:else if d===10}
 {#each [0,4,5,6] as recipe,i}<button class:finished={!!g.bakes[recipe]} onclick={()=>select(2)}>{@render object(8+i)}{['Buns','Biscuits','Loaves','Rings'][i]}</button>{/each}
 {:else if d===11}
 {#each motors as name,i}<button class:finished={g.machines[i]} class:working={running(g,i)} onclick={()=>select(g.machines[i]?1:0)}>{@render object(12)}{['Lathe','Feed','Cam','Shaft'][i]}</button>{/each}
 {:else}
 <button class:working={!!g.trip} class="finished" onclick={()=>select(1)}>{@render object(13)}{g.express?'Express':'Goods train'}</button>
 {#each Array(g.wagons) as _,i}<button class="finished" onclick={()=>select(1)}>{@render object(14)}Wagon {i+1}</button>{/each}
 <button class:finished={g.trainSled} onclick={()=>select(2)}>{@render object(15)}Sled</button>
 {/if}
 </div>
 {:else if d>4}<div class="treebar">{status[d]}</div>
 {:else}<div class="buildings">{#each workers as w,i}<button class:finished={g.xp[i]>=0} onclick={()=>{select(0);tick().then(()=>document.getElementById(w[0])?.scrollIntoView({block:'nearest'}))}}>{@render picture(12+i)}{w[0]}</button>{/each}</div>{/if}
 </div>
 <div class="caption">
 {#if d===1}
 <div><b>{g.trees}</b> {unit(g.trees,"tree")}　·　{g.growing.length} growing　·　{empty} bare　·　{amount(g.seeds,"sapling")}</div>
 <div class="pair"><button class:on={cutting} onclick={()=>action(true)}>{cutting?'Stop cutting':'Cut trees'}</button>
 <button class:on={planting} onclick={()=>action(false)}>{planting?'Stop planting':'Plant saplings'}</button></div>
 {:else if d===2}
 <div>{amount(g.built.filter(Boolean).length,"section")} built　·　{amount(g.trunks,"mature trunk")}　·　{amount(g.scraps,"offcut")}</div>
 <b>{g.job>=0?projects[g.job].name+' · '+sec(g.left):'Bench free'}　 {g.saw?'Sawing · '+Math.ceil(g.saw)+'s':recipe(g)===4?'Saw idle':recipe(g)===3&&!g.trunks?'Waiting for mature timber':'Check log supply'}</b>
 {:else if d===3}
 <div>{flame} heat　·　{fmt(g.ash)} ash　·　{amount(g.scraps,"offcut")}</div>
 <b>{g.fire?'Fire · '+Math.ceil(g.fire)+'s':'Fire out'}　{g.kiln?'Kiln · '+Math.ceil(g.kiln)+'s':''}</b>
 {:else if d===5}<b>{paperBlock(g)}</b><div>{g.printed} sheets made · {fmt(g.ash)} ash</div>
 {:else if d===6}<b>{amount(g.wishes[0],"train")}　·　{amount(g.wishes[1],"bear")}　·　{amount(g.wishes[2],"boat")}</b><div>{amount(g.guides.filter(Boolean).length,"sorting guide")}</div>
 {:else if d===7}<b>Steady haul · {baseYield(g,0)} coal + {baseYield(g,1)} ore every {mineCycle(g)}s</b><div>{amount(g.veins.filter(Boolean).length,"seam")} open</div>
 {:else if d===8}<b>{fmt(g.ore)} iron ore　·　{fmt(g.rock)} mineral coal</b><div>{amount(g.furnaces,"furnace")} · {g.axles?'Axles reserved':g.door>=9?'At the toy bench':'No axles yet'}</div>
 {:else if d>=21}
 <b>{status[d]}</b>
 <div>{d===21?'The spruce by the gate':d===22?g.beats+' / 3 weights wound':d===23?g.sealing?places[g.sealing-1]+' · '+Math.ceil(g.wax)+'s':'At the sorting table':ended?'Home for Christmas':g.flying?'Over '+places[g.legTarget-1]+' · '+Math.ceil(g.leg)+'s':'Workshop mode · Flight clock paused'}</div>
 {:else if d>=17}
 <b>{status[d]}</b>
 <div>{d===17?g.charm?spells[g.charm-1]+' · '+Math.ceil(g.glow)+'s':'The stone is still':g.flight?'Back in '+Math.ceil(g.flight)+'s':d===18?g.tests.filter(Boolean).length+' / 3 circuits':d===19?sites[g.pin]:coasts[g.region]+' · New reading in '+Math.ceil(60-g.weatherClock%60)+'s'}</div>
 {:else if d>=13}
 <b>{status[d]}</b>
 <div>{d===13?herd[g.lead]+' & '+herd[g.mate]+' · '+trails[g.trail]+(g.trek?' · '+Math.ceil(g.trek)+'s':' · In the yard'):d===14?g.loom?fabrics[g.bolt-1]+' · '+Math.ceil(g.loom)+'s':g.weaving?'Waiting for wool':'Loom at rest':d===15?g.wrapTime?'Tying the parcel · '+Math.ceil(g.wrapTime)+'s':manifest(g).weight+' kg packed':g.certified?'Spring rack fitted':g.proofRun?'On the pass':'Spring rack awaiting trial'}</div>
 {:else if d>=9}
 <b>{status[d]}</b>
 {#if d===9}<div class="liveLine">
 {#each g.jobs.slice(0,g.benches) as job,b}
 <button onclick={()=>select(1)}>{b?'B':'A'}　→　{job?toyNames[job-1]+' · '+Math.ceil(g.work[b]/speedFor(g,b))+'s':g.toyOn?(wishesMade(g)===g.sorted&&(!g.designs[3]||g.toys[3]===8)?'Orders filled':'Waiting'):'Paused'}</button>
 {/each}
 </div>
 {:else if d===10}<div>{g.baking?treats[g.baking-1]+' · '+Math.ceil(g.oven)+'s':!g.fire?'Light the stove':g.autoBake&&g.flour<2?'Grinding flour':'Oven free'}　·　{g.flour} flour　·　{sec(g.meal)} of food</div>
 {:else if d===11}<div>{power(g)} power · {g.shaft?'Lathe · '+Math.ceil(g.shaft)+'s':g.parts>=32?'Fittings shelf full':running(g,0)?g.iron<2||g.planks<4?'Needs 2 iron and 4 planks':'Starting lathe':'Lathe idle'}</div>
 {:else}<div>{g.trip?stops[g.destination]+' · '+Math.ceil(g.trip)+'s':!g.dispatch?'At the platform':!g.rock?'Waiting for coal':'Waiting for freight'}</div>{/if}
 {:else}<div>{workers.map((w,i)=>g.xp[i]>=0?w[0]:'—').join('　　 ')}</div><b>{g.done?'First shift complete':status[4]}</b>{/if}
 </div>
 </article>
 <section>
 <button class="goal" onclick={()=>d<g.door?enter(d+1):ended?journal(32):select(d===1?3:d===8?2:0)}>
 <small>{d<g.door?'NEXT DOOR　 →':ended?'WORKSHOP JOURNAL':'ON THE LIST'}</small>
 {d<g.door?names[d+1]:ended?'A letter from Liv':goals[d]}
 <progress max="1" value={d<g.door?1:d>=21?eveProgress(g):d>=17?skyProgress(g):d>=13?hillProgress(g):d>=9?winterProgress(g):d===1?Math.min(1,total/2400):d===2?g.built.slice(0,4).filter(Boolean).length/4:d===3?g.proof/60:d===4?g.trained.filter(Boolean).length/3:d===5?(Math.min(1,g.printed/180)+Number(g.books.some(Boolean)))/2:d===6?g.sorted/24:d===7?(Number(g.veins[0])+Number(g.veins[1])+Math.min(1,g.mined/120))/3:ended?1:g.gear[3]?.8:g.gear.some(Boolean)?.5:Math.min(.4,g.iron/60)}></progress>
 </button>
 <div class="tabs">{#each labels[d] as name,i}<button class:on={tab===name} onclick={()=>select(i)}>{name}</button>{/each}</div>
 <div class="panel" bind:this={panel}>
 {#if tab==='Supply'}{@render supply()}
 {:else if d>=21}{#key d}<Eve bind:g {tab} {select} {enter} {ask} change={update}/>{/key}
 {:else if d>=17}{#key d}<Sky bind:g {tab} {select} {enter} change={update}/>{/key}
 {:else if d>=13}{#key d}<Hills bind:g {tab} {select} {enter} change={update}/>{/key}
 {:else if d>=9}{#key d}<Winter bind:g {tab} {select} {enter} change={update}/>{/key}
 {:else if d>=5}<Chapter bind:g {tab} {select} {enter} change={update}/>
 {:else if d===1}
 {#if tab==='Grove'}
 {#if g.mittens}<small>Olav’s new mittens keep his grip steady. One extra log per tree.</small>{/if}
 <h2>{!g.levels[1]?'The first clearing':'Woodcutter’s hut'}</h2>
 <p>{!g.levels[1]?'Cut a spruce for a log and a sapling. Plant the sapling and you’ll have another tree in five seconds. You can do both jobs at once.':'The crew stays on when you leave. Only the work you do by hand stops.'}</p>
 {#if !g.levels[3]}{@render upgrade(next)}{:else}<button class="row" onclick={()=>select(1)}>Improve the tools　→</button>{/if}
 <h3>At work</h3>
 {#if g.meal}<small>Breakfast · 15% faster for {sec(g.meal)}</small>{/if}
 <div class="line">Cutting <b>{r.c.toFixed(2)} trees/s</b></div>
 <div class="line">Planting <b>{r.p.toFixed(2)} trees/s</b></div>
 <div class="line">Regrowth <b>{delay(g)}s</b></div>
 <div class="line">Each tree <b>{r.yieldN} {r.yieldN===1?'log':'logs'}</b></div>
 {#if g.books[0]}<small>Every tenth spruce gives {g.books[0]} extra.</small>{/if}
 <p>{!g.trees&&!g.growing.length?'No trees left. Start planting.':!r.c?'The hut lets you leave the cutting to Olav’s crew.':r.c>r.p?'Planting is holding up the saw.':r.c<r.p?'The saw could use sharper teeth.':'You’re planting as fast as you cut.'}</p>
 {:else if tab==='Tools'}
 <h2>Tools & studies</h2>
 <p>{amount(g.logs,"log")} available · {fmt(g.life)} harvested</p>
 <small>Steady output · {r.regular.toFixed(2)} logs/s before heat. {g.door===1&&r.regular<2?'For the timber order, study the grain and bring both tools to level 2.':''}</small>
 {#each tools as _,i}{@render upgrade(i)}{/each}
 {#if g.levels.every((l,i)=>l===(i<5?1:4))}<b>The shed is fully equipped.</b>{/if}
 {:else if tab==='Land'}
 <h2>{amount(plots(g),'timber plot')}</h2>
 {#if !g.levels[1]}<p>Build the woodcutter’s hut before surveying the land.</p>{/if}
 {@render upgrade(4)}
 {#if g.levels[4]}
 <p>Moving a plot clears it. The nursery helps both kinds of tree grow faster.</p>
 {#each ['nursery','old'] as kind,i}
 {@const key=i?'old':'nursery'}
 <label>{i?'Old growth':'Nursery'} <button disabled={!g[key]} onclick={()=>update(()=>land(g,key,-1))}>−</button> {g[key]} <button disabled={plots(g)<=1||!!i&&(!g.built[0]||g.old+1>Math.floor((.25+.25*g.levels[6])*10))} onclick={()=>update(()=>land(g,key,1))}>+</button></label>
 {/each}
 <p>Spruce · {delay(g)}s. {g.built[0]?amount(g.trunks,'trunk')+' stored. Each of the '+r.tended+' tended plots grows a trunk in '+mature(g)+'s. Allow 0.1 plantings/s per plot.':'Build the carpenter’s bench to grow mature trunks.'}</p>
 {/if}
 {:else}
 <h2>Timber order</h2>
 {#if g.door===1}
 <p>{fmt(total)} / 2,400 logs · {fmt(g.order)} put aside</p>
 <p>Automate at least 2 logs/s for one minute. {r.regular.toFixed(2)}/s · {Math.floor(g.qual)}/60s</p>
 <small>{r.rate?total>=2400?'Timber ready.': 'Timber ready in about '+sec((2400-total)/r.rate):'Buy the hut and planting bench first.'}</small>
 <button class="primary" disabled={!canShip} onclick={()=>{update(()=>ship(g));enter(2)}}>Send timber & open door 2</button>
 <div class="pair"><button onclick={()=>update(()=>deposit(g))}>Set aside</button><button onclick={()=>{g.logs+=g.order;g.order=0;g.deposit=false}}>Withdraw</button></div>
 {#if g.high>=600}<label>Auto deposit <input type="checkbox" bind:checked={g.deposit}></label>{:else}<small>Set aside 600 to automate deposits.</small>{/if}
 {#if g.high>=1500}<p>Ingrid can cut two beams from a single mature trunk once her bench is built.</p>{/if}
 {:else}<p>Delivered. The crew guarantees {floor(g).toFixed(2)} logs/s during replanting. That’s {percent(g)}% of your best steady harvest.</p>{/if}
 <h3>Million log club</h3><progress max="1000000" value={g.life}></progress>{fmt(g.life)} harvested {g.life>=1000000?'· ★ Master forester':''}
 {/if}
 {:else if d===2}
 {#if tab==='Blueprint'}
 <h2>Workshop plans</h2>
 <small>Mark the part you want next. The mill will cut just the pieces you’re missing.</small>
 {#each projects as p,i}
 {#if g.built[i]}<div class="line">✓ {p.name}</div>
 {:else if p.needs.every(x=>g.built[x])}
 <h3>{p.name} · {g.job===i?sec(g.left):sec(p.time)}</h3>
 <small>{p.effect}</small>
 {#if g.job!==i}
 <p>{p.p} planks · {p.b} beams</p>
 <small>{sec(estimate(g,i).time)} at the saw before heat · {estimate(g,i).logs} logs needed{estimate(g,i).saved?' · saves '+estimate(g,i).saved+' logs':''}</small>
 <div class="pair"><button class:on={g.target===i&&g.mode===0} onclick={()=>{g.target=i;g.mode=0;g.quota=0}}> {g.target===i&&g.mode===0?'Marked':'Mark'}</button>
 <button disabled={g.job>=0||g.planks<p.p||g.beams<p.b} onclick={()=>update(()=>build(g,i))}>Build</button></div>
 {/if}
 {/if}
 {/each}
 {#if g.built[0]}<button class="row" onclick={()=>enter(1,2)}>Grow mature timber in Forestry →</button>{/if}
 {:else}
 <h2>Sawmill</h2>
 {#if g.loads[1]>=24}<small>The forest siding sends longer logs. One extra plank per batch.</small>{/if}
 <p>{g.meal?'Breakfast · 25% faster · ':''}One offcut per batch · {sawTime(g)}s</p>
 {#each ['Follow plan','4 logs → '+boardYield(g)+' planks','8 logs → 1 beam','1 trunk + 2 logs → 2 beams','Stop after this batch'] as title,i}
 <button disabled={i===3&&!g.built[0]} class="row" class:on={g.mode===i} onclick={()=>g.mode=i}>{title}</button>
 {/each}
 <label>Batch limit <input type="number" min="0" value={g.quota} onchange={e=>g.quota=Math.max(0,Math.floor(+e.currentTarget.value))}></label>
 <small>0 runs continuously. {bill?'Marked · '+bill.name:'No outstanding plans.'}</small>
 {/if}
 {:else if d===3}
 {#if tab==='Stove'}
 <h2>Firebox</h2>
 {#each ['Leave unlit','1 offcut · 10s','2 logs · 10s','Auto · 1 charcoal · 6s',...(g.veins[0]?['1 mineral coal · 12s · '+g.rock+' left']:[])] as title,i}
 <button class="row" class:on={g.fuel===i} disabled={i===3&&!g.built[5]} onclick={()=>g.fuel=i}>{title}</button>
 {/each}
 {#if !g.built[5]}<button class="primary" onclick={()=>enter(2,0)}>Build the {g.built[4]?'furnace':'kiln'} →</button>{/if}
 {#if g.built[4]}<label>Fire kiln <input type="checkbox" checked={g.kilnOn} onchange={e=>{if(g.trained[2])g.policy[2]=false;g.kilnOn=e.currentTarget.checked}}></label>
 {#if g.trained[2]}<label>Let Arne tend the kiln<input type="checkbox" bind:checked={g.policy[2]}></label>{/if}<small>12 logs → {3+g.books[2]} charcoal every 15s</small>{/if}
 {#if g.door===3&&g.built[5]}
 <p>Burning charcoal · {Math.floor(g.proof)}/60s</p>
 {#if !g.kilnOn}<small>Light the kiln to keep making charcoal.</small>
 {:else if g.fuel!==3}<small>Select automatic charcoal above.</small>
 {:else if !sustainable(g)}<small>The kiln needs 48 logs a minute. Give it first pick in Supply and check the limit.</small>
 {:else if !g.fire}<small>Waiting for the next load of charcoal.</small>{/if}
 {/if}
 {:else}
 <h2>Heat distribution</h2>
 <p>Each unit adds 10% speed. The mill gets what the forest leaves over. Each can use up to three units.</p>
 <label>To Forestry · {g.heat}<input type="range" min="0" max="3" bind:value={g.heat}></label>
 <p>Forestry +{10*Math.min(g.heat,flame)}% · Sawmill +{10*Math.min(3,Math.max(0,flame-g.heat))}%</p>
 <button class="row" disabled={g.fertilized||g.ash<20} onclick={()=>{g.ash-=20;g.fertilized=true}}>{g.fertilized?'Nursery fertilized':'Fertilize nursery · 20 ash'}</button>
 <small>Double the nursery’s effect on spruce.</small>
 {/if}
 {:else if tab==='Crew'}
 <h2>First shift</h2>
 {#if !g.done}<small>Each new hand needs five minutes on the job before training.</small>{/if}
 {#each workers as w,i}
 <h3 id={w[0]}>{w[0]} · {w[2]}</h3>
 {#if g.xp[i]<0}<button class="row" disabled={[g.logs,g.planks,g.coal][i]<[100,80,40][i]} onclick={()=>hire(i)}>Recruit <b>{w[1]}</b></button>
 {:else if !g.trained[i]}
 <progress max="300" value={g.xp[i]}></progress>
 {#if g.xp[i]<300&&i===1&&!g.saw}<small>Ingrid needs work at the saw. Choose a recipe in the mill.</small>{/if}
 {#if g.xp[i]<300&&i===2&&!g.fire}<button onclick={()=>enter(3,0)}>Light the stove for Arne →</button>{/if}
 <button class="row" disabled={g.xp[i]<300} onclick={()=>update(()=>train(g,i))}>Train · {Math.floor(g.xp[i])}/300s</button>
 {:else}<label>{w[3]}<input type="checkbox" bind:checked={g.policy[i]}></label>{/if}
 {#if i===1&&g.xp[1]<300}<button onclick={()=>enter(2,1)}>Make planks →</button>{/if}
 {/each}
 {:else}
 <h2>Olav’s promotion</h2>
 <p>{g.promoted?'Olav sets aside part of each harvest for tools. The mill and kiln get their logs first.':'Olav will replant the grove and start over with basic tools. Each spruce will give one more log. You keep your stock, buildings, studies and crew.'}</p>
 <p>Current {r.rate.toFixed(2)}/s · Protected {floor(g).toFixed(2)}/s</p>
 {#if !g.promoted}
 <p>After replanting · at least {(g.record/2).toFixed(2)}/s. The kiln needs 0.8 logs/s. Pause the mill if you want to rebuild faster.</p>
 <p>Olav can spend 30% of the harvest on tools. Replacing the first two levels of both costs 144 logs. All eight cost 720.</p>
 <button class="primary" disabled={!g.trained[0]} onclick={()=>ask('Replant the forest and promote Olav? The saw teeth and planting tools go back to level zero.',()=>{update(()=>promote(g));checkpoint();journal(26)})}>{g.trained[0]?'Replant forest':'Train Olav first'}</button>
 {:else}<label>Tool budget {g.budget}% <input type="range" min="0" max="100" bind:value={g.budget}></label>{/if}
 {/if}
 </div>
 </section>
 </div>
 {#if notice}<button class="toast" onclick={()=>notice=''}>{notice}　×</button>{/if}
 {/if}
</main>
{/if}

<dialog class:epilogue={modal==='Workshop journal'&&page===32} bind:this={dialog} onclose={()=>{if(!dialog.open)modal=''}}>
 <button class="x" aria-label="Close" onclick={close}>×</button>
 <div class="eyebrow">THE NORTH POLE　✦</div>
 <h2>{modal}</h2>
 {#if modal==='Workshop journal'}
 <h3>{names[page]||['The long boards','Replanting','First shift','Liv’s train','At the stable gate','The empty crate','The glass star','A letter from Liv'][page-25]}</h3>
 {@const lines=entries[page].split('\n— ')}
 <div class="ink" data-writer={lines[1]}>{lines[0]}<div class="signature">— {lines[1]}</div></div>
 {#if page===32}
 <div class="ticket">
 <div class="ticketTrain"><span class="object" style="background-position:0% 33.333%"></span></div>
 <div><small>LIV’S RAILWAY　 ✧　 24 DEC</small><b>Station ↔ Dog’s bed</b><small>Good for as many trips as you like</small></div>
 <span class="stub">№ 001</span>
 </div>
 {:else if g.seen>1}<div class="pair">{#each entries as _,i}{#if i>0&&(i<=g.seen||i===25&&g.built[0]||i===26&&g.promoted||i===27&&g.done||i===28&&g.door>=9||i===29&&g.delivered||i===30&&g.door>=17||i===31&&g.door>=21||i===32&&g.winters)}<button class:on={page===i} onclick={()=>page=i}>{i<25?i:['Bench','Olav','Shift','Liv','Sled','Crate','Star','Ticket'][i-25]}</button>{/if}{/each}</div>{/if}
 <button class="primary" onclick={close}>Continue</button>
 {#if page>=27&&page<32}<button onclick={()=>{close();enter(0)}}>Return to calendar</button>{/if}
 {:else if modal==='Settings'}
 <label>Ambient wind<input type="range" bind:value={g.ambience} onchange={()=>sound(g,0)}></label>
 <label>Effects<input type="range" bind:value={g.sound} onchange={()=>sound(g)}></label>
 <label>Village light<select bind:value={g.lightMode}>{#each lightChoices as name,i}<option value={i}>{name}</option>{/each}</select></label>
 <label>Village weather<select bind:value={g.snowMode}>{#each weatherChoices as name,i}<option value={i}>{name}</option>{/each}</select></label>
 <small>Local time follows this device. The Weather Station runs on workshop time.</small>
 <label>Reduced motion<input type="checkbox" bind:checked={g.still}></label>
 <button onclick={()=>{g.ambience=g.sound=0;sound(g,0)}}>Mute</button>
 <h3>Local save</h3>
 <p>{warning||'Saved automatically on this browser.'}</p>
 <div class="pair"><button onclick={download}>Export</button><button onclick={()=>file.click()}>Import</button></div>
 <input hidden type="file" accept=".json" bind:this={file} onchange={()=>{read(file.files?.[0]);file.value=''}}>
 <button class="row" onclick={()=>ask('Start over? Export your current shift first if you want to keep it.',()=>{g=fresh();speed=cutting=planting=false;notice='';sound(g,0);checkpoint()})}>New game</button>
 {:else if modal==='Pocket watch'}
 <p>{sec(g.watch/1000)} at five times speed.</p><p>The workshop keeps running for up to two hours while you’re away. After that, every twenty minutes adds one minute to the watch. It holds half an hour.</p>
 <button class="primary" disabled={!g.watch} onclick={()=>{speed=!speed;close()}}>{speed?'Pause watch':'Start 5× speed'}</button>
 {:else}
 <p>{question}</p>
 {#if modal==='Confirm'}<div class="pair"><button onclick={close}>Cancel</button><button onclick={()=>{close();confirmAction()}}>Confirm</button></div>{/if}
 {/if}
</dialog>

