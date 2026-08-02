'use client';
import { REAGENTS_3D } from '../../lib/lab3DEngine';

export default function LabHUD({ state, onPour, onClear, onPreset }) {
  const { beakerContents, reactionResult } = state || { beakerContents: [], reactionResult: null };

  const currentTemp = 25 + (reactionResult?.heatEvolved || 0);

  return (
    <div className="lab-hud">
      {/* --- TOP HEADER & PRESETS BAR --- */}
      <div className="lab-hud__header">
        <div className="lab-hud__title-badge">
          <span className="hud-icon">🧪</span>
          <div>
            <h1>3D Virtual Chemistry Bench</h1>
            <p>Click bottles to pour reagents into 3D beaker</p>
          </div>
        </div>

        <div className="lab-hud__presets">
          <span className="preset-label">Quick Reactions:</span>
          <button 
            className="preset-btn"
            onClick={() => onPreset(['HCl', 'NaHCO3'])}
          >
            💨 Acid + Carbonate (CO₂ Gas)
          </button>
          <button 
            className="preset-btn"
            onClick={() => onPreset(['CuSO4', 'NaOH'])}
          >
            💧 CuSO₄ + NaOH (Precipitate)
          </button>
          <button className="hud-btn-clear" onClick={onClear}>
            🗑️ Clear Beaker
          </button>
        </div>
      </div>

      {/* --- REAGENT BENCH SHELF (LEFT OVERLAY) --- */}
      <div className="lab-hud__bench-shelf">
        <h2>Reagent Shelf</h2>
        <p className="shelf-sub">Click bottle or button to pour:</p>

        <div className="shelf-grid">
          {Object.entries(REAGENTS_3D).map(([id, reagent]) => {
            const isAdded = beakerContents.some(c => c.id === id);
            return (
              <div 
                key={id} 
                className={`shelf-card ${isAdded ? 'shelf-card--active' : ''}`}
                onClick={() => onPour(id)}
              >
                <div 
                  className="bottle-swatch" 
                  style={{ backgroundColor: reagent.bottleColor }} 
                />
                <div className="shelf-card__info">
                  <span className="shelf-card__formula">{reagent.formula}</span>
                  <span className="shelf-card__name">{reagent.name}</span>
                </div>
                <button className="shelf-card__pour-btn">Pour +</button>
              </div>
            );
          })}
        </div>
      </div>

      {/* --- OBSERVATION & THERMO PANEL (RIGHT OVERLAY) --- */}
      <div className="lab-hud__results-panel">
        <div className="hud-card">
          <h2>Reaction Observations</h2>
          {reactionResult ? (
            <div className="hud-result-content">
              <div className="rxn-badge-header">
                <span className={`status-tag ${reactionResult.reactionOccurred ? 'status-tag--active' : 'status-tag--idle'}`}>
                  {reactionResult.reactionOccurred ? 'Active Reaction' : 'Solution State'}
                </span>
                <h3>{reactionResult.title}</h3>
              </div>

              <div className="rxn-equation-box">
                <code>{reactionResult.equation}</code>
              </div>

              {/* Live Gauges */}
              <div className="hud-gauges">
                <div className="gauge-item">
                  <span className="gauge-label">Temp:</span>
                  <span className="gauge-value">{currentTemp.toFixed(1)} °C</span>
                </div>
                <div className="gauge-item">
                  <span className="gauge-label">Volume:</span>
                  <span className="gauge-value">{(beakerContents.length * 100)} mL</span>
                </div>
              </div>

              {/* Visual Phenomena Checklist */}
              <div className="phenomena-list">
                <h4>Visual Phenomena Observed:</h4>
                <ul>
                  {reactionResult.observations?.map((obs, idx) => (
                    <li key={idx}>
                      <span className="bullet">●</span> {obs}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p className="hud-empty">Select chemicals from the shelf to begin pouring.</p>
          )}
        </div>
      </div>

      {/* --- BOTTOM INSTRUCTION BANNER --- */}
      <div className="lab-hud__footer">
        <span>💡 <strong>3D Controls:</strong> Left-Click + Drag to rotate view | Right-Click to pan | Scroll to zoom camera</span>
      </div>
    </div>
  );
}
