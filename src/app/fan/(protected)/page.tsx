'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import StadiumMap from '@/components/StadiumMap';
import MapLegend from '@/components/MapLegend';
import RightInfoPanel from '@/components/RightInfoPanel';
import RoutePanel from '@/components/RoutePanel';
import TicketModal, { UserTicket } from '@/components/TicketModal';
import AlertsPanel from '@/components/AlertsPanel';
import FoodOrderPanel from '@/components/FoodOrderPanel';
import { stadiumData } from '@/data/mapData';
import { POI, POICategory, StandSection } from '@/types/map';
import { Route } from '@/types/route';
import { buildRoute, findNearestPOI, makeStandPOI } from '@/lib/routeEngine';

type FanView = POICategory | 'overview' | 'my-seat' | 'order-food' | 'my-ticket';

function getStandAsPOI(standId: string, stands: StandSection[], pois: POI[]): POI | null {
  const stand = stands.find((s) => s.id === standId);
  if (!stand) return null;
  return makeStandPOI(stand, pois);
}

// Mock ticket — will be replaced with real Supabase data in next phase
const MOCK_TICKET: Omit<UserTicket, 'gatePOI' | 'standPOI'> = {
  matchName: 'India vs Australia',
  datetime: 'Oct 24, 2026 · 14:00 IST',
  section: 'Sec B',
  row: '12',
  seat: '04',
  barcode: '8493028475920194'
};

export default function FanAppShell() {
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null);
  const [activeView, setActiveView] = useState<FanView>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRoute, setActiveRoute] = useState<Route | null>(null);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [isAlertsMenuOpen, setIsAlertsMenuOpen] = useState(false);

  const allSearchablePOIs = useMemo(() => {
    const standsPOIs = stadiumData.stands.map(s => makeStandPOI(s, stadiumData.pois));
    return [...stadiumData.pois, ...standsPOIs];
  }, []);

  const userTicket: UserTicket = useMemo(() => ({
    ...MOCK_TICKET,
    gatePOI: stadiumData.pois.find(p => p.id === 'gate-1') || null,
    standPOI: getStandAsPOI('stand-north', stadiumData.stands, stadiumData.pois)
  }), []);

  const hasUnreadAlerts = useMemo(() =>
    allSearchablePOIs.some(p => p.congestion === 'high')
  , [allSearchablePOIs]);

  const handleSelectPOI = useCallback((poi: POI | null) => {
    setSelectedPOI(poi);
    setActiveRoute(null);
  }, []);

  const handleViewChange = (view: FanView) => {
    setActiveView(view);
    setSelectedPOI(null);
    setActiveRoute(null);
    // When clicking "My Ticket", open the ticket modal
    if (view === 'my-ticket') {
      setIsTicketModalOpen(true);
    }
    // When clicking "My Seat", highlight their gate and stand on map
    if (view === 'my-seat') {
      handleSelectPOI(userTicket.gatePOI);
    }
  };

  const startRoute = useCallback((dest: POI, start?: POI | null) => {
    const origin = start || selectedPOI;
    if (!origin) return;
    const route = buildRoute(origin, dest, stadiumData.pois, stadiumData.stands);
    setActiveRoute(route);
  }, [selectedPOI]);

  const handleRouteToMyGate = useCallback(() => {
    if (!selectedPOI || !userTicket.gatePOI) return;
    startRoute(userTicket.gatePOI);
  }, [selectedPOI, userTicket.gatePOI, startRoute]);

  const handleRouteToMyStand = useCallback(() => {
    if (!selectedPOI || !userTicket.standPOI) return;
    startRoute(userTicket.standPOI);
  }, [selectedPOI, userTicket.standPOI, startRoute]);

  const handleNearestWashroom = useCallback(() => {
    if (!selectedPOI) return;
    const nearest = findNearestPOI(selectedPOI, 'washroom', stadiumData.pois, stadiumData.stands);
    if (nearest) startRoute(nearest);
  }, [selectedPOI, startRoute]);

  const handleNearestFood = useCallback(() => {
    if (!selectedPOI) return;
    const nearest = findNearestPOI(selectedPOI, 'food', stadiumData.pois, stadiumData.stands);
    if (nearest) startRoute(nearest);
  }, [selectedPOI, startRoute]);

  const handleNearestExit = useCallback(() => {
    if (!selectedPOI) return;
    const nearest = findNearestPOI(selectedPOI, 'exit', stadiumData.pois, stadiumData.stands);
    if (nearest) startRoute(nearest);
  }, [selectedPOI, startRoute]);

  // Map filter derived from view
  const mapFilter = useMemo((): POICategory | 'overview' => {
    if (activeView === 'overview' || activeView === 'my-seat' || activeView === 'my-ticket') return 'overview';
    if (activeView === 'order-food') return 'food';
    return activeView as POICategory | 'overview';
  }, [activeView]);

  return (
    <div className="app-shell">
      <Sidebar
        activeFilter={activeView}
        onFilterChange={handleViewChange}
        hasActiveRoute={!!activeRoute}
      />

      <div className="app-main">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          allSearchablePOIs={allSearchablePOIs}
          onSelectPOI={handleSelectPOI}
          onTicketClick={() => setIsTicketModalOpen(true)}
          onAlertClick={() => setIsAlertsMenuOpen(!isAlertsMenuOpen)}
          hasUnreadAlerts={hasUnreadAlerts}
        />

        <div className="app-content">
          {activeView === 'order-food' ? (
            // Food Ordering view — full panel
            <FoodOrderPanel
              userTicket={userTicket}
              onClose={() => setActiveView('overview')}
            />
          ) : (
            <>
              <div className="map-area">
                <StadiumMap
                  mapData={stadiumData}
                  selectedPOI={selectedPOI}
                  activeFilter={mapFilter}
                  searchQuery={searchQuery}
                  activeRoute={activeRoute}
                  onSelectPOI={handleSelectPOI}
                />
                <MapLegend />

                <div className="alerts-anchor">
                  <AlertsPanel
                    isOpen={isAlertsMenuOpen}
                    onClose={() => setIsAlertsMenuOpen(false)}
                    allPOIs={allSearchablePOIs}
                    onSelectAlertPOI={handleSelectPOI}
                  />
                </div>
              </div>

              {activeRoute ? (
                <RoutePanel
                  route={activeRoute}
                  onClear={() => setActiveRoute(null)}
                />
              ) : (
                <RightInfoPanel
                  selectedPOI={selectedPOI}
                  onClose={() => handleSelectPOI(null)}
                  onRouteToMyStand={handleRouteToMyStand}
                  onNearestWashroom={handleNearestWashroom}
                  onNearestFood={handleNearestFood}
                  onNearestExit={handleNearestExit}
                />
              )}
            </>
          )}
        </div>
      </div>

      {isTicketModalOpen && (
        <TicketModal
          ticket={userTicket}
          onClose={() => setIsTicketModalOpen(false)}
          onRouteToGate={() => {
            setIsTicketModalOpen(false);
            if (!selectedPOI && userTicket.gatePOI) {
              handleSelectPOI(userTicket.gatePOI);
            } else if (selectedPOI) {
              handleRouteToMyGate();
            }
          }}
          onRouteToStand={() => {
            setIsTicketModalOpen(false);
            if (!selectedPOI && userTicket.standPOI) {
              handleSelectPOI(userTicket.standPOI);
            } else if (selectedPOI) {
              handleRouteToMyStand();
            }
          }}
        />
      )}
    </div>
  );
}
