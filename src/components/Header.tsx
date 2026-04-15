'use client';

import React from 'react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export default function Header({ searchQuery, onSearchChange }: HeaderProps) {
  return (
    <header className="app-header">
      {/* Left: Page title */}
      <div className="header-left">
        <h1 className="header-title">Stadium Map</h1>
        <p className="header-subtitle">Emerald Arena · Mumbai · Gate map &amp; POI guide</p>
      </div>

      {/* Center: Search */}
      <div className="header-center">
        <div className="search-wrap">
          <svg className="search-icon" viewBox="0 0 20 20" fill="none">
            <circle cx="9" cy="9" r="6" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="13.5" y1="13.5" x2="17" y2="17" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            id="header-search"
            type="text"
            className="search-input"
            placeholder="Search gates, stands, food stalls…"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => onSearchChange('')} aria-label="Clear search">
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Right: Ticket + Notifications + User */}
      <div className="header-right">
        {/* Ticket badge */}
        <div className="ticket-badge">
          <span className="ticket-icon">🎟️</span>
          <div className="ticket-info">
            <p className="ticket-stand">North Stand · Sec B</p>
            <p className="ticket-row">Row 12 · Seat 04</p>
          </div>
        </div>

        {/* Notification */}
        <button id="btn-notifications" className="icon-btn" aria-label="Notifications">
          <span className="notification-bell">🔔</span>
          <span className="notification-dot" />
        </button>

        {/* User avatar */}
        <button id="btn-user-profile" className="user-avatar" aria-label="User profile">
          <span>F</span>
        </button>
      </div>
    </header>
  );
}
