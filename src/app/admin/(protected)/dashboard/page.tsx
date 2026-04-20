'use client';

import React, { useState, useEffect } from 'react';
import AdminSidebar, { AdminTab } from '@/components/AdminSidebar';
import Header from '@/components/Header';
import AdminFoodMenu from '@/components/AdminFoodMenu';
import AdminLiveOrders from '@/components/AdminLiveOrders';
import AdminOrderHistory from '@/components/AdminOrderHistory';
import { createClient } from '@/utils/supabase/client';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>('live-orders');
  const [stallName, setStallName] = useState<string>('Loading...');
  const supabase = createClient();

  useEffect(() => {
    async function loadStallInfo() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get stall assignment
      const { data: assignment } = await supabase
        .from('admin_stall_assignments')
        .select('stall_id')
        .eq('admin_id', user.id)
        .single();
        
      if (assignment) {
        // Get stall name
        const { data: stall } = await supabase
          .from('food_stalls')
          .select('name')
          .eq('id', assignment.stall_id)
          .single();
          
        if (stall) setStallName(stall.name);
      }
    }
    loadStallInfo();
  }, [supabase]);

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'live-orders':
        return <AdminLiveOrders />;
      case 'menu-management':
        return <AdminFoodMenu />;
      case 'order-history':
        return <AdminOrderHistory />;
      case 'stall-settings':
        return <div className="p-8 text-slate-500 text-center">Stall Settings coming soon.</div>;
      default:
        return <AdminLiveOrders />;
    }
  };

  return (
    <div className="app-shell flex h-screen overflow-hidden">
      <AdminSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        stallName={stallName}
      />

      <div className="app-main flex flex-col flex-1">
        <Header
          searchQuery=""
          onSearchChange={() => {}}
          allSearchablePOIs={[]}
          onSelectPOI={() => {}}
          onTicketClick={() => {}}
          onAlertClick={() => {}}
          hasUnreadAlerts={false}
          hideSearch={true} // Optional: hide map search for admin if implemented in Header
        />

        <div className="flex flex-row flex-1 overflow-hidden relative bg-slate-50">
          <div className="flex-1 h-full overflow-y-auto">
            {renderActiveTab()}
          </div>
        </div>
      </div>
    </div>
  );
}
