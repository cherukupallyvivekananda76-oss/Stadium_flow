'use client';

import React from 'react';
import { POI } from '@/types/map';
import {
  categoryIcon,
  categoryLabel,
  congestionColor,
  congestionLabel,
  markerColor,
} from '@/lib/poiUtils';

interface RightInfoPanelProps {
  selectedPOI: POI | null;
  onClose: () => void;
  /** Called when user wants directions to their assigned stand (from a gate) */
  onRouteToMyStand?: () => void;
  /** Called when user wants nearest washroom (from a stand) */
  onNearestWashroom?: () => void;
  /** Called when user wants nearest food stall (from a stand) */
  onNearestFood?: () => void;
  /** Called when user wants nearest exit (from a stand or food/wc) */
  onNearestExit?: () => void;
}

export default function RightInfoPanel({
  selectedPOI,
  onClose,
  onRouteToMyStand,
  onNearestWashroom,
  onNearestFood,
  onNearestExit,
}: RightInfoPanelProps) {
  if (!selectedPOI) {
    return (
      <aside className="right-panel">
        <div className="right-panel-empty">
          <div className="empty-icon">
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="32" cy="32" rx="28" ry="22" stroke="#cbd5e1" strokeWidth="2" />
              <ellipse cx="32" cy="32" rx="18" ry="13" stroke="#e2e8f0" strokeWidth="1.5" />
              <ellipse cx="32" cy="32" rx="8" ry="5" fill="#f1f5f9" stroke="#e2e8f0" strokeWidth="1" />
              <circle cx="32" cy="18" r="4" fill="#e2e8f0" />
              <line x1="32" y1="22" x2="32" y2="28" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <p className="empty-title">Select a Location</p>
          <p className="empty-desc">
            Click any gate, stand, food stall, washroom, or exit on the map to see details here.
          </p>
          <div className="empty-hints">
            <div className="hint-chip">🚪 Gates</div>
            <div className="hint-chip">🪑 Stands</div>
            <div className="hint-chip">🍽️ Food</div>
            <div className="hint-chip">🚻 WC</div>
            <div className="hint-chip">🚨 Exit</div>
          </div>
        </div>
      </aside>
    );
  }

  const color = markerColor(selectedPOI.category);
  const icon = categoryIcon(selectedPOI.category);
  const catLabel = categoryLabel(selectedPOI.category);

  // Decide which action buttons are relevant
  const isGate = selectedPOI.category === 'gate';
  const isStand = selectedPOI.category === 'stand';
  const isAmenity = ['food', 'washroom', 'exit', 'helpdesk'].includes(selectedPOI.category);

  return (
    <aside className="right-panel right-panel--selected">
      {/* ── Header ── */}
      <div className="panel-header" style={{ borderLeftColor: color }}>
        <div className="panel-header-icon" style={{ backgroundColor: color + '18', color }}>
          <span style={{ fontSize: '1.4rem' }}>{icon}</span>
        </div>
        <div className="panel-header-text">
          <p className="panel-category">{catLabel}</p>
          <h2 className="panel-title" id="panel-poi-title">{selectedPOI.label}</h2>
        </div>
        <button
          id="btn-close-panel"
          className="panel-close"
          onClick={onClose}
          aria-label="Close panel"
        >
          ✕
        </button>
      </div>

      {/* ── Description ── */}
      {selectedPOI.description && (
        <div className="panel-section">
          <p className="panel-description">{selectedPOI.description}</p>
        </div>
      )}

      {/* ── Metadata chips ── */}
      <div className="panel-section">
        <div className="panel-chips">
          {selectedPOI.congestion && (
            <span className={`chip ${congestionColor(selectedPOI.congestion)}`}>
              {selectedPOI.congestion === 'high' ? '🔴' : selectedPOI.congestion === 'medium' ? '🟡' : '🟢'}{' '}
              {congestionLabel(selectedPOI.congestion)}
            </span>
          )}
          {selectedPOI.level !== undefined && (
            <span className="chip chip--neutral">
              Floor {selectedPOI.level === 0 ? 'G' : selectedPOI.level}
            </span>
          )}
          {selectedPOI.washroomType && (
            <span className="chip chip--cyan">
              {selectedPOI.washroomType === 'neutral' ? '🚻 All-gender' : selectedPOI.washroomType === 'male' ? '🚹 Male' : '🚺 Female'}
            </span>
          )}
          {selectedPOI.cuisineType && (
            <span className="chip chip--green">{selectedPOI.cuisineType}</span>
          )}
        </div>
      </div>

      {/* ── Connectivity info ── */}
      {selectedPOI.leadsToStands && selectedPOI.leadsToStands.length > 0 && (
        <div className="panel-section">
          <p className="panel-section-title">Leads to Stands</p>
          <div className="panel-chips">
            {selectedPOI.leadsToStands.map((sid) => (
              <span key={sid} className="chip chip--indigo">
                🪑 {sid.replace('stand-', '').replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())} Stand
              </span>
            ))}
          </div>
        </div>
      )}
      {selectedPOI.servedByGates && selectedPOI.servedByGates.length > 0 && (
        <div className="panel-section">
          <p className="panel-section-title">Enter via Gates</p>
          <div className="panel-chips">
            {selectedPOI.servedByGates.map((gid) => (
              <span key={gid} className="chip chip--orange">
                🚪 {gid.replace('gate-', 'Gate ')}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ── Quick actions ── */}
      <div className="panel-section panel-actions">
        <p className="panel-section-title">Quick Actions</p>

        {/* Gate → get directions to assigned stand */}
        {isGate && (
          <button
            id="btn-get-directions"
            className="action-btn action-btn--primary action-btn--active"
            onClick={onRouteToMyStand}
          >
            <svg viewBox="0 0 20 20" fill="none" width="15" height="15">
              <path d="M10 2L18 10L10 18L2 10L10 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M10 7v4l2.5 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Directions to My Stand
          </button>
        )}

        {/* Stand → amenity routing */}
        {isStand && (
          <>
            <button
              id="btn-nearest-wc"
              className="action-btn action-btn--secondary action-btn--active"
              onClick={onNearestWashroom}
            >
              🚻 Nearest Washroom
            </button>
            <button
              id="btn-nearest-food"
              className="action-btn action-btn--secondary action-btn--active"
              onClick={onNearestFood}
            >
              🍽️ Nearest Food Stall
            </button>
            <button
              id="btn-nearest-exit"
              className="action-btn action-btn--secondary action-btn--active"
              onClick={onNearestExit}
            >
              🚨 Nearest Exit
            </button>
          </>
        )}

        {/* Amenity → show nearest exit option */}
        {isAmenity && selectedPOI.category !== 'exit' && (
          <button
            id="btn-to-exit-from-amenity"
            className="action-btn action-btn--secondary action-btn--active"
            onClick={onNearestExit}
          >
            🚨 Route to Nearest Exit
          </button>
        )}

        {/* If nothing actionable, show disabled placeholder */}
        {!isGate && !isStand && !isAmenity && (
          <button className="action-btn action-btn--primary" disabled>
            <svg viewBox="0 0 20 20" fill="none" width="15" height="15">
              <path d="M10 2L18 10L10 18L2 10L10 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
            Get Directions
            <span className="btn-phase-badge">Phase 3</span>
          </button>
        )}
      </div>
    </aside>
  );
}
