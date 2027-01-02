// All the tunable game data lives here. New tools, ages and peoples start in this file.
export const GAME = { title: 'Eons', saveKey: 'eons.world.v3', prefsKey: 'eons.prefs.v1', saveVersion: 2 };
export const N = 400;             // the world is N x N tiles. A person stands about 0.45 tall
// how much ground a pace covers. Speeds elsewhere are written against 1; this turns them into a human walk for someone 0.3 tall
export const STEP = .42;
export const ARMFUL = 1.9;        // slower legs make fewer trips, so each one brings home more
// children grow up twice as fast as grown people grow old: a town needs its young, and a childhood should be seen through to the end
export const grow = a => a < 18 ? 2 : 1;
export const YEAR = 215;          // seconds of simulated time in a year
export const VERSION = 62;        // shown in the menu, raised with every release
export const MEAL = 48;           // how long one share of food lasts a person
export const MAX_PEOPLE = 920;    // the most that can ever be drawn at once
// how full the world gets: people in all, in one town, who arrive with a new people, extra beds in a house, births, how much each one eats
export const CROWD = { small: [300, 60, 12, 0, 1.2, .7], medium: [560, 110, 18, 2, 2, .42], large: [900, 150, 26, 3, 2.8, .35] };
export const MAX_VILLAGES = 14;
export const MAX_ANIMALS = 1150;

// wet: natural moisture. trees: how thickly they grow. kinds: which plants, repeated for weight.
export const BIOMES = [
  { id: 'sea',     name: 'Sea',        color: '#1b7d86', wet: 1,   trees: 0,   kinds: ['palm'] },
  { id: 'beach',   name: 'Beach',      color: '#ecd8a4', wet: .3,  trees: .06, kinds: ['palm'] },
  { id: 'plains',  name: 'Plains',     color: '#7f9a50', wet: .5,  trees: .05, kinds: ['oak', 'birch', 'bush'] },
  { id: 'forest',  name: 'Forest',     color: '#5f8544', wet: .7,  trees: .8, kinds: ['oak', 'oak', 'oak', 'birch', 'pine', 'bush'] },
  { id: 'jungle',  name: 'Jungle',     color: '#47763a', wet: .92, trees: .95, kinds: ['jungle', 'jungle', 'palm', 'bush'] },
  { id: 'desert',  name: 'Desert',     color: '#e0b56a', wet: .08, trees: .05, kinds: ['cactus', 'cactus', 'cactus', 'bush'] },
  { id: 'savanna', name: 'Savanna',    color: '#c4a865', wet: .33, trees: .1,  kinds: ['acacia', 'acacia', 'acacia', 'bush'] },
  { id: 'taiga',   name: 'Pine woods', color: '#64794f', wet: .58, trees: .75, kinds: ['pine'] },
  { id: 'tundra',  name: 'Tundra',     color: '#a3a586', wet: .35, trees: .05, kinds: ['pine', 'bush'] },
  { id: 'marsh',   name: 'Marsh',      color: '#6d8a4c', wet: .95, trees: .2,  kinds: ['bush', 'bush', 'oak'] },
  { id: 'rock',    name: 'Mountains',  color: '#978c80', wet: .25, trees: .03, kinds: ['pine'] },
  { id: 'snow',    name: 'Snowfields', color: '#f6f6f2', wet: .3,  trees: 0,   kinds: ['pine'] },
  { id: 'blossom', name: 'Blossom vale', color: '#93b566', wet: .66, trees: .62, kinds: ['cherry', 'cherry', 'cherry', 'cherry', 'birch', 'bush'] },
  { id: 'mesa',    name: 'Red canyons',  color: '#c9764c', wet: .16, trees: .07, kinds: ['cactus', 'bush', 'char', 'bush'] },
  { id: 'ash',     name: 'Ashlands',     color: '#565153', wet: .34, trees: .2,  kinds: ['char', 'char', 'char', 'bush'] },
];

// herd: animals in a group. cap: most of them in the world. eats: prey hunted. meat: food a hunter brings home.
export const ANIMALS = [
  { id: 'deer', name: 'Deer', home: ['forest', 'blossom'], herd: 6, cap: 34, speed: 1.9, meat: 7 },
  { id: 'rabbit', name: 'Rabbit', home: ['plains', 'forest', 'blossom'], herd: 5, cap: 30, speed: 2, meat: 2 },
  { id: 'bison', name: 'Bison', home: ['plains'], herd: 9, cap: 36, speed: 1.4, meat: 12 },
  { id: 'horse', name: 'Wild horse', home: ['plains', 'mesa'], herd: 6, cap: 24, speed: 2.4, meat: 8 },
  { id: 'boar', name: 'Boar', home: ['forest', 'jungle', 'marsh', 'blossom', 'ash'], herd: 4, cap: 20, speed: 1.6, meat: 6 },
  { id: 'gazelle', name: 'Gazelle', home: ['savanna', 'mesa'], herd: 8, cap: 34, speed: 2.4, meat: 5 },
  { id: 'elephant', name: 'Elephant', home: ['savanna', 'jungle'], herd: 4, cap: 14, speed: 1, meat: 25 },
  { id: 'camel', name: 'Camel', home: ['desert'], herd: 5, cap: 20, speed: 1.3, meat: 9 },
  { id: 'caribou', name: 'Caribou', home: ['tundra', 'taiga', 'snow'], herd: 8, cap: 32, speed: 1.8, meat: 8 },
  { id: 'goat', name: 'Mountain goat', home: ['rock', 'tundra', 'mesa', 'ash'], herd: 5, cap: 22, speed: 1.4, meat: 5 },
  { id: 'wolf', name: 'Wolf', home: ['taiga', 'forest', 'tundra', 'ash'], herd: 4, cap: 14, speed: 2.2, meat: 3, eats: ['deer', 'caribou', 'rabbit', 'boar', 'goat'] },
  { id: 'bear', name: 'Bear', home: ['taiga', 'forest', 'blossom'], herd: 1, cap: 7, speed: 1.8, meat: 10, eats: ['deer', 'caribou', 'boar'] },
  { id: 'lion', name: 'Lion', home: ['savanna', 'mesa'], herd: 4, cap: 12, speed: 2.5, meat: 4, eats: ['gazelle', 'horse', 'bison', 'zebra'] },
  { id: 'tiger', name: 'Tiger', home: ['jungle'], herd: 1, cap: 5, speed: 2.3, meat: 5, eats: ['boar', 'deer'] },
  { id: 'croc', name: 'Crocodile', home: ['marsh'], herd: 2, cap: 8, speed: .9, meat: 6, eats: ['boar', 'gazelle', 'rabbit'] },
  { id: 'fox', name: 'Fox', home: ['forest', 'plains', 'taiga', 'blossom', 'mesa'], herd: 2, cap: 12, speed: 2, meat: 2, eats: ['rabbit'] },
  { id: 'moose', name: 'Moose', home: ['taiga', 'marsh'], herd: 2, cap: 16, speed: 1.5, meat: 14 },
  { id: 'zebra', name: 'Zebra', home: ['savanna'], herd: 9, cap: 34, speed: 2.3, meat: 8 },
  { id: 'giraffe', name: 'Giraffe', home: ['savanna'], herd: 4, cap: 14, speed: 1.5, meat: 15 },
];

// Peoples move through these at their own pace, one discovery at a time. `need` is the learning that opens each era.
export const AGES = [
  { name: 'Caveman era',     need: 0,    news: '', tech: ['Tending fire', 'Flint blades', 'Bone needles', 'Sewn hides', 'Fish hooks', 'Spoken stories', 'Cave painting', 'Smoked meat', 'The spear thrower', 'The tame wolf'] },
  { name: 'Tribal era',      need: 55,   news: 'They leave their shelters and raise real homes around a chosen leader.', tech: ['Pottery', 'Basket making', 'Weaving', 'Herb lore', 'The bow', 'Grinding stones', 'Planting seeds', 'Dugout canoes', 'Tamed animals', 'The calendar'] },
  { name: 'Late tribal era', need: 170,  news: 'Fields and fences spread. Tribes begin to draw borders.', tech: ['The wheel', 'Fired brick', 'Ditches for water', 'The plough', 'Writing', 'Weights and measures', 'Sails', 'Copper', 'Bronze', 'The potter\'s wheel'] },
  { name: 'Early kingdoms',  need: 380,  news: 'Markets open, roads are paved and walls rise.', tech: ['Iron', 'Paved roads', 'Coins', 'Glass', 'The stone arch', 'Water mills', 'Written law', 'Healing houses', 'Riding horses', 'The horse collar'] },
  { name: 'High kingdoms',   need: 720,  news: 'Banks, schools and great halls stand behind tall walls.', tech: ['Windmills', 'The printing press', 'Steel', 'Gunpowder', 'Crop rotation', 'The compass', 'Clockwork', 'The scientific method', 'Spectacles', 'The steam engine'] },
  { name: 'Victorian era',   need: 1250, news: 'Chimneys smoke, gas lamps glow and carriages fill the streets.', tech: ['Railways', 'Canned food', 'The telegraph', 'Clean water', 'Photography', 'The sewing machine', 'Painless surgery', 'Electric light', 'The telephone', 'The petrol engine'] },
  { name: 'Early 1900s',     need: 2100, news: 'Motor cars rattle past picture houses. The first aircraft take off.', tech: ['Radio', 'Assembly lines', 'Powered flight', 'Refrigeration', 'Tractors', 'Antibiotics', 'Vaccines', 'Plastics', 'Television', 'The transistor'] },
  { name: 'The 1980s',       need: 3300, news: 'Neon, concrete and synth music. Jets draw lines across the sky.', tech: ['Home computers', 'Video tape', 'Microwave ovens', 'Satellites', 'Gene science', 'Mobile phones', 'Fast trains', 'Arcade machines', 'The compact disc', 'The early internet'] },
];
export const ERA_SPAN = 1300; // learning it takes to exhaust the last era
// what people believe and enjoy, era by era
export const CREED = [c => `Everything has a spirit: beasts, rivers, fire. The greatest is ${c.god}.`, c => `Ancestors watch from the dark, and ${c.god} watches the ancestors.`, c => `${c.god[0].toUpperCase() + c.god.slice(1)} leads a whole family of gods, each with a feast day.`, c => `A temple priesthood keeps the calendar and speaks for ${c.god}.`, c => `One great faith of ${c.god}, with holy books, bells and pilgrims.`, c => `Hymns, charity and strict Sundays, while spirit mediums do good business at night.`, c => `Old faith and new science argue in every newspaper. Most still marry before ${c.god}.`, c => `Some keep the old rites of ${c.god}, some shop for new beliefs, some believe in nothing at all.`];
export const FASHION = ['Bone flutes, cave painting and stories by the fire', 'Drum circles, body paint and wrestling', 'Epic songs, woven patterns and harvest games', 'Theatre, chariot races and statues', 'Troubadours, tournaments and tapestries', 'Brass bands, novels and seaside holidays', 'Jazz records, silent films and football', 'Synth pop, arcades, music videos and shoulder pads'];



// mood: +1 kind, -1 wrathful, 0 neither. radius is in tiles.
// signs in the sky and on the ground that peoples read as good or bad omens
export const POWER_NAMES = { rain: 'rain', forest: 'new forests', bounty: 'a rich harvest', heal: 'sudden healing', inspire: 'vivid dreams', raise: 'rising land', lower: 'sinking land', bolt: 'lightning', meteor: 'falling stars', beasts: 'new beasts' };
// The shaping tools. brush: painted by dragging, with a size the player picks. Everything is free.
export const TABS = [['land', 'Land'], ['climate', 'Climate'], ['nature', 'Nature'], ['animals', 'Animals'], ['people', 'People'], ['sky', 'Weather'], ['havoc', 'Havoc']];
const paint = (id, name, hint) => ({ id: 'b:' + id, tab: 'climate', name, radius: 5, brush: true, hint });
export const POWERS = [
  { id: 'raise', tab: 'land', name: 'Raise', radius: 6, brush: true, hint: 'Lift the ground' },
  { id: 'lower', tab: 'land', name: 'Lower', radius: 6, brush: true, hint: 'Press the ground down' },
  { id: 'flat', tab: 'land', name: 'Smooth', radius: 6, brush: true, hint: 'Level out bumps and cliffs' },
  { id: 'land', tab: 'land', name: 'New land', radius: 6, brush: true, hint: 'Low dry land, straight out of the sea' },
  { id: 'water', tab: 'land', name: 'Water', radius: 4, brush: true, hint: 'Dig lakes, bays and channels' },
  { id: 'drain', tab: 'land', name: 'Remove water', radius: 6, brush: true, hint: 'Dry up rivers, lakes and sea' },
  { id: 'level', tab: 'land', name: 'Level', radius: 6, brush: true, hint: 'Press where the height is right, then drag' },
  { id: 'peak', tab: 'land', name: 'Mountain', radius: 11, hint: 'A whole mountain at once' },
  paint('plains', 'Plains', 'Open grassland'), paint('forest', 'Forest', 'Old mixed forest'), paint('jungle', 'Jungle', 'Hot, wet and thick'), paint('savanna', 'Savanna', 'Dry grass and acacias'), paint('desert', 'Desert', 'Sand and cactus'), paint('beach', 'Beach', 'Pale sand and palms'), paint('marsh', 'Marsh', 'Reeds and wet ground'), paint('taiga', 'Pines', 'Cool pine woods'), paint('tundra', 'Tundra', 'Cold, bare moorland'), paint('snow', 'Snow', 'Snow all year'), paint('blossom', 'Blossom', 'Soft hills of pink cherry trees'), paint('mesa', 'Canyon', 'Banded red rock and juniper'), paint('ash', 'Ashland', 'Black, rich soil under an old volcano'),
  { id: 'forest', tab: 'nature', name: 'Grow trees', radius: 4, brush: true, hint: 'Trees that suit the ground spring up' },
  { id: 'clear', tab: 'nature', name: 'Clear trees', radius: 4, brush: true, hint: 'Strip the ground of trees' },
  { id: 'soak', tab: 'nature', name: 'Fertile soil', radius: 5, brush: true, hint: 'Rich wet earth. Fields and forests grow faster' },
  ...ANIMALS.map(a => ({ id: 'a:' + a.id, tab: 'animals', name: a.name, radius: 3, hint: `Release a ${a.herd > 1 ? 'group' : 'lone animal'}. At home in ${a.home.map(h => BIOMES.find(b => b.id === h).name.toLowerCase()).join(', ')}` })),
  { id: 'people', tab: 'people', name: 'New people', radius: 4, hint: 'Start a civilization. The land shapes who they become' },
  { id: 'person', tab: 'people', name: 'Your person', radius: 2, hint: 'Make somebody yourself. They join the nearest people' },
  { id: 'settle', tab: 'people', name: 'Add settlers', radius: 9, hint: 'Eight newcomers join the nearest village' },
  { id: 'bounty', tab: 'people', name: 'Harvest', radius: 9, hint: 'Fill the nearest stores with food' },
  { id: 'heal', tab: 'people', name: 'Heal', radius: 6, hint: 'Cure the sick and wounded' },
  { id: 'inspire', tab: 'people', name: 'Big idea', radius: 9, hint: 'Push the nearest people toward their next era' },
  { id: 'war', tab: 'people', name: 'Start a war', radius: 9, hint: 'Turn a village against its closest neighbour' },
  { id: 'peace', tab: 'people', name: 'Make peace', radius: 9, hint: 'End every war of a village' },
  { id: 'revolt', tab: 'people', name: 'Uprising', radius: 9, hint: 'Bring down the ruler' },
  { id: 'rain', tab: 'sky', name: 'Rain', radius: 9, hint: 'Waters the land and puts out fires' },
  { id: 'storm', tab: 'sky', name: 'Storm', radius: 16, hint: 'A drifting thunderstorm' },
  { id: 'snow', tab: 'sky', name: 'Snowfall', radius: 16, hint: 'Snow clouds roll in' },
  { id: 'sand', tab: 'sky', name: 'Sandstorm', radius: 16, hint: 'A wall of blowing sand' },
  { id: 'fog', tab: 'sky', name: 'Fog', radius: 18, hint: 'A thick white silence' },
  { id: 'hail', tab: 'sky', name: 'Hail', radius: 11, hint: 'Ruins crops and dents heads' },
  { id: 'blizzard', tab: 'sky', name: 'Blizzard', radius: 18, hint: 'Snow, wind and nothing else' },
  { id: 'heat', tab: 'sky', name: 'Heatwave', radius: 20, hint: 'Dries wells, withers crops, starts fires' },
  { id: 'monsoon', tab: 'sky', name: 'Monsoon', radius: 20, hint: 'Days and days of hard rain' },
  { id: 'hurricane', tab: 'sky', name: 'Hurricane', radius: 30, hint: 'A monster that heads for the nearest town' },
  { id: 'sun', tab: 'sky', name: 'Clear sky', radius: 24, hint: 'Chases the clouds away' },
  { id: 'bolt', tab: 'havoc', name: 'Lightning', radius: 2, hint: 'Strikes a spot and starts a fire' },
  { id: 'fire', tab: 'havoc', name: 'Wildfire', radius: 3, hint: 'Sets the ground alight' },
  { id: 'twister', tab: 'havoc', name: 'Tornado', radius: 3, hint: 'Wanders where it likes and tears up what it meets' },
  { id: 'quake', tab: 'havoc', name: 'Earthquake', radius: 13, hint: 'Cracks the ground and topples walls and houses' },
  { id: 'plague', tab: 'havoc', name: 'Plague', radius: 5, hint: 'A sickness that spreads from person to person' },
  { id: 'volcano', tab: 'havoc', name: 'Volcano', radius: 11, hint: 'A burning mountain bursts out of the ground' },
  { id: 'meteor', tab: 'havoc', name: 'Meteor', radius: 9, hint: 'Leaves a crater' },
  { id: 'starfall', tab: 'havoc', name: 'Star storm', radius: 13, hint: 'Burning stones rain down one after another' },
  { id: 'flood', tab: 'havoc', name: 'Flood', radius: 17, hint: 'The water rises, stays a while, and goes down again' },
  { id: 'tsunami', tab: 'havoc', name: 'Great wave', radius: 12, hint: 'Tap a shore. The sea does the rest' },
  { id: 'sinkhole', tab: 'havoc', name: 'Sinkhole', radius: 4, hint: 'The ground opens and swallows what stands on it' },
  { id: 'landslide', tab: 'havoc', name: 'Landslide', radius: 5, hint: 'Tap a steep slope and let it go' },
  { id: 'drought', tab: 'havoc', name: 'Drought', radius: 22, hint: 'No rain, dry wells, dead fields' },
  { id: 'locusts', tab: 'havoc', name: 'Locusts', radius: 5, hint: 'A hungry cloud heads for the nearest fields' },
  { id: 'stampede', tab: 'havoc', name: 'Stampede', radius: 5, hint: 'A great herd runs straight at the nearest town' },
  { id: 'pack', tab: 'havoc', name: 'Hungry pack', radius: 5, hint: 'Wolves or lions that have not eaten for days' },
  { id: 'beast', tab: 'havoc', name: 'Man-eater', radius: 3, hint: 'One huge beast that has learned to hunt people' },
  { id: 'raiders', tab: 'havoc', name: 'Outlaws', radius: 5, hint: 'The desperate leave town and live by robbing' },
  { id: 'madness', tab: 'havoc', name: 'Madness', radius: 8, hint: 'Grown people turn on whoever stands near' },
  { id: 'schism', tab: 'havoc', name: 'Civil war', radius: 9, hint: 'Split a town in two and set the halves on each other' },
  { id: 'eclipse', tab: 'havoc', name: 'Eclipse', radius: 20, hint: 'The sun goes black over the whole world' },
];
