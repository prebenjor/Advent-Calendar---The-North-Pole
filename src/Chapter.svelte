<script lang="ts">
 import LivLetter from './LivLetter.svelte'
 import type {Game} from './sim'
 import {assist,titles,bookCost,cycle,sheets,paperBlock,printBook,gifts,kind,letters,letterCount,guide,sortLetter,routes,baseYield,mineCycle,tunnel,patterns,forge,ironYield} from './chapter'
 export let g:Game
 export let tab:string
 export let enter:(day:number,section?:number)=>void
 export let change:(fn:()=>void)=>void
 export let select:(i:number)=>void
 let missed=-1
 $: k=kind(g.sorted)

 $: count=g.sorted
 $: mine=mineCycle(g)
 $: capacity=Math.min(baseYield(g,1)/3,baseYield(g,0))*(g.toys[0]>=6?10:12)/mine
 $: supply=g.ore<3*g.furnaces?'Waiting for iron ore':g.rock<g.furnaces?'Waiting for mineral coal':'Ready'
 function file(i:number){
  change(()=>{missed=sortLetter(g,i)?-1:g.sorted})
 }
 function order(i:number){
  g.mode=i;g.quota=0;enter(2,1)
 }
</script>

{#if g.day===5}
 {#if tab==='Vat'}
 <h2>Paper mill</h2>
 {#if g.studies[0]}<small>Ingrid has marked the cuts on the frame. Two extra sheets per vat.</small>{/if}
 {#if g.loads[2]>=12}<small>The bindery sent the drying boards back by rail. Two extra sheets per vat.</small>{/if}
 {#if g.machines[1]&&g.switches[1]&&g.automatic}<small>Manual control disconnects the paper feed.</small>{/if}
 <p>Use 8 logs and a scoop of ash for {sheets(g)} sheets. They’ll dry in {cycle(g)} seconds over a lit stove.</p>
 <button class="primary" onclick={()=>{g.switches[1]=!g.machines[1];g.press=!g.press}}>{g.press?'Stop after this vat':'Start the press'}</button>
 <small>{paperBlock(g)} · {g.ash} ash left</small>
 <progress max={cycle(g)} value={g.dry?cycle(g)-g.dry:0}></progress>
 <button class="row" disabled={!g.fire||g.tilted||g.dry<=2} onclick={()=>change(()=>assist(g))}>Turn the drying rack · save 2s</button>
 <h3>Paper for the post</h3>
 <p>{Math.min(180,g.printed)} / 180 sheets made · {g.books.some(Boolean)?'First manual printed':'Print any manual in the bindery.'}</p>
 <div class="pair"><button onclick={()=>select(1)}>Bind a book</button><button onclick={()=>enter(3,0)}>Check stove</button></div>
 {#if g.pressLevel<2}
 <button class="row" disabled={g.paper<32*(g.pressLevel+1)} onclick={()=>{g.paper-=32*(g.pressLevel+1);g.pressLevel++}}>Wider drying rack · {32*(g.pressLevel+1)} sheets</button>
 <small>Every new batch dries two seconds faster.</small>
 {/if}
 {:else}
 <h2>Bindery</h2>
 <p>Every copy adds to the last. The books stay here even if Olav replants the grove.</p>
 {#each titles as title,i}
 {@const n=g.books[i]}
 <button class="row" disabled={n>=3||g.paper<bookCost(n)} onclick={()=>change(()=>printBook(g,i))}>
 <span><b>{title} · {n}/3</b>
 <small>{['One extra log every tenth tree','¼ second off each batch','One extra charcoal per firing'][i]} per copy</small></span>
 <strong>{n===3?'Bound':bookCost(n)+' sheets'}</strong>
 </button>
 {/each}
 {/if}
{:else if g.day===6}
 {#if tab==='Letters'}
 <h2>Morning post</h2>
 {#if count<letterCount}
 {#if count===0}<LivLetter/>{:else}
 <div class="letter incoming">
 <small>Letter {count+1} of 36</small>
 <p>{letters[count][1]}</p>
 <span class="signature">— {letters[count][0]}</span>
 </div>
 {/if}
 <div class="pair">{#each gifts as gift,i}<button disabled={g.paper<2} onclick={()=>file(i)}>{gift}</button>{/each}</div>
 {#if g.paper<2}<button class="row" onclick={()=>enter(5)}>Out of reply paper →</button>
 {:else if missed===count}<small>Read it again. That one goes in a different pile.</small>
 {:else if g.guides[k]&&g.postAuto}<small>Solveig is writing back · {Math.ceil(15-g.postTime)}s</small>
 {:else}<small>Choose the toy they asked for. Each reply takes two sheets.</small>{/if}
 {:else}<p>All 36 replies are in the sack by the door.</p>{/if}
 <h3>Wish ledger</h3>
 {#each gifts as gift,i}<div class="line">{gift}<b>{g.wishes[i]}</b></div>{/each}
 {:else if tab==='Guides'}
 <h2>Sorting guides</h2>
 <p>Sort the first letter for each toy yourself. A printed guide lets Solveig answer the next one in 15 seconds. She works from the top of the pile.</p>
 <label>Automatic sorting <input type="checkbox" bind:checked={g.postAuto}></label>
 {#each gifts as gift,i}<button class="row" disabled={g.guides[i]||!g.wishes[i]||g.paper<40} onclick={()=>change(()=>guide(g,i))}>{gift} guide <b>{g.guides[i]?'Printed':!g.wishes[i]?'File one first':'40 sheets'}</b></button>{/each}
 <button onclick={()=>enter(5)}>Visit the mill →</button>
 {:else}
 <h2>Filed letters</h2>
 {#if g.seen>=9}<button onclick={()=>enter(9,2)}>Check the names on the toy boxes →</button>{/if}
 {#each letters.slice(0,count) as note}
 <details><summary>{note[0]} · {gifts[note[2]]}</summary>{#if note[0]==='Liv'}<LivLetter/>{:else}<p class="letter">{note[1]}</p>{/if}</details>
 {/each}
 {#if !count}File the first letter to keep it here.{/if}
 {/if}
{:else if g.day===7}
 {#if tab==='Tunnels'}
 {#if g.studies[4]}<small>The sleds collect ore on their way home. Each haul takes one second less.</small>{/if}
 <h2>Under the ridge</h2>
 <small>Open both upper seams and bring up 120 iron ore. A crew can shore up one tunnel at a time.</small>
 {#if g.dig}<p>{routes[g.drift].name} · {Math.ceil(g.dig)}s</p><progress max={g.drift<2?90:180} value={(g.drift<2?90:180)-g.dig}></progress>{/if}
 {#if g.dig}<button class="row" disabled={g.braced||g.dig<=30||g.beams<6} onclick={()=>change(()=>assist(g))}>Brace with 6 more beams · save 30s</button>{/if}
 <div class="map">
 {#each routes as site,i}
 <button class:on={g.veins[i]} disabled={!!g.dig||g.veins[i]||i>=2&&!g.veins[i-2]||g.planks<site.p||g.beams<site.b} onclick={()=>change(()=>tunnel(g,i))}>
 {site.name}
 <small>{i%2?'Iron':'Coal'} · {g.veins[i]?'Open':i>=2&&!g.veins[i-2]?'Open above first':site.p+' planks + '+site.b+' beams'}</small></button>
 {/each}
 </div>
 <p>{g.mined} ore mined · Planks {g.planks} · Beams {g.beams}</p>
 <div class="pair"><button onclick={()=>order(1)}>Saw planks →</button><button onclick={()=>order(2)}>Cut beams →</button></div>
 <small>These switch the sawmill to continuous production.</small>
 {:else if tab==='Haulage'}
 <h2>Ore carts</h2>
 <p>A cart comes up every {mine}s from each open seam. Once you’ve cleared the rich pocket, the cart still brings up one load.</p>
 {#each routes as site,i}
 {#if g.veins[i]}<div class="line">{site.name}<b>{g.pockets[i]} bonus left</b></div>{/if}
 {/each}
 <button class="row" disabled={g.haul||g.beams<30||g.planks<60} onclick={()=>{g.haul=true;g.beams-=30;g.planks-=60}}>{g.haul?'Cart tracks laid':'Lay tracks · 60 planks + 30 beams'}</button>
 {#if !g.haul}<small>Tracks shorten each trip by two seconds.</small>{/if}
 {#if g.veins[0]}<button class="row" onclick={()=>enter(3,0)}>Choose coal at the stove →</button>{/if}
 {/if}
{:else if g.day===8}
 {#if tab==='Furnace'}
 <h2>Ironworks</h2>
 {#if g.loads[0]>=24}<small>The railway brings finer ore. Each furnace now yields an extra ingot.</small>{/if}
 <p>Each furnace takes 3 ore and 1 mineral coal every {g.toys[0]>=6?10:12} seconds for {ironYield(g)} ingots.</p>
 <button class="primary" onclick={()=>{if(!g.furnaces)g.furnaces=1;g.smelting=!g.smelting}}>{g.smelting?'Stop after this load':'Start smelting'}</button>
 <progress max={g.toys[0]>=6?10:12} value={g.smelt?Math.max(0,(g.toys[0]>=6?10:12)-g.smelt):0}></progress>
 <p>{g.smelt?'Casting · '+Math.ceil(g.smelt)+'s':g.smelting?supply:'Furnace idle'} · {g.smelted} ingots cast</p>
 <button class="row" disabled={g.bellows||g.smelt<=4||g.scraps<2} onclick={()=>change(()=>assist(g))}>Stoke with 2 offcuts · save 4s</button>
 <small>{g.scraps} offcuts left. After the rich pockets run out, the mine supplies {capacity.toFixed(2)} furnaces before stove use.</small>
 {#if g.furnaces===1}<button class="row" disabled={g.iron<18} onclick={()=>{g.iron-=18;g.furnaces=2}}>Second furnace · 18 ingots</button>{/if}
 {#if g.smelt&&g.furnaces>g.loadSize}<small>The second furnace starts with the next load.</small>{/if}
 <button class="row" onclick={()=>enter(7)}>Visit the mine →</button>
 {:else if tab==='Patterns'}
 <h2>Pattern rack</h2>
 <small>Make any one of the first three tools to unlock the jig. All four stay in the workshop.</small>
 {#each patterns as p,i}
 <button class="row" disabled={g.gear[i]||g.iron<p[1]||i===3&&!g.gear.slice(0,3).some(Boolean)} onclick={()=>change(()=>forge(g,i))}>
 <span><b>{p[0]}</b><small>{p[2]}</small></span><strong>{g.gear[i]?'Fitted':p[1]+' iron'}</strong>
 </button>
 {/each}
 <button onclick={()=>select(2)}>Liv’s order →</button>
 {:else}
 <h2>The little red engine</h2>
 <LivLetter/>
 <p>{g.door>=9?'The pair is set aside for Liv’s engine.':g.gear[3]?'Cut a matched pair and reserve them for the first train.':'Fit the wheelwright’s jig from Patterns.'}</p>
 <button class="primary" disabled={!g.gear[3]||g.iron<4||g.door>=9} onclick={()=>change(()=>{g.iron-=4;g.axles=2;g.door=9})}>{g.door>=9?'Pair reserved':'Turn axles · 4 ingots'}</button>
 <button onclick={()=>enter(6,2)}>Read the letters →</button>
 {/if}
{/if}

<style>
 summary{cursor:pointer;padding:.65em .25em;border-bottom:1px solid var(--rule);font-weight:bold}
 .letter{font:500 1.42em/1.2 Caveat,cursive;margin:.6em 0;background:#fffae9;border:1px solid #c9b992;padding:.75em;box-shadow:1px 3px 6px #67471820}
 .incoming{position:relative;transform:rotate(-.45deg);padding-top:.85em}
 .incoming:after{content:"NORDPOLEN";position:absolute;right:.75em;top:.8em;padding:.3em .6em;font:700 .49em 'Alegreya Sans';color:#a03a30aa;border:3px double currentColor;letter-spacing:.12em;transform:rotate(6deg)}
 .letter small{font:500 .6em 'Alegreya Sans';color:#963824}
 .letter p{margin:.55em 0 .1em}
 .map{display:grid;grid-template-columns:1fr 1fr;gap:.6em;margin-top:1em;background:#554333;padding:.7em}
 .map button{padding:.6em .3em;background:#fff2d4}
 .map button.on{background:#295548;color:#ffebbf}
 .map button:disabled:not(.on){background:#d3c8b1;color:#4a4035}
</style>
