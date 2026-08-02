/**
 * elements.js — Comprehensive element data
 * CPK colors, atomic radii (pm scaled for 2D canvas), valence, mass,
 * electronegativity (Pauling scale), and common oxidation states.
 */
export const ELEMENTS = {
  H:  { symbol:'H',  name:'Hydrogen',   mass:1.008,   valence:1, radius:14, color:'#d0d0d0', textColor:'#111', glow:'rgba(255,255,255,0.5)', electronegativity:2.20, oxidationStates:[-1,1] },
  C:  { symbol:'C',  name:'Carbon',     mass:12.011,  valence:4, radius:20, color:'#3a3a3a', textColor:'#fff', glow:'rgba(80,80,80,0.5)',    electronegativity:2.55, oxidationStates:[-4,-2,0,2,4] },
  N:  { symbol:'N',  name:'Nitrogen',   mass:14.007,  valence:3, radius:19, color:'#3050f8', textColor:'#fff', glow:'rgba(48,80,248,0.5)',   electronegativity:3.04, oxidationStates:[-3,-2,-1,0,1,2,3,4,5] },
  O:  { symbol:'O',  name:'Oxygen',     mass:15.999,  valence:2, radius:18, color:'#ff0d0d', textColor:'#fff', glow:'rgba(255,13,13,0.5)',   electronegativity:3.44, oxidationStates:[-2,-1,0] },
  F:  { symbol:'F',  name:'Fluorine',   mass:18.998,  valence:1, radius:16, color:'#90e050', textColor:'#111', glow:'rgba(144,224,80,0.5)', electronegativity:3.98, oxidationStates:[-1] },
  S:  { symbol:'S',  name:'Sulfur',     mass:32.06,   valence:2, radius:22, color:'#c8c000', textColor:'#111', glow:'rgba(200,192,0,0.5)',  electronegativity:2.58, oxidationStates:[-2,0,2,4,6] },
  P:  { symbol:'P',  name:'Phosphorus', mass:30.974,  valence:3, radius:21, color:'#ff8000', textColor:'#fff', glow:'rgba(255,128,0,0.5)',  electronegativity:2.19, oxidationStates:[-3,0,3,5] },
  Cl: { symbol:'Cl', name:'Chlorine',   mass:35.45,   valence:1, radius:22, color:'#1db31d', textColor:'#fff', glow:'rgba(31,179,31,0.5)',  electronegativity:3.16, oxidationStates:[-1,0,1,3,5,7] },
  Br: { symbol:'Br', name:'Bromine',    mass:79.904,  valence:1, radius:25, color:'#a62929', textColor:'#fff', glow:'rgba(166,41,41,0.5)',  electronegativity:2.96, oxidationStates:[-1,0,1,3,5,7] },
  I:  { symbol:'I',  name:'Iodine',     mass:126.90,  valence:1, radius:26, color:'#940094', textColor:'#fff', glow:'rgba(148,0,148,0.5)',  electronegativity:2.66, oxidationStates:[-1,0,1,3,5,7] },
  Na: { symbol:'Na', name:'Sodium',     mass:22.99,   valence:1, radius:23, color:'#ab5cf2', textColor:'#fff', glow:'rgba(171,92,242,0.5)', electronegativity:0.93, oxidationStates:[0,1] },
  K:  { symbol:'K',  name:'Potassium',  mass:39.098,  valence:1, radius:24, color:'#8f40d4', textColor:'#fff', glow:'rgba(143,64,212,0.5)', electronegativity:0.82, oxidationStates:[0,1] },
  Mg: { symbol:'Mg', name:'Magnesium',  mass:24.305,  valence:2, radius:23, color:'#8aff00', textColor:'#111', glow:'rgba(138,255,0,0.5)',  electronegativity:1.31, oxidationStates:[0,2] },
  Ca: { symbol:'Ca', name:'Calcium',    mass:40.078,  valence:2, radius:24, color:'#3dff00', textColor:'#111', glow:'rgba(61,255,0,0.5)',   electronegativity:1.00, oxidationStates:[0,2] },
  Fe: { symbol:'Fe', name:'Iron',       mass:55.845,  valence:3, radius:26, color:'#e06633', textColor:'#fff', glow:'rgba(224,102,51,0.5)', electronegativity:1.83, oxidationStates:[0,2,3,6] },
  Si: { symbol:'Si', name:'Silicon',    mass:28.085,  valence:4, radius:22, color:'#f0c8a0', textColor:'#111', glow:'rgba(240,200,160,0.5)',electronegativity:1.90, oxidationStates:[-4,0,2,4] },
  Al: { symbol:'Al', name:'Aluminum',   mass:26.982,  valence:3, radius:23, color:'#bfa6a6', textColor:'#111', glow:'rgba(191,166,166,0.5)',electronegativity:1.61, oxidationStates:[0,3] },
  Cu: { symbol:'Cu', name:'Copper',     mass:63.546,  valence:2, radius:25, color:'#c88033', textColor:'#fff', glow:'rgba(200,128,51,0.5)', electronegativity:1.90, oxidationStates:[0,1,2] },
  Zn: { symbol:'Zn', name:'Zinc',       mass:65.38,   valence:2, radius:24, color:'#7d80b0', textColor:'#fff', glow:'rgba(125,128,176,0.5)',electronegativity:1.65, oxidationStates:[0,2] },
};

export const TOOLBAR_GROUPS = [
  { label: 'Non-metals',  elements: ['H', 'C', 'N', 'O', 'F'] },
  { label: 'Common',      elements: ['S', 'P', 'Cl', 'Br', 'I'] },
  { label: 'Metals',      elements: ['Na', 'K', 'Mg', 'Ca', 'Fe', 'Al'] },
];
