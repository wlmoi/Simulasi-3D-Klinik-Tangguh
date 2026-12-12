'use client';

import React, { useRef } from 'react';
import { Printer, Download } from 'lucide-react';
import { BUILDING_DIMENSIONS, CLINIC_ROOMS, CLINIC_EQUIPMENT } from '@/data/clinicLayout';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import type { SimulationResult, RoomSpec } from '@/types/clinic';

const SCALE = 48; // 1 meter = 48 SVG px
const PAD_LEFT = 104;
const PAD_RIGHT = 148;
const PAD_TOP = 110;
const PAD_BOTTOM = 152;

export function FloorPlanView({ simResult }: { simResult: SimulationResult }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const language = useSimulatorStore((s) => s.language);
  const selectedObject = useSimulatorStore((s) => s.selectedObject);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);

  const zoneFill: Record<RoomSpec['zone'], string> = {
    public: '#EFF6FF',
    clinical: '#EEF2FF',
    resilience: '#E0E7FF',
    support: '#F8FAFC',
    utility: '#FEFCE8',
  };

  const zoneAccent: Record<RoomSpec['zone'], string> = {
    public: '#025aab',
    clinical: '#3d4ee8',
    resilience: '#3d4ee8',
    support: '#475569',
    utility: '#D97706',
  };

  const widthPx = BUILDING_DIMENSIONS.width * SCALE;
  const depthPx = BUILDING_DIMENSIONS.depth * SCALE;
  const svgWidth = widthPx + PAD_LEFT + PAD_RIGHT;
  const svgHeight = depthPx + PAD_TOP + PAD_BOTTOM;

  const northRooms = CLINIC_ROOMS.filter((r) => r.z === 0).sort((a, b) => a.x - b.x);
  const southRooms = CLINIC_ROOMS.filter((r) => r.z === 6).sort((a, b) => a.x - b.x);

  const px = (mx: number) => PAD_LEFT + mx * SCALE;
  const py = (mz: number) => PAD_TOP + mz * SCALE;

  const handlePrint = () => window.print();

  const handleDownloadSvg = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'denah-klinik-pratama-tangguh.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatMeter = (val: number) =>
    language === 'id' ? `${val.toFixed(2).replace('.', ',')} m` : `${val.toFixed(2)} m`;

  return (
    <div className="w-full h-full flex flex-col items-center justify-start bg-[#F1F5F9] text-slate-900 px-3 sm:px-6 pt-3 pb-24 overflow-auto">
      {/* Top Action Bar (Hidden when printing) */}
      <div className="no-print w-full max-w-5xl flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="text-xs text-slate-600 font-medium">
          {language === 'id'
            ? `Denah Arsitektur Siap Cetak A4 Lanskap  Kapasitas Terlayani ${simResult.completed} Kunjungan per Hari`
            : `Print Ready Architectural Floor Plan A4 Landscape  Served Capacity ${simResult.completed} Visits per Day`}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#025aab]" />
            {language === 'id' ? 'Unduh SVG' : 'Download SVG'}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#025aab] hover:bg-[#3d4ee8] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            {language === 'id' ? 'Cetak Denah' : 'Print Floor Plan'}
          </button>
        </div>
      </div>

      {/* Printable Standard White Architectural Sheet */}
      <div className="printable-floorplan-sheet w-full max-w-5xl rounded-xl border border-slate-300 bg-white shadow-xl p-4 sm:p-6">
        {/* Standard Architectural Title Block */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-slate-900 pb-3 mb-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#025aab]">
              {language === 'id' ? 'DENAH ARSITEKTUR  SKALA 1:100' : 'ARCHITECTURAL FLOOR PLAN  SCALE 1:100'}
            </p>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5 leading-snug">
              Klinik Pratama Tangguh
            </h2>
            <p className="text-[11px] text-slate-600 mt-0.5">
              {language === 'id'
                ? 'Kelompok 5 EB4013 Asesmen dan Manajemen Teknologi Kesehatan'
                : 'Group 5 EB4013 Health Technology Assessment and Management'}
            </p>
          </div>
          <div className="flex items-center gap-3 text-right">
            <div className="border border-slate-300 rounded px-2.5 py-1.5 bg-slate-50">
              <div className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold">
                {language === 'id' ? 'Dimensi Bangunan' : 'Building Footprint'}
              </div>
              <div className="text-xs font-bold text-slate-900">16,00 m × 10,00 m (160 m²)</div>
            </div>
            <div className="flex flex-col items-center justify-center w-10 h-10 rounded-full border-2 border-slate-800 bg-white">
              <span className="text-[9px] font-extrabold leading-none text-slate-900">
                {language === 'id' ? 'U' : 'N'}
              </span>
              <svg width="12" height="14" viewBox="0 0 12 14" className="mt-0.5">
                <polygon points="6,0 11,13 6,10 1,13" fill="#0F172A" />
              </svg>
            </div>
          </div>
        </div>

        {/* Pure Standard Architectural CAD Floor Plan SVG */}
        <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto bg-white"
        >
          <rect x="0" y="0" width={svgWidth} height={svgHeight} fill="#FFFFFF" />

          <defs>
            <pattern id="printMetricGrid" width={SCALE} height={SCALE} patternUnits="userSpaceOnUse">
              <path d={`M ${SCALE} 0 L 0 0 0 ${SCALE}`} fill="none" stroke="#E2E8F0" strokeWidth="0.7" />
            </pattern>
          </defs>

          {/* 1m × 1m Metric Grid */}
          <rect x={PAD_LEFT} y={PAD_TOP} width={widthPx} height={depthPx} fill="url(#printMetricGrid)" />

          {/* North Covered Veranda Outline */}
          <rect
            x={px(0)}
            y={py(0) - 32}
            width={10 * SCALE}
            height={32}
            fill="#F8FAFC"
            stroke="#94A3B8"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          <text x={px(7.4)} y={py(0) - 13} textAnchor="middle" fill="#475569" fontSize="8.5" fontWeight="700" letterSpacing="0.8">
            {language === 'id' ? 'TERAS DEPAN' : 'FRONT VERANDA'}
          </text>

          {/* East Perimeter Vehicle Access Lane Outline */}
          <rect
            x={px(16) + 32}
            y={py(0) - 24}
            width={76}
            height={depthPx + 122}
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="1"
            strokeDasharray="5 3"
          />
          <text
            x={px(16) + 70}
            y={py(5)}
            textAnchor="middle"
            fill="#64748B"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="0.9"
            transform={`rotate(90 ${px(16) + 70} ${py(5)})`}
          >
            {language === 'id' ? 'JALUR KENDARAAN' : 'VEHICLE LANE'}
          </text>

          {/* South Ramp & Patient Drop-Off Bay Outline */}
          <rect
            x={px(9.1)}
            y={py(10)}
            width={2.0 * SCALE}
            height={48}
            fill="#FFF7ED"
            stroke="#EA580C"
            strokeWidth="1.2"
          />
          <text x={px(10.1)} y={py(10) + 27} textAnchor="middle" fill="#9A3412" fontSize="8" fontWeight="700">
            RAMP
          </text>

          <rect
            x={px(7.2)}
            y={py(10) + 48}
            width={6.2 * SCALE}
            height={44}
            fill="#F8FAFC"
            stroke="#EA580C"
            strokeWidth="1.4"
            strokeDasharray="5 3"
          />
          <text x={px(10.3)} y={py(10) + 74} textAnchor="middle" fill="#9A3412" fontSize="9.5" fontWeight="800" letterSpacing="0.8">
            {language === 'id' ? 'TITIK TURUN PASIEN' : 'PATIENT DROP OFF BAY'}
          </text>

          {/* Central Circulation Corridor */}
          <rect x={PAD_LEFT} y={py(4)} width={widthPx} height={2 * SCALE} fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
          <line
            x1={PAD_LEFT + 14}
            y1={py(5)}
            x2={PAD_LEFT + widthPx - 14}
            y2={py(5)}
            stroke="#CBD5E1"
            strokeWidth="1"
            strokeDasharray="8 6"
          />
          <rect x={PAD_LEFT + widthPx / 2 - 185} y={py(5) - 11} width={370} height={22} rx={3} fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
          <text x={PAD_LEFT + widthPx / 2} y={py(5) + 4} textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" letterSpacing="1.2">
            {language === 'id' ? 'KORIDOR SIRKULASI UTAMA  2,00 m × 16,00 m (32 m²)' : 'MAIN CIRCULATION CORRIDOR  2.00 m × 16.00 m (32 m²)'}
          </text>

          {/* Hall-End APAR Symbols */}
          {[
            { x: 0.35, label: 'APAR' },
            { x: 15.65, label: 'APAR' },
          ].map((apar, idx) => (
            <g key={`apar-${idx}`}>
              <circle cx={px(apar.x)} cy={py(5)} r={5.5} fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.4" />
              <text x={px(apar.x)} y={py(5) + 15} textAnchor="middle" fill="#991B1B" fontSize="7" fontWeight="800">
                {apar.label}
              </text>
            </g>
          ))}

          {/* Individual Rooms with Standard CAD Walls & Door Swings */}
          {CLINIC_ROOMS.map((room) => {
            const rx = px(room.x);
            const ry = py(room.z);
            const rw = room.w * SCALE;
            const rd = room.d * SCALE;
            const isSelected = selectedObject?.id === room.id;
            const isTreat = room.id === 'treat';
            const doorCenterX = px(room.door[0]);
            const doorY = py(room.door[1]);
            const doorW = Math.min(1.05, room.doorWidth) * SCALE;
            const hingeX = doorCenterX - doorW / 2;
            const strikeX = doorCenterX + doorW / 2;
            const swingsNorth = room.door[1] <= 4.1;
            const leafEndY = swingsNorth ? doorY - doorW : doorY + doorW;

            return (
              <g
                key={room.id}
                className="cursor-pointer"
                onClick={() =>
                  setSelectedObject({
                    kind: 'room',
                    id: room.id,
                    title: room.name,
                    metricValue: `${room.w * room.d} m²`,
                    metricLabel: {
                      id: `${room.w} m × ${room.d} m  Kapasitas ${room.patientCapacity} pasien`,
                      en: `${room.w} m × ${room.d} m  Capacity ${room.patientCapacity} patients`,
                    },
                    summary: room.functionSummary,
                    details: [room.technicalDetails, room.regulationNote],
                    evidence: 'planning_assumption',
                  })
                }
              >
                <rect
                  x={rx}
                  y={ry}
                  width={rw}
                  height={rd}
                  fill={isTreat ? '#FFF7ED' : zoneFill[room.zone]}
                  stroke={isSelected ? '#3d4ee8' : '#1E293B'}
                  strokeWidth={isSelected ? 3 : 1.9}
                />
                <rect x={rx + 2} y={ry + 2} width={rw - 4} height={3.5} fill={isTreat ? '#EA580C' : zoneAccent[room.zone]} opacity={0.75} />

                {/* Corridor Door Opening + Swing Arc */}
                <line x1={hingeX} y1={doorY} x2={strikeX} y2={doorY} stroke={isTreat ? '#FFF7ED' : zoneFill[room.zone]} strokeWidth="5" />
                <line x1={hingeX} y1={doorY} x2={hingeX} y2={leafEndY} stroke="#0F172A" strokeWidth="2" />
                <path
                  d={
                    swingsNorth
                      ? `M ${strikeX} ${doorY} A ${doorW} ${doorW} 0 0 0 ${hingeX} ${leafEndY}`
                      : `M ${strikeX} ${doorY} A ${doorW} ${doorW} 0 0 1 ${hingeX} ${leafEndY}`
                  }
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="1.1"
                  strokeDasharray="3 2.5"
                />

                <text x={rx + rw / 2} y={ry + rd / 2 - 7} textAnchor="middle" fill="#0F172A" fontSize={room.w <= 2.1 ? '9.5' : '11.5'} fontWeight="800">
                  {room.shortName[language]}
                </text>
                <text x={rx + rw / 2} y={ry + rd / 2 + 9} textAnchor="middle" fill="#475569" fontSize={room.w <= 2.1 ? '8.5' : '9.5'} fontWeight="600">
                  {room.w} m × {room.d} m
                </text>
                <text x={rx + rw / 2} y={ry + rd / 2 + 22} textAnchor="middle" fill={isTreat ? '#EA580C' : zoneAccent[room.zone]} fontSize="9" fontWeight="700">
                  ({room.w * room.d} m²)
                </text>
              </g>
            );
          })}

          {/* Thick Exterior Perimeter Wall */}
          <rect x={PAD_LEFT} y={PAD_TOP} width={widthPx} height={depthPx} fill="none" stroke="#0F172A" strokeWidth="4" />

          {/* Main General Entrance Door (North Wall x = 3.0) */}
          <line x1={px(2.15)} y1={py(0)} x2={px(3.85)} y2={py(0)} stroke="#EFF6FF" strokeWidth="5.5" />
          <line x1={px(2.15)} y1={py(0)} x2={px(3.85)} y2={py(0)} stroke="#025aab" strokeWidth="2.6" strokeDasharray="6 3" />
          <text x={px(3.0)} y={py(0) - 13} textAnchor="middle" fill="#025aab" fontSize="8.8" fontWeight="800">
            {language === 'id' ? 'PINTU MASUK UTAMA' : 'MAIN ENTRANCE'}
          </text>

          {/* Direct Exterior Door: "AKSES TINDAKAN DAN RUJUKAN" (South Wall x = 10.1) */}
          <line x1={px(9.5)} y1={py(10)} x2={px(10.7)} y2={py(10)} stroke="#FFF7ED" strokeWidth="5.5" />
          <line x1={px(9.5)} y1={py(10)} x2={px(9.5)} y2={py(10) - 1.15 * SCALE} stroke="#EA580C" strokeWidth="2.2" />
          <path
            d={`M ${px(10.7)} ${py(10)} A ${1.2 * SCALE} ${1.2 * SCALE} 0 0 0 ${px(9.5)} ${py(10) - 1.2 * SCALE}`}
            fill="none"
            stroke="#EA580C"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />
          <text x={px(11.35)} y={py(10) + 18} textAnchor="start" fill="#9A3412" fontSize="8.2" fontWeight="800">
            {language === 'id' ? 'AKSES TINDAKAN DAN RUJUKAN' : 'TREATMENT AND REFERRAL ACCESS'}
          </text>

          {/* Major Fixed Clinical Equipment Markers */}
          {CLINIC_EQUIPMENT.filter((e) => e.position[0] <= 16).map((eq) => (
            <circle
              key={eq.id}
              cx={px(eq.position[0])}
              cy={py(eq.position[2])}
              r={4.2}
              fill="#025aab"
              stroke="#FFFFFF"
              strokeWidth={1.4}
            />
          ))}

          {/* North Dimension Chain */}
          <line x1={PAD_LEFT} y1={PAD_TOP - 74} x2={PAD_LEFT + widthPx} y2={PAD_TOP - 74} stroke="#0F172A" strokeWidth="1.2" />
          <line x1={PAD_LEFT} y1={PAD_TOP - 80} x2={PAD_LEFT} y2={PAD_TOP - 68} stroke="#0F172A" strokeWidth="1.2" />
          <line x1={PAD_LEFT + widthPx} y1={PAD_TOP - 80} x2={PAD_LEFT + widthPx} y2={PAD_TOP - 68} stroke="#0F172A" strokeWidth="1.2" />
          <text x={PAD_LEFT + widthPx / 2} y={PAD_TOP - 81} textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="800">
            {formatMeter(16)}
          </text>
          <line x1={PAD_LEFT} y1={PAD_TOP - 50} x2={PAD_LEFT + widthPx} y2={PAD_TOP - 50} stroke="#64748B" strokeWidth="1" />
          {northRooms.map((r) => (
            <g key={`dim-n-${r.id}`}>
              <line x1={px(r.x)} y1={PAD_TOP - 55} x2={px(r.x)} y2={PAD_TOP - 45} stroke="#64748B" strokeWidth="1" />
              <line x1={px(r.x + r.w)} y1={PAD_TOP - 55} x2={px(r.x + r.w)} y2={PAD_TOP - 45} stroke="#64748B" strokeWidth="1" />
              <text x={(px(r.x) + px(r.x + r.w)) / 2} y={PAD_TOP - 55} textAnchor="middle" fill="#334155" fontSize="9" fontWeight="700">
                {formatMeter(r.w)}
              </text>
            </g>
          ))}

          {/* South Dimension Chain */}
          <line x1={PAD_LEFT} y1={py(10) + 108} x2={PAD_LEFT + widthPx} y2={py(10) + 108} stroke="#64748B" strokeWidth="1" />
          {southRooms.map((r) => (
            <g key={`dim-s-${r.id}`}>
              <line x1={px(r.x)} y1={py(10) + 103} x2={px(r.x)} y2={py(10) + 113} stroke="#64748B" strokeWidth="1" />
              <line x1={px(r.x + r.w)} y1={py(10) + 103} x2={px(r.x + r.w)} y2={py(10) + 113} stroke="#64748B" strokeWidth="1" />
              <text x={(px(r.x) + px(r.x + r.w)) / 2} y={py(10) + 124} textAnchor="middle" fill="#334155" fontSize="9" fontWeight="700">
                {formatMeter(r.w)}
              </text>
            </g>
          ))}

          {/* West Vertical Dimension Chain */}
          <line x1={PAD_LEFT - 60} y1={PAD_TOP} x2={PAD_LEFT - 60} y2={PAD_TOP + depthPx} stroke="#0F172A" strokeWidth="1.2" />
          <line x1={PAD_LEFT - 66} y1={PAD_TOP} x2={PAD_LEFT - 54} y2={PAD_TOP} stroke="#0F172A" strokeWidth="1.2" />
          <line x1={PAD_LEFT - 66} y1={PAD_TOP + depthPx} x2={PAD_LEFT - 54} y2={PAD_TOP + depthPx} stroke="#0F172A" strokeWidth="1.2" />
          <text
            x={PAD_LEFT - 72}
            y={PAD_TOP + depthPx / 2}
            textAnchor="middle"
            fill="#0F172A"
            fontSize="11"
            fontWeight="800"
            transform={`rotate(-90 ${PAD_LEFT - 72} ${PAD_TOP + depthPx / 2})`}
          >
            {formatMeter(10)}
          </text>
          {[
            { y1: 0, y2: 4, label: formatMeter(4) },
            { y1: 4, y2: 6, label: formatMeter(2) },
            { y1: 6, y2: 10, label: formatMeter(4) },
          ].map((seg, i) => (
            <g key={`dim-w-${i}`}>
              <line x1={PAD_LEFT - 28} y1={py(seg.y1)} x2={PAD_LEFT - 28} y2={py(seg.y2)} stroke="#64748B" strokeWidth="1" />
              <text
                x={PAD_LEFT - 37}
                y={(py(seg.y1) + py(seg.y2)) / 2}
                textAnchor="middle"
                fill="#334155"
                fontSize="9"
                fontWeight="700"
                transform={`rotate(-90 ${PAD_LEFT - 37} ${(py(seg.y1) + py(seg.y2)) / 2})`}
              >
                {seg.label}
              </text>
            </g>
          ))}

          {/* Graphic Scale Bar */}
          <g transform={`translate(${PAD_LEFT + widthPx - 4 * SCALE}, ${py(10) + 132})`}>
            <rect x="0" y="0" width={SCALE} height="5" fill="#0F172A" />
            <rect x={SCALE} y="0" width={SCALE} height="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" />
            <rect x={2 * SCALE} y="0" width={SCALE} height="5" fill="#0F172A" />
            <rect x={3 * SCALE} y="0" width={SCALE} height="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" />
            <text x="0" y="16" fontSize="8.5" fill="#334155" fontWeight="700">0</text>
            <text x={2 * SCALE} y="16" textAnchor="middle" fontSize="8.5" fill="#334155" fontWeight="700">2 m</text>
            <text x={4 * SCALE} y="16" textAnchor="end" fontSize="8.5" fill="#334155" fontWeight="700">4 m</text>
          </g>
        </svg>

        {/* Clean Standard Architectural Legend */}
        <div className="mt-3 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-700">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm border border-[#025aab] bg-[#EFF6FF]" />
              {language === 'id' ? 'Zona Publik & HEPA' : 'Public & HEPA'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm border border-[#3d4ee8] bg-[#EEF2FF]" />
              {language === 'id' ? 'Zona Klinis' : 'Clinical'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm border border-[#EA580C] bg-[#FFF7ED]" />
              {language === 'id' ? 'Akses Tindakan & Rujukan' : 'Treatment & Referral Access'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm border border-slate-500 bg-[#F8FAFC]" />
              {language === 'id' ? 'Penunjang' : 'Support'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm border border-[#D97706] bg-[#FEFCE8]" />
              {language === 'id' ? 'Workshop CE' : 'CE Workshop'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
              APAR
            </span>
          </div>
          <div className="text-[10.5px] font-semibold text-slate-500">
            {language === 'id'
              ? '9 Ruang Fungsional  Koridor 32 m²  Total 160 m²'
              : '9 Functional Rooms  Corridor 32 m²  Total 160 m²'}
          </div>
        </div>
      </div>
    </div>
  );
}
