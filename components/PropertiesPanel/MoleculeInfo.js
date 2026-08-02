'use client';

/**
 * MoleculeInfo.js
 *
 * Properties panel for the selected reaction.
 * Shows: reaction name, equation, mechanism steps,
 * atom/bond counts from the scene, and descriptive text.
 */

import { REACTION_MODES } from '../../lib/reactions.js';
import { ELEMENTS } from '../../lib/elements.js';

export default function MoleculeInfo({ reaction, animState }) {
  if (!reaction) {
    return (
      <div className="mol-info mol-info--empty">
        <div className="mol-info__icon">🧪</div>
        <p>Select a reaction to view properties</p>
      </div>
    );
  }

  const isAtom    = reaction.mode === REACTION_MODES.ATOM;
  const atomCount = isAtom ? Object.keys(reaction.atoms ?? {}).length : null;
  const rBonds    = isAtom ? (reaction.reactantBonds ?? []).length : null;
  const pBonds    = isAtom ? (reaction.productBonds  ?? []).length : null;

  // Unique element summary for atom reactions
  const elementCounts = isAtom
    ? Object.values(reaction.atoms ?? {}).reduce((acc, a) => {
        acc[a.symbol] = (acc[a.symbol] ?? 0) + 1;
        return acc;
      }, {})
    : {};

  return (
    <div className="mol-info">
      {/* Header */}
      <div className="mol-info__header">
        <div
          className="mol-info__accent"
          style={{ background: reaction.accentColor }}
        />
        <div>
          <div className="mol-info__name">{reaction.name}</div>
          <div className="mol-info__type">{reaction.type}</div>
        </div>
      </div>

      {/* Equation */}
      <div className="mol-info__equation">{reaction.equation}</div>

      {/* Description */}
      <p className="mol-info__description">{reaction.description}</p>

      {/* Atom composition (for atom-mode reactions) */}
      {isAtom && Object.keys(elementCounts).length > 0 && (
        <div className="mol-info__section">
          <div className="mol-info__section-title">Atom Inventory</div>
          <div className="element-pills">
            {Object.entries(elementCounts).map(([sym, count]) => {
              const el = ELEMENTS[sym];
              return (
                <div
                  key={sym}
                  className="element-pill"
                  style={{ background: el?.color ?? '#555', color: el?.textColor ?? '#fff' }}
                  title={`${el?.name ?? sym}: ${count} atom${count > 1 ? 's' : ''}`}
                >
                  {sym}
                  {count > 1 && <sup>{count}</sup>}
                </div>
              );
            })}
          </div>
          <div className="mol-stats">
            <StatItem label="Atoms in scene"    value={atomCount} />
            <StatItem label="Reactant bonds"    value={rBonds} />
            <StatItem label="Product bonds"     value={pBonds} />
          </div>
        </div>
      )}

      {/* Mechanism steps */}
      {reaction.mechSteps?.length > 0 && (
        <div className="mol-info__section">
          <div className="mol-info__section-title">Mechanism</div>
          <ol className="mech-steps">
            {reaction.mechSteps.map((step, i) => (
              <li key={i} className="mech-step">
                <span className="mech-step__num">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Animation state indicator */}
      <div className={`anim-status anim-status--${animState}`}>
        {animState === 'idle'     && '○ Ready — click Play to animate'}
        {animState === 'playing'  && '● Reaction in progress...'}
        {animState === 'complete' && '✓ Reaction complete'}
      </div>
    </div>
  );
}

function StatItem({ label, value }) {
  return (
    <div className="mol-stat">
      <span className="mol-stat__label">{label}</span>
      <span className="mol-stat__value">{value}</span>
    </div>
  );
}
