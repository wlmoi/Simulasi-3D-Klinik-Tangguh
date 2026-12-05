'use client';

import React, { useRef, useState } from 'react';
import { CANVA_PATIENT_PATHS } from '@/data/canvaPatientPaths';
import { FIRE_EXTINGUISHERS, inspectExtinguisher } from '@/data/fireSafety';
import { Printer, Download } from 'lucide-react';
import { BUILDING_DIMENSIONS, CLINIC_ROOMS, CLINIC_EQUIPMENT } from '@/data/clinicLayout';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import type { SimulationResult, RoomSpec } from '@/types/clinic';

const SCALE = 52; // 1 meter = 52 SVG px
const PAD_LEFT = 112;
const PAD_RIGHT = 72;
const PAD_TOP = 112;
const PAD_BOTTOM = 88;

export function FloorPlanView({ simResult }: { simResult: SimulationResult }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [path, setPath] = useState<keyof typeof CANVA_PATIENT_PATHS | null>(null);
  const [pathStep, setPathStep] = useState(0);
  const guideStep = path ? CANVA_PATIENT_PATHS[path][pathStep] : undefined;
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

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadSvg = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'denah-klinik-pratama-tangguh-karhutla.svg';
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
            ? `Mode Denah Siap Cetak A4 Lanskap  Kapasitas Terlayani ${simResult.completed} Kunjungan per Hari`
            : `Print Ready A4 Landscape Floor Plan  Served Capacity ${simResult.completed} Visits per Day`}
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

      <section className="no-print mb-3 w-full max-w-5xl rounded-lg border border-slate-300 bg-white p-3 text-sm" aria-label={language === 'id' ? 'Panduan alur Canva' : 'Canva flow guide'}>
        <div className="flex flex-wrap items-center gap-2">
          <strong className="mr-1">{language === 'id' ? 'Panduan alur pasien' : 'Patient flow guide'}</strong>
          {(['routine', 'alert', 'kia'] as const).map((key, i) => <button type="button" key={key} aria-pressed={path === key}
            onClick={() => { setPath(path === key ? null : key); setPathStep(0); setSelectedObject(null); }}
            className={`rounded border px-2 py-1 text-xs ${path === key ? 'border-indigo-600 bg-indigo-50 text-indigo-900' : 'border-slate-300 hover:bg-slate-100'}`}>
            {(language === 'id' ? ['Reguler', 'Siaga karhutla', 'KIA sehat'] : ['Routine', 'Wildfire alert', 'Maternal and child health'])[i]}
          </button>)}
        </div>
        {path && guideStep && (
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap gap-2">{CANVA_PATIENT_PATHS[path].map((step, i) => (
              <button key={i} type="button" aria-current={pathStep === i ? 'step' : undefined} onClick={() => setPathStep(i)}
                className={`rounded-md px-2 py-1 text-xs ${pathStep === i ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-800'}`}>
                {i + 1}. {step.title[language]}
              </button>
            ))}</div>
            <p aria-live="polite">{guideStep.detail[language]}</p>
            <p className="text-xs text-slate-500">{language === 'id' ? 'Sorotan ruang bersifat konseptual. Panduan ini bukan SOP dan terpisah dari angka simulasi antrean.' : 'Room highlights are conceptual. This guide is not a clinical protocol and is separate from the queue simulation.'}</p>
          </div>
        )}
      </section>

      {/* Printable Crisp White Architectural Sheet */}
      <div className="printable-floorplan-sheet w-full max-w-5xl rounded-xl border border-slate-300 bg-white shadow-xl p-4 sm:p-6">
        {/* Architectural Drawing Title Block */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-slate-900 pb-3 mb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#025aab]">
              {language === 'id'
                ? 'DENAH ARSITEKTUR KONSEPTUAL  SKALA 1:100'
                : 'CONCEPTUAL ARCHITECTURAL FLOOR PLAN  SCALE 1:100'}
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
              <div className="text-xs font-bold text-slate-900">
                16,00 m × 10,00 m (160 m²)
              </div>
            </div>
            {/* Crisp North Compass */}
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

        {/* Crisp Vector CAD Floor Plan SVG */}
        <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto bg-white"
        >
          <rect x="0" y="0" width={svgWidth} height={svgHeight} fill="#FFFFFF" />

          {/* Architectural 1m × 1m Metric Grid */}
          <defs>
            <pattern id="printMetricGrid" width={SCALE} height={SCALE} patternUnits="userSpaceOnUse">
              <path
                d={`M ${SCALE} 0 L 0 0 0 ${SCALE}`}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect
            x={PAD_LEFT}
            y={PAD_TOP}
            width={widthPx}
            height={depthPx}
            fill="url(#printMetricGrid)"
          />

          {/* Shaded Front Veranda & Entrance Indicator (North Side) */}
          <rect
            x={PAD_LEFT}
            y={PAD_TOP - 32}
            width={10 * SCALE}
            height={32}
            fill="#F8FAFC"
            stroke="#94A3B8"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          <text
            x={PAD_LEFT + 7.2 * SCALE}
            y={PAD_TOP - 13}
            textAnchor="middle"
            fill="#64748B"
            fontSize="9.5"
            fontWeight="600"
            letterSpacing="0.8"
          >
            {language === 'id' ? 'TERAS DEPAN & KURSI TUNGGU LUAR' : 'COVERED VERANDA & OUTDOOR SEATING'}
          </text>

          {/* Main Entrance Door Opening & Entry Arrow */}
          <line
            x1={PAD_LEFT + 2.1 * SCALE}
            y1={PAD_TOP}
            x2={PAD_LEFT + 3.9 * SCALE}
            y2={PAD_TOP}
            stroke="#FFFFFF"
            strokeWidth="7"
          />
          <line
            x1={PAD_LEFT + 2.1 * SCALE}
            y1={PAD_TOP - 2}
            x2={PAD_LEFT + 3.9 * SCALE}
            y2={PAD_TOP - 2}
            stroke="#025aab"
            strokeWidth="2.5"
          />
          <polygon
            points={`${PAD_LEFT + 3.0 * SCALE},${PAD_TOP - 6} ${PAD_LEFT + 3.0 * SCALE - 6},${PAD_TOP - 15} ${PAD_LEFT + 3.0 * SCALE + 6},${PAD_TOP - 15}`}
            fill="#025aab"
          />
          <text
            x={PAD_LEFT + 3.0 * SCALE}
            y={PAD_TOP - 19}
            textAnchor="middle"
            fill="#025aab"
            fontSize="9.5"
            fontWeight="800"
          >
            {language === 'id' ? 'PINTU MASUK UTAMA' : 'MAIN ENTRANCE'}
          </text>

          {/* Central Circulation Corridor */}
          <rect
            x={PAD_LEFT}
            y={PAD_TOP + 4 * SCALE}
            width={widthPx}
            height={2 * SCALE}
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="1"
          />
          <line
            x1={PAD_LEFT + 14}
            y1={PAD_TOP + 5 * SCALE}
            x2={PAD_LEFT + widthPx - 14}
            y2={PAD_TOP + 5 * SCALE}
            stroke="#CBD5E1"
            strokeWidth="1"
            strokeDasharray="8 6"
          />
          <rect
            x={PAD_LEFT + widthPx / 2 - 195}
            y={PAD_TOP + 5 * SCALE - 12}
            width={390}
            height={24}
            rx={4}
            fill="#FFFFFF"
            stroke="#E2E8F0"
            strokeWidth="1"
          />
          <text
            x={PAD_LEFT + widthPx / 2}
            y={PAD_TOP + 5 * SCALE + 4}
            textAnchor="middle"
            fill="#334155"
            fontSize="11"
            fontWeight="700"
            letterSpacing="1.4"
          >
            {language === 'id'
              ? 'KORIDOR SIRKULASI UTAMA  2,00 m × 16,00 m (32 m²)'
              : 'MAIN CIRCULATION CORRIDOR  2.00 m × 16.00 m (32 m²)'}
          </text>

          {/* Individual Rooms with Crisp CAD Walls & Architectural Door Swings */}
          {CLINIC_ROOMS.map((room) => {
            const rx = PAD_LEFT + room.x * SCALE;
            const ry = PAD_TOP + room.z * SCALE;
            const rw = room.w * SCALE;
            const rd = room.d * SCALE;
            const isSelected = selectedObject?.id === room.id || guideStep?.rooms.some((id) => id === room.id);
            const doorCenterX = PAD_LEFT + room.door[0] * SCALE;
            const doorY = PAD_TOP + room.door[1] * SCALE;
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
                {/* Room Pastel Architectural Fill */}
                <rect
                  x={rx}
                  y={ry}
                  width={rw}
                  height={rd}
                  fill={zoneFill[room.zone]}
                  stroke={isSelected ? '#3d4ee8' : '#1E293B'}
                  strokeWidth={isSelected ? 3.2 : 2}
                />

                {/* Top Subtle Zone Color Accent Bar */}
                <rect
                  x={rx + 2}
                  y={ry + 2}
                  width={rw - 4}
                  height={4}
                  fill={zoneAccent[room.zone]}
                  opacity={0.75}
                />

                {/* Architectural Door Break + Leaf + Quarter-Circle Swing Arc */}
                <line
                  x1={hingeX}
                  y1={doorY}
                  x2={strikeX}
                  y2={doorY}
                  stroke={zoneFill[room.zone]}
                  strokeWidth="5"
                />
                <line
                  x1={hingeX}
                  y1={doorY}
                  x2={hingeX}
                  y2={leafEndY}
                  stroke="#0F172A"
                  strokeWidth="2.2"
                />
                <path
                  d={
                    swingsNorth
                      ? `M ${strikeX} ${doorY} A ${doorW} ${doorW} 0 0 0 ${hingeX} ${leafEndY}`
                      : `M ${strikeX} ${doorY} A ${doorW} ${doorW} 0 0 1 ${hingeX} ${leafEndY}`
                  }
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="1.2"
                  strokeDasharray="3 2.5"
                />

                {/* Room Title & Metric Dimensions */}
                <text
                  x={rx + rw / 2}
                  y={ry + rd / 2 - 7}
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize={room.w <= 2.1 ? '10.5' : '12'}
                  fontWeight="800"
                >
                  {room.shortName[language]}
                </text>
                <text
                  x={rx + rw / 2}
                  y={ry + rd / 2 + 10}
                  textAnchor="middle"
                  fill="#475569"
                  fontSize={room.w <= 2.1 ? '9' : '10'}
                  fontWeight="600"
                >
                  {room.w} m × {room.d} m
                </text>
                <text
                  x={rx + rw / 2}
                  y={ry + rd / 2 + 24}
                  textAnchor="middle"
                  fill={zoneAccent[room.zone]}
                  fontSize="9.5"
                  fontWeight="700"
                >
                  ({room.w * room.d} m²)
                </text>
              </g>
            );
          })}

          {/* Crisp Thick Exterior Perimeter Wall Frame */}
          <rect
            x={PAD_LEFT}
            y={PAD_TOP}
            width={widthPx}
            height={depthPx}
            fill="none"
            stroke="#0F172A"
            strokeWidth="4.2"
          />
          {/* Re-open Main Entrance on Perimeter Frame */}
          <line
            x1={PAD_LEFT + 2.15 * SCALE}
            y1={PAD_TOP}
            x2={PAD_LEFT + 3.85 * SCALE}
            y2={PAD_TOP}
            stroke="#EFF6FF"
            strokeWidth="5"
          />
          <line
            x1={PAD_LEFT + 2.15 * SCALE}
            y1={PAD_TOP}
            x2={PAD_LEFT + 3.85 * SCALE}
            y2={PAD_TOP}
            stroke="#025aab"
            strokeWidth="2.4"
            strokeDasharray="6 3"
          />

          {/* Major Fixed Clinical Equipment Markers (clean architectural symbols) */}
          {CLINIC_EQUIPMENT.filter((e) => e.position[0] <= 16).map((eq) => (
            <g key={eq.id}>
              <circle
                cx={PAD_LEFT + eq.position[0] * SCALE}
                cy={PAD_TOP + eq.position[2] * SCALE}
                r={5}
                fill="#025aab"
                stroke="#FFFFFF"
                strokeWidth={1.6}
              />
            </g>
          ))}

          {FIRE_EXTINGUISHERS.map((unit, index) => {
            const label = inspectExtinguisher(unit).title[language];
            const select = () => setSelectedObject(inspectExtinguisher(unit));
            return (
              <g key={unit.id} transform={`translate(${PAD_LEFT + unit.x * SCALE}, ${PAD_TOP + unit.z * SCALE})`}
                role="button" tabIndex={0} aria-label={label} className="cursor-pointer"
                onClick={select} onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); }
                }}>
                <title>{label}</title>
                <line y1="-5" y2="-19" stroke="#B91C1C" strokeWidth="2.5" />
                <circle r="8" fill="#B91C1C" stroke="#fff" strokeWidth="2" />
                <g transform={`translate(${index === 0 ? 18 : -18}, -30)`}>
                  <rect x="-30" y="-13" width="60" height="26" rx="5" fill="#B91C1C" stroke={selectedObject?.id === unit.id ? '#FBBF24' : '#fff'} strokeWidth="2" />
                  <text textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="12" fontWeight="800">APAR {index + 1}</text>
                </g>
              </g>
            );
          })}

          {/* === NORTH DIMENSION CHAIN (Overall + Individual Room Widths) === */}
          <line x1={PAD_LEFT} y1={PAD_TOP - 76} x2={PAD_LEFT + widthPx} y2={PAD_TOP - 76} stroke="#0F172A" strokeWidth="1.2" />
          <line x1={PAD_LEFT} y1={PAD_TOP - 82} x2={PAD_LEFT} y2={PAD_TOP - 70} stroke="#0F172A" strokeWidth="1.2" />
          <line x1={PAD_LEFT + widthPx} y1={PAD_TOP - 82} x2={PAD_LEFT + widthPx} y2={PAD_TOP - 70} stroke="#0F172A" strokeWidth="1.2" />
          <text x={PAD_LEFT + widthPx / 2} y={PAD_TOP - 83} textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="800">
            {formatMeter(16)}
          </text>

          {/* Individual North Room Width Ticks */}
          <line x1={PAD_LEFT} y1={PAD_TOP - 50} x2={PAD_LEFT + widthPx} y2={PAD_TOP - 50} stroke="#64748B" strokeWidth="1" />
          {northRooms.map((r) => {
            const x1 = PAD_LEFT + r.x * SCALE;
            const x2 = PAD_LEFT + (r.x + r.w) * SCALE;
            return (
              <g key={`dim-n-${r.id}`}>
                <line x1={x1} y1={PAD_TOP - 55} x2={x1} y2={PAD_TOP - 45} stroke="#64748B" strokeWidth="1" />
                <line x1={x2} y1={PAD_TOP - 55} x2={x2} y2={PAD_TOP - 45} stroke="#64748B" strokeWidth="1" />
                <text x={(x1 + x2) / 2} y={PAD_TOP - 55} textAnchor="middle" fill="#334155" fontSize="9.5" fontWeight="700">
                  {formatMeter(r.w)}
                </text>
              </g>
            );
          })}

          {/* === SOUTH DIMENSION CHAIN (Individual Room Widths) === */}
          <line x1={PAD_LEFT} y1={PAD_TOP + depthPx + 26} x2={PAD_LEFT + widthPx} y2={PAD_TOP + depthPx + 26} stroke="#64748B" strokeWidth="1" />
          {southRooms.map((r) => {
            const x1 = PAD_LEFT + r.x * SCALE;
            const x2 = PAD_LEFT + (r.x + r.w) * SCALE;
            return (
              <g key={`dim-s-${r.id}`}>
                <line x1={x1} y1={PAD_TOP + depthPx + 21} x2={x1} y2={PAD_TOP + depthPx + 31} stroke="#64748B" strokeWidth="1" />
                <line x1={x2} y1={PAD_TOP + depthPx + 21} x2={x2} y2={PAD_TOP + depthPx + 31} stroke="#64748B" strokeWidth="1" />
                <text x={(x1 + x2) / 2} y={PAD_TOP + depthPx + 42} textAnchor="middle" fill="#334155" fontSize="9.5" fontWeight="700">
                  {formatMeter(r.w)}
                </text>
              </g>
            );
          })}

          {/* === WEST VERTICAL DIMENSION CHAIN (Overall + Wing/Corridor Splits) === */}
          <line x1={PAD_LEFT - 66} y1={PAD_TOP} x2={PAD_LEFT - 66} y2={PAD_TOP + depthPx} stroke="#0F172A" strokeWidth="1.2" />
          <line x1={PAD_LEFT - 72} y1={PAD_TOP} x2={PAD_LEFT - 60} y2={PAD_TOP} stroke="#0F172A" strokeWidth="1.2" />
          <line x1={PAD_LEFT - 72} y1={PAD_TOP + depthPx} x2={PAD_LEFT - 60} y2={PAD_TOP + depthPx} stroke="#0F172A" strokeWidth="1.2" />
          <text
            x={PAD_LEFT - 78}
            y={PAD_TOP + depthPx / 2}
            textAnchor="middle"
            fill="#0F172A"
            fontSize="11.5"
            fontWeight="800"
            transform={`rotate(-90 ${PAD_LEFT - 78} ${PAD_TOP + depthPx / 2})`}
          >
            {formatMeter(10)}
          </text>

          {[
            { y1: 0, y2: 4, label: formatMeter(4) },
            { y1: 4, y2: 6, label: formatMeter(2) },
            { y1: 6, y2: 10, label: formatMeter(4) },
          ].map((seg, i) => {
            const py1 = PAD_TOP + seg.y1 * SCALE;
            const py2 = PAD_TOP + seg.y2 * SCALE;
            return (
              <g key={`dim-w-${i}`}>
                <line x1={PAD_LEFT - 32} y1={py1} x2={PAD_LEFT - 32} y2={py2} stroke="#64748B" strokeWidth="1" />
                <line x1={PAD_LEFT - 37} y1={py1} x2={PAD_LEFT - 27} y2={py1} stroke="#64748B" strokeWidth="1" />
                <line x1={PAD_LEFT - 37} y1={py2} x2={PAD_LEFT - 27} y2={py2} stroke="#64748B" strokeWidth="1" />
                <text
                  x={PAD_LEFT - 42}
                  y={(py1 + py2) / 2}
                  textAnchor="middle"
                  fill="#334155"
                  fontSize="9.5"
                  fontWeight="700"
                  transform={`rotate(-90 ${PAD_LEFT - 42} ${(py1 + py2) / 2})`}
                >
                  {seg.label}
                </text>
              </g>
            );
          })}

          {/* Graphic Scale Bar (Bottom-Right) */}
          <g transform={`translate(${PAD_LEFT + widthPx - 4 * SCALE}, ${PAD_TOP + depthPx + 58})`}>
            <rect x="0" y="0" width={SCALE} height="6" fill="#0F172A" />
            <rect x={SCALE} y="0" width={SCALE} height="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" />
            <rect x={2 * SCALE} y="0" width={SCALE} height="6" fill="#0F172A" />
            <rect x={3 * SCALE} y="0" width={SCALE} height="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" />
            <text x="0" y="18" fontSize="9" fill="#334155" fontWeight="700">0</text>
            <text x={2 * SCALE} y="18" textAnchor="middle" fontSize="9" fill="#334155" fontWeight="700">2 m</text>
            <text x={4 * SCALE} y="18" textAnchor="end" fontSize="9" fill="#334155" fontWeight="700">4 m</text>
          </g>
        </svg>

        {/* Architectural Legend & Zone Summary Footer */}
        <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-700">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm border border-[#025aab] bg-[#EFF6FF]" />
              {language === 'id' ? 'Zona Publik & HEPA' : 'Public & HEPA Zone'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm border border-[#3d4ee8] bg-[#EEF2FF]" />
              {language === 'id' ? 'Zona Klinis' : 'Clinical Zone'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm border border-slate-500 bg-[#F8FAFC]" />
              {language === 'id' ? 'Penunjang & Aksesibel' : 'Support and Accessibility'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-sm border border-[#D97706] bg-[#FEFCE8]" />
              {language === 'id' ? 'Workshop CE & Utilitas' : 'CE Workshop & Utility'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#025aab]" />
              {language === 'id' ? 'Titik Alat Medis Utama' : 'Major Medical Equipment'}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 font-semibold text-red-700">
            <span className="h-2.5 w-2.5 rounded-full bg-red-700" aria-hidden="true" />
            {language === 'id' ? 'APAR (2 titik)' : 'Fire extinguishers (2)'}
          </span>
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
