// lib/chemicals.js

// Categories for logic routing
export const CATEGORY = {
  STRONG_ACID: 'strong_acid',
  WEAK_ACID: 'weak_acid',
  STRONG_BASE: 'strong_base',
  WEAK_BASE: 'weak_base',
  REACTIVE_METAL: 'reactive_metal',
  TRANSITION_METAL: 'transition_metal',
  METAL_OXIDE: 'metal_oxide',
  SALT: 'salt',
  CARBONATE: 'carbonate',
  ORGANIC: 'organic',
  GAS: 'gas',
  OXIDIZER: 'oxidizer',
  WATER: 'water'
};

export const STATE = {
  SOLID: 's',
  LIQUID: 'l',
  GAS: 'g',
  AQUEOUS: 'aq'
};

export const CHEMICALS = {
  // --- Water ---
  'H2O': { name: 'Water', formula: 'H₂O', state: STATE.LIQUID, category: CATEGORY.WATER, mm: 18.015, dHf: -285.8, color: 'transparent', isSolvent: true },

  // --- Strong Acids ---
  'HCl': { name: 'Hydrochloric Acid', formula: 'HCl', state: STATE.AQUEOUS, category: CATEGORY.STRONG_ACID, mm: 36.46, dHf: -167.2, ions: ['H+', 'Cl-'] },
  'HBr': { name: 'Hydrobromic Acid', formula: 'HBr', state: STATE.AQUEOUS, category: CATEGORY.STRONG_ACID, mm: 80.91, dHf: -121.5, ions: ['H+', 'Br-'] },
  'HNO3': { name: 'Nitric Acid', formula: 'HNO₃', state: STATE.AQUEOUS, category: CATEGORY.STRONG_ACID, mm: 63.01, dHf: -207.4, ions: ['H+', 'NO3-'] },
  'H2SO4': { name: 'Sulfuric Acid', formula: 'H₂SO₄', state: STATE.AQUEOUS, category: CATEGORY.STRONG_ACID, mm: 98.08, dHf: -909.3, ions: ['2H+', 'SO4^2-'] },
  'HClO4': { name: 'Perchloric Acid', formula: 'HClO₄', state: STATE.AQUEOUS, category: CATEGORY.STRONG_ACID, mm: 100.46, dHf: -129.3, ions: ['H+', 'ClO4-'] },

  // --- Weak Acids ---
  'CH3COOH': { name: 'Acetic Acid', formula: 'CH₃COOH', state: STATE.AQUEOUS, category: CATEGORY.WEAK_ACID, mm: 60.05, dHf: -485.8, pKa: 4.76 },
  'HF': { name: 'Hydrofluoric Acid', formula: 'HF', state: STATE.AQUEOUS, category: CATEGORY.WEAK_ACID, mm: 20.01, dHf: -320.1, pKa: 3.17 },
  'H3PO4': { name: 'Phosphoric Acid', formula: 'H₃PO₄', state: STATE.AQUEOUS, category: CATEGORY.WEAK_ACID, mm: 98.00, dHf: -1277.4, pKa: 2.15 },
  'H2CO3': { name: 'Carbonic Acid', formula: 'H₂CO₃', state: STATE.AQUEOUS, category: CATEGORY.WEAK_ACID, mm: 62.03, dHf: -699.7, pKa: 6.35 },

  // --- Strong Bases ---
  'NaOH': { name: 'Sodium Hydroxide', formula: 'NaOH', state: STATE.AQUEOUS, category: CATEGORY.STRONG_BASE, mm: 40.00, dHf: -470.1, ions: ['Na+', 'OH-'] },
  'KOH': { name: 'Potassium Hydroxide', formula: 'KOH', state: STATE.AQUEOUS, category: CATEGORY.STRONG_BASE, mm: 56.11, dHf: -482.4, ions: ['K+', 'OH-'] },
  'Ca(OH)2': { name: 'Calcium Hydroxide', formula: 'Ca(OH)₂', state: STATE.AQUEOUS, category: CATEGORY.STRONG_BASE, mm: 74.09, dHf: -1002.8, ions: ['Ca^2+', '2OH-'] },
  'Ba(OH)2': { name: 'Barium Hydroxide', formula: 'Ba(OH)₂', state: STATE.AQUEOUS, category: CATEGORY.STRONG_BASE, mm: 171.34, dHf: -944.7, ions: ['Ba^2+', '2OH-'] },

  // --- Weak Bases ---
  'NH3': { name: 'Ammonia', formula: 'NH₃', state: STATE.AQUEOUS, category: CATEGORY.WEAK_BASE, mm: 17.03, dHf: -80.3, pKb: 4.75 },

  // --- Reactive Metals (Solid) ---
  'Na': { name: 'Sodium', formula: 'Na', state: STATE.SOLID, category: CATEGORY.REACTIVE_METAL, mm: 22.99, dHf: 0, color: 'silver', activity: 100 },
  'K': { name: 'Potassium', formula: 'K', state: STATE.SOLID, category: CATEGORY.REACTIVE_METAL, mm: 39.10, dHf: 0, color: 'silver', activity: 110 },
  'Ca': { name: 'Calcium', formula: 'Ca', state: STATE.SOLID, category: CATEGORY.REACTIVE_METAL, mm: 40.08, dHf: 0, color: 'silver', activity: 90 },
  'Mg': { name: 'Magnesium', formula: 'Mg', state: STATE.SOLID, category: CATEGORY.REACTIVE_METAL, mm: 24.31, dHf: 0, color: 'silver', activity: 80 },
  'Al': { name: 'Aluminum', formula: 'Al', state: STATE.SOLID, category: CATEGORY.REACTIVE_METAL, mm: 26.98, dHf: 0, color: 'silver', activity: 70 },
  'Zn': { name: 'Zinc', formula: 'Zn', state: STATE.SOLID, category: CATEGORY.TRANSITION_METAL, mm: 65.38, dHf: 0, color: 'grey', activity: 60 },
  'Fe': { name: 'Iron', formula: 'Fe', state: STATE.SOLID, category: CATEGORY.TRANSITION_METAL, mm: 55.85, dHf: 0, color: 'grey', activity: 50 },
  'Cu': { name: 'Copper', formula: 'Cu', state: STATE.SOLID, category: CATEGORY.TRANSITION_METAL, mm: 63.55, dHf: 0, color: '#b87333', activity: 20 },
  'Ag': { name: 'Silver', formula: 'Ag', state: STATE.SOLID, category: CATEGORY.TRANSITION_METAL, mm: 107.87, dHf: 0, color: 'silver', activity: 10 },
  'Au': { name: 'Gold', formula: 'Au', state: STATE.SOLID, category: CATEGORY.TRANSITION_METAL, mm: 196.97, dHf: 0, color: 'gold', activity: 0 },

  // --- Metal Oxides ---
  'CaO': { name: 'Calcium Oxide', formula: 'CaO', state: STATE.SOLID, category: CATEGORY.METAL_OXIDE, mm: 56.08, dHf: -635.1, color: 'white' },
  'CuO': { name: 'Copper(II) Oxide', formula: 'CuO', state: STATE.SOLID, category: CATEGORY.METAL_OXIDE, mm: 79.55, dHf: -157.3, color: 'black' },
  'Fe2O3': { name: 'Iron(III) Oxide', formula: 'Fe₂O₃', state: STATE.SOLID, category: CATEGORY.METAL_OXIDE, mm: 159.69, dHf: -824.2, color: 'rust' },
  'ZnO': { name: 'Zinc Oxide', formula: 'ZnO', state: STATE.SOLID, category: CATEGORY.METAL_OXIDE, mm: 81.38, dHf: -348.3, color: 'white' },

  // --- Salts (Aqueous or Solid) ---
  'NaCl': { name: 'Sodium Chloride', formula: 'NaCl', state: STATE.SOLID, category: CATEGORY.SALT, mm: 58.44, dHf: -411.2, ions: ['Na+', 'Cl-'] },
  'AgNO3': { name: 'Silver Nitrate', formula: 'AgNO₃', state: STATE.AQUEOUS, category: CATEGORY.SALT, mm: 169.87, dHf: -101.8, ions: ['Ag+', 'NO3-'] },
  'BaCl2': { name: 'Barium Chloride', formula: 'BaCl₂', state: STATE.AQUEOUS, category: CATEGORY.SALT, mm: 208.23, dHf: -858.6, ions: ['Ba^2+', '2Cl-'] },
  'Na2SO4': { name: 'Sodium Sulfate', formula: 'Na₂SO₄', state: STATE.AQUEOUS, category: CATEGORY.SALT, mm: 142.04, dHf: -1387.1, ions: ['2Na+', 'SO4^2-'] },
  'CuSO4': { name: 'Copper(II) Sulfate', formula: 'CuSO₄', state: STATE.AQUEOUS, category: CATEGORY.SALT, mm: 159.61, dHf: -771.4, color: 'blue', ions: ['Cu^2+', 'SO4^2-'] },
  'KMnO4': { name: 'Potassium Permanganate', formula: 'KMnO₄', state: STATE.AQUEOUS, category: CATEGORY.OXIDIZER, mm: 158.03, dHf: -837.2, color: 'purple', ions: ['K+', 'MnO4-'] },
  'BaSO4': { name: 'Barium Sulfate', formula: 'BaSO₄', state: STATE.SOLID, category: CATEGORY.SALT, mm: 233.39, dHf: -1473.2, color: 'white', precipitate: true },
  'AgCl': { name: 'Silver Chloride', formula: 'AgCl', state: STATE.SOLID, category: CATEGORY.SALT, mm: 143.32, dHf: -127.0, color: 'white', precipitate: true },

  // --- Carbonates ---
  'CaCO3': { name: 'Calcium Carbonate', formula: 'CaCO₃', state: STATE.SOLID, category: CATEGORY.CARBONATE, mm: 100.09, dHf: -1206.9, color: 'white' },
  'Na2CO3': { name: 'Sodium Carbonate', formula: 'Na₂CO₃', state: STATE.SOLID, category: CATEGORY.CARBONATE, mm: 105.99, dHf: -1130.7, color: 'white' },
  'NaHCO3': { name: 'Sodium Bicarbonate', formula: 'NaHCO₃', state: STATE.SOLID, category: CATEGORY.CARBONATE, mm: 84.01, dHf: -950.8, color: 'white' },

  // --- Organics ---
  'CH4': { name: 'Methane', formula: 'CH₄', state: STATE.GAS, category: CATEGORY.ORGANIC, mm: 16.04, dHf: -74.8 },
  'C2H5OH': { name: 'Ethanol', formula: 'C₂H₅OH', state: STATE.LIQUID, category: CATEGORY.ORGANIC, mm: 46.07, dHf: -277.6 },
  'C6H12O6': { name: 'Glucose', formula: 'C₆H₁₂O₆', state: STATE.SOLID, category: CATEGORY.ORGANIC, mm: 180.16, dHf: -1273.3 },

  // --- Gases ---
  'O2': { name: 'Oxygen', formula: 'O₂', state: STATE.GAS, category: CATEGORY.GAS, mm: 32.00, dHf: 0 },
  'H2': { name: 'Hydrogen', formula: 'H₂', state: STATE.GAS, category: CATEGORY.GAS, mm: 2.02, dHf: 0 },
  'CO2': { name: 'Carbon Dioxide', formula: 'CO₂', state: STATE.GAS, category: CATEGORY.GAS, mm: 44.01, dHf: -393.5 },
  'N2': { name: 'Nitrogen', formula: 'N₂', state: STATE.GAS, category: CATEGORY.GAS, mm: 28.01, dHf: 0 },
  'Cl2': { name: 'Chlorine', formula: 'Cl₂', state: STATE.GAS, category: CATEGORY.GAS, mm: 70.90, dHf: 0, color: 'pale-green' }
};

export function searchChemicals(query) {
  const q = query.toLowerCase();
  return Object.entries(CHEMICALS)
    .filter(([key, val]) => key.toLowerCase().includes(q) || val.name.toLowerCase().includes(q) || val.formula.toLowerCase().includes(q))
    .map(([key, val]) => ({ id: key, ...val }));
}
