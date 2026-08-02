// lib/lab3DEngine.js

/**
 * 3D Reagent Catalog for Bench Display
 */
export const REAGENTS_3D = {
  'HCl': {
    id: 'HCl',
    name: 'Hydrochloric Acid',
    formula: 'HCl (1 M)',
    color: '#E0F2FE', // translucent clear light blue-white
    bottleColor: '#0284C7',
    liquidColorRGB: [0.88, 0.95, 0.99],
    state: 'aq',
    density: 1.05,
    description: 'Strong aqueous acid'
  },
  'NaHCO3': {
    id: 'NaHCO3',
    name: 'Sodium Bicarbonate',
    formula: 'NaHCO₃ (Solid)',
    color: '#FFFFFF',
    bottleColor: '#E2E8F0',
    liquidColorRGB: [0.98, 0.98, 0.98],
    state: 's',
    density: 2.2,
    description: 'White solid bicarbonate'
  },
  'CuSO4': {
    id: 'CuSO4',
    name: 'Copper(II) Sulfate',
    formula: 'CuSO₄ (0.5 M)',
    color: '#38BDF8', // Cyan/blue
    bottleColor: '#0369A1',
    liquidColorRGB: [0.2, 0.7, 0.95],
    state: 'aq',
    density: 1.1,
    description: 'Bright blue translucent copper salt solution'
  },
  'NaOH': {
    id: 'NaOH',
    name: 'Sodium Hydroxide',
    formula: 'NaOH (1 M)',
    color: '#F8FAFC', // Clear translucent
    bottleColor: '#475569',
    liquidColorRGB: [0.95, 0.96, 0.97],
    state: 'aq',
    density: 1.04,
    description: 'Strong caustic alkaline solution'
  },
  'Water': {
    id: 'Water',
    name: 'Distilled Water',
    formula: 'H₂O',
    color: '#F0F9FF',
    bottleColor: '#38BDF8',
    liquidColorRGB: [0.9, 0.95, 1.0],
    state: 'l',
    density: 1.0,
    description: 'Pure solvent'
  }
};

/**
 * 3D Reaction Engine State Evaluator
 */
export function evaluate3DReaction(beakerContents, temperature = 25) {
  const ids = beakerContents.map(c => c.id);

  // Helper to check if both compounds exist
  const hasBoth = (a, b) => ids.includes(a) && ids.includes(b);

  // Default state when idle / mixing without reaction
  let result = {
    reactionOccurred: false,
    title: 'Solution Mixture',
    equation: ids.join(' + ') + ' (No reaction observed)',
    targetColorRGB: calculateMixedColorRGB(beakerContents),
    bubblesRate: 0,
    smokeRate: 0,
    precipitateDensity: 0,
    precipitateColorRGB: [0.9, 0.9, 0.9],
    heatEvolved: 0, // °C increase
    soundEffect: null,
    observations: []
  };

  if (beakerContents.length === 0) {
    return {
      reactionOccurred: false,
      title: 'Empty Glassware',
      equation: 'Glassware is empty',
      targetColorRGB: [0.9, 0.95, 1.0],
      bubblesRate: 0,
      smokeRate: 0,
      precipitateDensity: 0,
      precipitateColorRGB: [1, 1, 1],
      heatEvolved: 0,
      observations: ['Select a reagent from the bench and click "Pour into Beaker".']
    };
  }

  // REACTION 1: Acid + Carbonate (HCl + NaHCO3)
  if (hasBoth('HCl', 'NaHCO3')) {
    result = {
      reactionOccurred: true,
      type: 'Effervescent Acid-Base Reaction',
      title: 'Vigorous Carbon Dioxide Effervescence',
      equation: 'HCl (aq) + NaHCO₃ (s) → NaCl (aq) + H₂O (l) + CO₂ (g)↑',
      targetColorRGB: [0.92, 0.96, 0.98], // Clear effervescent liquid
      bubblesRate: 1.0,  // Max bubble emission
      smokeRate: 0.85,   // Thick CO2 mist/smoke rising into air
      precipitateDensity: 0.1, // Solid powder dissolving quickly
      precipitateColorRGB: [1.0, 1.0, 1.0],
      heatEvolved: 14.5, // Slightly endothermic to mild exothermic depending on conc
      observations: [
        'Vigorous foaming & CO₂ gas effervescence inside flask',
        'Dense white vapor stream rising from beaker mouth',
        'Solid sodium bicarbonate dissolves completely as reaction proceeds',
        'Standard enthalpy of reaction ΔH° = -12.5 kJ/mol'
      ]
    };
  }
  // REACTION 2: Precipitation (CuSO4 + NaOH)
  else if (hasBoth('CuSO4', 'NaOH')) {
    result = {
      reactionOccurred: true,
      type: 'Double Replacement & Gel Precipitation',
      title: 'Copper(II) Hydroxide Gel Precipitation',
      equation: 'CuSO₄ (aq) + 2 NaOH (aq) → Cu(OH)₂ (s)↓ + Na₂SO₄ (aq)',
      targetColorRGB: [0.08, 0.45, 0.82], // Rich cobalt blue
      bubblesRate: 0.05, // Subtle ambient fluid motion
      smokeRate: 0.0,
      precipitateDensity: 0.95, // Heavy flocculent precipitate particles sinking
      precipitateColorRGB: [0.02, 0.5, 0.95], // Vibrant Royal Blue Precipitate
      heatEvolved: 8.0,
      observations: [
        'Immediate transformation of solution into deep cobalt blue hue',
        'Gelatinous Copper(II) Hydroxide Cu(OH)₂ precipitate suspended in liquid',
        'Solid precipitate gradually settles toward bottom of beaker',
        'Clear Na₂SO₄ solution remains in supernatant liquid'
      ]
    };
  }
  else {
    // Mixture observations
    result.observations.push('Reagents combined in vessel. No chemical reaction triggered.');
  }

  return result;
}

/**
 * Weighted RGB Color mixing for non-reacting fluids
 */
function calculateMixedColorRGB(contents) {
  if (!contents || contents.length === 0) return [0.9, 0.95, 1.0];

  let r = 0, g = 0, b = 0, total = 0;
  contents.forEach(c => {
    const reagent = REAGENTS_3D[c.id];
    if (reagent && reagent.liquidColorRGB) {
      const vol = c.volume || 1;
      r += reagent.liquidColorRGB[0] * vol;
      g += reagent.liquidColorRGB[1] * vol;
      b += reagent.liquidColorRGB[2] * vol;
      total += vol;
    }
  });

  return total > 0 ? [r / total, g / total, b / total] : [0.9, 0.95, 1.0];
}
