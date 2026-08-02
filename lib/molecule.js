/**
 * molecule.js — Molecule graph data structure
 * Manages a collection of atoms and bonds as an adjacency-style graph.
 */

let _nextId = 1;
const uid = () => `atom_${_nextId++}`;

/**
 * Create a new empty molecule state object.
 * This is a plain-data structure (no class) to work well with React state.
 */
export function createMolecule() {
  return { atoms: [], bonds: [] };
}

/**
 * Add an atom to the molecule.
 * @param {object} mol  - current molecule state
 * @param {string} symbol - element symbol e.g. 'C'
 * @param {number} x    - canvas x position
 * @param {number} y    - canvas y position
 * @returns {object} new molecule state (immutable update)
 */
export function addAtom(mol, symbol, x, y) {
  const atom = { id: uid(), symbol, x, y, vx: 0, vy: 0 };
  return { ...mol, atoms: [...mol.atoms, atom] };
}

/**
 * Remove an atom and all its bonds.
 */
export function removeAtom(mol, atomId) {
  return {
    atoms: mol.atoms.filter(a => a.id !== atomId),
    bonds: mol.bonds.filter(b => b.from !== atomId && b.to !== atomId),
  };
}

/**
 * Add a bond between two atoms. Defaults to order 1 (single bond).
 * If a bond already exists, cycles its order: 1 → 2 → 3 → remove.
 */
export function toggleBond(mol, fromId, toId) {
  const existing = mol.bonds.find(
    b => (b.from === fromId && b.to === toId) || (b.from === toId && b.to === fromId)
  );
  if (!existing) {
    return { ...mol, bonds: [...mol.bonds, { id: uid(), from: fromId, to: toId, order: 1 }] };
  }
  if (existing.order >= 3) {
    return { ...mol, bonds: mol.bonds.filter(b => b.id !== existing.id) };
  }
  return {
    ...mol,
    bonds: mol.bonds.map(b => b.id === existing.id ? { ...b, order: b.order + 1 } : b),
  };
}

/**
 * Move an atom to a new position.
 */
export function moveAtom(mol, atomId, x, y) {
  return {
    ...mol,
    atoms: mol.atoms.map(a => a.id === atomId ? { ...a, x, y } : a),
  };
}

/**
 * Get all bond partners for a given atom id.
 */
export function getBondedAtoms(mol, atomId) {
  return mol.bonds
    .filter(b => b.from === atomId || b.to === atomId)
    .map(b => b.from === atomId ? b.to : b.from);
}
