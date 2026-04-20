<div align="center">
  <br />
  <p>
    <a href="https://stadiumflow.vercel.app/">
      <img src="https://raw.githubusercontent.com/cherukupallyvivekananda76-oss/Stadium_flow/master/public/logo.png" alt="StadiumFlow Logo" width="120" />
    </a>
  </p>
  <h1 style="font-size: 3rem; font-weight: bold;">StadiumFlow</h1>
  <p>
    <b>Navigate. Order. Collect. Experience the stadium like never before.</b>
  </p>
  <br />
</div>

---

**StadiumFlow** is a modern, all-in-one web application designed to revolutionize the live sports experience. It provides fans with seamless stadium navigation and in-seat food ordering, while empowering vendors with a powerful real-time order management system.

Built with a premium, dark-first design system, StadiumFlow offers an intuitive and immersive interface for every user, from the casual fan to the busy stall manager.

## ✨ Core Features

StadiumFlow is divided into two main portals, each with a dedicated set of features:

### 🏟️ For the Fans

*   **Seamless Authentication**: Quick and secure login/signup to access all fan features.
*   **Digital Ticket Access**: View your match ticket, complete with gate, stand, and seat details.
*   **Smart Stadium Navigation**:
    *   Get real-time, turn-by-turn directions from your current location directly to your assigned entry gate.
    *   Once inside, navigate effortlessly from the gate to your exact seat.
*   **In-Seat Food Ordering**:
    *   Browse menus from all available food stalls within the stadium.
    *   Place orders directly from your seat without missing any of the action.
*   **Live Order Tracking**: Monitor the status of your food order in real-time, from "Preparing" to "Ready for Collection".

### 🛡️ For Staff & Admins

*   **Secure Admin Login**: Separate, secure login portal for stall managers and staff.
*   **Stall Onboarding**: A simple process for admins to claim and set up their designated food stall.
*   **Dynamic Menu Management**: Easily add, edit, or remove food items from your stall's menu.
*   **Live Order Dashboard**: A real-time dashboard displaying all incoming orders with their current status.
*   **Order Verification**: A secure system to verify and complete orders upon pickup.
*   **Comprehensive Order History**: Access a complete history of all processed orders for accounting and analysis.

## 🚀 Tech Stack

This project is built with a modern, robust, and scalable technology stack:

*   **Framework**: [Next.js](https://nextjs.org/) 14 (App Router)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)
*   **Backend & Database**: [Supabase](https://supabase.io/)
    *   **Auth**: Manages user authentication and authorization.
    *   **PostgreSQL**: Serves as the primary database for all application data.
    *   **Realtime**: Powers the live order tracking and dashboard updates.
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **Design System**: A custom, premium dark-first design system built with CSS Custom Properties for maximum reusability and consistency.
*   **UI Components**: [Lucide React](https://lucide.dev/) for a clean and consistent icon set.
*   **Deployment**: [Vercel](https://vercel.com/)

## 🎨 Design Philosophy

The user interface is crafted with a **dark-first, premium design system**. This approach ensures a visually comfortable experience in low-light stadium environments while conveying a high-end, modern feel. Key principles include:

*   **Semantic Color Palette**: Colors are defined by their function (e.g., `--surface-1`, `--color-emerald`), making the theme easy to manage and adapt.
*   **Consistent Spacing & Typography**: A defined scale for spacing, fonts, and radii ensures a harmonious and predictable layout.
*   **Glassmorphism**: Subtle transparency and blur effects create a sense of depth and hierarchy.

## 🏁 Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

*   Node.js (v18 or later)
*   npm or yarn
*   A free [Supabase](https://supabase.io/) account

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/cherukupallyvivekananda76-oss/Stadium_flow.git
    cd Stadium_flow
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up your environment variables:**
    *   Create a new project on Supabase.
    *   Go to your project's **Settings > API**.
    *   Find your **Project URL** and **anon (public) key**.
    *   Create a file named `.env.local` in the root of your project.
    *   Add your Supabase credentials to the `.env.local` file:
        ```env
        NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
        NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
        ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 🚀 Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Before deploying, make sure to add your Supabase environment variables in the Vercel project settings.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

