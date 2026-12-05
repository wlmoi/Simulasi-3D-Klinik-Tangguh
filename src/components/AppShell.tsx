'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Box } from 'lucide-react';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { HeaderNav } from '@/components/ui/HeaderNav';
import { OpeningOverlay } from '@/components/ui/OpeningOverlay';
import { InspectionPanel } from '@/components/ui/InspectionPanel';
import { TourPlaybackBar } from '@/components/ui/TourPlaybackBar';
import { ScenarioLabPanel } from '@/components/ui/ScenarioLabPanel';
import { TechnologyPanel } from '@/components/ui/TechnologyPanel';
import { FeasibilityPanel } from '@/components/ui/FeasibilityPanel';
import { UI_TEXT, AUTHOR_CREDIT, PORTFOLIO_URL, ANTIGRAVITY_URL } from '@/data/translations';
import { WAMonogram, AntigravityLogo } from '@/components/branding/Logos';

const MAP_SOURCE_NAMES = 'OpenStreetMap, Natural Earth, Kominfo Pelalawan 2025, Dinkes Pelalawan, BPS 2024';

function LoadingScene({ kind }: { kind: 'map' | 'clinic' }) {
  const language = useSimulatorStore((state) => state.language);
  const copy = kind === 'map'
    ? (language === 'id' ? 'Memuat peta Indonesia dan Riau' : 'Loading the map of Indonesia and Riau')
    : (language === 'id' ? 'Memuat model 3D klinik' : 'Loading the 3D clinic model');
  return <div role="status" className="flex h-full w-full items-center justify-center bg-[#0B1724] text-sm text-slate-300">{copy}</div>;
}

const GeographicViewport = dynamic(
  () => import('@/components/geo/GeographicViewport').then((m) => m.GeographicViewport),
  {
    ssr: false,
    loading: () => <LoadingScene kind="map" />,
  }
);

const ClinicViewport3D = dynamic(
  () => import('@/components/scene/ClinicViewport3D').then((m) => m.ClinicViewport3D),
  {
    ssr: false,
    loading: () => <LoadingScene kind="clinic" />,
  }
);

export function AppShell() {
  const hasStarted = useSimulatorStore((s) => s.hasStarted);
  const activeModule = useSimulatorStore((s) => s.activeModule);
  const tourActive = useSimulatorStore((s) => s.tourActive);
  const panelOpen = useSimulatorStore((s) => s.panelOpen);
  const setPanelOpen = useSimulatorStore((s) => s.setPanelOpen);
  const language = useSimulatorStore((s) => s.language);

  React.useEffect(() => { document.documentElement.lang = language; }, [language]);

  const isGeoScene = activeModule === 'lokasi';
  const t = UI_TEXT[language];
  const mapSourceCredit = `${t.geo.attributionLabel}: ${MAP_SOURCE_NAMES}`;
  const showPanel = hasStarted && !tourActive && panelOpen && ['simulasi', 'alur', 'teknologi', 'kelayakan'].includes(activeModule);

  return (
    <main data-mobile-panel={showPanel ? "open" : undefined} className="relative h-dvh w-full overflow-hidden bg-[#0B1724] text-slate-100 select-none">
      <HeaderNav />

      <div className="sim-scene h-full w-full pt-14">
        <ErrorBoundary>
          {isGeoScene ? <GeographicViewport mapSourceCredit={mapSourceCredit} /> : <ClinicViewport3D />}
        </ErrorBoundary>
      </div>

      {!hasStarted && <OpeningOverlay mapSourceCredit={mapSourceCredit} />}

      {showPanel && (
        <div className="sim-mobile-panel">
          <div className="sim-mobile-panel-toolbar">
            <span>{t.nav[activeModule]}</span>
            <button type="button" onClick={() => setPanelOpen(false)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-indigo-200/60 bg-indigo-600 px-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-950/60 transition-colors hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              <Box className="h-4 w-4" aria-hidden="true" />
              {language === 'id' ? 'Lihat 3D' : 'View 3D'}
            </button>
          </div>
          <ErrorBoundary>
            {(activeModule === 'simulasi' || activeModule === 'alur') && <ScenarioLabPanel />}
            {activeModule === 'teknologi' && <TechnologyPanel />}
            {activeModule === 'kelayakan' && <FeasibilityPanel />}
          </ErrorBoundary>
        </div>
      )}

      {hasStarted && !tourActive && !isGeoScene && (
        <div className="hidden lg:block pointer-events-none fixed top-16 left-4 z-10 rounded bg-[#0B1724] border border-slate-700/80 px-3 py-1.5 text-[11px] text-slate-300 shadow">
          {t.inspect.clickHint}
        </div>
      )}

      <div className="sim-inspection"><InspectionPanel /></div>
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
            <span className="font-medium text-slate-200">{AUTHOR_CREDIT}</span>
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
