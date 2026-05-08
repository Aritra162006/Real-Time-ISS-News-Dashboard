import type { ReactNode } from 'react';
import { useTheme } from '../hooks/useTheme';

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen">
      <div className="max-w-[1400px] mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex justify-between items-start mb-12">
          <div className="space-y-1">
            <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500">
              Mission Control Dashboard
            </h5>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Real-Time ISS and News Intelligence
            </h1>
          </div>
          
          <button
            onClick={toggleTheme}
            className="px-6 py-2 bg-white dark:bg-slate-800 border border-[#EBE3D5] dark:border-slate-700 rounded-full text-xs font-bold shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-all dark:text-slate-200"
          >
            {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
          </button>
        </header>

        {/* Content */}
        <main>
          {children}
        </main>
      </div>
    </div>
  );
}
