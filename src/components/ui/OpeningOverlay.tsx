'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import {
  UI_TEXT,
  OFFICIAL_PROJECT_TITLE,
  GROUP_LABEL,
  AUTHOR_CREDIT,
  PORTFOLIO_DISPLAY,
  PORTFOLIO_URL,
  ANTIGRAVITY_URL,
} from '@/data/translations';
import { ClinicLogo, WAMonogram, AntigravityLogo } from '@/components/branding/Logos';
import { Play, Compass, ShieldCheck, Activity, Building2 } from 'lucide-react';

export function OpeningOverlay() {
  const language = useSimulatorStore((s) => s.language);
  const startGuidedTour = useSimulatorStore((s) => s.startGuidedTour);
  const exploreFreely = useSimulatorStore((s) => s.exploreFreely);

  const t = UI_TEXT[language];

  const highlights = [
    {
      icon: Building2,
      value: '160 m²',
      label: language === 'id' ? 'Klinik Pratama Tropis' : 'Tropical Primary Clinic',
    },
    {
      icon: ShieldCheck,
      value: 'HEPA PM2.5',
      label: language === 'id' ? 'Ketangguhan Asap Karhutla' : 'Wildfire Haze Resilience',
    },
    {
      icon: Activity,
      value: '3D Live',
      label: language === 'id' ? 'Alur Pasien dan Kelayakan' : 'Patient Flow and Feasibility',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55 }}
      className="fixed inset-0 z-20 overflow-y-auto flex flex-col justify-between pt-16 sm:pt-20 pb-6 sm:pb-8 px-4 sm:px-8 md:px-14 bg-gradient-to-r from-[#0B1724]/95 via-[#0B1724]/75 to-[#0B1724]/30 sm:to-transparent"
    >
      <div className="hidden sm:block" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="pointer-events-auto max-w-2xl space-y-3.5 sm:space-y-5 my-auto py-4"
      >
        {/* Clinical Academic Identity Badge */}
        <div className="inline-flex items-center gap-2.5 rounded-full bg-[#0B1724] border border-[#025aab] px-3 py-1.5 shadow-lg max-w-full">
          <ClinicLogo className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
          <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.14em] text-[#6d7bf0] font-semibold leading-tight">
            {GROUP_LABEL[language]}
          </span>
        </div>

        {/* Main Hero Title */}
        <div className="space-y-1.5 sm:space-y-2">
          <h2 className="text-3xl sm:text-[44px] md:text-[56px] leading-[1.06] font-bold tracking-tight text-slate-50">
            {t.heroTitle}
          </h2>
          <p className="text-base sm:text-[20px] md:text-[22px] text-blue-100 font-normal leading-snug">
            {t.heroSubtitle}
          </p>
        </div>

        {/* Animated Clinical ECG Precision Pulse Line */}
        <div className="w-56 sm:w-72 h-6 sm:h-7 overflow-hidden">
          <svg viewBox="0 0 320 32" fill="none" className="w-full h-full" aria-hidden="true">
            <motion.path
              d="M0 16 H78 L90 16 L98 5 L108 27 L117 11 L126 16 H204 L214 16 L221 7 L230 25 L238 13 L246 16 H320"
              stroke="#3d4ee8"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="420"
              initial={{ strokeDashoffset: 420, opacity: 0.4 }}
              animate={{ strokeDashoffset: 0, opacity: 1 }}
              transition={{ duration: 1.6, ease: 'easeInOut' }}
            />
          </svg>
        </div>

        {/* Official Project Title */}
        <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
          {OFFICIAL_PROJECT_TITLE}
        </p>

        {/* Three Quality Pillars */}
        <div className="grid grid-cols-3 gap-2.5 max-w-xl pt-1">
          {highlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2 + idx * 0.1 }}
                className="rounded-lg bg-[#0B1724] border border-slate-800 px-3 py-2.5 shadow-md"
              >
                <div className="flex items-center gap-1.5 text-[#6d7bf0]">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-xs font-bold text-slate-100">{item.value}</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 leading-tight">{item.label}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Primary & Secondary Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={startGuidedTour}
            className="flex items-center gap-2.5 rounded-md bg-[#3d4ee8] hover:bg-[#025aab] text-white px-6 py-3.5 text-sm font-semibold shadow-xl transition-colors"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{t.playGuidedTour}</span>
          </button>

          <button
            type="button"
            onClick={exploreFreely}
            className="flex items-center gap-2 rounded-md bg-[#0B1724] hover:bg-[#025aab]/40 text-slate-100 border border-[#025aab] px-5 py-3.5 text-sm font-medium transition-colors"
          >
            <Compass className="w-4 h-4 text-[#6d7bf0]" />
            <span>{t.exploreFreely}</span>
          </button>
        </div>
      </motion.div>

      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
        <span>{t.conceptualNotice}</span>
        <div className="flex flex-wrap items-center gap-2.5 text-slate-300">
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-[#6d7bf0] transition-colors"
          >
            <WAMonogram className="w-5 h-5" />
            <span>{AUTHOR_CREDIT}</span>
            <span className="text-[#6d7bf0]">{PORTFOLIO_DISPLAY}</span>
          </a>
          <a
            href={ANTIGRAVITY_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Built with Google Antigravity"
            className="flex items-center gap-1.5 rounded bg-slate-900 border border-slate-700 hover:border-[#3d4ee8] px-2 py-0.5 text-[11px] text-slate-200 hover:text-white transition-colors"
          >
            <span className="text-slate-400">with</span>
            <AntigravityLogo className="w-4 h-4" />
            <span>Antigravity</span>
          </a>
        </div>
      </div>
    </motion.div>
  );
}
