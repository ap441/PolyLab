/**
 * reactions.js — Scientific reaction database for PolyLab
 *
 * Each reaction defines:
 *   - Thermodynamic data (ΔH, ΔS, Ea) with literature-sourced values
 *   - Atom scene layout for animation (reactant & product positions)
 *   - Mechanism steps with bond-breaking/forming events
 *
 * Coordinate system: 900 × 420 viewBox.
 * Atoms have `rx,ry` (reactant) and `px,py` (product) positions.
 *
 * Bond changes are tracked as:
 *   reactantBonds – bonds present before reaction
 *   productBonds  – bonds present after reaction
 * The animator fades reactant bonds out and product bonds in.
 */

// ─── Reaction Type Enum ───────────────────────────────────────────────────────
export const REACTION_MODES = { ATOM: 'atom', POLYMER: 'polymer' };

// ─── Helper ───────────────────────────────────────────────────────────────────
const atom  = (symbol, rx, ry, px, py) => ({ symbol, rx, ry, px, py });
const rbond = (from, to, order = 1) => ({ from, to, order, type: 'reactant' });
const pbond = (from, to, order = 1) => ({ from, to, order, type: 'product' });

// ─── Reactions ────────────────────────────────────────────────────────────────
export const REACTIONS = {

  // ── 1. Combustion of Methane ────────────────────────────────────────────────
  combustion: {
    id:          'combustion',
    mode:        REACTION_MODES.ATOM,
    name:        'Combustion of Methane',
    shortName:   'Combustion',
    equation:    'CH₄ + 2O₂ → CO₂ + 2H₂O',
    type:        'Inorganic',
    description: 'Complete combustion of methane in excess oxygen. C-H and O=O bonds break; C=O and O-H bonds form. Highly exothermic — the primary energy release mechanism in natural-gas combustion.',
    accentColor: '#f97316',
    // Thermodynamic data (standard state, 298 K, liquid water product)
    deltaH:  -890.3, // kJ/mol  [NIST WebBook]
    deltaS:  -242.8, // J/(mol·K) — entropy decreases (liquid H₂O product)
    Ea:       502.0, // kJ/mol  activation energy (uncatalyzed)
    mechSteps: [
      'C–H and O=O bonds weaken under thermal activation',
      'Homolytic C–H and O–O bond cleavage produces •CH₃ and •OH radicals',
      'Radical chain reactions: •OH abstracts H from CH₄, O inserts into C–H',
      'C=O double bonds form; H₂O molecules assemble at O radical sites',
    ],
    // Scene atoms: id → {symbol, rx, ry (reactant), px, py (product)}
    atoms: {
      C1:  atom('C',   160, 210,  640, 210),
      H1:  atom('H',   115, 163,  765, 168),
      H2:  atom('H',   205, 163,  815, 168),
      H3:  atom('H',   115, 257,  765, 308),
      H4:  atom('H',   205, 257,  815, 308),
      O1:  atom('O',   315, 148,  582, 210),
      O2:  atom('O',   370, 148,  790, 138),
      O3:  atom('O',   315, 272,  698, 210),
      O4:  atom('O',   370, 272,  790, 282),
    },
    reactantBonds: [
      rbond('C1','H1'), rbond('C1','H2'), rbond('C1','H3'), rbond('C1','H4'),
      rbond('O1','O2', 2), rbond('O3','O4', 2),
    ],
    productBonds: [
      pbond('C1','O1', 2), pbond('C1','O3', 2),   // CO₂
      pbond('O2','H1'),    pbond('O2','H2'),         // H₂O #1
      pbond('O4','H3'),    pbond('O4','H4'),         // H₂O #2
    ],
    // Labels shown near molecule groups in reactant/product state
    reactantLabels: [
      { text: 'CH₄',    x: 160, y: 320 },
      { text: 'O₂',     x: 342, y: 108 },
      { text: 'O₂',     x: 342, y: 330 },
    ],
    productLabels: [
      { text: 'CO₂',   x: 640, y: 310 },
      { text: 'H₂O',   x: 790, y:  85 },
      { text: 'H₂O',   x: 790, y: 330 },
    ],
  },

  // ── 2. Acid-Base Neutralization ─────────────────────────────────────────────
  acidBase: {
    id:          'acidBase',
    mode:        REACTION_MODES.ATOM,
    name:        'Acid-Base Neutralization',
    shortName:   'Neutralization',
    equation:    'HCl + NaOH → NaCl + H₂O',
    type:        'Inorganic',
    description: 'Strong acid–strong base neutralization. The proton (H⁺) transfers from HCl to OH⁻. ΔH is entirely from H⁺ + OH⁻ → H₂O; independent of the specific strong acid/base pair.',
    accentColor: '#4ade80',
    deltaH:   -57.3, // kJ/mol  [standard enthalpy of neutralization]
    deltaS:  -136.4, // J/(mol·K)
    Ea:         2.0, // essentially barrierless in aqueous solution
    mechSteps: [
      'HCl fully dissociates: H⁺(aq) + Cl⁻(aq)',
      'NaOH fully dissociates: Na⁺(aq) + OH⁻(aq)',
      'H⁺ + OH⁻ → H₂O  (proton transfer, net ionic equation)',
      'Na⁺ and Cl⁻ remain as spectator ions → NaCl solution',
    ],
    atoms: {
      H1:  atom('H',   115, 210,  762, 242),
      Cl1: atom('Cl',  188, 210,  658, 192),
      Na1: atom('Na',  308, 210,  598, 192),
      O1:  atom('O',   378, 210,  792, 210),
      H2:  atom('H',   432, 210,  822, 242),
    },
    reactantBonds: [
      rbond('H1','Cl1'),
      rbond('Na1','O1'),
      rbond('O1','H2'),
    ],
    productBonds: [
      pbond('Na1','Cl1'),        // NaCl (ionic)
      pbond('O1','H1'),          // H₂O
      pbond('O1','H2'),
    ],
    reactantLabels: [
      { text: 'HCl',  x: 148, y: 270 },
      { text: 'NaOH', x: 360, y: 270 },
    ],
    productLabels: [
      { text: 'NaCl',  x: 628, y: 260 },
      { text: 'H₂O',  x: 792, y: 290 },
    ],
  },

  // ── 3. Esterification ───────────────────────────────────────────────────────
  esterification: {
    id:          'esterification',
    mode:        REACTION_MODES.ATOM,
    name:        'Fischer Esterification',
    shortName:   'Esterification',
    equation:    'HCOOH + CH₃OH ⇌ HCOOCH₃ + H₂O',
    type:        'Organic',
    description: 'Acid-catalyzed condensation of formic acid and methanol to form methyl formate. The C–O bond of the carboxylic acid breaks; the alcohol oxygen forms a new C–O ester bond. Reversible — equilibrium favors ester with excess alcohol.',
    accentColor: '#a78bfa',
    deltaH:   -20.1, // kJ/mol
    deltaS:   -38.5, // J/(mol·K)
    Ea:        55.0, // kJ/mol  (acid-catalyzed)
    mechSteps: [
      'Acid catalyst protonates the C=O oxygen of carboxylic acid',
      'Alcohol oxygen attacks activated carbonyl carbon (nucleophilic addition)',
      'Tetrahedral intermediate forms: C bonded to two O groups',
      'Proton shuffling: carboxylic OH becomes leaving group (H₂O departs)',
      'Ester C=O restored; methyl formate product forms',
    ],
    atoms: {
      Hc:  atom('H',   100, 210,  480, 210),  // H on formate C
      C1:  atom('C',   160, 210,  540, 210),  // formate C
      O1:  atom('O',   160, 148,  540, 148),  // C=O (preserved)
      O2:  atom('O',   222, 210,  792, 210),  // -OH of acid → water O
      Ha:  atom('H',   278, 210,  762, 248),  // H on carboxylic OH → water H
      Hb:  atom('H',   318, 210,  822, 248),  // H on methanol OH → water H
      O3:  atom('O',   362, 210,  602, 210),  // methanol O → ester linkage O
      C2:  atom('C',   428, 210,  668, 210),  // methanol methyl C
    },
    reactantBonds: [
      rbond('Hc','C1'), rbond('C1','O1', 2), rbond('C1','O2'),
      rbond('O2','Ha'),
      rbond('Hb','O3'), rbond('O3','C2'),
    ],
    productBonds: [
      pbond('Hc','C1'), pbond('C1','O1', 2), pbond('C1','O3'),  // methyl formate
      pbond('O3','C2'),
      pbond('O2','Ha'), pbond('O2','Hb'),                        // water
    ],
    reactantLabels: [
      { text: 'HCOOH',   x: 188, y: 290 },
      { text: 'CH₃OH',   x: 395, y: 290 },
    ],
    productLabels: [
      { text: 'HCOOCH₃', x: 575, y: 290 },
      { text: 'H₂O',     x: 792, y: 290 },
    ],
  },

  // ── 4. SN2 Substitution (Walden Inversion) ──────────────────────────────────
  sn2: {
    id:          'sn2',
    mode:        REACTION_MODES.ATOM,
    name:        'SN2 Nucleophilic Substitution',
    shortName:   'SN2 / Walden',
    equation:    'CH₃Br + OH⁻ → CH₃OH + Br⁻',
    type:        'Organic',
    description: 'Bimolecular nucleophilic substitution. OH⁻ attacks the carbon from the back face (backside attack) while Br⁻ departs from the front. The tetrahedral carbon undergoes Walden inversion — like an umbrella flipping inside-out.',
    accentColor: '#67e8f9',
    deltaH:   -84.1, // kJ/mol
    deltaS:  -113.2, // J/(mol·K)
    Ea:        80.0, // kJ/mol
    mechSteps: [
      'OH⁻ approaches C from the back face (180° to C–Br axis)',
      'Transition state: trigonal bipyramidal — O···C···Br collinear, H atoms in equatorial plane',
      'Walden inversion: H atoms flip from pointing right to pointing left',
      'C–Br bond breaks heterolytically; Br⁻ departs; C–O bond fully forms',
    ],
    atoms: {
      O:    atom('O',   250, 210,  318, 210),
      Hoh:  atom('H',   198, 210,  262, 210),
      H1:   atom('H',   362, 163,  440, 162),
      H2:   atom('H',   342, 210,  460, 210),
      H3:   atom('H',   362, 257,  440, 258),
      C:    atom('C',   408, 210,  408, 210),  // C stays at center
      Br:   atom('Br',  495, 210,  610, 210),
    },
    reactantBonds: [
      rbond('Hoh','O'), // nucleophile (free)
      rbond('C','H1'), rbond('C','H2'), rbond('C','H3'), rbond('C','Br'),
    ],
    productBonds: [
      pbond('O','Hoh'), pbond('C','O'),      // product CH₃OH
      pbond('C','H1'), pbond('C','H2'), pbond('C','H3'),
      // Br is isolated (Br⁻), no bond
    ],
    reactantLabels: [
      { text: 'OH⁻',    x: 224, y: 280 },
      { text: 'CH₃Br',  x: 420, y: 290 },
    ],
    productLabels: [
      { text: 'CH₃OH',  x: 390, y: 290 },
      { text: 'Br⁻',    x: 610, y: 280 },
    ],
  },

  // ── 5. Addition of Br₂ Across a Double Bond ─────────────────────────────────
  addition: {
    id:          'addition',
    mode:        REACTION_MODES.ATOM,
    name:        'Electrophilic Addition (Br₂)',
    shortName:   'Br₂ Addition',
    equation:    'CH₂=CH₂ + Br₂ → BrCH₂-CH₂Br',
    type:        'Organic',
    description: 'Electrophilic addition of bromine across the ethylene π bond. The bromonium ion intermediate ensures anti addition — the two Br atoms add to opposite faces (trans diaxial product).',
    accentColor: '#f87171',
    deltaH:  -119.8, // kJ/mol
    deltaS:  -197.4, // J/(mol·K)
    Ea:        45.0, // kJ/mol
    mechSteps: [
      'Br₂ polarised by electron-rich π bond: Brδ⁺–Brδ⁻',
      'π electrons attack Brδ⁺ → cyclic bromonium ion intermediate forms',
      'Br⁻ attacks from back face (anti addition) → opens the ring',
      '1,2-dibromoethane product: C–C single bond, each C has one Br substituent',
    ],
    atoms: {
      H1:  atom('H',   145, 168,  530, 168),
      H2:  atom('H',   145, 252,  530, 252),
      C1:  atom('C',   178, 210,  568, 210),
      C2:  atom('C',   252, 210,  648, 210),
      H3:  atom('H',   285, 168,  682, 168),
      H4:  atom('H',   285, 252,  682, 252),
      Br1: atom('Br',  388, 210,  498, 210),
      Br2: atom('Br',  452, 210,  718, 210),
    },
    reactantBonds: [
      rbond('C1','H1'), rbond('C1','H2'), rbond('C1','C2', 2),
      rbond('C2','H3'), rbond('C2','H4'),
      rbond('Br1','Br2'),
    ],
    productBonds: [
      pbond('C1','H1'), pbond('C1','H2'), pbond('C1','C2'),
      pbond('C2','H3'), pbond('C2','H4'),
      pbond('C1','Br1'), pbond('C2','Br2'),
    ],
    reactantLabels: [
      { text: 'CH₂=CH₂', x: 212, y: 298 },
      { text: 'Br₂',      x: 420, y: 298 },
    ],
    productLabels: [
      { text: '1,2-Dibromoethane', x: 608, y: 298 },
    ],
  },

  // ── 6. Saponification ────────────────────────────────────────────────────────
  saponification: {
    id:          'saponification',
    mode:        REACTION_MODES.ATOM,
    name:        'Saponification',
    shortName:   'Saponification',
    equation:    'HCOOCH₃ + NaOH → HCOONa + CH₃OH',
    type:        'Organic',
    description: 'Base-catalyzed ester hydrolysis. OH⁻ attacks the ester carbonyl carbon, forming a tetrahedral intermediate. The alkoxide departs, and the carboxylate salt (soap) forms irreversibly. Unlike acid-catalyzed esterification, saponification goes to completion.',
    accentColor: '#fbbf24',
    deltaH:   -56.1, // kJ/mol
    deltaS:   -78.6, // J/(mol·K)
    Ea:        30.0, // kJ/mol
    mechSteps: [
      'OH⁻ (strong nucleophile) attacks electrophilic ester carbonyl C',
      'Tetrahedral alkoxide intermediate forms (sp³ carbon)',
      'C–O bond to methyl group breaks; methoxide (CH₃O⁻) departs',
      'Carboxylate anion (HCOO⁻) formed; Na⁺ balances charge',
      'Methoxide protonated by solvent → methanol (CH₃OH)',
    ],
    atoms: {
      Hc:  atom('H',    90, 210,  478, 210),
      C1:  atom('C',   148, 210,  538, 210),
      O1:  atom('O',   148, 148,  538, 148),
      O2:  atom('O',   208, 210,  598, 210),
      C2:  atom('C',   268, 210,  792, 210),
      Na:  atom('Na',  362, 210,  658, 210),
      O3:  atom('O',   422, 210,  728, 210),
      Hoh: atom('H',   472, 210,  682, 210),
    },
    reactantBonds: [
      rbond('Hc','C1'), rbond('C1','O1', 2), rbond('C1','O2'), rbond('O2','C2'),
      rbond('Na','O3'), rbond('O3','Hoh'),
    ],
    productBonds: [
      pbond('Hc','C1'), pbond('C1','O1', 2), pbond('C1','O2'), pbond('O2','Na'),  // HCOONa
      pbond('C2','O3'), pbond('O3','Hoh'),  // CH₃OH
    ],
    reactantLabels: [
      { text: 'HCOOCH₃', x: 178, y: 290 },
      { text: 'NaOH',    x: 417, y: 290 },
    ],
    productLabels: [
      { text: 'HCOONa',  x: 568, y: 290 },
      { text: 'CH₃OH',   x: 762, y: 290 },
    ],
  },

  // ── 7. Aldol Condensation ────────────────────────────────────────────────────
  aldol: {
    id:          'aldol',
    mode:        REACTION_MODES.ATOM,
    name:        'Aldol Condensation',
    shortName:   'Aldol',
    equation:    '2 CH₃CHO → CH₃CH(OH)CH₂CHO',
    type:        'Organic',
    description: 'Base-catalyzed self-condensation of acetaldehyde. The α-carbon of one molecule (enolate) attacks the carbonyl of a second. A new C–C bond forms. The β-hydroxy aldehyde (aldol) can further dehydrate to form an α,β-unsaturated aldehyde.',
    accentColor: '#818cf8',
    deltaH:   -42.5, // kJ/mol
    deltaS:  -160.8, // J/(mol·K)
    Ea:        65.0, // kJ/mol
    mechSteps: [
      'Base removes α-H from one acetaldehyde → enolate anion',
      'Enolate C nucleophile attacks carbonyl C of second acetaldehyde',
      'Tetrahedral alkoxide intermediate forms at second carbonyl',
      'Protonation of alkoxide by solvent → β-hydroxy aldehyde (aldol product)',
    ],
    // Simplified scene: two acetaldehyde molecules → 3-hydroxybutanal fragment
    atoms: {
      // Aldehyde donor (enolate): CH₃-CHO  (left molecule)
      Cd1: atom('C',   128, 210,  500, 210),  // methyl C (alpha C → forms new C-C)
      Cc1: atom('C',   195, 210,  568, 210),  // carbonyl C of donor
      Od1: atom('O',   195, 148,  568, 148),  // C=O of donor
      Hd1: atom('H',   248, 210,  622, 210),  // aldehyde H of donor

      // Aldehyde acceptor: CH₃-CHO  (right molecule)
      Cc2: atom('C',   368, 210,  638, 210),  // carbonyl C of acceptor → new C-C to Cd1
      Od2: atom('O',   368, 148,  638, 278),  // C=O acceptor → becomes C-OH
      Ha:  atom('H',   422, 210,  698, 210),  // aldehyde H of acceptor
      Cd2: atom('C',   445, 210,  758, 210),  // methyl C of acceptor
    },
    reactantBonds: [
      rbond('Cd1','Cc1'), rbond('Cc1','Od1', 2), rbond('Cc1','Hd1'),
      rbond('Cc2','Od2', 2), rbond('Cc2','Ha'), rbond('Cc2','Cd2'),
    ],
    productBonds: [
      pbond('Cd1','Cc1'), pbond('Cc1','Od1', 2), pbond('Cc1','Hd1'),
      pbond('Cd1','Cc2'),           // NEW C-C bond formed!
      pbond('Cc2','Od2'),           // C=O becomes C-OH (single bond)
      pbond('Cc2','Ha'), pbond('Cc2','Cd2'),
    ],
    reactantLabels: [
      { text: 'CH₃CHO', x: 175, y: 295 },
      { text: 'CH₃CHO', x: 405, y: 295 },
    ],
    productLabels: [
      { text: '3-Hydroxybutanal (Aldol)', x: 628, y: 350 },
    ],
  },

  // ── 8. Free-Radical Polymerization (Polymer mode) ───────────────────────────
  freeRadical: {
    id:          'freeRadical',
    mode:        REACTION_MODES.POLYMER,
    name:        'Free-Radical Polymerization',
    shortName:   'Radical Chain',
    equation:    'n(CH₂=CH₂) → -(CH₂-CH₂)ₙ-',
    type:        'Chain-Growth (Polymer)',
    description: 'Initiation by free radicals (e.g., from peroxide). Each propagation step adds one monomer unit to the chain end. Termination by combination or disproportionation. Produces broad Flory-Schulz MWD (Ð → 2).',
    accentColor: '#63b3ed',
    deltaH:  -100.0, // kJ/mol per monomer unit (ethylene)
    deltaS:  -104.6, // J/(mol·K)
    Ea:       150.0, // kJ/mol (initiation step)
    polymerKey: 'polyethylene',
    mechSteps: [
      'Initiation: I₂ → 2 I•  (radical generation, Ea ≈ 150 kJ/mol)',
      'Propagation: I•–CH₂• + CH₂=CH₂ → chain grows (Ea ≈ 30 kJ/mol)',
      'Each addition step: π bond breaks, new σ C–C bond forms',
      'Termination: chain• + chain• → dead polymer (combination or disproportionation)',
    ],
  },

  // ── 9. Condensation Polymerization (Polymer mode) ───────────────────────────
  condensationPolymer: {
    id:          'condensationPolymer',
    mode:        REACTION_MODES.POLYMER,
    name:        'Condensation Polymerization (Nylon-6,6)',
    shortName:   'Condensation',
    equation:    'n(H₂N–R–NH₂ + HOOC–R′–COOH) → Nylon + n H₂O',
    type:        'Step-Growth (Polymer)',
    description: 'Step-growth polymerization of hexamethylenediamine and adipic acid. Each step forms an amide (peptide) bond and releases water. Requires high conversion (p > 0.99) for high MW. MWD approaches Flory distribution.',
    accentColor: '#4ade80',
    deltaH:   -60.0, // kJ/mol per amide bond
    deltaS:   -80.0, // J/(mol·K)
    Ea:       120.0, // kJ/mol
    polymerKey: 'nylon66',
    mechSteps: [
      'Amine + carboxylic acid → amide bond + H₂O (condensation step)',
      'Initial: dimer, trimer, oligomers form rapidly',
      'Mid-stage: oligomers react with each other',
      'High conversion (p → 0.99+): high MW chains; Ð → 2',
    ],
  },

  // ── 10. Ring-Opening Polymerization (Polymer mode) ──────────────────────────
  ringOpening: {
    id:          'ringOpening',
    mode:        REACTION_MODES.POLYMER,
    name:        'Ring-Opening Polymerization (Nylon-6)',
    shortName:   'Ring-Opening',
    equation:    'n(ε-Caprolactam) → Nylon-6',
    type:        'Chain-Growth (Polymer)',
    description: 'Anionic ring-opening of ε-caprolactam (7-membered lactam ring). Ring strain drives the thermodynamics. Living polymerization — narrow MWD possible (Ð close to 1). Base initiator opens the ring at the amide bond.',
    accentColor: '#f87171',
    deltaH:  -120.0, // kJ/mol per ring opening
    deltaS:  -100.0, // J/(mol·K)
    Ea:       110.0, // kJ/mol
    polymerKey: 'nylon6',
    mechSteps: [
      'Base initiator deprotonates NH of caprolactam → lactam anion',
      'Anion attacks carbonyl C of another caprolactam → ring opens',
      'Chain end is always an active amide anion',
      'Propagation continues — narrow MWD (living character)',
    ],
  },
};

export const REACTION_LIST = Object.values(REACTIONS);
export const ATOM_REACTIONS   = REACTION_LIST.filter(r => r.mode === REACTION_MODES.ATOM);
export const POLYMER_REACTIONS = REACTION_LIST.filter(r => r.mode === REACTION_MODES.POLYMER);
