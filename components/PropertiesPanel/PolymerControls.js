'use client';

/**
 * PolymerControls.js
 *
 * Control panel for polymer chain visualization.
 * Exposes: polymer selector, degree of polymerization slider,
 * tacticity toggle, and conversion (extent of reaction) slider.
 */

import { POLYMERS } from '../../lib/polymer.js';

const POLYMER_KEYS = Object.keys(POLYMERS);
const TACTICITIES  = ['isotactic', 'syndiotactic', 'atactic'];

export default function PolymerControls({ polymerKey, n, tacticity, conversion, onChange }) {
  const poly = POLYMERS[polymerKey] ?? POLYMERS.polyethylene;

  const set = (key, val) => onChange({ polymerKey, n, tacticity, conversion, [key]: val });

  return (
    <div className="polymer-controls">
      <div className="pc-title">Polymer Settings</div>

      {/* Polymer type selector */}
      <div className="pc-section">
        <label className="pc-label" htmlFor="poly-select">Polymer System</label>
        <select
          id="poly-select"
          className="pc-select"
          value={polymerKey}
          onChange={(e) => set('polymerKey', e.target.value)}
        >
          {POLYMER_KEYS.map(k => (
            <option key={k} value={k}>{POLYMERS[k].name}</option>
          ))}
        </select>
        <div className="pc-detail">
          <span className="pc-detail-label">Monomer:</span>
          <span className="pc-detail-value">{poly.monomer}</span>
        </div>
        <div className="pc-detail">
          <span className="pc-detail-label">Type:</span>
          <span className="pc-detail-value">{poly.polymerType}</span>
        </div>
        <div className="pc-detail">
          <span className="pc-detail-label">Repeat unit:</span>
          <code className="pc-detail-value pc-mono">{poly.repeatUnit}</code>
        </div>
      </div>

      {/* Degree of polymerization */}
      <div className="pc-section">
        <label className="pc-label" htmlFor="n-slider">
          Degree of Polymerization (n)
          <span className="pc-value">{n}</span>
        </label>
        <input
          id="n-slider"
          type="range"
          min={4}
          max={80}
          step={2}
          value={n}
          onChange={(e) => set('n', parseInt(e.target.value, 10))}
          className="pc-slider"
          aria-label="Degree of polymerization"
        />
        <div className="pc-slider-labels">
          <span>Short (4)</span>
          <span>Long (80)</span>
        </div>
      </div>

      {/* Conversion slider */}
      <div className="pc-section">
        <label className="pc-label" htmlFor="conv-slider">
          Conversion, p
          <span className="pc-value">{(conversion * 100).toFixed(0)}%</span>
        </label>
        <input
          id="conv-slider"
          type="range"
          min={50}
          max={99}
          step={1}
          value={Math.round(conversion * 100)}
          onChange={(e) => set('conversion', parseInt(e.target.value, 10) / 100)}
          className="pc-slider"
          aria-label="Extent of reaction (conversion)"
        />
        <div className="pc-slider-labels">
          <span>50%</span>
          <span>Ð → 2 at 99%</span>
        </div>
      </div>

      {/* Tacticity toggle */}
      <div className="pc-section">
        <div className="pc-label">Tacticity</div>
        <div className="pc-tacticity" role="group" aria-label="Tacticity selector">
          {TACTICITIES.map(t => (
            <button
              key={t}
              id={`tac-${t}`}
              className={`pc-tac-btn ${tacticity === t ? 'pc-tac-btn--active' : ''}`}
              onClick={() => set('tacticity', t)}
              style={{ '--tac-color': poly.color }}
              aria-pressed={tacticity === t}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div className="pc-tac-desc">
          {tacticity === 'isotactic'   && 'All substituents on same side of backbone'}
          {tacticity === 'syndiotactic' && 'Substituents alternate sides (regular)'}
          {tacticity === 'atactic'     && 'Random stereochemistry (amorphous)'}
        </div>
      </div>
    </div>
  );
}
