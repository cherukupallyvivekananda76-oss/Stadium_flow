'use client';

// ───────────────────────────────────────────────────────────────
// components/AdminFoodMenu.tsx
// Dashboard for managing food menu items.
// ───────────────────────────────────────────────────────────────

import React, { useState, useMemo, useEffect } from 'react';
import { MenuItem, FoodCategory } from '@/types/food';
import { createClient } from '@/utils/supabase/client';

const CATEGORIES: (FoodCategory | 'All')[] = ['All', 'Snacks', 'Meals', 'Beverages', 'Combos', 'Desserts'];

export default function AdminFoodMenu() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [assignedStallId, setAssignedStallId] = useState<string | null>(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<FoodCategory | 'All'>('All');
  const supabase = createClient();

  // Load Admin's Stall Assignment and Menu on mount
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
        
        // Fetch Menu Items
        const { data: menuData } = await supabase
          .from('menu_items')
          .select('*')
          .eq('stall_id', assignments.stall_id);
          
        if (menuData) {
          // Map DB snake_case to our CamelCase types
          setItems(menuData.map((d: any) => ({
            id: d.id,
            name: d.name,
            description: d.description || '',
            category: d.category as FoodCategory,
            price: Number(d.price),
            isAvailable: d.is_available,
            isSoldOut: d.is_sold_out,
            prepTimeMin: d.prep_time_min
          })));
        }
      }
      setIsLoading(false);
    }
    loadData();
  }, [supabase]);

  const totalItems = items.length;
  const availableItems = items.filter(i => i.isAvailable && !i.isSoldOut).length;
  const soldOutItems = items.filter(i => i.isSoldOut).length;

  const filteredItems = useMemo(() => {
    if (activeCategoryFilter === 'All') return items;
    return items.filter(i => i.category === activeCategoryFilter);
  }, [items, activeCategoryFilter]);

  const handleToggleSoldOut = async (id: string) => {
    const target = items.find(i => i.id === id);
    if (!target) return;
    
    const newVal = !target.isSoldOut;
    setItems(items.map(i => i.id === id ? { ...i, isSoldOut: newVal } : i));
    
    await supabase.from('menu_items').update({ is_sold_out: newVal }).eq('id', id);
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if(confirm('Are you sure you want to delete this menu item?')) {
      setItems(items.filter(i => i.id !== id));
      await supabase.from('menu_items').delete().eq('id', id);
    }
  };

  const handleSave = async (item: MenuItem) => {
    if (!assignedStallId) return alert('No stall assigned!');
    
    const dbPayload = {
      stall_id: assignedStallId,
      name: item.name,
      category: item.category,
      price: item.price,
      description: item.description,
      is_available: item.isAvailable,
      is_sold_out: item.isSoldOut ?? false,
      prep_time_min: item.prepTimeMin
    };

    const isNewItem = item.id.startsWith('new-');

    if (isNewItem) {
      // INSERT new item
      const { data, error } = await supabase.from('menu_items').insert([dbPayload]).select('id').single();
      if (error) {
        console.error('Insert error:', error);
        return alert(`Failed to save: ${error.message}`);
      }
      if (data) {
        setItems(prev => [...prev, { ...item, id: data.id }]);
      }
    } else {
      // UPDATE existing
      const { error } = await supabase.from('menu_items').update(dbPayload).eq('id', item.id);
      if (error) {
        console.error('Update error:', error);
        return alert(`Failed to update: ${error.message}`);
      }
      setItems(prev => prev.map(i => i.id === item.id ? item : i));
    }
    
    setIsModalOpen(false);
    setEditingItem(null);
  };


  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div>
          <h2 className="admin-title">Food Management</h2>
          <p className="admin-subtitle">
            {isLoading ? 'Loading Menu...' : assignedStallId ? 'Manage your stall menu and availability' : 'No Stall Assigned'}
          </p>
        </div>
        <button 
          className="admin-btn primary add-btn"
          disabled={!assignedStallId || isLoading}
          onClick={() => { setEditingItem(null); setIsModalOpen(true); }}
        >
          <span>+</span> Add Menu Item
        </button>
      </div>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <p className="stat-label">Total Items</p>
          <p className="stat-value">{totalItems}</p>
        </div>
        <div className="admin-stat-card">
          <p className="stat-label">Available</p>
          <p className="stat-value !text-emerald-600">{availableItems}</p>
        </div>
        <div className="admin-stat-card">
          <p className="stat-label">Sold Out</p>
          <p className="stat-value !text-rose-600">{soldOutItems}</p>
        </div>

      </div>

      <div className="admin-filters">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`admin-filter-pill ${activeCategoryFilter === cat ? 'active' : ''}`}
            onClick={() => setActiveCategoryFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Item Details</th>
              <th>Category</th>
              <th>Price</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map(item => (
              <tr key={item.id} className={item.isSoldOut ? 'sold-out-row' : ''}>
                <td>
                  <p className="item-name">{item.name}</p>
                  <p className="item-desc">{item.description}</p>
                </td>
                <td><span className="item-category">{item.category}</span></td>
                <td><span className="item-price">${item.price.toFixed(2)}</span></td>
                <td>
                  {item.isSoldOut ? (
                    <span className="status-badge sold-out">Sold Out</span>
                  ) : (
                    <span className="status-badge available">Available</span>
                  )}
                </td>
                <td>
                  <div className="action-buttons justify-end">
                    <button className="action-btn toggle" onClick={() => handleToggleSoldOut(item.id)}>
                      {item.isSoldOut ? 'Restock' : 'Mark Sold Out'}
                    </button>
                    <button className="action-btn edit" onClick={() => handleEdit(item)}>Edit</button>
                    <button className="action-btn delete" onClick={() => handleDelete(item.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredItems.length === 0 && (
              <tr>
                <td colSpan={5} className="empty-table">
                  <div className="empty-state">
                    <span className="empty-icon">🍽️</span>
                    <p>No menu items found in this category.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <ItemModal 
          initialItem={editingItem} 
          onSave={handleSave} 
          onClose={() => setIsModalOpen(false)} 
        />
      )}
    </div>
  );
}

// ─── Modal Form Component ────────────────────────────────────────

function ItemModal({ initialItem, onSave, onClose }: { initialItem: MenuItem | null, onSave: (i: MenuItem) => void, onClose: () => void }) {
  const [formData, setFormData] = useState<MenuItem>(initialItem || {
    id: 'new-' + Date.now(),
    name: '',
    description: '',
    category: 'Meals',
    price: 0,
    isAvailable: true,
    isSoldOut: false,
    prepTimeMin: 5
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData({ ...formData, [name]: checked });
    } else if (type === 'number') {
      setFormData({ ...formData, [name]: parseFloat(value) || 0 });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content admin-modal" onClick={e => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h3>{initialItem ? 'Edit Menu Item' : 'New Menu Item'}</h3>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="admin-modal-body">
          <div className="form-group">
            <label>Item Name</label>
            <input name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Cheese Pizza" autoFocus />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select name="category" value={formData.category} onChange={handleChange} className="form-select">
              <option value="Snacks">Snacks</option>
              <option value="Meals">Meals</option>
              <option value="Beverages">Beverages</option>
              <option value="Combos">Combos</option>
              <option value="Desserts">Desserts</option>
            </select>
          </div>
          <div className="form-row">
            <div className="form-group flex-1">
              <label>Price ($)</label>
              <input type="number" name="price" value={formData.price} onChange={handleChange} min="0" step="0.5" />
            </div>
            <div className="form-group flex-1">
              <label>Prep Time (mins)</label>
              <input type="number" name="prepTimeMin" value={formData.prepTimeMin} onChange={handleChange} min="0" />
            </div>
          </div>
          <div className="form-group">
            <label>Short Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows={2} placeholder="Ingredients, dietary info..." />
          </div>
          <div className="form-row switches">
            <label className="switch-label">
              <input type="checkbox" name="isAvailable" checked={formData.isAvailable} onChange={handleChange} />
              <span className="switch-text">Listed on Menu</span>
            </label>
            <label className="switch-label">
              <input type="checkbox" name="isSoldOut" checked={formData.isSoldOut} onChange={handleChange} />
              <span className="switch-text">Mark as Sold Out</span>
            </label>
          </div>
        </div>
        <div className="admin-modal-footer">
          <button className="admin-btn secondary" onClick={onClose}>Cancel</button>
          <button className="admin-btn primary" onClick={() => onSave(formData)}>
            {initialItem ? 'Save Changes' : 'Create Item'}
          </button>
        </div>
      </div>
    </div>
  );
}
