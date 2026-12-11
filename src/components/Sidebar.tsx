import React from 'react';
import { UserRole } from '../types';
import { LogOut } from 'lucide-react';
import { cn } from '../lib/utils';
import { getNavItemsForRole, getRoleLabel } from '../config/navigation';

interface SidebarProps {
  role: UserRole;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  logout: () => void;
  userName: string;
}

export default function Sidebar({ role, activeTab, setActiveTab, logout, userName }: SidebarProps) {
  const filteredItems = getNavItemsForRole(role);
  const roleLabel = getRoleLabel(role);

  return (
    <aside
      aria-label="Navegação principal"
      className="fixed left-0 top-0 h-full hidden md:flex flex-col w-20 lg:w-64 bg-slate-900 text-white z-40 transition-all duration-200 shadow-xl safe-left"
    >
      <div className="flex flex-col h-full safe-top safe-bottom py-5">
        {/* Brand */}
        <div className="px-3 lg:px-6 mb-7">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            title="Ir para Início"
            className="w-full flex items-center justify-center lg:justify-start gap-3 rounded-xl p-1.5 hover:bg-white/5 transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-md border border-slate-700/30 shrink-0 overflow-hidden">
              <img
                src="./logo.png"
                alt="Judoka Dojô"
                className="w-9 h-9 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="hidden lg:flex flex-col items-start min-w-0">
              <span className="font-bold text-base tracking-tight text-white truncate">Judoka Dojô</span>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 truncate">
                Gestão do Tatame
              </span>
            </div>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-2 lg:px-3 overflow-y-auto no-scrollbar">
          {filteredItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-tab={item.id}
                title={item.label}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  'relative w-full min-h-[46px] flex lg:flex-row flex-col items-center justify-center lg:justify-start gap-1 lg:gap-3 px-1.5 lg:px-3.5 py-2.5 rounded-xl font-medium transition-colors group cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
                  isActive
                    ? 'bg-white/12 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-white/6 hover:text-white'
                )}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute left-1 top-1/2 -translate-y-1/2 w-1 h-5 rounded-full bg-indigo-400"
                  />
                )}
                <item.icon
                  className={cn(
                    'w-5 h-5 shrink-0 transition-transform duration-150',
                    isActive ? 'text-indigo-400' : 'group-hover:scale-105'
                  )}
                />
                <span className="lg:hidden text-[10px] font-semibold leading-none whitespace-nowrap overflow-hidden text-ellipsis max-w-full px-0.5">
                  {item.shortLabel}
                </span>
                <span className="hidden lg:inline text-sm font-medium whitespace-nowrap truncate">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* User Summary & Logout */}
        <div className="mt-auto px-2 lg:px-4 pt-4 border-t border-white/10 space-y-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            title={`${userName} • Meus Dados Pessoais`}
            className={cn(
              'w-full flex flex-col lg:flex-row items-center justify-center lg:justify-start gap-1.5 lg:gap-3 p-2 rounded-xl transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
              activeTab === 'profile' ? 'bg-white/10' : 'hover:bg-white/5'
            )}
          >
            <div className="w-9 h-9 bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 rounded-full flex items-center justify-center font-bold text-sm shrink-0">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="hidden lg:flex flex-col items-start min-w-0">
              <span className="font-semibold text-sm text-white truncate max-w-full">{userName}</span>
              <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400 truncate">
                {roleLabel}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={logout}
            title="Sair da conta"
            aria-label="Sair da conta"
            className="w-full min-h-[44px] flex lg:flex-row flex-col items-center justify-center lg:justify-start gap-1 lg:gap-3 px-2 lg:px-3.5 py-2.5 rounded-xl font-semibold text-rose-400 hover:bg-rose-500/12 hover:text-rose-300 transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            <LogOut className="w-4 h-4 lg:w-5 lg:h-5 shrink-0" />
            <span className="text-[10px] lg:text-sm whitespace-nowrap">Sair</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
