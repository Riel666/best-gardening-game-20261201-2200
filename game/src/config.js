// Sprout & Season — every tuning number in one place: the canvas, the
// garden beds, the five crops, the four seasons, the weather table and the
// economy. Nothing here draws or decides; it only names the numbers.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export const HEADER_H = 72;
export const GARDEN_Y = 84;
export const GARDEN_H = 508;
export const STATUS_Y = 600;
export const TOOLBAR_Y = 624;

export const BEDS_ACROSS = 2;
export const BEDS_DOWN = 2;
export const PLOTS_ACROSS = 3;
export const PLOTS_DOWN = 2;
export const BED_GAP = 16;
export const BED_PAD = 10;
export const PLOT_GAP = 8;

export const GOAL_COINS = 250;
export const SEASON_DAYS = 7;
export const START_COINS = 40;
export const MAX_DAY = SEASON_DAYS * 4;

// A crop: how many watered days it needs to mature, what a seed costs, what
// one harvest sells for, which season it loves, and the colours it is drawn
// in at every stage. Names, colours and shapes are this game's own.
export const CROPS = {
  sunpetal: {
    id: 'sunpetal', name: 'Sunpetal', key: '1',
    days: 2, seedPrice: 3, sellPrice: 8, season: 'Spring',
    leaf: '#3f9e4d', stem: '#2e7d32', bloom: '#ffd23f', heart: '#b25b00',
    blurb: 'Fast and sunny — ready in two watered days.',
  },
  embercarrot: {
    id: 'embercarrot', name: 'Ember Carrot', key: '2',
    days: 3, seedPrice: 4, sellPrice: 14, season: 'Autumn',
    leaf: '#57a34a', stem: '#2e7d32', bloom: '#ff7a1a', heart: '#e65100',
    blurb: 'A warm root that loves autumn soil.',
  },
  moonberry: {
    id: 'moonberry', name: 'Moonberry', key: '3',
    days: 4, seedPrice: 6, sellPrice: 22, season: 'Summer',
    leaf: '#4d8f57', stem: '#2e7d32', bloom: '#9b6dd6', heart: '#5e35b1',
    blurb: 'Purple berries that ripen under summer sun.',
  },
  starmelon: {
    id: 'starmelon', name: 'Star Melon', key: '4',
    days: 5, seedPrice: 9, sellPrice: 35, season: 'Summer',
    leaf: '#2f8f4e', stem: '#2e7d32', bloom: '#7ed957', heart: '#1b6e2e',
    blurb: 'A big striped melon — slow, but worth the wait.',
  },
  glowpumpkin: {
    id: 'glowpumpkin', name: 'Glow Pumpkin', key: '5',
    days: 6, seedPrice: 12, sellPrice: 55, season: 'Autumn',
    leaf: '#3d8b40', stem: '#2e7d32', bloom: '#ff9d2e', heart: '#c1440e',
    blurb: 'The autumn giant. Six days, one glowing prize.',
  },
};

export const CROP_ORDER = ['sunpetal', 'embercarrot', 'moonberry', 'starmelon', 'glowpumpkin'];

export const SEASONS = [
  { id: 'Spring', color: '#7bc96f', sky: '#bfe8b4', soil: '#8a5a33', leaf: '#6abe6a' },
  { id: 'Summer', color: '#f2c94c', sky: '#ffe9a8', soil: '#7d5230', leaf: '#4caf50' },
  { id: 'Autumn', color: '#e07b39', sky: '#f6c89f', soil: '#6e4526', leaf: '#d97b2f' },
  { id: 'Winter', color: '#7fb3d5', sky: '#cfe4f2', soil: '#5d4030', leaf: '#7fae9e' },
];

// Weather: chance per day, and what it does. Rain waters every plot.
export const WEATHER = {
  sunny: { label: 'Sunny', chance: 0.6, rain: false },
  cloudy: { label: 'Cloudy', chance: 0.25, rain: false },
  rainy: { label: 'Rainy', chance: 0.15, rain: true },
};

export const MOISTURE_MAX = 100;
export const MOISTURE_WATERED = 100;
export const MOISTURE_DECAY = 50;
export const MOISTURE_GROW_MIN = 25;

// A crop left thirsty two days running wilts: it stops growing until watered.
export const WILT_AFTER_DRY_DAYS = 2;

// Palette for the interface: deep soil green header, cream paper toolbar.
export const UI = {
  headerBg: '#234d2c',
  headerText: '#f5f0dc',
  headerAccent: '#ffd23f',
  toolbarBg: '#f5efdc',
  toolbarLine: '#d8cba6',
  buttonBg: '#ffffff',
  buttonLine: '#b9a06a',
  selectedBg: '#ffe9a8',
  selectedLine: '#e0a800',
  text: '#2b2b22',
  muted: '#6b6350',
  coin: '#e0a800',
  danger: '#c0392b',
  good: '#2e7d32',
};
