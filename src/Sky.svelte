<script lang="ts">
 import type {Game} from './sim'
 import {letters,gifts,kind} from './chapter'
 import {packageInfo,methods} from './hills'
 import {spells,cast,modules,bills,buyModule,payload,loadRack,circuits,sites,parents,openSite,coasts,policies,forecast,plan,obstruction,fly,instrument} from './sky'
 export let g:Game
 export let tab:string
 export let select:(i:number)=>void
 export let enter:(d:number,s?:number)=>void
 export let change:(fn:()=>void)=>void
 const effects=['Add 16 kg of pull to the reindeer pair.','Take six seconds off each new tray.','Weave each new bolt six seconds faster.','Turn a pair of fittings in 18 seconds instead of 30.']
 const perks=['36 extra spaces, but the boards weigh 8 kg.','Carry another 32 kg.','Cut through headwinds and take the high road.','Save 12 seconds on circuits and surveys, 20 on weather flights.']
 const xy=[[12,50],[35,20],[35,80],[64,18],[60,50],[64,82],[88,50]]
 const log=['The pier has a red roof. Look for the gap between the sheds.','Keep the dark pines on your left.','Three white stones, just above the clouds.','The lamp goes dark twice between flashes.','Goats on the bridge even in December.','The blue crack runs all the way to the sea.','A shorter way down to the railway. Every train saves three seconds.']
 $: p=payload(g)
 $: block=obstruction(g)
 $: route=plan(g,g.region)
</script>
{#snippet takeoff(title:string)}
 {#if g.flight}<progress max={g.flightMax} value={g.flightMax-g.flight}></progress>{/if}
 <button class="primary" disabled={!!block} onclick={()=>change(()=>fly(g))}>{g.flight?'Back in '+Math.ceil(g.flight)+'s':block||title}</button>
{/snippet}
{#if g.day===17}
 {#if tab==='Charms'}
 <p>Keep a charm going for a minute. After three turns it stays with the workshop for good.</p>
 {#each spells as name,i}
 <button class="row" class:on={g.focus===i} disabled={!!g.charm} onclick={()=>g.focus=i}><span>{name}<small>{effects[i]}</small></span><strong>{g.practice[i]===3?'✓':g.practice[i]+'/3'}</strong></button>
 {/each}
 {:else if tab==='Gifts'}
 {#each spells as name,i}<button class="row" onclick={()=>enter([13,10,14,11][i])}><span>{name} · {g.practice[i]===3?'Permanent':g.charm===i+1?'Active':'At rest'}<small>{effects[i]}</small></span>→</button>{/each}
 {:else}
 <h3>{spells[g.focus]}</h3>
 <p>{effects[g.focus]}</p>
 <div class="sparks">{'✦ '.repeat(g.sparks)}{'✧ '.repeat(5-g.sparks)}</div>
 <small>One spark returns every 45 seconds. The jar holds five.</small>
 <progress value={60*g.practice[g.focus]+(g.glow?60-g.glow:0)} max="180"></progress>
 {/if}
 {#if tab!=='Gifts'}
 <button class="primary" disabled={!!g.charm||!g.sparks||g.practice[g.focus]===3} onclick={()=>change(()=>cast(g,g.focus))}>{g.charm?Math.ceil(g.glow)+'s left':g.practice[g.focus]===3?'Learned for good':'Cast '+spells[g.focus]+' · 1 spark'}</button>
 <label>Repeat until learned<input type="checkbox" disabled={g.practice[g.focus]===3} bind:checked={g.recast}></label>
 {/if}
{:else if g.day===18}
 <div class="line"><b>{p.count} parcels</b>{p.size}/{p.space} spaces · {p.kg}/{p.limit} kg</div>
 {#if tab==='Fittings'}
 <small>Two places on the frame · {g.parts} fittings · {g.beams} beams · {g.cloth[3]} double cloth</small>
 {#each modules as name,i}
 {@const [b,f,c]=bills[i]}
 <button class="row" class:on={g.mounted[i]} disabled={!!g.flight||(g.fittings[i]?!g.mounted[i]&&g.mounted.filter(Boolean).length>=2:g.beams<b||g.parts<f||g.cloth[3]<c)} onclick={()=>{if(g.fittings[i])g.mounted[i]=!g.mounted[i];else change(()=>buyModule(g,i))}}>
 <span>{name}<small>{perks[i]}</small>{#if !g.fittings[i]}<small>{f} fittings {b?' · '+b+' beams':''}{c?' · 2 double cloth':''}</small>{/if}</span><strong>{g.fittings[i]?g.mounted[i]?'Remove':'Fit':'Build'}</strong></button>
 {/each}
 <div class="pair"><button onclick={()=>enter(11)}>Lathe</button><button onclick={()=>enter(14)}>Loom</button><button onclick={()=>enter(2,1)}>Mill</button></div>
 {:else if tab==='Load'}
 <p>Borrow the parcels for practice. Every one comes home with its tag on.</p>
 <div class="pair">{#each ['Empty','Letter order','Smallest first'] as title,i}<button disabled={!!g.flight} onclick={()=>change(()=>loadRack(g,i))}>{title}</button>{/each}</div>
 <div class="rack">{#each letters as l,i}{#if g.parcels[i]}
 {@const box=packageInfo(g,kind(i),g.parcels[i])}
 <button class:on={g.aboard[i]} disabled={!!g.flight} title={methods[g.parcels[i]]} onclick={()=>g.aboard[i]=!g.aboard[i]}>{l[0]} · {gifts[l[2]]}<small>{box.space} spaces · {box.weight} kg</small></button>
 {/if}{/each}</div>
 <button class="row" onclick={()=>enter(15,1)}>Change the wrapping →</button>
 {:else}
 {#each circuits as title,i}<div class="line"><span>{title}<small>{['Six parcels and one module','Nine parcels including all three toys','Twelve parcels and two modules'][i]}</small></span>{g.tests[i]?'✓':(48+i*30-(g.mounted[3]?12:0))+'s'}</div>{/each}
 <p>{p.types[0]} trains · {p.types[1]} bears · {p.types[2]} boats</p>
 {@render takeoff('Fly the circuit')}
 <div class="pair"><button onclick={()=>select(1)}>Edit load</button><button onclick={()=>enter(13)}>Change pair</button></div>
 {/if}
{:else if g.day===19}
 {#if tab==='Chart'}
 <div class="map">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 {#each parents as links,i}{#each links as j}<line x1={xy[i][0]} y1={xy[i][1]} x2={xy[j][0]} y2={xy[j][1]} stroke={g.chart[j]===2?'#376359':'#ab865a'} stroke-dasharray="2 1"/>{/each}{/each}
 </svg>
 {#each sites as name,i}<button class:on={g.pin===i} style:left={xy[i][0]+'%'} style:top={xy[i][1]+'%'} disabled={!openSite(g,i)&&g.chart[i]!==2} onclick={()=>g.pin=i}>{name}<small>{g.chart[i]===2?'✓':g.chart[i]+'/2'}</small></button>{/each}
 </div>
 <p>Fly to a landmark twice to ink it in. Follow any inked line to the next landmark.</p>
 {:else if tab==='Logbook'}
 {#each sites as name,i}<div class="line"><span>{name}<small>{g.chart[i]===2?log[i]:'Still in pencil'}</small></span>{g.chart[i]}/2</div>{/each}
 {:else}
 <label>Take the high road<input type="checkbox" bind:checked={g.highRoad}></label>
 <p>{g.mounted[2]?'The wind shield saves 22 seconds on the high road.':'Without a wind shield the high road costs 20 seconds.'}</p>
 <div class="pair"><button onclick={()=>enter(18)}>Sleigh</button><button onclick={()=>enter(5)}>Paper · {g.paper}</button></div>
 {/if}
 {#if tab!=='Logbook'}
 <b>{sites[g.pin]} · {60+10*g.pin+(g.highRoad?(g.mounted[2]?-22:20):0)-(g.mounted[3]?12:0)}s · 6 sheets</b>
 {@render takeoff('Survey '+sites[g.pin])}
 <label>Finish this route, then chart open branches<input type="checkbox" bind:checked={g.autoMap}></label>
 {/if}
{:else}
 <div class="pair">{#each coasts as name,i}<button class:on={g.region===i} onclick={()=>g.region=i}>{name}{g.reports[i]?' ✓':''}</button>{/each}</div>
 {#if tab==='Instruments'}
 <h3>{['Harbour barometer','Valley snow gauge','Ridge wind vane'][g.region]}</h3>
 <p>Fit an instrument to get three minutes of readings ahead and send a flight to check them.</p>
 <button class="primary" disabled={g.stations[g.region]||g.parts<3||g.beams<6} onclick={()=>change(()=>instrument(g,g.region))}>{g.stations[g.region]?'Installed':'Install · 3 fittings · 6 beams'}</button>
 <div class="pair"><button onclick={()=>enter(11)}>Fittings · {g.parts}</button><button onclick={()=>enter(2,1)}>Beams · {g.beams}</button></div>
 {:else if tab==='Outlook'}
 {#each (g.stations[g.region]?[0,1,2,3]:[0]) as n}
 {@const w=forecast(g,g.region,n)}
 {@const trip=plan(g,g.region,n)}
 <div class="line"><span><b>{n?'+'+n+' min':'Now'} · {w.pressure} hPa {w.change>0?'↑':'↓'}</b><small>Wind {w.wind} km/h · {w.snow?'Snow '+w.snow+' cm/h':'Dry'}</small></span>{trip.wait?'Hold':(trip.shelter?'Sheltered ':'Direct ')+trip.seconds+'s'}</div>
 {/each}
 <small>Falling pressure brings snow. Rapid changes whip up wind. The shield takes the edge off both.</small>
 {#if !g.stations[g.region]}<button class="row" onclick={()=>select(1)}>Set up the station →</button>{/if}
 {:else}
 {#each policies as name,i}<button class="row" class:on={g.policySky===i} onclick={()=>g.policySky=i}><span>{name}<small>{['Hold the sleigh in high wind or heavy snow.','Detour below the treeline in rough weather.','Leave at once and face the wind.'][i]}</small></span></button>{/each}
 <label>Collect missing reports automatically<input type="checkbox" bind:checked={g.dispatchSky}></label>
 <div class="pair"><button onclick={()=>enter(18)}>Sleigh · {p.count} aboard</button><button onclick={()=>enter(19,1)}>Chart orders</button></div>
 {/if}
 {#if tab!=='Instruments'}
 {@render takeoff('Check the '+coasts[g.region].toLowerCase()+' · '+route.seconds+'s')}
 <small>{g.recordSky[g.region]?'Best time '+g.recordSky[g.region]+'s. ':'Each first report saves four seconds on the matching stable trail.'}</small>
 {/if}
{/if}
<style>
 .sparks{text-align:center;color:var(--wine);font-size:2em}
 .rack{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
 .rack button{padding:.4em;font-size:.9em}
 .map{position:relative;height:15em;background:repeating-radial-gradient(ellipse at 75% 25%,transparent 0 12px,#94663212 13px 14px);border:1px solid var(--rule)}
 svg{position:absolute;inset:0;width:100%;height:100%}
 .map button{position:absolute;transform:translate(-50%,-50%);padding:.3em;font-size:.85em;width:24%;background:var(--paper)}
 .map button.on{background:var(--pine)}
</style>
