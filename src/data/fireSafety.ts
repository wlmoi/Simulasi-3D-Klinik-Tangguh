import type { InspectableObject } from '@/types/clinic';

export const FIRE_EXTINGUISHERS = [
  { id: 'apar-hall-west', x: 0.27, z: 5.0, yaw: Math.PI / 2, area: { id: 'Ujung Barat Koridor', en: 'West Hall End' } },
  { id: 'apar-hall-east', x: 15.73, z: 5.0, yaw: -Math.PI / 2, area: { id: 'Ujung Timur Koridor', en: 'East Hall End' } },
] as const;

export function inspectExtinguisher(unit: (typeof FIRE_EXTINGUISHERS)[number]): InspectableObject {
  return {
    kind: 'equipment',
    id: unit.id,
    title: { id: 'APAR: ' + unit.area.id, en: 'Fire extinguisher: ' + unit.area.en },
    metricValue: '1,2 m',
    metricLabel: { id: 'Tinggi pemasangan dalam model', en: 'Mounting height shown in model' },
    summary: { id: 'Posisi konseptual dengan tanda APAR, tanpa menutup akses pintu.', en: 'Concept location with extinguisher sign, clear of the doorway.' },
    details: [{
      id: 'Desain rinci harus memeriksa jangkauan, jenis, kapasitas, tanda dan daftar inspeksi sesuai Permenkes 11/2025.',
      en: 'Detailed design must verify reach, type, capacity, signs and inspections under Permenkes 11/2025.',
    }],
    evidence: 'planning_assumption',
    focusPosition: [unit.x, 1.2, unit.z],
  };
}