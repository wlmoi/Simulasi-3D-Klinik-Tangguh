'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Box, ClipboardList, Info, X, MapPin, PanelsTopLeft, Cpu, Users, ShieldCheck, Camera, ChevronDown, CalendarCheck, Baby, Stethoscope, Ambulance, Flame } from 'lucide-react';
import { useSimulatorStore } from '@/store/useSimulatorStore';

const chapters = [
  { id: 'lokasi', label: ['Lokasi dan kebutuhan', 'Location and demand'] },
  { id: 'model3d', label: ['Denah klinik', 'Clinic floor plan'], view: 'floorplan' },
  { id: 'teknologi', label: ['MEP dan kesiapan alat', 'MEP and equipment readiness'] },
  { id: 'alur', label: ['Alur pasien dan SDM', 'Patient flow and staffing'] },
  { id: 'kelayakan', label: ['Kelayakan dan BPJS', 'Feasibility and BPJS'] },
  { id: 'model3d', label: ['Demo 3D penutup', 'Closing 3D demo'], view: 'exterior' },
] as const;

const findings = [
  ['Reservasi bukan triase. Sediakan pendaftaran langsung dan bantuan petugas. RME dipakai untuk pencatatan.', 'Booking is not triage. Retain walk-in registration and staff assistance. The electronic medical record is for documentation.', 'Hlm. 2 · 03:55–04:33; 09:16–11:54'],
  ['Pisahkan alur KIA sehat dari pasien sakit saat desain rinci. Denah konsep belum menunjukkan jalur KIA khusus.', 'Separate well maternal and child visits from sick patients in detailed design. The concept does not show a dedicated route.', 'Hlm. 2–3 · 12:03–14:29'],
  ['Hitung kapasitas gigi secara terpisah jika layanan dibuka. Prioritas ruang dan tenaga mengikuti kebutuhan lokal.', 'Estimate dental capacity separately if offered. Prioritize rooms and staff based on local demand.', 'Hlm. 2, 4 · 12:29–12:59; 25:16–25:53'],
  ['Siapkan rujukan untuk kasus di luar kemampuan klinik. Ambulans mitra adalah usulan desain, bukan armada milik klinik.', 'Plan referral for cases beyond local capability. Partner ambulance access is a design proposal, not an owned fleet.', 'Hlm. 2 · 05:01–06:18'],
  ['Cek suhu dan kelembapan penyimpanan obat, APAR, alat darurat, serta jadwal servis dan kalibrasi. Verifikasi PBG, SLF, dan akses pemasok tahap desain rinci.', 'Check storage conditions, fire extinguishers, emergency equipment and maintenance. Verify building approvals and supplier access in detailed design.', 'Hlm. 3–4 · 14:33–20:31; 22:44–26:54'],
] as const;

export function AboutPanel({ onClose }: { onClose: () => void }) {
  const s = useSimulatorStore;
  const lang = s((v) => v.language);
  const id = lang === 'id';
  const select = s((v) => v.setActiveModule);
  const view = s((v) => v.setViewingMode);
  const layer = s((v) => v.setActiveEngineeringLayer);
  const clear = s((v) => v.setSelectedObject);
  const ref = useRef<HTMLDialogElement>(null);
  const [minutes, setMinutes] = useState(15);
  const [months, setMonths] = useState(6);
  const [gap, setGap] = useState('');
  useEffect(() => { ref.current?.showModal(); }, []);
  const l = (a: string, b: string) => id ? a : b;
  const icons = [MapPin, PanelsTopLeft, Cpu, Users, ShieldCheck, Camera];
  const findingIcons = [CalendarCheck, Baby, Stethoscope, Ambulance, Flame];
  const findingLabels = [['Registrasi', 'Registration'], ['Jalur KIA', 'Maternal and child care'], ['Kapasitas poli gigi', 'Dental capacity'], ['Rujukan', 'Referrals'], ['Kesiapan alat', 'Equipment readiness']];
  const rupiah = new Intl.NumberFormat(id ? 'id-ID' : 'en-GB', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onClose(); }}
      aria-labelledby="about-title" className="m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] sm:max-h-[88dvh] sm:w-[calc(100%-1.5rem)] max-w-3xl overflow-auto rounded-2xl border border-slate-700 bg-[#0B1724] p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/70">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-800 bg-[#0B1724] p-4 sm:px-6">
        <div><p className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">EB4013 · {l('Kelompok 5', 'Group 5')}</p>
          <h2 id="about-title" className="text-lg font-bold">{l('Tentang Klinik Tangguh', 'About the Resilient Clinic')}</h2></div>
        <button type="button" onClick={onClose} aria-label={l('Tutup About', 'Close About')} className="grid h-11 w-11 place-items-center rounded-lg border border-slate-700 hover:bg-slate-800"><X className="h-4 w-4" /></button>
      </header>
      <div className="space-y-4 p-3 text-sm sm:p-6">
        <p className="flex items-start gap-2 text-xs text-slate-300"><Info className="h-4 w-4 shrink-0 text-indigo-300" aria-hidden="true" />{l('Pangkalan Panduk. Konsep akademik, bukan klinik berizin atau mitra BPJS aktif.', 'Pangkalan Panduk. Academic concept, not a licensed clinic or active BPJS partner.')}</p>
        <section aria-labelledby="chapters-title">
          <h3 id="chapters-title" className="mb-2 flex items-center gap-2 font-bold"><Box className="h-4 w-4 text-indigo-300" />{l('Jelajahi sesuai urutan presentasi', 'Explore in presentation order')}</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {chapters.map((chapter, i) => { const Icon = icons[i]; return <button type="button" key={i} className="flex min-h-12 items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-left text-xs font-semibold hover:border-indigo-400"
              onClick={() => { clear(null); select(chapter.id); if ('view' in chapter) view(chapter.view); if (chapter.id === 'teknologi') layer('electrical'); onClose(); }}>
              <Icon className="h-4 w-4 shrink-0 text-indigo-300" aria-hidden="true" /><span className="flex-1">{chapter.label[id ? 0 : 1]}</span><ArrowUpRight className="hidden h-3 w-3 shrink-0 text-slate-400 sm:block" aria-hidden="true" />
            </button>; })}
          </div>
        </section>
        <section className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
          <h3 className="flex items-center gap-2 font-bold"><BookOpen className="h-4 w-4 text-indigo-300" />{l('Temuan wawancara UPT ITB', 'UPT ITB interview findings')}</h3>
          <p className="mt-1 text-xs text-slate-300">{l('Dr. apt. Cindra Tri Yuniar, 4 Desember 2026', 'Dr. apt. Cindra Tri Yuniar, 4 December 2026')}</p>
          <ul className="mt-3 divide-y divide-slate-700">
            {findings.map((f, i) => { const Icon = findingIcons[i]; return <li key={f[2]}>
              <details className="group">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 py-2 font-medium">
                  <Icon className="h-4 w-4 text-indigo-300" aria-hidden="true" />
                  <span className="flex-1">{findingLabels[i][id ? 0 : 1]}</span>
                  <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="pb-3 pl-6 text-xs text-slate-300">{f[id ? 0 : 1]}<span className="mt-1 block text-indigo-300">{id ? f[2] : f[2].replace('Hlm.', 'pp.')}</span></p>
              </details>
            </li>; })}
          </ul>
          <a href="https://yankes.itb.ac.id/klinik-pratama/" target="_blank" rel="noreferrer" className="text-xs text-indigo-300 underline">{l('Profil resmi Klinik Pratama UPT ITB', 'Official ITB primary clinic profile')}</a>
        </section>
        <section className="grid gap-3 sm:grid-cols-2" aria-label={l('Asumsi Canva', 'Canva assumptions')}>
          <div className="rounded-xl border border-slate-700 p-4">
            <h3 className="flex items-center gap-2 font-bold"><ClipboardList className="h-4 w-4 text-indigo-300" />{l('Kapasitas konsultasi', 'Consultation capacity')}</h3>
            <label htmlFor="about-min" className="mt-3 block text-xs">{l('Menit per konsultasi', 'Minutes per consultation')}: {minutes}</label>
            <input id="about-min" type="range" min="10" max="30" step="5" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="w-full accent-indigo-400" />
            <p className="mt-2 tabular-nums">{l('Reguler', 'Regular')}: <b>{Math.floor(16 * 60 * .75 / minutes)}</b> · {l('Siaga', 'Alert')}: <b>{Math.floor(22 * 60 * .75 / minutes)}</b> {l('slot', 'slots')}</p>
            <details className="mt-2 text-xs text-slate-400"><summary className="min-h-8 cursor-pointer py-1.5 text-indigo-300">{l('Asumsi', 'Assumptions')}</summary><p>{l('16 dan 22 jam-dokter, 75% efektif. Khusus konsultasi, bukan kapasitas total.', '16 and 22 doctor-hours at 75% productivity. Consultation capacity only.')}</p></details>
          </div>
          <div className="rounded-xl border border-slate-700 p-4">
            <h3 className="flex items-center gap-2 font-bold"><Info className="h-4 w-4 text-indigo-300" />{l('Kas sebelum kapitasi BPJS', 'Cash before BPJS capitation')}</h3>
            <label htmlFor="about-gap" className="mt-3 block text-xs">{l('Defisit kas operasi per bulan (Rp)', 'Monthly operating cash deficit (IDR)')}</label>
            <input id="about-gap" type="number" inputMode="numeric" min="0" step="100000" value={gap} onChange={(e) => setGap(e.target.value)} placeholder="0" className="mt-1 w-full rounded border border-slate-700 bg-slate-900 p-1.5" />
            <div className="my-2 flex flex-wrap items-center gap-1.5">
              {[6, 7, 9].map((m) => <button type="button" key={m} aria-pressed={m === months} onClick={() => setMonths(m)} className={`rounded border px-2 py-1 text-xs ${m === months ? 'border-indigo-400 bg-indigo-950' : 'border-slate-700'}`}>{m} {l('bulan', 'months')}</button>)}
            </div>
            <p className="tabular-nums" aria-live="polite">{gap === '' ? l('Masukkan defisit untuk menghitung.', 'Enter a deficit to estimate.') : rupiah.format(Math.max(0, Number(gap) || 0) * months)}</p>
            <details className="mt-2 text-xs text-slate-400"><summary className="min-h-8 cursor-pointer py-1.5 text-indigo-300">{l('Asumsi', 'Assumptions')}</summary><p>{l('Defisit konstan. Tidak termasuk konstruksi, praoperasi, atau cadangan. Bukan durasi resmi BPJS.', 'Constant gap. Excludes construction, pre-opening costs, and reserves. Not an official BPJS timeline.')}</p></details>
          </div>
        </section>
      </div>
    </dialog>
  );
}
