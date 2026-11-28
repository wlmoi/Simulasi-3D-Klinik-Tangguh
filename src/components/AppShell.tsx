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
import { UI_TEXT, AUTHOR_CREDIT, PORTFOLIO_DISPLAY, PORTFOLIO_URL } from '@/data/translations';
import { WAMonogram } from '@/components/branding/Logos';

const GeographicViewport = dynamic(
  () => import('@/components/geo/GeographicViewport').then((m) => m.GeographicViewport),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#0B1724] text-slate-300 text-sm">
        Memuat konteks geografis Indonesia dan Riau...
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
        Memuat model arsitektur 3D klinik...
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

      {/* Dominant Fullscreen Geographic or 3D Architectural Viewport */}
      <div className="w-full h-full pt-14">
        {isGeoScene ? <GeographicViewport /> : <ClinicViewport3D />}
      </div>

      {/* Opening Experience Overlay on first load */}
      {!hasStarted && <OpeningOverlay />}

      {/* Contextual Panels when exploring freely */}
      {hasStarted && !tourActive && panelOpen && (
        <>
          {(activeModule === 'simulasi' || activeModule === 'alur') && <ScenarioLabPanel />}
          {activeModule === 'teknologi' && <TechnologyPanel />}
          {activeModule === 'kelayakan' && <FeasibilityPanel />}
        </>
      )}

      {/* Subtle click-to-inspect hint in 3D modes */}
      {hasStarted && !tourActive && !isGeoScene && (
        <div className="pointer-events-none fixed top-20 left-5 z-10 rounded bg-[#0B1724]/82 border border-slate-700/70 px-3 py-1.5 text-[11px] text-slate-300">
          {t.inspect.clickHint}
        </div>
      )}

      {/* Compact Object Inspection Panel */}
      <InspectionPanel />

      {/* Authoritative Guided Tour Playback Bar & Captions */}
      <TourPlaybackBar />

      {/* Understated Footer Personal Branding when exploring freely */}
      {hasStarted && !tourActive && !isGeoScene && (
        <footer className="fixed bottom-2 left-4 z-10 flex items-center gap-2 text-[10px] text-slate-400 bg-[#0B1724]/80 px-2.5 py-1 rounded">
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-teal-300 transition-colors"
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
