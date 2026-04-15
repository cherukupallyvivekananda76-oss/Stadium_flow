'use client';

import React from 'react';
import { POICategory } from '@/types/map';

interface NavItem {
  id: POICategory | 'overview';
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview',  label: 'Overview',    icon: '🏟️' },
  { id: 'gate',      label: 'Gates',       icon: '🚪' },
  { id: 'stand',     label: 'Stands',      icon: '🪑' },
  { id: 'food',      label: 'Food Stalls', icon: '🍽️' },
  { id: 'washroom',  label: 'Washrooms',   icon: '🚻' },
  { id: 'exit',      label: 'Exits',       icon: '🚨' },
  { id: 'helpdesk',  label: 'Help Desk',   icon: '💬' },
];

interface SidebarProps {
  activeFilter: POICategory | 'overview';
  onFilterChange: (filter: POICategory | 'overview') => void;
}

export default function Sidebar({ activeFilter, onFilterChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="14" stroke="white" strokeWidth="2" opacity="0.3" />
            <circle cx="16" cy="16" r="9" stroke="white" strokeWidth="1.5" opacity="0.5" />
            <circle cx="16" cy="16" r="4" fill="white" opacity="0.9" />
            <line x1="16" y1="2" x2="16" y2="8" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <line x1="30" y1="16" x2="24" y2="16" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <line x1="16" y1="30" x2="16" y2="24" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <line x1="2" y1="16" x2="8" y2="16" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <p className="logo-title">StadiumFlow</p>
          <p className="logo-sub">Emerald Arena</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <p className="sidebar-section-label">Navigation</p>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            id={`nav-${item.id}`}
            className={`sidebar-nav-item ${activeFilter === item.id ? 'active' : ''}`}
            onClick={() => onFilterChange(item.id as POICategory | 'overview')}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {activeFilter === item.id && <span className="nav-active-dot" />}
          </button>
        ))}
      </nav>

      {/* Match Info */}
      <div className="sidebar-match-card">
        <p className="match-label">LIVE MATCH</p>
        <p className="match-teams">India vs Australia</p>
        <p className="match-detail">3rd ODI · Mumbai</p>
        <div className="match-status">
          <span className="live-dot" />
          <span>In Progress</span>
        </div>
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <p>Phase 1 — Map Foundation</p>
        <p>StadiumFlow v0.1</p>
      </div>
    </aside>
  );
}
