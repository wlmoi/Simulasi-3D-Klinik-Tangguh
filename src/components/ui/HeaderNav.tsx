'use client';

import React from 'react';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import {
  UI_TEXT,
  OFFICIAL_PROJECT_TITLE,
  INSTITUTION_NAME,
  AUTHOR_CREDIT,
  PORTFOLIO_DISPLAY,
  PORTFOLIO_URL,
} from '@/data/translations';
import { ClinicLogo, WAMonogram } from '@/components/branding/Logos';
import type { AppModule } from '@/types/clinic';
import { Play, SlidersHorizontal, Sparkles } from 'lucide-react';

const NAV_ORDER: AppModule[] = [
  'lokasi',
  'model3d',
  'alur',
  'teknologi',
  'simulasi',
  'kelayakan',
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

  const t = UI_TEXT[language];

  return (
    <header className="fixed top-0 inset-x-0 z-30 h-14 bg-[#0B1724]/92 border-b border-slate-800/90 px-4 flex items-center justify-between gap-3">
      {/* Left: Project identity */}
      <div className="flex items-center gap-2.5 min-w-0">
        <ClinicLogo className="w-8 h-8 shrink-0" />
        <div className="min-w-0">
          <h1
            title={OFFICIAL_PROJECT_TITLE}
            className="text-xs font-semibold text-slate-100 truncate max-w-[260px] lg:max-w-[360px]"
          >
            {OFFICIAL_PROJECT_TITLE}
          </h1>
          <p className="text-[10px] text-slate-400 truncate">
            {INSTITUTION_NAME} · {t.heroTagline}
          </p>
        </div>
      </div>

      {/* Center: Compact 6-module navigation toolbar */}
      {hasStarted && (
        <nav aria-label="Main Navigation" className="hidden md:flex items-center gap-1 bg-slate-900/75 rounded-md p-1 border border-slate-800">
          {NAV_ORDER.map((mod) => {
            const active = activeModule === mod;
            return (
              <button
                key={mod}
                type="button"
                onClick={() => setActiveModule(mod)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  active
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {t.nav[mod]}
              </button>
            );
          })}
        </nav>
      )}

      {/* Right: Tour trigger, panel toggle, graphics quality, ID EN switch, personal branding */}
      <div className="flex items-center gap-2 shrink-0">
        {hasStarted && !tourActive && (
          <button
            type="button"
            onClick={startGuidedTour}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-teal-700 hover:bg-teal-600 text-white text-xs font-semibold transition-colors"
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
                ? 'border-teal-500/70 bg-teal-900/30 text-teal-300'
                : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setGraphicsQuality(graphicsQuality === 'high' ? 'standard' : 'high')}
          title={`${t.quality.label}: ${t.quality[graphicsQuality]}`}
          className="hidden lg:flex items-center gap-1 px-2 py-1 rounded border border-slate-700/80 bg-slate-900/60 text-[11px] text-slate-300 hover:border-slate-500"
        >
          <Sparkles className="w-3 h-3 text-teal-400" />
          <span>{t.quality[graphicsQuality]}</span>
        </button>

        {/* Bilingual ID / EN Buttons */}
        <div className="flex items-center rounded border border-slate-700 bg-slate-900/80 p-0.5">
          <button
            type="button"
            onClick={() => setLanguage('id')}
            className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
              language === 'id' ? 'bg-teal-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
              language === 'en' ? 'bg-teal-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            EN
          </button>
        </div>

        {/* Refined Personal Branding */}
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          title={`${AUTHOR_CREDIT} · ${PORTFOLIO_DISPLAY}`}
          className="hidden xl:flex items-center gap-1.5 pl-2 border-l border-slate-800 hover:opacity-90 transition-opacity"
        >
          <WAMonogram className="w-6 h-6" />
          <div className="leading-tight">
            <div className="text-[10px] font-semibold text-slate-200">{AUTHOR_CREDIT}</div>
            <div className="text-[9px] text-teal-400">{PORTFOLIO_DISPLAY}</div>
          </div>
        </a>
      </div>
    </header>
  );
}
