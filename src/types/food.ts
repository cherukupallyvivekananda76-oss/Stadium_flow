// ───────────────────────────────────────────────────────────────
// types/food.ts — Domain models for Phase 4 Food Admin
// ───────────────────────────────────────────────────────────────

export type FoodCategory = 'Snacks' | 'Meals' | 'Beverages' | 'Combos' | 'Desserts';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: FoodCategory;
  price: number;
  isAvailable: boolean;
  isSoldOut: boolean;
  prepTimeMin: number;
  imageUrl?: string;
}
