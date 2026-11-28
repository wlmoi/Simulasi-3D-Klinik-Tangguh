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
} from '@/data/geoDatabase';
import { UI_TEXT } from '@/data/translations';
import naturalEarthGeo from '@/data/naturalEarthGeo.json';
import { Layers, MapPin, Building2, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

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

export function GeographicViewport() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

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
        setMapReady(true);

        // Candidate village anchor marker
        const anchorEl = document.createElement('button');
        anchorEl.type = 'button';
        anchorEl.className = 'group relative flex items-center justify-center cursor-pointer';
        anchorEl.innerHTML = `
          <span class="absolute w-10 h-10 rounded-full bg-[#3d4ee8]/35 animate-ping"></span>
          <span class="relative w-4 h-4 rounded-full bg-[#3d4ee8] border-2 border-white shadow-lg"></span>
        `;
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

        // Existing healthcare facility markers
        HEALTHCARE_FACILITIES.forEach((fac) => {
          const el = document.createElement('button');
          el.type = 'button';
          el.className =
            'px-2.5 py-1 rounded-md bg-[#0B1724]/95 border border-amber-400/70 text-[11px] font-semibold text-slate-100 shadow-lg hover:border-[#3d4ee8] transition-colors flex items-center gap-1.5 cursor-pointer';
          el.innerHTML = `<span class="w-2 h-2 rounded-full ${
            fac.coordinateVerified ? 'bg-[#3d4ee8]' : 'bg-amber-400'
          }"></span><span>${fac.name}</span>`;
          el.onclick = () => {
            setSelectedObject({
              kind: 'facility',
              id: fac.id,
              title: { id: fac.name, en: fac.name },
              metricValue: fac.coordinateVerified ? 'Terverifikasi' : 'Perkiraan',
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

          const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
            .setLngLat(fac.coordinates)
            .addTo(map);
          markersRef.current.push(marker);
        });
      });

      map.on('error', () => {
        // Tile load failures in offline environments are gracefully handled by Natural Earth vector layer
      });

      mapRef.current = map;
    } catch (err) {
      setMapError(err instanceof Error ? err.message : 'WebGL map initialization error');
    }

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [setSelectedObject]);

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
    // Facility markers (index 1..n)
    markersRef.current.slice(1).forEach((m) => {
      const el = m.getElement();
      el.style.display = activeGeoLayers.facilities ? 'flex' : 'none';
    });
  }, [activeGeoLayers, mapReady]);

  return (
    <div className="relative w-full h-full bg-[#091522] overflow-hidden">
      <div ref={mapContainerRef} className="w-full h-full" />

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
        <aside className="absolute inset-x-2 bottom-10 max-h-[52vh] sm:inset-x-auto sm:top-20 sm:right-5 sm:bottom-auto sm:w-80 sm:max-h-[calc(100vh-140px)] z-20 overflow-y-auto rounded-lg bg-[#0B1724] border border-[#025aab] p-3.5 sm:p-4 text-slate-100 shadow-2xl space-y-4">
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

          {/* Geographic Layers */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              <Layers className="w-3.5 h-3.5 text-[#6d7bf0]" />
              <span>{t.geo.layersTitle}</span>
            </div>
            <div className="space-y-1.5">
              {GEO_LAYERS.map((layer) => {
                const enabled = activeGeoLayers[layer.id];
                return (
                  <div
                    key={layer.id}
                    className="rounded border border-slate-800 bg-slate-900/55 px-2.5 py-2"
                  >
                    <label className="flex items-start justify-between gap-2 cursor-pointer">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={() => toggleGeoLayer(layer.id)}
                          className="accent-[#3d4ee8] mt-0.5"
                        />
                        <span className="text-xs font-medium text-slate-100">
                          {layer.name[language]}
                        </span>
                      </div>
                      {layer.hasVerifiedGeometry ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#6d7bf0] shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      )}
                    </label>
                    {enabled && (
                      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                        {layer.verificationNotice[language]}
                      </p>
                    )}
                  </div>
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
                      metricValue: fac.coordinateVerified ? 'Terverifikasi' : 'Perkiraan',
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

      {/* Compact attribution bottom-left */}
      <div className="pointer-events-none absolute bottom-3 left-4 z-10 text-[10px] text-slate-400 bg-[#0B1724]/80 px-2 py-0.5 rounded">
        {t.geo.attributionLabel}: OpenStreetMap, Natural Earth, Kominfo Pelalawan 2025, Dinkes Pelalawan, BPS 2024
      </div>
    </div>
  );
}
