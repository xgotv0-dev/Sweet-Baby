import React from 'react';
import { useApp } from '../context/AppContext';
import { MainTab } from '../types';

const NAV_ITEMS: { id: MainTab; label: string; icon: string }[] = [
  { id: 'home', label: 'الرئيسية', icon: 'home' },
  { id: 'care', label: 'الرعاية', icon: 'child_friendly' },
  { id: 'medical', label: 'السجل الطبي', icon: 'medical_services' },
  { id: 'budget', label: 'الميزانية', icon: 'account_balance_wallet' },
  { id: 'memories', label: 'الذكريات', icon: 'photo_library' },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeScreen, navigate, notifications, toast } = useApp();

  const unreadCount = notifications.filter((n) => !n.read && !n.dismissed).length;
  const isMainTab = NAV_ITEMS.some((item) => item.id === activeScreen);
  const showShellNav =
    isMainTab || activeScreen === 'notifications' || activeScreen === 'settings';

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      {showShellNav && (
        <header className="no-print sticky top-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/40">
          <div className="max-w-[1120px] mx-auto flex justify-between items-center w-full px-4 py-3 gap-4">
            {/* Zone 1: Brand Mark */}
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-3 text-right shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
            >
              <div className="w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/50 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined material-symbols-filled">
                  child_care
                </span>
              </div>
              <div>
                <span className="block text-headline-sm font-headline-sm font-bold tracking-tight text-primary whitespace-nowrap">
                  رفيق الطفل
                </span>
                <span className="hidden sm:block text-label-sm font-label-sm text-on-surface-variant whitespace-nowrap">
                  عائلة السعيد
                </span>
              </div>
            </button>

            {/* Zone 2: Desktop Navigation Links */}
            <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-2">
              {NAV_ITEMS.map((item) => {
                const active = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-label-lg font-label-lg whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                      active
                        ? 'bg-surface-container-high border border-outline-variant/40 text-primary font-bold'
                        : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        active ? 'material-symbols-filled' : ''
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Trailing Actions (Notifications & Settings) */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="الإشعارات"
                onClick={() => navigate('notifications')}
                className={`relative w-11 h-11 rounded-xl border flex items-center justify-center active:scale-95 transition-all duration-200 cursor-pointer ${
                  activeScreen === 'notifications'
                    ? 'bg-primary-container text-on-primary-fixed border-primary'
                    : 'bg-surface-container-high border-outline-variant/40 text-on-surface hover:border-primary/60'
                }`}
              >
                <span
                  className={`material-symbols-outlined ${
                    activeScreen === 'notifications' ? 'material-symbols-filled' : ''
                  }`}
                >
                  notifications
                </span>
                {unreadCount > 0 && activeScreen !== 'notifications' && (
                  <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-error text-on-error text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                aria-label="الإعدادات"
                onClick={() => navigate('settings')}
                className={`w-11 h-11 rounded-xl border flex items-center justify-center active:scale-95 transition-all duration-200 cursor-pointer ${
                  activeScreen === 'settings'
                    ? 'bg-primary-container text-on-primary-fixed border-primary'
                    : 'bg-surface-container-high border-outline-variant/40 text-on-surface-variant hover:text-on-surface hover:border-primary/60'
                }`}
              >
                <span
                  className={`material-symbols-outlined ${
                    activeScreen === 'settings' ? 'material-symbols-filled' : ''
                  }`}
                >
                  settings
                </span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">{children}</div>

      {/* Mobile BottomNavBar */}
      {showShellNav && activeScreen !== 'settings' && (
        <nav
          aria-label="التنقل السفلي"
          className="no-print md:hidden fixed bottom-0 left-0 w-full z-40 flex justify-around items-center px-2 py-1.5 pb-safe bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant/40"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`flex flex-col items-center justify-center rounded-xl px-2.5 py-1.5 min-w-[56px] min-h-[44px] transition-all duration-200 active:scale-95 ${
                  active
                    ? 'bg-surface-container-high border border-outline-variant/40 text-primary'
                    : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[21px] ${
                    active ? 'material-symbols-filled' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className={`font-label-sm mt-0.5 whitespace-nowrap ${active ? 'font-bold' : ''}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Global Toast Notification */}
      {toast.visible && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-highest border shadow-xl transition-all duration-200 ${
            toast.tone === 'tertiary'
              ? 'border-tertiary/50 text-on-surface'
              : toast.tone === 'error'
              ? 'border-error/50 text-error'
              : 'border-primary/60 text-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined material-symbols-filled text-[20px] ${
              toast.tone === 'tertiary'
                ? 'text-tertiary'
                : toast.tone === 'error'
                ? 'text-error'
                : 'text-primary'
            }`}
          >
            {toast.tone === 'error' ? 'error' : 'check_circle'}
          </span>
          <span className="font-label-lg whitespace-nowrap">{toast.message}</span>
        </div>
      )}
    </div>
  );
};
