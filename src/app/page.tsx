'use client';

import React, { useState, useMemo } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import StadiumMap from '@/components/StadiumMap';
import MapLegend from '@/components/MapLegend';
import RightInfoPanel from '@/components/RightInfoPanel';
import { stadiumData } from '@/data/mapData';
import { POI, POICategory } from '@/types/map';

export default function Home() {
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null);
  const [activeFilter, setActiveFilter] = useState<POICategory | 'overview'>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  // When filter changes, clear selection
  const handleFilterChange = (filter: POICategory | 'overview') => {
    setActiveFilter(filter);
    setSelectedPOI(null);
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    if (q) setActiveFilter('overview'); // show all when searching
  };

  return (
    <div className="app-shell">
      <Sidebar activeFilter={activeFilter} onFilterChange={handleFilterChange} />

      <div className="app-main">
        <Header searchQuery={searchQuery} onSearchChange={handleSearchChange} />

        <div className="app-content">
          {/* Map area */}
          <div className="map-area">
            <StadiumMap
              mapData={stadiumData}
              selectedPOI={selectedPOI}
              activeFilter={activeFilter}
              searchQuery={searchQuery}
              onSelectPOI={setSelectedPOI}
            />
            <MapLegend />
          </div>

          {/* Right panel */}
          <RightInfoPanel
            selectedPOI={selectedPOI}
            onClose={() => setSelectedPOI(null)}
          />
        </div>
      </div>
    </div>
  );
}
