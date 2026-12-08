import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, Maximize2, Moon, Sun } from 'lucide-react';
import { useAtlas } from '../context/atlasContext';
import type { Spot } from '../types';

const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

const PIN_COLOR: Record<Spot['type'], string> = {
  spot: '#2563EB',
  jam: '#E11D48',
  cypher: '#D97706',
};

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
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const isPickingRef = useRef(isPickingLocation);
  useEffect(() => {
    isPickingRef.current = isPickingLocation;
  }, [isPickingLocation]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [46.5, 8.5],
      zoom: 4,
      zoomControl: true,
      worldCopyJump: true,
    });

    L.tileLayer(OSM_TILE_URL, {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (isPickingRef.current) {
        completeLocationPick(e.latlng.lat, e.latlng.lng);
      }
    });

    mapRef.current = map;
    markersLayerRef.current = markersGroup;

    // Ensure proper tile sizing on container resize
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update cursor during location pick mode
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.style.cursor = isPickingLocation ? 'crosshair' : '';
  }, [isPickingLocation]);

  // Render markers whenever filtered spots or active spot changes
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
        html: `<div class="ba-pin" style="background:${color};width:${size}px;height:${size}px;"></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([spot.lat, spot.lng], { icon });
      marker.bindTooltip(
        `<strong>${escapeHtml(spot.title)}</strong><br/>${escapeHtml(spot.city)}, ${escapeHtml(spot.country)}`,
        { direction: 'top', offset: [0, -8] }
      );
      marker.on('click', () => {
        if (!isPickingRef.current) {
          setSelectedSpot(spot);
        }
      });
      marker.addTo(group);
    });
  }, [spots, activeSpotId, setSelectedSpot]);

  // Fly to focused coordinates
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusedCoords) return;
    map.flyTo([focusedCoords.lat, focusedCoords.lng], focusedCoords.zoom ?? 12, {
      duration: 0.75,
    });
  }, [focusedCoords]);

  const handleFitAll = () => {
    const map = mapRef.current;
    if (!map || spots.length === 0) return;
    const bounds = L.latLngBounds(spots.map((s) => [s.lat, s.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [44, 44], maxZoom: 12 });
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

  return (
    <section
      className="map-stage"
      data-map-theme={settings.theme}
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
          id="map-theme-btn"
          className="map-ctrl-btn"
          title={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} map`}
          aria-label="Toggle map theme"
          onClick={() =>
            updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
          }
        >
          {settings.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>

      <div className="map-legend" aria-label="Map marker legend">
        <span className="legend-item">
          <span className="chip-dot" style={{ background: PIN_COLOR.spot }} />
          Training
        </span>
        <span className="legend-item">
          <span className="chip-dot" style={{ background: PIN_COLOR.jam }} />
          Jam / Battle
        </span>
        <span className="legend-item">
          <span className="chip-dot" style={{ background: PIN_COLOR.cypher }} />
          Open Cypher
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
