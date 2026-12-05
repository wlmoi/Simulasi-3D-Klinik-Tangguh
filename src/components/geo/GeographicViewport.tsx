'use client';

import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import {
  GEO_STOPS,
  HEALTHCARE_FACILITIES,
  GEO_LAYERS,
  PANGKALAN_PANDUK_ANCHOR,
  PUSKESMAS_KERUMUTAN_COORDS,
} from '@/data/geoDatabase';
import { UI_TEXT } from '@/data/translations';
import naturalEarthGeo from '@/data/naturalEarthGeo.json';
import { Layers, MapPin, Building2, AlertCircle, CheckCircle2, ArrowRight, Play, Sparkles, Home } from 'lucide-react';

const RESIDENT_CLUSTERS = [
  {
    id: 'dusun-1',
    name: { id: 'Permukiman Dusun I', en: 'Dusun I Settlement' },
    coords: [102.272, 0.178] as [number, number],
    note: {
      id: 'Permukiman warga sisi barat desa yang sangat terbantu dengan akses klinik dekat dan cepat',
      en: 'Western village households benefiting from rapid nearby primary care access',
    },
  },
  {
    id: 'dusun-2',
    name: { id: 'Permukiman Dusun II', en: 'Dusun II Settlement' },
    coords: [102.298, 0.191] as [number, number],
    note: {
      id: 'Warga utara desa kini tidak perlu menempuh 37 km ke kecamatan untuk pemeriksaan dasar',
      en: 'Northern households no longer need a 37 km trip to the subdistrict center for primary care',
    },
  },
  {
    id: 'dusun-3',
    name: { id: 'Permukiman Dusun III (Lintas Bono)', en: 'Dusun III (Lintas Bono)' },
    coords: [102.283, 0.156] as [number, number],
    note: {
      id: 'Pusat permukiman warga di sepanjang Jl. Lintas Bono tepat di sekitar lokasi strategis klinik',
      en: 'Core residential cluster along Jl. Lintas Bono surrounding the strategic clinic location',
    },
  },
  {
    id: 'dusun-4',
    name: { id: 'Permukiman Dusun IV', en: 'Dusun IV Settlement' },
    coords: [102.316, 0.168] as [number, number],
    note: {
      id: 'Warga dusun timur dan keluarga pekerja sekitar menyambut baik ruang aman asap karhutla dekat rumah',
      en: 'Eastern hamlet families welcome nearby wildfire smoke safe room and respiratory care',
    },
  },
];

const STRATEGIC_HIGHLIGHTS = [
  {
    id: 'residents',
    title: { id: 'Dikelilingi Permukiman Warga (Dusun I–IV)', en: 'Surrounded by Resident Settlements (Dusun I–IV)' },
    desc: { id: 'Warga desa mendapat akses layanan dokter dan ruang aman asap dalam hitungan menit', en: 'Local households reach doctor care and smoke safe space within minutes' },
  },
  {
    id: 'corridor',
    title: { id: 'Tepat di Koridor Jl. Lintas Bono', en: 'Along Main Jl. Lintas Bono Corridor' },
    desc: { id: 'Jalur utama desa memudahkan akses pasien, parkir, dan rujukan ambulans cepat', en: 'Primary village road enables easy patient arrival and rapid ambulance referral' },
  },
  {
    id: 'distance',
    title: { id: 'Memangkas Jarak 37 km ke Puskesmas', en: 'Bridges 37 km Gap to Puskesmas' },
    desc: { id: 'Menjawab kebutuhan layanan kesehatan primer langsung di Desa Pangkalan Panduk', en: 'Addresses primary care access directly inside Pangkalan Panduk Village' },
  },
  {
    id: 'resilience',
    title: { id: 'Siaga Ketangguhan Asap Karhutla', en: 'Wildfire Haze Resilience Ready' },
    desc: { id: 'Dilengkapi filtrasi HEPA PM2.5, oksigen medis, dan genset cadangan mandiri', en: 'Equipped with HEPA PM2.5 filtration, medical oxygen, and backup generator' },
  },
];

function createCirclePolygon(
  centerLng: number,
  centerLat: number,
  radiusKm: number,
  steps = 48
): GeoJSON.Feature<GeoJSON.Polygon> {
  const coords: [number, number][] = [];
  const kmPerDegLat = 111.32;
  const kmPerDegLng = 111.32 * Math.cos((centerLat * Math.PI) / 180);
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    coords.push([
      centerLng + (radiusKm / kmPerDegLng) * Math.cos(angle),
      centerLat + (radiusKm / kmPerDegLat) * Math.sin(angle),
    ]);
  }
  return {
    type: 'Feature',
    properties: { name: 'Candidate Planning Area' },
    geometry: {
      type: 'Polygon',
      coordinates: [coords],
    },
  };
}

export function GeographicViewport({ mapSourceCredit }: { mapSourceCredit: string }) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const residentMarkersRef = useRef<maplibregl.Marker[]>([]);
  const distanceMarkerRef = useRef<maplibregl.Marker | null>(null);
  const animTimersRef = useRef<number[]>([]);
  const [mapReady, setMapReady] = useState(false);
  const markerCopy = useRef(new Map<HTMLElement, { id: string; en: string }>());

  const [mapError, setMapError] = useState<string | null>(null);
  const [introAnimStep, setIntroAnimStep] = useState<number | null>(null);

  const language = useSimulatorStore((s) => s.language);
  const hasStarted = useSimulatorStore((s) => s.hasStarted);
  const activeGeoStopId = useSimulatorStore((s) => s.activeGeoStopId);
  const setActiveGeoStopId = useSimulatorStore((s) => s.setActiveGeoStopId);
  const activeGeoLayers = useSimulatorStore((s) => s.activeGeoLayers);
  const toggleGeoLayer = useSimulatorStore((s) => s.toggleGeoLayer);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);
  const enterClinicFromMap = useSimulatorStore((s) => s.enterClinicFromMap);
  const transitioningToClinic = useSimulatorStore((s) => s.transitioningToClinic);
  const tourActive = useSimulatorStore((s) => s.tourActive);
  const panelOpen = useSimulatorStore((s) => s.panelOpen);

  const t = UI_TEXT[language];
  useEffect(() => {
    for (const [element,copy] of markerCopy.current) element.textContent = copy[language];
  }, [language,mapReady]);

  const currentStop = GEO_STOPS.find((s) => s.id === activeGeoStopId) ?? GEO_STOPS[0];

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    try {
      const candidateGeoJson: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: [
          createCirclePolygon(PANGKALAN_PANDUK_ANCHOR[0], PANGKALAN_PANDUK_ANCHOR[1], 4.5),
          createCirclePolygon(PANGKALAN_PANDUK_ANCHOR[0], PANGKALAN_PANDUK_ANCHOR[1], 1.2),
        ],
      };

      // Curved dashed 37 km connector between Desa Pangkalan Panduk & Puskesmas Kerumutan
      const midLng = (PANGKALAN_PANDUK_ANCHOR[0] + PUSKESMAS_KERUMUTAN_COORDS[0]) / 2 + 0.018;
      const midLat = (PANGKALAN_PANDUK_ANCHOR[1] + PUSKESMAS_KERUMUTAN_COORDS[1]) / 2 + 0.008;
      const distance37KmGeoJson: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: { label: '37 km' },
            geometry: {
              type: 'LineString',
              coordinates: [
                PANGKALAN_PANDUK_ANCHOR,
                [
                  (PANGKALAN_PANDUK_ANCHOR[0] + midLng) / 2,
                  (PANGKALAN_PANDUK_ANCHOR[1] + midLat) / 2,
                ],
                [midLng, midLat],
                [
                  (midLng + PUSKESMAS_KERUMUTAN_COORDS[0]) / 2,
                  (midLat + PUSKESMAS_KERUMUTAN_COORDS[1]) / 2,
                ],
                PUSKESMAS_KERUMUTAN_COORDS,
              ],
            },
          },
        ],
      };

      const style: maplibregl.StyleSpecification = {
        version: 8,
        name: 'Klinik Tangguh Karhutla Geo Style',
        sources: {
          'natural-earth': {
            type: 'geojson',
            data: naturalEarthGeo as GeoJSON.GeoJSON,
          },
          'osm-raster': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: 'OpenStreetMap contributors and Natural Earth public domain',
          },
          'candidate-zone': {
            type: 'geojson',
            data: candidateGeoJson,
          },
          'distance-37km': {
            type: 'geojson',
            data: distance37KmGeoJson,
          },
        },
        layers: [
          {
            id: 'background',
            type: 'background',
            paint: { 'background-color': '#091522' },
          },
          {
            id: 'ne-land',
            type: 'fill',
            source: 'natural-earth',
            paint: {
              'fill-color': '#132638',
              'fill-opacity': 0.92,
            },
          },
          {
            id: 'osm-tiles',
            type: 'raster',
            source: 'osm-raster',
            paint: {
              'raster-opacity': 0.55,
              'raster-saturation': -0.45,
              'raster-contrast': 0.12,
              'raster-brightness-max': 0.72,
            },
          },
          {
            id: 'ne-borders',
            type: 'line',
            source: 'natural-earth',
            paint: {
              'line-color': '#38BDF8',
              'line-width': 1.2,
              'line-opacity': 0.65,
            },
          },
          {
            id: 'candidate-fill',
            type: 'fill',
            source: 'candidate-zone',
            paint: {
              'fill-color': '#025aab',
              'fill-opacity': 0.22,
            },
          },
          {
            id: 'candidate-outline',
            type: 'line',
            source: 'candidate-zone',
            paint: {
              'line-color': '#3d4ee8',
              'line-width': 2.2,
              'line-dasharray': [3, 2],
            },
          },
          {
            id: 'distance-37km-glow',
            type: 'line',
            source: 'distance-37km',
            paint: {
              'line-color': '#F59E0B',
              'line-width': 7,
              'line-opacity': 0.25,
            },
          },
          {
            id: 'distance-37km-dash',
            type: 'line',
            source: 'distance-37km',
            paint: {
              'line-color': '#FBBF24',
              'line-width': 2.8,
              'line-dasharray': [3, 2.5],
            },
          },
        ],
      };

      const map = new maplibregl.Map({
        container: mapContainerRef.current,
        style,
        center: GEO_STOPS[0].center,
        zoom: GEO_STOPS[0].zoom,
        pitch: GEO_STOPS[0].pitch,
        bearing: GEO_STOPS[0].bearing,
        attributionControl: false,
      });

      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'bottom-right');

      map.on('load', () => {
        markerCopy.current.clear();
        const localize = (root: HTMLElement, copy: { id: string; en: string }) => {
          const label = root.querySelector<HTMLElement>('[data-map-copy]');
          if (!label) return;
          markerCopy.current.set(label,copy);
          label.textContent = copy[useSimulatorStore.getState().language];
        };

        setMapReady(true);

        // Candidate village anchor marker (clean pin with hover label!)
        const anchorEl = document.createElement('button');
        anchorEl.type = 'button';
        anchorEl.className = 'group relative flex items-center justify-center cursor-pointer z-20';
        anchorEl.innerHTML = `
          <span class="absolute w-9 h-9 rounded-full bg-[#3d4ee8]/35 animate-ping"></span>
          <span class="relative w-4 h-4 rounded-full bg-[#3d4ee8] border-2 border-white shadow-[0_0_14px_rgba(61,78,232,0.9)]"></span>
          <span data-map-copy class="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#0B1724] border border-[#3d4ee8] px-2.5 py-1 text-[11px] font-bold text-white shadow-xl opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-150">
          </span>
        `;
        localize(anchorEl,{id:'Lokasi usulan Klinik Pratama Tangguh',en:'Proposed clinic location'});
        anchorEl.onclick = () => {
          setSelectedObject({
            kind: 'facility',
            id: 'candidate-pangkalan-panduk',
            title: { id: 'Area Kandidat Desa Pangkalan Panduk', en: 'Pangkalan Panduk Candidate Area' },
            metricValue: '0,1722 LU 102,2937 BT',
            metricLabel: { id: 'Titik acuan menara Kominfo 2025', en: 'Kominfo 2025 tower reference' },
            summary: {
              id: 'Area kandidat perencanaan konseptual bukan persil tanah yang disetujui atau dibebaskan',
              en: 'Conceptual planning area not an approved or acquired land parcel',
            },
            details: [
              {
                id: 'Sumber: Registri Menara Kominfo Kabupaten Pelalawan 2025 di Dusun III Jl. Lintas Bono',
                en: 'Source: Pelalawan Kominfo 2025 tower registry at Dusun III Jl. Lintas Bono',
              },
              {
                id: 'Luas Desa Pangkalan Panduk tercatat 75,72 km persegi pada profil Puskesmas Kerumutan',
                en: 'Village area is listed as 75.72 sq km in the Puskesmas Kerumutan profile',
              },
              {
                id: 'Memerlukan survei lahan, legalitas tanah, dan akses jalan sebelum penentuan tapak konstruksi',
                en: 'Requires site survey, land title verification, and road access audit prior to construction siting',
              },
            ],
            evidence: 'verified_public',
          });
        };

        const anchorMarker = new maplibregl.Marker({ element: anchorEl })
          .setLngLat(PANGKALAN_PANDUK_ANCHOR)
          .addTo(map);
        markersRef.current.push(anchorMarker);

        // Existing healthcare facility markers (compact pins with hover-reveal labels — zero overlap!)
        HEALTHCARE_FACILITIES.forEach((fac) => {
          const el = document.createElement('button');
          el.type = 'button';
          el.className = 'group relative flex items-center justify-center cursor-pointer z-10 hover:z-30';
          const pinColor = fac.coordinateVerified ? 'bg-[#3d4ee8] border-white' : 'bg-amber-400 border-slate-900';
          el.innerHTML = `
            <span class="relative w-3.5 h-3.5 rounded-full ${pinColor} border-2 shadow-lg transition-transform group-hover:scale-125"></span>
            <span class="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#0B1724] border border-amber-400/80 px-2.5 py-1 text-[11px] font-semibold text-slate-100 shadow-xl opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-150">
              ${fac.name}
            </span>
          `;
          el.onclick = () => {
            setSelectedObject({
              kind: 'facility',
              id: fac.id,
              title: { id: fac.name, en: fac.name },
              metricValue: useSimulatorStore.getState().language === 'id' ? (fac.coordinateVerified ? 'Terverifikasi' : 'Perkiraan') : (fac.coordinateVerified ? 'Verified' : 'Approximate'),
              metricLabel: fac.type,
              summary: fac.distanceNote,
              details: [
                { id: `Alamat: ${fac.address}`, en: `Address: ${fac.address}` },
                fac.serviceGapNote,
                { id: `Sumber: ${fac.source}`, en: `Source: ${fac.source}` },
              ],
              evidence: fac.evidence,
            });
          };

          const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
            .setLngLat(fac.coordinates)
            .addTo(map);
          markersRef.current.push(marker);
        });

        // Nearby Resident Settlement Clusters around Desa Pangkalan Panduk (clean glowing pins + hover labels!)
        RESIDENT_CLUSTERS.forEach((cluster) => {
          const el = document.createElement('button');
          el.type = 'button';
          el.className = 'group relative flex items-center justify-center cursor-pointer z-10 hover:z-30';
          el.innerHTML = `
            <span class="absolute w-6 h-6 rounded-full bg-sky-400/25 animate-pulse"></span>
            <span class="relative w-3 h-3 rounded-full bg-sky-400 border-2 border-white shadow-[0_0_10px_rgba(56,189,248,0.85)] transition-transform group-hover:scale-125"></span>
            <span class="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#0B1724] border border-sky-400/80 px-2.5 py-1 text-[10.5px] font-semibold text-sky-100 shadow-xl opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-150" data-map-copy>
            </span>
          `;
          localize(el,cluster.name);
          el.onclick = () => {
            setSelectedObject({
              kind: 'facility',
              id: cluster.id,
              title: cluster.name,
              metricValue: useSimulatorStore.getState().language === 'id' ? 'Permukiman Warga' : 'Residential area',
              metricLabel: { id: 'Kawasan penduduk sekitar klinik', en: 'Nearby residential community' },
              summary: cluster.note,
              details: [
                {
                  id: 'Kedekatan klinik memangkas waktu tempuh warga saat membutuhkan pemeriksaan umum maupun penanganan asap karhutla',
                  en: 'Proximity to the clinic cuts travel time for routine checkups and wildfire smoke protection',
                },
              ],
              evidence: 'planning_assumption',
            });
          };
          const rMarker = new maplibregl.Marker({ element: el, anchor: 'center' })
            .setLngLat(cluster.coords)
            .addTo(map);
          residentMarkersRef.current.push(rMarker);
        });

        // Glowing "< - - - 37 km - - - >" Distance Badge along the Pangkalan Panduk <-> Puskesmas Kerumutan corridor
        const distEl = document.createElement('div');
        distEl.className =
          'pointer-events-none flex flex-col items-center rounded-full bg-[#0B1724]/95 border border-amber-400/90 px-3 py-1 shadow-[0_0_18px_rgba(245,158,11,0.45)]';
        distEl.innerHTML = `
          <span class="text-[11px] font-extrabold tracking-wide text-amber-300 whitespace-nowrap">
            &lsaquo; - - - 37 km - - - &rsaquo;
          </span>
          <span class="text-[9px] font-medium text-slate-300 whitespace-nowrap" data-map-copy>
          </span>
        `;
        localize(distEl,{id:'Jarak ke Puskesmas Kerumutan',en:'Distance to Kerumutan Health Centre'});
        const distMarker = new maplibregl.Marker({ element: distEl, anchor: 'center' })
          .setLngLat([midLng, midLat])
          .addTo(map);
        distanceMarkerRef.current = distMarker;
      });

      map.on('error', () => {
        // Tile load failures in offline environments are gracefully handled by Natural Earth vector layer
      });

      mapRef.current = map;
    } catch (err) {
      setMapError(err instanceof Error ? err.message : 'WebGL map initialization error');
    }

    return () => {
      animTimersRef.current.forEach((id) => window.clearTimeout(id));
      animTimersRef.current = [];
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      residentMarkersRef.current.forEach((m) => m.remove());
      residentMarkersRef.current = [];
      distanceMarkerRef.current?.remove();
      distanceMarkerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [setSelectedObject]);

  const playStrategicAnimation = () => {
    animTimersRef.current.forEach((id) => window.clearTimeout(id));
    animTimersRef.current = [];
    setIntroAnimStep(0);
    setActiveGeoStopId('riau');
    const t1 = window.setTimeout(() => {
      setIntroAnimStep(1);
      setActiveGeoStopId('kerumutan');
    }, 2600);
    const t2 = window.setTimeout(() => {
      setIntroAnimStep(2);
      setActiveGeoStopId('pangkalan-panduk');
    }, 5200);
    const t3 = window.setTimeout(() => {
      setIntroAnimStep(null);
    }, 9200);
    animTimersRef.current = [t1, t2, t3];
  };

  // Smooth camera flyTo on stop change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: currentStop.center,
      zoom: currentStop.zoom,
      pitch: currentStop.pitch,
      bearing: currentStop.bearing,
      duration: 1800,
      essential: true,
    });
  }, [currentStop]);

  // Layer visibility sync
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (map.getLayer('ne-borders')) {
      map.setLayoutProperty(
        'ne-borders',
        'visibility',
        activeGeoLayers.boundaries ? 'visible' : 'none'
      );
    }
    if (map.getLayer('candidate-fill')) {
      map.setLayoutProperty(
        'candidate-fill',
        'visibility',
        activeGeoLayers.candidate ? 'visible' : 'none'
      );
      map.setLayoutProperty(
        'candidate-outline',
        'visibility',
        activeGeoLayers.candidate ? 'visible' : 'none'
      );
    }
    // Hide ALL map markers while intro overlay is open so nothing bleeds behind the hero text!
    // Candidate anchor marker (index 0)
    if (markersRef.current[0]) {
      markersRef.current[0].getElement().style.display = hasStarted ? 'flex' : 'none';
    }
    // Facility markers (index 1..n)
    markersRef.current.slice(1).forEach((m) => {
      const el = m.getElement();
      el.style.display = hasStarted && activeGeoLayers.facilities ? 'flex' : 'none';
    });
    // Resident settlement cluster pins (ONLY visible when zoomed into Desa Pangkalan Panduk!)
    const showResidents = hasStarted && activeGeoStopId === 'pangkalan-panduk';
    residentMarkersRef.current.forEach((m) => {
      m.getElement().style.display = showResidents ? 'flex' : 'none';
    });
    // Glowing "< - - - 37 km - - - >" dashed corridor line & badge (visible by default on Pelalawan / Kerumutan / Pangkalan Panduk)
    const show37Km =
      hasStarted &&
      (activeGeoStopId === 'kerumutan' ||
        activeGeoStopId === 'pelalawan' ||
        activeGeoStopId === 'pangkalan-panduk');
    if (map.getLayer('distance-37km-glow')) {
      map.setLayoutProperty('distance-37km-glow', 'visibility', show37Km ? 'visible' : 'none');
      map.setLayoutProperty('distance-37km-dash', 'visibility', show37Km ? 'visible' : 'none');
    }
    if (distanceMarkerRef.current) {
      distanceMarkerRef.current.getElement().style.display = show37Km ? 'flex' : 'none';
    }
  }, [activeGeoLayers, mapReady, activeGeoStopId, hasStarted]);

  return (
    <div className="relative w-full h-full bg-[#091522] overflow-hidden">
      <div ref={mapContainerRef} aria-hidden={!hasStarted || undefined} className={`w-full h-full ${hasStarted ? '' : 'pointer-events-none [&_.maplibregl-ctrl]:hidden'}`} />

      {mapError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B1724] text-slate-200 p-8">
          <div className="max-w-md text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
            <p className="text-lg font-semibold">WebGL Map Fallback Active</p>
            <p className="text-sm text-slate-400">{mapError}</p>
          </div>
        </div>
      )}

      {/* Large typographic location indicator (Section 04 & 17) */}
      {hasStarted && !tourActive && (
        <div className="pointer-events-none absolute top-16 sm:top-20 left-3 sm:left-6 z-10 max-w-[calc(100vw-24px)] sm:max-w-xl">
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#6d7bf0] font-semibold">
            {currentStop.level[language]}
          </p>
          <h2 className="text-2xl sm:text-[40px] leading-tight font-bold text-slate-50 tracking-tight drop-shadow-md">
            {currentStop.name[language]}
          </h2>
          <p className="mt-1 text-xs sm:text-[18px] text-slate-300 leading-snug max-w-lg">
            {currentStop.subtitle[language]}
          </p>
        </div>
      )}

      {/* Geographic camera sequence rail + layers panel when exploring freely */}
      {hasStarted && !tourActive && panelOpen && (
        <aside className="absolute inset-x-2 bottom-14 max-h-[52vh] sm:inset-x-auto sm:top-20 sm:right-5 sm:bottom-auto sm:w-80 sm:max-h-[calc(100vh-140px)] z-20 overflow-y-auto rounded-lg bg-[#0B1724] border border-[#025aab] p-3.5 sm:p-4 text-slate-100 shadow-2xl space-y-4">
          {/* Administrative sequence selector */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              <MapPin className="w-3.5 h-3.5 text-[#6d7bf0]" />
              <span>{language === 'id' ? 'Urutan Skala Geografis' : 'Geographic Scale Sequence'}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {GEO_STOPS.map((stop) => {
                const active = stop.id === activeGeoStopId;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => setActiveGeoStopId(stop.id)}
                    className={`text-left px-2.5 py-1.5 rounded text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-[#3d4ee8]/35 border-[#3d4ee8] text-white'
                        : 'bg-slate-900/60 border-slate-700/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {stop.name[language]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brief Strategic Location Highlight Animation Trigger */}
          <button
            type="button"
            onClick={playStrategicAnimation}
            className="w-full flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#025aab] to-[#3d4ee8] hover:from-[#0369c4] hover:to-[#4f5ff5] text-white text-xs font-bold py-2 px-3 shadow-[0_0_18px_rgba(61,78,232,0.4)] transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>
              {introAnimStep !== null
                ? language === 'id' ? 'Memutar Highlight Lokasi...' : 'Playing Location Highlight...'
                : language === 'id' ? 'Animasi Singkat Lokasi Strategis' : 'Play Strategic Location Highlight'}
            </span>
            <Sparkles className="w-3.5 h-3.5 text-blue-200" />
          </button>

          {/* Resolved Strategic Location Checklist (Clean Verified Highlights) */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300 mb-2">
              <Home className="w-3.5 h-3.5 text-[#6d7bf0]" />
              <span>{language === 'id' ? 'Keunggulan Lokasi Strategis' : 'Strategic Site Highlights'}</span>
            </div>
            <div className="space-y-1.5">
              {STRATEGIC_HIGHLIGHTS.map((item) => (
                <div
                  key={item.id}
                  className="rounded border border-[#025aab]/60 bg-[#0F2342]/65 px-2.5 py-2 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] font-semibold text-white leading-tight">
                      {item.title[language]}
                    </div>
                    <p className="text-[10px] text-slate-300 mt-0.5 leading-snug">
                      {item.desc[language]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Compact Core Geographic Layers */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              <Layers className="w-3.5 h-3.5 text-[#6d7bf0]" />
              <span>{t.geo.layersTitle}</span>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {GEO_LAYERS.filter((l) => ['boundaries', 'facilities', 'candidate'].includes(l.id)).map((layer) => {
                const enabled = activeGeoLayers[layer.id];
                return (
                  <label
                    key={layer.id}
                    className="flex items-center justify-between gap-2 rounded border border-slate-800 bg-slate-900/55 px-2.5 py-1.5 cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={() => toggleGeoLayer(layer.id)}
                        className="accent-[#3d4ee8]"
                      />
                      <span className="text-xs font-medium text-slate-100">
                        {layer.name[language]}
                      </span>
                    </div>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#6d7bf0] shrink-0" />
                  </label>
                );
              })}
            </div>
          </div>

          {/* Existing healthcare facilities */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.geo.facilitiesTitle}</span>
            </div>
            <div className="space-y-1.5">
              {HEALTHCARE_FACILITIES.map((fac) => (
                <button
                  key={fac.id}
                  type="button"
                  onClick={() => {
                    mapRef.current?.flyTo({ center: fac.coordinates, zoom: 11.5, duration: 1200 });
                    setSelectedObject({
                      kind: 'facility',
                      id: fac.id,
                      title: { id: fac.name, en: fac.name },
                      metricValue: useSimulatorStore.getState().language === 'id' ? (fac.coordinateVerified ? 'Terverifikasi' : 'Perkiraan') : (fac.coordinateVerified ? 'Verified' : 'Approximate'),
                      metricLabel: fac.type,
                      summary: fac.distanceNote,
                      details: [
                        { id: `Alamat: ${fac.address}`, en: `Address: ${fac.address}` },
                        fac.serviceGapNote,
                        { id: `Sumber: ${fac.source}`, en: `Source: ${fac.source}` },
                      ],
                      evidence: fac.evidence,
                    });
                  }}
                  className="w-full text-left rounded border border-slate-700/80 bg-slate-900/70 px-2.5 py-2 hover:border-[#3d4ee8] transition-colors"
                >
                  <div className="text-xs font-semibold text-slate-100">{fac.name}</div>
                  <div className="text-[11px] text-slate-400">{fac.type[language]}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Transition CTA into 3D clinic */}
          <button
            type="button"
            onClick={enterClinicFromMap}
            className="w-full flex items-center justify-center gap-2 rounded-md bg-[#3d4ee8] hover:bg-[#025aab] text-white text-xs font-semibold py-2.5 px-3 transition-colors"
          >
            <span>{t.geo.enterClinicBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-800 pt-2">
            {currentStop.sourceNote[language]}
          </p>
        </aside>
      )}

      {/* Seamless Geographic to Architectural Transition Overlay (Section 05) */}
      {transitioningToClinic && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#0B1724]/88 transition-opacity duration-500">
          <p className="text-xs uppercase tracking-[0.24em] text-[#6d7bf0] font-semibold mb-2">
            Desa Pangkalan Panduk, Riau
          </p>
          <h3 className="text-4xl font-bold text-slate-50 tracking-tight text-center px-6">
            {language === 'id'
              ? 'Dari kebutuhan menuju perencanaan.'
              : 'From community needs to facility planning.'}
          </h3>
          <p className="mt-3 text-sm text-slate-400">{t.conceptualNotice}</p>
        </div>
      )}

      {/* Brief Strategic Animation Floating Caption */}
      {introAnimStep !== null && (
        <div className="pointer-events-none absolute bottom-12 left-1/2 -translate-x-1/2 z-30 max-w-md w-[calc(100vw-24px)] rounded-xl bg-[#0B1724]/95 border border-[#3d4ee8] px-4 py-3 text-center shadow-[0_0_28px_rgba(61,78,232,0.5)]">
          <div className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#6d7bf0]">
            {introAnimStep === 0
              ? '1 DARI 3  PROVINSI RIAU'
              : introAnimStep === 1
                ? '2 DARI 3  KECAMATAN KERUMUTAN'
                : '3 DARI 3  DESA PANGKALAN PANDUK'}
          </div>
          <p className="text-xs sm:text-sm font-semibold text-white mt-1 leading-snug">
            {introAnimStep === 0
              ? language === 'id'
                ? 'Wilayah gambut rawan paparan asap karhutla musiman'
                : 'Peatland corridor prone to seasonal wildfire haze'
              : introAnimStep === 1
                ? language === 'id'
                  ? 'Jarak 37 km ke Puskesmas Kerumutan mendorong kebutuhan klinik dekat warga'
                  : '37 km gap to Puskesmas Kerumutan highlights local primary care need'
                : language === 'id'
                  ? 'Lokasi strategis di tengah permukiman Dusun I hingga IV sepanjang Jl. Lintas Bono'
                  : 'Strategic site centered among Dusun I to IV settlements along Jl. Lintas Bono'}
          </p>
        </div>
      )}

      {/* Map source remains separate from the zoom controls and the landing footer. */}
      {hasStarted && (
        <p className="pointer-events-none absolute bottom-3 left-3 z-10 max-w-[calc(100%-4.25rem)] rounded bg-[#0B1724]/90 px-2 py-1 text-[10px] leading-tight text-slate-300 sm:max-w-none">
          {mapSourceCredit}
        </p>
      )}
    </div>
  );
}
