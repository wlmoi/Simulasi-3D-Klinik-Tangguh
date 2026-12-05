'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { AboutPanel } from '@/components/ui/AboutPanel';
import {
  UI_TEXT,
  OFFICIAL_PROJECT_TITLE,
  GROUP_LABEL,
  AUTHOR_CREDIT,
  PORTFOLIO_URL,
  ANTIGRAVITY_URL,
} from '@/data/translations';
import { ClinicLogo, WAMonogram, AntigravityLogo } from '@/components/branding/Logos';
import type { AppModule } from '@/types/clinic';
import {
  Play,
  SlidersHorizontal,
  Sparkles,
  ChevronDown,
  MapPin,
  Box,
  Users,
  Cpu,
  Activity,
  Briefcase,
  Info,
} from 'lucide-react';

const NAV_ITEMS: Array<{
  id: AppModule;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'lokasi', icon: MapPin },
  { id: 'model3d', icon: Box },
  { id: 'alur', icon: Users },
  { id: 'teknologi', icon: Cpu },
  { id: 'simulasi', icon: Activity },
  { id: 'kelayakan', icon: Briefcase },
];

export function HeaderNav() {
  const language = useSimulatorStore((s) => s.language);
  const setLanguage = useSimulatorStore((s) => s.setLanguage);
  const activeModule = useSimulatorStore((s) => s.activeModule);
  const setActiveModule = useSimulatorStore((s) => s.setActiveModule);
  const hasStarted = useSimulatorStore((s) => s.hasStarted);
  const tourActive = useSimulatorStore((s) => s.tourActive);
  const startGuidedTour = useSimulatorStore((s) => s.startGuidedTour);
  const panelOpen = useSimulatorStore((s) => s.panelOpen);
  const setPanelOpen = useSimulatorStore((s) => s.setPanelOpen);
  const graphicsQuality = useSimulatorStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useSimulatorStore((s) => s.setGraphicsQuality);

  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const t = UI_TEXT[language];

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const currentItem = NAV_ITEMS.find((n) => n.id === activeModule) ?? NAV_ITEMS[0];
  const CurrentIcon = currentItem.icon;
  const canTogglePanel = ['simulasi', 'alur', 'teknologi', 'kelayakan'].includes(activeModule);

  return (
    <header className="fixed top-0 inset-x-0 z-30 h-14 bg-[#0B1724] border-b border-slate-800/90 px-2 sm:px-4 flex items-center justify-between gap-1.5 sm:gap-3">
      {/* Left: Project identity */}
      <div className="flex items-center gap-2 min-w-0">
        <ClinicLogo className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
        <div className="min-w-0 hidden lg:block">
          <h1
            title={OFFICIAL_PROJECT_TITLE}
            className="text-xs font-semibold text-slate-100 truncate max-w-[180px] md:max-w-[300px] lg:max-w-[340px]"
          >
            {OFFICIAL_PROJECT_TITLE}
          </h1>
          <p className="text-[10px] text-slate-400 truncate">
            {GROUP_LABEL[language]}
          </p>
        </div>
      </div>

      {/* Center: Clean Unified Dropdown Menu for All 6 Modules */}
      {hasStarted && (
        <div ref={menuRef} className="relative min-w-0 max-w-[calc(100%-12.5rem)] sm:max-w-none">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label={language === 'id' ? 'Menu Modul' : 'Module Menu'}
            className="flex items-center gap-1.5 sm:gap-2 rounded-md bg-slate-900 hover:bg-[#025aab]/40 border border-[#3d4ee8]/80 min-h-11 max-w-full px-2 sm:px-3.5 lg:min-h-0 lg:py-1.5 text-xs font-semibold text-slate-100 transition-colors"
          >
            <CurrentIcon className="w-3.5 h-3.5 text-[#6d7bf0] shrink-0" />
            <span className="min-w-0 truncate max-w-[110px] sm:max-w-none">{t.nav[activeModule]}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>

          {menuOpen && (
            <div className="sim-module-menu z-50 grid grid-cols-2 gap-1.5 rounded-xl border border-[#025aab] bg-[#0B1724] p-2 shadow-2xl lg:grid-cols-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveModule(item.id);
                      setMenuOpen(false);
                    }}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-12 w-full items-center gap-2.5 rounded-md px-3 py-2 text-left transition-colors ${
                      active
                        ? 'bg-[#3d4ee8] text-white'
                        : 'text-slate-200 hover:bg-[#025aab]/35'
                    }`}
                  >
                    <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-white' : 'text-[#6d7bf0]'}`} />
                    <span className="text-xs font-semibold leading-tight">{t.nav[item.id]}</span>
                  </button>
                );
              })}
              <button type="button" onClick={() => { setMenuOpen(false); setAboutOpen(true); }}
                className="col-span-full flex min-h-12 w-full items-center gap-2.5 rounded-md border-t border-slate-700 px-3 py-2 text-left text-xs font-semibold text-slate-100 hover:bg-slate-800">
                <Info className="h-5 w-5 text-indigo-300" aria-hidden="true" />{language === 'id' ? 'Tentang Proyek' : 'About the Project'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Right: Tour trigger, panel toggle, graphics quality, ID EN switch, personal branding */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {hasStarted && !tourActive && (
          <button
            type="button"
            onClick={startGuidedTour}
            aria-label={t.playGuidedTour}
            title={t.playGuidedTour}
            className="flex min-h-11 min-w-10 items-center justify-center gap-1.5 rounded bg-[#3d4ee8] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#025aab] lg:min-h-0 lg:px-3 lg:py-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span className="hidden lg:inline">{t.playGuidedTour}</span>
          </button>
        )}

        {hasStarted && !tourActive && canTogglePanel && (
          <button
            type="button"
            onClick={() => setPanelOpen(!panelOpen)}
            aria-label={language === 'id' ? 'Panel modul' : 'Module panel'}
            aria-pressed={panelOpen}
            title={language === 'id' ? 'Panel modul' : 'Module panel'}
            className={`grid min-h-11 min-w-10 place-items-center rounded border text-xs transition-colors lg:min-h-0 lg:min-w-0 lg:p-1.5 ${
              panelOpen
                ? 'border-[#3d4ee8] bg-[#3d4ee8]/20 text-[#6d7bf0]'
                : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setGraphicsQuality(graphicsQuality === 'high' ? 'standard' : 'high')}
          title={`${t.quality.label} ${t.quality[graphicsQuality]}`}
          className="hidden lg:flex items-center gap-1 px-2 py-1 rounded border border-slate-700/80 bg-slate-900/60 text-[11px] text-slate-300 hover:border-[#3d4ee8]"
        >
          <Sparkles className="w-3 h-3 text-[#6d7bf0]" />
          <span>{t.quality[graphicsQuality]}</span>
        </button>

        {/* Bilingual ID / EN Buttons */}
        <div className="flex items-center rounded border border-slate-700 bg-slate-900/80 p-0.5">
          <button
            type="button"
            onClick={() => setLanguage('id')}
            className={`min-h-10 min-w-7 px-1 lg:min-h-0 lg:px-2 lg:py-0.5 rounded text-[11px] font-bold transition-colors ${
              language === 'id' ? 'bg-[#3d4ee8] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`min-h-10 min-w-7 px-1 lg:min-h-0 lg:px-2 lg:py-0.5 rounded text-[11px] font-bold transition-colors ${
              language === 'en' ? 'bg-[#3d4ee8] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            EN
          </button>
        </div>

        {/* Refined Personal Branding + Antigravity (clean, no raw URL text) */}
        <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-slate-800">
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={AUTHOR_CREDIT}
            className="flex items-center gap-1.5 hover:text-[#6d7bf0] transition-colors"
          >
            <WAMonogram className="w-6 h-6" />
            <span className="text-[11px] font-semibold text-slate-200 hover:text-white">{AUTHOR_CREDIT}</span>
          </a>
          <a
            href={ANTIGRAVITY_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Built with Google Antigravity"
            className="flex items-center gap-1 rounded bg-slate-900 border border-slate-700/80 hover:border-[#3d4ee8] px-2 py-1 text-[10px] text-slate-200 hover:text-white transition-colors"
          >
            <span className="text-slate-400">with</span>
            <AntigravityLogo className="w-3.5 h-3.5" />
            <span className="font-medium">Antigravity</span>
          </a>
        </div>
      </div>
      {aboutOpen && <AboutPanel onClose={() => setAboutOpen(false)} />}
    </header>
  );
}
