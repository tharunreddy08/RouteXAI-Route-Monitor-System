import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { RouteStatus } from '../types';

interface MapProps {
  routeStatus: RouteStatus;
}

const ROUTE_A_WAYPOINTS: [number, number][] = [
  [13.0827, 80.2707],
  [13.0900, 80.2800],
  [13.0950, 80.2850],
  [13.1000, 80.2900]
];

const ROUTE_B_WAYPOINTS: [number, number][] = [
  [13.0827, 80.2707],
  [13.0850, 80.2650],
  [13.0920, 80.2750],
  [13.1000, 80.2900]
];

export default function Map({ routeStatus }: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);
  const ambulanceMarkerRef = useRef<L.Marker | null>(null);
  const animationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;

    const map = L.map(mapRef.current).setView([13.0827, 80.2707], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    leafletMapRef.current = map;

    const ambulanceIcon = L.divIcon({
      className: 'custom-ambulance-marker',
      html: `<div style="
        background-color: #FF0000;
        border: 3px solid #FFFFFF;
        border-radius: 50%;
        width: 24px;
        height: 24px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        color: white;
        font-size: 12px;
      ">🚑</div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    const ambulanceMarker = L.marker(ROUTE_A_WAYPOINTS[0], {
      icon: ambulanceIcon,
      title: 'Emergency Vehicle'
    }).addTo(map);

    ambulanceMarkerRef.current = ambulanceMarker;

    return () => {
      if (animationIntervalRef.current) {
        clearInterval(animationIntervalRef.current);
      }
      map.remove();
      leafletMapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!leafletMapRef.current) return;

    const waypoints = routeStatus === 'BLOCKED' ? ROUTE_B_WAYPOINTS : ROUTE_A_WAYPOINTS;
    const routeColor = routeStatus === 'BLOCKED' ? '#EF4444' : '#10B981';

    if (routePolylineRef.current) {
      leafletMapRef.current.removeLayer(routePolylineRef.current);
    }

    const polyline = L.polyline(waypoints, {
      color: routeColor,
      weight: 6,
      opacity: 0.8,
      smoothFactor: 1
    }).addTo(leafletMapRef.current);

    routePolylineRef.current = polyline;

    const bounds = L.latLngBounds(waypoints);
    leafletMapRef.current.fitBounds(bounds, { padding: [50, 50] });

    if (ambulanceMarkerRef.current) {
      ambulanceMarkerRef.current.setLatLng(waypoints[0]);
      animateAmbulance(waypoints);
    }
  }, [routeStatus]);

  const animateAmbulance = (path: [number, number][]) => {
    if (animationIntervalRef.current) {
      clearInterval(animationIntervalRef.current);
    }

    let index = 0;
    const totalSteps = 50;
    const pathSegments: [number, number][] = [];

    for (let i = 0; i < path.length - 1; i++) {
      const start = path[i];
      const end = path[i + 1];
      const steps = Math.floor(totalSteps / (path.length - 1));

      for (let j = 0; j <= steps; j++) {
        const lat = start[0] + (end[0] - start[0]) * (j / steps);
        const lng = start[1] + (end[1] - start[1]) * (j / steps);
        pathSegments.push([lat, lng]);
      }
    }

    animationIntervalRef.current = setInterval(() => {
      if (index < pathSegments.length && ambulanceMarkerRef.current) {
        ambulanceMarkerRef.current.setLatLng(pathSegments[index]);
        index++;
      } else {
        if (animationIntervalRef.current) {
          clearInterval(animationIntervalRef.current);
        }
      }
    }, 100);
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className={`rounded-xl shadow-2xl overflow-hidden border-4 transition-all duration-500 ${
        routeStatus === 'BLOCKED' ? 'border-red-500' : 'border-green-500'
      }`}>
        <div className={`p-4 text-white font-bold text-center transition-colors duration-500 ${
          routeStatus === 'BLOCKED' ? 'bg-red-600' : 'bg-green-600'
        }`}>
          {routeStatus === 'BLOCKED' ? 'ROUTE B - ALTERNATE PATH' : 'ROUTE A - OPTIMAL PATH'}
        </div>
        <div
          ref={mapRef}
          className="w-full h-[600px] bg-gray-200"
        />
      </div>
    </div>
  );
}
