'use client';

import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Cell,
} from 'recharts';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { simulateClinic } from '@/engines/simulationEngine';
import { simulateAirQuality } from '@/engines/airQualityEngine';
import { calculateFinance, evaluateFeasibility } from '@/engines/financeEngine';
import { UI_TEXT } from '@/data/translations';
import type { FeasibilityStatus } from '@/types/clinic';
import { Briefcase, ClipboardCheck, TrendingUp, TrendingDown, Users } from 'lucide-react';

function formatIdrMillions(val: number): string {
  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val) / 1_000_000;
  return `${sign}Rp ${abs.toFixed(1)} jt`;
}

function formatIdrThousands(val: number): string {
  return `Rp ${(val / 1000).toFixed(0)} rb`;
}

export function FeasibilityPanel() {
  const language = useSimulatorStore((s) => s.language);
  const simParams = useSimulatorStore((s) => s.simParams);
  const updateSimParam = useSimulatorStore((s) => s.updateSimParam);
  const [activeTab, setActiveTab] = useState<'business' | 'academic'>('business');

  const t = UI_TEXT[language];
  const simResult = useMemo(() => simulateClinic(simParams), [simParams]);
  const airResult = useMemo(() => simulateAirQuality(simParams), [simParams]);
  const finance = useMemo(() => calculateFinance(simParams, simResult), [simParams, simResult]);
  const categories = useMemo(
    () => evaluateFeasibility(simParams, simResult, airResult, finance),
    [simParams, simResult, airResult, finance]
  );

  const contributionMargin = Math.max(0, simParams.revenuePerVisitIdr - simParams.variableCostPerVisitIdr);
  const marginPct = simParams.revenuePerVisitIdr > 0
    ? Math.round((contributionMargin / simParams.revenuePerVisitIdr) * 100)
    : 0;
  const bepProgress = Number.isFinite(finance.breakEvenVisitsPerMonth) && finance.breakEvenVisitsPerMonth > 0
    ? Math.min(140, Math.round((finance.monthlyVisits / finance.breakEvenVisitsPerMonth) * 100))
    : 0;
  const dailyBep = Number.isFinite(finance.breakEvenVisitsPerMonth)
    ? Math.ceil(finance.breakEvenVisitsPerMonth / Math.max(1, simParams.operatingDaysPerMonth))
    : 0;
  const isSurplus = finance.monthlyOperatingBalanceIdr >= 0;

  // Payback period calculation (years to recover initial Capex)
  const annualBalance = finance.monthlyOperatingBalanceIdr * 12;
  const paybackYears = annualBalance > 0 ? simParams.initialCapexIdr / annualBalance : null;

  const badgeStyle: Record<FeasibilityStatus, string> = {
    meets_simulation: 'bg-[#3d4ee8]/30 border-[#3d4ee8] text-blue-200',
    requires_validation: 'bg-[#025aab]/35 border-[#025aab] text-sky-200',
    requires_revision: 'bg-amber-900/45 border-amber-500/70 text-amber-300',
    not_met: 'bg-red-950/60 border-red-500/70 text-red-300',
  };

  const monthlyComparisonData = [
    {
      name: language === 'id' ? 'Pendapatan' : 'Revenue',
      val: Number((finance.monthlyRevenueIdr / 1_000_000).toFixed(1)),
      color: '#3d4ee8',
    },
    {
      name: language === 'id' ? 'Biaya Variabel' : 'Var Cost',
      val: Number((finance.monthlyVariableCostIdr / 1_000_000).toFixed(1)),
      color: '#F59E0B',
    },
    {
      name: language === 'id' ? 'Biaya Tetap' : 'Fixed Cost',
      val: Number((finance.monthlyFixedCostIdr / 1_000_000).toFixed(1)),
      color: '#025aab',
    },
  ];

  // Cumulative 5-Year Cash Curve starting at Tahun 0 = -Capex through Tahun 5 (academic financial PDF format)
  const cumulativeCurveData = [
    {
      name: 'T0',
      cashM: Number((-simParams.initialCapexIdr / 1_000_000).toFixed(1)),
    },
    ...finance.projections.map((p) => ({
      name: `T${p.year}`,
      cashM: Number((p.cumulativeCashIdr / 1_000_000).toFixed(1)),
    })),
  ];

  // Explicit Clinic Staffing & Financial Management Roster (Operational Sustainability Allocation)
  const staffingRoster = [
    {
      role: language === 'id' ? 'Dokter Umum (Staff Medis)' : 'General Practitioners (Medical)',
      count: `${simParams.doctors} orang`,
      color: '#F8FAFC',
      share: '32%',
    },
    {
      role: language === 'id' ? 'Suster Perawat (Pengantar dan Klinis)' : 'Nurses (Escort and Clinical)',
      count: `${simParams.nurses} orang`,
      color: '#025aab',
      share: '16%',
    },
    {
      role: language === 'id' ? 'Maintenance (Teknisi Clinical Engineer)' : 'Maintenance (Clinical Engineer)',
      count: '1 orang',
      color: '#F59E0B',
      share: '10%',
    },
    {
      role: language === 'id' ? 'Manajemen Keuangan dan Kasir' : 'Financial Management and Admin',
      count: '1 orang',
      color: '#6366F1',
      share: '10%',
    },
    {
      role: language === 'id' ? 'Satpam Keamanan dan Parkir' : 'Security and Parking Officer',
      count: '1 orang',
      color: '#1E3A5F',
      share: '7%',
    },
    {
      role: language === 'id' ? 'Utilitas AC, Filter HEPA, dan Limbah B3' : 'AC Utilities, HEPA Filter, Medical Waste',
      count: 'Operasional',
      color: '#64748B',
      share: '25%',
    },
  ];

  const applyBusinessCase = (arrivals: number, revenue: number) => {
    updateSimParam('arrivals', arrivals);
    updateSimParam('revenuePerVisitIdr', revenue);
  };

  return (
    <aside className="fixed inset-x-2 bottom-16 max-h-[54vh] sm:inset-x-auto sm:top-16 sm:right-4 sm:bottom-auto sm:w-[415px] sm:max-h-[calc(100vh-92px)] z-20 overflow-y-auto rounded-lg bg-[#0B1724] border border-[#025aab] p-3.5 sm:p-4 text-slate-100 shadow-2xl space-y-4">
      <div className="space-y-2.5">
        <div>
          <h3 className="text-sm font-bold text-slate-50">{t.feasibility.title}</h3>
          <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
            {t.feasibility.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-md bg-slate-900 p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('business')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-semibold transition-colors ${
              activeTab === 'business'
                ? 'bg-[#3d4ee8] text-white'
                : 'text-slate-300 hover:bg-[#025aab]/30'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>{language === 'id' ? 'Model Bisnis' : 'Business Model'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('academic')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-semibold transition-colors ${
              activeTab === 'academic'
                ? 'bg-[#3d4ee8] text-white'
                : 'text-slate-300 hover:bg-[#025aab]/30'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>{language === 'id' ? '6 Kategori Kelayakan' : '6 Feasibility Pillars'}</span>
          </button>
        </div>
      </div>

      {activeTab === 'business' ? (
        <div className="space-y-4">
          {/* Quick Interactive Business Scenarios */}
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">
              {language === 'id' ? 'Uji Cepat Skenario Bisnis' : 'Quick Business Scenarios'}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => applyBusinessCase(25, 225000)}
                className="px-2 py-1.5 rounded border border-slate-700 bg-slate-900 hover:border-[#3d4ee8] text-[11px] font-medium text-left"
              >
                {language === 'id' ? 'Normal 25 pasien (Rp225 rb)' : 'Normal 25 patients (Rp225k)'}
              </button>
              <button
                type="button"
                onClick={() => applyBusinessCase(32, 225000)}
                className="px-2 py-1.5 rounded border border-slate-700 bg-slate-900 hover:border-[#3d4ee8] text-[11px] font-medium text-left"
              >
                {language === 'id' ? 'Optimal 32 pasien (Rp225 rb)' : 'Optimal 32 patients (Rp225k)'}
              </button>
              <button
                type="button"
                onClick={() => applyBusinessCase(45, 225000)}
                className="px-2 py-1.5 rounded border border-slate-700 bg-slate-900 hover:border-[#3d4ee8] text-[11px] font-medium text-left"
              >
                {language === 'id' ? 'Lonjakan Karhutla 45 pasien' : 'Karhutla Surge 45 patients'}
              </button>
              <button
                type="button"
                onClick={() => applyBusinessCase(25, 175000)}
                className="px-2 py-1.5 rounded border border-slate-700 bg-slate-900 hover:border-[#3d4ee8] text-[11px] font-medium text-left"
              >
                {language === 'id' ? 'Tarif Terjangkau (Rp175 rb)' : 'Subsidized Tariff (Rp175k)'}
              </button>
            </div>
          </div>

          {/* 1. Unit Economics Visual Card */}
          <div className="rounded-lg border border-[#025aab] bg-slate-900 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-200">
                {language === 'id' ? 'Ekonomi per 1 Kunjungan Pasien' : 'Unit Economics per Patient Visit'}
              </span>
              <span className="text-[11px] font-bold text-[#6d7bf0]">
                Margin {formatIdrThousands(contributionMargin)} ({marginPct}%)
              </span>
            </div>
            <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-800">
              <div style={{ width: `${marginPct}%` }} className="bg-[#3d4ee8] h-full transition-all" />
              <div style={{ width: `${Math.max(0, 100 - marginPct)}%` }} className="bg-amber-500 h-full transition-all" />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>{language === 'id' ? 'Tarif' : 'Tariff'}: {formatIdrThousands(simParams.revenuePerVisitIdr)}</span>
              <span>{language === 'id' ? 'Obat dan BHP' : 'Supplies'}: {formatIdrThousands(simParams.variableCostPerVisitIdr)}</span>
              <span className="text-blue-200 font-semibold">+{formatIdrThousands(contributionMargin)}</span>
            </div>
          </div>

          {/* 2. Break-Even Visual Progress Gauge */}
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-slate-200">
                  {language === 'id' ? 'Pencapaian Titik Impas Bulanan' : 'Monthly Break Even Progress'}
                </p>
                <p className="text-[10px] text-slate-400">
                  {finance.monthlyVisits} dari {Number.isFinite(finance.breakEvenVisitsPerMonth) ? finance.breakEvenVisitsPerMonth : '-'} kunjungan ({dailyBep} pasien selesai per hari)
                </p>
              </div>
              <div
                className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-bold ${
                  isSurplus ? 'bg-[#3d4ee8]/30 text-blue-200' : 'bg-red-950/70 text-red-300'
                }`}
              >
                {isSurplus ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                <span>{formatIdrMillions(finance.monthlyOperatingBalanceIdr)}</span>
              </div>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                style={{ width: `${Math.min(100, bepProgress)}%` }}
                className={`h-full transition-all ${isSurplus ? 'bg-[#3d4ee8]' : 'bg-amber-500'}`}
              />
            </div>
          </div>

          {/* 3. Five-Year Cumulative Cash Curve (T0 -Capex to T5, PDF Financial Curve Style) */}
          <div className="rounded-lg border border-[#025aab] bg-slate-900 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-slate-100">
                {t.feasibility.fiveYearTitle} (T0 hingga T5)
              </p>
              <span className="text-[10px] font-semibold text-[#6d7bf0]">
                {paybackYears && paybackYears <= 5
                  ? `Payback ~${paybackYears.toFixed(1)} thn`
                  : language === 'id'
                  ? 'Belum balik modal 5 thn'
                  : 'Payback exceeds 5 yrs'}
              </span>
            </div>
            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cumulativeCurveData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cashFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3d4ee8" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#025aab" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} />
                  <YAxis stroke="#94A3B8" fontSize={10} />
                  <ReferenceLine y={0} stroke="#F59E0B" strokeDasharray="4 3" strokeWidth={1.5} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1724',
                      borderColor: '#3d4ee8',
                      fontSize: '11px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="cashM"
                    stroke="#3d4ee8"
                    strokeWidth={2.5}
                    fill="url(#cashFill)"
                    dot={{ r: 3.5, fill: '#6d7bf0', stroke: '#FFFFFF', strokeWidth: 1 }}
                    name="Kas Kumulatif Rp Juta"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>Investasi Awal T0: {formatIdrMillions(-simParams.initialCapexIdr)}</span>
              <span>Posisi T5: {formatIdrMillions(finance.projections[4]?.cumulativeCashIdr ?? 0)}</span>
            </div>
          </div>

          {/* 4. Staffing Organization & Financial Management Breakdown */}
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 font-semibold text-slate-100">
                <Users className="w-3.5 h-3.5 text-[#6d7bf0]" />
                <span>{language === 'id' ? 'Organisasi SDM dan Alokasi Biaya Tetap' : 'Staffing Roster and Fixed Cost Allocation'}</span>
              </span>
              <span className="font-mono text-slate-300">{formatIdrMillions(simParams.fixedMonthlyCostIdr)}</span>
            </div>
            <div className="space-y-1.5">
              {staffingRoster.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px] bg-slate-950/70 rounded px-2 py-1.5 border border-slate-800/80">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0 border border-slate-600" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-200 truncate">{item.role}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 font-mono text-[10px]">
                    <span className="text-blue-200">{item.count}</span>
                    <span className="text-slate-400">{item.share}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Monthly Revenue vs Cost Bar Chart */}
          <div>
            <p className="text-[11px] font-semibold text-slate-300 mb-1.5">
              {language === 'id' ? 'Perbandingan Arus Kas Bulanan (Rp Juta)' : 'Monthly Cash Comparison (Rp Million)'}
            </p>
            <div className="h-24 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyComparisonData} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} />
                  <YAxis stroke="#64748B" fontSize={10} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1724',
                      borderColor: '#025aab',
                      fontSize: '11px',
                    }}
                  />
                  <Bar dataKey="val" radius={[4, 4, 0, 0]} name="Rp Juta">
                    {monthlyComparisonData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 6. Editable Financial Inputs */}
          <div className="rounded border border-slate-800 bg-slate-900 p-3 space-y-2 text-xs">
            <p className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
              {t.feasibility.financialInputs}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[10px] text-slate-400 block">{t.feasibility.revenuePerVisit}</span>
                <input
                  type="number"
                  step={10000}
                  min={20000}
                  value={simParams.revenuePerVisitIdr}
                  onChange={(e) => updateSimParam('revenuePerVisitIdr', Number(e.target.value) || 0)}
                  className="w-full rounded bg-slate-950 border border-slate-700 px-2 py-1 text-xs font-mono text-slate-100"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-slate-400 block">{t.feasibility.variableCost}</span>
                <input
                  type="number"
                  step={5000}
                  min={0}
                  value={simParams.variableCostPerVisitIdr}
                  onChange={(e) => updateSimParam('variableCostPerVisitIdr', Number(e.target.value) || 0)}
                  className="w-full rounded bg-slate-950 border border-slate-700 px-2 py-1 text-xs font-mono text-slate-100"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-slate-400 block">{t.feasibility.fixedMonthly}</span>
                <input
                  type="number"
                  step={5000000}
                  min={10000000}
                  value={simParams.fixedMonthlyCostIdr}
                  onChange={(e) => updateSimParam('fixedMonthlyCostIdr', Number(e.target.value) || 0)}
                  className="w-full rounded bg-slate-950 border border-slate-700 px-2 py-1 text-xs font-mono text-slate-100"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-slate-400 block">{t.feasibility.operatingDays}</span>
                <input
                  type="number"
                  step={1}
                  min={15}
                  max={30}
                  value={simParams.operatingDaysPerMonth}
                  onChange={(e) => updateSimParam('operatingDaysPerMonth', Number(e.target.value) || 26)}
                  className="w-full rounded bg-slate-950 border border-slate-700 px-2 py-1 text-xs font-mono text-slate-100"
                />
              </label>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="rounded border border-slate-800 bg-slate-900 p-2.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-100">{cat.title[language]}</span>
                <span
                  className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${
                    badgeStyle[cat.status]
                  }`}
                >
                  {t.feasibilityStates[cat.status]}
                </span>
              </div>
              <p className="text-[11px] text-slate-200 leading-snug">{cat.summary[language]}</p>
              <p className="text-[10px] text-[#8c98f5] leading-snug">
                <strong className="font-semibold">{t.feasibility.supportedLabel}:</strong>{' '}
                {cat.supportedFinding[language]}
              </p>
              <p className="text-[10px] text-slate-400 leading-snug">
                <strong className="font-semibold">{t.feasibility.unresolvedLabel}:</strong>{' '}
                {cat.unresolvedRequirement[language]}
              </p>
            </div>
          ))}
        </div>
      )}

      <p className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-800 pt-2">
        {t.feasibility.disclaimer}
      </p>
    </aside>
  );
}
