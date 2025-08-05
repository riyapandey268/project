import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import { useAppSelector, useAppDispatch } from '../hooks/redux';
import { setMapCenter, setCurrentBasemap } from '../store/slices/incidentSlice';
import { Incident } from '../types/incident';
import L from 'leaflet';
import { Layers, ToggleLeft, ToggleRight } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons
const createIncidentIcon = (incident: Incident) => {
  const isCritical = incident.incidentType === 'Fire' && incident.severity === 'Critical';
  const colors: { [key: string]: string } = {
    Fire: '#dc2626',
    Flood: '#2563eb',
    Earthquake: '#7c2d12',
    Hurricane: '#6b21a8',
    Explosion: '#dc2626',
    Other: '#6b7280'
  };

  const severityColors: { [key: string]: string } = {
    Critical: '#dc2626',
    High: '#ea580c',
    Medium: '#ca8a04',
    Low: '#16a34a'
  };

  const color = colors[incident.incidentType] || colors.Other;
  const severityColor = severityColors[incident.severity] || severityColors.Low;

  return L.divIcon({
    html: `
      <div class="relative">
        <div class="w-6 h-6 rounded-full border-2 border-white shadow-lg ${
          isCritical ? 'animate-pulse bg-red-500' : ''
        }" style="background-color: ${color}">
        </div>
        ${isCritical ? '<div class="absolute inset-0 w-6 h-6 rounded-full bg-red-500 animate-ping opacity-75"></div>' : ''}
      </div>
    `,
    className: 'custom-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

const MapClickHandler: React.FC = () => {
  useMapEvents({
    click: (e) => {
      if (window.handleMapClick) {
        window.handleMapClick(e.latlng.lat, e.latlng.lng);
      }
    }
  });
  return null;
};

const MapController: React.FC = () => {
  const map = useMap();
  const { mapCenter } = useAppSelector((state) => state.incidents);

  useEffect(() => {
    map.setView(mapCenter, map.getZoom());
  }, [map, mapCenter]);

  return null;
};

const IncidentMap: React.FC = () => {
  const dispatch = useAppDispatch();
  const { incidents, mapCenter, currentBasemap } = useAppSelector((state) => state.incidents);

  const basemaps = {
    streets: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
  };

  const toggleBasemap = () => {
    const newBasemap = currentBasemap === 'streets' ? 'satellite' : 'streets';
    dispatch(setCurrentBasemap(newBasemap));
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getSeverityBadgeClass = (severity: string) => {
    const classes = {
      Critical: 'bg-red-100 text-red-800',
      High: 'bg-orange-100 text-orange-800',
      Medium: 'bg-yellow-100 text-yellow-800',
      Low: 'bg-green-100 text-green-800'
    };
    return classes[severity as keyof typeof classes] || classes.Low;
  };

  return (
    <div className="relative h-full rounded-lg overflow-hidden shadow-md">
      {/* Basemap Toggle */}
      <div className="absolute top-4 right-4 z-[1000] bg-white rounded-lg shadow-md">
        <button
          onClick={toggleBasemap}
          className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <Layers className="w-4 h-4" />
          <span>{currentBasemap === 'streets' ? 'Streets' : 'Satellite'}</span>
          {currentBasemap === 'streets' ? 
            <ToggleLeft className="w-4 h-4" /> : 
            <ToggleRight className="w-4 h-4 text-blue-600" />
          }
        </button>
      </div>

      <MapContainer
        center={mapCenter}
        zoom={11}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url={basemaps[currentBasemap as keyof typeof basemaps]}
        />
        
        <MapClickHandler />
        <MapController />

        {incidents.map((incident) => (
          <Marker
            key={incident.id}
            position={[incident.latitude, incident.longitude]}
            icon={createIncidentIcon(incident)}
          >
            <Popup className="custom-popup">
              <div className="p-2 min-w-[250px]">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{incident.incidentType}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityBadgeClass(incident.severity)}`}>
                    {incident.severity}
                  </span>
                </div>
                
                <p className="text-gray-700 text-sm mb-2">{incident.description}</p>
                
                <div className="space-y-1 text-xs text-gray-500">
                  {incident.reporterName && (
                    <p><span className="font-medium">Reporter:</span> {incident.reporterName}</p>
                  )}
                  <p><span className="font-medium">Time:</span> {formatTime(incident.timestamp)}</p>
                  <p><span className="font-medium">Location:</span> {incident.latitude.toFixed(4)}, {incident.longitude.toFixed(4)}</p>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default IncidentMap;