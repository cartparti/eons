// Three newer kinds of country: the blossom vales, the red canyons and the ashlands around old volcanoes.
// What is said here is all a people from there needs to be unlike anybody else. Whatever is not said is lent by the country most like it.
const LIKE = [['vale', 'forest'], ['canyon', 'desert'], ['ember', 'mountain'], ['blossom', 'forest'], ['mesa', 'desert'], ['ash', 'rock']];
export const lend = (T, own) => { for (const k in own || {}) T[k] = own[k]; for (const [n, o] of LIKE) if (T[n] === undefined && T[o] !== undefined) T[n] = T[o]; return T; };
export const STONY = new Set(['rock', 'ash', 'mesa']);
export const OWN = {
  region: { blossom: 'vale', mesa: 'canyon', ash: 'ember' },
  name: { vale: 'the blossom vales', canyon: 'the red canyons', ember: 'the ashlands' },
  living: { vale: ['cedar and paper', 'tea and plum gardens', '#a3c25e', .7], canyon: ['red sandstone', 'melon and squash beds', '#b98a3c', .6], ember: ['black basalt', 'ash-soil vines', '#7a9440', .9] },
  homes: {
    vale: [['petalhall', 'cedar halls under curling roofs', 'box', 'pagoda', 'porch flags', .46, .95], ['paperhouse', 'low houses with paper walls', 'box', 'gable', 'frame porch', .4, 1.02], ['moongate', 'round pavilions beside still water', 'round', 'lowcone', 'pillars', .46, .95], ['bridgehouse', 'slim houses on carved stilts', 'box', 'steep', 'stilt flags', .42, .85]],
    canyon: [['cliffstep', 'stacked cliff rooms joined by ladders', 'steps', 'flat', 'sticks', .95, .98], ['redvault', 'vaulted halls of red stone', 'box', 'barrel', 'pillars', .42, .95], ['sunround', 'round houses with a smoke door', 'round', 'flat', 'bands sticks', .5, 1.02], ['eagletower', 'square watch houses on the rim', 'box', 'flat', 'tower flags', .72, .8]],
    ember: [['basalt', 'black halls of six-sided stone', 'box', 'steep', 'pillars', .55, .92], ['cinderdome', 'domes of poured stone', 'dome', 'none', 'ring chimney', .62, .98], ['glassspire', 'towers set with black glass', 'round', 'spire', 'shards', .7, .74], ['forgehouse', 'broad smithy houses that never go cold', 'box', 'gable', 'chimney blocks', .45, 1]],
  },
  palette: { vale: [['#f3e9dc', '#a8433a', '#4a4650'], ['#c98f86', '#f6eee6', '#5d4038'], ['#e7d3c0', '#7c4a5c', '#8c3c48'], ['#b98d64', '#f2dfe2', '#37505a']], canyon: [['#c26a45', '#e3b184', '#8f4630'], ['#d98d5f', '#7c3626', '#b65f3e'], ['#a9512f', '#f0d2a4', '#2f7f7a'], ['#e0a878', '#4d8f8a', '#a4553a']], ember: [['#4c4a4d', '#c8502a', '#2d2b30'], ['#6a6262', '#e0a43c', '#3a2c2c'], ['#585560', '#b9aea4', '#7a2c22'], ['#3f4146', '#8d8078', '#57494a']] },
  dress: { vale: [['robe', 'silk robes with wide sleeves', 'topknot'], ['wrap', 'crossed jackets and sashes', 'straw'], ['layers', 'layered gauze coats', 'veil']], canyon: [['poncho', 'zigzag blankets', 'headband'], ['kilt', 'fringed hide kilts', 'plume'], ['wrap', 'turquoise-pinned wraps', 'brim']], ember: [['cloak', 'soot-black cloaks', 'mask'], ['tunic', 'scorched leather coats', 'horns'], ['robe', 'ember-hemmed robes', 'hood']] },
  cloth: { vale: ['#e8a0b4', '#7c4a6a', '#5f8a74', '#f2e6da', '#3f4f7a'], canyon: ['#c2492c', '#2f9a94', '#e8b64a', '#6a2f28', '#f0dcb8'], ember: ['#2e2c33', '#c8421f', '#8a8286', '#e0932c'] },
  armour: { vale: ['lacquered plates tied with silk', 'crane-crest helms', 'petal-scale coats'], canyon: ['turquoise-studded hide', 'eagle-bone breastplates', 'red clay-hardened leather'], ember: ['black glass scale', 'basalt-plate mail', 'fire-blued steel'] },
  metal: { vale: '#c9a6ae', canyon: '#c97a4a', ember: '#55525c' },
  god: { vale: ['the Falling Petal', 'the Plum Maiden', 'the Quiet Gardener', 'the Crane at Dawn'], canyon: ['the Red Echo', 'the Eagle Father', 'the Carver of Canyons', 'She Who Paints the Stone'], ember: ['the Sleeping Fire', 'the Smith Below', 'the Mother of Ash', 'the Glowing Heart'] },
  suits: { vale: ['pagoda', 'gate', 'tree', 'circle'], canyon: ['totem', 'altar', 'spiral', 'ziggurat'], ember: ['altar', 'obelisk', 'crystal', 'ziggurat'] },
  loves: { vale: ['rain', 'heal', 'forest', 'inspire'], canyon: ['rain', 'beasts', 'inspire'], ember: ['bolt', 'raise', 'inspire'] },
  perks: {
    vale: [['Patient hands', 'Fields give 8% more, and envoys are 6% more convincing', { veg: 1.08, word: .06 }], ['Gentle country', '10% less stone', { stone: .9 }]],
    canyon: [['Born on ladders', 'They climb with ease, and heat does not tire them', { climb: 1, hot: 1 }], ['Far from water', '12% less fish', { fish: .88 }]],
    ember: [['Sons and daughters of the forge', '18% more stone and ore', { stone: 1.18 }], ['Smoke in the lungs', 'They walk 4% slower', { walk: .96 }]],
  },
  flags: { vale: [['oak', 'moon', 'star', 'drop'], ['half', 'canton', 'waves', 'plain'], '#d98aa4', [4, 12, 5, 6]], canyon: [['sun', 'spears', 'horse', 'peaks'], ['steps', 'teeth', 'rays', 'bars'], '#c2532f', [9, 3, 1, 0]], ember: [['flame', 'hammer', 'peaks', 'eye'], ['rays', 'saltire', 'bars', 'teeth'], '#3a3840', [13, 0, 9, 8]] },
  dish: { vale: ['plum rice', 'steamed dumplings', 'river trout with ginger', 'chestnut cakes', 'blossom noodles'], canyon: ['squash stew', 'blue corn bread', 'roast agave', 'chili beans', 'juniper-smoked hare'], ember: ['stone-baked flatbread', 'blackened goat', 'hot-spring eggs', 'pepper stew', 'ash-cured cheese'] },
  drink: { vale: ['plum wine', 'green tea'], canyon: ['agave beer', 'cactus-fruit juice'], ember: ['smoked beer', 'black vine wine'] },
  inst: { vale: ['bamboo flutes', 'long zithers'], canyon: ['clay whistles', 'water drums'], ember: ['stone chimes', 'iron gongs'] },
  beast: { vale: ['deer', 'crane', 'fox', 'red panda'], canyon: ['coyote', 'eagle', 'rattlesnake', 'wild goat'], ember: ['goat', 'raven', 'black wolf', 'salamander'] },
};
