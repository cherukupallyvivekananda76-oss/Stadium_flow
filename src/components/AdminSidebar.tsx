'use client';

import React from 'react';

export type AdminTab = 'live-orders' | 'menu-management' | 'order-history' | 'stall-settings';

interface AdminNavItem {
  id: AdminTab;
  label: string;
  icon: string;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { id: 'live-orders', label: 'Live Orders', icon: '🛎️' },
  { id: 'menu-management', label: 'Menu Management', icon: '🍽️' },
  { id: 'order-history', label: 'Order History', icon: '📋' },
  { id: 'stall-settings', label: 'Stall Settings', icon: '⚙️' },
];

interface AdminSidebarProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  stallName?: string;
}

export default function AdminSidebar({ activeTab, onTabChange, stallName = 'Loading Stall...' }: AdminSidebarProps) {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="14" stroke="white" strokeWidth="2" opacity="0.3" />
            <circle cx="16" cy="16" r="9" stroke="white" strokeWidth="1.5" opacity="0.5" />
            <circle cx="16" cy="16" r="4" fill="white" opacity="0.9" />
            <path d="M10 16l4 4 8-8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <p className="logo-title">Admin Portal</p>
          <p className="logo-sub">StadiumFlow</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <p className="sidebar-section-label">Management</p>

        {ADMIN_NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            id={`nav-${item.id}`}
            className={`sidebar-nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => onTabChange(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {activeTab === item.id && <span className="nav-active-dot" />}
          </button>
        ))}
      </nav>

      {/* Stall Info */}
      <div className="sidebar-match-card">
        <p className="match-label">YOUR STALL</p>
        <p className="match-teams">{stallName}</p>
        <div className="match-status">
          <span className="live-dot" />
          <span>Active</span>
        </div>
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <p>Admin Dashboard</p>
        <p>StadiumFlow v0.2</p>
      </div>
    </aside>
  );
}
