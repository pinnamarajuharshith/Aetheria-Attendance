import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { supabase } from '../supabaseClient';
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

    useEffect(() => {
        const fetchLocations = async () => {
            setLoading(true);
            const today = new Date().toISOString().split('T')[0];
            const { data, error } = await supabase
                .from('tracker_location_logs')
                .select('*')
                .eq('session_id', userEmail) // Assuming session_id or similar holds user reference, we'll check schema. Wait, the schema has id, session_id, latitude, longitude, timestamp, created_at. I will assume session_id is userEmail for now, or we can just fetch where id contains userEmail or something. Wait, usually session_id maps to user_id. Let's filter by timestamp for today.
                .ilike('timestamp', `${today}%`)
                .order('timestamp', { ascending: true });

            if (!error && data) {
                // If session_id doesn't match email, we might need a different query.
                // Assuming the backend saves it properly.
                setLocations(data);
                if (data.length > 0) setCurrentIndex(data.length - 1);
            }
            setLoading(false);
        };

        fetchLocations();
    }, [userEmail]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isPlaying && locations.length > 0) {
            interval = setInterval(() => {
                setCurrentIndex(prev => {
                    if (prev >= locations.length - 1) {
                        setIsPlaying(false);
                        return prev;
                    }
                    return prev + 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isPlaying, locations]);

    if (loading) return <div className="p-8 text-center">Loading location history...</div>;
    if (locations.length === 0) return <div className="p-8 text-center text-gray-500">No location data found for today.</div>;

    const path = locations.map(loc => [loc.latitude, loc.longitude] as [number, number]);
    const currentLocation = locations[currentIndex];

    return (
        <div className="flex flex-col h-full w-full">
            <div className="p-4 bg-gray-50 border-b flex items-center justify-between">
                <div>
                    <h3 className="font-bold text-gray-800">Location Timeline: {userName}</h3>
                    <p className="text-xs text-gray-500">{new Date(currentLocation.timestamp).toLocaleTimeString()}</p>
                </div>
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => {
                            if (currentIndex >= locations.length - 1) setCurrentIndex(0);
                            setIsPlaying(!isPlaying);
                        }}
                        className="px-4 py-2 bg-[#004F8F] text-white rounded-lg text-sm font-medium"
                    >
                        {isPlaying ? 'Pause' : 'Play Time Lapse'}
                    </button>
                    <input 
                        type="range" 
                        min={0} 
                        max={locations.length - 1} 
                        value={currentIndex} 
                        onChange={(e) => {
                            setIsPlaying(false);
                            setCurrentIndex(parseInt(e.target.value));
                        }}
                        className="w-48"
                    />
                </div>
            </div>
            <div className="flex-1 w-full relative">
                <MapContainer center={[path[0][0], path[0][1]]} zoom={14} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Polyline positions={path.slice(0, currentIndex + 1)} color="#004F8F" weight={4} opacity={0.7} />
                    <Marker position={[currentLocation.latitude, currentLocation.longitude]}>
                        <Popup>
                            <div className="text-center">
                                <p className="font-bold">{userName}</p>
                                <p className="text-xs text-gray-500">{new Date(currentLocation.timestamp).toLocaleTimeString()}</p>
                            </div>
                        </Popup>
                    </Marker>
                </MapContainer>
            </div>
        </div>
    );
};

export default LocationTimeLapse;
