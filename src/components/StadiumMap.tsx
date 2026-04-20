'use client';

import React, { useState, useCallback } from 'react';
import { StadiumMapData, POI, StandSection, POICategory } from '@/types/map';
import { Route } from '@/types/route';
import { markerColor } from '@/lib/poiUtils';
import RouteOverlay from '@/components/RouteOverlay';

// ─── Geometry helpers ─────────────────────────────────────────
function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

// ─── Pitch ───────────────────────────────────────────────────
function Pitch({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g id="pitch-group">
      <ellipse cx={cx} cy={cy} rx={70} ry={60} fill="#4ade80" opacity={0.35} />
      <ellipse cx={cx} cy={cy} rx={40} ry={33} fill="#22c55e" opacity={0.5} />
      <ellipse cx={cx} cy={cy} rx={70} ry={60}
        fill="none" stroke="#16a34a" strokeWidth={0.8} strokeDasharray="6 4" opacity={0.6} />
      <rect x={cx - 5} y={cy - 26} width={10} height={52} rx={2} fill="#a3e635" opacity={0.8} />
      <line x1={cx - 9} y1={cy - 16} x2={cx + 9} y2={cy - 16}
        stroke="white" strokeWidth={0.8} opacity={0.9} />
      <line x1={cx - 9} y1={cy + 16} x2={cx + 9} y2={cy + 16}
        stroke="white" strokeWidth={0.8} opacity={0.9} />
      <circle cx={cx} cy={cy - 17} r={1.5} fill="white" opacity={0.9} />
      <circle cx={cx} cy={cy + 17} r={1.5} fill="white" opacity={0.9} />
      <circle cx={cx} cy={cy} r={3} fill="white" opacity={0.5} />
      <text x={cx} y={cy + 2} fill="white" fontSize={6} fontWeight="700"
        textAnchor="middle" dominantBaseline="middle" opacity={0.7} letterSpacing={2}>
        PITCH
      </text>
    </g>
  );
}

// ─── Stand section ────────────────────────────────────────────
interface StandProps {
  stand: StandSection;
  isActive: boolean;
  onClick: () => void;
}

function Stand({ stand, isActive, onClick }: StandProps) {
  const [hovered, setHovered] = useState(false);
  return (
    <g
      id={stand.id}
      style={{ cursor: 'pointer' }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <path
        d={stand.path}
        fill={stand.color}
        opacity={isActive ? 1 : hovered ? 0.85 : 0.72}
        stroke={isActive ? '#ffffff' : hovered ? '#ffffff' : 'rgba(255,255,255,0.25)'}
        strokeWidth={isActive ? 2.5 : hovered ? 1.5 : 0.8}
        style={{ transition: 'opacity 0.2s, stroke-width 0.2s' }}
      />
      <text
        x={stand.labelCoords.x}
        y={stand.labelCoords.y}
        fill="white"
        fontSize={9.5}
        fontWeight="700"
        textAnchor="middle"
        dominantBaseline="middle"
        opacity={isActive ? 1 : 0.85}
        style={{ pointerEvents: 'none', letterSpacing: 0.5 }}
      >
        {stand.label.replace(' Stand', '')}
      </text>
    </g>
  );
}

// ─── Gate marker ──────────────────────────────────────────────
interface GateMarkerProps {
  poi: POI;
  isSelected: boolean;
  isRouteEndpoint: boolean;
  onClick: (poi: POI) => void;
}

function GateMarker({ poi, isSelected, isRouteEndpoint, onClick }: GateMarkerProps) {
  const { x, y } = poi.coordinates;
  const [hovered, setHovered] = useState(false);
  const size = 10;

  return (
    <g
      id={poi.id}
      style={{ cursor: 'pointer' }}
      onClick={() => onClick(poi)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {(isSelected || isRouteEndpoint) && (
        <circle cx={x} cy={y} r={18}
          fill="none" stroke="#f97316" strokeWidth={2} opacity={0.4}>
          <animate attributeName="r" from="14" to="22" dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" from="0.6" to="0" dur="1.5s" repeatCount="indefinite" />
        </circle>
      )}
      <circle cx={x + 1} cy={y + 1} r={size + 2} fill="rgba(0,0,0,0.15)" />
      <rect
        x={x - size} y={y - size}
        width={size * 2} height={size * 2}
        rx={2}
        fill={isSelected || isRouteEndpoint ? '#f97316' : hovered ? '#fb923c' : '#ffffff'}
        stroke={isSelected || isRouteEndpoint ? '#ffffff' : '#f97316'}
        strokeWidth={isSelected || isRouteEndpoint ? 2 : 1.5}
        transform={`rotate(45, ${x}, ${y})`}
        style={{ transition: 'fill 0.2s' }}
      />
      <text x={x} y={y + 1} fill={isSelected || isRouteEndpoint ? '#ffffff' : '#f97316'}
        fontSize={8} fontWeight="800" textAnchor="middle" dominantBaseline="middle"
        style={{ pointerEvents: 'none' }}>
        {poi.label.replace('Gate ', '')}
      </text>
      {(hovered || isSelected) && (
        <text x={x} y={y + 18} fill="#1e293b" fontSize={8} fontWeight="600"
          textAnchor="middle" dominantBaseline="middle"
          style={{ pointerEvents: 'none' }}>
          {poi.label}
        </text>
      )}
    </g>
  );
}

// ─── Generic POI marker ───────────────────────────────────────
interface POIMarkerProps {
  poi: POI;
  isSelected: boolean;
  isRouteEndpoint: boolean;
  onClick: (poi: POI) => void;
}

function POIMarker({ poi, isSelected, isRouteEndpoint, onClick }: POIMarkerProps) {
  const { x, y } = poi.coordinates;
  const [hovered, setHovered] = useState(false);
  const color = markerColor(poi.category);
  const r = 7.5;
  const active = isSelected || isRouteEndpoint;

  const emoji =
    poi.category === 'washroom' ? '🚻'
    : poi.category === 'food' ? '🍽'
    : poi.category === 'exit' ? '↑'
    : poi.category === 'helpdesk' ? '💬'
    : '📍';

  return (
    <g
      id={poi.id}
      style={{ cursor: 'pointer' }}
      onClick={() => onClick(poi)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {active && (
        <circle cx={x} cy={y} r={r + 8}
          fill="none" stroke={color} strokeWidth={2} opacity={0.5}>
          <animate attributeName="r" from={r + 4} to={r + 14} dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" from="0.6" to="0" dur="1.5s" repeatCount="indefinite" />
        </circle>
      )}
      <circle cx={x + 0.5} cy={y + 0.5} r={r + 1.5} fill="rgba(0,0,0,0.12)" />
      <circle
        cx={x} cy={y} r={r}
        fill={active || hovered ? color : 'white'}
        stroke={color}
        strokeWidth={active ? 2.5 : 1.8}
        style={{ transition: 'fill 0.18s' }}
      />
      <text x={x} y={y + 0.5} fontSize={poi.category === 'exit' ? 9 : 7}
        textAnchor="middle" dominantBaseline="middle"
        fill={active || hovered ? 'white' : color}
        fontWeight="900"
        style={{ pointerEvents: 'none', userSelect: 'none' }}>
        {emoji}
      </text>
      {(hovered || active) && (
        <>
          <rect x={x - 32} y={y - 24} width={64} height={14} rx={4} fill="rgba(15,23,42,0.85)" />
          <text x={x} y={y - 17}
            fill="white" fontSize={7} fontWeight="600"
            textAnchor="middle" dominantBaseline="middle"
            style={{ pointerEvents: 'none' }}>
            {poi.label}
          </text>
        </>
      )}
    </g>
  );
}

// ─── Concourse ring guides ────────────────────────────────────
function ConcourseRing({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g id="concourse-ring">
      <circle cx={cx} cy={cy} r={325} fill="none" stroke="#e2e8f0"
        strokeWidth={0.6} strokeDasharray="4 8" opacity={0.6} />
      <circle cx={cx} cy={cy} r={342} fill="none" stroke="#cbd5e1"
        strokeWidth={1} opacity={0.4} />
    </g>
  );
}

// ─── Compass ─────────────────────────────────────────────────
function Compass({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g id="compass" transform={`translate(${cx}, ${cy})`}>
      <circle r={16} fill="white" stroke="#e2e8f0" strokeWidth={1} />
      <polygon points="0,-12 4,4 0,2 -4,4" fill="#ef4444" />
      <polygon points="0,12 4,-4 0,-2 -4,-4" fill="#94a3b8" />
      <text y={1} fill="#1e293b" fontSize={6} fontWeight="800"
        textAnchor="middle" dominantBaseline="middle">N</text>
    </g>
  );
}

// ─── Main StadiumMap ──────────────────────────────────────────
interface StadiumMapProps {
  mapData: StadiumMapData;
  selectedPOI: POI | null;
  activeFilter: POICategory | 'overview';
  searchQuery: string;
  activeRoute: Route | null;
  onSelectPOI: (poi: POI | null) => void;
}

export default function StadiumMap({
  mapData,
  selectedPOI,
  activeFilter,
  searchQuery,
  activeRoute,
  onSelectPOI,
}: StadiumMapProps) {
  const CX = 400;
  const CY = 400;

  // Collect route endpoint IDs for highlighting
  const routeEndpointIds = activeRoute
    ? new Set([activeRoute.from.id, activeRoute.to.id])
    : new Set<string>();

  // Filter visible POIs
  const visiblePOIs = mapData.pois.filter((p) => {
    if (activeFilter !== 'overview' && activeFilter !== 'stand' && p.category !== activeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return p.label.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q);
    }
    return true;
  });

  const handleStandClick = useCallback(
    (stand: StandSection) => {
      const standPOI: POI = {
        id: stand.id,
        label: stand.label,
        category: 'stand',
        coordinates: stand.labelCoords,
        description: `${stand.capacity.toLocaleString()} seat capacity · ${stand.position} facing`,
        servedByGates: mapData.pois
          .filter((p) => p.category === 'gate' && p.leadsToStands?.includes(stand.id))
          .map((p) => p.id),
      };
      onSelectPOI(standPOI);
    },
    [mapData.pois, onSelectPOI]
  );

  const showStands = activeFilter === 'overview' || activeFilter === 'stand';

  return (
    <div className="map-container">
      <svg
        viewBox={mapData.viewBox}
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block' }}
        aria-label="Emerald Arena Stadium Map"
        role="img"
        onClick={(e) => {
          if ((e.target as SVGElement).tagName === 'svg') onSelectPOI(null);
        }}
      >
        {/* ── Defs ── */}
        <defs>
          <radialGradient id="bg-gradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#f1f5f9" />
          </radialGradient>
          <filter id="drop-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.12" />
          </filter>
        </defs>

        {/* ── Background ── */}
        <rect width="800" height="800" fill="url(#bg-gradient)" />
        <circle cx={CX} cy={CY} r={350} fill="#e8edf5" stroke="#d1d9e6" strokeWidth={1} />
        <circle cx={CX} cy={CY} r={342} fill="#dde3ee" />
        <circle cx={CX} cy={CY} r={318} fill="#c8d0e0" opacity={0.4} />
        <ConcourseRing cx={CX} cy={CY} />

        {/* ── Stands ── */}
        <g id="stands" filter="url(#drop-shadow)">
          {showStands
            ? mapData.stands.map((stand) => (
                <Stand
                  key={stand.id}
                  stand={stand}
                  isActive={selectedPOI?.id === stand.id || routeEndpointIds.has(stand.id)}
                  onClick={() => handleStandClick(stand)}
                />
              ))
            : mapData.stands.map((stand) => (
                <path
                  key={stand.id + '-dim'}
                  d={stand.path}
                  fill={stand.color}
                  opacity={0.2}
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth={0.5}
                />
              ))}
        </g>

        {/* ── Outfield / grass ── */}
        <ellipse cx={CX} cy={CY} rx={178} ry={178} fill="#dcfce7" />
        <circle cx={CX} cy={CY} r={182} fill="none" stroke="#bbf7d0" strokeWidth={1.5} />
        <circle cx={CX} cy={CY} r={145} fill="none" stroke="#86efac"
          strokeWidth={1} strokeDasharray="5 8" opacity={0.6} />

        {/* ── Pitch ── */}
        <Pitch cx={CX} cy={CY} />

        {/* ── Route overlay (rendered below marker layer) ── */}
        {activeRoute && <RouteOverlay route={activeRoute} />}

        {/* ── Gate markers ── */}
        {visiblePOIs
          .filter((p) => p.category === 'gate')
          .map((p) => (
            <GateMarker
              key={p.id}
              poi={p}
              isSelected={selectedPOI?.id === p.id}
              isRouteEndpoint={routeEndpointIds.has(p.id)}
              onClick={onSelectPOI}
            />
          ))}

        {/* ── All other POI markers ── */}
        {visiblePOIs
          .filter((p) => p.category !== 'gate' && p.category !== 'stand')
          .map((p) => (
            <POIMarker
              key={p.id}
              poi={p}
              isSelected={selectedPOI?.id === p.id}
              isRouteEndpoint={routeEndpointIds.has(p.id)}
              onClick={onSelectPOI}
            />
          ))}

        {/* ── Compass ── */}
        <Compass cx={730} cy={70} />

        {/* ── Stadium name ── */}
        <text x={CX} y={762} fill="#94a3b8" fontSize={11} fontWeight="600"
          textAnchor="middle" letterSpacing={3} opacity={0.7}>
          EMERALD ARENA · MUMBAI
        </text>
      </svg>
    </div>
  );
}
