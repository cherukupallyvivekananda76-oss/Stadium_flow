'use client';

// ───────────────────────────────────────────────────────────────
// components/RouteOverlay.tsx
// SVG elements rendered inside <svg> in StadiumMap.tsx
// Shows: animated route path, direction arrows, A/B endpoint markers
// ───────────────────────────────────────────────────────────────

import React, { useEffect, useRef, useState } from 'react';
import { Route } from '@/types/route';
import { markerColor } from '@/lib/poiUtils';

const CONCOURSE_R = 325;
const CX = 400;
const CY = 400;

function polar(r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
}

interface RouteOverlayProps {
  route: Route;
}

export default function RouteOverlay({ route }: RouteOverlayProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const [length, setLength] = useState(2000);
  const [drawn, setDrawn] = useState(false);

  // Get true path length after render for accurate stroke-dash animation
  useEffect(() => {
    setDrawn(false);
    // Reset then animate
    const frame = requestAnimationFrame(() => {
      if (pathRef.current) {
        const len = pathRef.current.getTotalLength();
        setLength(len);
      }
      // Small delay so browser sees the initial offset
      setTimeout(() => setDrawn(true), 30);
    });
    return () => cancelAnimationFrame(frame);
  }, [route.id]);

  const fromColor = markerColor(route.from.category);
  const toColor = markerColor(route.to.category);
  const routeColor = '#6366f1'; // indigo route line

  return (
    <g id="route-overlay" style={{ pointerEvents: 'none' }}>
      {/* ── Marker defs (scoped inside SVG via use) ── */}
      <defs>
        <marker
          id="route-arrow"
          viewBox="0 0 8 8"
          refX="4"
          refY="4"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 7 4 L 0 7 Z" fill={routeColor} opacity={0.9} />
        </marker>

        {/* Glow filter for the path */}
        <filter id="route-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* ── Glow halo behind path ── */}
      <path
        d={route.svgPath}
        fill="none"
        stroke="rgba(99,102,241,0.22)"
        strokeWidth={16}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#route-glow)"
      />

      {/* ── Main animated path ── */}
      <path
        ref={pathRef}
        id="active-route-path"
        d={route.svgPath}
        fill="none"
        stroke={routeColor}
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={length}
        strokeDashoffset={drawn ? 0 : length}
        style={{
          transition: drawn ? 'stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)' : 'none',
        }}
      />

      {/* ── Dashed centerline (more of a "path" feel) ── */}
      <path
        d={route.svgPath}
        fill="none"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeDasharray="6 9"
        style={{ pointerEvents: 'none' }}
      />

      {/* ── Directional arrows along concourse arc ── */}
      {route.arrowAngles.map((angle, i) => {
        const pt = polar(CONCOURSE_R, angle);
        // Tangent to circle at this angle = angle ± 90°
        const tangent = route.clockwise ? angle + 90 : angle - 90;
        return (
          <g
            key={i}
            transform={`translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${tangent - 90})`}
          >
            <polygon
              points="-6,-4 6,0 -6,4"
              fill={routeColor}
              opacity={0.85}
              stroke="white"
              strokeWidth={0.5}
            />
          </g>
        );
      })}

      {/* ── Start marker (A) ── */}
      <circle
        cx={route.pathPoints[0].x}
        cy={route.pathPoints[0].y}
        r={11}
        fill={fromColor}
        stroke="white"
        strokeWidth={2.5}
        opacity={0.95}
      />
      <text
        x={route.pathPoints[0].x}
        y={route.pathPoints[0].y + 0.5}
        fill="white"
        fontSize={7.5}
        fontWeight="900"
        textAnchor="middle"
        dominantBaseline="middle"
      >
        A
      </text>
      {/* Pulse on start */}
      <circle
        cx={route.pathPoints[0].x}
        cy={route.pathPoints[0].y}
        r={14}
        fill="none"
        stroke={fromColor}
        strokeWidth={2}
        opacity={0.5}
      >
        <animate attributeName="r" from="11" to="22" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" from="0.6" to="0" dur="2s" repeatCount="indefinite" />
      </circle>

      {/* ── End marker (B) ── */}
      <circle
        cx={route.pathPoints[3].x}
        cy={route.pathPoints[3].y}
        r={11}
        fill={toColor}
        stroke="white"
        strokeWidth={2.5}
        opacity={0.95}
      />
      <text
        x={route.pathPoints[3].x}
        y={route.pathPoints[3].y + 0.5}
        fill="white"
        fontSize={7.5}
        fontWeight="900"
        textAnchor="middle"
        dominantBaseline="middle"
      >
        B
      </text>
      {/* Pulse on end */}
      <circle
        cx={route.pathPoints[3].x}
        cy={route.pathPoints[3].y}
        r={14}
        fill="none"
        stroke={toColor}
        strokeWidth={2}
        opacity={0.5}
      >
        <animate attributeName="r" from="11" to="20" dur="2.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" from="0.5" to="0" dur="2.5s" repeatCount="indefinite" />
      </circle>
    </g>
  );
}
