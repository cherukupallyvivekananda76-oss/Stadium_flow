'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';

interface OrderItem {
  id: string;
  name: string;
  qty: number;
  price: number;
}

interface Order {
  id: string;
  fan_id: string;
  ticket_ref: string;
  seat_info: string;
  items: OrderItem[];
  total_price: number;
  status: 'pending' | 'preparing' | 'ready' | 'collected';
  created_at: string;
  pickup_code: string;
}

export default function AdminLiveOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [assignedStallId, setAssignedStallId] = useState<string | null>(null);
  
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [enteredCode, setEnteredCode] = useState('');
  const [verifyError, setVerifyError] = useState('');

  const supabase = createClient();

  useEffect(() => {
    let subscription: ReturnType<typeof supabase.channel> | null = null;

    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return setIsLoading(false);

      const { data: assignments } = await supabase
        .from('admin_stall_assignments')
        .select('stall_id')
        .eq('admin_id', user.id)
        .single();
        
      if (assignments && assignments.stall_id) {
        setAssignedStallId(assignments.stall_id);
        await fetchOrders(assignments.stall_id);

        // Set up real-time subscription for live order updates
        subscription = supabase
          .channel(`food-orders-${assignments.stall_id}`)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'food_orders', filter: `stall_id=eq.${assignments.stall_id}` },
            (payload) => {
              fetchOrders(assignments.stall_id);
            }
          )
          .subscribe((status) => {
            if (status === 'SUBSCRIBED') {
              console.log('✓ Realtime subscription active for stall:', assignments.stall_id);
            }
          });
      } else {
        setIsLoading(false);
      }
    }
    loadData();

    return () => {
      if (subscription) {
        supabase.removeChannel(subscription);
      }
    };
    // Removed supabase from deps to prevent re-subscription loops
  }, []);

  const fetchOrders = async (stallId: string) => {
    const { data, error } = await supabase
      .from('food_orders')
      .select('*')
      .eq('stall_id', stallId)
      .neq('status', 'collected')
      .order('created_at', { ascending: true });
    
    if (data) setOrders(data as Order[]);
    setIsLoading(false);
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    await supabase.from('food_orders').update({ status: newStatus }).eq('id', orderId);
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus as any } : o));
  };

  const handleVerifyClick = (order: Order) => {
    setSelectedOrder(order);
    setEnteredCode('');
    setVerifyError('');
    setVerifyModalOpen(true);
  };

  const handleConfirmVerification = async () => {
    if (!selectedOrder) return;
    
    if (enteredCode.toUpperCase() === selectedOrder.pickup_code.toUpperCase()) {
      await updateStatus(selectedOrder.id, 'collected');
      setVerifyModalOpen(false);
      setOrders(orders.filter(o => o.id !== selectedOrder.id)); // remove from live orders
    } else {
      setVerifyError('Invalid pickup code. Please check with the fan.');
    }
  };

  if (isLoading) return <div className="p-8 text-slate-500">Loading live orders...</div>;
  if (!assignedStallId) return <div className="p-8 text-slate-500">No stall assigned.</div>;

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div>
          <h2 className="admin-title">Live Orders</h2>
          <p className="admin-subtitle">Manage and fulfill incoming orders</p>
        </div>
      </div>

      <div className="p-6">
        {orders.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
            No active orders at the moment.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-800">{order.seat_info}</p>
                    <p className="text-xs text-slate-500">Ticket: {order.ticket_ref}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    order.status === 'preparing' ? 'bg-blue-100 text-blue-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {order.status}
                  </span>
                </div>
                
                <div className="p-4 flex-1">
                  <ul className="space-y-2 mb-4">
                    {order.items.map(item => (
                      <li key={item.id} className="flex justify-between text-sm">
                        <span><span className="font-bold text-slate-700">{item.qty}x</span> {item.name}</span>
                        <span className="text-slate-500">₹{item.price * item.qty}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-slate-100 pt-2 flex justify-between font-bold text-slate-800">
                    <span>Total</span>
                    <span>₹{order.total_price}</span>
                  </div>
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-2">
                  {order.status === 'pending' && (
                    <button onClick={() => updateStatus(order.id, 'preparing')} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-semibold transition">
                      Accept & Prep
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button onClick={() => updateStatus(order.id, 'ready')} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-semibold transition">
                      Mark Ready
                    </button>
                  )}
                  {order.status === 'ready' && (
                    <button onClick={() => handleVerifyClick(order)} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-sm font-semibold transition">
                      Verify & Handover
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {verifyModalOpen && selectedOrder && (
        <div className="modal-backdrop flex items-center justify-center bg-black/50 fixed inset-0 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="text-xl font-bold text-slate-800 mb-2">Verify Pickup</h3>
            <p className="text-sm text-slate-500 mb-6">
              Ask the fan for their 4-digit pickup code for order <span className="font-bold">{selectedOrder.seat_info}</span>.
            </p>
            
            <input 
              type="text" 
              maxLength={4}
              value={enteredCode}
              onChange={(e) => setEnteredCode(e.target.value.toUpperCase())}
              placeholder="e.g. A4X9"
              className="w-full text-center text-3xl tracking-widest font-mono font-bold p-4 border-2 border-slate-200 rounded-xl mb-2 focus:border-emerald-500 focus:outline-none"
              autoFocus
            />
            
            {verifyError && <p className="text-rose-600 text-sm font-medium mb-4 text-center">{verifyError}</p>}
            
            <div className="flex gap-3 mt-6">
              <button onClick={() => setVerifyModalOpen(false)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition">
                Cancel
              </button>
              <button onClick={handleConfirmVerification} className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold transition">
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
