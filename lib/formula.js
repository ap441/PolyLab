/**
 * formula.js — Compute molecular formula and properties from a molecule graph
 */
import { ELEMENTS } from './elements.js';

/**
 * Compute Hill-notation molecular formula (C first, H second, rest alphabetical)
 * @param {object} mol - molecule graph { atoms, bonds }
 * @returns {string} e.g. "C2H6O"
 */
export function getMolecularFormula(mol) {
  const counts = {};
  for (const atom of mol.atoms) {
    counts[atom.symbol] = (counts[atom.symbol] || 0) + 1;
  }
  const order = [
    ...(counts['C'] ? ['C'] : []),
    ...(counts['H'] ? ['H'] : []),
    ...Object.keys(counts).filter(s => s !== 'C' && s !== 'H').sort(),
  ];
  return order.map(s => `${s}${counts[s] > 1 ? counts[s] : ''}`).join('') || '—';
}

/**
 * Compute molecular weight in g/mol
 * @param {object} mol
 * @returns {string} e.g. "46.07"
 */
export function getMolecularWeight(mol) {
  const weight = mol.atoms.reduce((sum, atom) => {
    const el = ELEMENTS[atom.symbol];
    return sum + (el ? el.mass : 0);
  }, 0);
  return weight > 0 ? weight.toFixed(3) : '—';
}

/**
 * Count bonds by order
 * @param {object} mol
 * @returns {{ single: number, double: number, triple: number }}
 */
export function getBondCounts(mol) {
  return mol.bonds.reduce(
    (acc, b) => {
      if (b.order === 1) acc.single++;
      else if (b.order === 2) acc.double++;
      else if (b.order === 3) acc.triple++;
      return acc;
    },
    { single: 0, double: 0, triple: 0 }
  );
}

/**
 * Degree of unsaturation (index of hydrogen deficiency)
 * DoU = (2C + 2 + N - H - X) / 2
 */
export function getDegreeOfUnsaturation(mol) {
  const counts = {};
  for (const a of mol.atoms) counts[a.symbol] = (counts[a.symbol] || 0) + 1;
  const C = counts['C'] || 0;
  const H = counts['H'] || 0;
  const N = counts['N'] || 0;
  const X = (counts['F'] || 0) + (counts['Cl'] || 0) + (counts['Br'] || 0);
  if (C === 0) return '—';
  const dou = (2 * C + 2 + N - H - X) / 2;
  return dou >= 0 ? dou.toFixed(1) : '—';
}

/**
 * Get all computed properties as one object
 */
export function getMoleculeProperties(mol) {
  return {
    formula:             getMolecularFormula(mol),
    weight:              getMolecularWeight(mol),
    atomCount:           mol.atoms.length,
    bondCounts:          getBondCounts(mol),
    degreeOfUnsaturation: getDegreeOfUnsaturation(mol),
  };
}
