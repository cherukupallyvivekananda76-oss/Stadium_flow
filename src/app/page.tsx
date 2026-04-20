import Link from 'next/link';
import { Building2, Ticket, Shield, Map, Pizza, Zap } from 'lucide-react';

// Fixed: Building2 replaces Stadium icon (d108e98 had Stadium which doesn't exist in lucide-react)

export default function WelcomePage() {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen w-full overflow-hidden p-4 sm:p-6 md:p-8" style={{ background: 'var(--surface-0)' }}>
      
      {/* Subtle background glow effects */}
      <div className="absolute top-[-20%] left-[-10%] w-96 h-96 bg-emerald-500/10 rounded-full mix-blend-lighten filter blur-3xl opacity-50 animate-pulse"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-96 h-96 bg-blue-500/10 rounded-full mix-blend-lighten filter blur-3xl opacity-50 animate-pulse" style={{ animationDelay: '2s' }}></div>

      <main className="relative z-10 flex flex-col items-center w-full max-w-6xl">
        
        {/* Header */}
        <header className="text-center mb-12 md:mb-16">
          <div className="inline-flex items-center gap-4 mb-4">
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-500">
              <Building2 size={40} className="text-white" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tighter" style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
              StadiumFlow
            </h1>
          </div>
          <p className="max-w-2xl mx-auto text-lg md:text-xl" style={{ color: 'var(--text-secondary)' }}>
            Navigate. Order. Collect. Experience the stadium like never before.
          </p>
        </header>

        {/* Portal Cards */}
        <div className="grid w-full grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <PortalCard
            href="/fan/login"
            icon={<Ticket size={48} />}
            title="Fan Portal"
            description="Access tickets, find your seat, navigate the stadium, and order food with live wait times."
            buttonText="Enter as a Fan"
            borderColor="var(--color-emerald)"
          />
          <PortalCard
            href="/admin/login"
            icon={<Shield size={48} />}
            title="Staff & Admin"
            description="Manage menus, track live orders, verify pickups, and view real-time order history."
            buttonText="Admin Login"
            borderColor="var(--color-blue)"
          />
        </div>

        {/* Feature Highlights */}
        <div className="w-full text-center">
          <h3 className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: 'var(--text-muted)' }}>Core Features</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <Feature icon={<Map size={24} />} title="Smart Navigation" description="Real-time stadium maps & directions" />
            <Feature icon={<Pizza size={24} />} title="Instant Orders" description="Order food from your seat seamlessly" />
            <Feature icon={<Zap size={24} />} title="Live Tracking" description="Real-time order & stall updates" />
          </div>
        </div>
      </main>
    </div>
  );
}

// Sub-components for the Welcome Page

interface PortalCardProps {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonText: string;
  borderColor: string;
}

function PortalCard({ href, icon, title, description, buttonText, borderColor }: PortalCardProps) {
  return (
    <Link href={href} className="group block">
      <div 
        className="h-full rounded-xl p-8 transition-all duration-300 relative overflow-hidden"
        style={{ 
          background: 'var(--surface-1)',
          border: '1px solid var(--glass-border)',
          boxShadow: 'var(--shadow-md)'
        }}
      >
        {/* Top border highlight */}
        <div 
          className="absolute top-0 left-0 right-0 h-1 transition-all duration-300 transform scale-x-0 group-hover:scale-x-100 origin-left"
          style={{ background: `linear-gradient(90deg, ${borderColor}, transparent)` }}
        ></div>
        
        <div className="mb-6 inline-block p-4 rounded-lg" style={{ background: 'var(--surface-2)' }}>
          {icon}
        </div>
        <h2 className="text-3xl font-bold mb-3" style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>{title}</h2>
        <p className="text-base mb-8" style={{ color: 'var(--text-secondary)' }}>{description}</p>
        
        <div 
          className="inline-block w-full text-center font-semibold py-3 px-6 rounded-lg transition-all duration-300"
          style={{ 
            background: borderColor, 
            color: 'var(--surface-0)',
            boxShadow: `0 4px 20px -5px ${borderColor}`
          }}
        >
          {buttonText}
        </div>
      </div>
    </Link>
  );
}

interface FeatureProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function Feature({ icon, title, description }: FeatureProps) {
  return (
    <div 
      className="p-6 rounded-lg transition-all duration-300"
      style={{ background: 'var(--surface-1)', border: '1px solid var(--glass-border)' }}
    >
      <div className="inline-block mb-3 text-emerald-400">{icon}</div>
      <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{title}</h3>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{description}</p>
    </div>
  );
}

