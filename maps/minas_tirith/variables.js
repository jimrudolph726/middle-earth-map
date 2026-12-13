import { createLandmarkGroups } from './landmark_data.js';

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

// The shared map shell uses settlementsData for all checkbox-controlled point layers.
export const settlementsData = createLandmarkGroups(imageBounds);
