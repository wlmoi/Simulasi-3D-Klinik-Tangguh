import type { InspectableObject } from '@/types/clinic';

export const FIRE_EXTINGUISHERS = [
  { id: 'apar-reception', x: 5.92, z: 0.23, area: { id: 'Pendaftaran', en: 'Reception' } },
  { id: 'apar-treatment', x: 10.42, z: 6.24, area: { id: 'Ruang tindakan', en: 'Treatment room' } },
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