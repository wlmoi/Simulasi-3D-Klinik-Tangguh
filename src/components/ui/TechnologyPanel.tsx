'use client';

import React, { useState } from 'react';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { CLINIC_EQUIPMENT, CLINIC_EQUIPMENT_INVENTORY, getRoomById } from '@/data/clinicLayout';
import { UI_TEXT } from '@/data/translations';
import type { EngineeringLayer } from '@/types/clinic';
import { Cpu, Zap, Stethoscope, Layers, Box } from 'lucide-react';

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
  const setPanelOpen = useSimulatorStore((s) => s.setPanelOpen);
  const setViewingMode = useSimulatorStore((s) => s.setViewingMode);
  const [tab, setTab] = useState<'inventory' | 'layers'>('inventory');

  const t = UI_TEXT[language];

  const focusRoom = (roomId: string) => {
    const room = getRoomById(roomId);
    if (!room) return;
    setViewingMode('engineering');
    if (window.matchMedia('(max-width: 1023px)').matches) setPanelOpen(false);
    setSelectedObject({
      kind: 'room',
      id: room.id,
      title: room.name,
      metricValue: `${room.w * room.d} m²`,
      metricLabel: {
        id: `${room.w} m x ${room.d} m`,
        en: `${room.w} m x ${room.d} m`,
      },
      summary: room.functionSummary,
      details: [room.technicalDetails, room.regulationNote],
      evidence: 'planning_assumption',
      focusPosition: [room.x + room.w / 2, 1.0, room.z + room.d / 2],
    });
  };

  return (
    <aside className="fixed inset-x-2 bottom-16 max-h-[54vh] sm:inset-x-auto sm:top-16 sm:right-4 sm:bottom-auto sm:w-[390px] sm:max-h-[calc(100vh-92px)] z-20 overflow-y-auto rounded-lg bg-[#0B1724] border border-[#025aab] p-3.5 sm:p-4 text-slate-100 shadow-2xl space-y-4">
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#6d7bf0]" />
          <h3 className="text-sm font-bold text-slate-50">
            {language === 'id' ? 'Alat Medis dan Teknologi Klinik' : 'Clinical Equipment and Technology'}
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-md bg-slate-900 p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => setTab('inventory')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-semibold transition-colors ${
              tab === 'inventory'
                ? 'bg-[#3d4ee8] text-white'
                : 'text-slate-300 hover:bg-[#025aab]/30'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>{language === 'id' ? 'Daftar Alat Klinik' : 'Clinic Equipment List'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('layers')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-semibold transition-colors ${
              tab === 'layers'
                ? 'bg-[#3d4ee8] text-white'
                : 'text-slate-300 hover:bg-[#025aab]/30'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{language === 'id' ? 'Lapisan Rekayasa' : 'Engineering Layers'}</span>
          </button>
        </div>
      </div>

      {tab === 'inventory' ? (
        <div className="space-y-3">
          <p className="text-[11px] text-slate-400 leading-snug">
            {language === 'id'
              ? 'Daftar lengkap 4 kategori alat medis dan operasional klinik mengacu standar Klinik Pratama Permenkes 17 Tahun 2024 dan Permenkes 11 Tahun 2025'
              : 'Complete 4 category medical and operational clinic inventory referencing Indonesian primary clinic standards'}
          </p>

          {CLINIC_EQUIPMENT_INVENTORY.map((group) => (
            <div
              key={group.id}
              className="rounded-lg border border-slate-800 bg-slate-900 p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-50 leading-snug">
                    {group.categoryTitle[language]}
                  </h4>
                  <p className="text-[10px] text-[#6d7bf0] mt-0.5">{group.roomLabel[language]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => focusRoom(group.roomId)}
                  className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md border border-indigo-300/50 bg-indigo-600 px-2.5 text-xs font-bold text-white transition-colors hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Box className="h-4 w-4" aria-hidden="true" />{language === 'id' ? 'Lihat 3D' : 'View 3D'}
                </button>
              </div>

              <div className="space-y-1.5 border-t border-slate-800 pt-2">
                {group.subgroups.map((sg, idx) => (
                  <div key={idx} className="text-[11px] leading-snug">
                    <span className="font-semibold text-blue-200">{sg.title[language]}: </span>
                    <span className="text-slate-300">{sg.items[language]}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {/* 8 Selectable Engineering Layers */}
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
                      : 'bg-slate-900 border-slate-700/80 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {t.engLayers[layer]}
                </button>
              );
            })}
          </div>

          {/* Clickable 3D Equipment & Utility Infrastructure */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              {language === 'id' ? 'Komponen Infrastruktur 3D Terhubung' : 'Connected 3D Infrastructure'}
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
                      ? 'border-[#3d4ee8]/80 bg-slate-900 hover:border-[#3d4ee8]'
                      : 'border-slate-800 bg-slate-950 opacity-55 hover:opacity-90'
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
        </div>
      )}
    </aside>
  );
}
