// ───────────────────────────────────────────────────────────────
// types/map.ts — Core domain types for StadiumFlow
// Phase 1: Map Foundation
// ───────────────────────────────────────────────────────────────

export type POICategory =
  | 'gate'
  | 'stand'
  | 'washroom'
  | 'food'
  | 'exit'
  | 'helpdesk';

export type CongestionLevel = 'low' | 'medium' | 'high';

export interface Coordinates {
  x: number; // SVG x coordinate
  y: number; // SVG y coordinate
}

export interface POI {
  id: string;
  label: string;
  category: POICategory;
  coordinates: Coordinates;
  description?: string;
  congestion?: CongestionLevel;
  /** For stands: list of gate numbers that serve this stand */
  servedByGates?: string[];
  /** For gates: which stands it leads to */
  leadsToStands?: string[];
  /** For food stalls: cuisine type */
  cuisineType?: string;
  /** For washrooms: gender/neutral */
  washroomType?: 'male' | 'female' | 'neutral';
  /** Floor level (0 = ground, 1 = upper, etc.) */
  level?: number;
}

export interface StandSection {
  id: string;
  label: string;
  /** SVG path d attribute for the arc shape */
  path: string;
  color: string;
  /** The facing direction (N, NE, E, SE, S, SW, W, NW) */
  position: string;
  capacity: number;
  /** Center point for label rendering */
  labelCoords: Coordinates;
  /** Mid-angle (degrees, 0=North, clockwise) — used by route engine */
  midAngle: number;
}

export interface StadiumMapData {
  name: string;
  city: string;
  capacity: number;
  /** SVG viewBox */
  viewBox: string;
  stands: StandSection[];
  pois: POI[];
}

export type SelectedPOI = POI | null;
