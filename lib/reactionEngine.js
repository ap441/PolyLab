// lib/reactionEngine.js
import { CATEGORY, CHEMICALS, STATE } from './chemicals';

/**
 * Predicts the outcome of mixing chemicals under given conditions.
 * @param {Array} reactants Array of chemical IDs (e.g. ['HCl', 'NaOH'])
 * @param {Object} conditions { T: temperatureInCelsius }
 * @returns {Object} Reaction result or null if no reaction
 */
export function predictReaction(reactants, conditions = { T: 25 }) {
  if (!reactants || reactants.length < 1) return null;

  // Resolve reactant details
  const rxs = reactants.map(id => ({ id, ...CHEMICALS[id] })).filter(r => r.name);
  if (rxs.length === 0) return null;

  const cats = rxs.map(r => r.category);
  const ids = rxs.map(r => r.id);

  // Helper to check if a specific combo of categories is present
  const has = (...categories) => categories.every(c => cats.includes(c));
  const getByType = (type) => rxs.find(r => r.category === type);
  const getById = (id) => rxs.find(r => r.id === id);

  // --- RULE 1: Neutralization (Strong Acid + Strong Base) ---
  if (has(CATEGORY.STRONG_ACID, CATEGORY.STRONG_BASE)) {
    const acid = getByType(CATEGORY.STRONG_ACID);
    const base = getByType(CATEGORY.STRONG_BASE);
    
    // Simplistic product formulation: Salt + H2O
    // We determine salt from the non-H/OH ions (in a real engine this is more robust)
    const cation = base.ions[0].replace(/\^?\d*\+/, '');
    const anion = acid.ions[1].replace(/\^?\d*\-/, '');
    const saltFormula = `${cation}${anion}`;
    
    // Compute basic thermodynamics using standard enthalpy of neutralization approx (-57.3 kJ/mol)
    const dH = -57.3; 
    
    return {
      type: 'Neutralization',
      equation: `${acid.formula} + ${base.formula} → ${saltFormula}(aq) + H₂O(l)`,
      products: [{ formula: saltFormula, state: STATE.AQUEOUS }, { id: 'H2O', ...CHEMICALS['H2O'] }],
      thermo: { dH, dG: dH - (conditions.T + 273.15) * 0.08, exo: true }, // rough approx
      effects: ['Heat evolved']
    };
  }

  // --- RULE 2: Reactive Metal + Water ---
  if (has(CATEGORY.REACTIVE_METAL) && (has(CATEGORY.WATER) || ids.includes('H2O'))) {
    const metal = getByType(CATEGORY.REACTIVE_METAL);
    
    if (metal.activity > 80) { // Na, K, Ca
      const baseFormula = `${metal.formula}OH`;
      return {
        type: 'Single Replacement',
        equation: `2${metal.formula} + 2H₂O → 2${baseFormula}(aq) + H₂(g)`,
        products: [{ formula: baseFormula, state: STATE.AQUEOUS }, { id: 'H2', ...CHEMICALS['H2'] }],
        thermo: { dH: -180, exo: true },
        effects: ['Heat evolved', 'Gas evolved (H₂)']
      };
    }
  }

  // --- RULE 3: Metal + Acid ---
  if ((has(CATEGORY.REACTIVE_METAL) || has(CATEGORY.TRANSITION_METAL)) && has(CATEGORY.STRONG_ACID)) {
    const metal = getByType(CATEGORY.REACTIVE_METAL) || getByType(CATEGORY.TRANSITION_METAL);
    const acid = getByType(CATEGORY.STRONG_ACID);
    
    if (metal.activity > 0) { // Anything above Au
      const anion = acid.ions[1].replace(/\^?\d*\-/, '');
      const saltFormula = `${metal.formula}(${anion})₂`; // Assuming +2 for transition for simplicity
      return {
        type: 'Single Replacement',
        equation: `${metal.formula} + 2${acid.formula} → ${saltFormula}(aq) + H₂(g)`,
        products: [{ formula: saltFormula, state: STATE.AQUEOUS }, { id: 'H2', ...CHEMICALS['H2'] }],
        thermo: { dH: -120, exo: true },
        effects: ['Gas evolved (H₂)', 'Bubbling']
      };
    }
  }

  // --- RULE 4: Combustion ---
  if (has(CATEGORY.ORGANIC) && ids.includes('O2')) {
    if (conditions.T > 300) {
      const organic = getByType(CATEGORY.ORGANIC);
      return {
        type: 'Combustion',
        equation: `${organic.formula} + O₂ → CO₂(g) + H₂O(g)`,
        products: [{ id: 'CO2', ...CHEMICALS['CO2'] }, { id: 'H2O', ...CHEMICALS['H2O'] }],
        thermo: { dH: organic.dHf < -100 ? -2800 : -890, exo: true }, // rough mapping
        effects: ['Fire/Flame', 'Gas evolved (CO₂, H₂O vapor)']
      };
    } else {
      return { type: 'No Reaction', reason: 'Temperature too low for combustion. Requires T > 300°C.' };
    }
  }

  // --- RULE 5: Precipitation (Double Replacement) ---
  if (cats.filter(c => c === CATEGORY.SALT || c === CATEGORY.STRONG_ACID || c === CATEGORY.STRONG_BASE).length >= 2) {
    // E.g. AgNO3 + NaCl -> AgCl + NaNO3
    // For MVP, we specifically check a few known precipitates
    if (ids.includes('AgNO3') && ids.includes('NaCl')) {
      return {
        type: 'Precipitation',
        equation: `AgNO₃(aq) + NaCl(aq) → AgCl(s)↓ + NaNO₃(aq)`,
        products: [{ id: 'AgCl', ...CHEMICALS['AgCl'] }, { formula: 'NaNO₃', state: STATE.AQUEOUS }],
        thermo: { dH: -65.5, exo: true },
        effects: ['White precipitate formed']
      };
    }
    if (ids.includes('BaCl2') && (ids.includes('Na2SO4') || ids.includes('H2SO4'))) {
      return {
        type: 'Precipitation',
        equation: `Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)↓`,
        products: [{ id: 'BaSO4', ...CHEMICALS['BaSO4'] }],
        thermo: { dH: -25, exo: true },
        effects: ['White precipitate formed']
      };
    }
  }

  // Fallback: No specific rule matched
  return {
    type: 'No Reaction',
    equation: `${rxs.map(r => r.formula).join(' + ')} → No Reaction`,
    products: [],
    effects: ['No visible change']
  };
}
