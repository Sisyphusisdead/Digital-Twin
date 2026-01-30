'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/appStore';
import meerutRoads from '@/data/meerut-roads.json';

// Dynamically import Leaflet components (no SSR)
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const GeoJSON = dynamic(
  () => import('react-leaflet').then((mod) => mod.GeoJSON),
  { ssr: false }
);
const Polyline = dynamic(
  () => import('react-leaflet').then((mod) => mod.Polyline),
  { ssr: false }
);
const CircleMarker = dynamic(
  () => import('react-leaflet').then((mod) => mod.CircleMarker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);

interface CityMapProps {
  onRoadClick?: (roadId: string, roadName: string) => void;
}

export default function CityMap({ onRoadClick }: CityMapProps) {
  const { 
    mapCenter, 
    mapZoom, 
    isNightMode, 
    mode,
    roads,
    setRoads,
    toggleRoadBlock,
    metroRoutes,
    activeMetroRoute
  } = useAppStore();
  
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // Import Leaflet CSS on client side
    import('leaflet/dist/leaflet.css');
    
    // Initialize roads from GeoJSON
    const initialRoads = meerutRoads.features.map((feature, index) => ({
      id: `road-${index}`,
      name: feature.properties.name,
      highway: feature.properties.highway,
      lanes: feature.properties.lanes,
      capacity: feature.properties.capacity,
      coordinates: feature.geometry.coordinates.map(coord => [coord[1], coord[0]] as [number, number]),
      isBlocked: false,
      trafficLevel: Math.random() * 0.6 + 0.2, // Random initial traffic
    }));
    setRoads(initialRoads);
  }, [setRoads]);

  if (!isClient) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900">
        <div className="text-white text-xl animate-pulse">Loading Map...</div>
      </div>
    );
  }

  // Get road color based on traffic level and blocked status
  const getRoadColor = (road: typeof roads[0]) => {
    if (road.isBlocked) return '#ef4444'; // Red for blocked
    if (mode === 'traffic') {
      // Traffic heatmap colors
      if (road.trafficLevel > 0.8) return '#ef4444'; // High traffic - red
      if (road.trafficLevel > 0.5) return '#f59e0b'; // Medium - orange
      if (road.trafficLevel > 0.3) return '#eab308'; // Low-medium - yellow
      return '#22c55e'; // Low traffic - green
    }
    // Default road colors by type
    switch (road.highway) {
      case 'trunk': return '#60a5fa';
      case 'primary': return '#818cf8';
      case 'secondary': return '#a78bfa';
      default: return '#94a3b8';
    }
  };

  const getRoadWeight = (highway: string) => {
    switch (highway) {
      case 'trunk': return 5;
      case 'primary': return 4;
      case 'secondary': return 3;
      default: return 2;
    }
  };

  // Dark mode tile layer
  const tileUrl = isNightMode
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  return (
    <MapContainer
      center={mapCenter}
      zoom={mapZoom}
      className="w-full h-full"
      style={{ background: isNightMode ? '#0f172a' : '#f1f5f9' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url={tileUrl}
      />
      
      {/* Render roads */}
      {roads.map((road) => (
        <Polyline
          key={road.id}
          positions={road.coordinates}
          pathOptions={{
            color: getRoadColor(road),
            weight: getRoadWeight(road.highway),
            opacity: road.isBlocked ? 1 : 0.8,
            dashArray: road.isBlocked ? '10, 10' : undefined,
          }}
          eventHandlers={{
            click: () => {
              if (mode === 'traffic' || mode === 'events') {
                toggleRoadBlock(road.id);
                onRoadClick?.(road.id, road.name);
              }
            },
          }}
        >
          <Popup>
            <div className="text-sm">
              <strong>{road.name}</strong>
              <br />
              Type: {road.highway}
              <br />
              Lanes: {road.lanes}
              <br />
              Capacity: {road.capacity} vehicles/hr
              <br />
              Traffic: {Math.round(road.trafficLevel * 100)}%
              {road.isBlocked && (
                <span className="text-red-500 font-bold block mt-1">
                  🚧 BLOCKED
                </span>
              )}
            </div>
          </Popup>
        </Polyline>
      ))}

      {/* Render metro routes */}
      {metroRoutes.map((route) => (
        <Polyline
          key={route.id}
          positions={route.path.map(coord => [coord[0], coord[1]])}
          pathOptions={{
            color: route.color,
            weight: 6,
            opacity: 0.9,
          }}
        />
      ))}

      {/* Render metro stations */}
      {metroRoutes.flatMap((route) =>
        route.stations.map((station) => (
          <CircleMarker
            key={station.id}
            center={station.coordinates}
            radius={8}
            pathOptions={{
              color: '#ffffff',
              fillColor: route.color,
              fillOpacity: 1,
              weight: 2,
            }}
          >
            <Popup>{station.name}</Popup>
          </CircleMarker>
        ))
      )}

      {/* Active metro route being drawn */}
      {activeMetroRoute && (
        <>
          <Polyline
            positions={activeMetroRoute.path.map(coord => [coord[0], coord[1]])}
            pathOptions={{
              color: activeMetroRoute.color,
              weight: 6,
              opacity: 0.7,
              dashArray: '15, 10',
            }}
          />
          {activeMetroRoute.stations.map((station) => (
            <CircleMarker
              key={station.id}
              center={station.coordinates}
              radius={10}
              pathOptions={{
                color: '#ffffff',
                fillColor: activeMetroRoute.color,
                fillOpacity: 1,
                weight: 3,
              }}
            >
              <Popup>{station.name || 'New Station'}</Popup>
            </CircleMarker>
          ))}
        </>
      )}
    </MapContainer>
  );
}
