import {ink,star,glow,oval,line,place,sin,cos,TAU} from './ink.js';

// Same engraved miniatures on the range and the flyleaf of the journal.
// Each object is specific to a particular route, even when it is replayed.
export const keepsakes = [
  {
    name:'A brass button', owner:'Nell, the tailor', hint:'Southeast, by the lone calf',
    note:'Nell stitched it back onto the folded coat. Before she could put the needle down, a little hoof poked through the sleeve.',
    shape:'M21 4A17 17 0 1 1 20.9 4ZM21 8A13 13 0 1 1 20.9 8ZM17 15a2 2 0 1 0 .1 0M25 15a2 2 0 1 0 .1 0M17 23a2 2 0 1 0 .1 0M25 23a2 2 0 1 0 .1 0M16 17l10 8M16 25l10-8'
  },
  {
    name:'The gate key', owner:'Abe, the night watch', hint:'Beyond the north post',
    note:'The old key still turned. Abe hung it up by the door and built a step low enough for the calves.',
    shape:'M22 17A9 9 0 1 0 17 22L31 36L37 30L34 27L31 30L28 27L31 24L28 21L25 24ZM13 10a3 3 0 1 0 .1 0'
  },
  {
    name:'A tin spoon', owner:'Iona, the cook', hint:'Across the water, far southeast',
    note:'Iona turned it over. There were two tiny teeth marks in the handle, from the year the twins were born.',
    shape:'M21 4C11 4 9 20 18 21L17 35Q21 39 25 35L24 21C33 20 31 4 21 4ZM17 10Q14 15 18 17M21 28V33'
  },
  {
    name:'A little wheat pin', owner:'Jo, the baker', hint:'High ground above the gulch',
    note:'A sheaf of beaten copper. Jo pinned it back on her apron. The shadow on the wall put a sprig of grass behind its ear.',
    shape:'M21 37V14M21 15Q14 10 21 3Q28 10 21 15ZM21 22Q10 21 10 11Q20 12 21 22ZM21 31Q10 30 10 20Q20 21 21 31ZM21 22Q32 21 32 11Q22 12 21 22ZM21 31Q32 30 32 20Q22 21 21 31Z'
  },
  {
    name:'A bent horseshoe', owner:'Amos, the trail boss', hint:'South of the first crossing',
    note:'“Never did get that shoe to sit right.” Amos set it on the sill with its heels up. “Might hold a little luck yet.”',
    shape:'M8 7H16L14 16Q11 28 21 28Q31 28 28 16L26 7H34L36 18C39 42 3 42 6 18ZM10 17L11 13M10 23L11 26M16 31L18 32M32 17L31 13M32 23L31 26M26 31L24 32'
  },
  {
    name:'A red ribbon', owner:'Pearl, the schoolteacher', hint:'Low grass beside the ford',
    note:'Pearl kept a length of red ribbon on her desk for every child who learned to write their own name. This one said Rue.',
    shape:'M18 16Q8 5 5 11L6 23Q12 24 18 20M24 16Q34 5 37 11L36 23Q30 24 24 20M18 14H24V22H18ZM18 21L7 33L13 32L14 38L21 23L28 38L29 32L35 33L24 21M11 16L17 18M31 16L25 18'
  },
  {
    name:'The ferry bell', owner:'Lin, the boatman', hint:'Along the northern bank',
    note:'Lin rang it once for the living and once for the lost. An answer came from the deck beneath his feet.',
    shape:'M10 26Q13 23 13 16Q13 9 21 9Q29 9 29 16Q29 23 32 26L35 30H7ZM18 9V7Q21 2 24 7V9M17 31Q21 40 25 31M17 15L16 21M12 26H30'
  },
  {
    name:'A silver comb', owner:'Kit, the first hand', hint:'Under the southeast ridge',
    note:'Kit sat on the fence to comb a tangled mane. Sol leaned back on the other side, dozing as the teeth passed through his hair.',
    shape:'M8 10Q21 4 34 10V31H30V16H26V32H22V16H18V32H14V16H11V31H8ZM12 12L30 12'
  },
  {
    name:'A pocket watch', owner:'Moss, the clockmaker', hint:'Northeast of the gate',
    note:'Moss wound it once. Thirty clocks down the length of the street all found the same minute.',
    shape:'M21 10A14 14 0 1 1 20.9 10ZM17 9V5H25V9M21 14V16M21 32V34M11 24H13M29 24H31M16 19L21 24L26 17'
  },
  {
    name:'A pearl earring', owner:'Pearl and Amos', hint:'In the last blink of the eye',
    note:'Amos found the other earring under a loose floorboard. Pearl wore the pair to the first breakfast in daylight.',
    shape:'M14 12Q14 4 21 5Q28 6 24 13L21 16L18 19M21 15Q4 30 21 37Q38 30 21 15ZM17 25Q14 30 19 32'
  },
  {
    name:'A paper kite', owner:'The twins', hint:'North of the herd',
    note:'One twin held the string. The other chased a diamond of shade across the roofs all the way to supper.',
    shape:'M20 4L34 14L20 31L6 14ZM20 4V31M6 14H34M20 31Q24 35 30 33L32 38M25 32L28 31L25 29Z'
  },
  {
    name:'A saddle star', owner:'Sol, the second hand', hint:'On the lower eastern trail',
    note:'Sol stitched the star onto June’s blanket. He said the sky had plenty to spare.',
    shape:'M21 4L26 15L38 17L29 25L31 37L21 31L11 37L13 25L4 17L16 15ZM21 15L24 21L21 27L18 21Z'
  },
  {
    name:'A little boot', owner:'Jo’s youngest', hint:'In the northeast, near the foxes',
    note:'A child put it outside with a biscuit in the toe. Come morning the biscuit was gone and the boot was polished.',
    shape:'M9 5L18 8L26 5L24 22Q27 26 34 27Q39 28 36 34H23L15 30V34H7V26L11 21ZM10 12L18 17L25 12M10 17L18 22L24 17M8 28L15 27L24 31H36'
  },
  {
    name:'A trail compass', owner:'Rue and June', hint:'Southwest by the fence',
    note:'The needle spun twice and pointed straight back at Bellwether. June knew the way without it.',
    shape:'M21 5A16 16 0 1 1 20.9 5ZM30 12L24 24L12 30L18 18ZM18 18L24 24M21 8V10M21 32V34M8 21H10M32 21H34'
  }
];

export function engraving(index) {
  return `<svg viewBox="0 0 42 42" class="engraving" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"><path d="${keepsakes[index].shape}"/></svg>`;
}

const dies=[];
export function drawKeepsake(c,index,t,scale) {
  const col='#ffebb4';
  const rise=sin(t*2.5)*3;
  oval(c,'#22143480',0,0,16,4.5);
  glow(c,'#ffc1665a',0,-19,44);
  line(c,col,1.2,0,-2,0,-10+rise);
  c.save();c.translate(0,-25+rise);
  c.scale(scale,scale);
  oval(c,'#482440',0,0,18,18,'#ffbe6f',1.35);
  for(let j=0;j<4;j++){
    const a=j*TAU*.25;
    star(c,20*cos(a),20*sin(a),j%2?3.9:2.6,col);
  }
  c.scale(.74,.74);c.translate(-21,-21);
  const die=dies[index]??=new Path2D(keepsakes[index].shape);
  c.strokeStyle=ink;c.lineWidth=5;c.stroke(die);
  c.strokeStyle=col;c.lineWidth=2.44;c.stroke(die);
  c.restore();
}
