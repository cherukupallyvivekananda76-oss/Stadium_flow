'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import StadiumMap from '@/components/StadiumMap';
import { stadiumData } from '@/data/mapData';
import { POI } from '@/types/map';
import { confirmStallAssignment } from '@/app/auth/actions';

export default function AdminStallSelection() {
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSelectPOI = (poi: POI | null) => {
    // Only allow selecting food stalls
    if (poi && poi.category === 'food') {
      setSelectedPOI(poi);
    } else {
      setSelectedPOI(null);
    }
  };

  const handleConfirm = async () => {
    if (!selectedPOI) return;
    setIsSubmitting(true);
    
    // Call server action
    const res = await confirmStallAssignment(`stall_${selectedPOI.id}`, selectedPOI.id, selectedPOI.name);
    
    if (res.error) {
      alert(res.error);
      setIsSubmitting(false);
    } else {
      router.push('/admin/dashboard');
    }
  };

  return (
    <div className="flex h-screen flex-row bg-slate-100">
      <div className="flex w-96 flex-col border-r border-slate-200 bg-white p-8 shadow-xl z-10">
        <div className="mb-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 text-xl">
             📍
          </div>
          <h1 className="text-2xl font-bold font-outfit text-slate-900 leading-tight">Select Your Stall</h1>
          <p className="mt-2 text-sm text-slate-500">
            Please select the specific food & beverage stall you operate from the stadium map.
          </p>
        </div>

        {selectedPOI ? (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-6">
            <h3 className="font-bold text-emerald-900">{selectedPOI.name}</h3>
            <p className="text-sm text-emerald-700 mt-1">Level {selectedPOI.level || 1} Concourse</p>
            
            <button 
              onClick={handleConfirm}
              disabled={isSubmitting}
              className="mt-6 w-full rounded-md bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Assigning...' : 'Confirm Assignment'}
            </button>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <span className="text-2xl opacity-50 block mb-2">👆</span>
            <p className="text-sm font-medium text-slate-500">Click a food stall icon on the map to select it.</p>
          </div>
        )}
      </div>

      <div className="relative flex-1 bg-[#eaeaea] overflow-hidden">
        <StadiumMap
          mapData={stadiumData}
          selectedPOI={selectedPOI}
          activeFilter="admin-food" // Forces only food stalls to show
          searchQuery=""
          activeRoute={null}
          onSelectPOI={handleSelectPOI}
        />
        
        {/* Optional overlay gradient to make map look recessed */}
        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_50px_rgba(0,0,0,0.1)]" />
      </div>
    </div>
  );
}
