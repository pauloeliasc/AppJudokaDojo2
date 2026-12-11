import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAuth } from '../AuthContext';
import { UserRole } from '../types';
import Sidebar from './Sidebar';
import AdminView from './views/AdminView';
import ProfessorView from './views/ProfessorView';
import StudentView from './views/StudentView';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  Menu,
  ArrowLeft,
  X,
  ChevronRight,
  LogOut,
  Home,
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
  getNavItemsForRole,
  getMobilePrimaryItems,
  getRoleLabel,
} from '../config/navigation';

import ProfileView from './views/ProfileView';
import PWAInstallPrompt from './modules/PWAInstallPrompt';
import EventsView from './views/EventsView';

export default function Dashboard() {
  const { user, logout, activeProfileId, setActiveProfileId, availableProfiles } = useAuth();

  const navItems = useMemo(
    () => (user ? getNavItemsForRole(user.role) : []),
    [user]
  );

  const allowedTabIds = useMemo(
    () => new Set(navItems.map((item) => item.id)),
    [navItems]
  );

  const getInitialTab = useCallback(() => {
    try {
      const hashTab = window.location.hash.replace('#', '').trim();
      if (hashTab && allowedTabIds.has(hashTab)) return hashTab;
    } catch {
      // Ignore hash access errors in restricted frames
    }
    return 'home';
  }, [allowedTabIds]);

  const [activeTab, setActiveTabState] = useState<string>('home');
  const [tabHistory, setTabHistory] = useState<string[]>(['home']);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuOpenRef = useRef(isMobileMenuOpen);

  useEffect(() => {
    mobileMenuOpenRef.current = isMobileMenuOpen;
  }, [isMobileMenuOpen]);

  // Ensure activeTab is always valid for current role and honors initial URL hash
  useEffect(() => {
    if (!user) return;
    const initial = getInitialTab();
    setActiveTabState(initial);
    setTabHistory([initial]);
    try {
      if (!window.location.hash) {
        window.history.replaceState({ tab: initial }, '', `#${initial}`);
      }
    } catch {
      // Ignore history API errors inside sandboxed iframes
    }
  }, [user, getInitialTab]);

  // Scroll to top cleanly whenever switching views across desktop/mobile
  useEffect(() => {
    try {
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch {
      // Ignore scroll errors
    }
  }, [activeTab]);

  // Unified tab navigation with history stack & URL hash sync
  const navigateToTab = useCallback(
    (nextTab: string) => {
      const targetTab = allowedTabIds.has(nextTab) ? nextTab : 'home';
      setIsMobileMenuOpen(false);

      setActiveTabState((prev) => {
        if (prev === targetTab) {
          try {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } catch {
            // Ignore
          }
          return prev;
        }
        setTabHistory((hist) => [...hist.slice(-15), targetTab]);
        try {
          window.history.pushState({ tab: targetTab }, '', `#${targetTab}`);
        } catch {
          // Ignore sandboxed history errors
        }
        return targetTab;
      });
    },
    [allowedTabIds]
  );

  const handleGoBack = useCallback(() => {
    if (tabHistory.length > 1) {
      const nextHistory = tabHistory.slice(0, -1);
      const previousTab = nextHistory[nextHistory.length - 1] || 'home';
      setTabHistory(nextHistory);
      setActiveTabState(allowedTabIds.has(previousTab) ? previousTab : 'home');
      try {
        window.history.replaceState({ tab: previousTab }, '', `#${previousTab}`);
      } catch {
        // Ignore
      }
    } else if (activeTab !== 'home') {
      navigateToTab('home');
    }
  }, [tabHistory, activeTab, allowedTabIds, navigateToTab]);

  // Support Android hardware back button, iOS edge swipe back & browser back/forward
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (mobileMenuOpenRef.current) {
        setIsMobileMenuOpen(false);
        try {
          window.history.pushState({ tab: activeTab }, '', `#${activeTab}`);
        } catch {
          // Ignore
        }
        return;
      }

      const hashTab = window.location.hash.replace('#', '').trim();
      const stateTab = (e.state as { tab?: string } | null)?.tab;
      const resolved = stateTab || hashTab || 'home';
      const validTab = allowedTabIds.has(resolved) ? resolved : 'home';
      setActiveTabState(validTab);
    };

    const handleHashChange = () => {
      const hashTab = window.location.hash.replace('#', '').trim();
      if (hashTab && allowedTabIds.has(hashTab)) {
        setActiveTabState(hashTab);
        setIsMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpenRef.current) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeTab, allowedTabIds]);

  // Prevent background body scroll while mobile menu sheet is open (important on iOS Safari)
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isMobileMenuOpen]);

  if (!user) return null;

  const bottomNavItems = getMobilePrimaryItems(user.role);
  const bottomNavIds = new Set(bottomNavItems.map((i) => i.id));
  const currentItem = navItems.find((i) => i.id === activeTab);
  const isOverflowTabActive = !bottomNavIds.has(activeTab);
  const roleLabel = getRoleLabel(user.role);

  const renderView = () => {
    if (activeTab === 'profile') return <ProfileView />;
    if (activeTab === 'events') return <EventsView />;

    switch (user.role) {
      case UserRole.ADMIN:
        return <AdminView activeTab={activeTab} setActiveTab={navigateToTab} />;
      case UserRole.PROFESSOR:
        return <ProfessorView activeTab={activeTab} setActiveTab={navigateToTab} />;
      case UserRole.STUDENT:
        return <StudentView activeTab={activeTab} setActiveTab={navigateToTab} />;
      default:
        return <div className="p-8">Acesso não autorizado.</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 font-sans pb-24 md:pb-0">
      <Sidebar
        role={user.role}
        activeTab={activeTab}
        setActiveTab={navigateToTab}
        logout={logout}
        userName={user.name}
      />

      <div className="flex-1 md:ml-20 lg:ml-64 min-h-screen flex flex-col min-w-0">
        {/* Compact Mobile Top App Bar (iOS / Android) */}
        <header className="md:hidden sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-slate-200/80 safe-top">
          <div className="h-12 px-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center min-w-[44px]">
              {activeTab !== 'home' ? (
                <button
                  type="button"
                  onClick={handleGoBack}
                  aria-label="Voltar"
                  className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition-transform touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              ) : (
                <div className="min-w-[44px] min-h-[44px] flex items-center justify-center">
                  <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center border border-slate-200 shadow-xs overflow-hidden">
                    <img
                      src="./logo.png"
                      alt="Judoka Dojô"
                      className="w-7 h-7 object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0 text-center">
              <span className="text-sm font-bold text-slate-900 truncate block">
                {activeTab === 'home' ? 'Judoka Dojô' : currentItem?.label || 'Judoka Dojô'}
              </span>
            </div>

            <div className="flex items-center justify-end gap-1 min-w-[44px]">
              {activeTab !== 'home' && (
                <button
                  type="button"
                  onClick={() => navigateToTab('home')}
                  aria-label="Ir para o início"
                  className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 active:scale-95 transition-transform touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <Home className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                aria-label="Abrir menu completo"
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-slate-100 active:scale-95 transition-transform touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <span className="w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1">
          <div className="max-w-6xl mx-auto p-4 md:p-8 lg:p-10">
            {/* Family Profiles Switcher widget */}
            {availableProfiles.length > 1 && user.role === UserRole.STUDENT && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gradient-to-r from-indigo-50 to-indigo-50/50 border border-indigo-100 p-4 rounded-3xl mb-6 gap-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">
                      Contas da Família
                    </span>
                    <p className="text-xs text-slate-600 font-medium">
                      Você está visualizando o perfil de{' '}
                      <span className="font-extrabold text-indigo-950">{user.name}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">
                    Alterar Perfil:
                  </span>
                  <select
                    value={activeProfileId || ''}
                    onChange={(e) => setActiveProfileId(e.target.value)}
                    className="w-full sm:w-auto min-h-[44px] bg-white border-2 border-indigo-100 focus:border-indigo-500 rounded-xl px-3 py-1.5 text-xs font-bold text-indigo-950 outline-none transition-all shadow-sm cursor-pointer"
                  >
                    {availableProfiles.map((p, idx) => (
                      <option key={`${p.id}-${idx}`} value={p.id}>
                        {p.fullName} (Faixa {p.currentGrade || 'Branca'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'home' && <PWAInstallPrompt />}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              >
                {renderView()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation (4 Primary Tabs + "Mais" Menu Drawer) */}
      <nav
        aria-label="Navegação móvel"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 safe-bottom shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-5 items-center h-15 px-1">
          {bottomNavItems.map((item) => {
            const isActive = activeTab === item.id && !isMobileMenuOpen;
            return (
              <button
                key={item.id}
                type="button"
                data-tab={item.id}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => navigateToTab(item.id)}
                className={cn(
                  'relative min-h-[48px] w-full flex flex-col items-center justify-center gap-0.5 px-1 rounded-xl transition-transform active:scale-95 touch-manipulation select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                  isActive ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
                )}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 w-5 h-0.5 rounded-full bg-indigo-600"
                  />
                )}
                <item.icon className={cn('w-5 h-5 shrink-0', isActive && 'fill-indigo-600/10')} />
                <span className="text-[10px] font-bold tracking-tight whitespace-nowrap truncate max-w-full">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            aria-label="Abrir mais opções de navegação"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            className={cn(
              'relative min-h-[48px] w-full flex flex-col items-center justify-center gap-0.5 px-1 rounded-xl transition-transform active:scale-95 touch-manipulation select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
              isMobileMenuOpen || isOverflowTabActive
                ? 'text-indigo-600'
                : 'text-slate-400 hover:text-slate-600'
            )}
          >
            {(isMobileMenuOpen || isOverflowTabActive) && (
              <span
                aria-hidden="true"
                className="absolute top-1 w-5 h-0.5 rounded-full bg-indigo-600"
              />
            )}
            <Menu className="w-5 h-5 shrink-0" />
            <span className="text-[10px] font-bold tracking-tight whitespace-nowrap">Mais</span>
          </button>
        </div>
      </nav>

      {/* Mobile Full Navigation Drawer / Bottom Sheet */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Menu de navegação">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative z-10 bg-white rounded-t-3xl border-t border-slate-200 shadow-2xl max-h-[85dvh] flex flex-col safe-bottom"
            >
              {/* Drag Handle Affordance */}
              <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto mt-3 mb-1 shrink-0" />

              {/* Sheet Header */}
              <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-bold text-sm flex items-center justify-center shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 truncate">
                      {roleLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Fechar menu"
                  className="min-w-[44px] min-h-[44px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors touch-manipulation cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Destinations List */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1.5">
                {availableProfiles.length > 1 && user.role === UserRole.STUDENT && (
                  <div className="mb-3 p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 block">
                      Alternar Perfil da Família
                    </span>
                    <select
                      value={activeProfileId || ''}
                      onChange={(e) => {
                        setActiveProfileId(e.target.value);
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full min-h-[44px] bg-white border border-indigo-200 rounded-xl px-3 text-xs font-bold text-indigo-950 outline-none"
                    >
                      {availableProfiles.map((p, idx) => (
                        <option key={`${p.id}-${idx}`} value={p.id}>
                          {p.fullName} (Faixa {p.currentGrade || 'Branca'})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {navItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-tab={item.id}
                      onClick={() => navigateToTab(item.id)}
                      className={cn(
                        'w-full min-h-[54px] px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-3 text-left transition-colors touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                        isActive
                          ? 'bg-indigo-50 border border-indigo-200 text-indigo-900'
                          : 'bg-white hover:bg-slate-50 border border-transparent text-slate-700'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
                            isActive
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                          )}
                        >
                          <item.icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold leading-tight truncate">{item.label}</p>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <ChevronRight
                        className={cn(
                          'w-4 h-4 shrink-0',
                          isActive ? 'text-indigo-600' : 'text-slate-300'
                        )}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Pinned Logout Action */}
              <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/70 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full min-h-[48px] rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99] touch-manipulation cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sair da Conta</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
