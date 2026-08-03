import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

interface LocationTimeLapseProps {
    userEmail: string;
    userName: string;
}

const LocationTimeLapse: React.FC<LocationTimeLapseProps> = ({ userEmail, userName }) => {
    const [locations, setLocations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);

    useEffect(() => {
        const fetchLocations = async () => {
            setLoading(true);
            try {
                const response = await fetch(`/api/location/timeline?userEmail=${encodeURIComponent(userEmail)}&date=${selectedDate}`);
                if (response.ok) {
                    const data = await response.json();
                    setLocations(data);
                    if (data.length > 0) setCurrentIndex(data.length - 1);
                }
            } catch (err) {
                console.error('Failed to fetch timeline', err);
            }
            setLoading(false);
        };

        if (userName) {
            fetchLocations();
        }
    }, [userEmail, userName, selectedDate]);

    useEffect(() => {
        let interval: any;
        if (isPlaying && locations.length > 0) {
            interval = setInterval(() => {
                setCurrentIndex(prev => {
                    if (prev >= locations.length - 1) {
                        setIsPlaying(false);
                        return prev;
                    }
                    return prev + 1;
                });
            }, 1000); // 1 second per location
        }
        return () => clearInterval(interval);
    }, [isPlaying, locations.length]);

    const handlePlayPause = () => {
        if (currentIndex >= locations.length - 1) {
            setCurrentIndex(0); // reset if at the end
        }
        setIsPlaying(!isPlaying);
    };

    if (loading) return <div className="p-4 text-center">Loading timeline...</div>;
    if (locations.length === 0) return <div className="p-4 text-center">No location data found for today.</div>;

    const currentLocation = locations[currentIndex];
    const path = locations.slice(0, currentIndex + 1).map(loc => [loc.latitude, loc.longitude] as [number, number]);

    const markerIcon = new L.Icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    });

    return (
        <div className="flex flex-col h-full bg-white text-gray-800 rounded-lg overflow-hidden">
            {/* Header / Controls */}
            <div className="p-4 bg-gray-100 border-b border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-lg">{userName}'s Timeline</h3>
                        <input 
                            type="date" 
                            className="ml-2 border border-gray-300 rounded px-2 py-1 text-sm bg-white"
                            value={selectedDate}
                            max={new Date().toISOString().split('T')[0]}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />
                    </div>
                    <p className="text-sm text-gray-500">
                        {locations.length > 0 ? new Date(currentLocation.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'No Data'}
                    </p>
                </div>

                <div className="flex items-center gap-4 flex-1 w-full max-w-md">
                    <button 
                        onClick={handlePlayPause}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium transition-colors"
                    >
                        {isPlaying ? 'Pause' : 'Play'}
                    </button>
                    
                    <input 
                        type="range" 
                        min="0" 
                        max={locations.length - 1} 
                        value={currentIndex} 
                        onChange={(e) => {
                            setCurrentIndex(parseInt(e.target.value));
                            setIsPlaying(false);
                        }}
                        className="flex-1 cursor-pointer"
                    />
                    
                    <span className="text-sm text-gray-500 min-w-[3rem] text-right">
                        {currentIndex + 1} / {locations.length}
                    </span>
                </div>
            </div>

            {/* Map */}
            <div className="flex-1 relative">
                <MapContainer 
                    center={[currentLocation.latitude, currentLocation.longitude]} 
                    zoom={15} 
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <Polyline positions={path} color="blue" weight={3} opacity={0.6} />
                    <Marker position={[currentLocation.latitude, currentLocation.longitude]} icon={markerIcon}>
                        <Popup>
                            <div>
                                <p className="font-semibold">{userName}</p>
                                <p className="text-sm">{new Date(currentLocation.timestamp).toLocaleTimeString()}</p>
                            </div>
                        </Popup>
                    </Marker>
                </MapContainer>
            </div>
        </div>
    );
};

export default LocationTimeLapse;
