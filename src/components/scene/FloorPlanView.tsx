'use client';

import React, { useRef } from 'react';
import { Printer, Download } from 'lucide-react';
import { BUILDING_DIMENSIONS, CLINIC_ROOMS, CLINIC_EQUIPMENT } from '@/data/clinicLayout';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import type { SimulationResult, RoomSpec } from '@/types/clinic';

const SCALE = 46; // 1 meter = 46 SVG px
const PAD_LEFT = 104;
const PAD_RIGHT = 215; // Room for East vehicle access lane & crossing callout
const PAD_TOP = 114;
const PAD_BOTTOM = 178; // Room for South drop-off bay, ramp & vehicle arrows

export function FloorPlanView({ simResult }: { simResult: SimulationResult }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const language = useSimulatorStore((s) => s.language);
  const simParams = useSimulatorStore((s) => s.simParams);
  const selectedObject = useSimulatorStore((s) => s.selectedObject);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);

  const isSmokeAlert = simParams.outdoorPm25 > 60;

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
    link.download = 'denah-jalur-ganda-klinik-pratama-tangguh.svg';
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
      <div className="no-print w-full max-w-6xl flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="text-xs text-slate-600 font-medium">
          {language === 'id'
            ? `Denah Beranotasi Jalur Ganda Siap Cetak A4 Lanskap  Kapasitas Terlayani ${simResult.completed} Kunjungan per Hari`
            : `Print Ready Dual Path Annotated Floor Plan A4 Landscape  Served Capacity ${simResult.completed} Visits per Day`}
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

      {/* Printable Crisp White Architectural Sheet */}
      <div className="printable-floorplan-sheet w-full max-w-6xl rounded-xl border border-slate-300 bg-white shadow-xl p-4 sm:p-6">
        {/* Architectural Drawing Title Block */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-slate-900 pb-3 mb-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#025aab]">
              {language === 'id'
                ? 'DENAH ARSITEKTUR BERANOTASI  PEMISAHAN JALUR UMUM & AKSES TINDAKAN'
                : 'ANNOTATED ARCHITECTURAL PLAN  SEPARATED GENERAL & TREATMENT ACCESS'}
            </p>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5 leading-snug">
              Klinik Pratama Tangguh
            </h2>
            <p className="text-[11px] text-slate-600 mt-0.5">
              {language === 'id'
                ? 'Klinik Rawat Jalan dengan Penanganan Awal dan Koordinasi Rujukan  Revisi Tanpa Menggeser Ruang Eksisting (16,00 m × 10,00 m)'
                : 'Outpatient Primary Clinic with Initial Care and Referral Coordination  Zero Room Shift Revision (16.00 m × 10.00 m)'}
            </p>
          </div>
          <div className="flex items-center gap-3 text-right">
            <div className="border border-slate-300 rounded px-2.5 py-1.5 bg-slate-50">
              <div className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold">
                {language === 'id' ? 'Jejak Bangunan' : 'Footprint'}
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

        {/* Crisp Vector CAD Dual-Path Floor Plan SVG */}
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
            <marker id="arrowBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#025aab" />
            </marker>
            <marker id="arrowOrange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#EA580C" />
            </marker>
            <marker id="arrowVehicle" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#C2410C" />
            </marker>
          </defs>

          {/* 1m × 1m Metric Grid inside Building Envelope */}
          <rect x={PAD_LEFT} y={PAD_TOP} width={widthPx} height={depthPx} fill="url(#printMetricGrid)" />

          {/* === NORTH FRONT VERANDA (PEDESTRIAN GENERAL ARRIVAL) === */}
          <rect
            x={px(0)}
            y={py(0) - 34}
            width={10 * SCALE}
            height={34}
            fill="#EFF6FF"
            stroke="#93C5FD"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <text x={px(7.45)} y={py(0) - 14} textAnchor="middle" fill="#1E40AF" fontSize="8.2" fontWeight="700">
            {language === 'id' ? 'TERAS DEPAN & PEJALAN KAKI' : 'FRONT VERANDA & PEDESTRIANS'}
          </text>

          {/* === EAST PERIMETER VEHICLE ACCESS DRIVE (SEPARATED FROM FRONT QUEUE) === */}
          <rect
            x={px(16) + 52}
            y={py(0) - 42}
            width={96}
            height={depthPx + 148}
            rx={6}
            fill="#FFF7ED"
            stroke="#FDBA74"
            strokeWidth="1.3"
            strokeDasharray="6 4"
          />
          <text
            x={px(16) + 100}
            y={py(4.8)}
            textAnchor="middle"
            fill="#9A3412"
            fontSize="9"
            fontWeight="700"
            transform={`rotate(90 ${px(16) + 100} ${py(4.8)})`}
          >
            {language === 'id' ? 'JALUR KENDARAAN PENGANTAR & RUJUKAN MITRA' : 'PARTNER & DROP OFF VEHICLE ACCESS LANE'}
          </text>

          {/* Vehicle Arrival & Exit Arrows along East Lane */}
          <line x1={px(16) + 84} y1={py(0) - 30} x2={px(16) + 84} y2={py(10) + 86} stroke="#C2410C" strokeWidth="2.4" markerEnd="url(#arrowVehicle)" />
          <line x1={px(16) + 118} y1={py(10) + 86} x2={px(16) + 118} y2={py(0) - 30} stroke="#C2410C" strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#arrowVehicle)" />
          <text x={px(16) + 74} y={py(1.4)} textAnchor="end" fill="#C2410C" fontSize="8.5" fontWeight="800">MASUK</text>
          <text x={px(16) + 128} y={py(1.4)} textAnchor="start" fill="#C2410C" fontSize="8.5" fontWeight="800">KELUAR</text>

          {/* Marked Vehicle-Pedestrian Crossing Point (Titik Perpotongan) */}
          <rect x={px(16) + 56} y={py(0) - 36} width={88} height={20} fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" rx={3} />
          <text x={px(16) + 100} y={py(0) - 23} textAnchor="middle" fill="#92400E" fontSize="8" fontWeight="800">
            {language === 'id' ? 'TITIK PERPOTONGAN' : 'CROSSING POINT'}
          </text>
          <text x={px(16) + 100} y={py(0) - 6} textAnchor="middle" fill="#92400E" fontSize="7.5" fontWeight="600">
            {language === 'id' ? 'Zebra Cross & Petugas' : 'Zebra Cross & Marshal'}
          </text>

          {/* === SOUTH TITIK TURUN PASIEN (DROP-OFF BAY) & STEP-FREE RAMP === */}
          <rect
            x={px(7.0)}
            y={py(10) + 64}
            width={6.6 * SCALE}
            height={52}
            rx={6}
            fill="#FFF7ED"
            stroke="#EA580C"
            strokeWidth="2"
          />
          <text x={px(10.3)} y={py(10) + 85} textAnchor="middle" fill="#9A3412" fontSize="10" fontWeight="800">
            {language === 'id' ? 'TITIK TURUN PASIEN' : 'PATIENT DROP OFF BAY'}
          </text>
          <text x={px(10.3)} y={py(10) + 100} textAnchor="middle" fill="#C2410C" fontSize="8.5" fontWeight="600">
            {language === 'id' ? 'Kendaraan Pengantar & Rujukan Mitra (Bukan Armada Klinik)' : 'Accompanying & Partner Referral Vehicles (Non Clinic Fleet)'}
          </text>

          {/* Connecting Driveway Curve from East Lane to South Drop-Off Bay */}
          <path
            d={`M ${px(16) + 84} ${py(10) + 90} L ${px(13.6) + 4} ${py(10) + 90}`}
            fill="none"
            stroke="#C2410C"
            strokeWidth="2.4"
            markerEnd="url(#arrowVehicle)"
          />

          {/* Step-Free Wheelchair & Stretcher Ramp (Drop-Off Bay -> Akses Tindakan dan Rujukan) */}
          <rect
            x={px(9.1)}
            y={py(10) + 2}
            width={2.0 * SCALE}
            height={62}
            fill="#FFEDD5"
            stroke="#EA580C"
            strokeWidth="1.5"
          />
          <text x={px(8.95)} y={py(10) + 26} textAnchor="end" fill="#9A3412" fontSize="8.5" fontWeight="700">
            {language === 'id' ? 'Ramp Bebas Tangga' : 'Step Free Ramp'}
          </text>
          <text x={px(8.95)} y={py(10) + 39} textAnchor="end" fill="#C2410C" fontSize="7.8" fontWeight="600">
            {language === 'id' ? 'Kursi Roda & Brankar' : 'Wheelchair & Stretcher'}
          </text>
          <text x={px(8.95)} y={py(10) + 51} textAnchor="end" fill="#B45309" fontSize="7.5" fontWeight="600">
            {language === 'id' ? '(Kemiringan perlu verifikasi)' : '(Slope requires verification)'}
          </text>

          {/* === CENTRAL CIRCULATION CORRIDOR === */}
          <rect x={PAD_LEFT} y={py(4)} width={widthPx} height={2 * SCALE} fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
          <text x={PAD_LEFT + widthPx / 2} y={py(5) + 4} textAnchor="middle" fill="#64748B" fontSize="9.5" fontWeight="700" letterSpacing="1.2">
            {language === 'id' ? 'KORIDOR SIRKULASI UTAMA  2,00 m × 16,00 m (32 m²)' : 'MAIN CIRCULATION CORRIDOR  2.00 m × 16.00 m (32 m²)'}
          </text>

          {/* Hall-End APAR (Fire Extinguishers) - Unobstructed */}
          {[
            { x: 0.35, label: 'APAR 1' },
            { x: 15.65, label: 'APAR 2' },
          ].map((apar) => (
            <g key={apar.label}>
              <circle cx={px(apar.x)} cy={py(5)} r={7} fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
              <text x={px(apar.x)} y={py(5) + 17} textAnchor="middle" fill="#991B1B" fontSize="7.5" fontWeight="800">
                {apar.label}
              </text>
            </g>
          ))}

          {/* === INDIVIDUAL ROOMS WITH CRISP CAD WALLS & DOOR SWINGS === */}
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
                  stroke={isSelected ? '#3d4ee8' : isTreat ? '#EA580C' : '#1E293B'}
                  strokeWidth={isSelected ? 3.2 : isTreat ? 2.4 : 1.9}
                />
                <rect x={rx + 2} y={ry + 2} width={rw - 4} height={4} fill={isTreat ? '#EA580C' : zoneAccent[room.zone]} opacity={0.8} />

                {/* Corridor Door Opening & Swing Arc */}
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

                {/* Room Title & Area */}
                <text x={rx + rw / 2} y={ry + rd / 2 - 12} textAnchor="middle" fill="#0F172A" fontSize={room.w <= 2.1 ? '9.5' : '11'} fontWeight="800">
                  {room.shortName[language]}
                </text>
                <text x={rx + rw / 2} y={ry + rd / 2 + 3} textAnchor="middle" fill="#475569" fontSize="9" fontWeight="600">
                  {room.w} m × {room.d} m ({room.w * room.d} m²)
                </text>
              </g>
            );
          })}

          {/* Crisp Thick Exterior Perimeter Wall Frame */}
          <rect x={PAD_LEFT} y={PAD_TOP} width={widthPx} height={depthPx} fill="none" stroke="#0F172A" strokeWidth="4" />

          {/* === DOOR 1: MAIN GENERAL ENTRANCE (NORTH WALL x = 3.0, BLUE) === */}
          <line x1={px(2.15)} y1={py(0)} x2={px(3.85)} y2={py(0)} stroke="#EFF6FF" strokeWidth="5.5" />
          <line x1={px(2.15)} y1={py(0)} x2={px(3.85)} y2={py(0)} stroke="#025aab" strokeWidth="2.8" strokeDasharray="6 3" />
          <text x={px(3.0)} y={py(0) - 18} textAnchor="middle" fill="#025aab" fontSize="9.5" fontWeight="800">
            {language === 'id' ? 'PINTU MASUK UTAMA (JALUR UMUM)' : 'MAIN ENTRANCE (GENERAL PATH)'}
          </text>

          {/* === DOOR 2: NEW EXTERIOR "AKSES TINDAKAN DAN RUJUKAN" (SOUTH WALL x = 10.1, ORANGE) === */}
          <line x1={px(9.5)} y1={py(10)} x2={px(10.7)} y2={py(10)} stroke="#FFF7ED" strokeWidth="6" />
          <line x1={px(9.5)} y1={py(10)} x2={px(9.5)} y2={py(10) - 1.15 * SCALE} stroke="#EA580C" strokeWidth="2.6" />
          <path
            d={`M ${px(10.7)} ${py(10)} A ${1.2 * SCALE} ${1.2 * SCALE} 0 0 0 ${px(9.5)} ${py(10) - 1.2 * SCALE}`}
            fill="none"
            stroke="#EA580C"
            strokeWidth="1.4"
            strokeDasharray="3 2"
          />
          <rect x={px(10.85)} y={py(10) + 10} width={154} height={36} rx={4} fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.3" />
          <text x={px(10.85) + 77} y={py(10) + 24} textAnchor="middle" fill="#9A3412" fontSize="8.5" fontWeight="800">
            AKSES TINDAKAN DAN RUJUKAN
          </text>
          <text x={px(10.85) + 77} y={py(10) + 37} textAnchor="middle" fill="#C2410C" fontSize="7.5" fontWeight="600">
            {isSmokeAlert
              ? language === 'id' ? 'Siaga Asap: Dibuka saat perlu' : 'Smoke Alert: Open on demand'
              : language === 'id' ? 'Lebar & ruang belok: verifikasi' : 'Width & turning: verify'}
          </text>

          {/* === BOLD DUAL-COLOR PATHWAY ARROWS === */}
          {/* BLUE: Jalur Umum (Pintu Utama -> Pendaftaran -> Ruang Tunggu -> Koridor -> Triase -> Poli Umum & Poli Gigi) */}
          <path
            d={`M ${px(3.0)} ${py(0) - 12} L ${px(3.0)} ${py(1.25)} L ${px(5.9)} ${py(1.45)}`}
            fill="none"
            stroke="#025aab"
            strokeWidth="3.2"
            markerEnd="url(#arrowBlue)"
          />
          <path
            d={`M ${px(4.25)} ${py(2.8)} L ${px(4.25)} ${py(4.72)} L ${px(12.0)} ${py(4.72)} L ${px(12.0)} ${py(3.15)}`}
            fill="none"
            stroke="#025aab"
            strokeWidth="3.2"
            markerEnd="url(#arrowBlue)"
          />
          <path
            d={`M ${px(4.25)} ${py(4.72)} L ${px(1.75)} ${py(4.72)} L ${px(1.75)} ${py(6.65)}`}
            fill="none"
            stroke="#025aab"
            strokeWidth="2.8"
            markerEnd="url(#arrowBlue)"
          />
          <path
            d={`M ${px(5.25)} ${py(4.72)} L ${px(5.25)} ${py(6.65)}`}
            fill="none"
            stroke="#025aab"
            strokeWidth="2.8"
            markerEnd="url(#arrowBlue)"
          />

          {/* ORANGE: Jalur Tindakan (Titik Turun Pasien -> Ramp Bebas Tangga -> Akses Tindakan dan Rujukan -> Ruang Tindakan -> Akses Internal Triase) */}
          <path
            d={`M ${px(10.1)} ${py(10) + 64} L ${px(10.1)} ${py(10) - 6} L ${px(9.75)} ${py(8.5)}`}
            fill="none"
            stroke="#EA580C"
            strokeWidth="3.6"
            markerEnd="url(#arrowOrange)"
          />
          {/* Internal Staff/Patient Connection: Ruang Tindakan <-> Ruang Triase via Corridor */}
          <path
            d={`M ${px(9.0)} ${py(6.5)} L ${px(9.0)} ${py(5.35)} L ${px(12.0)} ${py(5.35)} L ${px(12.0)} ${py(4.2)}`}
            fill="none"
            stroke="#EA580C"
            strokeWidth="2.4"
            strokeDasharray="5 3"
            markerEnd="url(#arrowOrange)"
          />

          {/* Major Fixed Clinical Equipment Markers */}
          {CLINIC_EQUIPMENT.filter((e) => e.position[0] <= 16).map((eq) => (
            <circle
              key={eq.id}
              cx={px(eq.position[0])}
              cy={py(eq.position[2])}
              r={4.2}
              fill="#3d4ee8"
              stroke="#FFFFFF"
              strokeWidth={1.4}
            />
          ))}

          {/* === NORTH DIMENSION CHAIN === */}
          <line x1={PAD_LEFT} y1={PAD_TOP - 76} x2={PAD_LEFT + widthPx} y2={PAD_TOP - 76} stroke="#0F172A" strokeWidth="1.2" />
          <line x1={PAD_LEFT} y1={PAD_TOP - 82} x2={PAD_LEFT} y2={PAD_TOP - 70} stroke="#0F172A" strokeWidth="1.2" />
          <line x1={PAD_LEFT + widthPx} y1={PAD_TOP - 82} x2={PAD_LEFT + widthPx} y2={PAD_TOP - 70} stroke="#0F172A" strokeWidth="1.2" />
          <text x={PAD_LEFT + widthPx / 2} y={PAD_TOP - 83} textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="800">
            {formatMeter(16)}
          </text>
          <line x1={PAD_LEFT} y1={PAD_TOP - 52} x2={PAD_LEFT + widthPx} y2={PAD_TOP - 52} stroke="#64748B" strokeWidth="1" />
          {northRooms.map((r) => (
            <g key={`dim-n-${r.id}`}>
              <line x1={px(r.x)} y1={PAD_TOP - 57} x2={px(r.x)} y2={PAD_TOP - 47} stroke="#64748B" strokeWidth="1" />
              <line x1={px(r.x + r.w)} y1={PAD_TOP - 57} x2={px(r.x + r.w)} y2={PAD_TOP - 47} stroke="#64748B" strokeWidth="1" />
              <text x={(px(r.x) + px(r.x + r.w)) / 2} y={PAD_TOP - 57} textAnchor="middle" fill="#334155" fontSize="9" fontWeight="700">
                {formatMeter(r.w)}
              </text>
            </g>
          ))}

          {/* === WEST VERTICAL DIMENSION CHAIN === */}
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

          {/* === SOUTH ROOM WIDTH DIMENSION LABELS (UNDER WEST ROOMS) === */}
          {southRooms.slice(0, 2).map((r) => (
            <text key={`dim-s-${r.id}`} x={(px(r.x) + px(r.x + r.w)) / 2} y={py(10) + 18} textAnchor="middle" fill="#475569" fontSize="8.5" fontWeight="700">
              {formatMeter(r.w)}
            </text>
          ))}

          {/* Graphic Scale Bar (Bottom-Left) */}
          <g transform={`translate(${PAD_LEFT}, ${py(10) + 134})`}>
            <rect x="0" y="0" width={SCALE} height="6" fill="#0F172A" />
            <rect x={SCALE} y="0" width={SCALE} height="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" />
            <rect x={2 * SCALE} y="0" width={SCALE} height="6" fill="#0F172A" />
            <rect x={3 * SCALE} y="0" width={SCALE} height="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" />
            <text x="0" y="18" fontSize="8.5" fill="#334155" fontWeight="700">0</text>
            <text x={2 * SCALE} y="18" textAnchor="middle" fontSize="8.5" fill="#334155" fontWeight="700">2 m</text>
            <text x={4 * SCALE} y="18" textAnchor="end" fontSize="8.5" fill="#334155" fontWeight="700">4 m</text>
          </g>
        </svg>

        {/* Dual-Path Legend & Mandatory Working-Drawing Verification Notes */}
        <div className="mt-3 pt-3 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] text-slate-700">
          <div className="space-y-1.5">
            <div className="font-bold text-slate-900 uppercase text-[10px] tracking-wider">
              {language === 'id' ? 'Legenda Jalur dan Zona' : 'Pathway and Zone Legend'}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#025aab]">
                <span className="w-5 h-1 bg-[#025aab] rounded" />
                {language === 'id' ? 'Jalur Umum (Pintu Utama ke Pendaftaran, Tunggu, Triase, Poli)' : 'General Pathway (Main Door to Reception, Waiting, Triage, Clinics)'}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#EA580C]">
                <span className="w-5 h-1 bg-[#EA580C] rounded" />
                {language === 'id' ? 'Jalur Tindakan (Titik Turun ke Pintu Akses Tindakan dan Rujukan)' : 'Treatment Pathway (Drop Off to Treatment and Referral Access)'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
                {language === 'id' ? 'APAR Ujung Koridor (Bebas Hambatan)' : 'Corridor End Fire Extinguishers'}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-amber-300 bg-amber-50/70 px-3 py-2 text-[10.5px] text-amber-950 space-y-0.5">
            <div className="font-extrabold uppercase tracking-wider text-[9.5px] text-amber-800">
              {language === 'id' ? 'Dimensi & Ketentuan Perlu Diverifikasi pada Gambar Kerja' : 'Dimensions & Provisions Requiring Working Drawing Verification'}
            </div>
            <p>
              {language === 'id'
                ? 'Lebar pintu Akses Tindakan dan Rujukan, ruang belok brankar dan kursi roda di dalam ruang tindakan, serta kemiringan ramp bebas tangga belum terukur definitif dan wajib diverifikasi pada gambar kerja. Pintu luar ditutup pada mode siaga asap dan dibuka hanya saat pasien melintas dengan arahan petugas.'
                : 'Door clear width for Treatment and Referral Access, stretcher and wheelchair turning radius, and step free ramp slope are conceptual and must be verified on working drawings. Exterior door stays closed during smoke alert and opens only on demand under staff direction.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
