import React, { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import LocationTimeLapse from './LocationTimeLapse';

// Fix for default marker icon in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Inline Icons to avoid dependency issues
const MapIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 7m0 13V7m0 0L9 7" />
  </svg>
);

const SettingsIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const RefreshIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
);

interface LiveTrackingProps {
  onBack?: () => void;
  userRole?: string;
  currentUser?: any;
  locations?: any[];
}

const LiveTracking: React.FC<LiveTrackingProps> = ({ onBack, userRole, currentUser: propsCurrentUser, locations: propsLocations }) => {
  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number } | null>(null);
  const [status, setStatus] = useState<string>('Locating...');
  const [insideGeofence, setInsideGeofence] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'my' | 'fleet'>('my');
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [showTimeline, setShowTimeline] = useState(false);

  const [fleetData, setFleetData] = useState<any[]>([]);
  const currentUser = propsCurrentUser || JSON.parse(localStorage.getItem('currentUser') || 'null');
  const locations = propsLocations || [];
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  // Added missing state variables
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Office Geofence - dynamically resolved
  const getOfficeLocation = () => {
      if (currentUser && currentUser.office && locations) {
        const assignedLocation = locations.find((l: any) => l.name === currentUser.office);
        if (assignedLocation) {
          return {
            lat: assignedLocation.lat,
            lng: assignedLocation.lng,
            radius: assignedLocation.radius || assignedLocation.geofence_radius || 500
          };
        }
      }
      return { lat: 28.6304, lng: 77.2177, radius: 500 }; // Default
  };

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus('Geolocation is not supported by your browser');
      return;
    }

    let watchId: number;

    const startTracking = () => {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentPos({ lat: latitude, lng: longitude });
          setStatus('Live GPS Tracking Active');
          setError(null);

          // Check Geofence
          const office = getOfficeLocation();
          const distance = getDistanceFromLatLonInKm(latitude, longitude, office.lat, office.lng) * 1000;
          setInsideGeofence(distance <= office.radius);
        },
        (err) => {
          console.error("Geolocation Error:", err);
          let msg = 'Unable to retrieve your location';
          if (err.code === 1) msg = 'Location access denied by user';
          if (err.code === 2) msg = 'Location unavailable';
          if (err.code === 3) msg = 'Location request timed out';
          
          setStatus(msg);
          setError(msg);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    };

    startTracking();

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  const createCustomIcon = (color: string, isOnline: boolean) => {
    const svgIcon = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
        <path fill="${color}" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
        ${!isOnline ? '<circle cx="18" cy="6" r="4" fill="red" stroke="white" stroke-width="2"/>' : ''}
      </svg>
    `;
    return L.divIcon({
      className: 'custom-icon',
      html: svgIcon,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });
  };

  const fetchFleetData = useCallback(async () => {
    setIsRefreshing(true);
    setError(null);
    try {
      const response = await fetch('/api/location/fleet');
      
      if (!response.ok) throw new Error('Failed to connect to internal location server');
      
      const fleet = await response.json();
      
      // Deduplicate by taking the most recent location for each user
      const sortedFleet = fleet.sort((a: any, b: any) => {
        const timeA = a.serverTime ? new Date(a.serverTime).getTime() : 0;
        const timeB = b.serverTime ? new Date(b.serverTime).getTime() : 0;
        return timeB - timeA;
      });
      const uniqueFleet = Array.from(new Map(sortedFleet.map((v: any) => [v.deviceName, v])).values());
      
      setFleetData(uniqueFleet);
      setLastUpdate(new Date());
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error fetching fleet data');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Poll Internal Location API
  useEffect(() => {
    if (viewMode !== 'fleet') return;

    fetchFleetData();
    const interval = setInterval(fetchFleetData, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, [viewMode, fetchFleetData]);

  

  function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    var R = 6371; // Radius of the earth in km
    var dLat = deg2rad(lat2 - lat1);
    var dLon = deg2rad(lon2 - lon1);
    var a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    var d = R * c;
    return d;
  }

  function deg2rad(deg: number) {
    return deg * (Math.PI / 180);
  }

  

  const handleManualLocationRefresh = () => {
    if (!navigator.geolocation) {
      setStatus('Geolocation is not supported');
      return;
    }
    setIsRefreshing(true);
    setStatus('Refreshing location...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentPos({ lat: latitude, lng: longitude });
        setStatus('Location updated manually');
        // Check Geofence
        const office = getOfficeLocation();
        const distance = getDistanceFromLatLonInKm(latitude, longitude, office.lat, office.lng) * 1000;
        setInsideGeofence(distance <= office.radius);
        setIsRefreshing(false);
      },
      (err) => {
        console.error(err);
        setStatus('Failed to refresh location');
        setIsRefreshing(false);
      }
    );
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 h-[600px] flex flex-col animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
              title="Go Back"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}
          <div>
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <MapIcon className="w-6 h-6 text-brand-primary" />
              Live Tracking
            </h2>
            <p className="text-sm text-gray-500">
              {viewMode === 'my' ? 'Real-time location & Geofence' : `Fleet Status (${fleetData.length} active)`}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('my')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'my' ? 'bg-white text-brand-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              My View
            </button>
            {(userRole && ['Super Admin', 'Admin', 'Master Admin', 'Company Admin', 'CEO', 'Manager', 'HR'].includes(userRole)) && (
              <button
                onClick={() => setViewMode('fleet')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'fleet' ? 'bg-white text-brand-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Fleet View
              </button>
            )}
          </div>
          
          {viewMode === 'fleet' && fleetData.length > 0 && (
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="ml-2 px-3 py-1.5 border border-gray-200 rounded-md text-sm text-gray-700 focus:ring-brand-primary focus:border-brand-primary outline-none"
            >
              <option value="all">All Employees</option>
              {Array.from(new Set(fleetData.map(v => v.deviceName))).sort().map(name => (
                <option key={name as string} value={name as string}>{name as string}</option>
              ))}
            </select>
          )}

          {viewMode === 'my' && (
            <button
              onClick={handleManualLocationRefresh}
              className={`p-2 text-gray-400 hover:text-brand-primary transition-colors ${isRefreshing ? 'animate-spin text-brand-primary' : ''}`}
              title="Refresh Location"
            >
              <RefreshIcon className="w-5 h-5" />
            </button>
          )}

          
          {viewMode === 'fleet' && selectedUser !== 'all' && (
             <button
              onClick={() => setShowTimeline(true)}
              className="px-3 py-1.5 bg-brand-primary text-white text-sm rounded-lg hover:bg-brand-primary/90 transition-colors shadow"
            >
              View Timeline
            </button>
          )}

          {viewMode === 'fleet' && (
            <>
              <button
                onClick={fetchFleetData}
                className={`p-2 text-gray-400 hover:text-brand-primary transition-colors ${isRefreshing ? 'animate-spin text-brand-primary' : ''}`}
                title="Refresh Data"
              >
                <RefreshIcon className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 rounded-xl overflow-hidden relative z-0">

      {showTimeline && selectedUser !== 'all' && (
        <div className="absolute inset-0 z-[1000] bg-white rounded-xl shadow-xl overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-3 bg-gray-50 border-b">
                <h3 className="font-bold text-gray-800">Timeline: {selectedUser}</h3>
                <button onClick={() => setShowTimeline(false)} className="text-gray-500 hover:text-red-500 font-bold p-2">? Close</button>
            </div>
            <div className="flex-1 w-full relative">
                <LocationTimeLapse userEmail={selectedUser} userName={selectedUser} />
            </div>
        </div>
      )}


        {/* Map Component */}
        {typeof window !== 'undefined' && (
          <MapContainer
            center={currentPos || [28.7041, 77.1025]}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {/* My Location Marker */}
              {viewMode === 'my' && currentPos && (
                <>
                  <Marker position={[currentPos.lat, currentPos.lng]} icon={createCustomIcon('#3B82F6', true)}>
                    <Popup>
                      <div className="text-center">
                        <p className="font-bold">My Location</p>
                        <p className="text-xs text-gray-500 mt-1">Live Update</p>
                        <p className="text-xs text-gray-400">{new Date().toLocaleTimeString()}</p>
                      </div>
                    </Popup>
                  </Marker>
                  
                  {/* Render ALL geofences so user can see them */}
                  {locations && locations.length > 0 ? (
                    locations.map((loc: any, idx: number) => {
                       const isAssigned = currentUser?.office === loc.name;
                       const dist = currentPos ? getDistanceFromLatLonInKm(currentPos.lat, currentPos.lng, loc.lat, loc.lng) * 1000 : Infinity;
                       const isInside = dist <= (loc.radius || loc.geofence_radius || 500);
                       const color = isAssigned ? (isInside ? 'green' : 'red') : 'gray';
                       return (
                         <Circle
                           key={idx}
                           center={[loc.lat, loc.lng]}
                           radius={loc.radius || loc.geofence_radius || 500}
                           pathOptions={{ 
                             color: color, 
                             fillColor: color, 
                             fillOpacity: 0.2,
                             dashArray: isAssigned ? '' : '5, 10'
                           }}
                         />
                       );
                    })
                  ) : (
                    <Circle
                      center={[getOfficeLocation().lat, getOfficeLocation().lng]}
                      radius={getOfficeLocation().radius}
                      pathOptions={{ color: insideGeofence ? 'green' : 'red', fillColor: insideGeofence ? 'green' : 'red', fillOpacity: 0.2 }}
                    />
                  )}
                </>
              )}

              {/* Fleet Markers & Global Geofence */}
              
          {viewMode === 'fleet' && selectedUser !== 'all' && (
             <button
              onClick={() => setShowTimeline(true)}
              className="px-3 py-1.5 bg-brand-primary text-white text-sm rounded-lg hover:bg-brand-primary/90 transition-colors shadow"
            >
              View Timeline
            </button>
          )}

          {viewMode === 'fleet' && (
                <>
                  {locations && locations.length > 0 ? (
                    locations.map((loc: any, idx: number) => (
                      <Circle
                        key={`fleet-${idx}`}
                        center={[loc.lat, loc.lng]}
                        radius={loc.radius || loc.geofence_radius || 500}
                        pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.1, dashArray: '5, 10' }}
                      />
                    ))
                  ) : (
                    <Circle
                      center={[getOfficeLocation().lat, getOfficeLocation().lng]}
                      radius={getOfficeLocation().radius}
                      pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.1, dashArray: '5, 10' }}
                    />
                  )}
                {fleetData
                  .filter((vehicle: any) => selectedUser === 'all' || vehicle.deviceName === selectedUser)
                  .map((vehicle: any) => (
                  <Marker key={vehicle.id} position={[vehicle.latitude, vehicle.longitude]}>
                    <Popup>
                      <div className="min-w-[150px]">
                        <p className="font-bold text-gray-800">{vehicle.user_id || vehicle.deviceName}</p>
                        <div className="text-xs text-gray-500 mt-1 space-y-1">
                          <p>Location: {vehicle.latitude.toFixed(4)}, {vehicle.longitude.toFixed(4)}</p>
                          <p>Last Update: {vehicle.serverTime ? new Date(vehicle.serverTime).toLocaleString() : vehicle.last_updated ? new Date(vehicle.last_updated).toLocaleString() : vehicle.timestamp ? new Date(vehicle.timestamp).toLocaleString() : 'N/A'}</p>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </>
            )}
          </MapContainer>
        )}

        {/* Status Overlays */}
        {viewMode === 'my' && (
          <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-lg border border-gray-100 z-[400]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${insideGeofence ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {insideGeofence ? 'Inside Office Geofence' : 'Outside Office Geofence'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {insideGeofence ? 'Attendance marked automatically' : 'Move closer to office to mark attendance'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">Accuracy</p>
                <p className="text-sm font-medium text-gray-600">High (GPS)</p>
              </div>
            </div>
          </div>
        )}

        {lastUpdate && (
          <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-lg shadow text-xs text-gray-500 z-[400]">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </div>
        )}

        {error && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg shadow-lg z-[500] flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}
      </div>


    </div>
  );
};

export default LiveTracking;

