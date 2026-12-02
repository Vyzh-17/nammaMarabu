import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export default function InteractiveMap({
  artisans = [],
  selectedId = null,
  onSelectArtisan,
  center = [20.5937, 78.9629],
  zoom = 5,
  pickMode = false,
  pickedCoords = null,
  onPickCoords,
  heightClass = 'h-[480px]',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const handleClick = (e) => {
      if (pickMode && onPickCoords) {
        onPickCoords([Number(e.latlng.lat.toFixed(4)), Number(e.latlng.lng.toFixed(4))]);
      }
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [pickMode, onPickCoords]);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (pickMode && pickedCoords && pickedCoords.length === 2) {
      const [lat, lng] = pickedCoords;
      L.circleMarker([lat, lng], {
        radius: 10,
        color: '#9E3817',
        fillColor: '#B45309',
        fillOpacity: 0.9,
        weight: 3,
      })
        .bindPopup('Selected Workshop Pin')
        .addTo(layer);
    }

    const bounds = [];
    artisans.forEach((artisan) => {
      const lat = artisan.latitude;
      const lng = artisan.longitude;
      if (lat === null || lng === null || lat === undefined || lng === undefined) return;
      bounds.push([lat, lng]);

      const isSelected = selectedId && String(selectedId) === String(artisan.id);
      const name = artisan.full_name || artisan.profiles?.full_name || 'Verified Artisan';
      const locText = [artisan.village, artisan.district, artisan.state].filter(Boolean).join(', ');

      const marker = L.circleMarker([lat, lng], {
        radius: isSelected ? 12 : 9,
        color: isSelected ? '#1B365D' : '#FFFFFF',
        weight: isSelected ? 3 : 2,
        fillColor: '#9E3817',
        fillOpacity: 0.95,
      });

      marker.bindPopup(
        `<div style="min-width:185px">
          <div style="font-weight:700;font-size:14px;color:#1C1917">${name}</div>
          <div style="font-size:12px;color:#9E3817;margin-top:2px">${artisan.craft_specialization}</div>
          <div style="font-size:11px;color:#57534E;margin-top:4px">${locText}</div>
          <div style="font-size:11px;font-weight:600;margin-top:4px;color:#047857">✓ Verified Government Credential</div>
        </div>`
      );

      marker.on('click', () => {
        if (onSelectArtisan) onSelectArtisan(artisan);
      });

      marker.addTo(layer);
      if (isSelected) {
        marker.openPopup();
        map.setView([lat, lng], Math.max(map.getZoom(), 7), { animate: true });
      }
    });

    if (!selectedId && !pickMode && bounds.length > 1) {
      map.fitBounds(bounds, { padding: [35, 35], maxZoom: 7 });
    }
  }, [artisans, selectedId, pickMode, pickedCoords, onSelectArtisan]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden rounded-2xl border border-stone-200 bg-sand shadow-sm ${heightClass}`}
    />
  );
}
