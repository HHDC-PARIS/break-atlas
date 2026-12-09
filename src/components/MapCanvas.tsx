import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, Globe, Layers, Maximize2 } from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import type { MapBasemap, Spot } from '../types';

const ESRI_LAYERS: Record<
  MapBasemap,
  { base: string; labels?: string; attribution: string }
> = {
  dark: {
    base: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, OpenStreetMap',
  },
  street: {
    base: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, OpenStreetMap',
  },
  satellite: {
    base: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    labels:
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics',
  },
};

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

  const activeBasemap: MapBasemap =
    settings.mapBasemap || (settings.theme === 'light' ? 'street' : 'dark');

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [48.2, 8.5],
      zoom: 4,
      minZoom: 2,
      maxZoom: 18,
      zoomControl: false,
      worldCopyJump: true,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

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

    // Ensure crisp tile sizing right after mount & whenever container resizes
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

  // Swap Esri basemap layers cleanly whenever basemap selection changes
  useEffect(() => {
    const group = baseLayerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    const cfg = ESRI_LAYERS[activeBasemap] || ESRI_LAYERS.dark;
    L.tileLayer(cfg.base, {
      attribution: cfg.attribution,
      maxZoom: 18,
    }).addTo(group);

    if (cfg.labels) {
      L.tileLayer(cfg.labels, {
        maxZoom: 18,
        opacity: 0.9,
      }).addTo(group);
    }
  }, [activeBasemap]);

  // Update cursor during location pick mode
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.style.cursor = isPickingLocation ? 'crosshair' : '';
  }, [isPickingLocation]);

  // Render interactive markers with rich card popups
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

      const popupHtml = `
        <div class="map-popup-card">
          <div class="map-popup-media">
            <img src="${escapeAttr(spot.image)}" alt="${escapeAttr(spot.title)}" referrerpolicy="no-referrer" />
            <span class="map-popup-tag" style="background:${color}">${TYPE_LABEL[spot.type]}</span>
          </div>
          <div class="map-popup-body">
            <div class="map-popup-title">${escapeHtml(spot.title)}</div>
            <div class="map-popup-sub">${escapeHtml(spot.city)}, ${escapeHtml(spot.country)}</div>
            <div class="map-popup-time">${escapeHtml(spot.schedule)}</div>
            <button type="button" class="map-popup-btn" data-open-spot="${escapeAttr(spot.id)}">
              Open Details
            </button>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        maxWidth: 260,
        minWidth: 230,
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

  const cycleBasemap = () => {
    const order: MapBasemap[] = ['dark', 'street', 'satellite'];
    const next = order[(order.indexOf(activeBasemap) + 1) % order.length];
    updateSettings({ mapBasemap: next });
    pushToast(
      `Map view: ${next === 'dark' ? 'Dark Gray' : next === 'street' ? 'Street Map' : 'Satellite'}`,
      'info'
    );
  };

  return (
    <section
      className="map-stage"
      data-map-basemap={activeBasemap}
      aria-label="Interactive world map"
    >
      {isPickingLocation && (
        <div className="pick-banner" role="status">
          <span>Click anywhere on the map to set spot coordinates</span>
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
          title={`Basemap: ${activeBasemap} (click to switch Dark / Street / Satellite)`}
          aria-label="Switch map basemap style"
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
