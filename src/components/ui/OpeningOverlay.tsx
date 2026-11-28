'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import {
  UI_TEXT,
  OFFICIAL_PROJECT_TITLE,
  INSTITUTION_NAME,
  AUTHOR_CREDIT,
  PORTFOLIO_DISPLAY,
  PORTFOLIO_URL,
} from '@/data/translations';
import { ClinicLogo, WAMonogram } from '@/components/branding/Logos';
import { Play, Compass } from 'lucide-react';

export function OpeningOverlay() {
  const language = useSimulatorStore((s) => s.language);
  const startGuidedTour = useSimulatorStore((s) => s.startGuidedTour);
  const exploreFreely = useSimulatorStore((s) => s.exploreFreely);

  const t = UI_TEXT[language];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between pt-20 pb-8 px-8 md:px-14 bg-gradient-to-r from-[#0B1724]/88 via-[#0B1724]/45 to-transparent"
    >
      <div />

      {/* Minimal Opening Composition (Section 03 & 17) */}
      <div className="pointer-events-auto max-w-2xl space-y-5">
        <div className="flex items-center gap-3">
          <ClinicLogo className="w-10 h-10" />
          <span className="text-xs uppercase tracking-[0.22em] text-teal-400 font-semibold">
            {INSTITUTION_NAME}
          </span>
        </div>

        <h2 className="text-[44px] md:text-[56px] leading-[1.05] font-bold tracking-tight text-slate-50">
          {t.heroTitle}
        </h2>

        <p className="text-[20px] md:text-[22px] text-slate-200 font-normal leading-snug">
          {t.heroSubtitle}
        </p>

        <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
          {OFFICIAL_PROJECT_TITLE}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={startGuidedTour}
            className="flex items-center gap-2.5 rounded-md bg-teal-700 hover:bg-teal-600 text-white px-6 py-3.5 text-sm font-semibold shadow-xl transition-colors"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{t.playGuidedTour}</span>
          </button>

          <button
            type="button"
            onClick={exploreFreely}
            className="flex items-center gap-2 rounded-md bg-[#0B1724]/85 hover:bg-slate-800 text-slate-100 border border-slate-600 px-5 py-3.5 text-sm font-medium transition-colors"
          >
            <Compass className="w-4 h-4 text-teal-400" />
            <span>{t.exploreFreely}</span>
          </button>
        </div>
      </div>

      {/* Bottom understated branding & conceptual notice */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
        <span>{t.conceptualNotice}</span>
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-slate-300 hover:text-teal-300 transition-colors"
        >
          <WAMonogram className="w-5 h-5" />
          <span>{AUTHOR_CREDIT}</span>
          <span className="text-teal-400">· {PORTFOLIO_DISPLAY}</span>
        </a>
      </div>
    </motion.div>
  );
}
