'use client';

/**
 * MoleculeCanvas.js
 *
 * SVG-based molecule renderer and reaction animator.
 * Renders atoms (CPK-colored circles), bonds (single/double/triple lines),
 * and animates atom positions + bond opacity during reactions.
 *
 * Animation uses requestAnimationFrame with smoothstep easing.
 * Bond changes:
 *   - Reactant bonds fade out during t ∈ [0.25, 0.55]
 *   - Product bonds fade in during t ∈ [0.45, 0.75]
 *   - Flash/energy spike at t = 0.5
 */

import { useRef, useEffect, useState, useCallback } from 'react';
import { ELEMENTS } from '../../lib/elements.js';
import { lerp, smoothstepRange, perpNormal, bondEndpoints } from '../../lib/geometry.js';

const VIEWBOX_W = 900;
const VIEWBOX_H = 420;
const ANIM_DURATION_MS = 3200;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function atomColor(symbol) {
  return ELEMENTS[symbol]?.color ?? '#888';
}
function atomTextColor(symbol) {
  return ELEMENTS[symbol]?.textColor ?? '#fff';
}
function atomRadius(symbol) {
  return ELEMENTS[symbol]?.radius ?? 18;
}
function atomGlow(symbol) {
  return ELEMENTS[symbol]?.glow ?? 'rgba(150,150,150,0.4)';
}

/** Interpolate atom position based on animation progress t ∈ [0,1] */
function atomPos(atomData, t) {
  const ease = smoothstepRange(0.1, 0.9, t);
  return {
    x: lerp(atomData.rx, atomData.px, ease),
    y: lerp(atomData.ry, atomData.py, ease),
  };
}

/** Render single bond line, trimmed to atom circle edges */
function BondLine({ x1, y1, r1, x2, y2, r2, order, opacity, color = '#64748b', isBreaking, isForming }) {
  const { sx, sy, ex, ey } = bondEndpoints(x1, y1, r1, x2, y2, r2);
  const { nx, ny } = perpNormal(x1, y1, x2, y2);
  const GAP = 4.5;

  const strokeColor = isBreaking
    ? `rgba(185,28,28,${opacity})`
    : isForming
    ? `rgba(21,128,61,${opacity})`
    : color.replace(')', `,${opacity})`).replace('rgb', 'rgba').replace('rgba(', `rgba(`);

  const strokeOpacity = isBreaking
    ? opacity * (1 - opacity * 0.3)
    : opacity;

  const lineStyle = {
    stroke: isBreaking ? '#b91c1c' : isForming ? '#15803d' : '#475569',
    strokeOpacity,
    strokeLinecap: 'round',
    filter: (isBreaking || isForming) ? `drop-shadow(0 0 2px ${isBreaking ? '#b91c1c' : '#15803d'})` : 'none',
  };

  if (order === 1) {
    return <line x1={sx} y1={sy} x2={ex} y2={ey} strokeWidth={2.2} {...lineStyle} />;
  }
  if (order === 2) {
    return (
      <g>
        <line x1={sx+nx*GAP} y1={sy+ny*GAP} x2={ex+nx*GAP} y2={ey+ny*GAP} strokeWidth={2} {...lineStyle} />
        <line x1={sx-nx*GAP} y1={sy-ny*GAP} x2={ex-nx*GAP} y2={ey-ny*GAP} strokeWidth={2} {...lineStyle} />
      </g>
    );
  }
  if (order === 3) {
    return (
      <g>
        <line x1={sx} y1={sy} x2={ex} y2={ey} strokeWidth={2} {...lineStyle} />
        <line x1={sx+nx*GAP*1.4} y1={sy+ny*GAP*1.4} x2={ex+nx*GAP*1.4} y2={ey+ny*GAP*1.4} strokeWidth={1.6} {...lineStyle} />
        <line x1={sx-nx*GAP*1.4} y1={sy-ny*GAP*1.4} x2={ex-nx*GAP*1.4} y2={ey-ny*GAP*1.4} strokeWidth={1.6} {...lineStyle} />
      </g>
    );
  }
  return null;
}

/** SVG radial gradient defs for each element */
function GradientDefs({ symbols }) {
  const unique = [...new Set(symbols)];
  return (
    <defs>
      <filter id="atom-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <filter id="flash" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      {unique.map(sym => {
        const col = atomColor(sym);
        return (
          <radialGradient key={sym} id={`grad-${sym}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%"   stopColor={col} stopOpacity="1" />
            <stop offset="60%"  stopColor={col} stopOpacity="0.85" />
            <stop offset="100%" stopColor={col} stopOpacity="0.6" />
          </radialGradient>
        );
      })}
      {/* Arrow marker */}
      <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
        <path d="M0,0 L0,6 L8,3 z" fill="#4a5568" />
      </marker>
    </defs>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function MoleculeCanvas({ reaction, animState, onAnimComplete }) {
  const [progress, setProgress] = useState(0);
  const rafRef     = useRef(null);
  const startRef   = useRef(null);
  const flashAlpha = useRef(0);

  // Cancel any running animation
  const cancelAnim = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }, []);

  // Run animation loop
  useEffect(() => {
    if (animState === 'playing') {
      cancelAnim();
      startRef.current = null;
      setProgress(0);

      const step = (ts) => {
        if (!startRef.current) startRef.current = ts;
        const elapsed = ts - startRef.current;
        const t = Math.min(elapsed / ANIM_DURATION_MS, 1);
        setProgress(t);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          onAnimComplete?.();
        }
      };
      rafRef.current = requestAnimationFrame(step);
    } else if (animState === 'idle') {
      cancelAnim();
      setProgress(0);
    } else if (animState === 'complete') {
      cancelAnim();
      setProgress(1);
    }
    return cancelAnim;
  }, [animState, cancelAnim, onAnimComplete]);

  // ── No reaction selected ──────────────────────────────────────────────────
  if (!reaction || reaction.mode !== 'atom') {
    return (
      <div className="canvas-empty">
        <div className="canvas-empty-icon">⚗️</div>
        <p>Select a reaction below to begin</p>
      </div>
    );
  }

  const { atoms, reactantBonds, productBonds, reactantLabels = [], productLabels = [] } = reaction;
  const atomEntries = Object.entries(atoms);
  const symbols     = atomEntries.map(([, a]) => a.symbol);

  // Compute current positions for all atoms
  const positions = Object.fromEntries(
    atomEntries.map(([id, a]) => [id, atomPos(a, progress)])
  );

  // Bond opacity windows
  const reactantOpacity = Math.max(0, 1 - smoothstepRange(0.22, 0.52, progress));
  const productOpacity  = Math.max(0, smoothstepRange(0.48, 0.78, progress));

  // Flash at midpoint
  const flashStrength = Math.max(0, 1 - Math.abs(progress - 0.5) / 0.12) * (animState === 'playing' ? 1 : 0);

  // Reactant label opacity: visible before animation, fade out
  const reactantLabelOpacity = Math.max(0, 1 - smoothstepRange(0, 0.25, progress));
  const productLabelOpacity  = Math.max(0, smoothstepRange(0.75, 1, progress));

  // Arrow midpoint: visible always
  const arrowY = VIEWBOX_H / 2;

  return (
    <div className="canvas-wrapper">
      <svg
        viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
        className="molecule-svg"
        aria-label={`${reaction.name} reaction canvas`}
      >
        <GradientDefs symbols={symbols} />

        {/* Background: transparent so the CSS dot-grid shows through */}

        {/* Reaction arrow in center */}
        <ReactionArrow x={455} y={arrowY} progress={progress} />

        {/* Flash at transition state */}
        {flashStrength > 0.02 && (
          <ellipse
            cx={VIEWBOX_W / 2} cy={VIEWBOX_H / 2}
            rx={120} ry={70}
            fill="rgba(251,191,36,0.06)"
            stroke="#b45309"
            strokeWidth={1.5}
            opacity={flashStrength * 0.7}
            filter="url(#flash)"
          />
        )}

        {/* ── Reactant bonds (fade out) ── */}
        <g opacity={reactantOpacity}>
          {reactantBonds.map((b, i) => {
            const p1 = positions[b.from];
            const p2 = positions[b.to];
            if (!p1 || !p2) return null;
            const r1 = atomRadius(atoms[b.from]?.symbol);
            const r2 = atomRadius(atoms[b.to]?.symbol);
            return (
              <BondLine
                key={`rb-${i}`}
                x1={p1.x} y1={p1.y} r1={r1}
                x2={p2.x} y2={p2.y} r2={r2}
                order={b.order}
                opacity={reactantOpacity}
                isBreaking={progress > 0.2 && progress < 0.7}
              />
            );
          })}
        </g>

        {/* ── Product bonds (fade in) ── */}
        <g opacity={productOpacity}>
          {productBonds.map((b, i) => {
            const p1 = positions[b.from];
            const p2 = positions[b.to];
            if (!p1 || !p2) return null;
            const r1 = atomRadius(atoms[b.from]?.symbol);
            const r2 = atomRadius(atoms[b.to]?.symbol);
            return (
              <BondLine
                key={`pb-${i}`}
                x1={p1.x} y1={p1.y} r1={r1}
                x2={p2.x} y2={p2.y} r2={r2}
                order={b.order}
                opacity={productOpacity}
                isForming={progress > 0.4 && progress < 0.85}
              />
            );
          })}
        </g>

        {/* ── Atoms ── */}
        {atomEntries.map(([id, atomData]) => {
          const { x, y } = positions[id];
          const sym  = atomData.symbol;
          const r    = atomRadius(sym);
          const glow = atomGlow(sym);
          const isMoving = animState === 'playing';

          return (
            <g key={id} transform={`translate(${x},${y})`}>
              {/* Glow halo */}
              {isMoving && (
                <circle r={r + 6} fill={glow} opacity={0.5 + flashStrength * 0.3} />
              )}
              {/* Atom body */}
              <circle
                r={r}
                fill={`url(#grad-${sym})`}
                stroke={isMoving ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.25)'}
                strokeWidth={1.5}
                style={{ filter: isMoving ? 'drop-shadow(0 2px 6px rgba(0,0,0,0.2))' : 'drop-shadow(0 1px 3px rgba(0,0,0,0.15))' }}
              />
              {/* Element label */}
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={sym.length > 1 ? r * 0.72 : r * 0.85}
                fontWeight="700"
                fontFamily="'JetBrains Mono', monospace"
                fill={atomTextColor(sym)}
                style={{ pointerEvents: 'none', userSelect: 'none', textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
              >
                {sym}
              </text>
            </g>
          );
        })}

        {/* ── Molecule labels ── */}
        <g opacity={reactantLabelOpacity}>
          {reactantLabels.map((lbl, i) => (
            <text
              key={`rl-${i}`}
              x={lbl.x} y={lbl.y}
              textAnchor="middle"
              fontSize={12}
              fill="rgba(87,83,78,0.8)"
              fontFamily="'JetBrains Mono', monospace"
              fontStyle="italic"
            >
              {lbl.text}
            </text>
          ))}
        </g>
        <g opacity={productLabelOpacity}>
          {productLabels.map((lbl, i) => (
            <text
              key={`pl-${i}`}
              x={lbl.x} y={lbl.y}
              textAnchor="middle"
              fontSize={12}
              fill="rgba(87,83,78,0.8)"
              fontFamily="'JetBrains Mono', monospace"
              fontStyle="italic"
            >
              {lbl.text}
            </text>
          ))}
        </g>
      </svg>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function CanvasGrid() {
  const lines = [];
  const spacing = 45;
  for (let x = spacing; x < VIEWBOX_W; x += spacing) {
    lines.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={VIEWBOX_H} stroke="rgba(255,255,255,0.025)" strokeWidth={1} />);
  }
  for (let y = spacing; y < VIEWBOX_H; y += spacing) {
    lines.push(<line key={`h${y}`} x1={0} y1={y} x2={VIEWBOX_W} y2={y} stroke="rgba(255,255,255,0.025)" strokeWidth={1} />);
  }
  return <g aria-hidden="true">{lines}</g>;
}

function ReactionArrow({ x, y, progress }) {
  const opacity = 0.25 + progress * 0.55;
  return (
    <g>
      <line
        x1={x - 22} y1={y}
        x2={x + 22} y2={y}
        stroke="#8b7d6b"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={opacity}
      />
      {/* Arrowhead */}
      <polygon
        points={`${x+22},${y} ${x+14},${y-5} ${x+14},${y+5}`}
        fill="#8b7d6b"
        opacity={opacity}
      />
    </g>
  );
}
