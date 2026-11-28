'use client';

import React from 'react';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { getPatientPositionsAtTime } from '@/engines/simulationEngine';
import type { SimulationResult } from '@/types/clinic';

export function PatientFlowActors({ simResult }: { simResult: SimulationResult }) {
  const simTimeMin = useSimulatorStore((s) => s.simTimeMin);
  const simParams = useSimulatorStore((s) => s.simParams);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);

  const patients = getPatientPositionsAtTime(simResult, simTimeMin);

  return (
    <group>
      {/* Active Reception Staff */}
      <HumanActor
        position={[4.5, 0.27, 0.55]}
        coatColor="#1E293B"
        accentColor="#38BDF8"
        onClick={() =>
          setSelectedObject({
            kind: 'staff',
            id: 'staff-reg',
            title: { id: 'Petugas Pendaftaran', en: 'Registration Officer' },
            metricValue: '3 menit',
            metricLabel: { id: 'Durasi registrasi asumsi', en: 'Assumed registration duration' },
            summary: {
              id: 'Mengelola pendaftaran pasien baru, pencatatan antrean, dan pengarahan ke triase',
              en: 'Manages patient check in, queue tracking, and triage routing',
            },
            details: [
              {
                id: 'Sumber daya registrasi tunggal beroperasi sepanjang jam layanan klinik',
                en: 'Single registration desk operating throughout clinic opening hours',
              },
            ],
            evidence: 'planning_assumption',
            focusPosition: [4.5, 1.0, 0.8],
          })
        }
      />

      {/* Active Doctors in Consultation Rooms */}
      {simResult.activeConsultRooms >= 1 && (
        <HumanActor
          position={[1.05, 0.27, 6.85]}
          coatColor="#F8FAFC"
          accentColor="#0F766E"
          onClick={() =>
            setSelectedObject({
              kind: 'staff',
              id: 'doctor-1',
              title: { id: 'Dokter Umum 1', en: 'General Practitioner 1' },
              metricValue: `${simParams.consultMinutes} menit`,
              metricLabel: { id: 'Durasi konsultasi nominal', en: 'Nominal consultation duration' },
              summary: {
                id: 'Melayani konsultasi rawat jalan di Ruang Konsultasi 1 dengan faktor produktivitas 80 persen',
                en: 'Conducts outpatient consultations in Consultation Room 1 at 80 percent productive time',
              },
              details: [
                {
                  id: `Total dokter aktif pada skenario ini: ${simParams.doctors} dokter pada ${simResult.activeConsultRooms} ruang aktif`,
                  en: `Total active doctors in this scenario: ${simParams.doctors} across ${simResult.activeConsultRooms} active rooms`,
                },
              ],
              evidence: 'planning_assumption',
              focusPosition: [1.5, 1.0, 7.5],
            })
          }
        />
      )}
      {simResult.activeConsultRooms >= 2 && (
        <HumanActor
          position={[4.55, 0.27, 6.85]}
          coatColor="#F8FAFC"
          accentColor="#0F766E"
          onClick={() =>
            setSelectedObject({
              kind: 'staff',
              id: 'doctor-2',
              title: { id: 'Dokter Umum 2', en: 'General Practitioner 2' },
              metricValue: `${simParams.consultMinutes} menit`,
              metricLabel: { id: 'Durasi konsultasi nominal', en: 'Nominal consultation duration' },
              summary: {
                id: 'Melayani konsultasi paralel di Ruang Konsultasi 2 untuk menjaga kapasitas harian',
                en: 'Conducts parallel outpatient consultations in Consultation Room 2',
              },
              details: [
                {
                  id: 'Kapasitas teoretis dihitung independen dari simulasi antrean kejadian diskrit',
                  en: 'Theoretical capacity is calculated independently from discrete event queue throughput',
                },
              ],
              evidence: 'planning_assumption',
              focusPosition: [5.0, 1.0, 7.5],
            })
          }
        />
      )}

      {/* Active Nurses in Triage & Treatment */}
      {simParams.nurses >= 1 && (
        <HumanActor
          position={[7.6, 0.27, 1.4]}
          coatColor="#0F766E"
          accentColor="#CCFBF1"
          onClick={() =>
            setSelectedObject({
              kind: 'staff',
              id: 'nurse-1',
              title: { id: 'Perawat Triase dan Tindakan', en: 'Triage and Treatment Nurse' },
              metricValue: `${simParams.nurses} perawat`,
              metricLabel: { id: 'Kumpulan perawat bersama', en: 'Shared nurse resource pool' },
              summary: {
                id: 'Menangani asesmen tanda vital triase serta tindakan oksigenasi dan nebulisasi',
                en: 'Performs triage vital signs screening and treatment oxygenation or nebulization',
              },
              details: [
                {
                  id: `Durasi triase ${simParams.triageMinutes} menit dan durasi tindakan asumsi 12 menit`,
                  en: `Triage duration ${simParams.triageMinutes} minutes and assumed treatment duration 12 minutes`,
                },
              ],
              evidence: 'planning_assumption',
              focusPosition: [7.5, 1.0, 1.6],
            })
          }
        />
      )}
      {simParams.nurses >= 2 && (
        <HumanActor
          position={[8.8, 0.27, 7.4]}
          coatColor="#0F766E"
          accentColor="#CCFBF1"
          onClick={() =>
            setSelectedObject({
              kind: 'staff',
              id: 'nurse-2',
              title: { id: 'Perawat Ruang Tindakan', en: 'Treatment Room Nurse' },
              metricValue: '12 menit',
              metricLabel: { id: 'Asumsi durasi tindakan', en: 'Assumed treatment duration' },
              summary: {
                id: 'Mendukung terapi oksigen medis dan stabilisasi kasus pernapasan sebelum rujukan',
                en: 'Supports medical oxygen therapy and pre-referral respiratory stabilization',
              },
              details: [
                {
                  id: 'Memerlukan ketersediaan peralatan tindakan untuk melayani pasien ruang tindakan',
                  en: 'Requires available treatment equipment to process treatment room patients',
                },
              ],
              evidence: 'planning_assumption',
              focusPosition: [9.0, 1.0, 7.6],
            })
          }
        />
      )}

      {/* Animated Simulated Patients */}
      {patients.map((pt) => (
        <group
          key={`patient-${pt.patientId}`}
          position={[pt.x, 0.27, pt.z]}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedObject({
              kind: 'patient',
              id: `patient-${pt.patientId}`,
              title: {
                id: `Pasien Simulasi ${pt.patientId + 1}`,
                en: `Simulated Patient ${pt.patientId + 1}`,
              },
              metricValue: pt.state.toUpperCase(),
              metricLabel: {
                id: pt.isRespiratory ? 'Keluhan pernapasan sintetis' : 'Kunjungan rawat jalan umum',
                en: pt.isRespiratory ? 'Synthetic respiratory case' : 'General outpatient visit',
              },
              summary: {
                id: pt.isWaiting
                  ? 'Sedang menunggu ketersediaan tenaga kesehatan atau ruang layanan'
                  : 'Sedang menjalani tahap pelayanan klinis sesuai jalur simulasi',
                en: pt.isWaiting
                  ? 'Currently waiting for healthcare staff or room availability'
                  : 'Currently progressing through structured clinical service pathway',
              },
              details: [
                {
                  id: 'Alur pasien bersifat ilustrasi perencanaan dan bukan algoritma keputusan klinis tervalidasi',
                  en: 'Patient pathways are planning illustrations rather than validated clinical decision algorithms',
                },
              ],
              evidence: 'simulation_result',
              focusPosition: [pt.x, 1.0, pt.z],
            });
          }}
        >
          {/* Body */}
          <mesh position={[0, 0.56, 0]} castShadow>
            <capsuleGeometry args={[0.15, 0.52, 6, 12]} />
            <meshStandardMaterial
              color={pt.isWaiting ? '#F59E0B' : pt.isRespiratory ? '#0284C7' : '#3B82F6'}
              roughness={0.65}
            />
          </mesh>
          {/* Head */}
          <mesh position={[0, 1.15, 0]} castShadow>
            <sphereGeometry args={[0.15, 14, 14]} />
            <meshStandardMaterial color="#E2C2A8" roughness={0.7} />
          </mesh>
          {/* Mask indicator for respiratory cases */}
          {pt.isRespiratory && (
            <mesh position={[0, 1.11, 0.13]}>
              <boxGeometry args={[0.14, 0.08, 0.05]} />
              <meshStandardMaterial color="#E0F2FE" roughness={0.5} />
            </mesh>
          )}
          {/* Queue indicator halo when waiting */}
          {pt.isWaiting && (
            <mesh position={[0, 1.48, 0]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.85} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function HumanActor({
  position,
  coatColor,
  accentColor,
  onClick,
}: {
  position: [number, number, number];
  coatColor: string;
  accentColor: string;
  onClick: () => void;
}) {
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <mesh position={[0, 0.62, 0]} castShadow>
        <capsuleGeometry args={[0.17, 0.62, 6, 12]} />
        <meshStandardMaterial color={coatColor} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.24, 0]} castShadow>
        <sphereGeometry args={[0.16, 14, 14]} />
        <meshStandardMaterial color="#E5C4A8" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.88, 0.16]}>
        <boxGeometry args={[0.14, 0.16, 0.04]} />
        <meshStandardMaterial color={accentColor} roughness={0.5} />
      </mesh>
    </group>
  );
}
