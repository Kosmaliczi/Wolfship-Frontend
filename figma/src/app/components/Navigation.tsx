import { LogOut, Package, Shield, Truck } from 'lucide-react';
import type { Role, SectionId } from '../data';
import { roleLabels } from '../data';

interface Section {
  id: SectionId;
  label: string;
  icon: any;
}

interface NavigationProps {
  role: Role;
  sections: Section[];
  currentView: SectionId;
  onNavigate: (view: SectionId) => void;
  onLogout: () => void;
  userEmail?: string;
  userName?: string;
}

export function Navigation({
  role,
  sections,
  currentView,
  onNavigate,
  onLogout,
  userEmail = '',
  userName = '',
}: NavigationProps) {
  const roleIcons = {
    recipient: Package,
    courier: Truck,
    admin: Shield,
  };

  const RoleIcon = roleIcons[role];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-black/70 backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 text-left transition-opacity hover:opacity-90"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
              <RoleIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.45em] text-white/50">Wolfship</div>
              <div className="text-xl font-semibold tracking-[0.3em] text-white">Control Deck</div>
            </div>
          </button>

          <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-2 py-1">
            {sections.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-all ${
                    currentView === item.id
                      ? 'bg-white text-black'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {(userName || userEmail) && (
              <div className="hidden sm:flex flex-col items-end px-3 py-2 rounded-full border border-white/10 bg-white/5">
                {userName && <span className="text-xs font-medium text-white/80">{userName}</span>}
                <span className="text-[10px] text-white/40">{userEmail}</span>
              </div>
            )}
            <button
              onClick={onLogout}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-red-500/20 hover:border-red-500/30"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Wyloguj</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
