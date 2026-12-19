import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, Globe, Layers, Maximize2 } from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import { resolveMediaUrl } from '../data/media';
import type { MapBasemap, Spot } from '../types';

/**
 * Determine whether to load tiles through our relative Vite same-origin proxy
 * ("gmaps-tiles/..." -> https://mt0.google.com) so strict preview iframes and
 * subpath proxies never block or 404 map tiles.
 */
function shouldUseLocalTileProxy(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  if (
    host.endsWith('.web.app') ||
    host.endsWith('.firebaseapp.com') ||
    host.endsWith('.github.io') ||
    host.endsWith('.vercel.app') ||
    host.endsWith('.netlify.app')
  ) {
    return false;
  }
  return true;
}

function getGoogleTileConfig(basemap: MapBasemap, useProxy: boolean) {
  const lyrs = basemap === 'satellite' ? 'y' : 'm';
  // Relative URL (no leading "/") works at root "/" AND behind any subpath preview proxy
  const url = useProxy
    ? `gmaps-tiles/vt?lyrs=${lyrs}&x={x}&y={y}&z={z}&hl=en`
    : `https://mt{s}.google.com/vt/lyrs=${lyrs}&x={x}&y={y}&z={z}&hl=en`;

  return {
    url,
    directUrl: `https://mt{s}.google.com/vt/lyrs=${lyrs}&x={x}&y={y}&z={z}&hl=en`,
    subdomains: useProxy ? '' : '0123',
    attribution:
      basemap === 'satellite'
        ? 'Map data &copy; Google Satellite Hybrid'
        : 'Map data &copy; Google Maps',
  };
}

function getCartoFallbackConfig(basemap: MapBasemap, useProxy: boolean) {
  const stylePath =
    basemap === 'dark' ? 'dark_all' : 'rastertiles/voyager';
  return {
    url: useProxy
      ? `carto-tiles/${stylePath}/{z}/{x}/{y}.png`
      : `https://{s}.basemaps.cartocdn.com/${stylePath}/{z}/{x}/{y}.png`,
    subdomains: useProxy ? '' : 'abcd',
    attribution: '&copy; CARTO',
  };
}

/**
 * Ultra-lightweight world landmass polygons rendered underneath map tiles
 * as a zero-network safety net so continents are always visible even while tiles load.
 */
const WORLD_LANDMASS_POLYGONS: [number, number][][] = [
  [[70,-165],[70,-140],[60,-138],[50,-125],[32,-117],[23,-109],[15,-92],[9,-80],[21,-87],[25,-80],[35,-75],[45,-60],[55,-55],[62,-75],[70,-95],[70,-165]],
  [[10,-75],[10,-62],[0,-50],[-6,-35],[-23,-43],[-35,-55],[-54,-68],[-40,-73],[-18,-71],[-5,-81],[10,-75]],
  [[36,-9],[43,-9],[48,-4],[51,2],[55,8],[60,5],[70,20],[70,40],[55,40],[45,35],[41,28],[38,24],[41,16],[44,9],[40,0],[36,-9]],
  [[50,-6],[55,-6],[59,-3],[55,1],[51,1],[50,-6]],
  [[36,-6],[37,10],[32,32],[22,37],[12,44],[11,51],[-2,41],[-15,40],[-26,33],[-34,25],[-34,18],[-18,12],[-6,12],[4,9],[5,-8],[15,-17],[28,-13],[36,-6]],
  [[41,28],[45,39],[55,40],[70,40],[72,100],[66,170],[54,140],[43,135],[35,129],[31,122],[22,114],[10,106],[1,104],[16,97],[22,89],[8,77],[23,68],[25,57],[13,44],[30,35],[37,27],[41,28]],
  [[31,130],[35,137],[39,141],[44,145],[43,140],[37,136],[33,130],[31,130]],
  [[-12,131],[-12,142],[-20,149],[-28,153],[-38,148],[-38,140],[-34,135],[-32,126],[-34,115],[-22,114],[-15,124],[-12,131]],
];

const WORLD_BOUNDS = L.latLngBounds(L.latLng(-85.0511, -180), L.latLng(85.0511, 180));

const PIN_COLOR: Record<Spot['type'], string> = {
  spot: '#2563EB',
  jam: '#E11D48',
  cypher: '#D97706',
};

const TYPE_LABEL: Record<Spot['type'], string> = {
  spot: 'Training Spot',
  jam: 'Battle / Jam',
  cypher: 'Open Cypher',
};

const REGION_PRESETS: { label: string; center: [number, number]; zoom: number }[] = [
  { label: 'World', center: [24, 12], zoom: 2 },
  { label: 'Europe', center: [48.2, 8.5], zoom: 5 },
  { label: 'Asia', center: [33.5, 128.5], zoom: 5 },
  { label: 'Americas', center: [22, -82], zoom: 3 },
  { label: 'Africa', center: [-10, 20], zoom: 3 },
  { label: 'Oceania', center: [-31, 142], zoom: 4 },
];

const BASEMAP_OPTIONS: { id: MapBasemap; label: string }[] = [
  { id: 'street', label: 'Google Road' },
  { id: 'dark', label: 'Google Dark' },
  { id: 'satellite', label: 'Satellite' },
];

interface MapCanvasProps {
  spots: Spot[];
  activeSpotId: string | null;
}

export function MapCanvas({ spots, activeSpotId }: MapCanvasProps) {
  const {
    settings,
    updateSettings,
    setSelectedSpot,
    focusedCoords,
    isPickingLocation,
    completeLocationPick,
    cancelLocationPick,
    pushToast,
  } = useAtlas();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const spotsRef = useRef<Spot[]>(spots);
  const isPickingRef = useRef(isPickingLocation);

  useEffect(() => {
    spotsRef.current = spots;
  }, [spots]);

  useEffect(() => {
    isPickingRef.current = isPickingLocation;
  }, [isPickingLocation]);

  const activeBasemap: MapBasemap = settings.mapBasemap || 'street';

  // Initialize Leaflet map once with vector landmass underlay + Google Maps tile pane
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [48.2, 8.5],
      zoom: 4,
      minZoom: 2,
      maxZoom: 19,
      maxBounds: WORLD_BOUNDS,
      maxBoundsViscosity: 0.7,
      zoomControl: false,
      worldCopyJump: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const underlayPane = map.createPane('landmassUnderlay');
    underlayPane.style.zIndex = '150';
    underlayPane.style.pointerEvents = 'none';
    WORLD_LANDMASS_POLYGONS.forEach((coords) => {
      L.polygon(coords, {
        pane: 'landmassUnderlay',
        color: 'rgba(148, 163, 184, 0.3)',
        weight: 1,
        fillColor: 'rgba(148, 163, 184, 0.16)',
        fillOpacity: 1,
        interactive: false,
      }).addTo(map);
    });

    const baseGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (isPickingRef.current) {
        completeLocationPick(e.latlng.lat, e.latlng.lng);
      }
    });

    mapRef.current = map;
    baseLayerGroupRef.current = baseGroup;
    markersLayerRef.current = markersGroup;

    const invalidate = () => map.invalidateSize({ animate: false });
    const t1 = window.setTimeout(invalidate, 120);
    const t2 = window.setTimeout(invalidate, 450);

    const resizeObserver = new ResizeObserver(invalidate);
    resizeObserver.observe(containerRef.current);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      baseLayerGroupRef.current = null;
      markersLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load Google Maps tiles (relative same-origin proxy -> direct Google Maps -> CartoDB; NEVER tile.openstreetmap.org)
  useEffect(() => {
    const group = baseLayerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    const useProxy = shouldUseLocalTileProxy();
    const cfg = getGoogleTileConfig(activeBasemap, useProxy);

    const primaryLayer = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 19,
      noWrap: true,
      bounds: WORLD_BOUNDS,
      ...(cfg.subdomains ? { subdomains: cfg.subdomains } : {}),
    });

    let fallbackStage = 0;
    let errorCount = 0;

    primaryLayer.on('tileerror', () => {
      errorCount += 1;
      if (errorCount < 4 || fallbackStage > 0) return;
      fallbackStage = 1;
      group.clearLayers();

      if (useProxy) {
        // Fallback 1: Direct Google Maps tiles
        const directGoogle = L.tileLayer(cfg.directUrl, {
          attribution: cfg.attribution,
          maxZoom: 19,
          noWrap: true,
          bounds: WORLD_BOUNDS,
          subdomains: '0123',
        });
        let directErr = 0;
        directGoogle.on('tileerror', () => {
          directErr += 1;
          if (directErr < 4 || fallbackStage > 1) return;
          fallbackStage = 2;
          group.clearLayers();
          const carto = getCartoFallbackConfig(activeBasemap, true);
          L.tileLayer(carto.url, {
            attribution: carto.attribution,
            maxZoom: 19,
            noWrap: true,
            bounds: WORLD_BOUNDS,
          }).addTo(group);
        });
        directGoogle.addTo(group);
      } else {
        // Fallback for production: CartoDB
        const carto = getCartoFallbackConfig(activeBasemap, false);
        L.tileLayer(carto.url, {
          attribution: carto.attribution,
          maxZoom: 19,
          noWrap: true,
          bounds: WORLD_BOUNDS,
          subdomains: carto.subdomains,
        }).addTo(group);
      }
    });

    primaryLayer.addTo(group);
  }, [activeBasemap]);

  // Update cursor during location pick mode
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.style.cursor = isPickingLocation ? 'crosshair' : '';
  }, [isPickingLocation]);

  // Render interactive markers with rich photo + logo/city-arms popups
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;
    group.clearLayers();

    spots.forEach((spot) => {
      const color = PIN_COLOR[spot.type];
      const isActive = spot.id === activeSpotId;
      const size = isActive ? 22 : 16;

      const icon = L.divIcon({
        className: 'ba-marker-wrapper',
        html: `<div class="ba-pin ${isActive ? 'ba-pin-active' : ''}" style="background:${color};width:${size}px;height:${size}px;"></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([spot.lat, spot.lng], { icon });
      const gmapsLink = `https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lng}`;
      const imgSrc = resolveMediaUrl(spot.image);
      const logoSrc = resolveMediaUrl(spot.logoUrl);
      const logoMarkup = logoSrc
        ? `<span class="map-popup-logo"><img src="${escapeAttr(logoSrc)}" alt="" /></span>`
        : '';

      const popupHtml = `
        <div class="map-popup-card">
          <div class="map-popup-media">
            <img src="${escapeAttr(imgSrc)}" alt="${escapeAttr(spot.title)}" />
            <span class="map-popup-tag" style="background:${color}">${TYPE_LABEL[spot.type]}</span>
            ${logoMarkup}
          </div>
          <div class="map-popup-body">
            <div class="map-popup-title">${escapeHtml(spot.title)}</div>
            <div class="map-popup-sub">${escapeHtml(spot.city)}, ${escapeHtml(spot.country)}</div>
            <div class="map-popup-time">${escapeHtml(spot.schedule)}</div>
            <div class="map-popup-actions">
              <button type="button" class="map-popup-btn" data-open-spot="${escapeAttr(spot.id)}">
                Open Details
              </button>
              <a class="map-popup-gmaps" href="${escapeAttr(gmapsLink)}" target="_blank" rel="noreferrer" title="Open in Google Maps">
                Google Maps
              </a>
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        maxWidth: 270,
        minWidth: 240,
        autoPanPaddingTopLeft: L.point(20, 72),
        autoPanPaddingBottomRight: L.point(20, 48),
        className: 'ba-leaflet-popup',
      });

      marker.on('popupopen', (ev) => {
        const el = ev.popup.getElement();
        const btn = el?.querySelector<HTMLButtonElement>('[data-open-spot]');
        if (btn) {
          btn.onclick = () => {
            const target = spotsRef.current.find((s) => s.id === spot.id);
            if (target) setSelectedSpot(target);
          };
        }
      });

      marker.on('click', () => {
        if (isPickingRef.current) return;
        marker.openPopup();
      });

      marker.addTo(group);
    });
  }, [spots, activeSpotId, setSelectedSpot]);

  // Fly to focused coordinates
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusedCoords) return;
    map.invalidateSize({ animate: false });
    map.flyTo([focusedCoords.lat, focusedCoords.lng], focusedCoords.zoom ?? 12, {
      duration: 0.75,
    });
  }, [focusedCoords]);

  const handleFitAll = () => {
    const map = mapRef.current;
    if (!map || spots.length === 0) return;
    const bounds = L.latLngBounds(
      spots.map((s) => [s.lat, s.lng] as [number, number])
    );
    map.fitBounds(bounds, { padding: [44, 44], maxZoom: 12 });
  };

  const handleRegionJump = (center: [number, number], zoom: number) => {
    mapRef.current?.flyTo(center, zoom, { duration: 0.7 });
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      pushToast('Geolocation is not supported in this browser.', 'warning');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        mapRef.current?.flyTo([pos.coords.latitude, pos.coords.longitude], 12, {
          duration: 0.8,
        });
        pushToast('Centered on your location', 'success');
      },
      () => {
        pushToast('Unable to retrieve your location.', 'warning');
      }
    );
  };

  const handleSelectBasemap = (next: MapBasemap) => {
    updateSettings({ mapBasemap: next });
    pushToast(
      `Google Maps: ${next === 'dark' ? 'Dark Mode' : next === 'street' ? 'Roadmap' : 'Satellite Hybrid'}`,
      'info'
    );
  };

  const cycleBasemap = () => {
    const order: MapBasemap[] = ['street', 'dark', 'satellite'];
    const next = order[(order.indexOf(activeBasemap) + 1) % order.length];
    handleSelectBasemap(next);
  };

  return (
    <section
      className="map-stage"
      data-map-basemap={activeBasemap}
      aria-label="Interactive Google Maps Breaking Atlas"
    >
      {isPickingLocation && (
        <div className="pick-banner" role="status">
          <span>Click anywhere on Google Maps to set spot coordinates</span>
          <button type="button" onClick={cancelLocationPick}>
            Cancel
          </button>
        </div>
      )}

      {!isPickingLocation && (
        <div className="map-region-bar" aria-label="Jump to region">
          <Globe size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
          {REGION_PRESETS.map((r) => (
            <button
              key={r.label}
              type="button"
              className="map-region-pill"
              onClick={() => handleRegionJump(r.center, r.zoom)}
            >
              {r.label}
            </button>
          ))}
        </div>
      )}

      <div id="atlas-map" ref={containerRef} className="leaflet-host" />

      <div className="map-basemap-switcher" role="group" aria-label="Google Maps style">
        {BASEMAP_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`map-style-pill ${activeBasemap === opt.id ? 'active' : ''}`}
            onClick={() => handleSelectBasemap(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="map-floating-controls">
        <button
          id="map-fit-btn"
          className="map-ctrl-btn"
          title="Fit all visible spots"
          aria-label="Fit all visible spots"
          onClick={handleFitAll}
        >
          <Maximize2 size={17} />
        </button>
        <button
          id="map-locate-btn"
          className="map-ctrl-btn"
          title="Center on my location"
          aria-label="Center on my location"
          onClick={handleLocateMe}
        >
          <Crosshair size={17} />
        </button>
        <button
          id="map-basemap-btn"
          className="map-ctrl-btn"
          title={`Google Maps style: ${activeBasemap} (click to cycle Road / Dark / Satellite)`}
          aria-label="Cycle Google Maps style"
          onClick={cycleBasemap}
        >
          <Layers size={17} />
        </button>
      </div>

      <div className="map-legend" aria-label="Map marker legend">
        <span className="legend-item">
          <span className="chip-dot" style={{ background: PIN_COLOR.spot }} />
          Training
        </span>
        <span className="legend-item">
          <span className="chip-dot" style={{ background: PIN_COLOR.jam }} />
          Battle / Jam
        </span>
        <span className="legend-item">
          <span className="chip-dot" style={{ background: PIN_COLOR.cypher }} />
          Cypher
        </span>
      </div>
    </section>
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(value: string): string {
  return escapeHtml(value).replace(/'/g, '&#39;');
}
