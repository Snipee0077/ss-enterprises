import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Order } from '../../types';

const CITY_COORDS: Record<string, [number, number]> = {
  gurugram: [28.4595, 77.0266],
  gurgaon: [28.4595, 77.0266],
  delhi: [28.6139, 77.209],
  'new delhi': [28.6139, 77.209],
  noida: [28.5355, 77.391],
  bengaluru: [12.9716, 77.5946],
  bangalore: [12.9716, 77.5946],
  mumbai: [19.076, 72.8777],
  pune: [18.5204, 73.8567],
  hyderabad: [17.385, 78.4867],
  chennai: [13.0827, 80.2707],
  kolkata: [22.5726, 88.3639],
  jaipur: [26.9124, 75.7873],
  ahmedabad: [23.0225, 72.5714],
  lucknow: [26.8467, 80.9462],
  chandigarh: [30.7333, 76.7794],
  indore: [22.7196, 75.8577],
  surat: [21.1702, 72.8311],
  patna: [25.5941, 85.1376],
  bhopal: [23.2599, 77.4126],
};

// SS ENTERPRISES Central Fulfilment Hub (Gurugram, NCR)
const HUB_COORDS: [number, number] = [28.4595, 77.0266];

function getProgressRatio(status: Order['status']): number {
  switch (status) {
    case 'Confirmed':
      return 0.1;
    case 'Processing':
      return 0.3;
    case 'Shipped':
      return 0.6;
    case 'Out for Delivery':
      return 0.85;
    case 'Delivered':
      return 1.0;
    default:
      return 0.1;
  }
}

export const DeliveryMap: React.FC<{ order: Order }> = ({ order }) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el) return;

    let cancelled = false;

    const initMap = async () => {
      const cityKey = (order.shippingAddress?.city || '').trim().toLowerCase();
      let destCoords: [number, number] = CITY_COORDS[cityKey] || [28.6139, 77.209];

      // If city isn't in quick lookup, try OpenStreetMap Nominatim geocode
      if (!CITY_COORDS[cityKey] && (order.shippingAddress?.city || order.shippingAddress?.pincode)) {
        try {
          const query = encodeURIComponent(
            `${order.shippingAddress.city || ''} ${order.shippingAddress.state || ''} ${order.shippingAddress.pincode || ''} India`
          );
          const resp = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${query}`);
          const data = await resp.json();
          if (Array.isArray(data) && data[0]?.lat && data[0]?.lon) {
            destCoords = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
          }
        } catch {
          // fallback to default coords
        }
      }

      if (cancelled || !mapContainerRef.current) return;

      // Offset slightly if destination is same city as hub so route is visible
      if (Math.abs(destCoords[0] - HUB_COORDS[0]) < 0.01 && Math.abs(destCoords[1] - HUB_COORDS[1]) < 0.01) {
        destCoords = [HUB_COORDS[0] + 0.04, HUB_COORDS[1] + 0.05];
      }

      const ratio = getProgressRatio(order.status);
      const courierCoords: [number, number] = [
        HUB_COORDS[0] + (destCoords[0] - HUB_COORDS[0]) * ratio,
        HUB_COORDS[1] + (destCoords[1] - HUB_COORDS[1]) * ratio,
      ];

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        scrollWheelZoom: false,
      });
      mapInstanceRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      const hubIcon = L.divIcon({
        className: 'ss-map-pin',
        html: `<div style="width:14px;height:14px;border-radius:9999px;background:#34332F;border:3px solid #D4AF37;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      const destIcon = L.divIcon({
        className: 'ss-map-pin',
        html: `<div style="width:16px;height:16px;border-radius:9999px;background:#10B981;border:3px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      const courierIcon = L.divIcon({
        className: 'ss-map-pin',
        html: `<div style="width:20px;height:20px;border-radius:9999px;background:#B85C38;border:3px solid #FAF6F0;box-shadow:0 0 0 4px rgba(184,92,56,0.35);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      L.marker(HUB_COORDS, { icon: hubIcon })
        .addTo(map)
        .bindPopup('<b>SS ENTERPRISES Hub</b><br/>Dispatch Warehouse');

      L.marker(destCoords, { icon: destIcon })
        .addTo(map)
        .bindPopup(
          `<b>Delivery Destination</b><br/>${order.shippingAddress.fullName}<br/>${order.shippingAddress.city}, ${order.shippingAddress.pincode}`
        );

      L.marker(courierCoords, { icon: courierIcon })
        .addTo(map)
        .bindPopup(`<b>Live Package Status</b><br/>${order.status} (${Math.round(ratio * 100)}%)`)
        .openPopup();

      // Completed route line
      L.polyline([HUB_COORDS, courierCoords], {
        color: '#D4AF37',
        weight: 4,
      }).addTo(map);

      // Remaining route line
      L.polyline([courierCoords, destCoords], {
        color: '#94A3B8',
        weight: 3,
        dashArray: '6, 8',
      }).addTo(map);

      const bounds = L.latLngBounds([HUB_COORDS, destCoords, courierCoords]);
      map.fitBounds(bounds, { padding: [40, 40] });
    };

    initMap();

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [order]);

  return (
    <div className="rounded-2xl overflow-hidden border border-pure-white/15 bg-charcoal-deep">
      <div className="px-4 py-2.5 bg-pure-white/5 border-b border-pure-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ivory/80">
        <span className="font-semibold text-champagne">Live Delivery Route Map</span>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#34332F] border border-[#D4AF37]" />
            Warehouse
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#B85C38]" />
            Package ({order.status})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            {order.shippingAddress.city} ({order.shippingAddress.pincode})
          </span>
        </div>
      </div>
      <div ref={mapContainerRef} className="w-full h-64 sm:h-72 z-0" />
    </div>
  );
};
