'use client';

import React, { useState, useEffect, useRef } from 'react';
import { POI } from '@/types/map';
import { categoryIcon } from '@/lib/poiUtils';
import { createClient } from '@/utils/supabase/client';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  allSearchablePOIs: POI[];
  onSelectPOI: (poi: POI) => void;
  onTicketClick: () => void;
  onAlertClick: () => void;
  hasUnreadAlerts: boolean;
}

export default function Header({ 
  searchQuery, 
  onSearchChange, 
  allSearchablePOIs,
  onSelectPOI,
  onTicketClick,
  onAlertClick,
  hasUnreadAlerts
}: HeaderProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  // Fetch user email
  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserEmail(user.email || 'Fan');
      }
    }
    getUser();
  }, [supabase]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  const searchResults = searchQuery.trim() 
    ? allSearchablePOIs.filter((p) => 
        p.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description ?? '').toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5) // restrict to top 5 results
    : [];

  const handleInputFocus = () => {
    if (searchQuery.trim()) setIsDropdownOpen(true);
  };

  const handleInputChange = (val: string) => {
    onSearchChange(val);
    setIsDropdownOpen(val.trim().length > 0);
  };

  const handleSelectResult = (poi: POI) => {
    onSearchChange('');
    setIsDropdownOpen(false);
    onSelectPOI(poi);
  };

  return (
    <header className="app-header">
      {/* Left: Page title */}
      <div className="header-left">
        <h1 className="header-title">Stadium Map</h1>
        <p className="header-subtitle">Emerald Arena · Mumbai · Gate map &amp; POI guide</p>
      </div>

      {/* Center: Search */}
      <div className="header-center" ref={searchRef}>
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
            onChange={(e) => handleInputChange(e.target.value)}
            onFocus={handleInputFocus}
            autoComplete="off"
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => handleInputChange('')} aria-label="Clear search">
              ✕
            </button>
          )}

          {/* Search Dropdown Overlay */}
          {isDropdownOpen && searchResults.length > 0 && (
            <div className="search-dropdown">
              {searchResults.map(poi => (
                <div 
                  key={poi.id} 
                  className="search-result-item"
                  onClick={() => handleSelectResult(poi)}
                >
                  <span className="search-result-icon">{categoryIcon(poi.category)}</span>
                  <div className="search-result-text">
                    <p className="search-result-title">{poi.label}</p>
                    <p className="search-result-sub">{poi.category.toUpperCase()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          {isDropdownOpen && searchQuery.trim() && searchResults.length === 0 && (
            <div className="search-dropdown">
              <div className="search-result-empty">No locations found.</div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Ticket + Notifications + User */}
      <div className="header-right" style={{ position: 'relative' }}>
        {/* Ticket badge */}
        <div 
          className="ticket-badge ticket-badge--interactive" 
          onClick={onTicketClick}
          role="button"
          tabIndex={0}
        >
          <span className="ticket-icon">🎟️</span>
          <div className="ticket-info">
            <p className="ticket-stand">North Stand · Sec B</p>
            <p className="ticket-row">Row 12 · Seat 04</p>
          </div>
        </div>

        {/* Notification */}
        <div style={{ position: 'relative' }}>
          <button 
            id="btn-notifications" 
            className="icon-btn" 
            aria-label="Notifications"
            onClick={onAlertClick}
          >
            <span className="notification-bell">🔔</span>
            {hasUnreadAlerts && <span className="notification-dot" />}
          </button>
        </div>

        {/* User avatar */}
        <div style={{ position: 'relative' }} ref={userMenuRef}>
          <button 
            id="btn-user-profile" 
            className="user-avatar" 
            aria-label="User profile"
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
          >
            <span>F</span>
          </button>
          
          {/* User menu dropdown */}
          {isUserMenuOpen && (
            <div style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              marginTop: '8px',
              backgroundColor: 'white',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
              zIndex: 1000,
              minWidth: '200px'
            }}>
              <div style={{
                padding: '12px 16px',
                borderBottom: '1px solid #e2e8f0',
                fontSize: '14px',
                fontWeight: '500',
                color: '#64748b'
              }}>
                {userEmail}
              </div>
              <button
                onClick={handleLogout}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  textAlign: 'left',
                  backgroundColor: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  color: '#ef4444',
                  fontWeight: '500',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
