/**
 * polymer.js — Polymer science calculations for PolyLab
 *
 * Implements:
 *  - Flory–Schulz (most probable) distribution
 *  - Number-average / weight-average molecular weight
 *  - Dispersity (Ð = Mw/Mn)
 *  - Freely-jointed chain with tacticity-aware geometry
 *  - End-to-end distance and radius of gyration
 */

// ─── Flory–Schulz Distribution ───────────────────────────────────────────────

/**
 * P(n) = (1-p)² · p^(n-1)
 * Probability of a chain having degree of polymerization n,
 * given conversion (extent of reaction) p ∈ [0,1).
 */
export function florySchulzP(n, conversion) {
  const p = Math.min(0.9999, Math.max(0, conversion));
  return (1 - p) ** 2 * p ** (n - 1);
}

/** Number-average degree of polymerization: X̄n = 1 / (1−p) */
export function Xn(conversion) {
  return 1 / (1 - Math.min(0.9999, Math.max(0, conversion)));
}

/** Number-average molecular weight: M̄n = M₀ / (1−p) */
export function Mn(monomerMass, conversion) {
  return monomerMass * Xn(conversion);
}

/** Weight-average molecular weight: M̄w = M₀(1+p) / (1−p) */
export function Mw(monomerMass, conversion) {
  const p = Math.min(0.9999, Math.max(0, conversion));
  return monomerMass * (1 + p) / (1 - p);
}

/** Dispersity Ð = Mw / Mn = (1 + p) → approaches 2 as p → 1 */
export function dispersity(conversion) {
  return 1 + Math.min(0.9999, Math.max(0, conversion));
}

/**
 * Generate Flory distribution data for chart rendering.
 * Returns {n, prob} pairs up to maxN.
 */
export function floryDistributionData(maxN, conversion) {
  return Array.from({ length: maxN }, (_, i) => ({
    n:    i + 1,
    prob: florySchulzP(i + 1, conversion),
  }));
}

// ─── Chain Geometry ───────────────────────────────────────────────────────────

/**
 * Generate 2D backbone positions for a polymer chain using
 * the freely-jointed chain model with bond angle constraints.
 *
 * @param {number} n           – degree of polymerization (number of repeat units)
 * @param {number} bondLen     – bond length in display units (px)
 * @param {string} tacticity   – 'isotactic' | 'syndiotactic' | 'atactic'
 * @param {number} bondAngle   – backbone bond angle in degrees (default 109.5° for C-C sp³)
 * @param {number} seed        – seed for atactic randomness (use constant for stable render)
 * @returns {Array<{x, y, unit}>}
 */
export function generateChainPositions(n, bondLen = 36, tacticity = 'isotactic', bondAngle = 109.5, seed = 42) {
  const supplementary = Math.PI - (bondAngle * Math.PI) / 180; // turn angle at each bond
  const positions = [{ x: 0, y: 0, unit: 0 }];
  let dir = 0; // heading in radians

  // Simple LCG for reproducible atactic chains
  let rng = seed;
  const rand = () => { rng = (rng * 1664525 + 1013904223) & 0xffffffff; return (rng >>> 1) / 0x7fffffff; };

  for (let i = 1; i < n; i++) {
    let sign;
    if (tacticity === 'isotactic') {
      sign = i % 2 === 0 ? 1 : -1;
    } else if (tacticity === 'syndiotactic') {
      sign = 1;
    } else {
      // atactic: random stereocenters
      sign = rand() < 0.5 ? 1 : -1;
    }
    dir += sign * supplementary;
    const prev = positions[i - 1];
    positions.push({
      x:    prev.x + bondLen * Math.cos(dir),
      y:    prev.y + bondLen * Math.sin(dir),
      unit: i,
    });
  }
  return positions;
}

// ─── Chain Physical Properties ────────────────────────────────────────────────

/** Root-mean-square end-to-end distance: ⟨r²⟩^½ = l√n (freely jointed chain) */
export function rmsEndToEnd(n, bondLen_nm = 0.154) {
  return bondLen_nm * Math.sqrt(n);
}

/** Radius of gyration: Rg = l√(n/6) */
export function radiusOfGyration(n, bondLen_nm = 0.154) {
  return bondLen_nm * Math.sqrt(n / 6);
}

// ─── Polymer Catalog ──────────────────────────────────────────────────────────

export const POLYMERS = {
  polyethylene: {
    name:          'Polyethylene (PE)',
    monomer:       'Ethylene (CH₂=CH₂)',
    monomerFormula:'C₂H₄',
    monomerMass:   28.05,
    repeatUnit:    '—CH₂—CH₂—',
    polymerType:   'Addition (Free-Radical)',
    bondAngle:     109.5,
    Tg:            -120, // °C, glass transition
    Tm:            137,  // °C, melting point (HDPE)
    color:         '#63b3ed',
    glowColor:     'rgba(99,179,237,0.4)',
  },
  polypropylene: {
    name:          'Polypropylene (PP)',
    monomer:       'Propylene (CH₂=CH-CH₃)',
    monomerFormula:'C₃H₆',
    monomerMass:   42.08,
    repeatUnit:    '—CH₂—CH(CH₃)—',
    polymerType:   'Addition (Ziegler-Natta)',
    bondAngle:     109.5,
    Tg:            -10,
    Tm:            165,
    color:         '#a78bfa',
    glowColor:     'rgba(167,139,250,0.4)',
  },
  nylon66: {
    name:          'Nylon-6,6',
    monomer:       'Hexamethylenediamine + Adipic Acid',
    monomerFormula:'C₆H₁₆N₂ + C₆H₁₀O₄',
    monomerMass:   226.32,
    repeatUnit:    '—NH(CH₂)₆NH—CO(CH₂)₄CO—',
    polymerType:   'Condensation (Step-Growth)',
    bondAngle:     115.0,
    Tg:            50,
    Tm:            265,
    color:         '#4ade80',
    glowColor:     'rgba(74,222,128,0.4)',
  },
  pet: {
    name:          'Polyethylene Terephthalate (PET)',
    monomer:       'Ethylene Glycol + Terephthalic Acid',
    monomerFormula:'C₂H₆O₂ + C₈H₆O₄',
    monomerMass:   192.17,
    repeatUnit:    '—O-CH₂CH₂-O-CO-C₆H₄-CO—',
    polymerType:   'Condensation (Step-Growth)',
    bondAngle:     120.0,
    Tg:            75,
    Tm:            260,
    color:         '#fbbf24',
    glowColor:     'rgba(251,191,36,0.4)',
  },
  nylon6: {
    name:          'Nylon-6',
    monomer:       'ε-Caprolactam',
    monomerFormula:'C₆H₁₁NO',
    monomerMass:   113.16,
    repeatUnit:    '—NH(CH₂)₅CO—',
    polymerType:   'Ring-Opening (Anionic)',
    bondAngle:     112.0,
    Tg:            50,
    Tm:            220,
    color:         '#f87171',
    glowColor:     'rgba(248,113,113,0.4)',
  },
};
