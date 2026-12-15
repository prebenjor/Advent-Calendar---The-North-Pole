<script lang="ts">
 import type {Game} from './sim'
 import {letters} from './chapter'
 import LivLetter from './LivLetter.svelte'
 import {toyNames,blocking,materials,layout,draw,demand,units,toySeconds,speedFor,wishesMade,
 treats,recipes,dough,spices,mixes,warmth,bake,ovenTime,nextTray,sum,
 motors,motorCosts,watts,power,running,install,stops,fares,capacity,journey,link} from './winter'
 export let g:Game
 export let tab:string
 export let select:(i:number)=>void
 export let enter:(d:number,s?:number)=>void
 export let change:(fn:()=>void)=>void
 let draft=[0,0],parallel=false,split=50,editing=false
 let base=0,spice=0,note='',error=''
 const tricks=['Cut both buffers from the same offcut. Save two planks.','Trace the paws in pairs. Save one plank and two sheets.','Cut the keel from the hull offcut. Save two planks.','Share a wall between neighbouring houses. Save one wall.']
 const perks=['Cast iron in 10s instead of 12s','Dry paper 1s faster','Take 1s off each mine trip','The last stop goes on the station map']
 const desc=['Turns 2 ingots and 4 planks into 2 fittings every 30s. Stops at 32 in stock.','Starts and stops the paper press as stocks change.','Bakes walls when the toy room runs short, then returns to the rota.','Drives both toy benches 50% faster.']
 const routeInfo=['Take the extra ore left at the pithead after the carts leave.','Collect one extra log for every five trees cut.','Bring two extra sheets from each paper batch.','Take the practice sled up to the stable yard.']
 const cargo=['ore','logs','sheets','sled']
 function edit(){
  draft=[...g.lines];parallel=g.benches===2;split=g.share;editing=true;error=''
 }
 function apply(){
  change(()=>{if(layout(g,draft,parallel,split)){editing=false;error=''}else error='Keep 30 planks and 8 ingots free for the new bench.'})
 }
 function tryRecipe(){
  if(mixes[spice]!==base){note='Marta’s pencil mark is beside '+dough[mixes[spice]].toLowerCase()+'. Try that dough. Nothing spent.';return}
  change(()=>{note=bake(g,spice)?'In the oven · '+treats[spice]:'Check the stove and the flour bin.'})
 }
 
 function needs(g:Game,i:number){
  return materials(g,i).map((n,j)=>n?n+' '+(n===1?units[j].slice(0,-1):units[j]):'').filter(Boolean).join(' + ')
 }
 function setReserve(i:number,n:number){g.keep[i]=Math.min(9999,Math.max(0,Math.floor(n||0)))}
 $: known=recipes(g)
 $: powerUsed=watts.reduce((v,w,i)=>v+(running(g,i)?w:0),0)
 $: completed=sum(g.loads)
 $: current=nextTray(g)
 $: mode=editing?draft:g.lines
</script>

{#snippet icon(i:number)}
 <span class="object" class:toyIcon={i>=4&&i<8} aria-hidden="true" style:background-position={(i%4)*100/3+'% '+Math.floor(i/4)*100/3+'%'}></span>
{/snippet}
{#snippet shortages()}
 <div class="pair"><button onclick={()=>enter(2,1)}>Sawmill</button><button onclick={()=>enter(8,0)}>Ironworks</button><button onclick={()=>enter(5,0)}>Paper mill</button></div>
{/snippet}

{#if g.day===9}
 {#if tab==='Catalogue'}
 {#if g.trials===10}<small>The new jig holds the cab and chimney side by side. Twelve seconds saved per engine.</small>{/if}
 <h2>Ingrid’s patterns</h2>
 <small>{Math.min(wishesMade(g),12)}/12 wishes filled. Make at least one of each toy from the post.</small>
 {#if !g.toys[0]}<button class="primary" onclick={()=>{g.toyOn=true;select(1)}}>Start Liv’s train</button>{/if}
 {#each toyNames as name,i}
 {#if i<3||g.bakes[3]}
 <div class="line toy">{@render icon(i+4)}
 <div><b>{name} · {g.toys[i]}/{demand(g,i)}</b>
 <small>{needs(g,i)}{i===0&&g.axles?' + Liv’s axles':''}</small>
 {#if !g.designs[i]}<button disabled={!g.toys[0]||g.paper<12} onclick={()=>change(()=>draw(g,i))}>Draw pattern · 12 sheets</button>
 {:else}
 <small>{g.toys[i]>=3?'✓':'After three ·'} {tricks[i]}</small>
 <small>{g.toys[i]>=6?'✓':'After six ·'} {perks[i]}</small>
 {#if blocking(g,i)&&g.toys[i]<demand(g,i)&&!g.jobs.includes(i+1)}<small class="red">{blocking(g,i)}</small>{/if}
 {/if}</div></div>
 {/if}
 {/each}
 {#if g.designs[3]}<small>Marta’s houses mark the stops on the station map. Each of the first six saves a second on every journey.</small>{/if}
 <p>Planks {g.planks} · Iron {g.iron} · Paper {g.paper} · Walls {g.walls}</p>
 {@render shortages()}
 {#if g.seen>=10}<button onclick={()=>enter(10)}>Visit Marta →</button>{/if}
 {:else if tab==='Line'}
 <h2>{editing?'Try a layout':'Toy line'}</h2>
 {#if editing}
 <small>The old line keeps working. Jobs already paid for finish on their original benches.</small>
 {#if g.benches===1}<label>Add a second bench<input type="checkbox" bind:checked={parallel}></label>{/if}
 {:else}
 <button class="primary" onclick={()=>g.toyOn=!g.toyOn}>{g.toyOn?'Pause after current toys':'Run the line'}</button>
 {/if}
 <div class="diagram">
 <b>Parts shelf</b>
 {#each mode as m,b}
 {#if b===0||(editing?parallel:g.benches===2)}
 {@const job=g.jobs[b]}
 <div class="bench">
 <span>↳ {b?'B':'A'}</span>
 {#if editing}
 <select aria-label={'Bench '+(b?'B':'A')} value={draft[b]} onchange={e=>draft[b]=Number(e.currentTarget.value)}>
 <option value={0}>Next open wish</option>
 {#each toyNames as name,i}{#if g.designs[i]}<option value={i+1}>{name}</option>{/if}{/each}
 </select>
 {:else}
 <b>{m?toyNames[m-1]:'Next open wish'}</b>
 {/if}
 </div>
 {#if editing}
 {@const share=parallel?1.6*(b?100-split:split)/100:1}
 {#each toyNames as name,i}
 {#if g.designs[i]&&(!m||m===i+1)}
 <small>{name} · {needs(g,i)} · {Math.ceil(toySeconds(g,i)/(share*(running(g,3)?1.5:1)))}s</small>
 {/if}
 {/each}
 {:else if job}
 <small>{toyNames[job-1]} · {Math.ceil(g.work[b]/speedFor(g,b))}s left</small>
 <progress max={toySeconds(g,job-1)} value={toySeconds(g,job-1)-g.work[b]}></progress>
 {:else}<small>{!g.toyOn?'Paused':m?blocking(g,m-1)||'Ready':'No parts or orders. Check the catalogue.'}</small>{/if}
 {/if}
 {/each}
 </div>
 {#if editing}
 {#if parallel}
 <label>A {split}% · B {100-split}%<input type="range" min="10" max="90" step="5" bind:value={split}/></label>
 <button onclick={()=>draft=[draft[1],draft[0]]}>Swap benches</button>
 <small>Times assume both benches are busy. A lone job gets the whole drive.</small>
 {/if}
 <p>{parallel&&g.benches===1?'Timber and hardware · 30 planks + 8 ingots':'No building cost'}</p>
 {#if error}<p class="red">{error}</p>{/if}
 <div class="pair"><button onclick={()=>editing=false}>Discard</button><button class="on" onclick={apply}>Confirm layout</button></div>
 {:else}
 <button class="row" onclick={edit}>Edit layout →</button>
 <small>Automatic benches take turns on open orders. A fixed bench waits for its chosen pattern.</small>
 <h3>Keep on the shelf</h3>
 {#each units.slice(0,3) as u,i}<label>{u}<input type="number" min="0" value={g.keep[i]} onchange={e=>setReserve(i,+e.currentTarget.value)}/></label>{/each}
 {/if}
 {:else}
 <h2>Names on the boxes</h2>
 <LivLetter/>
 <small>Finished toys stay with the children who asked for them. {g.sorted} letters filed.</small>
 {#each letters.slice(0,g.sorted) as l,n}
 {@const rank=letters.slice(0,n+1).filter(a=>a[2]===l[2]).length}
 <div class="line">{l[0]} · {toyNames[l[2]]}<b>{g.toys[l[2]]>=rank?'Set aside':'Waiting'}</b></div>
 {/each}
 <button onclick={()=>enter(6,0)}>Check the post →</button>
 {/if}
{:else if g.day===10}
 {#if tab==='Oven'}
 <h2>Marta’s kitchen</h2>
 <small>Try four recipes, bake 14 trays and send four gingerbread walls to the toy bench for a house.</small>
 <label>Dough<select bind:value={base}>{#each dough as d,i}<option value={i}>{d}</option>{/each}</select></label>
 <label>Mix in<select bind:value={spice}>{#each spices as s,i}<option value={i}>{s}</option>{/each}</select></label>
 <button class="primary" disabled={!!g.baking||g.flour<2||!g.fire} onclick={tryRecipe}>Bake a tray · 2 flour</button>
 <small>{!g.fire?'The stove is cold.':g.baking?treats[g.baking-1]+' · '+Math.ceil(g.oven)+'s left':note||'Try cardamom in the yeast dough first.'}</small>
 {#if !g.fire}<button onclick={()=>enter(3)}>Light the stove →</button>{/if}
 <p>The mill grinds one scoop every 12 seconds. Keep the same oven setting for the next tray to save 12 seconds.</p>
 <button class="row" onclick={()=>{base=1;spice=3;note='Cut four walls for the toy room.'}}>Set out the gingerbread dough</button>
 {#if g.bakes[3]}<button class="row" onclick={()=>enter(9,g.designs[3]?1:0)}>{g.toys[3]?'House complete · Visit Toymaking':g.designs[3]?'Check the house on the line':'Draw the house pattern in Toymaking'} →</button>{/if}
 {:else if tab==='Rota'}
 <h2>Oven rota</h2>
 <p>Choose up to four trays. The baker skips empty slots and starts again at the top.</p>
 {#each [0,1,2,3] as i}
 <label>Tray {i+1}<select value={g.schedule[i]} onchange={e=>g.schedule[i]=Number(e.currentTarget.value)}><option value={0}>Skip</option>{#each treats as r,j}{#if g.bakes[j]}<option value={j+1}>{r} · heat {warmth[j]}</option>{/if}{/each}</select></label>
 {/each}
 <button class="primary" disabled={current<0&&!g.autoBake} onclick={()=>g.autoBake=!g.autoBake}>{g.autoBake?'Stop after this tray':'Repeat rota'}</button>
 <small>{current>=0?'Next · '+treats[current]+' ('+ovenTime(g,current)+'s)':'Bake a recipe once to add it here.'}</small>
 {#if running(g,2)}<p>The oven cam can slip a tray of walls in between bakes.</p>{/if}
 {:else}
 <h2>Seven sorts</h2>
 <small>Three trays of one kind save six seconds on that recipe. Bake all seven and Marta’s new oven chart saves four more seconds on every tray.</small>
 {#each treats as name,i}
 <button class="row" onclick={()=>{spice=i;base=mixes[i];select(0)}}>{@render icon([8,8,8,7,9,10,11][i])}<span>{g.bakes[i]?name:dough[mixes[i]]+' + '+spices[i]}<small>{g.bakes[i]} baked · heat {warmth[i]}</small></span></button>
 {/each}
 <p>Food keeps the saw running 25% faster and gives the forest crew 15% more speed. A Christmas loaf feeds them for two minutes. Other treats last one.</p>
 {/if}
{:else if g.day===11}
 {#if tab==='Machines'}
 <h2>Arne’s bench</h2>
 <small>Build three machines including the lathe. Turn 24 fittings for the railway.</small>
 {#each motors as motor,i}
 <button class="row" disabled={g.machines[i]||g.iron<motorCosts[i]||g.planks<20} onclick={()=>change(()=>install(g,i))}>
 <span><b>{motor} · {watts[i]} power</b><small>{desc[i]}</small></span>
 <strong>{g.machines[i]?'Built':motorCosts[i]+' iron + 20 planks'}</strong></button>
 {/each}
 <p>{g.iron} ingots · {g.planks} planks</p>
 {@render shortages()}
 {:else if tab==='Power'}
 <h2>Drive belts</h2>
 <p>The wheel drives the machines in this order. Unhook a belt to free up power for the next one.</p>
 {#each motors as m,i}
 {#if g.machines[i]}
 <label>{m} · {running(g,i)?'Running':g.switches[i]?'Waiting for power':'Unhooked'} ({watts[i]})<input type="checkbox" checked={g.switches[i]} onchange={e=>g.switches[i]=e.currentTarget.checked}/></label>
 {/if}
 {/each}
 <p>{powerUsed} / {power(g)} power in use</p>
 {#if !g.wheel}<button class="row" disabled={g.beams<24||g.iron<12} onclick={()=>{g.wheel=true;g.beams-=24;g.iron-=12}}>Larger wheel · 24 beams + 12 iron</button><small>Doubles available power from 3 to 6.</small>{/if}
 {:else}
 <h2>Stops & starts</h2>
 <label>Use automatic controls<input type="checkbox" bind:checked={g.automatic}/></label>
 <p>The paper feed runs the press until the shelf is full. It takes over again as soon as a sheet is used.</p>
 <label>Keep {g.paperAt} sheets<input type="range" min="20" max="500" step="20" bind:value={g.paperAt}/></label>
 <p>The cam waits for the current tray to finish, then orders walls until the shelf is full. Leave the bakery rota on.</p>
 <label>Keep {g.wallAt} walls<input type="range" min="0" max="40" step="4" bind:value={g.wallAt}/></label>
 <div class="pair"><button onclick={()=>enter(5,0)}>Paper mill</button><button onclick={()=>enter(10,1)}>Oven rota</button></div>
 {/if}
{:else if g.day===12}
 {#if tab==='Stations'}
 <h2>The branch line</h2>
 <small>The carts keep running. Deliver 12 loads for the two branches and 36 for the stable siding. Lay both branches first.</small>
 {#each stops as stop,i}
 <button class="row" disabled={g.tracks[i]||completed<fares[i]||g.parts<4||g.beams<12||i===3&&!g.tracks.slice(0,3).every(Boolean)} onclick={()=>change(()=>link(g,i))}>
 <span><b>{stop}</b><small>{routeInfo[i]}</small></span>
 <strong>{g.tracks[i]?'✓ '+g.loads[i]+' delivered':completed<fares[i]?fares[i]+' freight needed':'4 fittings + 12 beams'}</strong>
 </button>
 {/each}
 <p>Fittings {g.parts} · Beams {g.beams} · Freight delivered {completed}</p>
 <h3>Standing orders</h3>
 {#each ['Finer ore · one extra ingot per furnace','Long logs · one more plank per batch','Drying boards · two more sheets per vat'] as award,i}
 {@const required=i===2?12:24}
 <button class="row" onclick={()=>enter([8,2,5][i],i===1?1:0)}>{award} <b>{g.loads[i]>=required?'✓':g.loads[i]+'/'+required} →</b></button>
 {/each}
 <small>If the paper feed stops at its target, run the press by hand to fill the siding.</small>
 <div class="pair"><button onclick={()=>enter(11,1)}>Lathe</button><button onclick={()=>enter(2,1)}>Saw beams</button></div>
 {#if g.tracks[3]}<button class="primary" onclick={()=>select(2)}>To the stable yard →</button>{/if}
 {:else if tab==='Train'}
 {#if g.certified}<small>Spring racks on the wagons. Six seconds saved per trip.</small>{/if}
 <h2>Goods train</h2>
 <label>Next run<select bind:value={g.route}><option value={0}>Round trip</option>{#each stops as stop,i}{#if g.tracks[i]}<option value={i+1}>{stop}</option>{/if}{/each}</select></label>
 <label>Dispatch automatically<input type="checkbox" bind:checked={g.dispatch}/></label>
 <small>One coal per run. Changes take effect at the next departure.</small>
 {#each g.yard as n,i}{#if g.tracks[i]}<div class="line">{n} {cargo[i]} waiting <b>{journey(g,i)}s</b></div>{/if}{/each}
 <h3>{g.express?'Fast':'Standard'} engine · {capacity(g)} spaces</h3>
 <button class="row" disabled={g.wagons>=3||g.parts<2||g.planks<24} onclick={()=>{g.parts-=2;g.planks-=24;g.wagons++}}>Add a wagon · 2 fittings + 24 planks</button>
 <small>Six more spaces. Trips take four seconds longer.</small>
 <button class="row" disabled={g.express||g.parts<4||g.iron<12} onclick={()=>{g.parts-=4;g.iron-=12;g.express=true}}>Fast engine · 4 fittings + 12 ingots</button>
 <small>Save 16 seconds per trip.</small>
 {:else}
 <h2>The practice sled</h2>
 <p>Olav needs a sled for the first morning at the stables. Make two iron runners and a seat from the spare planks.</p>
 <p>{g.planks} planks · {g.iron} iron · {g.parts} fittings</p>
 {#if g.delivered}<p>The stable lad signed for the sled. He sent the loose hinges back in a flour sack.</p>
 {:else if g.trainSled}
 <p>{g.sledReady?'Waiting on the platform. Check the coal and the train’s route.':'On its way to the stable yard.'}</p>
 <button onclick={()=>select(1)}>Check train →</button>
 {:else}
 <button class="primary" disabled={!g.tracks[3]||g.planks<40||g.iron<8||g.parts<4} onclick={()=>{g.planks-=40;g.iron-=8;g.parts-=4;g.trainSled=true;g.sledReady=true;g.dispatch=true;g.route=0;g.nextStop=3}}>Load sled · 40 planks + 8 iron + 4 fittings</button>
 <small>{g.tracks[3]?'The sled takes the next departure. The round trip resumes afterwards.':'Lay track to the stables first.'}</small>
 {/if}
 {/if}
{/if}
<style>
 .object{width:3em;flex:none}
 .toy{justify-content:start}
 .toyIcon{clip-path:inset(11% 0 0 0)}
 .toy .object{width:4.2em}
 .toy button{margin-top:.3em}
 .diagram{padding:.75em;color:#f6efd6;background-color:#284859;background-image:linear-gradient(#ffffff0b 1px,transparent 1px),linear-gradient(90deg,#ffffff0b 1px,transparent 1px);background-size:1em 1em;margin:.6em 0}
 .bench{display:flex;align-items:center;border-top:1px dashed #e4d8b575;margin:.45em 0;padding-top:.4em;gap:1em}
 .bench select{color:#183b37;max-width:80%;flex:1}
 .red{color:var(--wine)}
 strong{max-width:40%;white-space:normal;text-align:right}
 .row .object+span{flex:1}
</style>
