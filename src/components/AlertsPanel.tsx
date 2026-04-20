'use client';

// ───────────────────────────────────────────────────────────────
// components/AlertsPanel.tsx
// Dropdown panel showing active stadium alerts (congestion, closures)
// ───────────────────────────────────────────────────────────────

import React, { useMemo } from 'react';
import { POI } from '@/types/map';
import { categoryIcon } from '@/lib/poiUtils';

interface AlertsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  allPOIs: POI[];
  onSelectAlertPOI: (poi: POI) => void;
}

export default function AlertsPanel({ isOpen, onClose, allPOIs, onSelectAlertPOI }: AlertsPanelProps) {
  const highTrafficPOIs = useMemo(() => {
    return allPOIs.filter((poi) => poi.congestion === 'high');
  }, [allPOIs]);

  if (!isOpen) return null;

  return (
    <>
      {/* Invisible backdrop to catch outside clicks */}
      <div className="alerts-backdrop" onClick={onClose} />
      
      <div className="alerts-panel">
        <div className="alerts-header">
          <h3>Stadium Alerts</h3>
          {highTrafficPOIs.length > 0 && (
            <span className="alerts-count">{highTrafficPOIs.length} Active</span>
          )}
        </div>
        
        <div className="alerts-list">
          {highTrafficPOIs.length === 0 ? (
            <div className="alerts-empty">
              <span>✅</span>
              <p>Everything is running smoothly!</p>
            </div>
          ) : (
            highTrafficPOIs.map((poi) => (
              <div 
                key={poi.id} 
                className="alert-item" 
                onClick={() => {
                  onSelectAlertPOI(poi);
                  onClose();
                }}
              >
                <div className="alert-icon">⚠️</div>
                <div className="alert-content">
                  <p className="alert-title">High Congestion: {poi.label}</p>
                  <p className="alert-desc">Expect delays at {categoryIcon(poi.category)} {poi.category}. Consider alternate routes.</p>
                </div>
              </div>
            ))
          )}
          
          {/* Mock alert for demonstration */}
          <div className="alert-item alert-info" style={{ cursor: 'default' }}>
            <div className="alert-icon">ℹ️</div>
            <div className="alert-content">
              <p className="alert-title">Post-Match Exit Pattern</p>
              <p className="alert-desc">All exits will open 10 mins before match end.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
