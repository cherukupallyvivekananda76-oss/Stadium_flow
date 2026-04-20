'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { UserTicket } from '@/components/TicketModal';

interface StallWithMenu {
  id: string;
  poi_id: string;
  name: string;
  location_label: string;
  menu_items: MenuItemRow[];
}

interface MenuItemRow {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  is_available: boolean;
}

interface CartItem {
  item: MenuItemRow;
  stall_id: string;
  stall_name: string;
  quantity: number;
}

interface FoodOrderPanelProps {
  userTicket: UserTicket;
  onClose: () => void;
}

export default function FoodOrderPanel({ userTicket, onClose }: FoodOrderPanelProps) {
  const [stalls, setStalls] = useState<StallWithMenu[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeStall, setActiveStall] = useState<string | null>(null);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function loadStalls() {
      const { data: stallsData } = await supabase
        .from('food_stalls')
        .select('id, poi_id, name, location_label');

      if (!stallsData) return setIsLoading(false);

      // Load menu items for each stall
      const stallsWithMenus = await Promise.all(
        stallsData.map(async (stall) => {
          const { data: items } = await supabase
            .from('menu_items')
            .select('id, name, description, category, price, is_available')
            .eq('stall_id', stall.id)
            .eq('is_available', true);

          return { ...stall, menu_items: items || [] };
        })
      );

      setStalls(stallsWithMenus);
      if (stallsWithMenus.length > 0) setActiveStall(stallsWithMenus[0].id);
      setIsLoading(false);
    }
    loadStalls();
  }, []);

  const addToCart = (item: MenuItemRow, stallId: string, stallName: string) => {
    setCart(prev => {
      const existing = prev.find(c => c.item.id === item.id);
      if (existing) {
        return prev.map(c => c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { item, stall_id: stallId, stall_name: stallName, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => {
      const existing = prev.find(c => c.item.id === itemId);
      if (existing && existing.quantity > 1) {
        return prev.map(c => c.item.id === itemId ? { ...c, quantity: c.quantity - 1 } : c);
      }
      return prev.filter(c => c.item.id !== itemId);
    });
  };

  const cartTotal = cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  const [orderPickupCode, setOrderPickupCode] = useState('');

  const generatePickupCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setIsOrdering(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const newPickupCode = generatePickupCode();
    setOrderPickupCode(newPickupCode);

    // Group cart items by stall
    const byStall: Record<string, CartItem[]> = {};
    cart.forEach(c => {
      if (!byStall[c.stall_id]) byStall[c.stall_id] = [];
      byStall[c.stall_id].push(c);
    });

    // Place one order per stall
    for (const [stall_id, items] of Object.entries(byStall)) {
      await supabase.from('food_orders').insert({
        fan_id: user.id,
        stall_id,
        ticket_ref: userTicket.barcode,
        seat_info: `${userTicket.section} · Row ${userTicket.row} · Seat ${userTicket.seat}`,
        items: items.map(c => ({ id: c.item.id, name: c.item.name, qty: c.quantity, price: c.item.price })),
        total_price: items.reduce((s, c) => s + c.item.price * c.quantity, 0),
        status: 'pending',
        pickup_code: newPickupCode,
      });
    }

    setIsOrdering(false);
    setCart([]);
    setOrderPlaced(true);
  };

  const currentStall = stalls.find(s => s.id === activeStall);

  if (orderPlaced) {
    return (
      <div className="flex flex-col flex-1 items-center justify-center bg-white text-center p-8">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Order Placed!</h2>
        <p className="text-slate-500 mb-6">Your food is being prepared at the stall.</p>
        
        <div className="bg-slate-100 border-2 border-slate-200 rounded-2xl p-6 mb-8 w-full max-w-sm">
          <p className="text-sm font-bold text-slate-500 mb-2 uppercase tracking-wider">Your Pickup Code</p>
          <p className="text-5xl font-mono font-black text-emerald-600 tracking-widest">{orderPickupCode}</p>
        </div>

        <p className="text-sm text-slate-400 mb-6 max-w-xs">Show this code to the staff at the counter to collect your order.</p>
        
        <button onClick={() => { setOrderPlaced(false); onClose(); }}
          className="rounded-lg bg-emerald-600 px-8 py-4 font-bold text-white hover:bg-emerald-700 transition">
          Back to Map
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 bg-white overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>Order Food</h2>
          <p className="text-sm text-slate-500">
            {userTicket.section} · Row {userTicket.row} · Seat {userTicket.seat}
          </p>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
      </div>

      {isLoading ? (
        <div className="flex flex-1 items-center justify-center text-slate-400">Loading stalls...</div>
      ) : (
        <div className="flex flex-1 overflow-hidden">

          {/* Left — Stall selector + Menu */}
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Stall Tabs */}
            <div className="flex gap-2 px-6 py-3 border-b border-slate-100 overflow-x-auto">
              {stalls.map(stall => (
                <button
                  key={stall.id}
                  onClick={() => setActiveStall(stall.id)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                    activeStall === stall.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {stall.name}
                  <span className="ml-1 text-xs opacity-70">({stall.location_label})</span>
                </button>
              ))}
            </div>

            {/* Menu Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {currentStall?.menu_items.length === 0 && (
                <div className="text-center text-slate-400 py-12">No items available at this stall.</div>
              )}
              {currentStall?.menu_items.map(item => {
                const cartItem = cart.find(c => c.item.id === item.id);
                return (
                  <div key={item.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 text-sm">{item.name}</p>
                      {item.description && <p className="text-xs text-slate-500 truncate">{item.description}</p>}
                      <p className="mt-1 text-sm font-bold text-emerald-600">₹{item.price.toFixed(0)}</p>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      {cartItem ? (
                        <>
                          <button onClick={() => removeFromCart(item.id)}
                            className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold hover:bg-slate-300">−</button>
                          <span className="w-6 text-center font-bold text-slate-800">{cartItem.quantity}</span>
                          <button onClick={() => addToCart(item, currentStall.id, currentStall.name)}
                            className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold hover:bg-emerald-700">+</button>
                        </>
                      ) : (
                        <button onClick={() => addToCart(item, currentStall.id, currentStall.name)}
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">
                          Add
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right — Cart */}
          <div className="w-72 flex flex-col border-l border-slate-200 bg-slate-50">
            <div className="px-4 py-4 border-b border-slate-200">
              <h3 className="font-bold text-slate-800">Cart {cartCount > 0 && `(${cartCount})`}</h3>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
              {cart.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">Add items to get started</p>
              ) : (
                cart.map(c => (
                  <div key={c.item.id} className="flex justify-between items-center text-sm">
                    <div>
                      <p className="font-medium text-slate-700">{c.item.name}</p>
                      <p className="text-xs text-slate-400">{c.stall_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-800">×{c.quantity}</p>
                      <p className="text-emerald-600">₹{(c.item.price * c.quantity).toFixed(0)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="px-4 py-4 border-t border-slate-200 space-y-3">
                <div className="flex justify-between text-sm font-semibold text-slate-800">
                  <span>Total</span>
                  <span>₹{cartTotal.toFixed(0)}</span>
                </div>
                <p className="text-xs text-slate-500">Pickup at stall concourse</p>
                <button
                  onClick={handlePlaceOrder}
                  disabled={isOrdering}
                  className="w-full rounded-lg bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {isOrdering ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
