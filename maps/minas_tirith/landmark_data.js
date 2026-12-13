import { createSettlementPopup } from '../shared/functions.js';

// Positions are pixel anchors on the 1080 × 1379 city plan, measured from its top left.
const planWidth = 1080;
const planHeight = 1379;
const levels = [
  {
    level: 7,
    title: 'Level 7 · The Citadel',
    pixel: [713, 746],
    description: 'At the summit of Minas Tirith, the Citadel enclosed the White Tower, the Court of the Fountain, and the King’s House. A tunnel cut through the great spur of rock led to its gate.',
    source: 'https://tolkiengateway.net/wiki/Citadel_of_Gondor',
  },
];

const gatesAndWalls = [
  {
    title: 'Great Gate',
    pixel: [969, 1054],
    description: 'The main entrance to Minas Tirith stood at the eastern point of the outer wall. The roads across the Pelennor Fields converged on the paved space before it.',
    source: 'https://tolkiengateway.net/wiki/Great_Gate_of_Minas_Tirith',
  },
  {
    title: 'Othram · City Wall',
    pixel: [265, 1063],
    description: 'The city’s outer rampart protected the lowest level. Its smooth, dark face was likened to the stone of Orthanc.',
    source: 'https://tolkiengateway.net/wiki/City_Wall',
  },
  {
    title: 'The Closed Door',
    pixel: [430, 788],
    description: 'Known as Fen Hollen, this guarded door in the western wall of the sixth level led down to the tombs in the Hallows.',
    source: 'https://thainsbook.minastirith.cz/otherbuildings.html#Fen_Hollen',
  },
];

const notablePlaces = [
  {
    title: 'White Tower',
    pixel: [633, 693],
    description: 'Also known as the Tower of Ecthelion, the White Tower rose from the center of the Citadel. The upper-right inset shows its interior, including the Tower Hall at its base.',
    source: 'https://tolkiengateway.net/wiki/Tower_of_Ecthelion',
  },
  {
    title: 'Court of the Fountain',
    pixel: [672, 744],
    description: 'The White Tree of Gondor stood beside a fountain in this courtyard near the steps to the White Tower.',
    source: 'https://tolkiengateway.net/wiki/Court_of_the_Fountain_(Minas_Tirith)',
  },
  {
    title: 'Houses of Healing',
    pixel: [568, 869],
    description: 'Healers cared for the sick and wounded in these houses on the sixth level. Their gardens looked east toward the Anduin.',
    source: 'https://thainsbook.minastirith.cz/pubbldg.html#Houses%20of%20Healing',
  },
  {
    title: 'The Hallows',
    pixel: [321, 731],
    description: 'The kings and stewards of Gondor were buried in the Hallows, on a shoulder of rock between the city and Mount Mindolluin.',
    source: 'https://tolkiengateway.net/wiki/Hallows',
  },
  {
    title: 'Rath Dínen',
    pixel: [321, 845],
    description: 'The Silent Street ran through the Hallows past the tombs of Gondor’s kings and stewards. The road down from Fen Hollen led to it.',
    source: 'https://tolkiengateway.net/wiki/Rath_D%C3%ADnen',
  },
  {
    title: 'House of the Kings',
    pixel: [220, 769],
    description: 'This tomb in the Hallows was the burial place of Gondor’s kings. Aragorn came here at the end of his life after passing the crown to Eldarion.',
    source: 'https://tolkiengateway.net/wiki/House_of_the_Kings',
  },
  {
    title: 'House of the Stewards',
    pixel: [266, 814],
    description: 'This domed tomb on Rath Dínen housed the graves of Gondor’s stewards. Inside, marble effigies depicted them at rest.',
    source: 'https://tolkiengateway.net/wiki/House_of_the_Stewards',
  },
  {
    title: 'Old Guesthouse',
    pixel: [744, 1187],
    description: 'An inn on Lampwrights’ Street, on the lowest level of the city. Pippin met Beregond’s son Bergil here during the War of the Ring.',
    source: 'https://tolkiengateway.net/wiki/Old_Guesthouse',
  },
];

const createLandmarkIcon = (symbol, isLevel) => L.divIcon({
  className: 'minas-landmark-marker',
  html: `<span class="${isLevel ? 'minas-landmark-marker__number' : 'material-icons'}" aria-hidden="true">${symbol}</span>`,
  iconSize: [25, 25],
  iconAnchor: [12, 12],
  popupAnchor: [0, -12],
});

export function createLandmarkGroups(imageBounds) {
  const bounds = L.latLngBounds(imageBounds);
  const projection = L.CRS.EPSG3857;
  const northWest = projection.project(bounds.getNorthWest());
  const southEast = projection.project(bounds.getSouthEast());
  const getCoordinates = ([x, y]) => projection.unproject(L.point(
    northWest.x + (southEast.x - northWest.x) * x / planWidth,
    northWest.y + (southEast.y - northWest.y) * y / planHeight,
  ));

  const groups = [
    { checkboxId: 'cityLevelsCheckbox', entries: levels },
    { checkboxId: 'gatesAndWallsCheckbox', entries: gatesAndWalls, symbol: 'fort' },
    { checkboxId: 'notablePlacesCheckbox', entries: notablePlaces, symbol: 'place' },
  ];

  return groups.map(({ checkboxId, entries, symbol }) => ({
    checkboxId,
    data: entries.map(({ pixel, title, description, source, level }) => ({
      coords: getCoordinates(pixel),
      title,
      icon: createLandmarkIcon(level ?? symbol, level !== undefined),
      popup: createSettlementPopup(title, description, source),
    })),
  }));
}
