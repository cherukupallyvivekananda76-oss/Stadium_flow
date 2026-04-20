// ───────────────────────────────────────────────────────────────
// types/route.ts — Routing domain types for StadiumFlow
// Phase 2: Routing & Wayfinding
// ───────────────────────────────────────────────────────────────

import { POI, Coordinates } from '@/types/map';

export type RouteType =
  | 'gate-to-stand'
  | 'stand-to-washroom'
  | 'stand-to-food'
  | 'stand-to-exit'
  | 'custom';

export interface RouteStep {
  step: number;
  instruction: string;
  detail: string;
  icon: string;
  /** Distance in metres for this step */
  distanceM: number;
}

export interface Route {
  id: string;
  type: RouteType;
  from: POI;
  to: POI;
  steps: RouteStep[];
  /** Total walking distance in metres (rounded) */
  totalDistanceM: number;
  /** Estimated walking time in minutes (rounded to 0.5) */
  walkingTimeMin: number;
  /** Full SVG path `d` attribute string for the Overlay */
  svgPath: string;
  /** Angles (degrees) on concourse ring where direction arrows are placed */
  arrowAngles: number[];
  /** Key waypoints: [origin, concoursEntry, concoursExit, destination] */
  pathPoints: [Coordinates, Coordinates, Coordinates, Coordinates];
  /** Whether concourse travel is clockwise */
  clockwise: boolean;
}
