'use client';

/**
 * ReactionSelector.js
 *
 * Horizontal scrollable card strip showing all 10 reactions.
 * Each card shows: name, equation, ΔH badge, reaction type badge.
 * Clicking a card selects the reaction.
 */

import { REACTION_LIST, REACTION_MODES } from '../../lib/reactions.js';

export default function ReactionSelector({ activeReactionId, onSelect }) {
  return (
    <div className="reaction-selector" role="listbox" aria-label="Reaction selector">
      {REACTION_LIST.map((rxn) => {
        const isActive  = rxn.id === activeReactionId;
        const isExo     = rxn.deltaH < 0;
        const isPolymer = rxn.mode === REACTION_MODES.POLYMER;

        return (
          <button
            key={rxn.id}
            id={`rxn-card-${rxn.id}`}
            className={`rxn-card ${isActive ? 'rxn-card--active' : ''}`}
            style={{ '--rxn-color': rxn.accentColor }}
            onClick={() => onSelect(rxn.id)}
            role="option"
            aria-selected={isActive}
          >
            {/* Color accent bar */}
            <div className="rxn-card__bar" />

            {/* Type badge */}
            <div className="rxn-card__badges">
              <span className="badge badge--type">
                {isPolymer ? '🔗 Polymer' : '⚗️ Organic'}
              </span>
              <span className={`badge ${isExo ? 'badge--exo' : 'badge--endo'}`}>
                {isExo ? `▼ ${rxn.deltaH.toFixed(1)}` : `▲ +${Math.abs(rxn.deltaH).toFixed(1)}`} kJ
              </span>
            </div>

            {/* Reaction name */}
            <div className="rxn-card__name">{rxn.shortName}</div>

            {/* Equation */}
            <div className="rxn-card__equation">{rxn.equation}</div>
          </button>
        );
      })}
    </div>
  );
}
