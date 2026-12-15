# The North Pole

[Play on GitHub Pages](https://prebenjor.github.io/Advent-Calendar---The-North-Pole/)

A twenty-four-door Advent game. Open the first red flap, start cutting and planting, then buy the woodcutter’s hut and planting bench. Check Order for the shipment and Tools to raise steady output. There are no date locks.

## Play locally

With Node 22.18 and npm installed, run these commands from this folder.

```
npm ci
npm run build
npm run preview
```

Open http://127.0.0.1:4186/ and keep the terminal open. The production site is in dist. It can be served from a static HTTPS host. Opening the HTML directly from disk will not load its modules.

## Saves

Use Settings → Export to keep a separate JSON copy before changing hosts, clearing storage or starting again. Each browser profile and origin has its own save. Import shows the door and log count before replacement. The game saves to IndexedDB every 15 seconds and on important changes. If the latest snapshot fails validation it tries the previous one. A second tab shows a read-only summary. Close the first and reload the second to continue.

Two hours of production run on return. Extra absence winds the pocket watch up to 30 minutes. Manual toggles stop on exit. The watch pauses when hidden. A closed game cannot distinguish sleep from browser termination with certainty.

## Development

Use npm run dev for Vite, npm run check for Svelte and TypeScript, and npm test for the economy. For browser tests install the Playwright browser binaries, start npm run preview in another terminal, and use npm run browser. Set ENGINE to firefox or webkit to switch from Chromium. Tests run in disposable profiles. The optional GAME_URL variable selects another local test server. Screenshots go in output.

- src/sim.ts owns production, projects, unlocks, experience and time.
- src/chapter.ts and src/Chapter.svelte handle Papermaking through Metalworking.
- src/winter.ts and src/Winter.svelte handle Toymaking through the Railway. Version 3 adds these four doors, updates the journal index and opens Door 9 if the old save already contains Liv’s axles.
- src/content.ts holds prices for buildings, journal text and captions.
- src/App.svelte provides the calendar, workshop interface, commands and clock.
- src/LivLetter.svelte shows the front and back of Liv’s letter in the post office, archive and foundry. The 36 ordered letters in src/chapter.ts are part of the save format. Keep their gift types and positions stable when editing the prose.
- src/Scene.svelte renders PixiJS effects over paintings. CSS sprite regions in style.css and the picture snippet use the 4×4 details sheet.
- src/hills.ts runs expeditions, weaving, the named cargo ledger and research. Each parcel index refers to the original Post Office letter. The first 24 wrapped letters in postal order determine the field test load.
- src/sky.ts handles Christmas Magic, sleigh modules, surveys and weather.
- src/eve.ts runs the tree, clock, parcel seals and delivery route. Only the flight advances the dawn clock. Closed or hidden games and time in other workshops pause deliveries.
- src/platform.ts handles saves and procedural audio.

The generated paintings and sprite sheets are in public. Alegreya, Alegreya Sans and Caveat are bundled locally with their font licenses.

## Playing through December

All 24 doors are playable. Existing four-door, eight-door, twelve-door, sixteen-door and twenty-door saves upgrade on load or import. Train all three workers to open Papermaking. Print one manual and make 180 sheets, file 24 of 36 wishes, then use planks and beams to open both upper mine seams. Mine 120 iron ore to open Metalworking. Fit one pattern, make the wheelwright’s jig and turn a pair of axles for Liv. Open Toymaking, start Liv’s engine and draw the bear and boat patterns. Automatic benches follow the wish ledger. A fixed assignment waits for that design. The editor keeps production running until you confirm.

Fill twelve wishes across all three designs to open the Bakery. Try four recipes and bake fourteen trays. Make walls from dark syrup dough and ginger, then return to the catalogue to draw and build a gingerbread house. In Engineering install three machines and turn 24 fittings. Keep the lathe powered and supply iron and planks. The Railway runs on mineral coal. Connect the mine, carry twelve units of freight to open the next branches and deliver thirty-six units to qualify for the stables. Finish both branches and send the practice sled.

In the Stables, finish two trips on Birch lane and two on the river. Choose a lead for pace and grip, then a pulling partner for cargo. Repeat runs stop at 80 wool. Each trail remembers its pair. The loom starts with webbing. Weave three bolts each of webbing and blanket cloth to line the harness, then finish a trip over the pass and weave twelve bolts in total. The second shuttle opens double cloth. Mittens permanently increase forestry output.

Wrap Liv’s engine by hand first. Select Batch for automatic orders, or choose Repack and a smaller wrapping method. Cargo preserves the original letters. Eighteen parcels open Research. Two branches cost twelve notes each. At most eight notes come from runs, eight from weaving and twelve from packing. Fit ten train chimneys and take a test rack over the pass. Load the equivalent of 24 gifts within 216 spaces and three times the team’s payload after deducting 16 kg per trip for the rack. The tests can be completed in either order. Return freight is an optional final improvement for the mine.

Master Feather stone and a second charm. Build and fit sleigh modules, load tagged parcels and fly three circuits. Chart five landmarks to open the Weather Station. Install the instruments and check all three regions. Every report shortens a stable route. The last two landmarks, remaining charms and alternative loadouts stay available.

Settings → Village light follows the device clock by default. The original landscape and house sprites use dynamic colour filters and warm window lighting. The sky, drifting snow and reflections are drawn separately. Weather Station forecasts use simulation time independently of the decorative village weather. The Pages workflow checks and builds main and deploys dist only.

Hang the glass star and four ornaments. Wind all three weights with 30 saved seconds each. Gear upgrades and seven ornaments increase the rate at which seconds accumulate. Use the drawer for workshop production or stretch the night on the final flight.

Each of twelve destinations has three letters. Make, wrap and tag their toys, then leave as soon as three bags are sealed. Each seal needs three sheets. Once sealed, the gifts stay in their wrappers. Automatic sealing can continue after takeoff. The first three stops accelerate wrapping, toymaking and sealing. Running out of ready bags pauses the flight. The Route tab lets you pick a stop or change the order and weather policy. The bag, team, chart, charms, equipment and breakfast affect travel time.

Dawn comes after twelve minutes on the flight clock. Late deliveries count, and finishing before dawn earns a star. All twelve stops have postcards. Replay the flight with the same workshop and keep your best time, or export your save and start a fresh calendar.

Steam integration is future work. This build uses painted scenes with interactive layers, snow and light effects. Individual character poses are static.
