'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { HeaderNav } from '@/components/ui/HeaderNav';
import { OpeningOverlay } from '@/components/ui/OpeningOverlay';
import { InspectionPanel } from '@/components/ui/InspectionPanel';
import { TourPlaybackBar } from '@/components/ui/TourPlaybackBar';
import { ScenarioLabPanel } from '@/components/ui/ScenarioLabPanel';
import { TechnologyPanel } from '@/components/ui/TechnologyPanel';
import { FeasibilityPanel } from '@/components/ui/FeasibilityPanel';
import { UI_TEXT, AUTHOR_CREDIT, PORTFOLIO_DISPLAY, PORTFOLIO_URL, ANTIGRAVITY_URL } from '@/data/translations';
import { WAMonogram, AntigravityLogo } from '@/components/branding/Logos';

const GeographicViewport = dynamic(
  () => import('@/components/geo/GeographicViewport').then((m) => m.GeographicViewport),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#0B1724] text-slate-300 text-sm">
        Memuat konteks geografis Indonesia dan Riau
      </div>
    ),
  }
);

const ClinicViewport3D = dynamic(
  () => import('@/components/scene/ClinicViewport3D').then((m) => m.ClinicViewport3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#0B1724] text-slate-300 text-sm">
        Memuat model arsitektur 3D klinik
      </div>
    ),
  }
);

export function AppShell() {
  const hasStarted = useSimulatorStore((s) => s.hasStarted);
  const activeModule = useSimulatorStore((s) => s.activeModule);
  const tourActive = useSimulatorStore((s) => s.tourActive);
  const panelOpen = useSimulatorStore((s) => s.panelOpen);
  const language = useSimulatorStore((s) => s.language);

  const isGeoScene = activeModule === 'lokasi';
  const t = UI_TEXT[language];

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#0B1724] text-slate-100 select-none">
      <HeaderNav />

      <div className="w-full h-full pt-14">
        <ErrorBoundary>
          {isGeoScene ? <GeographicViewport /> : <ClinicViewport3D />}
        </ErrorBoundary>
      </div>

      {!hasStarted && <OpeningOverlay />}

      {hasStarted && !tourActive && panelOpen && (
        <ErrorBoundary>
          {(activeModule === 'simulasi' || activeModule === 'alur') && <ScenarioLabPanel />}
          {activeModule === 'teknologi' && <TechnologyPanel />}
          {activeModule === 'kelayakan' && <FeasibilityPanel />}
        </ErrorBoundary>
      )}

      {hasStarted && !tourActive && !isGeoScene && (
        <div className="hidden sm:block pointer-events-none fixed top-16 left-4 z-10 rounded bg-[#0B1724] border border-slate-700/80 px-3 py-1.5 text-[11px] text-slate-300 shadow">
          {t.inspect.clickHint}
        </div>
      )}

      <InspectionPanel />
      <TourPlaybackBar />

      {hasStarted && !tourActive && !isGeoScene && (
        <footer className="hidden lg:flex fixed bottom-3 left-4 z-10 items-center gap-2 text-[10px] text-slate-400 bg-[#0B1724] border border-slate-800 px-2.5 py-1 rounded">
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-[#6d7bf0] transition-colors"
          >
            <WAMonogram className="w-4 h-4" />
            <span>{AUTHOR_CREDIT}</span>
            <span className="text-[#6d7bf0]">{PORTFOLIO_DISPLAY}</span>
          </a>
          <a
            href={ANTIGRAVITY_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Built with Google Antigravity"
            className="flex items-center gap-1 pl-1.5 border-l border-slate-700 hover:text-white transition-colors"
          >
            <span>with</span>
            <AntigravityLogo className="w-3.5 h-3.5" />
            <span>Antigravity</span>
          </a>
        </footer>
      )}
    </main>
  );
}
