// ───────────────────────────────────────────────────────────────
// data/mapData.ts — Mock stadium data for StadiumFlow Phase 1
//
// Stadium: Emerald Arena (fictional cricket stadium)
// Capacity: 50,000 | City: Mumbai
//
// COORDINATE SYSTEM:
//   SVG viewBox: 0 0 800 800
//   Stadium center: (400, 400)
//   Outer perimeter radius: ~340
//   Stand band: radius 200–320
//   Concourse ring: radius 320–380
//   Gates at perimeter: radius ~360–380
// ───────────────────────────────────────────────────────────────

import { StadiumMapData, POI, StandSection } from '@/types/map';

// ─── Helper: polar to cartesian ───────────────────────────────
function polar(cx: number, cy: number, r: number, angleDeg: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

// ─── Helper: SVG arc path between two angles ─────────────────
function arcPath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number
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

// ─── Center ───────────────────────────────────────────────────
const CX = 400;
const CY = 400;

// ─── Stand sections ───────────────────────────────────────────
// 8 stands, each 45° arc. Gaps of 2° between each for the path.
const STANDS: StandSection[] = [
  { id: 'stand-north',      label: 'North Stand',       position: 'N',  color: '#6366f1', capacity: 6500, startAngle: -22, endAngle: 22 },
  { id: 'stand-northeast',  label: 'North-East Stand',  position: 'NE', color: '#8b5cf6', capacity: 5500, startAngle: 23,  endAngle: 67 },
  { id: 'stand-east',       label: 'East Stand',        position: 'E',  color: '#0ea5e9', capacity: 6000, startAngle: 68,  endAngle: 112 },
  { id: 'stand-southeast',  label: 'South-East Stand',  position: 'SE', color: '#06b6d4', capacity: 5500, startAngle: 113, endAngle: 157 },
  { id: 'stand-south',      label: 'South Stand',       position: 'S',  color: '#10b981', capacity: 6500, startAngle: 158, endAngle: 202 },
  { id: 'stand-southwest',  label: 'South-West Stand',  position: 'SW', color: '#f59e0b', capacity: 5500, startAngle: 203, endAngle: 247 },
  { id: 'stand-west',       label: 'West Stand',        position: 'W',  color: '#ef4444', capacity: 6000, startAngle: 248, endAngle: 292 },
  { id: 'stand-northwest',  label: 'North-West Stand',  position: 'NW', color: '#f97316', capacity: 5500, startAngle: 293, endAngle: 337 },
].map((s) => {
  const midAngle = (s.startAngle + s.endAngle) / 2;
  const labelPos = polar(CX, CY, 270, midAngle);
  return {
    id: s.id,
    label: s.label,
    path: arcPath(CX, CY, 185, 315, s.startAngle, s.endAngle),
    color: s.color,
    position: s.position,
    capacity: s.capacity,
    labelCoords: { x: labelPos.x, y: labelPos.y },
  } as StandSection;
});

// ─── Helper: place POI at angle on perimeter ──────────────────
function gateCoords(angleDeg: number, r = 355): { x: number; y: number } {
  return polar(CX, CY, r, angleDeg);
}

// ─── POIs ─────────────────────────────────────────────────────
const POIS: POI[] = [
  // ── GATES (8 gates, one per stand quadrant) ──────────────────
  {
    id: 'gate-1', label: 'Gate 1', category: 'gate',
    coordinates: gateCoords(0),
    description: 'Main Entry Gate — North',
    congestion: 'high',
    leadsToStands: ['stand-north', 'stand-northwest', 'stand-northeast'],
    level: 0,
  },
  {
    id: 'gate-2', label: 'Gate 2', category: 'gate',
    coordinates: gateCoords(45),
    description: 'Gate 2 — North-East Sector',
    congestion: 'medium',
    leadsToStands: ['stand-northeast', 'stand-east'],
    level: 0,
  },
  {
    id: 'gate-3', label: 'Gate 3', category: 'gate',
    coordinates: gateCoords(90),
    description: 'Gate 3 — East Sector',
    congestion: 'low',
    leadsToStands: ['stand-east', 'stand-southeast'],
    level: 0,
  },
  {
    id: 'gate-4', label: 'Gate 4', category: 'gate',
    coordinates: gateCoords(135),
    description: 'Gate 4 — South-East Sector',
    congestion: 'medium',
    leadsToStands: ['stand-southeast', 'stand-south'],
    level: 0,
  },
  {
    id: 'gate-5', label: 'Gate 5', category: 'gate',
    coordinates: gateCoords(180),
    description: 'Gate 5 — South Sector',
    congestion: 'high',
    leadsToStands: ['stand-south', 'stand-southwest'],
    level: 0,
  },
  {
    id: 'gate-6', label: 'Gate 6', category: 'gate',
    coordinates: gateCoords(225),
    description: 'Gate 6 — South-West Sector',
    congestion: 'low',
    leadsToStands: ['stand-southwest', 'stand-west'],
    level: 0,
  },
  {
    id: 'gate-7', label: 'Gate 7', category: 'gate',
    coordinates: gateCoords(270),
    description: 'Gate 7 — West Sector',
    congestion: 'medium',
    leadsToStands: ['stand-west', 'stand-northwest'],
    level: 0,
  },
  {
    id: 'gate-8', label: 'Gate 8', category: 'gate',
    coordinates: gateCoords(315),
    description: 'Gate 8 — North-West Sector',
    congestion: 'low',
    leadsToStands: ['stand-northwest', 'stand-north'],
    level: 0,
  },

  // ── EXITS (4 exits placed at cardinals inside concourse) ──────
  {
    id: 'exit-n', label: 'Exit N', category: 'exit',
    coordinates: gateCoords(0, 330),
    description: 'Emergency Exit — North Concourse',
    level: 0,
  },
  {
    id: 'exit-e', label: 'Exit E', category: 'exit',
    coordinates: gateCoords(90, 330),
    description: 'Emergency Exit — East Concourse',
    level: 0,
  },
  {
    id: 'exit-s', label: 'Exit S', category: 'exit',
    coordinates: gateCoords(180, 330),
    description: 'Emergency Exit — South Concourse',
    level: 0,
  },
  {
    id: 'exit-w', label: 'Exit W', category: 'exit',
    coordinates: gateCoords(270, 330),
    description: 'Emergency Exit — West Concourse',
    level: 0,
  },

  // ── WASHROOMS (8, one per quadrant, placed in concourse at 335) ─
  {
    id: 'wc-n1', label: 'WC N1', category: 'washroom',
    coordinates: gateCoords(22, 340),
    description: 'Washroom — North Concourse (Near Gate 1)',
    washroomType: 'neutral',
    level: 0,
  },
  {
    id: 'wc-ne1', label: 'WC NE', category: 'washroom',
    coordinates: gateCoords(67, 340),
    description: 'Washroom — North-East Concourse',
    washroomType: 'neutral',
    level: 0,
  },
  {
    id: 'wc-e1', label: 'WC E1', category: 'washroom',
    coordinates: gateCoords(112, 340),
    description: 'Washroom — East Concourse',
    washroomType: 'neutral',
    level: 0,
  },
  {
    id: 'wc-se1', label: 'WC SE', category: 'washroom',
    coordinates: gateCoords(157, 340),
    description: 'Washroom — South-East Concourse',
    washroomType: 'neutral',
    level: 0,
  },
  {
    id: 'wc-s1', label: 'WC S1', category: 'washroom',
    coordinates: gateCoords(202, 340),
    description: 'Washroom — South Concourse (Near Gate 5)',
    washroomType: 'neutral',
    level: 0,
  },
  {
    id: 'wc-sw1', label: 'WC SW', category: 'washroom',
    coordinates: gateCoords(247, 340),
    description: 'Washroom — South-West Concourse',
    washroomType: 'neutral',
    level: 0,
  },
  {
    id: 'wc-w1', label: 'WC W1', category: 'washroom',
    coordinates: gateCoords(292, 340),
    description: 'Washroom — West Concourse',
    washroomType: 'neutral',
    level: 0,
  },
  {
    id: 'wc-nw1', label: 'WC NW', category: 'washroom',
    coordinates: gateCoords(337, 340),
    description: 'Washroom — North-West Concourse',
    washroomType: 'neutral',
    level: 0,
  },

  // ── FOOD STALLS (8, mid-quadrant in concourse at 340 inner) ──
  {
    id: 'food-1', label: 'Vada Pav Corner', category: 'food',
    coordinates: gateCoords(11, 332),
    description: 'Fast snacks & beverages',
    cuisineType: 'Street Food',
    congestion: 'medium',
  },
  {
    id: 'food-2', label: 'Biryani Hub', category: 'food',
    coordinates: gateCoords(56, 332),
    description: 'Biryani & rice bowls',
    cuisineType: 'South Asian',
    congestion: 'high',
  },
  {
    id: 'food-3', label: 'Wrap & Roll', category: 'food',
    coordinates: gateCoords(101, 332),
    description: 'Wraps, rolls & salads',
    cuisineType: 'Continental',
    congestion: 'low',
  },
  {
    id: 'food-4', label: 'Dosa Express', category: 'food',
    coordinates: gateCoords(146, 332),
    description: 'Dosas, idlis & south Indian snacks',
    cuisineType: 'South Indian',
    congestion: 'medium',
  },
  {
    id: 'food-5', label: 'Burger Barn', category: 'food',
    coordinates: gateCoords(191, 332),
    description: 'Burgers, fries & cold drinks',
    cuisineType: 'Fast Food',
    congestion: 'low',
  },
  {
    id: 'food-6', label: 'Chole Bhature', category: 'food',
    coordinates: gateCoords(236, 332),
    description: 'Chole bhature & lassi',
    cuisineType: 'North Indian',
    congestion: 'medium',
  },
  {
    id: 'food-7', label: 'Momos Junction', category: 'food',
    coordinates: gateCoords(281, 332),
    description: 'Steamed & fried momos',
    cuisineType: 'Tibetan / Street Food',
    congestion: 'high',
  },
  {
    id: 'food-8', label: 'Juice & More', category: 'food',
    coordinates: gateCoords(326, 332),
    description: 'Fresh juices, shakes & desserts',
    cuisineType: 'Beverages & Desserts',
    congestion: 'low',
  },

  // ── HELP DESK (2, at main gates) ─────────────────────────────
  {
    id: 'help-1', label: 'Help Desk 1', category: 'helpdesk',
    coordinates: polar(CX, CY, 328, 15),
    description: 'Fan Assistance — North Zone',
    level: 0,
  },
  {
    id: 'help-2', label: 'Help Desk 2', category: 'helpdesk',
    coordinates: polar(CX, CY, 328, 195),
    description: 'Fan Assistance — South Zone',
    level: 0,
  },
];

// ─── Exported stadium data ────────────────────────────────────
export const stadiumData: StadiumMapData = {
  name: 'Emerald Arena',
  city: 'Mumbai',
  capacity: 50000,
  viewBox: '0 0 800 800',
  stands: STANDS,
  pois: POIS,
};

// ─── Stand POIs (for right panel lookup) ─────────────────────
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
