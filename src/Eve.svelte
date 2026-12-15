<script lang="ts">
 import type {Game} from './sim'
 import {letters,gifts} from './chapter'
 import {herd,wrapped} from './hills'
 import {policies} from './sky'
 import {ornaments,clues,sources,found,hang,hung,rateClock,costClock,tune,windClock,places,cards,recipients,readyBag,seal,bags,visited,deadline,chooseNext,duration,assistFlight,startLeg,replay} from './eve'
 export let g:Game
 export let tab:string
 export let select:(i:number)=>void
 export let enter:(d:number,s?:number)=>void
 export let ask:(text:string,fn:()=>void)=>void
 export let change:(fn:()=>void)=>void
 const modes=['Save for later','Workshop','Stretch the night']
 const time=(s:number)=>Math.floor(s/60)+'∶'+String(Math.floor(s%60)).padStart(2,'0')
 $: count=visited(g)
 $: next=chooseNext(g)
 $: target=g.leg?g.legTarget-1:next
 $: chosen=g.destinationWish
 $: ready=found(g)
 function go(i:number){change(()=>startLeg(g,i));select(0)}
</script>

{#snippet names(i:number)}
 {#each recipients(i) as n}
 {@const letter=letters[n]}
 <details><summary>{letter[0]} · {gifts[letter[2]]}　{g.stopsHome[i]?'Delivered':g.parcels[n]?'Wrapped':n>=g.sorted?'At the post office':'Needs wrapping'}</summary>
 <p>“{letter[1]}”</p></details>
 {/each}
{/snippet}

{#snippet picker()}
 <label>Stop<select bind:value={g.destinationWish}>{#each places as name,i}<option value={i}>{name} {g.stopsHome[i]?'✓':g.sealed[i]?'· sealed':''}</option>{/each}</select></label>
 {@render names(chosen)}
{/snippet}

{#snippet allocation()}
 {#each modes as mode,i}
 <button class="row" class:on={g.clockMode===i} onclick={()=>g.clockMode=i}><span>{mode}<small>{['Keep up to six minutes in the drawer.','Spend a second per second to speed the toy benches and wrapping table by one extra shift.','Spend one second every two seconds of flight. Dawn comes half as fast.'][i]}</small></span></button>
 {/each}
{/snippet}

{#if g.day===21}
 {#if tab==='Collection'}
 <h3>{hung(g)} of nine on the tree</h3>
 <p>The glass star and four companions wake the clock. Seven ornaments give it an extra second every ten seconds.</p>
 {#each ornaments as title,i}<div class="line"><span>{title}<small>{clues[i]}</small></span>{g.baubles[i]?'✦':ready[i]?'Ready':'—'}</div>{/each}
 {:else}
 <p>{tab==='Branches'?'The glass star goes on top. Olav says the stout branches will take the bell.':'A few bare twigs left. See what you can find in the other rooms.'}</p>
 {#each (tab==='Branches'?[0,1,2,3,4]:[5,6,7,8]) as i}
 <button class="row" class:on={g.baubles[i]} disabled={g.baubles[i]} onclick={()=>ready[i]?change(()=>hang(g,i)):enter(sources[i])}>
 <span>{ornaments[i]}<small>{clues[i]}</small></span><strong>{g.baubles[i]?'Hung':ready[i]?'Hang':'Visit →'}</strong></button>
 {/each}
 <button class="row" onclick={()=>select(tab==='Branches'?1:0)}>{tab==='Branches'?'Look for keepsakes':'Back to the branches'} →</button>
 {/if}
{:else if g.day===22}
 <div class="line"><b>{time(g.reserveTime)} saved</b>+{rateClock(g)}s every 10s</div>
 <progress max="360" value={g.reserveTime}></progress>
 {#if tab==='Clock'}
 <div class="weights">{#each ['Hour','Minute','Chime'] as name,i}<span class:wound={g.beats>i}>{g.beats>i?'◆':'◇'} {name}</span>{/each}</div>
 <p>Each weight needs half a minute. Wind all three and the bell outside Dispatch will ring.</p>
 <button class="primary" disabled={g.reserveTime<30||g.beats===3} onclick={()=>change(()=>windClock(g))}>{g.beats===3?'The clock is running':'Wind a weight · 30s'}</button>
 <button class="row" onclick={()=>select(1)}>Speed up the escapement →</button>
 {#if g.clockMode===1}<button onclick={()=>g.clockMode=0}>Stop spending time at the benches</button>{/if}
 {:else if tab==='Gears'}
 <h3>Escapement · {g.pendulum}/2</h3>
 <p>Each new gear saves one more second per tick. With seven ornaments on the tree, the glass star catches another.</p>
 <button class="primary" disabled={g.pendulum===2||g.parts<costClock(g)||g.iron<6} onclick={()=>change(()=>tune(g))}>{g.pendulum===2?'Both gears fitted':'Fit gear · '+costClock(g)+' fittings · 6 ingots'}</button>
 <div class="pair"><button onclick={()=>enter(11)}>Fittings · {g.parts}</button><button onclick={()=>enter(8)}>Ingots · {g.iron}</button><button onclick={()=>enter(21)}>Tree</button></div>
 {:else}{@render allocation()}{/if}
{:else if g.day===23}
 {#if tab==='Bags'}
 <small>Three parcels per bag · 3 sheets per tag · {g.paper} sheets left. Sealed gifts keep their wrappers.</small>
 <label>Seal ready bags automatically<input type="checkbox" bind:checked={g.autoSeal}></label>
 {#if g.sealing}<progress max="20" value={20-g.wax}></progress>{/if}
 {#each places as place,i}
 <div class="line"><button class="tag" onclick={()=>{g.destinationWish=i;select(1)}}>{place}<small>{recipients(i).map(n=>letters[n][0]).join(' · ')}</small></button>
 <button disabled={!!g.sealing||g.sealed[i]||!readyBag(g,i)||g.paper<3} onclick={()=>change(()=>seal(g,i))}>{g.sealed[i]?'✓ Sealed':g.sealing===i+1?Math.ceil(g.wax)+'s':readyBag(g,i)?'Seal':'Waiting'}</button></div>
 {/each}
 {:else if tab==='Tags'}
 {@render picker()}
 <button class="row" onclick={()=>select(2)}>Check the yard →</button>
 {:else}
 <p>Go as soon as three sacks are tied. We’ll put the others aboard between stops.</p>
 <button class="row" onclick={()=>enter(6)}>Letters filed · {g.sorted}/36 →</button>
 <button class="row" onclick={()=>enter(9)}>Toys made · {g.toys[0]+g.toys[1]+g.toys[2]}/36 →</button>
 <button class="row" onclick={()=>enter(15,1)}>Wrapped · {wrapped(g)}/36 →</button>
 <button class="row" onclick={()=>enter(5)}>Sheets · {g.paper} →</button>
 <button class="row" onclick={()=>enter(22,2)}>Allocate saved time →</button>
 {/if}
{:else if tab==='Postcards'}
 {#if !count}<p>Santa promised a line from every stop. There’s room for twelve cards.</p>{/if}
 {#each places as name,i}{#if g.stopsHome[i]}
 <div class="card"><b>{name}</b><p>{cards[i]}</p><small>{recipients(i).map(n=>letters[n][0]).join(' · ')}</small></div>
 {/if}{/each}
{:else if tab==='Route'}
 <label>Next bag<select bind:value={g.routeChoice}>{#each ['In route order','Shortest flight','Calmest weather'] as name,i}<option value={i}>{name}</option>{/each}</select></label>
 <label>Weather<select bind:value={g.policySky}>{#each policies as name,i}<option value={i}>{name}</option>{/each}</select></label>
 <small>Weather adjustments apply to the next leg. Waiting for clear skies adds up to 16 seconds.</small>
 {@render picker()}
 {#if !g.stopsHome[chosen]&&g.sealed[chosen]}
 <button class="primary" disabled={!!g.leg||!!g.flight||!!g.trek} onclick={()=>go(chosen)}>Fly to {places[chosen]} · {duration(g,chosen)}s</button>
 {/if}
 <div class="pair"><button onclick={()=>enter(18)}>Fittings</button><button onclick={()=>enter(13)}>Team</button><button onclick={()=>enter(20)}>Forecast</button></div>
{:else if count===12}
 <div class="card finish"><small>CHRISTMAS MORNING</small><h2>All 36 gifts are home.</h2>
 <p>{herd[g.lead]} and {herd[g.mate]} are asleep in the straw. There’s one last envelope tucked under the door.</p>
 <b>{g.firstLight===12?'✦ The dawn star':'✦ The homecoming bell'}</b>
 <p>{g.firstLight} of 12 before dawn · {time(g.elapsedEve)}<br>{g.dawnStars} dawn {g.dawnStars===1?'star':'stars'} · Best time {time(g.bestEve)} · {g.winters} {g.winters===1?'journey':'journeys'}</p></div>
 <button class="primary" onclick={()=>select(2)}>Read the postcards</button>
 <button class="row" onclick={()=>ask('Fly the Christmas route again? Keep all twelve bags, your workshops and your best time. This clears the current postcards until you visit each stop again.',()=>change(()=>replay(g)))}>Fly again with the same gifts</button>
{:else}
 <div class="dial"><small>{g.elapsedEve>=deadline?'AFTER DAWN':'UNTIL DAWN'}</small><b>{time(Math.abs(deadline-g.elapsedEve))}</b><small>{bags(g)-count} bags ready · {time(g.reserveTime)} in reserve</small></div>
 {#if target>=0}
 <h3>{places[target]} · {g.leg?Math.ceil(g.leg):duration(g,target)}s</h3>
 <small>{recipients(target).map(n=>letters[n][0]).join(' · ')}　 /　{herd[g.lead]} & {herd[g.mate]}</small>
 {#if g.leg}<progress max={g.legMax} value={g.legMax-g.leg}></progress>{/if}
 <button class="primary" disabled={!!g.flight||!!g.trek} onclick={()=>{if(g.leg)g.flying=!g.flying;else go(target)}}>{g.flight||g.trek?'Team back in '+Math.ceil(Math.max(g.trek,g.flight))+'s':g.flying?'Pause flight · Workshop mode':g.leg?'Resume flight':count?'Fly to '+places[target]:'Ring the bells and take off'}</button>
 {:else}<button class="primary" onclick={()=>enter(23)}>Waiting for the next bag · Visit Dispatch</button>{/if}
 {#if g.leg&&g.flying}
 {#if !g.aid}
 <small>One favour on this leg</small>
 <div class="pair">
 <button disabled={!g.sparks} onclick={()=>change(()=>assistFlight(g,1))}>Light the way<small>1 spark · save 15s</small></button>
 <button disabled={g.meal<30} onclick={()=>change(()=>assistFlight(g,2))}>Tea break<small>30s food · bank 24s</small></button>
 <button disabled={!g.cloth[1]} onclick={()=>change(()=>assistFlight(g,3))}>Catch the wind<small>1 blanket · save 22s</small></button>
 </div>
 {:else}<small>{['','Arne’s spark picks out the rooftops.','Marta takes the reins. You put 24 seconds away.','The blanket fills like a sail.'][g.aid]}</small>{/if}
 {/if}
 <label>Fly on to the next ready bag<input type="checkbox" bind:checked={g.routeAuto}></label>
 <label>Stretch the night<input type="checkbox" checked={g.clockMode===2} onchange={e=>g.clockMode=e.currentTarget.checked?2:0}></label>
 {#if g.lastStop}<div class="card"><b>{places[g.lastStop-1]}</b><p>{cards[g.lastStop-1]}</p></div>{/if}
 <small>Leaving the flight pauses the clock. Finish before dawn for a gold star. Every gift still goes out if the sun rises first.</small>
 <p>{count>=1?'✓':'1.'} Faster wrapping　{count>=2?'✓':'2.'} Faster toy benches　{count>=3?'✓':'3.'} Faster seals</p>
 <div class="pair"><button onclick={()=>enter(23)}>Dispatch</button><button onclick={()=>enter(22,2)}>Timekeeper</button></div>
{/if}
<style>
 .tag{border:none;text-align:left;padding:.2em;flex:1}
 .weights,.dial{display:flex;align-items:center;justify-content:space-around;gap:.7em;padding:1em .55em;background:#173e46;color:#fff3cc;text-align:center;margin:.7em 0;border:3px double #d6b56c}
 .dial{margin-top:0}.dial b{font-size:1.9em;color:#ffdc90}.dial small{flex:1;letter-spacing:.06em}
 .wound{color:#ffd483}
 summary{cursor:pointer;padding:.8em 0;border-bottom:1px solid var(--rule)}
 .card{padding:.85em 1em;margin:.8em 0;background:#fff9e9;border:1px solid #c5ac78;box-shadow:0 3px 6px #6e471819}
 .card p{font:1.32em/1.12 'Caveat',cursive;margin:.3em 0}
 .card b{color:var(--wine)}
 .finish{text-align:center}.finish h2{margin:.5em 0}.finish p{margin:1em 0}
</style>
