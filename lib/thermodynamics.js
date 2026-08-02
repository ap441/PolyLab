/**
 * thermodynamics.js — Thermodynamic calculations for PolyLab
 *
 * All enthalpy (ΔH) values in kJ/mol
 * All entropy (ΔS) values in J/(mol·K)
 * Temperature in °C unless noted.
 */

const R_kJ = 8.314e-3; // Gas constant in kJ/(mol·K)

// ─── Core Thermodynamics ─────────────────────────────────────────────────────

/**
 * Gibbs Free Energy: ΔG = ΔH - TΔS
 * @param {number} deltaH  – kJ/mol
 * @param {number} deltaS  – J/(mol·K)
 * @param {number} T_c     – temperature in °C
 * @returns {number} ΔG in kJ/mol
 */
export function gibbsFreeEnergy(deltaH, deltaS, T_c) {
  const T_K = T_c + 273.15;
  return deltaH - T_K * (deltaS / 1000);
}

/**
 * Arrhenius rate constant: k = A·exp(−Ea / RT)
 * @param {number} A      – pre-exponential factor (s⁻¹)
 * @param {number} Ea_kJ  – activation energy in kJ/mol
 * @param {number} T_c    – temperature in °C
 * @returns {number} relative rate constant
 */
export function arrheniusRate(A, Ea_kJ, T_c) {
  const T_K = T_c + 273.15;
  const exponent = -Ea_kJ / (R_kJ * T_K);
  return A * Math.exp(Math.max(-50, exponent));
}

/**
 * Equilibrium constant from Gibbs energy: K = exp(−ΔG / RT)
 * @param {number} deltaG_kJ
 * @param {number} T_c
 * @returns {number}
 */
export function equilibriumConstant(deltaG_kJ, T_c) {
  const T_K = T_c + 273.15;
  const exp = -deltaG_kJ / (R_kJ * T_K);
  return Math.exp(Math.max(-50, Math.min(50, exp)));
}

/**
 * Determine reaction spontaneity from ΔG.
 */
export function getSpontaneity(deltaG_kJ) {
  if (deltaG_kJ < -1)  return { label: 'Spontaneous',      color: '#4ade80', symbol: '✓', detail: 'Forward reaction is favored' };
  if (deltaG_kJ > 1)   return { label: 'Non-spontaneous',  color: '#f87171', symbol: '✗', detail: 'Reverse reaction is favored' };
  return                       { label: 'At Equilibrium',   color: '#fbbf24', symbol: '⇌', detail: 'ΔG ≈ 0, system at equilibrium' };
}

/**
 * Enthalpy sign descriptor.
 */
export function getEnthalpyType(deltaH_kJ) {
  return deltaH_kJ < 0
    ? { label: 'Exothermic', color: '#f97316', detail: 'Heat is released to surroundings' }
    : { label: 'Endothermic', color: '#60a5fa', detail: 'Heat is absorbed from surroundings' };
}

// ─── Energy Diagram Path Generation ──────────────────────────────────────────

/**
 * Generate SVG path data for a reaction energy profile (cubic-bezier curve).
 * Uses a symmetric Gaussian-like hump for the activation energy barrier.
 *
 * @param {object} opts
 * @param {number} opts.width       – SVG width
 * @param {number} opts.height      – SVG height
 * @param {number} opts.paddingX    – horizontal padding
 * @param {number} opts.paddingY    – vertical padding
 * @param {number} opts.deltaH_kJ  – kJ/mol (negative = exothermic)
 * @param {number} opts.Ea_kJ      – activation energy kJ/mol (≥ 0)
 * @returns {string} SVG path d attribute
 */
export function energyProfilePath({ width, height, paddingX, paddingY, deltaH_kJ, Ea_kJ }) {
  const drawH   = height - 2 * paddingY;
  const drawW   = width  - 2 * paddingX;

  // Energy range to fit in the drawing area
  const minE = Math.min(0, deltaH_kJ);
  const maxE = Ea_kJ;
  const range = maxE - minE || 1;

  // Map energy → y (invert: higher energy = lower y value)
  const toY = (e) => paddingY + drawH * (1 - (e - minE) / range);

  // Key points on the path:
  const x0   = paddingX;                // start (reactants)
  const x_ts = paddingX + drawW * 0.5;  // transition state
  const x1   = paddingX + drawW;        // end (products)

  const y0   = toY(0);          // reactant energy = 0 reference
  const y_ts = toY(Ea_kJ);      // transition state energy
  const y1   = toY(deltaH_kJ);  // product energy

  // Control points for smooth cubic Bezier
  const cp1x = paddingX + drawW * 0.25;
  const cp2x = paddingX + drawW * 0.45;
  const cp3x = paddingX + drawW * 0.55;
  const cp4x = paddingX + drawW * 0.75;

  return [
    `M ${x0},${y0}`,
    `C ${cp1x},${y0} ${cp2x},${y_ts} ${x_ts},${y_ts}`,
    `C ${cp3x},${y_ts} ${cp4x},${y1} ${x1},${y1}`,
  ].join(' ');
}
