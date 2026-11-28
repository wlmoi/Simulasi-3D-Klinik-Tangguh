'use client';

import React from 'react';
import { BUILDING_DIMENSIONS, CLINIC_ROOMS, CLINIC_EQUIPMENT } from '@/data/clinicLayout';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { getPatientPositionsAtTime } from '@/engines/simulationEngine';
import type { SimulationResult, RoomSpec } from '@/types/clinic';

const SCALE = 48; // 1 meter = 48 SVG px
const PAD_X = 96;
const PAD_Y = 76;

export function FloorPlanView({ simResult }: { simResult: SimulationResult }) {
  const language = useSimulatorStore((s) => s.language);
  const selectedObject = useSimulatorStore((s) => s.selectedObject);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);
  const simTimeMin = useSimulatorStore((s) => s.simTimeMin);

  const patients = getPatientPositionsAtTime(simResult, simTimeMin);

  const zoneFill: Record<RoomSpec['zone'], string> = {
    public: '#163447',
    clinical: '#113A3B',
    resilience: '#0E4842',
    support: '#1E293B',
    utility: '#362B19',
  };

  const zoneStroke: Record<RoomSpec['zone'], string> = {
    public: '#38BDF8',
    clinical: '#14B8A6',
    resilience: '#2DD4BF',
    support: '#64748B',
    utility: '#F59E0B',
  };

  const widthPx = BUILDING_DIMENSIONS.width * SCALE;
  const depthPx = BUILDING_DIMENSIONS.depth * SCALE;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#0B1724] p-6 pb-20 overflow-auto">
      <div className="mb-3 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-teal-400 font-semibold">
          {language === 'id'
            ? 'Denah Ortografis Terpadu · 16,0 m × 10,0 m · 160 m² Konseptual'
            : 'Unified Orthographic Floor Plan · 16.0 m × 10.0 m · 160 m² Conceptual'}
        </p>
      </div>

      <svg
        viewBox={`0 0 ${widthPx + PAD_X * 2} ${depthPx + PAD_Y * 2}`}
        className="w-full max-w-5xl max-h-[72vh] rounded-lg border border-slate-700/80 bg-[#08121D] shadow-2xl"
      >
        {/* Architectural grid */}
        <defs>
          <pattern id="metricGrid" width={SCALE} height={SCALE} patternUnits="userSpaceOnUse">
            <path
              d={`M ${SCALE} 0 L 0 0 0 ${SCALE}`}
              fill="none"
              stroke="#1E293B"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect
          x={PAD_X}
          y={PAD_Y}
          width={widthPx}
          height={depthPx}
          fill="url(#metricGrid)"
        />

        {/* Central Corridor Circulation Path */}
        <rect
          x={PAD_X}
          y={PAD_Y + 4 * SCALE}
          width={widthPx}
          height={2 * SCALE}
          fill="#0F1F30"
          stroke="#334155"
          strokeDasharray="6 4"
        />
        <text
          x={PAD_X + widthPx / 2}
          y={PAD_Y + 5 * SCALE + 4}
          textAnchor="middle"
          fill="#94A3B8"
          fontSize="12"
          fontWeight="600"
          letterSpacing="2"
        >
          {language === 'id'
            ? 'KORIDOR SIRKULASI UTAMA · 2,0 m × 16,0 m (32 m²)'
            : 'MAIN CIRCULATION CORRIDOR · 2.0 m × 16.0 m (32 m²)'}
        </text>

        {/* Individual Rooms from shared spatial data model */}
        {CLINIC_ROOMS.map((room) => {
          const rx = PAD_X + room.x * SCALE;
          const ry = PAD_Y + room.z * SCALE;
          const rw = room.w * SCALE;
          const rd = room.d * SCALE;
          const isSelected = selectedObject?.id === room.id;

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
                    id: `${room.w} m × ${room.d} m · Kapasitas ${room.patientCapacity} pasien`,
                    en: `${room.w} m × ${room.d} m · Capacity ${room.patientCapacity} patients`,
                  },
                  summary: room.functionSummary,
                  details: [room.technicalDetails, room.regulationNote],
                  evidence: 'planning_assumption',
                })
              }
            >
              <rect
                x={rx + 2}
                y={ry + 2}
                width={rw - 4}
                height={rd - 4}
                fill={zoneFill[room.zone]}
                stroke={isSelected ? '#F8FAFC' : zoneStroke[room.zone]}
                strokeWidth={isSelected ? 3 : 1.6}
                rx={3}
              />
              <text
                x={rx + rw / 2}
                y={ry + rd / 2 - 6}
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize="12"
                fontWeight="700"
              >
                {room.shortName[language]}
              </text>
              <text
                x={rx + rw / 2}
                y={ry + rd / 2 + 12}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="10.5"
              >
                {room.w} m × {room.d} m ({room.w * room.d} m²)
              </text>

              {/* Door opening marker */}
              <line
                x1={PAD_X + (room.door[0] - room.doorWidth / 2) * SCALE}
                y1={PAD_Y + room.door[1] * SCALE}
                x2={PAD_X + (room.door[0] + room.doorWidth / 2) * SCALE}
                y2={PAD_Y + room.door[1] * SCALE}
                stroke="#F59E0B"
                strokeWidth="4"
              />
            </g>
          );
        })}

        {/* Equipment markers inside floor plan */}
        {CLINIC_EQUIPMENT.filter((e) => e.position[0] <= 16).map((eq) => (
          <circle
            key={eq.id}
            cx={PAD_X + eq.position[0] * SCALE}
            cy={PAD_Y + eq.position[2] * SCALE}
            r={5}
            fill="#2DD4BF"
            stroke="#0B1724"
            strokeWidth={1.5}
          />
        ))}

        {/* Live patient positions synced with discrete-event simulation */}
        {patients.map((pt) => (
          <circle
            key={`fp-pt-${pt.patientId}`}
            cx={PAD_X + pt.x * SCALE}
            cy={PAD_Y + pt.z * SCALE}
            r={5.5}
            fill={pt.isWaiting ? '#F59E0B' : pt.isRespiratory ? '#38BDF8' : '#60A5FA'}
            stroke="#FFFFFF"
            strokeWidth={1.2}
          />
        ))}

        {/* Outer Dimension Lines */}
        <line
          x1={PAD_X}
          y1={PAD_Y - 28}
          x2={PAD_X + widthPx}
          y2={PAD_Y - 28}
          stroke="#94A3B8"
          strokeWidth="1.2"
        />
        <text
          x={PAD_X + widthPx / 2}
          y={PAD_Y - 36}
          textAnchor="middle"
          fill="#E2E8F0"
          fontSize="12"
          fontWeight="600"
        >
          16,00 m
        </text>
        <line
          x1={PAD_X - 28}
          y1={PAD_Y}
          x2={PAD_X - 28}
          y2={PAD_Y + depthPx}
          stroke="#94A3B8"
          strokeWidth="1.2"
        />
        <text
          x={PAD_X - 42}
          y={PAD_Y + depthPx / 2}
          textAnchor="middle"
          fill="#E2E8F0"
          fontSize="12"
          fontWeight="600"
          transform={`rotate(-90 ${PAD_X - 42} ${PAD_Y + depthPx / 2})`}
        >
          10,00 m
        </text>
      </svg>
    </div>
  );
}
