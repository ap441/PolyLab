'use client';

/**
 * EnergyDiagram.js
 *
 * SVG energy profile (reaction coordinate diagram).
 * Shows: reactants plateau → activation energy hump → products plateau.
 * The curve draws itself (path animation) when a reaction is selected.
 *
 * Literature-sourced ΔH and Ea values from the reaction database.
 */

import { useMemo } from 'react';
import { energyProfilePath } from '../../lib/thermodynamics.js';

const W  = 520;
const H  = 200;
const PX = 42;
const PY = 22;

export default function EnergyDiagram({ reaction, temperature }) {
  const path = useMemo(() => {
    if (!reaction) return null;
    return energyProfilePath({
      width:    W,
      height:   H,
      paddingX: PX,
      paddingY: PY,
      deltaH_kJ: reaction.deltaH,
      Ea_kJ:     reaction.Ea,
    });
  }, [reaction]);

  if (!reaction) {
    return (
      <div className="energy-diagram energy-diagram--empty">
        <span>Energy profile will appear here</span>
      </div>
    );
  }

  const isExo = reaction.deltaH < 0;
  const curveColor = isExo ? '#f97316' : '#60a5fa';

  // Key energy levels for annotation
  const drawH = H - 2 * PY;
  const minE  = Math.min(0, reaction.deltaH);
  const maxE  = reaction.Ea;
  const range = maxE - minE || 1;
  const toY   = (e) => PY + drawH * (1 - (e - minE) / range);

  const y0  = toY(0);             // reactant
  const yTs = toY(reaction.Ea);   // transition state
  const y1  = toY(reaction.deltaH); // product
  const xTs = W / 2;

  // Label positions
  const x0 = PX + 10;
  const x1 = W - PX - 10;

  return (
    <div className="energy-diagram">
      <div className="energy-diagram__title">
        Reaction Energy Profile
        <span className={`energy-tag ${isExo ? 'energy-tag--exo' : 'energy-tag--endo'}`}>
          {isExo ? '▼ Exothermic' : '▲ Endothermic'}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="energy-svg"
        aria-label={`Energy diagram for ${reaction.name}`}
      >
        <defs>
          <linearGradient id="curve-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor={isExo ? '#f97316' : '#60a5fa'} stopOpacity="0.8" />
            <stop offset="50%"  stopColor="#fbbf24" stopOpacity="1" />
            <stop offset="100%" stopColor={isExo ? '#f87171' : '#a78bfa'} stopOpacity="0.8" />
          </linearGradient>
          <filter id="energy-glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Axes */}
        <line x1={PX} y1={PY} x2={PX} y2={H - PY + 6} stroke="rgba(80,60,30,0.18)" strokeWidth={1} />
        <line x1={PX} y1={H - PY} x2={W - PX + 6} y2={H - PY} stroke="rgba(80,60,30,0.18)" strokeWidth={1} />

        {/* Axis labels */}
        <text x={10} y={H / 2} textAnchor="middle" fontSize={9} fill="rgba(92,89,85,0.7)"
          transform={`rotate(-90, 10, ${H/2})`} fontFamily="'Inter', sans-serif">
          Energy (kJ/mol)
        </text>
        <text x={W / 2} y={H - 4} textAnchor="middle" fontSize={9} fill="rgba(92,89,85,0.7)"
          fontFamily="'Inter', sans-serif">
          Reaction Coordinate →
        </text>

        {/* Dashed reference line at reactant level */}
        <line x1={PX} y1={y0} x2={W - PX} y2={y0}
          stroke="rgba(80,60,30,0.1)" strokeWidth={1} strokeDasharray="4,4" />

        {/* Vertical Ea annotation */}
        <line x1={xTs + 16} y1={y0} x2={xTs + 16} y2={yTs}
          stroke="rgba(180,83,9,0.4)" strokeWidth={1} strokeDasharray="3,3" />
        <text x={xTs + 20} y={(y0 + yTs) / 2} fontSize={9} fill="#b45309" fontFamily="'JetBrains Mono', monospace">
          Ea = {reaction.Ea} kJ/mol
        </text>

        {/* Vertical ΔH annotation */}
        <line x1={x1 - 16} y1={y0} x2={x1 - 16} y2={y1}
          stroke={isExo ? 'rgba(180,83,9,0.4)' : 'rgba(29,78,216,0.4)'}
          strokeWidth={1} strokeDasharray="3,3" />
        <text x={x1 - 20} y={(y0 + y1) / 2} fontSize={9}
          fill={isExo ? '#b45309' : '#1d4ed8'}
          textAnchor="end"
          fontFamily="'JetBrains Mono', monospace">
          ΔH={reaction.deltaH} kJ/mol
        </text>

        {/* Energy curve */}
        <path
          d={path}
          fill="none"
          stroke="url(#curve-grad)"
          strokeWidth={2.5}
          strokeLinecap="round"
          filter="url(#energy-glow)"
          className="energy-curve"
        />

        {/* Reactant marker */}
        <circle cx={x0} cy={y0} r={4} fill={curveColor} opacity={0.9} />
        <text x={x0 + 6} y={y0 - 6} fontSize={9} fill="rgba(41,37,36,0.55)"
          fontFamily="'Inter', sans-serif">Reactants</text>

        {/* Transition state marker */}
        <circle cx={xTs} cy={yTs} r={4} fill="#b45309" opacity={0.9}
          className="ts-marker" />
        <text x={xTs} y={yTs - 8} textAnchor="middle" fontSize={9}
          fill="rgba(180,83,9,0.9)" fontFamily="'Inter', sans-serif">
          ‡ TS
        </text>

        {/* Product marker */}
        <circle cx={x1} cy={y1} r={4}
          fill={isExo ? '#b91c1c' : '#6d28d9'} opacity={0.9} />
        <text x={x1 - 6} y={y1 - 6} textAnchor="end" fontSize={9}
          fill="rgba(41,37,36,0.55)" fontFamily="'Inter', sans-serif">
          Products
        </text>
      </svg>
    </div>
  );
}
