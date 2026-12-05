import type { SimulationParams } from '@/types/clinic';

export const PELALAWAN_UMK_2027 = 4_138_119;
export const PAYROLL_FLOOR_IDR = Math.max(4_700_000, Math.ceil(PELALAWAN_UMK_2027 / 100_000) * 100_000);
export const UMK_SOURCE = 'https://mediacenter.riau.go.id/index.php/read/plt-gubernur-riau-teken-sk-umkumsk-2027-berikut-rincian-lengkap-tiap-daerah';

export function buildClinicPayroll(params: Pick<SimulationParams, 'doctors' | 'nurses'>) {
  const roles = [
    { id: 'doctor', label: { id: 'Dokter', en: 'Doctor' }, count: params.doctors, wage: 10_000_000 },
    { id: 'nurse', label: { id: 'Perawat', en: 'Nurse' }, count: params.nurses, wage: 6_000_000 },
    { id: 'pharmacist', label: { id: 'Apoteker', en: 'Pharmacist' }, count: 1, wage: 6_000_000 },
    { id: 'maintenance', label: { id: 'Teknisi CE', en: 'Clinical engineer' }, count: 1, wage: 6_000_000 },
    { id: 'admin', label: { id: 'Administrasi', en: 'Administration' }, count: 1, wage: PAYROLL_FLOOR_IDR },
    { id: 'security', label: { id: 'Satpam dan penyambut', en: 'Security and greeting' }, count: 1, wage: PAYROLL_FLOOR_IDR },
    { id: 'cleaning', label: { id: 'Cleaning service', en: 'Cleaning service' }, count: 1, wage: PAYROLL_FLOOR_IDR },
  ].map((role) => {
    const count = Math.max(0, Math.trunc(role.count));
    const wage = Math.max(PAYROLL_FLOOR_IDR, Math.ceil(role.wage / 100_000) * 100_000);
    return { ...role, count, wage, subtotal: count * wage };
  });
  return { roles, payrollIdr: roles.reduce((sum, r) => sum + r.subtotal, 0), count: roles.reduce((sum, r) => sum + r.count, 0) };
}
