import { useEffect, useRef } from 'react';
import L from 'leaflet';

const STORE_COORDS = [10.7769, 106.7009]; // Aura Cafe - Q.1, TP.HCM

export default function LiveMap({ markers = [], center = STORE_COORDS, zoom = 14, height = '420px' }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current).setView(center, zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // Always show store marker
    const storeIcon = L.divIcon({
      className: 'aura-map-pin',
      html: `<div style="background:#1c1510;color:#fbbf24;border:2px solid #f59e0b;border-radius:999px;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 4px 12px rgba(0,0,0,0.35);">☕</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });
    L.marker(STORE_COORDS, { icon: storeIcon })
      .bindPopup('<b>Aura Cafe</b><br/>123 Nguyễn Huệ, Q.1, TP.HCM')
      .addTo(group);

    markers.forEach((m) => {
      if (m.lat == null || m.lng == null) return;
      const shipperIcon = L.divIcon({
        className: 'aura-shipper-pin',
        html: `<div style="background:#f59e0b;color:#120e0b;border:2px solid #ffffff;border-radius:999px;width:38px;height:38px;display:flex;align-items:center;justify-content:center;font-size:19px;box-shadow:0 4px 14px rgba(245,158,11,0.55);">🛵</div>`,
        iconSize: [38, 38],
        iconAnchor: [19, 19],
      });
      L.marker([m.lat, m.lng], { icon: shipperIcon })
        .bindPopup(m.popup || `<b>Đơn #${m.orderId}</b>`)
        .addTo(group);
    });

    if (markers.length === 1 && markers[0].lat != null) {
      map.panTo([markers[0].lat, markers[0].lng], { animate: true });
    }
  }, [markers]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className="w-full rounded-2xl overflow-hidden border border-stone-200 shadow-inner z-0"
    />
  );
}

