'use client';

import React from 'react';

const LEGEND_ITEMS = [
  { color: '#f97316', label: 'Entry Gate', shape: 'diamond' },
  { color: '#6366f1', label: 'Stand Section', shape: 'square' },
  { color: '#22c55e', label: 'Food Stall', shape: 'circle' },
  { color: '#06b6d4', label: 'Washroom', shape: 'circle' },
  { color: '#ef4444', label: 'Emergency Exit', shape: 'circle' },
  { color: '#a855f7', label: 'Help Desk', shape: 'circle' },
];

export default function MapLegend() {
  return (
    <div className="map-legend">
      <p className="legend-title">Map Legend</p>
      <div className="legend-items">
        {LEGEND_ITEMS.map((item) => (
          <div key={item.label} className="legend-item">
            <span
              className="legend-dot"
              style={{
                backgroundColor: item.color,
                borderRadius: item.shape === 'diamond' ? '2px' : '50%',
                transform: item.shape === 'diamond' ? 'rotate(45deg)' : 'none',
              }}
            />
            <span className="legend-label">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
