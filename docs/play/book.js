import { breeds } from './shades.js';

export const nights = [
  {
    title: 'Bridle Wash', prefix: 'A bell in the dark',
    task: 'Circle the calves and cross your glowing trail. Lead them to the amber pasture.',
    hint: 'Ride the dotted loop, then turn back to the pasture.',
    story: 'Every evening, Bellwether sprouts legs and walks west. Tonight two shadows kept pace. One came straight through the gate and fell asleep on a folded coat.',
    voice:'loop'
  },
  {
    title: 'Lantern Bend', prefix: 'A patch of safe ground',
    task: 'Loop a diamond post to kindle it. Gold paths connect your beacons to the moving pasture.',
    hint: 'Circle a diamond post to claim a permanent pasture.',
    story: 'The light held. Even when the town took its next step, a strip of warm grass stretched all the way back to the gate. Amos sent out the first ranch hands.',
    voice:'post'
  },
  {
    title: 'Hare Creek', prefix: 'Two long ears',
    task: 'Jackwinds bolt at hoofbeats. Whistle close by to settle them, then take a wide turn.',
    hint: 'Whistle near the long ears. A calm hare waits for your loop.',
    story: 'The rabbits came at the sound of a supper whistle. Each sat under a different kitchen chair. Rue left the doors open.',
    voice:'whistle'
  },
  {
    title: 'Twin Gulch', prefix: 'One rope, two hearts',
    task: 'Catch at least two shadows in the same loop. The calves to the south stay close together.',
    hint: 'Sweep around two animals in one unbroken loop.',
    story: 'A pair of calves followed the baker to the water pump. When she put a hand on her hip, they did their level best to copy her.',
    voice:'light'
  },
  {
    title: 'Windlass', prefix: 'A familiar gait',
    task: 'Cut across the pronghorns’ path. The wind carries the herd south, then north.',
    hint: 'Stay ahead of the antlers. String your turns between lamps.',
    story: 'A pronghorn limped on its left foreleg, exactly like Amos after the bridge fell. He took three steps. So did it.',
    voice:'steady', after:'walk'
  },
  {
    title: 'The Red Mile', prefix: 'A little fire in the grass',
    task: 'Foxfires investigate your trail. Bend the line around them as they turn to sniff it.',
    hint: 'Leave the fox space to turn inside your rope.',
    story: 'A fox with a nick in one ear pawed at Amos’s door. His daughter Pearl once caught her earring on that very latch. He knew her before she lifted her head.',
    voice:'whistle', after:'daughter'
  },
  {
    title: 'Coldwater Cut', prefix: 'Light across the wash',
    task: 'Kindle four posts in all. Use their gold paths to cross the rifts and mend your lamp.',
    hint: 'Ride the amber corridors to recover lost flame.',
    story: 'When the false sun rose, it peeled every shadow off its owner. Bellwether has been running ever since. The herd has only been trying to catch up.',
    voice:'light', after:'shadows'
  },
  {
    title: 'Supper Bell', prefix: 'Families at the fence',
    task: 'Bring three shapes into one loop. There is a close knot of calves east of the first post.',
    hint: 'Call the herd close and close one loop around three.',
    story: 'They met at the fence. The blacksmith and the horned one. The doctor and a long-eared scrap of night. All held still, waiting for the sun to blink.',
    voice:'home'
  },
  {
    title: 'Last Lantern', prefix: 'A seat for everyone',
    task: 'Bring in every kind of shadow and light all five posts. A whole town is watching.',
    hint: 'One of each kind. Five lamps. Then the whole herd can ride.',
    story: 'At the last gate Rue counted every family twice. She turned June toward the burning wheel. For the first time in a hundred nights, Bellwether stopped walking.',
    voice:'home'
  },
  {
    title: 'The False Sun', prefix: 'The last round',
    task: 'Circle the burning eye three times as it moves. Spur through each fire ring or shelter in lamplight. Whistle to hold back a pulse.',
    hint: 'Loop the sun three times. Gallop through the pulse.',
    story: 'At dawn, Pearl slipped her hand into her father’s. Two shadows stretched across the floor. Outside, children hopped in the dust, just to see who would hop with them.',
    voice:'sun', after:'down'
  },
  {
    title: 'Jackwind Dash', prefix: 'Roundup • The quick ones',
    task: 'Find five hares in a new herd. A scout can settle a whole knot for you.',
    hint: 'Let a whistle buy the time to finish your turn.',
    story: 'A jackwind tucked a sprig of sage under the gate. Pearl pressed it between the pages of this book.', voice:'whistle'
  },
  {
    title: 'The Big Braid', prefix: 'Roundup • Rope craft',
    task: 'Close a single loop around four. Wide sweeping turns beat a tight circle here.',
    hint: 'Four in one loop. A braided line gives you room.',
    story: 'The whole bunkhouse came out to measure your loop. Nobody agreed on a number. Everybody agreed to try it tomorrow.', voice:'home'
  },
  {
    title: 'A Fox at Dusk', prefix: 'Roundup • Follow the light',
    task: 'Bring home four foxes before the last light goes out. Keep an eye on the clock.',
    hint: 'The foxes follow your old tracks. Double back around them.',
    story: 'A trail of three-toed prints leads to the boots by the stove. There is a fox asleep in the warmest one.', voice:'steady'
  },
  {
    title: 'The Long Return', prefix: 'Roundup • All together',
    task: 'Two of every breed belong at the gate. Set up relays and let your hands share the ride.',
    hint: 'Return two of each. Your post crews can help.',
    story: 'Tonight the lanterns looked like a chain of little suns, each casting a perfectly ordinary shadow.', voice:'light'
  }
];

export const equipment = [
  ['Lantern hands','Train Kit, then Sol. Each can bring a captured shadow home while you keep riding.', 'hat'],
  ['Braided line','Add 184 yards of rope and widen the join by 5 yards per rank.', 'lasso'],
  ['Quick stirrups','Ride faster and hold a gallop for another second per rank.', 'spur'],
  ['Grazing bells','Lit posts gather loose shadows, earn faster and widen their paths.', 'post'],
  ['Tin windguard','Add one flame and mend your lantern faster in shelter.', 'flame']
];
export const postNames=['Bridle','North Star','Low Ford','Pearl','Far Bell'];
export const jobs=[
  ['Courier','Takes one collared shadow to the pasture, then returns for another. Training speeds each trip.'],
  ['Scout','Rides ahead to quiet nearby wild animals. Training extends the call and cuts the wait.'],
  ['Guard','Casts a moving circle of shelter around the rider. Training widens the safe ground.']
];
export const trades=[
  ['Hearth','Casts a wider pool of light and shields your ride. Ranks extend the corridor.'],
  ['Meadow','Gathers wild shadows on its own and grows lamplight faster. Ranks speed the harvest.'],
  ['Relay','Sends a nearby collared shadow home. Ranks shorten the wait between trips.']
];
export const gifts=['An extra flame','Faster stamina recovery','A longer rope','Wider shelter'];
export const voices={
  loop:'Ride a circle. Cross your own trail.',
  lead:'Easy now. Lead ’em to the light.',
  fine:'That’s a fine loop.',
  post:'Circle that post. It’ll hold the dark.',
  whistle:'Whistle. Let ’em come to you.',
  walk:'Wait. I know that walk.',
  daughter:'That little shadow… it’s my daughter’s.',
  home:'Bring ’em home, lamplighter.',
  hand:'That lantern hand can take one for you.',
  light:'The light between the posts is safe.',
  steady:'Steady. Let that crack go by.',
  shadows:'Those are our shadows out there.',
  sun:'Ride with the herd. Rope the sun.',
  turn:'One more turn. Together.',
  down:'Look down. There you are.'
};
export const pad = n => String(n).padStart(2,'0');
export const timeText = n => Math.floor(n/60)+':'+pad(Math.floor(n%60));
export function chapter(p) { return p.stage<10 ? 'Night '+pad(p.stage+1) : 'Roundup '+pad(p.ranch.roundups+(p.status===1||p.status===3?1:0)); }
export function extraGoal(p) {
  const g=p.contract;
  const list=[];
  if(g.lamps>0)list.push(`${min(p.ranch.light,g.lamps)}/${g.lamps} lit`);
  if(g.pair>0)list.push(`${min(p.biggest,g.pair)}/${g.pair} in one loop`);
  if(g.need>0){
    if(g.kind<4)list.push(`${min(p.kinds[g.kind],g.need)}/${g.need} ${breeds[g.kind].folk}`);
    else {
      const left=breeds.filter((_,i)=>p.kinds[i]<g.need).map(a=>a.name);
      list.push(left.length ? (g.need===1?'Need ':g.need+' each · ')+left.join(', ') : 'All kinds home');
    }
  }
  return list.join('   ·   ');
}
const min=Math.min;
