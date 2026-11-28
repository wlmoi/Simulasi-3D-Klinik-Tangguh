'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import {
  BUILDING_DIMENSIONS,
  CLINIC_ROOMS,
  getRoomCenter,
} from '@/data/clinicLayout';
import type {
  RoomSpec,
  ViewingMode,
  EngineeringLayer,
  Language,
  InspectableObject,
  SimulationResult,
} from '@/types/clinic';

interface ClinicArchitectureProps {
  viewingMode: ViewingMode;
  activeEngineeringLayer: EngineeringLayer | null;
  language: Language;
  selectedId: string | null;
  onSelect: (obj: InspectableObject) => void;
  simResult: SimulationResult;
  powerAvailable: boolean;
  outdoorPm25: number;
}

const WALL_H = BUILDING_DIMENSIONS.wallHeight;
const WALL_T = BUILDING_DIMENSIONS.wallThickness;

const ZONE_COLORS: Record<string, string> = {
  public: '#38BDF8',
  clinical: '#0F766E',
  resilience: '#14B8A6',
  support: '#94A3B8',
  utility: '#F59E0B',
};

function WallSegment({
  position,
  size,
  color = '#F1F5F9',
  opacity = 1,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
  opacity?: number;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={0.82}
        metalness={0.04}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
}

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.2, 2.2, 8]} />
        <meshStandardMaterial color="#5C4033" roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.55, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.15, 1]} />
        <meshStandardMaterial color="#2D5A3D" roughness={0.88} />
      </mesh>
      <mesh position={[0.55, 2.15, 0.35]} castShadow>
        <dodecahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial color="#386B49" roughness={0.9} />
      </mesh>
      <mesh position={[-0.45, 2.2, -0.3]} castShadow>
        <dodecahedronGeometry args={[0.68, 1]} />
        <meshStandardMaterial color="#244B32" roughness={0.9} />
      </mesh>
    </group>
  );
}

function ExamBed({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Steel frame */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.78, 0.08, 1.85]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* Legs */}
      {[
        [-0.34, 0.18, -0.84],
        [0.34, 0.18, -0.84],
        [-0.34, 0.18, 0.84],
        [0.34, 0.18, 0.84],
      ].map((p, idx) => (
        <mesh key={idx} position={p as [number, number, number]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.36, 8]} />
          <meshStandardMaterial color="#64748B" roughness={0.4} metalness={0.7} />
        </mesh>
      ))}
      {/* Clinical mattress */}
      <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.74, 0.12, 1.8]} />
        <meshStandardMaterial color="#0F766E" roughness={0.75} />
      </mesh>
      {/* Pillow */}
      <mesh position={[0, 0.56, -0.68]} castShadow>
        <boxGeometry args={[0.56, 0.1, 0.34]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.85} />
      </mesh>
    </group>
  );
}

function DeskWithComputer({
  position,
  rotationY = 0,
  width = 1.35,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Tabletop */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.05, 0.65]} />
        <meshStandardMaterial color="#E2D5C3" roughness={0.65} />
      </mesh>
      {/* Side panels */}
      <mesh position={[-width / 2 + 0.05, 0.37, 0]} castShadow>
        <boxGeometry args={[0.06, 0.74, 0.6]} />
        <meshStandardMaterial color="#475569" roughness={0.6} />
      </mesh>
      <mesh position={[width / 2 - 0.05, 0.37, 0]} castShadow>
        <boxGeometry args={[0.06, 0.74, 0.6]} />
        <meshStandardMaterial color="#475569" roughness={0.6} />
      </mesh>
      {/* Monitor */}
      <mesh position={[0, 0.96, -0.14]} castShadow>
        <boxGeometry args={[0.48, 0.3, 0.04]} />
        <meshStandardMaterial color="#1E293B" roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.96, -0.115]}>
        <planeGeometry args={[0.44, 0.25]} />
        <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 0.79, -0.14]}>
        <cylinderGeometry args={[0.025, 0.05, 0.08, 8]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
    </group>
  );
}

function Chair({ position, rotationY = 0, color = '#334155' }: { position: [number, number, number]; rotationY?: number; color?: string }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.44, 0]} castShadow>
        <boxGeometry args={[0.44, 0.06, 0.44]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.72, -0.19]} castShadow>
        <boxGeometry args={[0.44, 0.5, 0.06]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.04, 0.44, 8]} />
        <meshStandardMaterial color="#64748B" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.04, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.5} />
      </mesh>
    </group>
  );
}

function ClinicalSink({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.55, 0.16, 0.42]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.25} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.42, -0.05]}>
        <boxGeometry args={[0.45, 0.74, 0.34]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.98, -0.14]}>
        <cylinderGeometry args={[0.018, 0.018, 0.18, 8]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

function AmbulanceVehicle({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Main body */}
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 1.45, 1.9]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.35} metalness={0.15} />
      </mesh>
      {/* Cab */}
      <mesh position={[-2.5, 0.88, 0]} castShadow>
        <boxGeometry args={[1.1, 1.1, 1.82]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.35} metalness={0.15} />
      </mesh>
      {/* Windshield */}
      <mesh position={[-2.92, 1.15, 0]}>
        <boxGeometry args={[0.3, 0.5, 1.62]} />
        <meshStandardMaterial color="#1E293B" roughness={0.15} metalness={0.6} />
      </mesh>
      {/* Clinical red stripe */}
      <mesh position={[0.1, 0.95, 0.96]}>
        <planeGeometry args={[4.1, 0.22]} />
        <meshStandardMaterial color="#DC2626" roughness={0.5} />
      </mesh>
      <mesh position={[0.1, 0.95, -0.96]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[4.1, 0.22]} />
        <meshStandardMaterial color="#DC2626" roughness={0.5} />
      </mesh>
      {/* Lightbar */}
      <mesh position={[-1.95, 1.86, 0]}>
        <boxGeometry args={[0.28, 0.14, 1.1]} />
        <meshStandardMaterial color="#DC2626" emissive="#EF4444" emissiveIntensity={0.45} />
      </mesh>
      {/* Wheels */}
      {[
        [-2.1, 0.34, 0.92],
        [-2.1, 0.34, -0.92],
        [1.35, 0.34, 0.92],
        [1.35, 0.34, -0.92],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.22, 16]} />
          <meshStandardMaterial color="#1E293B" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

export function ClinicArchitecture({
  viewingMode,
  activeEngineeringLayer,
  language,
  selectedId,
  onSelect,
  simResult,
  powerAvailable,
}: ClinicArchitectureProps) {
  const roofGroupRef = useRef<THREE.Group>(null);
  const interiorGroupRef = useRef<THREE.Group>(null);
  const wallGroupRef = useRef<THREE.Group>(null);

  const showRoof = viewingMode === 'exterior' || viewingMode === 'walkthrough' || viewingMode === 'exploded';
  const isExploded = viewingMode === 'exploded';
  const isCutaway = viewingMode === 'cutaway' || viewingMode === 'floorplan' || viewingMode === 'engineering';

  // Smoothly animate roof lift and exploded layer separation
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (roofGroupRef.current) {
      const targetY = isExploded ? 4.2 : showRoof ? 0 : 3.4;
      roofGroupRef.current.position.y = THREE.MathUtils.lerp(
        roofGroupRef.current.position.y,
        targetY,
        dt * 5.5
      );
      roofGroupRef.current.visible = showRoof || roofGroupRef.current.position.y < 3.1;
    }
    if (wallGroupRef.current) {
      const targetWallY = isExploded ? 1.5 : 0;
      wallGroupRef.current.position.y = THREE.MathUtils.lerp(
        wallGroupRef.current.position.y,
        targetWallY,
        dt * 5.5
      );
    }
    if (interiorGroupRef.current) {
      const targetIntY = isExploded ? 0.55 : 0;
      interiorGroupRef.current.position.y = THREE.MathUtils.lerp(
        interiorGroupRef.current.position.y,
        targetIntY,
        dt * 5.5
      );
    }
  });

  const handleRoomClick = (room: RoomSpec) => {
    const [cx, cz] = getRoomCenter(room);
    onSelect({
      kind: 'room',
      id: room.id,
      title: room.name,
      metricValue: `${room.w * room.d} m²`,
      metricLabel: {
        id: `${room.staffCapacity} Staf · ${room.patientCapacity} Kapasitas Pasien`,
        en: `${room.staffCapacity} Staff · ${room.patientCapacity} Patient Capacity`,
      },
      summary: room.functionSummary,
      details: [room.technicalDetails, room.regulationNote],
      evidence: room.isResilienceFeature ? 'planning_assumption' : 'planning_assumption',
      focusPosition: [cx, 1.2, cz],
    });
  };

  // Tropical roof geometry
  const roofShape = useMemo(() => {
    const s = new THREE.Shape();
    const halfD = BUILDING_DIMENSIONS.depth / 2 + 0.85;
    s.moveTo(-halfD, 0);
    s.lineTo(0, 1.95);
    s.lineTo(halfD, 0);
    s.closePath();
    return s;
  }, []);

  const wallHeightRender = isCutaway ? 1.65 : WALL_H;

  return (
    <group>
      {/* ===================== SITE GROUND & LANDSCAPING ===================== */}
      <group>
        {/* Main grass terrain */}
        <mesh position={[8, -0.08, 5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[56, 46]} />
          <meshStandardMaterial color="#4C6B49" roughness={0.96} />
        </mesh>

        {/* Access road along north front (Z = -7.5) */}
        <mesh position={[8, -0.04, -7.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[56, 5.2]} />
          <meshStandardMaterial color="#3B424C" roughness={0.9} />
        </mesh>
        {/* Road centerline */}
        <mesh position={[8, -0.03, -7.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[52, 0.14]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.8} />
        </mesh>

        {/* Concrete clinic apron, drop-off, and parking pad */}
        <mesh position={[8, -0.01, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[22, 5.4]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.88} />
        </mesh>

        {/* Ambulance transfer bay at South-West / East side */}
        <mesh position={[-4.5, -0.01, 5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[7.2, 13.5]} />
          <meshStandardMaterial color="#8A96A3" roughness={0.88} />
        </mesh>
        {/* Ambulance bay markings */}
        <mesh position={[-4.8, 0.0, 4.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.4, 2.8]} />
          <meshStandardMaterial color="#F59E0B" transparent opacity={0.22} />
        </mesh>
        <AmbulanceVehicle position={[-4.8, 0, 4.5]} />

        {/* Utility concrete service pad on East side */}
        <mesh position={[17.8, 0.01, 5.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[3.4, 9.6]} />
          <meshStandardMaterial color="#7C8794" roughness={0.9} />
        </mesh>

        {/* Perimeter drainage channels */}
        <mesh position={[8, 0.0, -0.35]} receiveShadow>
          <boxGeometry args={[17.2, 0.06, 0.25]} />
          <meshStandardMaterial color="#475569" roughness={0.9} />
        </mesh>
        <mesh position={[8, 0.0, 10.35]} receiveShadow>
          <boxGeometry args={[17.2, 0.06, 0.25]} />
          <meshStandardMaterial color="#475569" roughness={0.9} />
        </mesh>

        {/* Building concrete foundation slab */}
        <mesh position={[8, 0.1, 5]} castShadow receiveShadow>
          <boxGeometry args={[16.5, 0.2, 10.5]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.85} />
        </mesh>

        {/* Covered Entrance Porch & Accessible Pedestrian Ramp */}
        <mesh position={[3.0, 0.1, -1.1]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.2, 2.0]} />
          <meshStandardMaterial color="#DCE3EA" roughness={0.82} />
        </mesh>
        {/* Accessible Ramp */}
        <mesh position={[6.1, 0.06, -1.1]} rotation={[0, 0, -0.07]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.12, 1.3]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.85} />
        </mesh>
        {/* Ramp handrails */}
        <mesh position={[6.1, 0.65, -0.48]}>
          <boxGeometry args={[2.2, 0.04, 0.04]} />
          <meshStandardMaterial color="#0F766E" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[6.1, 0.65, -1.72]}>
          <boxGeometry args={[2.2, 0.04, 0.04]} />
          <meshStandardMaterial color="#0F766E" metalness={0.5} roughness={0.35} />
        </mesh>

        {/* Entrance Canopy Columns & Roof */}
        {[1.1, 4.9].map((xPos, idx) => (
          <mesh key={idx} position={[xPos, 1.65, -1.9]} castShadow>
            <boxGeometry args={[0.24, 3.0, 0.24]} />
            <meshStandardMaterial color="#0F766E" roughness={0.65} />
          </mesh>
        ))}
        <mesh position={[3.0, 3.12, -1.15]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 0.26, 2.4]} />
          <meshStandardMaterial color="#0F766E" roughness={0.55} />
        </mesh>
        {/* Subtle fascia clinic sign */}
        <mesh position={[3.0, 3.14, -2.37]}>
          <boxGeometry args={[3.4, 0.32, 0.06]} />
          <meshStandardMaterial color="#0B1724" roughness={0.4} />
        </mesh>

        {/* Motorcycle parking stalls */}
        {[10.5, 11.7, 12.9, 14.1].map((xPos, idx) => (
          <mesh key={idx} position={[xPos, 0.005, -2.6]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.85, 2.0]} />
            <meshStandardMaterial color="#E2E8F0" transparent opacity={0.35} />
          </mesh>
        ))}

        {/* Tropical vegetation */}
        <Tree position={[-8.8, 0, -2.5]} scale={1.15} />
        <Tree position={[-8.5, 0, 9.5]} scale={1.0} />
        <Tree position={[20.8, 0, -2.2]} scale={1.1} />
        <Tree position={[21.2, 0, 8.8]} scale={1.2} />
        <Tree position={[4.0, 0, 14.2]} scale={1.05} />
        <Tree position={[13.5, 0, 14.0]} scale={0.95} />
      </group>

      {/* ===================== FLOOR SLABS & CLICKABLE ROOM ZONES ===================== */}
      <group position={[0, 0.205, 0]}>
        {/* Central corridor floor */}
        <mesh position={[8, 0, 5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 2.0]} />
          <meshStandardMaterial color="#D8E2E0" roughness={0.72} />
        </mesh>

        {/* Individual clickable room floors */}
        {CLINIC_ROOMS.map((room) => {
          const [cx, cz] = getRoomCenter(room);
          const isSelected = selectedId === room.id;
          const isZoningMode = activeEngineeringLayer === 'zoning';
          const isConsultBottleneck =
            (room.id === 'consult1' || room.id === 'consult2') &&
            simResult.bottlenecks.roomConstrained;
          const isWaitOverloaded = room.id === 'wait' && simResult.maxQueueLength >= 4;

          const baseColor = isZoningMode
            ? ZONE_COLORS[room.zone]
            : isSelected
            ? '#5EEAD4'
            : isConsultBottleneck
            ? '#FDE68A'
            : room.floorColor;

          return (
            <group key={room.id}>
              <mesh
                position={[cx, 0.005, cz]}
                rotation={[-Math.PI / 2, 0, 0]}
                receiveShadow
                onClick={(e) => {
                  e.stopPropagation();
                  handleRoomClick(room);
                }}
              >
                <planeGeometry args={[room.w - 0.08, room.d - 0.08]} />
                <meshStandardMaterial
                  color={baseColor}
                  roughness={0.75}
                  emissive={isSelected ? '#0F766E' : isWaitOverloaded ? '#F59E0B' : '#000000'}
                  emissiveIntensity={isSelected ? 0.28 : isWaitOverloaded ? 0.1 : 0}
                />
              </mesh>

              {/* Compact room labels in cutaway / floorplan / engineering modes */}
              {(isCutaway || isExploded) && (
                <Html
                  position={[cx, 0.15, cz]}
                  center
                  distanceFactor={20}
                  style={{ pointerEvents: 'none' }}
                >
                  <div className="px-1.5 py-0.5 rounded bg-[#0B1724]/82 border border-slate-600/70 text-[10px] font-semibold text-slate-100 whitespace-nowrap shadow">
                    {room.shortName[language]} · {room.w * room.d} m²
                  </div>
                </Html>
              )}
            </group>
          );
        })}
      </group>

      {/* ===================== ARCHITECTURAL WALLS ===================== */}
      <group ref={wallGroupRef} position={[0, 0.2, 0]}>
        {/* Exterior North Wall (Z = 0) with main entrance opening at X = 2.2..3.8 */}
        <WallSegment position={[1.1, wallHeightRender / 2, 0]} size={[2.2, wallHeightRender, WALL_T]} />
        <WallSegment position={[9.9, wallHeightRender / 2, 0]} size={[12.2, wallHeightRender, WALL_T]} />
        {/* Teal exterior accent stripe */}
        <WallSegment position={[9.9, 0.35, -0.09]} size={[12.2, 0.55, 0.03]} color="#0F766E" />
        <WallSegment position={[1.1, 0.35, -0.09]} size={[2.2, 0.55, 0.03]} color="#0F766E" />

        {/* Exterior South Wall (Z = 10) */}
        <WallSegment position={[8.0, wallHeightRender / 2, 10]} size={[16.0, wallHeightRender, WALL_T]} />
        <WallSegment position={[8.0, 0.35, 10.09]} size={[16.0, 0.55, 0.03]} color="#0F766E" />

        {/* Exterior West Wall (X = 0) with ambulance side corridor door at Z = 4.4..5.6 */}
        <WallSegment position={[0, wallHeightRender / 2, 2.2]} size={[WALL_T, wallHeightRender, 4.4]} />
        <WallSegment position={[0, wallHeightRender / 2, 7.8]} size={[WALL_T, wallHeightRender, 4.4]} />

        {/* Exterior East Wall (X = 16) */}
        <WallSegment position={[16, wallHeightRender / 2, 5.0]} size={[WALL_T, wallHeightRender, 10.0]} />

        {/* Structural corner columns */}
        {[
          [0, 0],
          [6, 0],
          [13, 0],
          [16, 0],
          [0, 10],
          [7, 10],
          [11, 10],
          [16, 10],
        ].map(([cx, cz], idx) => (
          <WallSegment
            key={idx}
            position={[cx, wallHeightRender / 2, cz]}
            size={[0.26, wallHeightRender + 0.04, 0.26]}
            color="#E2E8F0"
          />
        ))}

        {/* Interior North Wing Partitions (Z = 0..4) */}
        <WallSegment position={[6.0, wallHeightRender / 2, 2.0]} size={[WALL_T, wallHeightRender, 4.0]} color="#F8FAFC" />
        <WallSegment position={[9.0, wallHeightRender / 2, 2.0]} size={[WALL_T, wallHeightRender, 4.0]} color="#F8FAFC" />
        <WallSegment position={[13.0, wallHeightRender / 2, 2.0]} size={[WALL_T, wallHeightRender, 4.0]} color="#F8FAFC" />
        {/* Divider between WC and Utility at Z = 2 */}
        <WallSegment position={[14.5, wallHeightRender / 2, 2.0]} size={[3.0, wallHeightRender, WALL_T]} color="#F8FAFC" />

        {/* North Corridor Wall (Z = 4) with proper door openings */}
        <WallSegment position={[1.15, wallHeightRender / 2, 4.0]} size={[2.3, wallHeightRender, WALL_T]} color="#F8FAFC" />
        <WallSegment position={[5.35, wallHeightRender / 2, 4.0]} size={[3.3, wallHeightRender, WALL_T]} color="#F8FAFC" />
        <WallSegment position={[9.25, wallHeightRender / 2, 4.0]} size={[2.5, wallHeightRender, WALL_T]} color="#F8FAFC" />
        <WallSegment position={[12.75, wallHeightRender / 2, 4.0]} size={[2.5, wallHeightRender, WALL_T]} color="#F8FAFC" />
        <WallSegment position={[15.5, wallHeightRender / 2, 4.0]} size={[1.0, wallHeightRender, WALL_T]} color="#F8FAFC" />

        {/* Interior South Wing Partitions (Z = 6..10) */}
        <WallSegment position={[3.5, wallHeightRender / 2, 8.0]} size={[WALL_T, wallHeightRender, 4.0]} color="#F8FAFC" />
        <WallSegment position={[7.0, wallHeightRender / 2, 8.0]} size={[WALL_T, wallHeightRender, 4.0]} color="#F8FAFC" />
        <WallSegment position={[11.0, wallHeightRender / 2, 8.0]} size={[WALL_T, wallHeightRender, 4.0]} color="#F8FAFC" />
        <WallSegment position={[13.5, wallHeightRender / 2, 8.0]} size={[WALL_T, wallHeightRender, 4.0]} color="#F8FAFC" />

        {/* South Corridor Wall (Z = 6) with proper door openings */}
        <WallSegment position={[0.6, wallHeightRender / 2, 6.0]} size={[1.2, wallHeightRender, WALL_T]} color="#F8FAFC" />
        <WallSegment position={[3.5, wallHeightRender / 2, 6.0]} size={[2.5, wallHeightRender, WALL_T]} color="#F8FAFC" />
        <WallSegment position={[7.1, wallHeightRender / 2, 6.0]} size={[2.6, wallHeightRender, WALL_T]} color="#F8FAFC" />
        <WallSegment position={[10.7, wallHeightRender / 2, 6.0]} size={[2.2, wallHeightRender, WALL_T]} color="#F8FAFC" />
        <WallSegment position={[13.5, wallHeightRender / 2, 6.0]} size={[1.6, wallHeightRender, WALL_T]} color="#F8FAFC" />
        <WallSegment position={[15.6, wallHeightRender / 2, 6.0]} size={[0.8, wallHeightRender, WALL_T]} color="#F8FAFC" />

        {/* Exterior Glass Windows with dark aluminum frames */}
        {[
          [7.5, 0],
          [11.0, 0],
          [1.75, 10],
          [5.25, 10],
          [9.0, 10],
        ].map(([wx, wz], idx) => (
          <group key={idx} position={[wx, Math.min(1.5, wallHeightRender - 0.3), wz]}>
            <mesh>
              <boxGeometry args={[1.5, 0.9, 0.2]} />
              <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.5} />
            </mesh>
            <mesh>
              <boxGeometry args={[1.38, 0.78, 0.22]} />
              <meshStandardMaterial
                color="#BAE6FD"
                roughness={0.12}
                metalness={0.35}
                transparent
                opacity={0.72}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* ===================== INTERIOR FURNITURE & EQUIPMENT ===================== */}
      <group ref={interiorGroupRef} position={[0, 0.2, 0]}>
        {/* Reception & Waiting Room */}
        <DeskWithComputer position={[4.5, 0, 1.0]} rotationY={Math.PI} width={1.9} />
        <Chair position={[4.5, 0, 0.45]} rotationY={0} color="#0F766E" />
        {/* Patient waiting benches */}
        {[1.1, 2.2].map((zPos, idx) => (
          <group key={idx} position={[1.8, 0, zPos]}>
            <mesh position={[0, 0.44, 0]} castShadow>
              <boxGeometry args={[2.3, 0.08, 0.45]} />
              <meshStandardMaterial color="#0F766E" roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.74, -0.18]} castShadow>
              <boxGeometry args={[2.3, 0.45, 0.06]} />
              <meshStandardMaterial color="#0F766E" roughness={0.65} />
            </mesh>
            <mesh position={[-0.95, 0.22, 0]}>
              <boxGeometry args={[0.08, 0.44, 0.4]} />
              <meshStandardMaterial color="#475569" metalness={0.6} />
            </mesh>
            <mesh position={[0.95, 0.22, 0]}>
              <boxGeometry args={[0.08, 0.44, 0.4]} />
              <meshStandardMaterial color="#475569" metalness={0.6} />
            </mesh>
          </group>
        ))}

        {/* Triage Room */}
        <DeskWithComputer position={[7.8, 0, 0.9]} rotationY={0} width={1.2} />
        <Chair position={[7.8, 0, 1.55]} rotationY={Math.PI} color="#0D9488" />
        <Chair position={[6.7, 0, 1.5]} rotationY={Math.PI / 2} color="#475569" />
        <ClinicalSink position={[8.65, 0, 2.8]} rotationY={-Math.PI / 2} />

        {/* Clean Air Room (Proposed Resilience Feature) */}
        {[9.8, 11.4].map((xPos, idx) => (
          <group key={idx} position={[xPos, 0, 1.4]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <boxGeometry args={[0.85, 0.14, 0.75]} />
              <meshStandardMaterial color="#14B8A6" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.75, -0.32]} castShadow>
              <boxGeometry args={[0.85, 0.55, 0.12]} />
              <meshStandardMaterial color="#0F766E" roughness={0.8} />
            </mesh>
          </group>
        ))}
        {/* HEPA Air Filtration Tower */}
        <group position={[12.3, 0, 0.7]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[0.55, 1.3, 0.48]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.72, 0.25]}>
            <planeGeometry args={[0.38, 0.65]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.18, 0.25]}>
            <circleGeometry args={[0.045, 12]} />
            <meshStandardMaterial
              color={powerAvailable ? '#10B981' : '#DC2626'}
              emissive={powerAvailable ? '#10B981' : '#DC2626'}
              emissiveIntensity={0.8}
            />
          </mesh>
        </group>

        {/* Consultation Room 1 */}
        <DeskWithComputer position={[1.1, 0, 7.2]} rotationY={Math.PI / 2} width={1.3} />
        <Chair position={[0.55, 0, 7.2]} rotationY={Math.PI / 2} color="#1E293B" />
        <Chair position={[1.75, 0, 7.2]} rotationY={-Math.PI / 2} color="#475569" />
        <ExamBed position={[2.6, 0, 8.7]} rotationY={0} />
        <ClinicalSink position={[0.35, 0, 9.2]} rotationY={Math.PI / 2} />

        {/* Consultation Room 2 */}
        <DeskWithComputer position={[4.6, 0, 7.2]} rotationY={Math.PI / 2} width={1.3} />
        <Chair position={[4.05, 0, 7.2]} rotationY={Math.PI / 2} color="#1E293B" />
        <Chair position={[5.25, 0, 7.2]} rotationY={-Math.PI / 2} color="#475569" />
        <ExamBed position={[6.1, 0, 8.7]} rotationY={0} />
        <ClinicalSink position={[3.85, 0, 9.2]} rotationY={Math.PI / 2} />

        {/* Treatment Room */}
        <ExamBed position={[8.6, 0, 8.3]} rotationY={Math.PI / 2} />
        {/* Medical Oxygen Cylinder */}
        <mesh position={[10.35, 0.65, 9.2]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 1.3, 14]} />
          <meshStandardMaterial color="#059669" roughness={0.35} metalness={0.4} />
        </mesh>
        {/* Emergency Trolley */}
        <mesh position={[10.3, 0.45, 7.4]} castShadow>
          <boxGeometry args={[0.65, 0.9, 0.5]} />
          <meshStandardMaterial color="#DC2626" roughness={0.4} />
        </mesh>
        <ClinicalSink position={[7.35, 0, 9.3]} rotationY={Math.PI / 2} />

        {/* Sterilization & Storage */}
        <mesh position={[12.25, 0.45, 9.3]} castShadow>
          <boxGeometry args={[1.9, 0.9, 0.65]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.4} metalness={0.5} />
        </mesh>
        {/* Tabletop Autoclave */}
        <mesh position={[12.55, 1.08, 9.25]} castShadow>
          <boxGeometry args={[0.58, 0.4, 0.52]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.25} metalness={0.7} />
        </mesh>

        {/* Staff & Lactation */}
        <mesh position={[15.5, 0.9, 8.6]} castShadow>
          <boxGeometry args={[0.5, 1.8, 1.6]} />
          <meshStandardMaterial color="#64748B" roughness={0.55} />
        </mesh>
        <Chair position={[14.3, 0, 8.9]} rotationY={Math.PI} color="#0F766E" />

        {/* Utility Room Electrical Panel */}
        <mesh position={[15.65, 1.2, 2.9]} castShadow>
          <boxGeometry args={[0.28, 1.1, 0.85]} />
          <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.4} />
        </mesh>

        {/* External Utility Yard Equipment (East Side X = 17.4) */}
        {/* Backup Generator Enclosure */}
        <group position={[17.4, 0, 3.0]}>
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.6, 1.1, 1.05]} />
            <meshStandardMaterial color="#D97706" roughness={0.5} metalness={0.35} />
          </mesh>
          <mesh position={[0, 1.15, 0.25]}>
            <cylinderGeometry args={[0.05, 0.05, 0.3, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
        </group>

        {/* Clean Water Storage Tank */}
        <group position={[17.4, 0, 6.2]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[1.35, 0.7, 1.35]} />
            <meshStandardMaterial color="#64748B" roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.45, 0]} castShadow>
            <cylinderGeometry args={[0.68, 0.68, 1.55, 18]} />
            <meshStandardMaterial color="#0284C7" roughness={0.35} />
          </mesh>
        </group>

        {/* Medical Waste B3 Shelter */}
        <group position={[17.3, 0, 8.8]}>
          <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 1.5, 1.3]} />
            <meshStandardMaterial color="#FEF08A" roughness={0.75} />
          </mesh>
          <mesh position={[0, 1.55, 0]} castShadow>
            <boxGeometry args={[1.65, 0.12, 1.55]} />
            <meshStandardMaterial color="#475569" roughness={0.6} />
          </mesh>
        </group>
      </group>

      {/* ===================== TROPICAL PITCHED ROOF ===================== */}
      <group ref={roofGroupRef} position={[0, 0, 0]}>
        {/* Pitched roof body extruded along X */}
        <mesh
          position={[-0.95, WALL_H + 0.18, 5.0]}
          rotation={[0, Math.PI / 2, 0]}
          castShadow
          receiveShadow
        >
          <extrudeGeometry
            args={[
              roofShape,
              { depth: BUILDING_DIMENSIONS.width + 1.9, bevelEnabled: false },
            ]}
          />
          <meshStandardMaterial color="#334155" roughness={0.65} metalness={0.25} />
        </mesh>
        {/* Ridge cap */}
        <mesh position={[8.0, WALL_H + 2.16, 5.0]} castShadow>
          <boxGeometry args={[BUILDING_DIMENSIONS.width + 2.0, 0.14, 0.28]} />
          <meshStandardMaterial color="#0F766E" roughness={0.5} />
        </mesh>
        {/* Rainwater gutters along North and South eaves */}
        <mesh position={[8.0, WALL_H + 0.12, -0.88]}>
          <boxGeometry args={[BUILDING_DIMENSIONS.width + 1.9, 0.12, 0.14]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[8.0, WALL_H + 0.12, 10.88]}>
          <boxGeometry args={[BUILDING_DIMENSIONS.width + 1.9, 0.12, 0.14]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}
