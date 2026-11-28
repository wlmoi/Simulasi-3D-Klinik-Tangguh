'use client';

import React from 'react';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { CLINIC_EQUIPMENT } from '@/data/clinicLayout';
import { UI_TEXT } from '@/data/translations';
import type { EngineeringLayer } from '@/types/clinic';
import { Cpu, Zap } from 'lucide-react';

const LAYERS: EngineeringLayer[] = [
  'equipment',
  'filtration',
  'electrical',
  'backup',
  'water',
  'sanitation',
  'waste',
  'zoning',
];

export function TechnologyPanel() {
  const language = useSimulatorStore((s) => s.language);
  const activeEngineeringLayer = useSimulatorStore((s) => s.activeEngineeringLayer);
  const setActiveEngineeringLayer = useSimulatorStore((s) => s.setActiveEngineeringLayer);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);

  const t = UI_TEXT[language];

  return (
    <aside className="fixed top-16 right-4 z-20 w-80 max-h-[calc(100vh-92px)] overflow-y-auto rounded-lg bg-[#0B1724]/95 border border-slate-700/85 p-4 text-slate-100 shadow-2xl space-y-4">
      <div className="flex items-center gap-2">
        <Cpu className="w-4 h-4 text-[#6d7bf0]" />
        <h3 className="text-sm font-bold text-slate-50">{t.nav.teknologi}</h3>
      </div>

      {/* 8 Selectable Engineering Layers (Section 15) */}
      <div className="grid grid-cols-2 gap-1.5">
        {LAYERS.map((layer) => {
          const active = activeEngineeringLayer === layer;
          return (
            <button
              key={layer}
              type="button"
              onClick={() => setActiveEngineeringLayer(active ? null : layer)}
              className={`text-left px-2.5 py-2 rounded text-xs font-medium border transition-colors ${
                active
                  ? 'bg-[#3d4ee8]/35 border-[#3d4ee8] text-white'
                  : 'bg-slate-900/65 border-slate-700/80 text-slate-300 hover:border-slate-500'
              }`}
            >
              {t.engLayers[layer]}
            </button>
          );
        })}
      </div>

      {/* Equipment & Infrastructure Catalog */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
          {language === 'id' ? 'Komponen Terhubung' : 'Connected Components'}
        </p>
        {CLINIC_EQUIPMENT.map((eq) => {
          const highlighted =
            !activeEngineeringLayer ||
            activeEngineeringLayer === eq.category ||
            (activeEngineeringLayer === 'backup' && eq.backupSupported);

          return (
            <button
              key={eq.id}
              type="button"
              onClick={() =>
                setSelectedObject({
                  kind: 'equipment',
                  id: eq.id,
                  title: eq.name,
                  metricValue: `Rp ${(eq.estimatedCostIdr / 1_000_000).toFixed(1)} jt`,
                  metricLabel: {
                    id: eq.backupSupported ? 'Didukung daya cadangan' : 'Beban non cadangan',
                    en: eq.backupSupported ? 'Backup power supported' : 'Non backup load',
                  },
                  summary: eq.clinicalFunction,
                  details: [eq.procurementNote, eq.maintenanceNote, eq.calibrationNote],
                  evidence: eq.evidence,
                  focusPosition: eq.position,
                })
              }
              className={`w-full text-left rounded border p-2.5 transition-colors ${
                highlighted
                  ? 'border-[#3d4ee8]/80 bg-slate-900/80 hover:border-[#3d4ee8]'
                  : 'border-slate-800 bg-slate-950/40 opacity-55 hover:opacity-90'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-100">{eq.name[language]}</span>
                {eq.backupSupported && (
                  <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                )}
              </div>
              <p className="mt-1 text-[11px] text-slate-400 leading-snug">
                {eq.clinicalFunction[language]}
              </p>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
