//variables.js

import {
  forests,
  mountain_ranges,
  mountains,
  rivers,
  lakes_seas,
  hills
} from './geographic_data.js';

import {
  elves,
  men,
  dwarves,
  battles,
  one_on_one,
  swords,
  rings,
  books,
} from './settlement_item_data.js';

import {
  createSettlementPopup,
 } from '../shared/functions.js';

 import {
  berencampsites,
 } from './campsite_data.js';

// Map definition
export const imageUrl = new URL('./assets/minas_tirith.png', import.meta.url).href;
export const imageBounds = [[44.94657673,-93.29701144],[44.94141457,-93.29130864],];

export const physicalFrame = {
  theme: 'minas-tirith',
  motif: 'citadel',
  ornamentMaxZoom: 17,
  mat: {
    width: 38,
    minWidth: 20,
    responsiveScale: 0.04,
    textureUrl: new URL('../beleriand/assets/materials/beleriand-cloth-v1.webp', import.meta.url).href,
    textureSize: 240,
    baseColor: '#292C2D',
    tintColor: '#15191A',
    tintOpacity: 0.46,
    edgeColor: '#687780',
    edgeWeight: 1,
    shadowColor: '#15191A',
  },
};

// Campsites and Settlements
const campsiteGroups = {
  berencampsites,
};

const settlementGroups = {
  elves,
  men,
  dwarves,
  battles,
  one_on_one,
  swords,
  rings,
  books,
};

export const settlementsData = [
  ...Object.entries(campsiteGroups).map(([name, data]) => ({
    data,
    checkboxId: `${name}Checkbox`,
    campsite: 'campsite'
  })),

  ...Object.entries(settlementGroups).map(([name, data]) => ({
    data,
    checkboxId: `${name}Checkbox`,
    campsite: 'no'
  }))
];

// Paths
export const pathdata = { 
  beren_path: { 
    pathName: 'beren_path', color: '#A34F38', name: 'Beren', PopupContent: createSettlementPopup('Beren', ' ', 'https://tolkiengateway.net/wiki/Beren'), tolerance: 10, weight: 5
  }, 
}

// Geographic Features
const geographicGroups = {
  mountain_ranges,
  mountains,
  forests,
  rivers,
  lakes_seas,
  hills,
};

export const geographicData = [
  ...Object.entries(geographicGroups).map(([name, data]) => ({
    data,
    checkboxId: `${name}Checkbox`
  }))
]
