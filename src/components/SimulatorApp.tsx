'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { HeaderNav } from '@/components/ui/HeaderNav';
import { OpeningOverlay } from '@/components/ui/OpeningOverlay';
import { InspectionPanel } from '@/components/ui/InspectionPanel';
import { TourPlaybackBar } from '@/components/ui/TourPlaybackBar';
import { ScenarioLabPanel } from '@/components/ui/ScenarioLabPanel';
import { TechnologyPanel } from '@/components/ui/TechnologyPanel';
import { FeasibilityPanel } from '@/components/ui/FeasibilityPanel';
import { AUTHOR_CREDIT, PORTFOLIO_DISPLAY, PORTFOLIO_URL } from '@/data/translations';
import { WAMonogram } from '@/components/branding/Logos';

const GeographicViewport = dynamic(
  () => import('@/components/geo/GeographicViewport').then((m) => m.GeographicViewport),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#091522] text-slate-300 text-sm">
        Memuat visualisasi geografis Indonesia dan Riau...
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
        Memuat model arsitektur 3D Klinik Pratama...
      </div>
    ),
  }
);

export function SimulatorApp() {
  const hasStarted = useSimulatorStore((s) => s.hasStarted);
  const activeModule = useSimulatorStore((s) => s.activeModule);
  const tourActive = useSimulatorStore((s) => s.tourActive);
  const panelOpen = useSimulatorStore((s) => s.panelOpen);

  const showMap = !hasStarted || activeModule === 'lokasi';

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#0B1724] text-slate-100 select-none">
      <HeaderNav />

      {/* Fullscreen Dominant Geographic or 3D Architectural Viewport */}
      <div className="w-full h-full pt-14">
        {showMap ? <GeographicViewport /> : <ClinicViewport3D />}
      </div>

      {/* Opening Experience Overlay */}
      {!hasStarted && <OpeningOverlay />}

      {/* Contextual Side Panels when exploring freely */}
      {hasStarted && !tourActive && panelOpen && (
        <>
          {(activeModule === 'simulasi' || activeModule === 'alur') && <ScenarioLabPanel />}
          {activeModule === 'teknologi' && <TechnologyPanel />}
          {activeModule === 'kelayakan' && <FeasibilityPanel />}
        </>
      )}

      {/* Object Inspection Panel */}
      {hasStarted && <InspectionPanel />}

      {/* Authoritative 9-Chapter Guided Tour Media Bar */}
      <TourPlaybackBar />

      {/* Understated Footer Credit when exploring freely */}
      {hasStarted && !tourActive && (
        <footer className="fixed bottom-2 right-4 z-20 hidden lg:flex items-center gap-2 text-[11px] text-slate-400 bg-[#0B1724]/82 border border-slate-800/80 px-2.5 py-1 rounded">
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-teal-300 transition-colors"
          >
            <WAMonogram className="w-4 h-4" />
            <span>{AUTHOR_CREDIT}</span>
            <span className="text-teal-400">· {PORTFOLIO_DISPLAY}</span>
          </a>
        </footer>
      )}
    </main>
  );
}
