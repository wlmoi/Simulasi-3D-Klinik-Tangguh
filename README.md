# Studi Kelayakan dan Perencanaan Klinik Pratama Tangguh Karhutla di Desa Pangkalan Panduk, Kabupaten Pelalawan, Riau

Institut Teknologi Bandung · Made by William Anthony · https://wlmoi.vercel.app

## Overview

Interactive 3D Clinical Engineering Simulator combining MapLibre GL JS geographic visualization, Three.js and React Three Fiber architectural modeling, an independent discrete-event patient flow simulation engine, a particulate mass balance air quality model, and a six-category academic feasibility framework.

Core message: **Understand the clinic before it is built.**

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in a desktop browser.

```bash
npm test
npm run build
```

## Architecture and Modules

- **Geographic Visualization (`src/components/geo/GeographicViewport.tsx`, `src/data/geoDatabase.ts`)**: MapLibre GL JS with OpenStreetMap raster tiles and embedded Natural Earth public domain GeoJSON fallback. Verified anchors include the Pelalawan Kominfo 2025 tower reference (`0.17218 N, 102.29366 E`, not a selected land parcel) and Puskesmas Kerumutan (`0.0236 S, 102.3721 E`, Desa Pangkalan Panduk area `75.72 km2`). Layers lacking verified local geometry explicitly declare verification requirements rather than inventing points.
- **3D Architectural Model (`src/components/scene/`)**: Original procedural PBR 160 m2 (16 m x 10 m) single-story Indonesian rural clinic with tropical pitched roof, overhangs, rainwater gutters, accessible ramp, ambulance bay, external utilities (water storage, backup generator, medical waste B3 shelter), and 10 individually selectable furnished rooms. Includes 6 viewing modes: Exterior, Cutaway, Orthographic Floor Plan, Eye-Level Walkthrough (collision-clamped), Exploded View, and Engineering View.
- **Discrete-Event Simulation (`src/engines/simulationEngine.ts`)**: Deterministic patient arrivals, registration (3 min), shared nurse pool for triage and treatment (12 min), parallel consultation constrained by `min(doctors, rooms, 2)` at 80% productivity, equipment constraint, and complete patient accounting (`completed + referrals + remaining === arrivals`). Theoretical capacity: `2 x 6 x 60 x 0.8 / 15 = 38.4` consultations per day.
- **Air Quality Mass Balance (`src/engines/airQualityEngine.ts`)**: Single-zone well-mixed particulate model `dC/dt = a(Cout - C) - kC` demonstrating HEPA filtration, filter degradation, and power outage impact. Conceptual illustration only, not CFD or regulatory ventilation certification.
- **Economics and Feasibility (`src/engines/financeEngine.ts`)**: Illustrative editable financial calculator (`Rp120.000` revenue, `Rp25.000` variable cost, `Rp55.000.000` monthly fixed cost -> `579` visits per month operating break-even) and honest six-category academic feasibility assessment.
- **9-Chapter Guided Tour (`src/data/tourChapters.ts`, `src/components/ui/TourPlaybackBar.tsx`)**: Authoritative 255-second timeline with deterministic chapter seeking, pause and free inspection, speed control, synchronized bilingual subtitles and browser speech synthesis narration, and strict punctuation compliance.

## Known Limitations

This application is an academic conceptual planning demonstrator. It is not a certified clinical protocol, detailed architectural construction drawing, approved land parcel, or final investment feasibility study.
