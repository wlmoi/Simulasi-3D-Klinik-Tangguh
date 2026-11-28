'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { CLINIC_EQUIPMENT } from '@/data/clinicLayout';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import type { EquipmentSpec } from '@/types/clinic';

export function ClinicFurnitureAndEquipment() {
  const viewingMode = useSimulatorStore((s) => s.viewingMode);
  const activeEngineeringLayer = useSimulatorStore((s) => s.activeEngineeringLayer);
  const selectedObject = useSimulatorStore((s) => s.selectedObject);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);
  const simParams = useSimulatorStore((s) => s.simParams);

  const isExploded = viewingMode === 'exploded';
  const yOffset = isExploded ? 0.3 : 0;

  const selectEquipment = (eq: EquipmentSpec) => {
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
      details: [
        eq.procurementNote,
        eq.maintenanceNote,
        eq.calibrationNote,
        {
          id: `Estimasi siklus penggantian ${eq.replacementYears} tahun`,
          en: `Estimated replacement cycle ${eq.replacementYears} years`,
        },
      ],
      evidence: eq.evidence,
      focusPosition: eq.position,
    });
  };

  return (
    <group position={[0, yOffset, 0]}>
      {/* === INTERIOR ARCHITECTURAL FURNITURE (Grounded on slab y = 0.27) === */}

      {/* Reception & Waiting Area (x:0..6, z:0..4) */}
      <group position={[0, 0.27, 0]}>
        {/* Registration Desk */}
        <mesh position={[4.5, 0.52, 1.0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 1.04, 0.72]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.55} />
        </mesh>
        <mesh position={[4.5, 1.05, 1.0]} castShadow>
          <boxGeometry args={[2.24, 0.06, 0.78]} />
          <meshStandardMaterial color="#0F766E" roughness={0.45} />
        </mesh>
        {/* Registration Computer Monitor */}
        <mesh position={[4.5, 1.28, 0.95]} castShadow>
          <boxGeometry args={[0.52, 0.34, 0.05]} />
          <meshStandardMaterial color="#0F172A" roughness={0.3} />
        </mesh>
        {/* Waiting Bench Rows */}
        {[1.1, 2.25].map((bz, i) => (
          <group key={`bench-${i}`} position={[1.8, 0, bz]}>
            <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.6, 0.08, 0.48]} />
              <meshStandardMaterial color="#0F766E" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.5, -0.22]} castShadow>
              <boxGeometry args={[2.6, 0.44, 0.06]} />
              <meshStandardMaterial color="#115E59" roughness={0.65} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Triage Room (x:6..9, z:0..4) */}
      <group position={[6, 0.27, 0]}>
        <mesh position={[1.9, 0.38, 1.0]} castShadow>
          <boxGeometry args={[1.2, 0.76, 0.65]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
        </mesh>
        <mesh position={[0.9, 0.28, 2.2]} castShadow>
          <boxGeometry args={[0.65, 0.56, 0.65]} />
          <meshStandardMaterial color="#0D9488" roughness={0.65} />
        </mesh>
      </group>

      {/* Clean Air Room (x:9..13, z:0..4) */}
      <group position={[9, 0.27, 0]}>
        {/* Comfortable Lounge Seating */}
        {[1.1, 2.5].map((cz, idx) => (
          <mesh key={`clean-seat-${idx}`} position={[1.2, 0.26, cz]} castShadow>
            <boxGeometry args={[1.5, 0.52, 0.65]} />
            <meshStandardMaterial color="#0F766E" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Consultation Room 1 & 2 (x:0..3.5 and x:3.5..7, z:6..10) */}
      {[0, 3.5].map((ox, idx) => (
        <group key={`consult-furn-${idx}`} position={[ox, 0.27, 6]}>
          {/* Doctor Desk */}
          <mesh position={[1.05, 0.38, 1.35]} castShadow receiveShadow>
            <boxGeometry args={[1.35, 0.76, 0.7]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.55} />
          </mesh>
          {/* Examination Bed */}
          <mesh position={[2.55, 0.34, 2.6]} castShadow receiveShadow>
            <boxGeometry args={[0.82, 0.68, 1.95]} />
            <meshStandardMaterial color="#0F766E" roughness={0.65} />
          </mesh>
          <mesh position={[2.55, 0.72, 1.85]} castShadow>
            <boxGeometry args={[0.58, 0.14, 0.35]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.8} />
          </mesh>
          {/* Clinical Sink */}
          <mesh position={[0.45, 0.45, 3.45]} castShadow>
            <boxGeometry args={[0.55, 0.9, 0.48]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Treatment Room (x:7..11, z:6..10) */}
      <group position={[7, 0.27, 6]}>
        {/* Treatment Bed */}
        <mesh position={[1.9, 0.36, 2.2]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.72, 2.05]} />
          <meshStandardMaterial color="#059669" roughness={0.6} />
        </mesh>
        {/* Emergency Medical Trolley */}
        <mesh position={[0.75, 0.45, 2.5]} castShadow>
          <boxGeometry args={[0.68, 0.9, 0.52]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} />
        </mesh>
        {/* Clinical Sink */}
        <mesh position={[0.55, 0.45, 3.5]} castShadow>
          <boxGeometry args={[0.58, 0.9, 0.48]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
        </mesh>
      </group>

      {/* Sterilization & Storage (x:11..13.5, z:6..10) */}
      <group position={[11, 0.27, 6]}>
        <mesh position={[1.25, 0.44, 3.3]} castShadow>
          <boxGeometry args={[2.0, 0.88, 0.65]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0.35, 0.85, 2.0]} castShadow>
          <boxGeometry args={[0.45, 1.7, 1.6]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.6} />
        </mesh>
      </group>

      {/* Staff & Lactation Room (x:13.5..16, z:6..10) */}
      <group position={[13.5, 0.27, 6]}>
        <mesh position={[2.05, 0.9, 2.2]} castShadow>
          <boxGeometry args={[0.55, 1.8, 1.8]} />
          <meshStandardMaterial color="#64748B" roughness={0.55} />
        </mesh>
        <mesh position={[0.85, 0.35, 3.1]} castShadow>
          <boxGeometry args={[0.8, 0.7, 0.8]} />
          <meshStandardMaterial color="#0F766E" roughness={0.75} />
        </mesh>
      </group>

      {/* Accessible Toilet (x:13..16, z:0..2) */}
      <group position={[13, 0.27, 0]}>
        <mesh position={[2.2, 0.24, 0.9]} castShadow>
          <boxGeometry args={[0.55, 0.48, 0.65]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.3} />
        </mesh>
      </group>

      {/* === SELECTABLE MEDICAL & ENGINEERING INFRASTRUCTURE === */}
      {CLINIC_EQUIPMENT.map((eq) => {
        const isSelected = selectedObject?.id === eq.id;
        const isLayerMatch =
          activeEngineeringLayer === eq.category ||
          (activeEngineeringLayer === 'backup' && eq.backupSupported);

        const highlightEmissive = isSelected
          ? '#14B8A6'
          : isLayerMatch
          ? eq.category === 'backup' || activeEngineeringLayer === 'backup'
            ? '#F59E0B'
            : '#14B8A6'
          : '#000000';
        const emissiveIntensity = isSelected ? 0.65 : isLayerMatch ? 0.45 : 0;

        return (
          <group
            key={eq.id}
            position={eq.position}
            onClick={(e) => {
              e.stopPropagation();
              selectEquipment(eq);
            }}
          >
            {eq.id === 'eq-hepa' && (
              <mesh castShadow>
                <boxGeometry args={[0.62, 1.15, 0.55]} />
                <meshStandardMaterial
                  color={simParams.powerAvailable ? '#F8FAFC' : '#94A3B8'}
                  emissive={highlightEmissive}
                  emissiveIntensity={emissiveIntensity}
                  roughness={0.35}
                />
              </mesh>
            )}
            {eq.id === 'eq-pm-sensor' && (
              <mesh castShadow>
                <boxGeometry args={[0.38, 0.26, 0.1]} />
                <meshStandardMaterial
                  color="#0F172A"
                  emissive={simParams.outdoorPm25 > 100 ? '#F59E0B' : '#14B8A6'}
                  emissiveIntensity={0.65}
                />
              </mesh>
            )}
            {eq.id === 'eq-oxygen' && (
              <group>
                <mesh castShadow>
                  <cylinderGeometry args={[0.16, 0.16, 1.25, 16]} />
                  <meshStandardMaterial
                    color={simParams.equipmentAvailable ? '#0284C7' : '#DC2626'}
                    emissive={highlightEmissive}
                    emissiveIntensity={emissiveIntensity}
                    roughness={0.3}
                    metalness={0.4}
                  />
                </mesh>
              </group>
            )}
            {eq.id === 'eq-triage-kit' && (
              <mesh castShadow>
                <boxGeometry args={[0.42, 0.34, 0.34]} />
                <meshStandardMaterial
                  color="#0F766E"
                  emissive={highlightEmissive}
                  emissiveIntensity={emissiveIntensity}
                  roughness={0.4}
                />
              </mesh>
            )}
            {eq.id === 'eq-autoclave' && (
              <mesh castShadow>
                <boxGeometry args={[0.58, 0.44, 0.52]} />
                <meshStandardMaterial
                  color="#E2E8F0"
                  metalness={0.5}
                  roughness={0.3}
                  emissive={highlightEmissive}
                  emissiveIntensity={emissiveIntensity}
                />
              </mesh>
            )}
            {eq.id === 'eq-backup-gen' && (
              <mesh castShadow>
                <boxGeometry args={[1.6, 1.25, 1.1]} />
                <meshStandardMaterial
                  color={simParams.powerAvailable ? '#D97706' : '#DC2626'}
                  emissive={highlightEmissive}
                  emissiveIntensity={emissiveIntensity}
                  roughness={0.45}
                  metalness={0.3}
                />
              </mesh>
            )}
            {eq.id === 'eq-electrical' && (
              <mesh castShadow>
                <boxGeometry args={[0.68, 0.95, 0.26]} />
                <meshStandardMaterial
                  color="#334155"
                  emissive={highlightEmissive}
                  emissiveIntensity={emissiveIntensity}
                  roughness={0.45}
                />
              </mesh>
            )}
            {eq.id === 'eq-water' && (
              <group>
                <mesh position={[0, 0.4, 0]} castShadow>
                  <cylinderGeometry args={[0.72, 0.72, 1.45, 20]} />
                  <meshStandardMaterial
                    color="#0284C7"
                    emissive={highlightEmissive}
                    emissiveIntensity={emissiveIntensity}
                    roughness={0.35}
                  />
                </mesh>
                <mesh position={[0, -0.55, 0]} castShadow>
                  <boxGeometry args={[1.2, 0.75, 1.2]} />
                  <meshStandardMaterial color="#475569" roughness={0.7} />
                </mesh>
              </group>
            )}
            {eq.id === 'eq-waste' && (
              <mesh castShadow>
                <boxGeometry args={[1.4, 1.35, 1.25]} />
                <meshStandardMaterial
                  color="#B45309"
                  emissive={highlightEmissive}
                  emissiveIntensity={emissiveIntensity}
                  roughness={0.6}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* === CONCEPTUAL AIRFLOW PARTICLES IN CLEAN AIR ROOM (Not CFD) === */}
      {(activeEngineeringLayer === 'filtration' || viewingMode === 'engineering' || viewingMode === 'cutaway') && (
        <CleanAirParticles
          active={simParams.powerAvailable && simParams.filtrationPerformance > 0}
          efficiency={simParams.filtrationPerformance / 100}
        />
      )}

      {/* === ENGINEERING CONDUIT LINES WHEN BACKUP POWER OR WATER LAYER IS ACTIVE === */}
      {(activeEngineeringLayer === 'backup' || activeEngineeringLayer === 'electrical') && (
        <group position={[0, 2.25, 0]}>
          {/* Main feeder from Backup Generator to Utility Panel to Clean Air & Treatment */}
          <mesh position={[16.4, 0, 2.65]}>
            <boxGeometry args={[2.0, 0.08, 0.08]} />
            <meshStandardMaterial
              color={simParams.powerAvailable ? '#F59E0B' : '#DC2626'}
              emissive={simParams.powerAvailable ? '#F59E0B' : '#DC2626'}
              emissiveIntensity={0.65}
            />
          </mesh>
          <mesh position={[12.8, 0, 2.0]}>
            <boxGeometry args={[5.4, 0.08, 0.08]} />
            <meshStandardMaterial
              color={simParams.powerAvailable ? '#F59E0B' : '#DC2626'}
              emissive={simParams.powerAvailable ? '#F59E0B' : '#DC2626'}
              emissiveIntensity={0.65}
            />
          </mesh>
          <mesh position={[10.35, 0, 5.5]}>
            <boxGeometry args={[0.08, 0.08, 7.2]} />
            <meshStandardMaterial
              color={simParams.powerAvailable ? '#F59E0B' : '#DC2626'}
              emissive={simParams.powerAvailable ? '#F59E0B' : '#DC2626'}
              emissiveIntensity={0.65}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

function CleanAirParticles({ active, efficiency }: { active: boolean; efficiency: number }) {
  const count = 28;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: 9.4 + ((i * 37) % 32) / 10,
        y: 0.6 + ((i * 19) % 16) / 10,
        z: 0.6 + ((i * 29) % 28) / 10,
        phase: i * 0.45,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const speed = active ? 0.55 + efficiency * 0.9 : 0.08;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const angle = t * speed + s.phase;
      dummy.position.set(
        9.5 + ((s.x - 9.5 + Math.cos(angle) * 0.6 + 3.0) % 3.0),
        0.7 + ((s.y + Math.sin(angle * 0.7) * 0.35) % 1.6),
        0.6 + ((s.z + Math.sin(angle) * 0.5 + 2.8) % 2.8)
      );
      dummy.scale.setScalar(active ? 0.055 : 0.035);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshStandardMaterial
        color={active ? '#2DD4BF' : '#F59E0B'}
        emissive={active ? '#14B8A6' : '#D97706'}
        emissiveIntensity={0.75}
      />
    </instancedMesh>
  );
}
