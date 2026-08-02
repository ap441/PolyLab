'use client';

/**
 * LabWorkspace.js
 *
 * Top-level interactive lab component.
 * Manages all state via useReducer.
 * Orchestrates: reaction selection, animation control,
 * thermodynamics, polymer visualization, and UI layout.
 */

import { useReducer, useCallback } from 'react';
import { REACTIONS, REACTION_MODES } from '../../lib/reactions.js';
import MoleculeCanvas   from '../Canvas/MoleculeCanvas.js';
import EnergyDiagram    from '../Canvas/EnergyDiagram.js';
import PolymerChain     from '../Canvas/PolymerChain.js';
import ReactionSelector from '../ReactionBar/ReactionSelector.js';
import ThermodynamicsBar from '../ReactionBar/ThermodynamicsBar.js';
import MoleculeInfo     from '../PropertiesPanel/MoleculeInfo.js';
import PolymerControls  from '../PropertiesPanel/PolymerControls.js';

// ─── State ────────────────────────────────────────────────────────────────────

const initialState = {
  activeReactionId: 'combustion',
  animState:        'idle',    // 'idle' | 'playing' | 'complete'
  temperature:      25,        // °C
  polymer: {
    polymerKey:  'polyethylene',
    n:           30,
    tacticity:   'isotactic',
    conversion:  0.95,
  },
};

function reducer(state, action) {
  switch (action.type) {
    case 'SELECT_REACTION':
      return {
        ...state,
        activeReactionId: action.id,
        animState: 'idle',
      };
    case 'PLAY':
      if (state.animState === 'playing') return state;
      return { ...state, animState: 'playing' };
    case 'RESET':
      return { ...state, animState: 'idle' };
    case 'ANIM_COMPLETE':
      return { ...state, animState: 'complete' };
    case 'SET_TEMPERATURE':
      return { ...state, temperature: action.value };
    case 'SET_POLYMER':
      return { ...state, polymer: { ...state.polymer, ...action.polymer } };
    default:
      return state;
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function LabWorkspace() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { activeReactionId, animState, temperature, polymer } = state;

  const reaction   = REACTIONS[activeReactionId];
  const isPolymer  = reaction?.mode === REACTION_MODES.POLYMER;
  const isAtom     = reaction?.mode === REACTION_MODES.ATOM;

  const handleSelectReaction = useCallback((id) => {
    dispatch({ type: 'SELECT_REACTION', id });
  }, []);

  const handlePlay = useCallback(() => {
    dispatch({ type: 'PLAY' });
  }, []);

  const handleReset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const handleAnimComplete = useCallback(() => {
    dispatch({ type: 'ANIM_COMPLETE' });
  }, []);

  const handleTemperature = useCallback((value) => {
    dispatch({ type: 'SET_TEMPERATURE', value });
  }, []);

  const handlePolymerChange = useCallback((newPolymer) => {
    dispatch({ type: 'SET_POLYMER', polymer: newPolymer });
  }, []);

  return (
    <div className="lab-root">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="lab-header">
        <div className="lab-logo">
          <span className="lab-logo__icon">⚗️</span>
          <span className="lab-logo__text">PolyLab</span>
          <span className="lab-logo__sub">Scientific Reaction Simulator</span>
        </div>

        {reaction && (
          <div className="lab-header__reaction">
            <span
              className="lab-header__dot"
              style={{ background: reaction.accentColor }}
            />
            <span className="lab-header__rname">{reaction.name}</span>
            <span className="lab-header__eq">{reaction.equation}</span>
          </div>
        )}

        {/* Play / Reset controls */}
        <div className="lab-controls">
          {isAtom && (
            <>
              <button
                id="btn-play-reaction"
                className={`ctrl-btn ctrl-btn--play ${animState === 'playing' ? 'ctrl-btn--active' : ''}`}
                onClick={handlePlay}
                disabled={animState === 'playing'}
                aria-label="Play reaction animation"
              >
                {animState === 'playing' ? (
                  <><span className="ctrl-btn__spinner" /> Reacting…</>
                ) : animState === 'complete' ? (
                  '✓ Complete'
                ) : (
                  '▶ Play Reaction'
                )}
              </button>
              <button
                id="btn-reset-reaction"
                className="ctrl-btn ctrl-btn--reset"
                onClick={handleReset}
                aria-label="Reset reaction"
              >
                ↺ Reset
              </button>
            </>
          )}
        </div>
      </header>

      {/* ── Thermodynamics bar ─────────────────────────────────────────── */}
      <ThermodynamicsBar
        reaction={reaction}
        temperature={temperature}
        onTemperatureChange={handleTemperature}
      />

      {/* ── Reaction selector strip ─────────────────────────────────────── */}
      <ReactionSelector
        activeReactionId={activeReactionId}
        onSelect={handleSelectReaction}
      />

      {/* ── Main workspace ─────────────────────────────────────────────── */}
      <div className="lab-main">

        {/* Left: Properties / Controls panel */}
        <aside className="lab-sidebar lab-sidebar--left">
          {isAtom && (
            <MoleculeInfo
              reaction={reaction}
              animState={animState}
            />
          )}
          {isPolymer && (
            <PolymerControls
              {...polymer}
              onChange={handlePolymerChange}
            />
          )}
        </aside>

        {/* Center: Canvas */}
        <section className="lab-canvas-area">
          {isAtom && (
            <MoleculeCanvas
              reaction={reaction}
              animState={animState}
              onAnimComplete={handleAnimComplete}
            />
          )}
          {isPolymer && (
            <PolymerChain
              polymerKey={polymer.polymerKey}
              n={polymer.n}
              tacticity={polymer.tacticity}
              conversion={polymer.conversion}
            />
          )}
        </section>

        {/* Right: Energy diagram + mechanism */}
        <aside className="lab-sidebar lab-sidebar--right">
          <EnergyDiagram
            reaction={reaction}
            temperature={temperature}
          />

          {/* Mechanism summary */}
          {reaction?.mechSteps && (
            <div className="mech-panel">
              <div className="mech-panel__title">Reaction Mechanism</div>
              <ol className="mech-list">
                {reaction.mechSteps.map((step, i) => (
                  <li key={i} className="mech-item">
                    <span className="mech-num">{i + 1}</span>
                    <span className="mech-text">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </aside>
      </div>

      {/* ── Status bar ─────────────────────────────────────────────────── */}
      <footer className="lab-status">
        <span className="lab-status__item">
          T = {temperature}°C
        </span>
        {reaction && (
          <>
            <span className="lab-status__sep">·</span>
            <span className="lab-status__item">
              ΔH = {reaction.deltaH > 0 ? '+' : ''}{reaction.deltaH} kJ/mol
            </span>
            <span className="lab-status__sep">·</span>
            <span className="lab-status__item">
              Ea = {reaction.Ea} kJ/mol
            </span>
            {isPolymer && (
              <>
                <span className="lab-status__sep">·</span>
                <span className="lab-status__item">
                  n = {polymer.n} · p = {(polymer.conversion * 100).toFixed(0)}%
                </span>
              </>
            )}
          </>
        )}
        <span className="lab-status__right">
          PolyLab v0.1.0 · Scientific accuracy mode
        </span>
      </footer>
    </div>
  );
}
