'use client';

/**
 * PolymerChain.js
 *
 * Animated polymer chain visualization.
 * Renders a 2D backbone using the freely-jointed chain model
 * with correct bond angles and tacticity configurations.
 *
 * Features:
 *  - Animated step-by-step chain growth (monomer units snap into place)
 *  - Tacticity toggle: isotactic / syndiotactic / atactic
 *  - Flory-Schulz MW distribution sparkline
 *  - Physical properties: Mn, Mw, Ð, end-to-end distance, Rg
 */

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  generateChainPositions, Mn, Mw, dispersity,
  floryDistributionData, rmsEndToEnd, radiusOfGyration, POLYMERS,
} from '../../lib/polymer.js';

const CHAIN_BOND = 34;     // px per backbone bond
const STEP_INTERVAL = 120; // ms between each monomer addition
const SVG_W = 560;
const SVG_H = 260;
const SEED  = 137;

export default function PolymerChain({ polymerKey = 'polyethylene', n = 20, tacticity = 'isotactic', conversion = 0.95 }) {
  const [visibleN, setVisibleN] = useState(1);
  const [isGrowing, setIsGrowing] = useState(false);
  const intervalRef = useRef(null);
  const poly = POLYMERS[polymerKey] ?? POLYMERS.polyethylene;

  // Precompute all chain positions (full n)
  const allPositions = useMemo(
    () => generateChainPositions(n, CHAIN_BOND, tacticity, poly.bondAngle, SEED),
    [n, tacticity, poly.bondAngle]
  );

  // Viewport center offset so chain fits
  const bounds = useMemo(() => {
    const xs = allPositions.map(p => p.x);
    const ys = allPositions.map(p => p.y);
    return {
      minX: Math.min(...xs), maxX: Math.max(...xs),
      minY: Math.min(...ys), maxY: Math.max(...ys),
    };
  }, [allPositions]);

  const scaleX = Math.min(1, (SVG_W - 40) / (bounds.maxX - bounds.minX + 1));
  const scaleY = Math.min(1, (SVG_H - 40) / (bounds.maxY - bounds.minY + 1));
  const scale  = Math.min(scaleX, scaleY, 1);
  const offsetX = SVG_W / 2 - ((bounds.minX + bounds.maxX) / 2) * scale;
  const offsetY = SVG_H / 2 - ((bounds.minY + bounds.maxY) / 2) * scale;

  const toScreen = (p) => ({
    x: p.x * scale + offsetX,
    y: p.y * scale + offsetY,
  });

  // Start / stop chain growth animation
  const startGrowth = useCallback(() => {
    if (isGrowing) return;
    setVisibleN(1);
    setIsGrowing(true);
    let cur = 1;
    intervalRef.current = setInterval(() => {
      cur++;
      setVisibleN(cur);
      if (cur >= n) {
        clearInterval(intervalRef.current);
        setIsGrowing(false);
      }
    }, STEP_INTERVAL);
  }, [isGrowing, n]);

  const resetChain = useCallback(() => {
    clearInterval(intervalRef.current);
    setIsGrowing(false);
    setVisibleN(1);
  }, []);

  useEffect(() => () => clearInterval(intervalRef.current), []);

  // Auto-start on mount / when params change
  useEffect(() => { resetChain(); }, [polymerKey, n, tacticity]);

  // Distribution data for sparkline
  const distData = useMemo(() => floryDistributionData(Math.min(n * 3, 150), conversion), [n, conversion]);
  const maxProb  = Math.max(...distData.map(d => d.prob), 0.001);

  // Physical properties
  const mn  = Mn(poly.monomerMass, conversion).toFixed(0);
  const mw  = Mw(poly.monomerMass, conversion).toFixed(0);
  const D   = dispersity(conversion).toFixed(3);
  const r2  = rmsEndToEnd(n, 0.154).toFixed(2);    // nm
  const rg  = radiusOfGyration(n, 0.154).toFixed(2); // nm

  // Render backbone bonds
  const bonds = [];
  for (let i = 0; i < Math.min(visibleN - 1, allPositions.length - 1); i++) {
    const a = toScreen(allPositions[i]);
    const b = toScreen(allPositions[i + 1]);
    bonds.push(
      <line
        key={`bond-${i}`}
        x1={a.x} y1={a.y} x2={b.x} y2={b.y}
        stroke={poly.color}
        strokeWidth={2.2}
        strokeLinecap="round"
        opacity={0.85}
      />
    );
  }

  // Render repeat-unit circles
  const circles = allPositions.slice(0, visibleN).map((pos, i) => {
    const { x, y } = toScreen(pos);
    const isLast = i === visibleN - 1 && visibleN < n;
    return (
      <g key={`unit-${i}`}>
        {isLast && (
          <circle cx={x} cy={y} r={11}
            fill={poly.glowColor}
            className="chain-grow-pulse"
          />
        )}
        <circle
          cx={x} cy={y} r={7}
          fill={poly.color}
          stroke="rgba(255,255,255,0.15)"
          strokeWidth={1}
          opacity={0.9}
        />
      </g>
    );
  });

  // Chain-end radical / growing end
  const endPos = visibleN > 0 ? toScreen(allPositions[visibleN - 1]) : null;

  return (
    <div className="polymer-chain">
      {/* Chain SVG */}
      <div className="chain-svg-wrapper">
        <div className="chain-header">
          <span className="chain-polymer-name" style={{ color: poly.color }}>
            {poly.name}
          </span>
          <span className="chain-unit-count">
            n = {visibleN}
            {visibleN < n && isGrowing && <span className="chain-growing-dot" />}
          </span>
        </div>

        <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="chain-svg">
          <defs>
            <radialGradient id="chain-glow-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor={poly.color} stopOpacity="0.3" />
              <stop offset="100%" stopColor={poly.color} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Backbone bonds */}
          {bonds}

          {/* Repeat-unit nodes */}
          {circles}

          {/* Active chain end (radical) */}
          {endPos && isGrowing && (
            <g>
              <circle cx={endPos.x} cy={endPos.y} r={13}
                fill="none" stroke="#fbbf24" strokeWidth={1.5}
                opacity={0.7} strokeDasharray="3,3"
                className="chain-radical-ring"
              />
            </g>
          )}

          {/* n=1 label */}
          {visibleN === 1 && (
            <text x={SVG_W/2} y={SVG_H - 16} textAnchor="middle"
              fontSize={12} fill="rgba(92,89,85,0.55)"
              fontFamily="'Inter', sans-serif">
              Click “Grow Chain” to start animation
            </text>
          )}
        </svg>

        {/* Controls */}
        <div className="chain-controls">
          <button className="btn-grow" onClick={startGrowth} disabled={isGrowing} id="btn-grow-chain">
            {isGrowing ? `Growing... (${visibleN}/${n})` : '▶ Grow Chain'}
          </button>
          <button className="btn-reset" onClick={resetChain} id="btn-reset-chain">
            ↺ Reset
          </button>
        </div>
      </div>

      {/* MW Distribution Sparkline */}
      <div className="chain-distribution">
        <div className="dist-title">Flory–Schulz MW Distribution (p = {conversion.toFixed(2)})</div>
        <svg viewBox={`0 0 300 80`} className="dist-svg">
          {distData.map((d, i) => {
            const barH = (d.prob / maxProb) * 65;
            return (
              <rect
                key={d.n}
                x={i * (300 / distData.length)}
                y={75 - barH}
                width={Math.max(1, 300 / distData.length - 0.5)}
                height={barH}
                fill={poly.color}
                opacity={0.7}
              />
            );
          })}
          <text x={0}  y={79} fontSize={8} fill="rgba(92,89,85,0.5)" fontFamily="'Inter', sans-serif">n=1</text>
          <text x={250} y={79} fontSize={8} fill="rgba(92,89,85,0.5)" fontFamily="'Inter', sans-serif">n→∞</text>
        </svg>
      </div>

      {/* Physical properties */}
      <div className="chain-properties">
        <PropItem label="M̄n" value={`${mn} g/mol`} />
        <PropItem label="M̄w" value={`${mw} g/mol`} />
        <PropItem label="Ð (Mw/Mn)" value={D} highlight={parseFloat(D) < 1.5} />
        <PropItem label="⟨r²⟩½" value={`${r2} nm`} />
        <PropItem label="Rg" value={`${rg} nm`} />
        <PropItem label="Tg" value={`${poly.Tg} °C`} />
        <PropItem label="Tm" value={`${poly.Tm} °C`} />
        <PropItem label="Tacticity" value={tacticity.charAt(0).toUpperCase() + tacticity.slice(1)} />
      </div>
    </div>
  );
}

function PropItem({ label, value, highlight }) {
  return (
    <div className={`chain-prop-item ${highlight ? 'chain-prop-item--highlight' : ''}`}>
      <span className="chain-prop-label">{label}</span>
      <span className="chain-prop-value">{value}</span>
    </div>
  );
}
