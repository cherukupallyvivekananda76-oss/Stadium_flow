'use client';

import React, { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import AdminFoodMenu from '@/components/AdminFoodMenu';
import { POICategory } from '@/types/map';

export default function AdminAppShell() {
  const [activeFilter, setActiveFilter] = useState<POICategory | 'overview' | 'admin-food'>('admin-food');
  const [searchQuery, setSearchQuery] = useState('');

  const handleFilterChange = (filter: POICategory | 'overview' | 'admin-food') => {
    // Basic navigation block: admin stays in admin for MVP
    if (filter !== 'admin-food') return;
    setActiveFilter(filter);
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeFilter={activeFilter}
        onFilterChange={handleFilterChange}
      />

      <div className="app-main">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          allSearchablePOIs={[]}
          onSelectPOI={() => {}}
          onTicketClick={() => {}}
          onAlertClick={() => {}}
          hasUnreadAlerts={false}
        />

        <div className="app-content">
          <AdminFoodMenu />
        </div>
      </div>
    </div>
  );
}
