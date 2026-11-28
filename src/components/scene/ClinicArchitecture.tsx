'use client';

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { BUILDING_DIMENSIONS, CLINIC_ROOMS } from '@/data/clinicLayout';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import type { RoomSpec } from '@/types/clinic';

export function ClinicArchitecture({ roomConstrained }: { roomConstrained: boolean }) {
  const viewingMode = useSimulatorStore((s) => s.viewingMode);
  const selectedObject = useSimulatorStore((s) => s.selectedObject);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);
  const activeEngineeringLayer = useSimulatorStore((s) => s.activeEngineeringLayer);

  const roofGroupRef = useRef<THREE.Group>(null);
  const wallsGroupRef = useRef<THREE.Group>(null);

  const isExterior = viewingMode === 'exterior';
  const isExploded = viewingMode === 'exploded';
  const isEngineering = viewingMode === 'engineering';
  const showZoning = activeEngineeringLayer === 'zoning';

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (roofGroupRef.current) {
      const targetRoofY = isExterior ? 0 : isExploded ? 3.5 : 8.5;
      roofGroupRef.current.position.y = THREE.MathUtils.lerp(
        roofGroupRef.current.position.y,
        targetRoofY,
        dt * 4.5
      );
      roofGroupRef.current.visible = isExterior || isExploded || roofGroupRef.current.position.y < 7.8;
    }
    if (wallsGroupRef.current) {
      const targetWallY = isExploded ? 1.25 : 0;
      wallsGroupRef.current.position.y = THREE.MathUtils.lerp(
        wallsGroupRef.current.position.y,
        targetWallY,
        dt * 4.5
      );
    }
  });

  const wallHeight = isExterior || viewingMode === 'walkthrough' ? BUILDING_DIMENSIONS.wallHeight : 2.35;
  const wallOpacity = isEngineering ? 0.24 : 1;
  const wallTransparent = isEngineering;

  const zoneColors: Record<RoomSpec['zone'], string> = {
    public: '#BAE6FD',
    clinical: '#99F6E4',
    resilience: '#5EEAD4',
    support: '#CBD5E1',
    utility: '#FDE68A',
  };

  return (
    <group>
      {/* Tropical Rural Site Ground & Landscaping */}
      <mesh position={[8, -0.06, 5]} receiveShadow>
        <boxGeometry args={[48, 0.12, 38]} />
        <meshStandardMaterial color="#4D6B4A" roughness={0.95} />
      </mesh>

      {/* Concrete Site Paving, Drop-off Driveway & Parking */}
      <mesh position={[8, 0.01, -3.5]} receiveShadow>
        <boxGeometry args={[24, 0.06, 7.2]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.88} />
      </mesh>
      {/* Ambulance Transfer Apron (South-East side) */}
      <mesh position={[9.2, 0.01, 13.0]} receiveShadow>
        <boxGeometry args={[10, 0.06, 5.2]} />
        <meshStandardMaterial color="#8795A6" roughness={0.88} />
      </mesh>
      {/* Utility Service Apron (East side) */}
      <mesh position={[17.6, 0.01, 5.2]} receiveShadow>
        <boxGeometry args={[3.4, 0.06, 10.6]} />
        <meshStandardMaterial color="#8B96A3" roughness={0.9} />
      </mesh>

      {/* Perimeter Stormwater Drainage Channels */}
      <mesh position={[8, 0.02, -0.45]} receiveShadow>
        <boxGeometry args={[17.2, 0.04, 0.3]} />
        <meshStandardMaterial color="#475569" roughness={0.95} />
      </mesh>
      <mesh position={[8, 0.02, 10.45]} receiveShadow>
        <boxGeometry args={[17.2, 0.04, 0.3]} />
        <meshStandardMaterial color="#475569" roughness={0.95} />
      </mesh>

      {/* Parking Bay Markings */}
      {[-1.5, 0.8, 3.1, 12.2, 14.4].map((px, idx) => (
        <mesh key={`park-${idx}`} position={[px, 0.045, -5.2]} receiveShadow>
          <boxGeometry args={[0.1, 0.01, 2.8]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
        </mesh>
      ))}

      {/* Main Foundation Plinth (16 m x 10 m) */}
      <mesh position={[8, 0.12, 5]} receiveShadow castShadow>
        <boxGeometry args={[16.3, 0.24, 10.3]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.82} />
      </mesh>

      {/* Covered Entrance Porch & Accessible Pedestrian Ramp (North Front) */}
      <mesh position={[3.0, 0.12, -1.25]} receiveShadow castShadow>
        <boxGeometry args={[5.4, 0.24, 2.5]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.8} />
      </mesh>
      {/* Accessible Ramp with Clinical Teal Handrails */}
      <mesh position={[-1.0, 0.06, -1.25]} rotation={[0, 0, 0.06]} receiveShadow castShadow>
        <boxGeometry args={[2.9, 0.12, 1.4]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.85} />
      </mesh>
      <mesh position={[-1.0, 0.58, -1.9]} castShadow>
        <boxGeometry args={[2.8, 0.05, 0.05]} />
        <meshStandardMaterial color="#0F766E" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[-1.0, 0.58, -0.6]} castShadow>
        <boxGeometry args={[2.8, 0.05, 0.05]} />
        <meshStandardMaterial color="#0F766E" metalness={0.4} roughness={0.4} />
      </mesh>

      {/* Entrance Structural Columns */}
      {[0.6, 5.4].map((cx, i) => (
        <mesh key={`col-${i}`} position={[cx, 1.65, -2.2]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 3.0, 0.24]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.65} />
        </mesh>
      ))}
      {/* Porch Canopy Fascia with Clinical Teal Accent */}
      <mesh position={[3.0, 3.15, -1.3]} castShadow>
        <boxGeometry args={[5.8, 0.28, 2.7]} />
        <meshStandardMaterial color="#0F766E" roughness={0.5} />
      </mesh>

      {/* Central Circulation Corridor Floor (32 m2) */}
      <mesh position={[8, 0.25, 5.0]} receiveShadow>
        <boxGeometry args={[15.9, 0.02, 2.0]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.65} />
      </mesh>

      {/* Interactive Room Floor Slabs from Shared Spatial Model */}
      {CLINIC_ROOMS.map((room) => {
        const isSelected = selectedObject?.id === room.id;
        const isConsultBlocked =
          roomConstrained && (room.id === 'consult1' || room.id === 'consult2');
        const floorColor = isSelected
          ? '#99F6E4'
          : isConsultBlocked
          ? '#FDE68A'
          : showZoning
          ? zoneColors[room.zone]
          : room.floorColor;

        return (
          <mesh
            key={room.id}
            position={[room.x + room.w / 2, 0.255, room.z + room.d / 2]}
            receiveShadow
            onClick={(e) => {
              e.stopPropagation();
              setSelectedObject({
                kind: 'room',
                id: room.id,
                title: room.name,
                metricValue: `${room.w * room.d} m²`,
                metricLabel: {
                  id: `${room.w} m × ${room.d} m · ${room.staffCapacity} staf · ${room.patientCapacity} pasien`,
                  en: `${room.w} m × ${room.d} m · ${room.staffCapacity} staff · ${room.patientCapacity} patients`,
                },
                summary: room.functionSummary,
                details: [room.technicalDetails, room.regulationNote],
                evidence: 'planning_assumption',
                focusPosition: [room.x + room.w / 2, 1.0, room.z + room.d / 2],
              });
            }}
          >
            <boxGeometry args={[room.w - 0.16, 0.03, room.d - 0.16]} />
            <meshStandardMaterial color={floorColor} roughness={0.72} />
          </mesh>
        );
      })}

      {/* Exterior & Interior Masonry Walls (0.15 m thickness) */}
      <group ref={wallsGroupRef}>
        {/* Outer Perimeter Walls */}
        {/* North Exterior Wall with Entrance Door & Windows */}
        <WallSegment pos={[1.1, wallHeight / 2 + 0.24, 0.075]} size={[2.2, wallHeight, 0.15]} opacity={wallOpacity} transparent={wallTransparent} />
        <WallSegment pos={[4.9, wallHeight / 2 + 0.24, 0.075]} size={[2.2, wallHeight, 0.15]} opacity={wallOpacity} transparent={wallTransparent} />
        <WallSegment pos={[11.0, wallHeight / 2 + 0.24, 0.075]} size={[10.0, wallHeight, 0.15]} opacity={wallOpacity} transparent={wallTransparent} />
        {/* South Exterior Wall */}
        <WallSegment pos={[8.0, wallHeight / 2 + 0.24, 9.925]} size={[16.0, wallHeight, 0.15]} opacity={wallOpacity} transparent={wallTransparent} />
        {/* West Exterior Wall */}
        <WallSegment pos={[0.075, wallHeight / 2 + 0.24, 5.0]} size={[0.15, wallHeight, 10.0]} opacity={wallOpacity} transparent={wallTransparent} />
        {/* East Exterior Wall */}
        <WallSegment pos={[15.925, wallHeight / 2 + 0.24, 5.0]} size={[0.15, wallHeight, 10.0]} opacity={wallOpacity} transparent={wallTransparent} />

        {/* Clinical Teal Architectural Accent Band around Exterior */}
        {!isEngineering && (
          <>
            <mesh position={[8, 0.48, -0.02]}>
              <boxGeometry args={[16.1, 0.22, 0.04]} />
              <meshStandardMaterial color="#0F766E" roughness={0.55} />
            </mesh>
            <mesh position={[8, 0.48, 10.02]}>
              <boxGeometry args={[16.1, 0.22, 0.04]} />
              <meshStandardMaterial color="#0F766E" roughness={0.55} />
            </mesh>
          </>
        )}

        {/* Glass Window Frames along North & South Facades */}
        {[1.2, 7.5, 11.0].map((wx, idx) => (
          <WindowUnit key={`win-n-${idx}`} position={[wx, 1.55, 0.06]} />
        ))}
        {[1.75, 5.25, 9.0, 12.25, 14.75].map((wx, idx) => (
          <WindowUnit key={`win-s-${idx}`} position={[wx, 1.55, 9.94]} />
        ))}

        {/* Interior Partition Walls along Corridor & Between Rooms */}
        {/* North Wing Partitions (Z: 0..4) */}
        <WallSegment pos={[6.0, wallHeight / 2 + 0.24, 2.0]} size={[0.14, wallHeight, 4.0]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[9.0, wallHeight / 2 + 0.24, 2.0]} size={[0.14, wallHeight, 4.0]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[13.0, wallHeight / 2 + 0.24, 2.0]} size={[0.14, wallHeight, 4.0]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[14.5, wallHeight / 2 + 0.24, 2.0]} size={[3.0, wallHeight, 0.14]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />

        {/* North Corridor Wall (Z = 4.0) with Door Openings */}
        <WallSegment pos={[1.15, wallHeight / 2 + 0.24, 4.0]} size={[2.3, wallHeight, 0.14]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[5.35, wallHeight / 2 + 0.24, 4.0]} size={[3.3, wallHeight, 0.14]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[9.25, wallHeight / 2 + 0.24, 4.0]} size={[2.4, wallHeight, 0.14]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[12.8, wallHeight / 2 + 0.24, 4.0]} size={[2.5, wallHeight, 0.14]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />

        {/* South Wing Partitions (Z: 6..10) */}
        <WallSegment pos={[3.5, wallHeight / 2 + 0.24, 8.0]} size={[0.14, wallHeight, 4.0]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[7.0, wallHeight / 2 + 0.24, 8.0]} size={[0.14, wallHeight, 4.0]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[11.0, wallHeight / 2 + 0.24, 8.0]} size={[0.14, wallHeight, 4.0]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[13.5, wallHeight / 2 + 0.24, 8.0]} size={[0.14, wallHeight, 4.0]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />

        {/* South Corridor Wall (Z = 6.0) with Door Openings */}
        <WallSegment pos={[0.62, wallHeight / 2 + 0.24, 6.0]} size={[1.25, wallHeight, 0.14]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[3.5, wallHeight / 2 + 0.24, 6.0]} size={[2.5, wallHeight, 0.14]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[7.1, wallHeight / 2 + 0.24, 6.0]} size={[2.6, wallHeight, 0.14]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[10.7, wallHeight / 2 + 0.24, 6.0]} size={[2.2, wallHeight, 0.14]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
        <WallSegment pos={[13.5, wallHeight / 2 + 0.24, 6.0]} size={[1.6, wallHeight, 0.14]} opacity={wallOpacity} transparent={wallTransparent} color="#E8EEF2" />
      </group>

      {/* Tropical Pitched Roof with Overhangs & Rainwater Gutters */}
      <group ref={roofGroupRef}>
        {/* Gable/Pitched Metal Roof Slopes */}
        <mesh position={[8, 4.18, 2.3]} rotation={[0.32, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[17.8, 0.14, 6.2]} />
          <meshStandardMaterial color="#334155" roughness={0.62} metalness={0.25} />
        </mesh>
        <mesh position={[8, 4.18, 7.7]} rotation={[-0.32, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[17.8, 0.14, 6.2]} />
          <meshStandardMaterial color="#334155" roughness={0.62} metalness={0.25} />
        </mesh>
        {/* Roof Ridge Cap */}
        <mesh position={[8, 5.18, 5.0]} castShadow>
          <boxGeometry args={[17.9, 0.16, 0.32]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} metalness={0.35} />
        </mesh>
        {/* Rainwater Gutters (North & South Eaves) */}
        <mesh position={[8, 3.22, -0.75]} castShadow>
          <boxGeometry args={[17.8, 0.12, 0.14]} />
          <meshStandardMaterial color="#0F766E" roughness={0.45} metalness={0.3} />
        </mesh>
        <mesh position={[8, 3.22, 10.75]} castShadow>
          <boxGeometry args={[17.8, 0.12, 0.14]} />
          <meshStandardMaterial color="#0F766E" roughness={0.45} metalness={0.3} />
        </mesh>
      </group>

      {/* Rural Transfer Ambulance Silhouette at Ambulance Bay */}
      <group position={[9.2, 0.04, 13.0]}>
        <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 1.55, 1.9]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.35} metalness={0.15} />
        </mesh>
        <mesh position={[0, 1.05, 0.96]}>
          <boxGeometry args={[3.6, 0.22, 0.02]} />
          <meshStandardMaterial color="#DC2626" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.05, -0.96]}>
          <boxGeometry args={[3.6, 0.22, 0.02]} />
          <meshStandardMaterial color="#DC2626" roughness={0.4} />
        </mesh>
        <mesh position={[1.35, 1.82, 0]}>
          <boxGeometry args={[0.35, 0.16, 0.85]} />
          <meshStandardMaterial color="#2563EB" emissive="#1D4ED8" emissiveIntensity={0.4} />
        </mesh>
        {/* Wheels */}
        {[
          [-1.3, 0.36, 0.92],
          [1.3, 0.36, 0.92],
          [-1.3, 0.36, -0.92],
          [1.3, 0.36, -0.92],
        ].map((pos, idx) => (
          <mesh key={`wh-${idx}`} position={pos as [number, number, number]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.22, 16]} />
            <meshStandardMaterial color="#1E293B" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Tropical Landscaping Trees around Site Perimeter */}
      {[
        [-4.5, 0, 1.5],
        [-5.2, 0, 8.2],
        [21.2, 0, 1.2],
        [21.5, 0, 9.5],
        [15.8, 0, -5.8],
        [-3.0, 0, 13.5],
      ].map((pos, i) => (
        <TropicalTree key={`tree-${i}`} position={pos as [number, number, number]} scale={0.9 + (i % 3) * 0.18} />
      ))}
    </group>
  );
}

function WallSegment({
  pos,
  size,
  opacity,
  transparent,
  color = '#F1F5F9',
}: {
  pos: [number, number, number];
  size: [number, number, number];
  opacity: number;
  transparent: boolean;
  color?: string;
}) {
  return (
    <mesh position={pos} castShadow={!transparent} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={0.82}
        opacity={opacity}
        transparent={transparent}
      />
    </mesh>
  );
}

function WindowUnit({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[1.55, 1.15, 0.18]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
      <mesh>
        <boxGeometry args={[1.4, 1.0, 0.2]} />
        <meshStandardMaterial color="#7DD3FC" roughness={0.15} metalness={0.55} opacity={0.68} transparent />
      </mesh>
    </group>
  );
}

function TropicalTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 3.2, 8]} />
        <meshStandardMaterial color="#5C4033" roughness={0.92} />
      </mesh>
      <mesh position={[0, 3.4, 0]} castShadow>
        <dodecahedronGeometry args={[1.55, 1]} />
        <meshStandardMaterial color="#2D5A3C" roughness={0.88} />
      </mesh>
      <mesh position={[0.7, 2.9, 0.4]} castShadow>
        <dodecahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#3A6B4A" roughness={0.88} />
      </mesh>
    </group>
  );
}
