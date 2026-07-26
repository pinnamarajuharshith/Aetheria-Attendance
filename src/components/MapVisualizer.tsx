import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Employee, AttendanceStatus } from '../types';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapVisualizerProps {
  employees: Employee[];
}

const MapVisualizer: React.FC<MapVisualizerProps> = ({ employees }) => {
  const locatedEmployees = employees.filter(e => e.location);
  const centerLat = 20.5937; // India Center
  const centerLng = 78.9629;

  return (
    <div className="w-full h-[500px] bg-gray-100 rounded-xl overflow-hidden shadow-sm border border-gray-200 mt-6 relative z-0">
      <MapContainer center={[centerLat, centerLng]} zoom={5} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {locatedEmployees.map(emp => (
          <Marker key={emp.id} position={[emp.location!.lat, emp.location!.lng]}>
            <Popup>
              <div className="text-center">
                <div className="font-bold text-[#004F8F]">{emp.name}</div>
                <div className="text-xs text-gray-600">{emp.role}</div>
                <div className={`text-xs font-bold mt-1 ${emp.status === AttendanceStatus.CheckedIn ? 'text-green-600' : 'text-red-500'}`}>
                  {emp.status}
                </div>
                <div className="text-[10px] text-gray-400 mt-1">{emp.location?.label}</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="absolute bottom-4 left-4 bg-white/90 p-3 rounded-lg shadow-md backdrop-blur-sm z-[1000] text-xs">
        <h4 className="font-bold text-gray-700 mb-2">Live Workforce Map</h4>
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
          <span>{locatedEmployees.length} Active Locations</span>
        </div>
      </div>
    </div>
  );
};

export default MapVisualizer;
