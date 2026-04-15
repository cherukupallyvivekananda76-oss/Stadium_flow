// ───────────────────────────────────────────────────────────────
// lib/poiUtils.ts — Utility helpers for POI display
// ───────────────────────────────────────────────────────────────

import { POICategory, CongestionLevel } from '@/types/map';

/** Returns the Tailwind background color class for a marker */
export function markerColor(category: POICategory): string {
  switch (category) {
    case 'gate':      return '#f97316'; // orange
    case 'stand':     return '#6366f1'; // indigo
    case 'washroom':  return '#06b6d4'; // cyan
    case 'food':      return '#22c55e'; // green
    case 'exit':      return '#ef4444'; // red
    case 'helpdesk':  return '#a855f7'; // purple
    default:          return '#94a3b8';
  }
}

/** Returns a readable label for a category */
export function categoryLabel(category: POICategory): string {
  switch (category) {
    case 'gate':      return 'Entry Gate';
    case 'stand':     return 'Stand Section';
    case 'washroom':  return 'Washroom';
    case 'food':      return 'Food Stall';
    case 'exit':      return 'Emergency Exit';
    case 'helpdesk':  return 'Help Desk';
    default:          return 'Location';
  }
}

/** Returns an emoji icon for a category */
export function categoryIcon(category: POICategory): string {
  switch (category) {
    case 'gate':      return '🚪';
    case 'stand':     return '🏟️';
    case 'washroom':  return '🚻';
    case 'food':      return '🍽️';
    case 'exit':      return '🚨';
    case 'helpdesk':  return '💬';
    default:          return '📍';
  }
}

/** Congestion badge color */
export function congestionColor(level: CongestionLevel): string {
  switch (level) {
    case 'low':    return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
    case 'medium': return 'bg-amber-100 text-amber-700 border border-amber-200';
    case 'high':   return 'bg-red-100 text-red-700 border border-red-200';
  }
}

export function congestionLabel(level: CongestionLevel): string {
  switch (level) {
    case 'low':    return 'Low Crowd';
    case 'medium': return 'Moderate Crowd';
    case 'high':   return 'High Crowd';
  }
}
