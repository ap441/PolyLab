/**
 * geometry.js — 2D molecular geometry utilities
 *
 * VSEPR geometry lookup, atom position computation,
 * and animation math helpers used by the canvas renderer.
 */

// ─── Animation Math ───────────────────────────────────────────────────────────

/** Linear interpolation */
export const lerp = (a, b, t) => a + (b - a) * t;

/** Smooth-step: maps t ∈ [0,1] to a smooth S-curve */
export function smoothstep(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

/** Smooth-step over a range [lo, hi] */
export function smoothstepRange(lo, hi, t) {
  return smoothstep((t - lo) / Math.max(hi - lo, 1e-9));
}

// ─── Line / Bond Math ─────────────────────────────────────────────────────────

/**
 * Unit perpendicular vector to a line from (x1,y1) to (x2,y2).
 * Used to offset double/triple bond lines.
 */
export function perpNormal(x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  return { nx: -dy / len, ny: dx / len };
}

/** Midpoint of two points */
export const midpoint = (x1, y1, x2, y2) => ({ x: (x1 + x2) / 2, y: (y1 + y2) / 2 });

/** Distance between two points */
export const dist = (x1, y1, x2, y2) => Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);

/**
 * Compute the two endpoints of a single bond line, trimmed by atom radii
 * so the line starts/ends at the atom circle edge.
 */
export function bondEndpoints(x1, y1, r1, x2, y2, r2) {
  const d = dist(x1, y1, x2, y2) || 1;
  const ux = (x2 - x1) / d;
  const uy = (y2 - y1) / d;
  return {
    sx: x1 + ux * r1,
    sy: y1 + uy * r1,
    ex: x2 - ux * r2,
    ey: y2 - uy * r2,
  };
}

// ─── VSEPR Geometry ───────────────────────────────────────────────────────────

export const VSEPR_GEOMETRIES = {
  linear:         { bondAngle: 180,   description: 'Linear (sp)' },
  trigonalPlanar: { bondAngle: 120,   description: 'Trigonal Planar (sp²)' },
  bent:           { bondAngle: 104.5, description: 'Bent (2 lone pairs, sp³)' },
  tetrahedral:    { bondAngle: 109.5, description: 'Tetrahedral (sp³)' },
};

/**
 * Determine VSEPR geometry from bond count and lone pair count.
 */
export function getVSEPRGeometry(bondCount, lonePairs = 0) {
  const steric = bondCount + lonePairs;
  if (steric === 2 && lonePairs === 0) return 'linear';
  if (steric === 3 && lonePairs === 0) return 'trigonalPlanar';
  if (steric === 3 && lonePairs === 1) return 'bent';
  if (steric === 4 && lonePairs === 0) return 'tetrahedral';
  if (steric === 2 && lonePairs === 2) return 'bent';
  return 'tetrahedral';
}

/**
 * Compute 2D positions of n atoms bonded to a central atom.
 *
 * @param {number} cx, cy    – center atom position
 * @param {number} n         – number of bonded atoms
 * @param {number} bondLen   – bond length in pixels
 * @param {number} startAngle – initial heading in radians (default: -π/2 = up)
 * @param {string} geometry  – VSEPR geometry key
 * @returns {Array<{x, y}>}
 */
export function placeBondedAtoms(cx, cy, n, bondLen, startAngle = -Math.PI / 2, geometry = 'tetrahedral') {
  let angles = [];

  if (geometry === 'linear') {
    angles = [0, Math.PI];
  } else if (geometry === 'trigonalPlanar') {
    angles = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
  } else if (geometry === 'bent') {
    const half = (104.5 * Math.PI) / 360;
    angles = [-half, half];
  } else {
    // tetrahedral: approximate in 2D as alternating top/bottom
    const a = (109.5 * Math.PI) / 180;
    angles = [-a / 2, a / 2, Math.PI - a / 2, Math.PI + a / 2];
  }

  return angles.slice(0, n).map(a => {
    const θ = a + startAngle;
    return { x: cx + bondLen * Math.cos(θ), y: cy + bondLen * Math.sin(θ) };
  });
}
