// ───────────────────────────────────────────────────────────────
// lib/routeEngine.ts — Wayfinding logic for StadiumFlow
// Phase 2: Routing & Wayfinding
//
// MODEL:
//   All routes transit through the concourse ring at radius 325.
//   Path = straight_to_concourse → arc_along_concourse → straight_to_dest
//
// SCALE:
//   Emerald Arena real radius ≈ 130m (comparable to Wankhede)
//   SVG concourse radius = 325 units → scale = 130/325 ≈ 0.4 m/unit
//   Walking speed = 80 m/min (comfortable stadium walk)
// ───────────────────────────────────────────────────────────────

import { POI, StandSection, POICategory, Coordinates } from '@/types/map';
import { Route, RouteStep, RouteType } from '@/types/route';

// ─── Constants ────────────────────────────────────────────────
const CX = 400;
const CY = 400;
const CONCOURSE_R = 325;       // SVG units — walkway ring radius
const SVG_TO_M = 130 / 325;   // metres per SVG unit
const WALK_SPEED_MPM = 80;     // metres per minute

// ─── Geometry helpers ─────────────────────────────────────────
function polar(r: number, angleDeg: number): Coordinates {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
}

function angleOf(pt: Coordinates): number {
  const dx = pt.x - CX;
  const dy = pt.y - CY;
  let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  if (deg < 0) deg += 360;
  if (deg >= 360) deg -= 360;
  return deg;
}

function euclidean(a: Coordinates, b: Coordinates): number {
  return Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2);
}

/** Shortest angular distance between two angles */
function angDiff(a: number, b: number): number {
  return Math.abs(((b - a + 180 + 360) % 360) - 180);
}

// ─── POI routing helpers ──────────────────────────────────────

/** Get the concourse angle for any POI */
function poiAngle(poi: POI, stands: StandSection[]): number {
  if (poi.category === 'stand') {
    const s = stands.find((st) => st.id === poi.id);
    if (s) return s.midAngle;
  }
  return angleOf(poi.coordinates);
}

/** Helper: create a stand POI from stand data */
export function makeStandPOI(stand: StandSection, allPOIs: POI[]): POI {
  return {
    id: stand.id,
    label: stand.label,
    category: 'stand',
    coordinates: stand.labelCoords,
    description: `${stand.capacity.toLocaleString()} seat capacity · ${stand.position} facing`,
    servedByGates: allPOIs
      .filter((p) => p.category === 'gate' && p.leadsToStands?.includes(stand.id))
      .map((p) => p.id),
  };
}

// ─── Arc computation ──────────────────────────────────────────

interface ArcResult {
  /** Single arc SVG segment (A command) */
  arcSegment: string;
  /** True if traveling clockwise */
  clockwise: boolean;
  /** Arc sweep in degrees */
  arcDeg: number;
  /** Arc arc-length in SVG units */
  arcLengthSvg: number;
  /** Angles at 33% and 66% of arc for direction arrows */
  arrowAngles: number[];
}

function buildArc(fromAngle: number, toAngle: number): ArcResult {
  const cwDiff = ((toAngle - fromAngle) % 360 + 360) % 360;
  const clockwise = cwDiff <= 180;
  const arcDeg = clockwise ? cwDiff : 360 - cwDiff;
  const dir = clockwise ? 1 : -1;

  const fromPt = polar(CONCOURSE_R, fromAngle);
  const toPt = polar(CONCOURSE_R, toAngle);
  const largeArc = arcDeg > 180 ? 1 : 0;
  const sweep = clockwise ? 1 : 0;

  const arcLengthSvg = (arcDeg * Math.PI / 180) * CONCOURSE_R;

  const a33 = ((fromAngle + dir * arcDeg * 0.33) + 360) % 360;
  const a66 = ((fromAngle + dir * arcDeg * 0.66) + 360) % 360;

  return {
    arcSegment: `A ${CONCOURSE_R} ${CONCOURSE_R} 0 ${largeArc} ${sweep} ${toPt.x.toFixed(2)} ${toPt.y.toFixed(2)}`,
    clockwise,
    arcDeg,
    arcLengthSvg,
    arrowAngles: arcDeg > 5 ? [a33, a66] : [],
  };
}

// ─── Step builder ─────────────────────────────────────────────

interface StepMeta {
  seg1M: number;    // metres: origin → concourse
  arcM: number;     // metres: arc along concourse
  seg3M: number;    // metres: concourse → destination
  clockwise: boolean;
  arcDeg: number;
}

function buildSteps(
  from: POI,
  to: POI,
  type: RouteType,
  meta: StepMeta
): RouteStep[] {
  const steps: RouteStep[] = [];
  const dirText = meta.clockwise ? 'clockwise' : 'counter-clockwise';

  // ── Step 1 & 2: depart origin ──────────────────────────────
  if (from.category === 'gate') {
    steps.push({
      step: 1,
      icon: '🚪',
      instruction: `Enter ${from.label}`,
      detail: from.description ?? 'Proceed through the entry gate',
      distanceM: 0,
    });
    steps.push({
      step: 2,
      icon: '🚶',
      instruction: 'Walk into the concourse',
      detail: `Head inward past the turnstiles (approx. ${meta.seg1M}m)`,
      distanceM: meta.seg1M,
    });
  } else if (from.category === 'stand') {
    steps.push({
      step: 1,
      icon: '🪑',
      instruction: `Exit ${from.label}`,
      detail: 'Go up via any aisle to the rear concourse',
      distanceM: 0,
    });
    steps.push({
      step: 2,
      icon: '🚶',
      instruction: 'Reach the concourse walkway',
      detail: `Walk to the outer walkway ring (approx. ${meta.seg1M}m)`,
      distanceM: meta.seg1M,
    });
  } else {
    steps.push({
      step: 1,
      icon: '📍',
      instruction: `Start at ${from.label}`,
      detail: from.description ?? '',
      distanceM: 0,
    });
    steps.push({
      step: 2,
      icon: '🚶',
      instruction: 'Move to concourse',
      detail: `${meta.seg1M}m to the main walkway`,
      distanceM: meta.seg1M,
    });
  }

  // ── Arc step (only when arc is meaningful) ─────────────────
  if (meta.arcM > 8) {
    const n = steps.length + 1;
    const degText = Math.round(meta.arcDeg) + '°';
    steps.push({
      step: n,
      icon: '🔄',
      instruction: `Follow concourse ${dirText}`,
      detail: `Walk approximately ${meta.arcM}m around the stadium (${degText} arc)`,
      distanceM: meta.arcM,
    });
  }

  // ── Arrival step ──────────────────────────────────────────
  const n = steps.length + 1;
  switch (to.category) {
    case 'stand':
      steps.push({
        step: n,
        icon: '🪑',
        instruction: `Enter ${to.label}`,
        detail: 'Proceed through the stand entrance and down to your seat',
        distanceM: meta.seg3M,
      });
      break;
    case 'washroom':
      steps.push({
        step: n,
        icon: '🚻',
        instruction: `Arrive at ${to.label}`,
        detail: to.description ?? 'All-gender facilities available',
        distanceM: meta.seg3M,
      });
      break;
    case 'food':
      steps.push({
        step: n,
        icon: '🍽️',
        instruction: `Arrive at ${to.label}`,
        detail: to.description ?? 'Order and enjoy',
        distanceM: meta.seg3M,
      });
      break;
    case 'exit':
      steps.push({
        step: n,
        icon: '🚨',
        instruction: `Use ${to.label}`,
        detail: to.description ?? 'Emergency exit — follow marshals',
        distanceM: meta.seg3M,
      });
      break;
    default:
      steps.push({
        step: n,
        icon: '📍',
        instruction: `Arrive at ${to.label}`,
        detail: to.description ?? '',
        distanceM: meta.seg3M,
      });
  }

  return steps;
}

// ─── Determine route type ─────────────────────────────────────
function classifyRoute(from: POI, to: POI): RouteType {
  if (from.category === 'gate' && to.category === 'stand') return 'gate-to-stand';
  if (from.category === 'stand' && to.category === 'washroom') return 'stand-to-washroom';
  if (from.category === 'stand' && to.category === 'food') return 'stand-to-food';
  if (from.category === 'stand' && to.category === 'exit') return 'stand-to-exit';
  return 'custom';
}

// ─── Main: buildRoute ─────────────────────────────────────────
export function buildRoute(
  from: POI,
  to: POI,
  allPOIs: POI[],
  stands: StandSection[]
): Route {
  const fromAngle = poiAngle(from, stands);
  const toAngle = poiAngle(to, stands);

  const fromPt = from.coordinates;
  const toPt = to.coordinates;
  const fromConcourse = polar(CONCOURSE_R, fromAngle);
  const toConcourse = polar(CONCOURSE_R, toAngle);

  // Calculate distances
  const seg1Svg = euclidean(fromPt, fromConcourse);
  const arc = buildArc(fromAngle, toAngle);
  const seg3Svg = euclidean(toConcourse, toPt);

  const totalSvg = seg1Svg + arc.arcLengthSvg + seg3Svg;
  const totalM = Math.max(5, Math.round(totalSvg * SVG_TO_M));

  // Walking time: round to nearest 0.5 min, minimum 1
  const rawMin = totalM / WALK_SPEED_MPM;
  const walkingTimeMin = Math.max(1, Math.round(rawMin * 2) / 2);

  // Build SVG path: M origin → L concourse_entry → arc → L destination
  const svgPath = [
    `M ${fromPt.x.toFixed(2)} ${fromPt.y.toFixed(2)}`,
    `L ${fromConcourse.x.toFixed(2)} ${fromConcourse.y.toFixed(2)}`,
    arc.arcSegment,
    `L ${toPt.x.toFixed(2)} ${toPt.y.toFixed(2)}`,
  ].join(' ');

  const steps = buildSteps(from, to, classifyRoute(from, to), {
    seg1M: Math.max(1, Math.round(seg1Svg * SVG_TO_M)),
    arcM: Math.max(0, Math.round(arc.arcLengthSvg * SVG_TO_M)),
    seg3M: Math.max(1, Math.round(seg3Svg * SVG_TO_M)),
    clockwise: arc.clockwise,
    arcDeg: arc.arcDeg,
  });

  return {
    id: `${from.id}→${to.id}@${Date.now()}`,
    type: classifyRoute(from, to),
    from,
    to,
    steps,
    totalDistanceM: totalM,
    walkingTimeMin,
    svgPath,
    arrowAngles: arc.arrowAngles,
    pathPoints: [fromPt, fromConcourse, toConcourse, toPt],
    clockwise: arc.clockwise,
  };
}

// ─── findNearestPOI ───────────────────────────────────────────
/**
 * Finds the nearest POI of a given category to `origin`,
 * using angular distance on the concourse ring.
 */
export function findNearestPOI(
  origin: POI,
  category: POICategory,
  allPOIs: POI[],
  stands: StandSection[]
): POI | null {
  const candidates = allPOIs.filter((p) => p.category === category);
  if (candidates.length === 0) return null;

  const originAngle = poiAngle(origin, stands);
  return candidates.reduce<POI>((nearest, p) => {
    const d = angDiff(originAngle, poiAngle(p, stands));
    const nd = angDiff(originAngle, poiAngle(nearest, stands));
    return d < nd ? p : nearest;
  }, candidates[0]);
}
