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
  descId: string;
  descEn: string;
}> = [
  { id: 'lokasi', icon: MapPin, descId: 'Peta Indonesia hingga Desa Pangkalan Panduk', descEn: 'Indonesia to Pangkalan Panduk Village map' },
  { id: 'model3d', icon: Box, descId: 'Arsitektur 3D 160 m2 dan 6 mode tampilan', descEn: '160 sq m 3D architecture and 6 viewing modes' },
  { id: 'alur', icon: Users, descId: 'Simulasi perjalanan pasien dan antrean', descEn: 'Patient journey and queue simulation' },
  { id: 'teknologi', icon: Cpu, descId: 'Filtrasi HEPA, oksigen, listrik cadangan', descEn: 'HEPA filtration, oxygen, backup power' },
  { id: 'simulasi', icon: Activity, descId: 'Uji skenario Normal dan Karhutla', descEn: 'Normal and Karhutla scenario laboratory' },
  { id: 'kelayakan', icon: Briefcase, descId: 'Model bisnis, titik impas, dan 6 kelayakan', descEn: 'Business model, break even, and 6 feasibility pillars' },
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

  return (
    <header className="fixed top-0 inset-x-0 z-30 h-14 bg-[#0B1724] border-b border-slate-800/90 px-2.5 sm:px-4 flex items-center justify-between gap-2 sm:gap-3">
      {/* Left: Project identity */}
      <div className="flex items-center gap-2 min-w-0">
        <ClinicLogo className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
        <div className="min-w-0 hidden sm:block">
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
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label="Menu Modul"
            className="flex items-center gap-1.5 sm:gap-2 rounded-md bg-slate-900 hover:bg-[#025aab]/40 border border-[#3d4ee8]/80 px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold text-slate-100 transition-colors"
          >
            <CurrentIcon className="w-3.5 h-3.5 text-[#6d7bf0] shrink-0" />
            <span className="max-w-[110px] sm:max-w-none truncate">{t.nav[activeModule]}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>

          {menuOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-[min(18rem,calc(100vw-1.5rem))] rounded-lg bg-[#0B1724] border border-[#025aab] shadow-2xl p-1.5 z-50">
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
                    className={`w-full flex items-start gap-2.5 rounded-md px-3 py-2 text-left transition-colors ${
                      active
                        ? 'bg-[#3d4ee8] text-white'
                        : 'text-slate-200 hover:bg-[#025aab]/35'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${active ? 'text-white' : 'text-[#6d7bf0]'}`} />
                    <div>
                      <div className="text-xs font-semibold leading-tight">{t.nav[item.id]}</div>
                      <div className={`text-[10px] mt-0.5 leading-snug ${active ? 'text-blue-100' : 'text-slate-400'}`}>
                        {language === 'id' ? item.descId : item.descEn}
                      </div>
                    </div>
                  </button>
                );
              })}
              <button type="button" onClick={() => { setMenuOpen(false); setAboutOpen(true); }}
                className="mt-1 flex w-full items-center gap-2.5 border-t border-slate-700 px-3 py-2 text-left text-xs font-semibold text-slate-100 hover:bg-slate-800">
                <Info className="h-4 w-4 text-indigo-300" />{language === 'id' ? 'About · Tentang Proyek' : 'About the Project'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Right: Tour trigger, panel toggle, graphics quality, ID EN switch, personal branding */}
      <div className="flex items-center gap-2 shrink-0">
        {hasStarted && !tourActive && (
          <button
            type="button"
            onClick={startGuidedTour}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#3d4ee8] hover:bg-[#025aab] text-white text-xs font-semibold transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{t.playGuidedTour}</span>
          </button>
        )}

        {hasStarted && !tourActive && (
          <button
            type="button"
            onClick={() => setPanelOpen(!panelOpen)}
            title="Toggle Control Panel"
            className={`p-1.5 rounded border text-xs transition-colors ${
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
            className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
              language === 'id' ? 'bg-[#3d4ee8] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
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
