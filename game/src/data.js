// data.js — every named thing in the workshop: tools, clues, kite patterns,
// the 42 examinable hotspots, 12 hidden paper cranes and the hint ladder.

export const TITLE = 'PAPER KITE WORKSHOP';
export const TAGLINE = '42 Hotspots · 18 Clues · 9 Tools · 3 Locks · 12 Patterns · 12 Cranes · 1 Sunlit Room';

export const TOOLS = {
  knife:   { name: 'Bamboo Knife',   colour: '#c98f4e', note: 'Whittled from one culm. Keen enough for twine, paper and stubborn knots.' },
  twine:   { name: 'Spool of Twine', colour: '#b08968', note: 'Waxed kite line, wound tight. Something small and hard is buried in the winding.' },
  brush:   { name: 'Paintbrush',     colour: '#e4572e', note: 'Sable tip, still springy. The handle is carved with a tiny swallow.' },
  marble:  { name: 'Glass Marble',   colour: '#2a9d8f', note: 'A teal catseye marble. It catches the window light and throws it back.' },
  ribbons: { name: 'Ribbon Bundle',  colour: '#ef476f', note: 'Tail ribbons in festival colours, each stamped with a small glyph.' },
  crank:   { name: 'Crank Handle',   colour: '#8d6e63', note: 'Iron crank with a bamboo grip. Fits the winch beside the dragon kite.' },
  lens:    { name: 'Brass Lens',     colour: '#e9c46a', note: 'A magnifying lens in a brass ring. Fine print fears it.' },
  key:     { name: 'Brass Key',      colour: '#f4b942', note: 'Heavy, warm, and exactly the shape of the door padlock.' },
  token:   { name: 'Festival Token', colour: '#ffd166', note: 'A stamped brass token: SUNRISE FAIR. The keypad slot is hungry for it.' },
};
export const TOOL_ORDER = Object.keys(TOOLS);

export const CLUES = {
  posterDate:   { title: 'Poster date',        text: 'The fair poster is dated the 19th day of the 7th month — 07 · 19, in big red numerals.' },
  orders:       { title: 'Commission orders',  text: 'Order board: 3 swallows, 1 dragon, 4 carp. The chest painter loved that order of numbers.' },
  ribbonOrder:  { title: 'Ribbon glyphs',      text: 'The dragon kite tail ribbons read, top to bottom: SUN, WAVE, CRANE, STAR.' },
  keyInTwine:   { title: 'A lump in the twine', text: 'The twine spool has a hard lump wound inside it. Something sharp could free it.' },
  tokenSlot:    { title: 'Token slot',         text: 'The door keypad is dark. Beside it, a slot shaped exactly like a festival token.' },
  chestPaint:   { title: 'Painted chest',      text: 'The paint chest wears a 3-wheel combination lock and a fresh coat of vermilion.' },
  ledgerTiny:   { title: 'Tiny ledger print',  text: 'The pattern ledger has a line of tiny print. A lens would make it legible.' },
  ledgerLine:   { title: 'Ledger footnote',    text: 'Footnote: "The dial remembers the tail. The keypad remembers the fair. The padlock remembers the spool."' },
  catHint:      { title: 'Miso the cat',       text: 'Miso stares at the twine spool, then at you, then back at the spool. Cats know.' },
  winch:        { title: 'Dragon winch',       text: 'A winch by the dragon kite is missing its crank. With one, the tail would hang in full light.' },
  sunSill:      { title: 'Sundial sill',       text: 'The sill sundial says the fair parade starts when the shadow touches the star mark.' },
  bunting:      { title: 'Bunting count',      text: 'Nineteen bunting flags, then a gap, then seven. Somebody counted carefully.' },
  marbleJar:    { title: 'Marble jar',         text: 'The jar label reads: "One for luck. Take it — the door likes company."' },
  paperStack:   { title: 'Paper stack',        text: 'Under the top sheet, a pencilled note: "Spare key wound in the good twine. — A."' },
  gluePot:      { title: 'Glue pot',           text: 'Rice glue, still warm. A crane feather of paper is stuck to the rim.' },
  bamboo:       { title: 'Bamboo poles',       text: 'Split bamboo, sorted by length. The longest is chalked with four glyphs: sun, wave, crane, star.' },
  rug:          { title: 'Woven rug',          text: 'The rug pattern is a map of the fairground. The workshop door is stitched in gold thread.' },
  plant:        { title: 'Window plant',       text: 'A paper-flower plant. Real water would ruin it; it thrives on compliments.' },
};
export const CLUE_ORDER = Object.keys(CLUES);

export const PATTERNS = [
  'Swallow', 'Carp', 'Dragon', 'Crane', 'Butterfly', 'Goldfish',
  'Owl', 'Frog', 'Cicada', 'Peacock', 'Bat', 'Phoenix',
];

// 42 examinable hotspots: [id, label, x, y, w, h]
export const HOTSPOTS = [
  ['window',    'Arched window',      78,  96, 330, 322],
  ['poster',    'Fair poster',        448, 96, 118, 158],
  ['orders',    'Commission board',   582, 96, 196, 146],
  ['calendar',  'Festival countdown', 448, 268, 118, 96],
  ['dragon',    'Dragon kite',        600, 248, 192, 162],
  ['pattern0',  'Swallow pattern',    806, 104, 62, 66],
  ['pattern1',  'Carp pattern',       876, 104, 62, 66],
  ['pattern2',  'Dragon pattern',     946, 104, 62, 66],
  ['pattern3',  'Crane pattern',      806, 178, 62, 66],
  ['pattern4',  'Butterfly pattern',  876, 178, 62, 66],
  ['pattern5',  'Goldfish pattern',   946, 178, 62, 66],
  ['pattern6',  'Owl pattern',        806, 252, 62, 66],
  ['pattern7',  'Frog pattern',       876, 252, 62, 66],
  ['pattern8',  'Cicada pattern',     946, 252, 62, 66],
  ['pattern9',  'Peacock pattern',    806, 326, 62, 66],
  ['pattern10', 'Bat pattern',        876, 326, 62, 66],
  ['pattern11', 'Phoenix pattern',    946, 326, 62, 66],
  ['paints',    'Paint pots',         92,  500, 210, 74],
  ['knifeSpot', 'Bamboo knife',       322, 516, 84, 52],
  ['paper',     'Paper stack',        420, 496, 118, 80],
  ['glue',      'Glue pot',           548, 512, 66, 62],
  ['shelf',     'Spool shelf',        448, 382, 150, 66],
  ['twineSpot', 'Twine spool',        612, 386, 74, 62],
  ['jar',       'Marble jar',         700, 380, 66, 68],
  ['basket',    'Ribbon basket',      806, 410, 92, 74],
  ['toolbox',   'Toolbox',            912, 414, 96, 70],
  ['chest',     'Paint chest',        812, 516, 168, 118],
  ['drawer',    'Pattern drawer',     612, 470, 150, 66],
  ['padlock',   'Door padlock',       1066, 296, 72, 104],
  ['keypad',    'Door keypad',        1144, 280, 84, 124],
  ['dial',      'Glyph dial',         1056, 428, 168, 88],
  ['handle',    'Door handle',        1180, 494, 58, 58],
  ['bunting',   'Festival bunting',   420, 58, 380, 40],
  ['swallowKite', 'Hanging swallow',  120, 58, 120, 92],
  ['carpKite',  'Hanging carp',       300, 58, 110, 96],
  ['rug',       'Woven rug',          420, 576, 320, 66],
  ['cat',       'Miso the cat',       1000, 566, 104, 72],
  ['plant',     'Paper-flower plant', 356, 368, 74, 80],
  ['lantern',   'Paper lantern',      1016, 84, 66, 96],
  ['sundial',   'Sundial sill',       180, 424, 110, 40],
  ['bamboo',    'Bamboo poles',       36,  430, 64, 210],
  ['maker',     'Auntie Lin, maker',   396, 448, 98, 204],
].map(([id, label, x, y, w, h]) => ({ id, label, x, y, w, h }));

// 12 hidden paper cranes: [x, y] centres, small but clickable.
export const CRANES = [
  [150, 150], [512, 140], [660, 130], [838, 140], [978, 286], [1168, 196],
  [250, 540], [470, 420], [730, 420], [796, 642], [1050, 610], [560, 620],
];

export const GLYPHS = ['SUN', 'WAVE', 'CRANE', 'STAR', 'MOON', 'LEAF'];
export const DIAL_SOLUTION = ['SUN', 'WAVE', 'CRANE', 'STAR'];
export const CHEST_CODE = '314';
export const KEYPAD_CODE = '0719';

export const EXAMINE_TEXT = {
  window: 'Morning pours in. Outside, the fairground is waking: stalls, flags, and a sky already dotted with test kites. The parade will not wait — and neither will this locked door.',
  calendar: 'FESTIVAL COUNTDOWN: today is the day. Nineteen flags of bunting, seven days of painting, one door between you and the parade.',
  paints: 'Nine paint pots in a row, lids crusted with colour: vermilion, gold, teal, indigo… The brush beside them is begging to be taken.',
  paper: 'Sheets of mulberry paper, squared and ready. Someone pencilled a note under the top sheet.',
  glue: 'Rice glue, still warm from the morning batch. Everything in this room is held together by it — including, possibly, the plan.',
  shelf: 'Spools of kite line in every weight. The fat spool of waxed twine looks heavier than it should.',
  drawer: 'The pattern drawer. Inside: a brass lens, and the festival pattern ledger with its suspiciously tiny print.',
  rug: 'A woven map of the fairground. Your workshop is stitched in gold at the edge, door and all.',
  plant: 'Paper flowers, folded petal by petal. They never wilt, which Auntie Lin considers a moral victory.',
  lantern: 'A round paper lantern painted with swallows. Unlit — the morning is doing that job for free.',
  sundial: 'A little brass sundial on the sill. Its shadow is creeping toward the star mark: parade time.',
  bamboo: 'Split bamboo poles sorted by length, the raw bones of every kite on the wall.',
  bunting: 'Festival bunting strung wall to wall. Count the flags if you like; Auntie Lin did.',
  swallowKite: 'A swallow kite, mid-sway in the window breeze. It wants out almost as much as you do.',
  carpKite: 'A carp windsock, plump and cheerful, swimming in place above the workbench.',
  maker: 'Auntie Lin, master kite-maker, locked in with you and entirely unbothered. "Three locks, dear. The room answers itself, if you ask it nicely."',
  cat: 'Miso the workshop cat, asleep on a cushion of offcuts. One eye opens. It is judging your progress.',
  handle: 'The door handle turns freely — it is the three locks that are the problem: padlock, keypad and glyph dial.',
};

export const HINTS = [
  ['Look around first: the poster, the order board and the dragon kite tail each remember something.',
   'Take the bamboo knife from the bench and the twine spool from the shelf.',
   'Cut the twine spool with the knife. The spare brass key is wound inside it — that opens the door padlock.'],
  ['The keypad is dark. It wants a festival token before it will listen.',
   'Tokens live where paint lives. The vermilion chest has a 3-wheel combination.',
   'The order board says 3 swallows, 1 dragon, 4 carp: chest code 314. Take the token, feed the keypad, then the poster date 07·19 is the code.'],
  ['One lock left: the glyph dial. Four wheels, six glyphs each.',
   'The dragon kite tail ribbons hang in the answer order, top to bottom.',
   'Set the dial to SUN, WAVE, CRANE, STAR — the order on the dragon tail and the chalked bamboo.'],
  ['The door is open. The parade is yours.',
   'Still here? Twelve paper cranes hide in the room, and twelve kite patterns wait on the wall.',
   'Open the ledger (L) to see your festival record, or keep exploring in Festival Morning mode.'],
];
