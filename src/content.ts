export const names=['Calendar','Forestry','Construction','Heating','Workshop Hands','Papermaking','Post Office','Mining','Metalworking','Toymaking','Bakery','Engineering','Railway','Stables','Textiles','Wrapping Room','Research Hall','Christmas Magic','Sleigh','Cartography','Weather Station','Christmas Tree','Timekeeper','Dispatch Hall','Christmas Eve']
export const entries=[
'',
'Counted twenty spruces behind the hut. My scarf’s still on the last one down by the gate.\n— Olav',
'Olav, save me the long, straight trunks for the roof. I can get two beams out of each if you bring them down whole.\n— Ingrid',
'Those short ends under the saw are just the length of my firebox. Leave them there. I’ll fetch them on my way in.\n— Arne',
'Three of us on the early shift tomorrow. I’ve set out the coffee. The blue mug is Arne’s.\n— Ingrid',
'Paper on the top line. Mittens on the bottom one, please. I’ve just had to throw out six sheets.\n— Arne',
'Liv’s envelope took a little getting open. She’d stitched it shut all the way round with green thread. I’ve kept the drawing with the letter.\n— Solveig',
'West fork for coal, east for iron. Take the short planks west. There’s a tight bend just inside the entrance.\n— Olav',
'Ingrid,\nThe oval on Liv’s drawing is the dog’s bed. The other line is the railway. It’s a very small room.\n— Solveig',
'Found the axles in Arne’s mug. I’ve put the little red engine at the head of the queue. The dog is to have the middle of the railway all to himself.\n— Ingrid',
'Ingrid wants four walls with the windows cut out. I’ve left the dough a bit thicker at the corners this time. Please eat the windows.\n— Marta',
'The bell over the oven rang every time Olav sharpened his saw. I’ve moved the belt up a notch. Try it again after breakfast.\n— Arne',
'First run down from the mine today. I kept the carts on. The horses know the way in a whiteout and I’m still learning.\n— Solveig',
'Gate’s back on. Rim can open it with her nose. I’ve moved the latch to the other side.\n\nShe can do that side too.\n— Olav',
'Brun’s got a bare patch just behind his shoulder. I’ve unpicked the lining. Run your thumb along the blue edge and you’ll feel where it rubs.\n— Ingrid',
'Liv’s train is on the table. Would you tie it up for me? I’ve got one finger on the knot and I can’t reach the scissors.\n— Solveig',
'Nine engines fit in the drawer if I leave it open an inch. I’d like ten, and I’d like to be able to shut it.\n— Ingrid',
'I tied a bit of green thread round the stone so we could find it again. When the kettle whistled it pulled the nail right out of the wall.\n— Arne',
'The front runners came off the ground at half past eight. At twenty to nine I remembered to untie the back ones.\n— Olav',
'There are two lights on the headland. The lower one moves. It’s a lantern on a fishing boat, so please rub it out of the chart.\n— Solveig',
'I’ve put a red ribbon on the weather vane. If you can see the knot from the kitchen window, bring the washing in.\n— Ingrid',
'Olav fetched the long ladder. We got halfway up and found his old scarf still tied to the spruce. We’ve left it there.\n— Ingrid',
'The clock in the kitchen lost a minute every time the bell over the oven rang. I’ve found all the missing minutes in the little drawer beneath the dial.\n— Arne',
'One sack for each stop. Three names on each tag. I’ve put the green thread back on Liv’s parcel so you’ll know it in the dark.\n— Solveig',
'You can see the whole village from up here. Someone’s gone back to the workshop to put a light in the window.\n\nHere we go.\n— Santa',
'I’ve put the short boards under the bench. Olav, if you’ve already sawn the long ones in half, please don’t tell me until after supper.\n— Ingrid',
'Found my scarf when we cleared the slope. It’s on the youngest spruce now. You have to bend down a fair way to see it.\n— Olav',
'We managed a whole bowl of porridge each before anyone had to get up and see to the stove.\n— Ingrid',
'Two axles for Liv, tied together with the green thread from her envelope. I’ve left them in the blue mug so they won’t roll off the bench.\n\nArne, use mine.\n— Ingrid',
'The practice sled went up on the last train. We had to take the gate off its hinges to get it into the yard. I’ll put it back before the reindeer come in.\n— Olav',
'The rack came back without a rattle. All ten chimneys are still in the little bags.\n\nI put a stone in the empty crate to hold the lid down. Come and have a look. There’s daylight under the stone.\n— Arne',
'All three lanterns came back lit. There’s a little glass star caught in the net under the seat. Shall we hang it on the spruce by the gate?\n— Solveig',
'Dear everyone at the North Pole,\n\nIt fits. We had to move the water bowl a little bit. The dog slept through the first three trips but now he gets up at the station.\n\nI’ve sent you a ticket. You can come as often as you like.\n— Liv']
export const projects=[
 {name:'Carpenter’s bench',p:30,b:0,time:30,needs:[],effect:'Cut two beams from a mature trunk'},
 {name:'Floor',p:120,b:10,time:90,needs:[0],effect:'Saw a batch in 3s instead of 4s'},
 {name:'Frame',p:40,b:60,time:90,needs:[0],effect:'Four more forest plots'},
 {name:'Roof',p:180,b:70,time:120,needs:[1,2],effect:'Open the stove room'},
 {name:'Charcoal kiln',p:120,b:40,time:90,needs:[3],effect:'Make 3 charcoal every 15s'},
 {name:'Central furnace',p:200,b:80,time:120,needs:[4],effect:'Feed charcoal automatically'}]
export const workers=[
 ['Olav','100 logs','Cut and plant','Share the work between cutting and planting'],
 ['Ingrid','80 planks','Run the saw','Cut beams while waiting for plank timber'],
 ['Arne','40 charcoal','Keep the fire lit','Stop at 30 charcoal and restart below 15']]
export const tools=['Sharpen axe','Woodcutter’s hut','Planting bench','Study the grain','Survey the plots','Saw teeth','Planting tools']
export const effects=['Cut by hand 3 times a second','Cut a tree every 2 seconds','Plant a sapling every 2 seconds','Harvest two logs per tree','Set aside land for a nursery','Cut 0.25 more trees per second','Plant 0.25 more trees per second']
