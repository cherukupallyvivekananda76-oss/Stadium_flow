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

export default function AdminOrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [assignedStallId, setAssignedStallId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc');

  const supabase = createClient();

  useEffect(() => {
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
      }
      setIsLoading(false);
    }
    loadData();
  }, [supabase]);

  const fetchOrders = async (stallId: string) => {
    const { data, error } = await supabase
      .from('food_orders')
      .select('*')
      .eq('stall_id', stallId)
      .eq('status', 'collected')
      .order('created_at', { ascending: false });

    if (data) {
      setOrders(data as Order[]);
    }
  };

  const getSortedOrders = () => {
    const sorted = [...orders];
    switch (sortBy) {
      case 'date-desc':
        return sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      case 'date-asc':
        return sorted.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      case 'amount-desc':
        return sorted.sort((a, b) => b.total_price - a.total_price);
      case 'amount-asc':
        return sorted.sort((a, b) => a.total_price - b.total_price);
      default:
        return sorted;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const totalRevenue = orders.reduce((sum, order) => sum + order.total_price, 0);
  const sortedOrders = getSortedOrders();

  if (isLoading) return <div className="p-8 text-slate-500">Loading order history...</div>;
  if (!assignedStallId) return <div className="p-8 text-slate-500">No stall assigned.</div>;

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div>
          <h2 className="admin-title">Order History</h2>
          <p className="admin-subtitle">View all collected orders</p>
        </div>
      </div>

      <div className="p-6">
        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2 mb-8">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500 mb-2">Total Orders Collected</p>
            <p className="text-4xl font-bold text-slate-800">{orders.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500 mb-2">Total Revenue</p>
            <p className="text-4xl font-bold text-emerald-600">₹{totalRevenue.toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Sort Controls */}
        <div className="mb-6 flex items-center gap-3">
          <label htmlFor="sort-select" className="text-sm font-medium text-slate-600">Sort by:</label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          >
            <option value="date-desc">Most Recent</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>
        </div>

        {/* Orders List */}
        {sortedOrders.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
            No collected orders yet.
          </div>
        ) : (
          <div className="space-y-4">
            {sortedOrders.map(order => (
              <div
                key={order.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
              >
                <div className="p-4 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  {/* Left: Customer & Order Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 mb-2">
                      <p className="font-bold text-slate-800 text-lg">{order.seat_info}</p>
                      <p className="text-xs text-slate-500">Ticket: {order.ticket_ref}</p>
                    </div>
                    <p className="text-sm text-slate-500 mb-3">
                      Collected on {formatDate(order.created_at)}
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="bg-slate-100 rounded-lg px-3 py-1">
                        <p className="text-xs font-semibold text-slate-600">Code: <span className="font-mono text-emerald-600">{order.pickup_code}</span></p>
                      </div>
                    </div>
                  </div>

                  {/* Middle: Items & Total */}
                  <div className="flex-1 md:text-right">
                    <div className="mb-2">
                      <p className="text-xs text-slate-500 mb-1">Items ({order.items.length}):</p>
                      <ul className="space-y-1">
                        {order.items.map((item, idx) => (
                          <li key={idx} className="text-sm text-slate-700">
                            <span className="font-semibold">{item.qty}x</span> {item.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="border-t border-slate-200 pt-2 mt-2">
                      <p className="text-lg font-bold text-slate-800">₹{order.total_price}</p>
                    </div>
                  </div>

                  {/* Right: Status Badge */}
                  <div className="flex items-center justify-center md:justify-end">
                    <span className="px-4 py-2 rounded-full text-sm font-bold uppercase bg-emerald-100 text-emerald-800">
                      ✓ Collected
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
