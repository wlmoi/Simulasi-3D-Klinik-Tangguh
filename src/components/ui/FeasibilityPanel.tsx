'use client';

import React, { useMemo, useState } from 'react';
import { Line, LineChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Banknote, ChevronDown, ClipboardCheck, ExternalLink, Flame, Info, Ruler, Sun, Target, Users } from 'lucide-react';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { simulateClinic } from '@/engines/simulationEngine';
import { calculateFinance } from '@/engines/financeEngine';
import { compareIndependentClinic, HAZE_MONTHS, INDEPENDENT_CASE } from '@/engines/independentClinicCase';
import { buildClinicPayroll, PAYROLL_FLOOR_IDR, PELALAWAN_UMK_2027, UMK_SOURCE } from '@/data/clinicPayroll';
import { BPJS_CHECKS, CLINIC_SOURCE } from '@/data/clinicReadiness';
import { BUILDING_DIMENSIONS } from '@/data/clinicLayout';

export function FeasibilityPanel() {
  const language = useSimulatorStore((s) => s.language);
  const params = useSimulatorStore((s) => s.simParams);
  const update = useSimulatorStore((s) => s.updateSimParam);
  const preset = useSimulatorStore((s) => s.applyScenarioPreset);
  const [tab, setTab] = useState<'cost' | 'space' | 'bpjs'>('cost');
  const [projection, setProjection] = useState<'active' | 'independent' | 'seasonal'>('active');
  const l = (id: string, en: string) => language === 'id' ? id : en;
  const locale = l('id-ID', 'en-GB');
  const money = (n: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
  const compact = (n: number) => 'Rp ' + (n / 1e6).toLocaleString(locale, { maximumFractionDigits: 1 }) + l(' jt', 'm');
  const sim = useMemo(() => simulateClinic(params), [params]);
  const fin = useMemo(() => calculateFinance(params, sim), [params, sim]);
  const payroll = buildClinicPayroll(params);
  const independent = useMemo(compareIndependentClinic, []);
  const paybackText = (n: number | null) => n === null ? l('Belum tercapai','Not reached') :
    n.toLocaleString(locale,{minimumFractionDigits:1,maximumFractionDigits:1}) + l(' bulan',' months');
  const months = fin.monthlyOperatingBalanceIdr > 0 ? params.initialCapexIdr / fin.monthlyOperatingBalanceIdr : null;
  const isSurplus = fin.monthlyOperatingBalanceIdr > 0;
  const bepFinite = Number.isFinite(fin.breakEvenVisitsPerMonth);
  const visitsDeltaBep = bepFinite ? fin.monthlyVisits - fin.breakEvenVisitsPerMonth : null;
  const bepDaily = bepFinite ? Math.ceil(fin.breakEvenVisitsPerMonth / Math.max(1, params.operatingDaysPerMonth)) : null;
  const actualDaily = Math.round(fin.monthlyVisits / Math.max(1, params.operatingDaysPerMonth));
  const bepRatioPct = bepFinite ? Math.round((fin.monthlyVisits / Math.max(1, fin.breakEvenVisitsPerMonth)) * 100) : 0;
  const progress = bepFinite ? Math.min(100, (100 * fin.monthlyVisits) / Math.max(1, fin.breakEvenVisitsPerMonth)) : 0;
  const monthlyRevenue = fin.monthlyVisits * params.revenuePerVisitIdr;
  const monthlyTotalCost = fin.monthlyFixedCostIdr + fin.monthlyVisits * params.variableCostPerVisitIdr;
  const visitsForFiveYears = params.revenuePerVisitIdr > params.variableCostPerVisitIdr
    ? Math.ceil((fin.monthlyFixedCostIdr+params.initialCapexIdr/60) /
      (params.revenuePerVisitIdr-params.variableCostPerVisitIdr)) : null;
  const graph = Array.from({ length: 6 }, (_,year) => ({
    year,
    active: (year === 0 ? -params.initialCapexIdr : fin.projections[year-1].cumulativeCashIdr) / 1e6,
    independent: (year*12*independent.steady.monthlyOperatingBalanceIdr-INDEPENDENT_CASE.initialCapexIdr) / 1e6,
    seasonal: (year*12*independent.averageMonthlyCash-INDEPENDENT_CASE.initialCapexIdr) / 1e6,
  }));
  const inputDef = [
    ['revenuePerVisitIdr', l('Asumsi penerimaan per kunjungan', 'Assumed revenue per visit'), 10000],
    ['variableCostPerVisitIdr', l('Biaya variabel per kunjungan', 'Variable cost per visit'), 5000],
    ['fixedNonPayrollCostIdr', l('Biaya tetap selain gaji', 'Fixed cost excluding pay'), 500000],
    ['operatingDaysPerMonth', l('Hari buka per bulan', 'Open days per month'), 1],
    ['initialCapexIdr', l('Investasi awal', 'Initial investment'), 1000000],
  ] as const;

  return (
    <aside aria-label={l('Kelayakan', 'Feasibility')} className="fixed inset-x-2 bottom-16 max-h-[54vh] sm:inset-x-auto sm:top-16 sm:right-4 sm:bottom-auto sm:w-[415px] sm:max-h-[calc(100vh-92px)] z-20 overflow-y-auto rounded-lg bg-[#0B1724] border border-[#025aab] p-3.5 sm:p-4 text-slate-100 shadow-2xl space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {([{ key: 'cost', icon: Banknote, label: l('Biaya', 'Costs') }, { key: 'space', icon: Ruler, label: l('Ukuran', 'Rooms') }, { key: 'bpjs', icon: ClipboardCheck, label: 'BPJS' }] as const).map(({ key, icon: Icon, label }) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`min-h-11 rounded-lg border px-2 text-xs font-semibold flex items-center justify-center gap-1.5 ${tab === key ? 'border-indigo-400 bg-indigo-950 text-white' : 'border-slate-700 bg-slate-900 text-slate-300'}`}><Icon aria-hidden className="size-4 shrink-0" />{label}</button>
        ))}
      </div>
      {tab === 'cost' && <>
        <section
          aria-label={l('Ringkasan Surplus dan BEP', 'Surplus and Break-Even Summary')}
          className={`space-y-3 rounded-xl border-2 p-3 ${
            isSurplus
              ? 'border-emerald-400/80 bg-gradient-to-br from-emerald-950/60 via-[#0B1724] to-[#0B1724]'
              : 'border-rose-400/70 bg-gradient-to-br from-rose-950/50 via-[#0B1724] to-[#0B1724]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                {l('Status Keuangan Skenario Aktif', 'Active Scenario Financial Status')}
              </p>
              <strong className={`text-xl font-extrabold tabular-nums ${isSurplus ? 'text-emerald-300' : 'text-rose-300'}`}>
                {isSurplus ? '+' : ''}{compact(fin.monthlyOperatingBalanceIdr)}
                <span className="ml-1 text-xs font-semibold text-slate-300">{l('per bulan', 'per month')}</span>
              </strong>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide ${
                isSurplus
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/60'
                  : 'bg-rose-500/20 text-rose-200 border border-rose-400/60'
              }`}
            >
              {isSurplus ? l('Surplus', 'Surplus') : l('Defisit', 'Deficit')}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-lg border border-slate-700/80 bg-slate-900/90 p-2">
              <span className="block text-[10px] text-slate-400">{l('BEP Bulanan', 'Monthly BEP')}</span>
              <strong className="block text-sm font-extrabold tabular-nums text-white">
                {bepFinite ? fin.breakEvenVisitsPerMonth : '—'}
              </strong>
              <span className="block text-[10px] text-slate-400">
                {bepDaily !== null ? `${bepDaily} ${l('pasien/hari', 'visits/day')}` : '—'}
              </span>
            </div>
            <div className="rounded-lg border border-slate-700/80 bg-slate-900/90 p-2">
              <span className="block text-[10px] text-slate-400">{l('Kunjungan Aktif', 'Active Visits')}</span>
              <strong className="block text-sm font-extrabold tabular-nums text-sky-200">
                {fin.monthlyVisits}
              </strong>
              <span className="block text-[10px] text-slate-400">
                {actualDaily} {l('pasien/hari', 'visits/day')}
              </span>
            </div>
            <div className="rounded-lg border border-slate-700/80 bg-slate-900/90 p-2">
              <span className="block text-[10px] text-slate-400">{l('Selisih BEP', 'Vs BEP')}</span>
              <strong className={`block text-sm font-extrabold tabular-nums ${visitsDeltaBep !== null && visitsDeltaBep >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                {visitsDeltaBep === null ? '—' : `${visitsDeltaBep >= 0 ? '+' : ''}${visitsDeltaBep}`}
              </strong>
              <span className="block text-[10px] text-slate-400">
                {bepFinite ? `${bepRatioPct}% BEP` : '—'}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span>{l('Pemasukan', 'Revenue')}: <b className="text-white">{compact(monthlyRevenue)}</b></span>
              <span>{l('Total Biaya', 'Total Cost')}: <b className="text-white">{compact(monthlyTotalCost)}</b></span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
              <div
                style={{ width: `${progress}%` }}
                className={`h-full rounded-full transition-all ${isSurplus ? 'bg-gradient-to-r from-emerald-500 to-teal-300' : 'bg-rose-400'}`}
              />
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className={isSurplus ? 'font-semibold text-emerald-200' : 'font-semibold text-rose-200'}>
                {isSurplus
                  ? l('BEP terlampaui (operasional menghasilkan surplus bersih)', 'BEP exceeded (operations generate net surplus)')
                  : l('Di bawah BEP (perlu tambahan kunjungan atau efisiensi biaya)', 'Below BEP (needs more visits or lower cost)')}
              </span>
              <span className="text-slate-300 tabular-nums">
                {l('Kas Th-5:', 'Yr-5 Cash:')} <b className={graph[5].active >= 0 ? 'text-emerald-300' : 'text-amber-200'}>{graph[5].active >= 0 ? '+' : ''}{compact(graph[5].active * 1e6)}</b>
              </span>
            </div>
          </div>
        </section>

        <section aria-label={l('Mandiri Tanpa Sponsor', 'Without Sponsorship')} className="space-y-3 rounded-xl border border-emerald-400/50 bg-emerald-950/25 p-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-emerald-100"><Target aria-hidden className="size-4 shrink-0" />{l('Mandiri Tanpa Sponsor','Without Sponsorship')}</h3>
            <p className="mt-1 text-xs text-slate-300">{l('Estimasi balik modal setelah operasi stabil.','Estimated payback once operations stabilize.')}</p>
          </div>
          <div className="text-xs text-slate-200">{INDEPENDENT_CASE.operatingHours} {l('jam sehari','hours a day')}, {INDEPENDENT_CASE.operatingDaysPerMonth} {l('hari buka per bulan','open days per month')}, {INDEPENDENT_CASE.arrivals} {l('kedatangan per hari reguler','daily arrivals in regular conditions')}.</div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded border border-slate-700 bg-slate-900 p-2">
              <p className="text-xs text-slate-300">{l('Jika semua bulan reguler','All months regular')}</p>
              <strong className="block text-lg font-extrabold tabular-nums text-emerald-200">{paybackText(independent.steadyPayback)}</strong>
              <p className="text-xs text-slate-300">{compact(independent.steady.monthlyOperatingBalanceIdr)} {l('surplus per bulan','monthly surplus')}</p>
              <p className="text-xs text-slate-300">{independent.steady.monthlyVisits} {l('kunjungan selesai per bulan','completed visits per month')}</p>
            </div>
            <div className="rounded border border-slate-700 bg-slate-900 p-2">
              <p className="text-xs text-slate-300">{HAZE_MONTHS} {l('bulan karhutla per tahun','haze months per year')}</p>
              <strong className="block text-lg font-extrabold tabular-nums text-amber-200">{paybackText(independent.seasonalPayback)}</strong>
              <p className="text-xs text-slate-300">{compact(independent.averageMonthlyCash)} {l('rata-rata surplus per bulan','average monthly surplus')}</p>
              <p className="text-xs text-slate-300">{independent.haze.monthlyVisits} {l('kunjungan selesai per bulan asap','completed visits in a haze month')}</p>
            </div>
          </div>
          <p className="text-xs text-emerald-100"><b>{l('BEP operasional mandiri:', 'Independent operating break-even:')}</b>{' '}{independent.steady.breakEvenVisitsPerMonth} {l('kunjungan selesai per bulan','completed visits per month')}.</p>
          <details className="rounded border border-emerald-900 px-2 py-1.5">
            <summary className="min-h-7 cursor-pointer text-xs font-semibold">{l('Rincian asumsi dan risiko','Assumptions and risks')}</summary>
            <ul className="space-y-1.5 pb-1 text-xs text-slate-300">
              <li>{l('Investasi awal','Initial investment')}: {compact(INDEPENDENT_CASE.initialCapexIdr)}. {l('Biaya tetap per bulan','Monthly fixed cost')}: {compact(independent.steady.monthlyFixedCostIdr)}.</li>
              <li>{l('Penerimaan per kunjungan','Revenue per visit')}: {money(INDEPENDENT_CASE.revenuePerVisitIdr)}. {l('Biaya variabel','Variable cost')}: {money(INDEPENDENT_CASE.variableCostPerVisitIdr)}.</li>
              <li>{l('Margin kunjungan dalam model','Modeled contribution per completed visit')}: {money(INDEPENDENT_CASE.revenuePerVisitIdr-INDEPENDENT_CASE.variableCostPerVisitIdr)}. {l('Dihitung dari penerimaan dikurangi biaya variabel.','Revenue less variable cost.')}</li>
              <li>{l('Saat asap berat, simulasi menyisakan','During severe haze, the simulation leaves')} {independent.haze.simulation.remaining} {l('pasien per hari belum terlayani.','patients unserved per day.')}</li>
              <li>{l('Balik modal sederhana memakai surplus saat stabil. Belum mencakup modal kerja awal, pembiayaan, atau biaya tambahan roster yang belum terverifikasi.','Simple payback uses steady operating surplus. It excludes startup working capital, financing, and unverified additional staffing costs.')}</li>
            </ul>
          </details>
        </section>
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-300">{l('Skenario Aktif', 'Active Scenario')}</h3>
        <div className="flex gap-2">
          <button type="button" onClick={() => { preset('normal'); update('doctors', 2); update('nurses', 2); }} className="min-h-11 flex-1 rounded-lg border border-slate-700 text-xs flex items-center justify-center gap-2"><Sun aria-hidden className="size-4 text-amber-300" />{l('Reguler', 'Regular')}</button>
          <button type="button" onClick={() => { preset('karhutla'); update('doctors', 3); update('nurses', 4); }} className="min-h-11 flex-1 rounded-lg border border-slate-700 text-xs flex items-center justify-center gap-2"><Flame aria-hidden className="size-4 text-orange-300" />{l('Siaga', 'Alert')}</button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-slate-700 bg-slate-900 p-3"><Banknote aria-hidden className="mb-1 size-4 text-indigo-300" /><span className="text-xs text-slate-300">{l('Biaya tetap', 'Fixed cost')}</span><strong className="block text-lg">{compact(fin.monthlyFixedCostIdr)}</strong></div>
          <div className="rounded-lg border border-slate-700 bg-slate-900 p-3"><Target aria-hidden className="mb-1 size-4 text-indigo-300" /><span className="text-xs text-slate-300">{l('BEP operasional bulanan', 'Monthly operating break-even')}</span><strong className="block text-lg">{Number.isFinite(fin.breakEvenVisitsPerMonth) ? fin.breakEvenVisitsPerMonth : '—'} <small className="text-xs font-normal">{l('kunjungan', 'visits')}</small></strong></div>
        </div>
        <div className="rounded-lg border border-slate-700 p-3">
          <div className="flex flex-wrap justify-between gap-1 text-xs"><span>{fin.monthlyVisits} {l('kunjungan selesai per bulan', 'completed visits per month')}</span><b className={fin.monthlyOperatingBalanceIdr < 0 ? 'text-rose-300' : 'text-emerald-300'}>{compact(fin.monthlyOperatingBalanceIdr)}</b></div>
          <div className="mt-2 h-2 overflow-hidden rounded bg-slate-800"><div style={{ width: progress + '%' }} className="h-full rounded bg-indigo-400" /></div>
          <p className="mt-2 text-xs text-slate-300">{l('BEP operasional berarti pemasukan menutup biaya berjalan. Balik modal berarti kas kumulatif sudah menutup investasi awal.', 'Operating break-even covers running costs. Payback occurs once cumulative cash covers the initial investment.')}</p>
          {visitsForFiveYears !== null && <p className="mt-1 text-xs text-indigo-200">{l('Target balik modal dalam 5 tahun:', 'Five-year payback target:')} {visitsForFiveYears} {l('kunjungan selesai per bulan.', 'completed visits per month.')}</p>}

        </div>
        <details className="rounded-lg border border-slate-700 p-3">
          <summary className="flex min-h-8 cursor-pointer list-none items-center gap-2 text-sm font-bold"><Users aria-hidden className="size-4 text-indigo-300" />{l('Tim dan gaji', 'Staff and wages')}<span className="ml-auto text-indigo-200">{compact(payroll.payrollIdr)}</span><ChevronDown aria-hidden className="size-4" /></summary>
          <p className="mb-2 text-xs text-slate-400">{payroll.count} {l('posisi. Satpam juga menyambut pasien. Tidak ada greeter terpisah.', 'positions. Security also greets patients.')}</p>
          <ul className="divide-y divide-slate-800 text-xs">{payroll.roles.map((role) => <li key={role.id} className="flex flex-wrap justify-between gap-2 py-2"><span>{role.count} × {role.label[language]}</span><b>{money(role.wage)} {l('per orang', 'each')}</b></li>)}</ul>
          <p className="mt-2 text-xs text-slate-400">UMK Pelalawan 2027: {money(PELALAWAN_UMK_2027)}. {l('Batas gaji model:', 'Model wage floor:')} {money(PAYROLL_FLOOR_IDR)}. <a className="underline" href={UMK_SOURCE} target="_blank" rel="noreferrer">{l('Sumber Pemprov Riau', 'Riau government source')}</a></p>
          <p className="mt-2 text-xs text-slate-400">{l('Gaji dasar saja. THR, iuran pemberi kerja, lembur, dan tenaga tambahan sesuai layanan belum dibebankan.', 'Base pay only. Employer contributions, holiday allowance, overtime and additional service staffing are excluded.')}</p>
        </details>
        <details className="rounded-lg border border-slate-700 p-3">
          <summary className="flex min-h-8 cursor-pointer list-none items-center gap-2 text-sm font-bold"><Info aria-hidden className="size-4 text-indigo-300" />{l('Asumsi dan proyeksi', 'Inputs and forecast')}<ChevronDown aria-hidden className="ml-auto size-4" /></summary>
          <div className="grid grid-cols-2 gap-2 text-xs">{inputDef.map(([key,label,step]) => <label key={key} className="min-w-0"><span className="block text-slate-300">{label}</span><input type="number" min={key === 'operatingDaysPerMonth' ? 1 : 0} max={key === 'operatingDaysPerMonth' ? 31 : undefined} step={step} value={params[key]} onChange={(e) => { const n = Number(e.target.value) || 0; update(key, key === 'operatingDaysPerMonth' ? Math.min(31, Math.max(1, Math.floor(n))) : Math.max(0,n)); }} className="mt-1 min-h-10 w-full rounded border border-slate-700 bg-slate-950 px-2" /></label>)}</div>
          <p className="mt-3 text-xs">{l('Balik modal skenario aktif:', 'Active scenario payback:')} {paybackText(months)}.</p>
          <p className="mt-1 text-xs text-slate-300">{l('Kas kumulatif aktif pada tahun ke-5:', 'Active cumulative cash in year 5:')} {compact(graph[5].active*1e6)}.</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-bold">{l('Kas kumulatif (Rp juta)', 'Cumulative cash (IDR millions)')}</h4>
            <select
              aria-label={l('Skenario grafik', 'Chart scenario')}
              value={projection}
              onChange={(e) => {
                const value = e.target.value;
                if (value === 'active' || value === 'independent' || value === 'seasonal') setProjection(value);
              }}
              className="max-w-full rounded border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100"
            >
              <option value="active">{l('Skenario aktif', 'Active scenario')}</option>
              <option value="independent">{l('Mandiri reguler', 'Independent regular')}</option>
              <option value="seasonal">{l('Mandiri saat karhutla', 'Independent with haze')}</option>
            </select>
          </div>
          <div className="mt-2 h-36 w-full" aria-label={l('Kas kumulatif lima tahun', 'Five-year cumulative cash')}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={graph} margin={{top:6,right:10,bottom:3,left:2}}>
                <CartesianGrid stroke="#1e293b" vertical={false} />
                <XAxis dataKey="year" fontSize={10} tickFormatter={(year) => l('Th ', 'Yr ') + year} />
                <YAxis fontSize={10} width={45} />
                <ReferenceLine y={0} stroke="#cbd5e1" />
                <Tooltip
                  labelFormatter={(year) => l('Tahun ', 'Year ') + year}
                  formatter={(value) => [compact(Number(value)*1e6), l('Kas', 'Cash')]}
                  contentStyle={{ background: '#0B1724', borderColor: '#334155' }}
                />
                <Line type="linear" dataKey={projection} stroke="#6ee7b7" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-1 text-xs text-slate-400">{l('Balik modal saat kas menyentuh nol.', 'Payback occurs when cash reaches zero.')}</p>
        </details>
      </>}
      {tab === 'space' && <>
        <div className="rounded-lg border border-slate-700 bg-slate-900 p-3"><strong className="text-lg">{BUILDING_DIMENSIONS.width} × {BUILDING_DIMENSIONS.depth} m</strong><p className="text-xs text-slate-300">{BUILDING_DIMENSIONS.grossAreaM2} m² {l('luas kotor, bukan luas bersih atau bukti lulus.', 'gross area, not net or evidence of compliance.')}</p></div>
        <ul className="space-y-2 text-xs">
          <li><b>{l('Konsultasi', 'Consultation')}</b>: 2 × 14 m² {l('kotor. Minimum 7,5 m² dengan ukuran 2,5 × 3 m. Ukur bersih.', 'gross. Minimum 7.5 m² with 2.5 × 3 m dimensions. Verify clear space.')}</li>
          <li><b>{l('Tindakan', 'Treatment')}</b>: 16 m² {l('kotor. Minimum 7 m². Cek fungsi gawat darurat.', 'gross. Minimum 7 m². Check emergency function.')}</li>
          <li><b>{l('Toilet dan laktasi', 'Toilets and lactation')}</b>: {l('Denah masih satu toilet dan laktasi bersama ruang staf. Perlu pemisahan fungsi sesuai standar, pintu bersih dan privasi.', 'Concept has one toilet and shares lactation with staff space. Separate required functions and verify clear door width and privacy.')}</li>
          <li><b>APAR</b>: {l('Posisi dalam model bukan bukti instalasi. Verifikasi tanda, akses, tinggi pemasangan, dan pemeriksaan berkala.', 'Model positions are not installed evidence. Check signs, access, mounting height and inspection.')}</li>
        </ul>
        <a href={CLINIC_SOURCE + '#page=69'} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-indigo-300 underline"><ExternalLink aria-hidden className="size-3" />Permenkes 11 Tahun 2025</a>
      </>}
      {tab === 'bpjs' && <>
        <p className="rounded-lg border border-amber-700 bg-amber-950/30 p-3 text-sm font-semibold text-amber-200">{l('Belum terverifikasi sebagai FKTP BPJS', 'Not verified as a BPJS provider')}</p>
        <div className="space-y-2">{BPJS_CHECKS.map((item) => <details key={item.href} className="rounded-lg border border-slate-700 p-3"><summary className="min-h-8 cursor-pointer text-sm font-semibold">{item.title[language === 'id' ? 0 : 1]}</summary><p className="text-xs text-slate-300">{item.note[language === 'id' ? 0 : 1]}</p><a href={item.href} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-indigo-300 underline">{l('Buka aturan resmi', 'Open official regulation')}</a></details>)}</div>
        <p className="text-xs text-slate-400">{l('Asumsi rawat jalan tanpa persalinan. Tidak menganggarkan unit ambulans milik sendiri. Kebutuhan layanan ambulans mitra masih bergantung pada risiko dan lingkup tindakan. Rujukan tetap direncanakan.', 'Outpatient care without delivery. No owned ambulance budget. Partner ambulance requirements depend on procedure risk and scope. Referral remains planned.')}</p>
      </>}
    </aside>
  );
}
