'use client';

import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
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
import { Briefcase, ClipboardCheck, TrendingUp, TrendingDown } from 'lucide-react';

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

  const projectionData = finance.projections.map((p) => ({
    name: `T${p.year}`,
    cashM: Number((p.cumulativeCashIdr / 1_000_000).toFixed(1)),
  }));

  // Illustrative monthly fixed cost breakdown
  const fixedBreakdown = [
    { label: language === 'id' ? 'Tenaga Medis dan Staf' : 'Medical and Clinic Staff', pct: 60, color: '#3d4ee8' },
    { label: language === 'id' ? 'Utilitas Listrik dan Air' : 'Power and Water Utilities', pct: 15, color: '#025aab' },
    { label: language === 'id' ? 'Pemeliharaan Alat dan HEPA' : 'Equipment and HEPA Filter', pct: 15, color: '#60A5FA' },
    { label: language === 'id' ? 'Administrasi dan Limbah B3' : 'Admin and Medical Waste', pct: 10, color: '#94A3B8' },
  ];

  const applyBusinessCase = (arrivals: number, revenue: number) => {
    updateSimParam('arrivals', arrivals);
    updateSimParam('revenuePerVisitIdr', revenue);
  };

  return (
    <aside className="fixed top-16 right-4 z-20 w-[410px] max-h-[calc(100vh-92px)] overflow-y-auto rounded-lg bg-[#0B1724]/96 border border-[#025aab]/80 p-4 text-slate-100 shadow-2xl space-y-4">
      {/* Header & Clean 2-Tab Switch */}
      <div className="space-y-2.5">
        <div>
          <h3 className="text-sm font-bold text-slate-50">{t.feasibility.title}</h3>
          <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
            {t.feasibility.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-md bg-slate-900/90 p-1 border border-slate-800">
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
                onClick={() => applyBusinessCase(25, 120000)}
                className="px-2 py-1.5 rounded border border-slate-700 bg-slate-900/80 hover:border-[#3d4ee8] text-[11px] font-medium text-left"
              >
                {language === 'id' ? 'Normal 25 pasien (Rp120 rb)' : 'Normal 25 patients (Rp120k)'}
              </button>
              <button
                type="button"
                onClick={() => applyBusinessCase(32, 120000)}
                className="px-2 py-1.5 rounded border border-slate-700 bg-slate-900/80 hover:border-[#3d4ee8] text-[11px] font-medium text-left"
              >
                {language === 'id' ? 'Optimal 32 pasien (Rp120 rb)' : 'Optimal 32 patients (Rp120k)'}
              </button>
              <button
                type="button"
                onClick={() => applyBusinessCase(45, 120000)}
                className="px-2 py-1.5 rounded border border-slate-700 bg-slate-900/80 hover:border-[#3d4ee8] text-[11px] font-medium text-left"
              >
                {language === 'id' ? 'Lonjakan Karhutla 45 pasien' : 'Karhutla Surge 45 patients'}
              </button>
              <button
                type="button"
                onClick={() => applyBusinessCase(25, 90000)}
                className="px-2 py-1.5 rounded border border-slate-700 bg-slate-900/80 hover:border-[#3d4ee8] text-[11px] font-medium text-left"
              >
                {language === 'id' ? 'Tarif Terjangkau (Rp90 rb)' : 'Subsidized Tariff (Rp90k)'}
              </button>
            </div>
          </div>

          {/* 1. Unit Economics Visual Card */}
          <div className="rounded-lg border border-[#025aab]/70 bg-slate-900/75 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-200">
                {language === 'id' ? 'Ekonomi per 1 Kunjungan Pasien' : 'Unit Economics per Patient Visit'}
              </span>
              <span className="text-[11px] font-bold text-[#6d7bf0]">
                Margin {formatIdrThousands(contributionMargin)} ({marginPct}%)
              </span>
            </div>
            {/* Visual Stacked Unit Bar */}
            <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-800">
              <div
                style={{ width: `${marginPct}%` }}
                className="bg-[#3d4ee8] h-full transition-all"
                title="Margin Kontribusi"
              />
              <div
                style={{ width: `${Math.max(0, 100 - marginPct)}%` }}
                className="bg-amber-500 h-full transition-all"
                title="Biaya Variabel Medis"
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>{language === 'id' ? 'Tarif' : 'Tariff'}: {formatIdrThousands(simParams.revenuePerVisitIdr)}</span>
              <span>{language === 'id' ? 'Obat dan BHP' : 'Supplies'}: {formatIdrThousands(simParams.variableCostPerVisitIdr)}</span>
              <span className="text-blue-200 font-semibold">+{formatIdrThousands(contributionMargin)}</span>
            </div>
          </div>

          {/* 2. Break-Even Visual Progress Gauge */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/75 p-3 space-y-2">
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

          {/* 3. Monthly Revenue vs Cost Bar Chart */}
          <div>
            <p className="text-[11px] font-semibold text-slate-300 mb-1.5">
              {language === 'id' ? 'Arus Kas Operasional Bulanan (Rp Juta)' : 'Monthly Operating Cash Comparison (Rp Million)'}
            </p>
            <div className="h-28 w-full">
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

          {/* 4. Illustrative Monthly Fixed Cost Allocation */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-200">
                {language === 'id' ? 'Struktur Biaya Tetap Bulanan (Ilustratif)' : 'Illustrative Fixed Cost Structure'}
              </span>
              <span className="font-mono text-slate-300">{formatIdrMillions(simParams.fixedMonthlyCostIdr)}</span>
            </div>
            <div className="w-full h-2.5 rounded-full overflow-hidden flex">
              {fixedBreakdown.map((b, i) => (
                <div key={i} style={{ width: `${b.pct}%`, backgroundColor: b.color }} />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              {fixedBreakdown.map((b, i) => (
                <div key={i} className="flex items-center gap-1.5 text-slate-300">
                  <span className="w-2 h-2 rounded-sm shrink-0" style={{ backgroundColor: b.color }} />
                  <span className="truncate">{b.label} ({b.pct}%)</span>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Five-Year Cumulative Cash Projection */}
          <div>
            <p className="text-[11px] font-semibold text-slate-300 mb-1.5">
              {t.feasibility.fiveYearTitle} (Rp Juta, Capex {formatIdrMillions(simParams.initialCapexIdr)})
            </p>
            <div className="h-28 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projectionData} margin={{ top: 4, right: 6, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} />
                  <YAxis stroke="#64748B" fontSize={10} />
                  <ReferenceLine y={0} stroke="#94A3B8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1724',
                      borderColor: '#025aab',
                      fontSize: '11px',
                    }}
                  />
                  <Bar dataKey="cashM" radius={[3, 3, 0, 0]} name="Kas Kumulatif Rp Juta">
                    {projectionData.map((d, idx) => (
                      <Cell key={`p-${idx}`} fill={d.cashM >= 0 ? '#3d4ee8' : '#DC2626'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 6. Editable Financial Inputs */}
          <div className="rounded border border-slate-800 bg-slate-900/55 p-3 space-y-2 text-xs">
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
        /* Tab 2: Six Academic Feasibility Categories */
        <div className="space-y-2.5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="rounded border border-slate-800 bg-slate-900/65 p-2.5 space-y-1.5"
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
