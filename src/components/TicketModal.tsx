'use client';

// ───────────────────────────────────────────────────────────────
// components/TicketModal.tsx
// Displays the user's full ticket and quick actions (Route to gate/stand)
// ───────────────────────────────────────────────────────────────

import React from 'react';
import { POI } from '@/types/map';

export interface UserTicket {
  matchName: string;
  datetime: string;
  gatePOI: POI | null;
  standPOI: POI | null;
  section: string;
  row: string;
  seat: string;
  barcode: string;
}

interface TicketModalProps {
  ticket: UserTicket;
  onClose: () => void;
  onRouteToGate: () => void;
  onRouteToStand: () => void;
}

export default function TicketModal({ ticket, onClose, onRouteToGate, onRouteToStand }: TicketModalProps) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content ticket-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="ticket-modal-header">
          <div className="ticket-match-info">
            <span className="live-badge">LIVE Match</span>
            <h2>{ticket.matchName}</h2>
            <p>{ticket.datetime}</p>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close Ticket">✕</button>
        </div>

        {/* Ticket Body */}
        <div className="ticket-body">
          <div className="ticket-grid">
            <div className="ticket-box">
              <span className="box-label">ENTRY GATE</span>
              <span className="box-value">{ticket.gatePOI?.label || 'Gate 1'}</span>
            </div>
            <div className="ticket-box">
              <span className="box-label">STAND</span>
              <span className="box-value">{ticket.standPOI?.label.replace(' Stand', '') || 'North'}</span>
            </div>
          </div>
          <div className="ticket-grid ticket-grid--auto">
            <div className="ticket-box">
              <span className="box-label">SEC</span>
              <span className="box-value">{ticket.section}</span>
            </div>
            <div className="ticket-box">
              <span className="box-label">ROW</span>
              <span className="box-value">{ticket.row}</span>
            </div>
            <div className="ticket-box">
              <span className="box-label">SEAT</span>
              <span className="box-value">{ticket.seat}</span>
            </div>
          </div>

          <div className="ticket-barcode">
            <div className="barcode-bars" />
            <span className="barcode-text">{ticket.barcode}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="ticket-actions">
          <p className="ticket-action-label">Quick Navigation</p>
          <div className="ticket-action-grid">
            <button className="ticket-btn secondary" onClick={() => { onRouteToGate(); onClose(); }}>
              <span>🚪</span> Route to Entry Gate
            </button>
            <button className="ticket-btn primary" onClick={() => { onRouteToStand(); onClose(); }}>
              <span>🪑</span> Route to Assigned Seat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
