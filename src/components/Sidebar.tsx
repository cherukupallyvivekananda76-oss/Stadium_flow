'use client';

import React from 'react';
import { POICategory } from '@/types/map';

type FanView = POICategory | 'overview' | 'my-seat' | 'order-food' | 'my-ticket';

interface NavItem {
  id: FanView;
  label: string;
  icon: string;
}

// Clean fan-only navigation — no admin items
const FAN_NAV_ITEMS: NavItem[] = [
  { id: 'overview',    label: 'Stadium Map',  icon: '🗺️'  },
  { id: 'my-seat',     label: 'My Seat',      icon: '🪑'  },
  { id: 'order-food',  label: 'Order Food',   icon: '🍔'  },
  { id: 'my-ticket',   label: 'My Ticket',    icon: '🎫'  },
];

interface SidebarProps {
  activeFilter: FanView;
  onFilterChange: (filter: FanView) => void;
  hasActiveRoute?: boolean;
  isAdmin?: boolean; // if true, render admin nav instead
  onAdminFilterChange?: (filter: POICategory | 'overview' | 'admin-food') => void;
  adminFilter?: POICategory | 'overview' | 'admin-food';
}

const ADMIN_NAV_ITEMS = [
  { id: 'admin-food', label: 'Food Management', icon: '🍽️' },
  { id: 'overview',   label: 'Stadium Map',     icon: '🗺️' },
];

export default function Sidebar({
  activeFilter,
  onFilterChange,
  hasActiveRoute,
  isAdmin = false,
  onAdminFilterChange,
  adminFilter,
}: SidebarProps) {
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
          <p className="logo-sub">{isAdmin ? 'Admin Console' : 'Fan Portal'}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <p className="sidebar-section-label">Navigation</p>

        {isAdmin ? (
          // Admin nav
          ADMIN_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              className={`sidebar-nav-item ${adminFilter === item.id ? 'active' : ''}`}
              onClick={() => onAdminFilterChange?.(item.id as POICategory | 'overview' | 'admin-food')}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              {adminFilter === item.id && <span className="nav-active-dot" />}
            </button>
          ))
        ) : (
          // Fan nav — clean, no admin link
          FAN_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              className={`sidebar-nav-item ${activeFilter === item.id ? 'active' : ''}`}
              onClick={() => onFilterChange(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              {activeFilter === item.id && <span className="nav-active-dot" />}
            </button>
          ))
        )}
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
        <p>{isAdmin ? 'Admin Portal' : 'Fan App'}</p>
        <p>StadiumFlow v0.2</p>
      </div>
    </aside>
  );
}
