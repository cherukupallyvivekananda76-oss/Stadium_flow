'use client';

// ───────────────────────────────────────────────────────────────
// components/RoutePanel.tsx
// Right panel rendered when an active route exists
// Shows: from/to summary, walking time, distance, step-by-step directions
// ───────────────────────────────────────────────────────────────

import React from 'react';
import { Route } from '@/types/route';
import { categoryIcon, markerColor } from '@/lib/poiUtils';

interface RoutePanelProps {
  route: Route;
  onClear: () => void;
}

const ROUTE_TYPE_LABELS: Record<string, string> = {
  'gate-to-stand':      'Gate → Stand',
  'stand-to-washroom':  'Stand → Washroom',
  'stand-to-food':      'Stand → Food Stall',
  'stand-to-exit':      'Stand → Exit',
  'custom':             'Route',
};

export default function RoutePanel({ route, onClear }: RoutePanelProps) {
  const fromColor = markerColor(route.from.category);
  const toColor = markerColor(route.to.category);
  const fromIcon = categoryIcon(route.from.category);
  const toIcon = categoryIcon(route.to.category);

  const timeLabel =
    route.walkingTimeMin < 1
      ? '< 1 min'
      : route.walkingTimeMin === 1
      ? '~1 min'
      : `~${route.walkingTimeMin} min`;

  const distLabel =
    route.totalDistanceM < 1000
      ? `${route.totalDistanceM}m`
      : `${(route.totalDistanceM / 1000).toFixed(1)}km`;

  return (
    <aside className="right-panel right-panel--route" id="route-panel">
      {/* ── Header ── */}
      <div className="route-panel-header">
        <div className="route-type-badge">
          {ROUTE_TYPE_LABELS[route.type] ?? 'Route'}
        </div>
        <button
          id="btn-clear-route"
          className="panel-close"
          onClick={onClear}
          aria-label="Clear route"
          title="Clear active route"
        >
          ✕
        </button>
      </div>

      {/* ── From / To ── */}
      <div className="route-endpoints">
        {/* From */}
        <div className="endpoint-row">
          <div className="endpoint-dot" style={{ backgroundColor: fromColor }}>
            <span style={{ fontSize: '0.7rem' }}>{fromIcon}</span>
          </div>
          <div className="endpoint-text">
            <p className="endpoint-label">From</p>
            <p className="endpoint-name">{route.from.label}</p>
          </div>
        </div>

        {/* Connector line */}
        <div className="endpoint-connector">
          <div className="connector-line" />
        </div>

        {/* To */}
        <div className="endpoint-row">
          <div className="endpoint-dot" style={{ backgroundColor: toColor }}>
            <span style={{ fontSize: '0.7rem' }}>{toIcon}</span>
          </div>
          <div className="endpoint-text">
            <p className="endpoint-label">To</p>
            <p className="endpoint-name">{route.to.label}</p>
          </div>
        </div>
      </div>

      {/* ── Summary chips ── */}
      <div className="route-meta">
        <div className="route-meta-chip route-meta-chip--time">
          <span className="meta-icon">⏱</span>
          <div>
            <p className="meta-value">{timeLabel}</p>
            <p className="meta-sub">walking</p>
          </div>
        </div>
        <div className="route-meta-chip route-meta-chip--dist">
          <span className="meta-icon">📏</span>
          <div>
            <p className="meta-value">{distLabel}</p>
            <p className="meta-sub">distance</p>
          </div>
        </div>
        <div className="route-meta-chip route-meta-chip--steps">
          <span className="meta-icon">🗺️</span>
          <div>
            <p className="meta-value">{route.steps.length}</p>
            <p className="meta-sub">steps</p>
          </div>
        </div>
      </div>

      {/* ── Divider ── */}
      <div className="route-section-label">Step-by-step directions</div>

      {/* ── Steps ── */}
      <ol className="route-steps" aria-label="Route directions">
        {route.steps.map((step, idx) => {
          const isLast = idx === route.steps.length - 1;
          return (
            <li key={step.step} className={`route-step ${isLast ? 'route-step--last' : ''}`}>
              <div className="step-left">
                <div className="step-number">{step.step}</div>
                {!isLast && <div className="step-line" />}
              </div>
              <div className="step-body">
                <div className="step-top">
                  <span className="step-icon">{step.icon}</span>
                  <p className="step-instruction">{step.instruction}</p>
                </div>
                {step.detail && (
                  <p className="step-detail">{step.detail}</p>
                )}
                {step.distanceM > 0 && (
                  <p className="step-distance">~{step.distanceM}m</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* ── Clear CTA ── */}
      <div className="route-footer">
        <button
          id="btn-clear-route-bottom"
          className="route-clear-btn"
          onClick={onClear}
        >
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Clear Route
        </button>
      </div>
    </aside>
  );
}
