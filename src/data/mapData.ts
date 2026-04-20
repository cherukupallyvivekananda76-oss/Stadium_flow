// ───────────────────────────────────────────────────────────────
// data/mapData.ts — Redesigned stadium POI data for StadiumFlow
//
// Stadium: Emerald Arena (fictional cricket stadium)
// Capacity: 50,000 | City: Mumbai
//
// REDESIGN GOALS:
//   - Realistic POI distribution (no 1:1 mapping of utils to gates)
//   - 3 food stalls at high-traffic concourse zones
//   - 4 washrooms shared between gate pairs
//   - 2 help desks at main entry points only
//   - 8 gates + 4 emergency exits retained
// ───────────────────────────────────────────────────────────────

import { StadiumMapData, POI, StandSection } from '@/types/map';

function polar(cx: number, cy: number, r: number, angleDeg: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(
  cx: number, cy: number,
  innerR: number, outerR: number,
  startAngle: number, endAngle: number
): string {
  const s1 = polar(cx, cy, outerR, startAngle);
  const e1 = polar(cx, cy, outerR, endAngle);
  const s2 = polar(cx, cy, innerR, endAngle);
  const e2 = polar(cx, cy, innerR, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return [
    `M ${s1.x} ${s1.y}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${e1.x} ${e1.y}`,
    `L ${s2.x} ${s2.y}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${e2.x} ${e2.y}`,
    'Z',
  ].join(' ');
}

const CX = 400;
const CY = 400;

// ─── Stand sections (8 stands, unchanged) ────────────────────
const STANDS: StandSection[] = [
  { id: 'stand-north',     label: 'North Stand',      position: 'N',  color: '#6366f1', capacity: 6500, startAngle: -22, endAngle: 22,  midAngle: 0   },
  { id: 'stand-northeast', label: 'North-East Stand', position: 'NE', color: '#8b5cf6', capacity: 5500, startAngle: 23,  endAngle: 67,  midAngle: 45  },
  { id: 'stand-east',      label: 'East Stand',       position: 'E',  color: '#0ea5e9', capacity: 6000, startAngle: 68,  endAngle: 112, midAngle: 90  },
  { id: 'stand-southeast', label: 'South-East Stand', position: 'SE', color: '#06b6d4', capacity: 5500, startAngle: 113, endAngle: 157, midAngle: 135 },
  { id: 'stand-south',     label: 'South Stand',      position: 'S',  color: '#10b981', capacity: 6500, startAngle: 158, endAngle: 202, midAngle: 180 },
  { id: 'stand-southwest', label: 'South-West Stand', position: 'SW', color: '#f59e0b', capacity: 5500, startAngle: 203, endAngle: 247, midAngle: 225 },
  { id: 'stand-west',      label: 'West Stand',       position: 'W',  color: '#ef4444', capacity: 6000, startAngle: 248, endAngle: 292, midAngle: 270 },
  { id: 'stand-northwest', label: 'North-West Stand', position: 'NW', color: '#f97316', capacity: 5500, startAngle: 293, endAngle: 337, midAngle: 315 },
].map((s) => {
  const computedMid = (s.startAngle + s.endAngle) / 2;
  const labelPos = polar(CX, CY, 270, computedMid);
  return {
    ...s,
    path: arcPath(CX, CY, 185, 315, s.startAngle, s.endAngle),
    labelCoords: { x: labelPos.x, y: labelPos.y },
  } as StandSection;
});

function gateCoords(angleDeg: number, r = 355): { x: number; y: number } {
  return polar(CX, CY, r, angleDeg);
}

const POIS: POI[] = [
  // ── GATES (8 gates) ──────────────────────────────────────────
  { id: 'gate-1', label: 'Gate 1', category: 'gate', coordinates: gateCoords(0),   description: 'Main Entry Gate — North',        congestion: 'high',   leadsToStands: ['stand-north', 'stand-northwest', 'stand-northeast'], level: 0 },
  { id: 'gate-2', label: 'Gate 2', category: 'gate', coordinates: gateCoords(45),  description: 'Gate 2 — North-East Sector',     congestion: 'medium', leadsToStands: ['stand-northeast', 'stand-east'],                     level: 0 },
  { id: 'gate-3', label: 'Gate 3', category: 'gate', coordinates: gateCoords(90),  description: 'Gate 3 — East Sector',           congestion: 'low',    leadsToStands: ['stand-east', 'stand-southeast'],                     level: 0 },
  { id: 'gate-4', label: 'Gate 4', category: 'gate', coordinates: gateCoords(135), description: 'Gate 4 — South-East Sector',     congestion: 'medium', leadsToStands: ['stand-southeast', 'stand-south'],                    level: 0 },
  { id: 'gate-5', label: 'Gate 5', category: 'gate', coordinates: gateCoords(180), description: 'Gate 5 — South Sector (VIP)',    congestion: 'high',   leadsToStands: ['stand-south', 'stand-southwest'],                    level: 0 },
  { id: 'gate-6', label: 'Gate 6', category: 'gate', coordinates: gateCoords(225), description: 'Gate 6 — South-West Sector',    congestion: 'low',    leadsToStands: ['stand-southwest', 'stand-west'],                     level: 0 },
  { id: 'gate-7', label: 'Gate 7', category: 'gate', coordinates: gateCoords(270), description: 'Gate 7 — West Sector',          congestion: 'medium', leadsToStands: ['stand-west', 'stand-northwest'],                     level: 0 },
  { id: 'gate-8', label: 'Gate 8', category: 'gate', coordinates: gateCoords(315), description: 'Gate 8 — North-West Sector',    congestion: 'low',    leadsToStands: ['stand-northwest', 'stand-north'],                    level: 0 },

  // ── EMERGENCY EXITS (4, at cardinals inside concourse) ──────
  { id: 'exit-n', label: 'Exit N', category: 'exit', coordinates: gateCoords(0,   330), description: 'Emergency Exit — North Concourse', level: 0 },
  { id: 'exit-e', label: 'Exit E', category: 'exit', coordinates: gateCoords(90,  330), description: 'Emergency Exit — East Concourse',  level: 0 },
  { id: 'exit-s', label: 'Exit S', category: 'exit', coordinates: gateCoords(180, 330), description: 'Emergency Exit — South Concourse', level: 0 },
  { id: 'exit-w', label: 'Exit W', category: 'exit', coordinates: gateCoords(270, 330), description: 'Emergency Exit — West Concourse',  level: 0 },

  // ── WASHROOMS (4, shared between gate pairs — realistic) ────
  // Placed mid-way between adjacent gate pairs
  {
    id: 'wc-ne', label: 'Washrooms NE', category: 'washroom',
    coordinates: polar(CX, CY, 338, 22),
    description: 'Washrooms — Gates 1 & 2 (North-East Concourse)',
    washroomType: 'neutral', level: 0,
  },
  {
    id: 'wc-se', label: 'Washrooms SE', category: 'washroom',
    coordinates: polar(CX, CY, 338, 112),
    description: 'Washrooms — Gates 3 & 4 (South-East Concourse)',
    washroomType: 'neutral', level: 0,
  },
  {
    id: 'wc-sw', label: 'Washrooms SW', category: 'washroom',
    coordinates: polar(CX, CY, 338, 202),
    description: 'Washrooms — Gates 5 & 6 (South-West Concourse)',
    washroomType: 'neutral', level: 0,
  },
  {
    id: 'wc-nw', label: 'Washrooms NW', category: 'washroom',
    coordinates: polar(CX, CY, 338, 292),
    description: 'Washrooms — Gates 7 & 8 (North-West Concourse)',
    washroomType: 'neutral', level: 0,
  },

  // ── FOOD STALLS (3, at highest traffic concourse zones) ─────
  // These 3 map exactly to food_stalls seeded in the database.
  // poi_id must match what's seeded in Supabase.
  {
    id: 'food-1', label: 'Vada Pav Corner', category: 'food',
    coordinates: polar(CX, CY, 332, 345),
    description: 'Fast snacks & chai — North Concourse (Near Gate 1)',
    cuisineType: 'Street Food',
    congestion: 'high',
  },
  {
    id: 'food-2', label: 'Biryani Hub', category: 'food',
    coordinates: polar(CX, CY, 332, 80),
    description: 'Biryani, rice bowls & cold drinks — East Concourse (Near Gates 2–3)',
    cuisineType: 'South Asian',
    congestion: 'medium',
  },
  {
    id: 'food-3', label: 'Burger Barn', category: 'food',
    coordinates: polar(CX, CY, 332, 170),
    description: 'Burgers, fries & beverages — South Concourse (Near Gates 4–5)',
    cuisineType: 'Fast Food',
    congestion: 'medium',
  },

  // ── HELP DESKS (2, only at the two main entry gates) ────────
  {
    id: 'help-1', label: 'Help Desk', category: 'helpdesk',
    coordinates: polar(CX, CY, 325, 10),
    description: 'Fan Assistance — North Zone (Gate 1)',
    level: 0,
  },
  {
    id: 'help-2', label: 'Help Desk', category: 'helpdesk',
    coordinates: polar(CX, CY, 325, 190),
    description: 'Fan Assistance — South Zone (Gate 5)',
    level: 0,
  },
];

export const stadiumData: StadiumMapData = {
  name: 'Emerald Arena',
  city: 'Mumbai',
  capacity: 50000,
  viewBox: '0 0 800 800',
  stands: STANDS,
  pois: POIS,
};

export const standPOIs: POI[] = STANDS.map((s) => ({
  id: s.id,
  label: s.label,
  category: 'stand' as const,
  coordinates: s.labelCoords,
  description: `Capacity: ${s.capacity.toLocaleString()} seats`,
  servedByGates: POIS.filter(
    (p) => p.category === 'gate' && p.leadsToStands?.includes(s.id)
  ).map((p) => p.id),
}));
