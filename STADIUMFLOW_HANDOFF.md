# StadiumFlow Project Handoff Document

This document provides a comprehensive overview of the **StadiumFlow** project for continuation in VS Code. It captures the current state, architecture, identified issues, and the immediate roadmap for completion.

---

## 1. Project Overview
**Product:** StadiumFlow  
**Goal:** A high-performance, real-time stadium navigation and food ordering platform.  
**Users:**
- **Fans:** Navigate the stadium via a map and order food from their seats.
- **Admins:** Manage stall inventory and fulfill live orders. 

**Core Value Proposition:** Eliminate long concession lines by allowing fans to order from their seats and pick up food using a secure, verified workflow.

---

## 2. Current Build Status

| Component | Status | Notes |
| :--- | :--- | :--- |
| **Fan Map & Navigation** | ✅ Completed | Fully functional map with POI discovery and routing. |
| **Fan Food Ordering UI** | 🏗️ Partial | UI exists; cart works; DB insertion is unstable/unreliable. |
| **Admin Onboarding** | ❌ Broken | Google OAuth works, but stall-code/stall-selection flows are half-implemented. |
| **Menu Management** | ✅ Completed | Admins can add/edit items, price, and availability. |
| **Live Order Dashboard** | 🏗️ Partial | UI exists; real-time updates are flaky; needs better status control. |
| **Pickup Verification** | 🏗️ Partial | Logic exists in UI; not fully wired to DB status transitions. |
| **Order History** | ❌ Missing | UI is a placeholder ("coming soon"). |

---

## 3. Architecture Summary
- **Frontend:** Next.js 14+ (App Router), React, TypeScript.
- **Styling:** Vanilla CSS + Tailwind (for specific utility components).
- **Backend/Database:** Supabase (PostgreSQL + Auth + Realtime).
- **Auth:** Google OAuth (Admins) and Email/Password (Fans).
- **State Management:** React `useState`/`useEffect` (Local) + Supabase Realtime (Server-state).
- **Routing:** 
  - `/fan`: Protected fan-facing dashboard.
  - `/admin`: Protected admin-facing dashboard.
  - `/auth/callback`: Mandatory OAuth handler.

---

## 4. Broken / Pending Features (The "Why it's failing" List)

1. **Stall Code Flow Incomplete:** 
   - `src/app/admin/claim-stall/page.tsx` exists, but the backend `claimStallWithCode` (in `actions.ts`) has strict role checks that might block onboarding.
   - `src/app/admin/(protected)/onboarding/stall/page.tsx` references a missing function `confirmStallAssignment`.
2. **Order Visibility Gap:** 
   - Fans "place" orders, but they often don't appear in `AdminLiveOrders`.
   - **Root Cause:** Likely a missing `pickup_code` column in the `food_orders` table or restrictive RLS policies preventing `INSERT` from the fan side.
3. **History Tab is Empty:** 
   - The "Order History" tab in `AdminDashboardPage` currently renders a placeholder div.

---

## 5. Database / Data Model Status

### Required Tables (Verify these exist in Supabase):
- **`profiles`**: `id`, `email`, `role` (fan/admin).
- **`food_stalls`**: `id`, `poi_id`, `name`, `location_label`.
- **`menu_items`**: `id`, `stall_id`, `name`, `price`, `is_available`, `category`, `description`.
- **`food_orders`**: `id`, `fan_id`, `stall_id`, `items` (JSONB), `total_price`, `status`, `pickup_code`, `created_at`.
- **`stall_access_codes`**: `id`, `stall_id`, `code`, `is_claimed`, `claimed_by`.
- **`admin_stall_assignments`**: `admin_id`, `stall_id`.

---

## 6. File / Module Breakdown

- **Auth & Onboarding:**
  - `src/app/auth/actions.ts`: Core server actions for login and stall claiming.
  - `src/app/auth/callback/route.ts`: OAuth redirect handler.
  - `src/app/admin/claim-stall/page.tsx`: Entry screen for stall codes.
- **Fan Experience:**
  - `src/app/fan/(protected)/page.tsx`: Main fan dashboard.
  - `src/components/FoodOrderPanel.tsx`: Cart and ordering logic.
- **Admin Dashboard:**
  - `src/app/admin/(protected)/dashboard/page.tsx`: Tab-based admin portal.
  - `src/components/AdminSidebar.tsx`: Dedicated admin navigation.
  - `src/components/AdminLiveOrders.tsx`: Real-time order fulfillment.
  - `src/components/AdminFoodMenu.tsx`: Inventory/Menu management.

---

## 7. Development Priority Plan (Next Steps)

1. **Fix Admin Access:** Fix `claimStallWithCode` to ensure that once a valid code is entered, the user's role is upgraded to `admin` and they are correctly linked to a stall.
2. **Database Hardening:** Run the `ALTER TABLE` commands to ensure `food_orders` has the `pickup_code` column and that RLS allows Fans to `INSERT`.
3. **Live Orders Sync:** Fix the realtime subscription in `AdminLiveOrders.tsx` so orders appear instantly without a refresh.
4. **Build Order History:** Create `src/components/AdminOrderHistory.tsx` to display orders with status `collected`.

---

## 8. VS Code Continuation Prompt

**Copy and paste the prompt below into your VS Code AI (Claude, Gemini, or Copilot):**

```markdown
I am working on StadiumFlow, a Next.js + Supabase stadium food ordering app. I have moved from an agentic environment and need you to help me fix several broken product flows.

PROJECT STATUS:
- Fan Map/Navigation: Working.
- Admin Menu Management: Working.
- Admin Login: Google OAuth works, but stall assignment is flaky.
- Order Flow: Fans can order, but items don't reliably appear in the Admin Dashboard.

KEY BROKEN ITEMS TO ANALYZE FIRST:
1. Admin Stall Claim: Check `src/app/auth/actions.ts` and `src/app/admin/claim-stall/page.tsx`. The flow where an admin enters a code to claim their stall is failing or incomplete.
2. Order Creation: Check `src/components/FoodOrderPanel.tsx`. It attempts to save orders to the `food_orders` table with a `pickup_code`. Verify if this insert is failing due to DB schema issues or RLS.
3. Live Orders: Check `src/components/AdminLiveOrders.tsx`. New orders placed by fans are not appearing in real-time.
4. Order History: This is currently a placeholder in `src/app/admin/(protected)/dashboard/page.tsx`. We need a real history component.

GOALS:
- Ensure an admin can log in, enter a stall code, and be correctly assigned to a stall.
- Ensure fan orders are successfully saved to Supabase and immediately visible to the assigned stall admin.
- Implement the "Verify Pickup" logic where admin enters the 4-digit code to complete the order.
- Implement the Order History view.

Please start by analyzing `src/app/auth/actions.ts` and the `food_orders` table logic in `FoodOrderPanel.tsx` and tell me the best way to fix the data loop.
```

---

## 9. Final Testing Checklist
- [ ] Admin can log in via Google.
- [ ] Admin can enter `STALL-NORTH-001` (or equivalent) to claim a stall.
- [ ] Admin can add "Hot Dog" to the menu.
- [ ] Fan can see "Hot Dog" in the "Vada Pav Corner" (or relevant stall) menu.
- [ ] Fan can place order and see a 4-digit pickup code.
- [ ] Admin sees the new order instantly in "Live Orders".
- [ ] Admin clicks "Verify", enters the fan's code, and order moves to "History".
