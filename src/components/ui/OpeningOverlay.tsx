'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { formatVillagePopulation, PANGKALAN_PANDUK_POPULATION, KERUMUTAN_STUDY_ROWS, KERUMUTAN_STUDY_TOTALS } from '@/data/clinicPopulation';
import {
  UI_TEXT,
  OFFICIAL_PROJECT_TITLE,
  GROUP_LABEL,
  AUTHOR_CREDIT,
  PORTFOLIO_URL,
  ANTIGRAVITY_URL,
} from '@/data/translations';
import { ClinicLogo, WAMonogram, AntigravityLogo } from '@/components/branding/Logos';
import { Play, Compass, ShieldCheck, Activity, Building2, Box, ArrowRight, MapPin, Users } from 'lucide-react';

export function OpeningOverlay({ mapSourceCredit }: { mapSourceCredit: string }) {
  const language = useSimulatorStore((s) => s.language);
  const startGuidedTour = useSimulatorStore((s) => s.startGuidedTour);
  const exploreFreely = useSimulatorStore((s) => s.exploreFreely);
  const setActiveModule = useSimulatorStore((s) => s.setActiveModule);
  const setViewingMode = useSimulatorStore((s) => s.setViewingMode);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 1650);
    return () => window.clearTimeout(timer);
  }, []);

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
      label: language === 'id' ? 'Proteksi Asap Karhutla' : 'Wildfire Haze Protection',
    },
    {
      icon: Activity,
      value: language === 'id' ? 'Simulasi 3D' : 'Live 3D',
      label: language === 'id' ? 'Alur Pasien & CE' : 'Patient Flow & CE',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55 }}
      className="fixed inset-0 z-20 flex flex-col justify-between overflow-y-auto overscroll-contain pt-16 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pt-20 sm:pb-8 px-4 sm:px-8 md:px-14 bg-gradient-to-br from-[#07111D]/96 via-[#0B1724]/88 to-[#0B1724]/55 sm:to-[#091522]/45"
    >
      {/* Animated Ambient Medical-Tech Glow Orbs & Blueprint Grid */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10" aria-hidden="true">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #60A5FA 1px, transparent 1px), linear-gradient(to bottom, #60A5FA 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.18, 1], opacity: [0.34, 0.58, 0.34] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 -left-24 w-72 h-72 sm:w-[440px] sm:h-[440px] rounded-full bg-[#3d4ee8]/35 blur-[90px]"
        />
        <motion.div
          animate={{ scale: [1.1, 0.95, 1.1], opacity: [0.26, 0.48, 0.26] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
          className="absolute bottom-8 -right-20 w-64 h-64 sm:w-[380px] sm:h-[380px] rounded-full bg-[#025aab]/40 blur-[95px]"
        />
      </div>

      {/* Brief Cinematic Web Intro Splash (auto-clears in 1.65s or click to skip) */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="web-intro-splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            onClick={() => setShowSplash(false)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07111D] px-6 text-center cursor-pointer"
          >
            <div className="relative flex items-center justify-center mb-5">
              <motion.span
                initial={{ scale: 0.7, opacity: 0.8 }}
                animate={{ scale: [0.85, 1.65], opacity: [0.65, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
                className="absolute w-24 h-24 rounded-full border-2 border-[#3d4ee8]/70"
              />
              <motion.span
                initial={{ scale: 0.7, opacity: 0.6 }}
                animate={{ scale: [0.85, 2.1], opacity: [0.45, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut', delay: 0.35 }}
                className="absolute w-24 h-24 rounded-full border border-sky-400/50"
              />
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
                className="relative flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-[#0F2342] to-[#0B1724] border border-[#3d4ee8] shadow-[0_0_40px_rgba(61,78,232,0.6)]"
              >
                <ClinicLogo className="w-12 h-12" />
              </motion.div>
            </div>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="text-2xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-blue-100 to-[#8b98ff] bg-clip-text text-transparent"
            >
              {OFFICIAL_PROJECT_TITLE}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.48 }}
              className="mt-2 text-xs sm:text-sm uppercase tracking-[0.22em] text-blue-200/80 font-semibold"
            >
              Pangkalan Panduk  Pelalawan  Riau
            </motion.p>
            <div className="mt-5 w-48 h-1 rounded-full bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 1.45, ease: 'easeInOut' }}
                className="h-full w-full bg-gradient-to-r from-[#025aab] via-[#3d4ee8] to-sky-400"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="hidden sm:block" />

      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="pointer-events-auto max-w-2xl space-y-4 sm:space-y-5 my-auto py-3"
      >
        {/* Glowing Academic Identity Pill */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="inline-flex items-center gap-2.5 rounded-full bg-[#0B1724]/95 border border-[#3d4ee8]/70 px-3.5 py-1.5 shadow-[0_0_24px_rgba(61,78,232,0.35)] max-w-full"
        >
          <ClinicLogo className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
          <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.14em] text-blue-200 font-semibold leading-tight">
            <span className="sm:hidden">{language === 'id' ? 'EB4013 Kelompok 5' : 'EB4013 Group 5'}</span>
            <span className="hidden sm:inline">{GROUP_LABEL[language]}</span>
          </span>
        </motion.div>

        {/* Main Hero Title with Subtle Luminous Gradient */}
        <div className="space-y-1.5 sm:space-y-2">
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14 }}
            className="text-[clamp(1.625rem,7.5vw,2rem)] sm:text-[46px] md:text-[56px] leading-[1.05] font-extrabold tracking-tight bg-gradient-to-r from-white via-blue-100 to-[#8b98ff] bg-clip-text text-transparent drop-shadow-[0_2px_18px_rgba(61,78,232,0.4)]"
          >
            {OFFICIAL_PROJECT_TITLE}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22 }}
            className="text-sm sm:text-[19px] md:text-[21px] text-blue-100/95 font-medium leading-snug"
          >
            {t.heroSubtitle}
          </motion.p>
        </div>

        {/* Continuous Glowing Animated Clinical ECG Heartbeat Line */}
        <div className="w-52 sm:w-80 h-6 sm:h-7 overflow-hidden">
          <svg
            viewBox="0 0 320 32"
            fill="none"
            className="w-full h-full drop-shadow-[0_0_8px_rgba(61,78,232,0.9)]"
            aria-hidden="true"
          >
            <path
              d="M0 16 H78 L90 16 L98 5 L108 27 L117 11 L126 16 H204 L214 16 L221 7 L230 25 L238 13 L246 16 H320"
              stroke="#1E3A5F"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <motion.path
              d="M0 16 H78 L90 16 L98 5 L108 27 L117 11 L126 16 H204 L214 16 L221 7 L230 25 L238 13 L246 16 H320"
              stroke="#6d7bf0"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="420"
              initial={{ strokeDashoffset: 420, opacity: 0.4 }}
              animate={{ strokeDashoffset: [420, 0, 0], opacity: [0.4, 1, 0.7] }}
              transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 0.6, ease: 'easeInOut' }}
            />
          </svg>
        </div>

        {/* Strategic Village Location Highlight Banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.26 }}
          className="inline-flex items-start sm:items-center gap-2 rounded-lg bg-[#0F2342]/90 border border-[#025aab] px-3 py-2 text-xs text-blue-100 shadow-[0_0_20px_rgba(2,90,171,0.3)] max-w-xl"
        >
          <MapPin className="w-4 h-4 text-[#6d7bf0] shrink-0 mt-0.5 sm:mt-0" />
          <span className="leading-relaxed">
            Pangkalan Panduk, Pelalawan, Riau
          </span>
        </motion.div>

        <section className="w-fit max-w-full rounded-lg border border-emerald-400/55 bg-[#0B1724]/95 px-3 py-2.5 text-emerald-100">
          <div className="flex items-start gap-2.5">
            <Users aria-hidden className="mt-0.5 size-5 shrink-0 text-emerald-300" />
            <div>
              <strong className="block text-base font-extrabold tabular-nums">
                {KERUMUTAN_STUDY_TOTALS.within15.toLocaleString(language === 'id' ? 'id-ID' : 'en-GB')}{' '}
                {language === 'id' ? 'penduduk dalam jarak 15 km dari klinik' : 'residents within 15 km of the clinic'}
              </strong>
            </div>
          </div>
          <details className="mt-1.5 text-xs">
            <summary className="w-fit cursor-pointer rounded py-1 font-medium underline underline-offset-2">
              {language === 'id' ? 'Rincian wilayah dan sumber' : 'Area breakdown and sources'}
            </summary>
            <p className="my-1 text-slate-200">
              {language === 'id'
                ? 'Data 2023. Kajian 15 km mencakup 6 desa. Kantor Desa Pangkalan Panduk digunakan sebagai titik acuan lokasi klinik. Jarak diukur lurus antar kantor desa, bukan lewat jalan. Angka menjumlahkan seluruh penduduk desa terpilih, bukan proyeksi kunjungan atau cakupan resmi.'
                : '2023 data. The 15 km study area includes 6 villages. Pangkalan Panduk village office represents the clinic location. Distances are measured in a straight line between village offices, not by road. Counts represent whole villages, not projected visits or official service coverage.'}
            </p>
            <ul className="divide-y divide-slate-800">
              {KERUMUTAN_STUDY_ROWS.map(({ name, population, km }) => (
                <li key={name} className="flex flex-wrap justify-between gap-x-3 py-1">
                  <span>{name}</span>
                  <span className="tabular-nums">
                    {km.toLocaleString(language === 'id' ? 'id-ID' : 'en-GB', { maximumFractionDigits: 1 })} km ·{' '}
                    {population.toLocaleString(language === 'id' ? 'id-ID' : 'en-GB')}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-slate-200">
              {language === 'id' ? 'Dalam kajian 10 km: ' : 'Within the 10 km study area: '}
              <b>{KERUMUTAN_STUDY_TOTALS.within10.toLocaleString(language === 'id' ? 'id-ID' : 'en-GB')}</b>
              {language === 'id' ? ' penduduk di 3 desa, termasuk ' : ' residents in 3 villages, including '}
              {formatVillagePopulation(language)}{language === 'id' ? ' penduduk Pangkalan Panduk.' : ' residents of Pangkalan Panduk.'}
            </p>
            <p className="my-1 text-slate-200">
              {language === 'id'
                ? 'Jumlah penjumlahan 9 desa dan 1 kelurahan: '
                : 'Sum across 9 villages and 1 urban ward: '}
              <b>{KERUMUTAN_STUDY_TOTALS.byVillage.toLocaleString(language === 'id' ? 'id-ID' : 'en-GB')}</b>.
              {language === 'id'
                ? ' Baris total BPS tercetak 24.144, sehingga angka agregat perlu dikonfirmasi.'
                : ' The published BPS total reads 24,144 and needs reconciliation.'}
            </p>
            <a href={PANGKALAN_PANDUK_POPULATION.source} target="_blank" rel="noreferrer"
              className="inline-block rounded py-1 font-medium underline underline-offset-2">
              {language === 'id' ? 'BPS, Tabel 1.3 dan 3.1' : 'BPS, Tables 1.3 and 3.1'}
            </a>
          </details>
        </section>

        {/* Three Glowing Quality Pillars (Responsive Grid) */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-xl pt-0.5">
          {highlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.3 + idx * 0.08 }}
                className="rounded-lg bg-[#0B1724]/95 border border-[#025aab]/70 hover:border-[#3d4ee8] px-2.5 sm:px-3.5 py-2.5 shadow-[0_0_16px_rgba(61,78,232,0.18)] transition-colors"
              >
                <div className="flex items-center gap-1.5 text-[#6d7bf0]">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[11px] sm:text-xs font-bold text-white truncate">{item.value}</span>
                </div>
                <p className="text-[9.5px] sm:text-[10.5px] text-slate-300 mt-1 leading-tight">{item.label}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Glowing Primary & Secondary Actions (Full-width touch-friendly on Mobile!) */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => { setActiveModule('model3d'); setViewingMode('exterior'); }}
            className="flex min-h-12 items-center justify-center gap-2.5 rounded-lg border border-indigo-200/60 bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-950/60 transition-colors hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Box className="h-5 w-5" aria-hidden="true" />
            <span>{language === 'id' ? 'Lihat 3D' : 'View 3D'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={startGuidedTour}
            className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-indigo-400/50 bg-[#0B1724]/95 px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-800"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{t.playGuidedTour}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={exploreFreely}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#0B1724]/95 hover:bg-[#025aab]/40 text-slate-100 border border-[#025aab] hover:border-[#3d4ee8] px-5 py-3.5 text-sm font-semibold shadow-[0_0_16px_rgba(2,90,171,0.25)] transition-all"
          >
            <Compass className="w-4 h-4 text-[#6d7bf0]" />
            <span>{t.exploreFreely}</span>
          </motion.button>
        </div>
      </motion.div>

      <footer className="pointer-events-auto grid shrink-0 gap-2 border-t border-slate-700/80 pt-3 text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-2 text-slate-200">
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-[#6d7bf0] transition-colors font-medium"
          >
            <WAMonogram className="w-5 h-5" />
            <span>{AUTHOR_CREDIT}</span>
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
        <p className="text-[10px] leading-snug text-slate-300 sm:col-span-full">{mapSourceCredit}</p>
      </footer>
    </motion.div>
  );
}
