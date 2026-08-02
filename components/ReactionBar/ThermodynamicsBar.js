'use client';

/**
 * ThermodynamicsBar.js
 *
 * Live thermodynamic readout panel.
 * Shows: ΔH, ΔG (computed live), ΔS, Ea, temperature slider.
 * Spontaneity indicator updates in real-time as temperature changes.
 */

import { gibbsFreeEnergy, getSpontaneity, getEnthalpyType, equilibriumConstant } from '../../lib/thermodynamics.js';

export default function ThermodynamicsBar({ reaction, temperature, onTemperatureChange }) {
  if (!reaction) {
    return (
      <div className="thermo-bar thermo-bar--empty">
        <span>Select a reaction to see thermodynamics</span>
      </div>
    );
  }

  const deltaG  = gibbsFreeEnergy(reaction.deltaH, reaction.deltaS, temperature);
  const spont   = getSpontaneity(deltaG);
  const enthT   = getEnthalpyType(reaction.deltaH);
  const Keq     = equilibriumConstant(deltaG, temperature);
  const Keq_str = Keq > 1e6 ? '>10⁶' : Keq < 1e-6 ? '<10⁻⁶' : Keq.toExponential(2);

  return (
    <div className="thermo-bar">
      {/* ΔH */}
      <div className="thermo-item">
        <span className="thermo-label">ΔH°</span>
        <span className="thermo-value" style={{ color: enthT.color }}>
          {reaction.deltaH > 0 ? '+' : ''}{reaction.deltaH.toFixed(1)}
          <span className="thermo-unit"> kJ/mol</span>
        </span>
        <span className="thermo-tag" style={{ color: enthT.color }}>{enthT.label}</span>
      </div>

      {/* ΔS */}
      <div className="thermo-item">
        <span className="thermo-label">ΔS°</span>
        <span className="thermo-value">
          {reaction.deltaS > 0 ? '+' : ''}{reaction.deltaS.toFixed(1)}
          <span className="thermo-unit"> J/(mol·K)</span>
        </span>
        <span className="thermo-tag" style={{ color: reaction.deltaS < 0 ? '#94a3b8' : '#4ade80' }}>
          {reaction.deltaS < 0 ? '▼ Entropy' : '▲ Entropy'}
        </span>
      </div>

      {/* ΔG (temperature-dependent) */}
      <div className="thermo-item thermo-item--dg">
        <span className="thermo-label">ΔG</span>
        <span className="thermo-value" style={{ color: deltaG < 0 ? '#4ade80' : '#f87171' }}>
          {deltaG > 0 ? '+' : ''}{deltaG.toFixed(1)}
          <span className="thermo-unit"> kJ/mol</span>
        </span>
        <span className="thermo-tag" style={{ color: spont.color }}>
          {spont.symbol} {spont.label}
        </span>
      </div>

      {/* Ea */}
      <div className="thermo-item">
        <span className="thermo-label">Eₐ</span>
        <span className="thermo-value" style={{ color: '#fbbf24' }}>
          {reaction.Ea.toFixed(1)}
          <span className="thermo-unit"> kJ/mol</span>
        </span>
        <span className="thermo-tag" style={{ color: '#9ca3af' }}>Activation</span>
      </div>

      {/* Keq */}
      <div className="thermo-item">
        <span className="thermo-label">K<sub>eq</sub></span>
        <span className="thermo-value" style={{ color: '#a78bfa' }}>
          {Keq_str}
        </span>
        <span className="thermo-tag" style={{ color: '#9ca3af' }}>at {temperature}°C</span>
      </div>

      {/* Temperature slider */}
      <div className="thermo-temp">
        <div className="thermo-temp__header">
          <span className="thermo-label">Temperature</span>
          <span className="thermo-temp__value">{temperature} °C</span>
        </div>
        <input
          id="temperature-slider"
          type="range"
          min={0}
          max={400}
          step={5}
          value={temperature}
          onChange={(e) => onTemperatureChange(parseInt(e.target.value, 10))}
          className="temp-slider"
          aria-label="Reaction temperature in Celsius"
        />
        <div className="thermo-temp__labels">
          <span>0°C</span>
          <span>200°C</span>
          <span>400°C</span>
        </div>
      </div>
    </div>
  );
}
