import { useEffect, useRef, useState } from 'react';
import { Clock, Info, LayoutGrid, Menu, Moon, Settings, Sun, Timer, Watch, X } from 'lucide-react';
import type { RouteId, ThemeMode } from '../types';

interface HeaderProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  stopwatchRunning: boolean;
  timerRunning: boolean;
}

const PRIMARY_ITEMS: { id: RouteId; label: string; Icon: typeof Clock }[] = [
  { id: 'clock', label: 'Clock', Icon: Clock },
  { id: 'gallery', label: 'Clock styles', Icon: LayoutGrid },
  { id: 'stopwatch', label: 'Stopwatch', Icon: Watch },
  { id: 'timer', label: 'Timer', Icon: Timer },
];

const SECONDARY_ITEMS: { id: RouteId; label: string; Icon: typeof Settings }[] = [
  { id: 'settings', label: 'Settings', Icon: Settings },
  { id: 'about', label: 'About us', Icon: Info },
];

const INACTIVITY_HIDE_MS = 10_000;

export function Header({
  activeRoute,
  onNavigate,
  theme,
  onToggleTheme,
  stopwatchRunning,
  timerRunning,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuIconVisible, setMenuIconVisible] = useState(true);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const isRunning = (id: RouteId) =>
    (id === 'stopwatch' && stopwatchRunning) || (id === 'timer' && timerRunning);

  const hasBackgroundRunning =
    (stopwatchRunning && activeRoute !== 'stopwatch') ||
    (timerRunning && activeRoute !== 'timer');

  // Auto-hide menu icon after 10s of cursor inactivity; show on any cursor movement
  useEffect(() => {
    const clearHideTimer = () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };

    const scheduleHide = () => {
      clearHideTimer();
      hideTimerRef.current = window.setTimeout(() => {
        setMenuIconVisible(false);
      }, INACTIVITY_HIDE_MS);
    };

    const handleActivity = () => {
      setMenuIconVisible(true);
      if (!menuOpen) {
        scheduleHide();
      } else {
        clearHideTimer();
      }
    };

    if (menuOpen) {
      setMenuIconVisible(true);
      clearHideTimer();
    } else {
      scheduleHide();
    }

    window.addEventListener('mousemove', handleActivity, { passive: true });
    window.addEventListener('pointermove', handleActivity, { passive: true });
    window.addEventListener('mousedown', handleActivity, { passive: true });
    window.addEventListener('touchstart', handleActivity, { passive: true });
    window.addEventListener('keydown', handleActivity);

    return () => {
      clearHideTimer();
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('pointermove', handleActivity);
      window.removeEventListener('mousedown', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
      window.removeEventListener('keydown', handleActivity);
    };
  }, [menuOpen]);

  // Close menu on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleSelect = (id: RouteId) => {
    onNavigate(id);
    setMenuOpen(false);
  };

  const renderMenuLink = ({ id, label, Icon }: { id: RouteId; label: string; Icon: typeof Clock }) => {
    const active = activeRoute === id;
    const running = isRunning(id);
    return (
      <a
        key={id}
        href={`#${id}`}
        aria-current={active ? 'page' : undefined}
        onClick={(e) => {
          e.preventDefault();
          handleSelect(id);
        }}
        className={`flex h-10 w-full items-center justify-between rounded-lg px-3 text-[14px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D93829] dark:focus-visible:outline-[#F05242] ${
          active
            ? 'bg-[#F2F4F7] text-[#111318] dark:bg-[#1F232C] dark:text-[#F2F4F7]'
            : 'text-[#5B616E] hover:bg-[#F6F7F9] hover:text-[#111318] dark:text-[#959CA8] dark:hover:bg-[#1A1E26] dark:hover:text-[#F2F4F7]'
        }`}
      >
        <span className="flex items-center gap-2.5">
          <Icon
            className={`h-4 w-4 ${
              active
                ? 'text-[#D93829] dark:text-[#F05242]'
                : 'text-[#7A818F] dark:text-[#7D8494]'
            }`}
            strokeWidth={active ? 2 : 1.75}
            aria-hidden="true"
          />
          <span>{label}</span>
        </span>
        {running && (
          <span className="text-[11px] font-medium text-[#D93829] dark:text-[#F05242]">
            Running
          </span>
        )}
      </a>
    );
  };

  return (
    <div
      ref={menuContainerRef}
      className={`fixed top-4 left-4 z-30 transition-opacity duration-500 sm:top-6 sm:left-6 ${
        menuIconVisible || menuOpen
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
      }`}
    >
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="mini-nav-menu"
        aria-haspopup="true"
        tabIndex={menuIconVisible || menuOpen ? 0 : -1}
        className={`relative flex h-10 w-10 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.97] dark:focus-visible:outline-[#F05242] ${
          menuOpen
            ? 'border-[#111318] bg-[#111318] text-white dark:border-[#F2F4F7] dark:bg-[#F2F4F7] dark:text-[#0B0D11]'
            : 'border-[#E2E5EA] bg-white/90 text-[#111318] shadow-[0_2px_10px_rgba(17,19,24,0.06)] backdrop-blur-md hover:bg-[#EEF0F3] dark:border-[#262B35] dark:bg-[#14161B]/90 dark:text-[#F2F4F7] dark:shadow-[0_4px_14px_rgba(0,0,0,0.4)] dark:hover:bg-[#1D2129]'
        }`}
      >
        {menuOpen ? (
          <X className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
        ) : (
          <Menu className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
        )}
        {hasBackgroundRunning && !menuOpen && (
          <span
            aria-label="Timer or stopwatch running"
            className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#D93829] dark:bg-[#F05242]"
          />
        )}
      </button>

      {/* Compact Left-Anchored Popover Menu */}
      <nav
        id="mini-nav-menu"
        aria-label="Primary navigation"
        aria-hidden={!menuOpen}
        className={`absolute left-0 mt-2 w-56 origin-top-left rounded-xl border border-[#E2E5EA] bg-white/95 p-1.5 shadow-[0_12px_32px_rgba(17,19,24,0.12)] backdrop-blur-md transition-all duration-150 dark:border-[#262B35] dark:bg-[#14161B]/95 dark:shadow-[0_16px_38px_rgba(0,0,0,0.55)] ${
          menuOpen
            ? 'visible pointer-events-auto scale-100 opacity-100'
            : 'invisible pointer-events-none scale-95 opacity-0'
        }`}
      >
        <p className="px-3 pt-2 pb-1.5 text-[12px] font-semibold tracking-[-0.01em] text-[#111318] dark:text-[#F2F4F7]">
          Vaazhka Oru Vattam Da
        </p>
        <div className="mb-1 border-t border-[#E2E5EA] dark:border-[#242933]" />

        {PRIMARY_ITEMS.map(renderMenuLink)}

        <div className="my-1.5 border-t border-[#E2E5EA] dark:border-[#242933]" />

        {/* Light / Dark Theme Toggle inside Menu */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-10 w-full items-center justify-between rounded-lg px-3 text-[14px] font-medium whitespace-nowrap text-[#5B616E] transition-colors duration-150 hover:bg-[#F6F7F9] hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-[#D93829] dark:text-[#959CA8] dark:hover:bg-[#1A1E26] dark:hover:text-[#F2F4F7] dark:focus-visible:outline-[#F05242]"
        >
          <span className="flex items-center gap-2.5">
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#7D8494]" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#7A818F]" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </span>
        </button>

        <div className="my-1.5 border-t border-[#E2E5EA] dark:border-[#242933]" />

        {SECONDARY_ITEMS.map(renderMenuLink)}
      </nav>
    </div>
  );
}
