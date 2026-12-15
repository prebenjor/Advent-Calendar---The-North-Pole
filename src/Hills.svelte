<script lang="ts">
 import type {Game} from './sim'
 import {gifts,letters,kind} from './chapter'
 import {herd,pace,pull,grip,rank,team,trails,batch,chooseTrail,pathOpen,hitch,threads,fabrics,patterns,swatch,weave,sew,
 methods,packageInfo,readyGift,wrapped,manifest,short,nextGift,wrap,points,studies,fees,learn,trial,proofBlock,prove} from './hills'
 export let g:Game
 export let tab:string
 export let select:(i:number)=>void
 export let enter:(d:number,s?:number)=>void
 export let change:(fn:()=>void)=>void
 const notes=['Rim will race her own shadow down the lane.','Brun won’t hurry. Give him the heavy end.','Tytte picks her way across the ice without a slip.','Grå knows the way home in the dark.']
 const effects=['Save two sheets on each quick fold. Make two more sheets in every vat.','Try a chimney that lifts out for the journey.','Wax the runners. Save eight seconds on every outing.','Take a trial load over the pass.','After both tests, let the empty sleds bring ore back. Mine trips take one second less.']
 const dye=['#a6392e','#31526a','#ead8ab']
 $: sled=team(g)
 $: sample=swatch(g)
 $: estimate=tab==='Batch'?batch(g):null
 $: next=nextGift(g)
 $: cargo=manifest(g)
 $: trialLoad=manifest(g,24)
 $: current=g.parcel?g.parcel-1:next
 function pick(i:number,front:boolean){
  if(g.trek)return
  if(front){if(i===g.mate)g.mate=g.lead;g.lead=i}
  else {if(i===g.lead)g.lead=g.mate;g.mate=i}
 }
</script>
{#snippet art(i:number)}
 <span class="object hill" style:background-position={i%4*100/3+'% '+Math.floor(i/4)*100/3+'%'}></span>
{/snippet}
{#snippet stock()}
 <div class="line">{#each fabrics as f,i}<small>{f}<br><b>{g.cloth[i]}</b></small>{/each}</div>
{/snippet}
{#if g.day===13}
 {#if tab==='Pair'}
 <small>Lead for pace and grip. Put your strongest puller by the sled.</small>
 {#each herd as name,i}
 <div class="line deer">{@render art(i+4)}<div class="grow"><b>{name}</b><small>{pace[i]} pace · {grip[i]} grip · {pull[i]} pull</small></div>
 <button class:on={g.lead===i} disabled={!!g.trek} onclick={()=>pick(i,true)} aria-label={name+' in front'}>Lead</button>
 <button class:on={g.mate===i} disabled={!!g.trek} onclick={()=>pick(i,false)} aria-label={name+' by the sled'}>Sled</button></div>
 {/each}
 {:else if tab==='Trails'}
 {#each trails as title,i}
 <button class="row" class:on={i===g.trail} disabled={!!g.trek||!pathOpen(g,i)} onclick={()=>chooseTrail(g,i)}>
 <span>{title}<small>{pathOpen(g,i)?['Collect wool from the lower farm','Fetch yarn from the riverside mill','Bring fleeces down from the shieling'][i]:i===1?'Finish two runs on Birch lane':'Cross the river twice and line the harness'}</small></span><span>{g.runs[i]} runs{#if g.best[i]}<small>Best {g.best[i]}s</small>{/if}</span></button>
 {/each}
 <small>Each trail remembers the last pair you sent.</small>
 {#if g.seen>=14&&!g.lined}<button onclick={()=>enter(14,2)}>Sew a lining →</button>{/if}
 {:else}
 <p>At rank one, favourite pairs bring home two extra wool and save four seconds. Try Rim with Brun in the lane, Tytte with Grå on ice, and Grå with Brun on the pass.</p>
 <p>Both reindeer gain a rank every four trips. Each rank saves two seconds. Beside the sled it also adds 8 kg of pull.</p>
 {#each herd as name,i}<div class="line deer">{@render art(i+4)}<div class="grow"><b>{name} · Rank {rank(g,i)}</b><small>{notes[i]}</small><progress value={g.training[i]} max="12"></progress></div>{g.training[i]}/12</div>{/each}
 {/if}
 <h3>{g.trek?'Next run · ':''}{trails[g.trail]} · {sled.seconds}s · {sled.wool} wool</h3>
 <small>{sled.familiar?'Favourite pair · ':''}{sled.delay?sled.delay+'s lost on ice. Try Tytte in front.':'Good footing.'} {g.lined?'Lined harness · +12 kg':''}</small>
 {#if g.trek}<small>Coming back with {g.haulWool} wool</small><progress value={g.trekTime-g.trek} max={g.trekTime}></progress>{/if}
 <button class="primary" disabled={!!g.trek} onclick={()=>change(()=>hitch(g))}>{g.trek?'Back in '+Math.ceil(g.trek)+'s':'Send '+herd[g.lead]+' and '+herd[g.mate]}</button>
 <label>Repeat until 80 wool<input type="checkbox" bind:checked={g.repeatRun}></label>
 {#if g.repeatRun}<small>Untick to change the pair or the trail when they return.</small>{/if}
 {#if tab!=='Trails'}<button class="row" onclick={()=>select(1)}>Choose trail →</button>{/if}
{:else if g.day===14}
 {@render stock()}
 {#if tab==='Sewing'}
 <p>{g.parts} fittings · {g.iron} ingots</p>
 <button class="row" disabled={g.lined||g.cloth[0]<3||g.cloth[1]<3||g.parts<2} onclick={()=>change(()=>sew(g,0))}><span>{g.lined?'Harness lined':'Line the harness'}<small>3 webbing · 3 blanket cloth · 2 fittings<br>Opens the pass and adds 12 kg of pull.</small></span></button>
 {#if g.lined}<button onclick={()=>enter(13,1)}>Head for the pass →</button>{/if}
 <button class="row" disabled={g.shuttle||g.parts<6||g.iron<8} onclick={()=>change(()=>sew(g,2))}><span>{g.shuttle?'Second shuttle fitted':'Fit a second shuttle'}<small>6 fittings · 8 ingots<br>Six threads, double cloth and a bolt every 16s.</small></span></button>
 <button class="row" disabled={g.mittens||g.cloth[2]<4||g.cloth[1]<2} onclick={()=>change(()=>sew(g,1))}><span>{g.mittens?'Olav has his mittens':'Sew Olav’s mittens'}<small>4 pile cloth · 2 blanket cloth · One more log from every tree.</small></span></button>
 <div class="pair"><button onclick={()=>enter(11)}>Make fittings</button><button onclick={()=>enter(8)}>Cast iron</button></div>
 {:else if tab==='Patterns'}
 <p>Choose a pattern for the next bolt. You can change any thread at the loom.</p>
 {#each [...patterns,g.card] as row,i}
 <button class="row" disabled={i===3&&!g.shuttle} onclick={()=>{g.warp=row.slice();select(0)}}><span>{fabrics[i]||'My pattern'}{#if i===3&&!g.shuttle}<small>Needs the second shuttle</small>{/if}</span>
 <span>{#each row.slice(0,g.shuttle?6:4) as n}<i style:background-color={dye[n]}></i>{/each}</span></button>
 {/each}
 {:else}
 <div class="line"><b>{fabrics[sample.type]}</b><button onclick={()=>select(1)}>Choose pattern</button></div>
 <div class="pair">{#each [0,1,2,3,4,5].slice(0,g.shuttle?6:4) as i}
 <button aria-label={'Thread '+(i+1)+' '+threads[g.warp[i]]} onclick={()=>g.warp[i]=(g.warp[i]+1)%3} style:border-bottom={'7px solid '+dye[g.warp[i]]}>{@render art(8+g.warp[i])}</button>
 {/each}</div>
 <small>Tap to change a thread · {sample.strength} strength · {sample.warmth} warmth · {sample.soft} softness</small>
 <button class="primary" disabled={!!g.loom||!g.wool} onclick={()=>change(()=>weave(g))}>{g.loom?fabrics[g.bolt-1]+' · '+Math.ceil(g.loom)+'s':g.wool?'Weave one bolt · 1 wool · '+sample.time+'s':'Out of wool'}</button>
 <label>Keep weaving<input type="checkbox" bind:checked={g.weaving}></label>
 <label>Stop after<select bind:value={g.remaining}>
 <option value={0}>No limit</option>
 {#each Array(36) as _,i}<option value={i+1}>{i+1} {i?'bolts':'bolt'}</option>{/each}
 </select></label>
 <div class="pair"><button onclick={()=>g.card=g.warp.slice()}>Save pattern</button><button onclick={()=>enter(13,1)}>Fetch wool</button></div>
 <small>Each blue thread adds strength, twice as much before red. Red and cream give warmth. Cream alone gives softness.</small>
 <p>Three strength makes webbing. Add four warmth and two softness for double cloth. Below three strength you get blanket, or pile at three softness.</p>
 {/if}
{:else if g.day===15}
 {#if tab==='Cargo'}
 <h3>{cargo.space} spaces · {cargo.weight} kg</h3>
 <p>{herd[g.lead]} and {herd[g.mate]} can take {sled.space} spaces and {sled.weight} kg per trip. Allow at least {cargo.trips} trips.</p>
 <div class="pair"><button onclick={()=>enter(13)}>Change pair</button><button onclick={()=>select(1)}>Repack gifts</button></div>
 {#each letters.slice(0,g.sorted) as letter,i}
 <details><summary>{letter[0]} · {gifts[letter[2]]}　{readyGift(g,i)?methods[g.parcels[i]]:'At the bench'}</summary><p>“{letter[1]}”</p></details>
 {/each}
 {:else}
 {#if tab==='Batch'}
 {#if !g.parcels[0]}<button class="row" onclick={()=>select(0)}>Tie Liv’s parcel first →</button>
 {:else}
 <div class="pair"><button class:on={!g.refit} onclick={()=>{if(g.refit)g.packing=false;g.refit=false}}>Loose toys</button><button class:on={g.refit} onclick={()=>{if(!g.refit)g.packing=false;g.refit=true}}>Repack</button></div>
 <div class="pair">{#each ['All',...gifts] as name,i}<button class:on={g.filterGift===i} onclick={()=>{if(g.filterGift!==i)g.packing=false;g.filterGift=i}}>{name}</button>{/each}</div>
 {#if g.refit}<small>Only larger parcels will be opened. Each gets a fresh wrapper.</small>{/if}
 {#if estimate}
 <small>{estimate.count} waiting · {estimate.seconds}s · {estimate.cloth?estimate.cloth+' double cloth':estimate.paper+' sheets · '+estimate.wood+' planks'}<br>Change in load　{estimate.space>0?'+':''}{estimate.space} spaces · {estimate.weight>0?'+':''}{estimate.weight} kg</small>
 {/if}
 <small>Changing the order pauses the batch.</small>
 <label>Keep packing matches<input type="checkbox" bind:checked={g.packing}></label>
 {/if}
 {:else if current>=0}
 <div class="line">{@render art(12+kind(current))}<div class="grow"><b>{gifts[kind(current)]} for {letters[current][0]}</b><small>“{letters[current][1]}”</small></div></div>
 {/if}
 <small>{g.paper} sheets · {g.planks} planks · {g.cloth[3]} double cloth</small>
 {#each [1,2,3] as m}
 {@const info=packageInfo(g,current>=0?kind(current):Math.max(0,g.filterGift-1),m)}
 <button class="row" class:on={g.method===m} onclick={()=>{if(g.method!==m)g.packing=false;g.method=m}}><span>{methods[m]} · {info.time}s<small>{m===3?'1 double cloth':info.paper+' sheets'+(m===2?' · 2 planks':'')}</small></span>
 <span>{info.space} spaces<small>{info.weight} kg</small></span></button>
 {/each}
 <button class="primary" disabled={!!g.wrapTime||next<0||!!short(g,g.method)} onclick={()=>change(()=>wrap(g))}>{g.wrapTime?methods[g.fold]+' · '+letters[g.parcel-1][0]+' · '+Math.ceil(g.wrapTime)+'s':next<0?'No matching gifts':short(g,g.method)||'Wrap for '+letters[next][0]}</button>
 <div class="pair"><button onclick={()=>enter(6)}>Post · {g.sorted}/36</button><button onclick={()=>enter(9)}>Toys · {g.toys.slice(0,3).reduce((a,b)=>a+b)}</button><button onclick={()=>enter(g.method===3?14:5)}>{g.method===3?'Loom':'Paper'}</button></div>
 {/if}
{:else if tab==='Studies'}
 <h3>{points(g)} notes to spend</h3>
 <small>Runs {Math.min(8,g.runs.reduce((a,b)=>a+b))}/8　·　Weaving {Math.min(8,Math.floor(g.woven/3))}/8　·　Parcels {Math.floor(wrapped(g)/3)}/12<br>Earn a note for each run, every three bolts and every three parcels.</small>
 {#each studies as title,i}
 {#if i===4}<h3>After both trials</h3>{:else if i%2===0}<h3>{i?'On the road':'At the bench'}</h3>{/if}
 <button class="row" class:branch={i%2===1} disabled={i===4&&(!g.certified||g.trials!==10)||g.studies[i]||points(g)<fees[i]||!!(i%2&&!g.studies[i-1])} onclick={()=>change(()=>learn(g,i))}>
 <span>{title}<small>{effects[i]}</small></span><strong>{g.studies[i]?'✓':i%2&&!g.studies[i-1]?'Locked':fees[i]+' notes'}</strong></button>
 {#if i%2&&g.studies[i]}<button onclick={()=>select(i===1?1:2)}>{i===1?'Try the drawer':'Load the rack'} →</button>{/if}
 {/each}
{:else if tab==='Engines'}
 <div class="line">{@render art(12)}<div><b>Ten engines in the space of eight</b><small>Lift off each chimney and tuck it under the cab. Leave the name tag tied to the engine.</small></div></div>
 <div class="rack">{#each Array(10) as _,i}<span class:fitted={i<g.trials}>{i<wrapped(g,0)?'⚙':'·'}</span>{/each}</div>
 <p>{wrapped(g,0)} trains wrapped · {g.parts} fittings left</p>
 <button class="primary" disabled={!g.studies[1]||g.trials>=10||!!g.trialTime||g.parts<1||wrapped(g,0)<=g.trials} onclick={()=>change(()=>trial(g))}>{g.trials===10?'All ten fit':!g.studies[1]?'Study the loose chimney first':g.trialTime?'Fitting chimney · '+Math.ceil(g.trialTime)+'s':wrapped(g,0)<=g.trials?'Wrap another train':'Fit a chimney · 1 fitting · 24s'}</button>
 {#if g.trials&&g.trials<10}<label>Let Ingrid finish the rest<input type="checkbox" bind:checked={g.testing}></label>{/if}
 <p>Once ten fit, every train parcel shrinks by two spaces. The new jig saves twelve seconds at the toy bench.</p>
 <div class="pair"><button onclick={()=>enter(15,1)}>Wrap trains</button><button onclick={()=>enter(11)}>Make fittings</button></div>
{:else}
 <h3>Three loads over the pass</h3>
 <p>Weigh the first 24 parcels in letter order. Allow 16 kg and eight spaces per load for the rack. Take sandbags on the trial run and leave the gifts here.</p>
 <div class="line">Parcels <b>{Math.min(24,wrapped(g))} / 24</b></div>
 <div class="line">Space <b>{trialLoad.space} / 216</b></div>
 <div class="line">{herd[g.lead]} & {herd[g.mate]} <b>{trialLoad.weight} / {(sled.weight-16)*3} kg</b></div>
 <p>2 webbing · 4 fittings. A good run adds 32 spaces to the sled and saves six seconds on every train journey.</p>
 <button class="primary" disabled={!!proofBlock(g)} onclick={()=>change(()=>prove(g))}>{g.proofRun?'Testing · '+Math.ceil(g.trek)+'s':proofBlock(g)||'Test the rack · '+sled.seconds+'s'}</button>
 <div class="pair"><button onclick={()=>enter(13,1)}>Trails</button><button onclick={()=>enter(14)}>Weave</button><button onclick={()=>enter(15,1)}>Repack</button><button onclick={()=>enter(11)}>Fittings</button></div>
{/if}
<style>
 .deer{padding:.25em 0}
 .grow{flex:1}
 .hill{width:3.25em;flex:none;vertical-align:middle}
 .pair .hill{width:min(2em,3vw)}
 i{display:inline-block;width:1em;height:1.6em;border:1px solid #65432742}
 summary{cursor:pointer;padding:.7em 0;border-bottom:1px solid var(--rule)}
 .branch{margin-left:7%;width:93%;border-left:3px solid #a57739}
 .rack{display:grid;grid-template-columns:repeat(10,1fr);border:3px double #895630;margin:.8em 0}
 .rack span{text-align:center;font-size:1.35em;color:#876245}
 .rack .fitted{background:var(--pine);color:var(--paper)}
</style>
