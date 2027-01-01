import React, { useState } from 'react';
import { AttendanceSession, UserProfile } from '../types';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { SearchIcon, CloseIcon } from './Icons';

// Fix Leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface AttendanceReportProps {
    sessions: AttendanceSession[];
    users: UserProfile[];
    teams: string[];
}

const AttendanceReport: React.FC<AttendanceReportProps> = ({ sessions, users, teams }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTeam, setSelectedTeam] = useState('All');
    const [dateFilter, setDateFilter] = useState('All'); // All, Today, This Week, This Month
    const [selectedLocation, setSelectedLocation] = useState<{ lat: number, lng: number, label: string } | null>(null);

    const filterDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const today = new Date();
        if (dateFilter === 'Today') {
            return date.toDateString() === today.toDateString();
        }
        if (dateFilter === 'This Week') {
            const firstDay = new Date(today.setDate(today.getDate() - today.getDay()));
            return date >= firstDay;
        }
        if (dateFilter === 'This Month') {
            return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
        }
        if (dateFilter === 'This Year') {
            return date.getFullYear() === today.getFullYear();
        }
        return true;
    };

    // Synthesize holiday records for the past 7 days
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const holidaySessions: any[] = [];
    users.forEach(user => {
        let offs: string[] = [];
        try { offs = typeof user.weekly_offs === 'string' ? JSON.parse(user.weekly_offs) : (user.weekly_offs || []); } catch(e){}
        if (offs.length > 0) {
            for (let i = 0; i < 7; i++) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const dayName = dayNames[d.getDay()];
                if (offs.includes(dayName)) {
                    const dateStr = d.toISOString().split('T')[0];
                    const actuallyCheckedIn = sessions.some(s => s.user_id === user.email && s.date === dateStr);
                    if (!actuallyCheckedIn) {
                        holidaySessions.push({
                            id: `holiday-${user.email}-${dateStr}`,
                            user_id: user.email,
                            date: dateStr,
                            status: 'Holiday',
                            check_in_time: '-',
                            check_out_time: null
                        });
                    }
                }
            }
        }
    });

    const allSessions = [...sessions, ...holidaySessions];

    const filteredSessions = allSessions.filter(session => {
        const user = users.find(u => u.email === session.user_id);
        if (!user) return false;

        const matchesSearch = (user.name || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTeam = selectedTeam === 'All' || user.team === selectedTeam;
        const matchesDate = filterDate(session.date);

        return matchesSearch && matchesTeam && matchesDate;
    });

    return (
        <div className="p-6 h-full flex flex-col bg-gray-50">
            {/* ... (Header remains same) */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#004F8F]">Attendance Report</h1>
                    <p className="text-gray-500 text-sm">View detailed attendance logs and locations</p>
                </div>

                <div className="flex gap-2">
                    <select
                        value={selectedTeam}
                        onChange={(e) => setSelectedTeam(e.target.value)}
                        className="p-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-[#004F8F]"
                    >
                        <option value="All">All Teams</option>
                        {teams.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>

                    <select
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        className="p-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-[#004F8F]"
                    >
                        <option value="All">All Time</option>
                        <option value="Today">Today</option>
                        <option value="This Week">This Week</option>
                        <option value="This Month">This Month</option>
                        <option value="This Year">This Year</option>
                    </select>
                </div>
            </div>

            <div className="mb-6 relative">
                <input
                    type="text"
                    placeholder="Search employee..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#004F8F] outline-none shadow-sm"
                />
                <div className="absolute left-3 top-3.5 text-gray-400"><SearchIcon /></div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="p-4 font-semibold text-gray-600 text-sm">Employee</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm">Date</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm">Check In</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm">Check Out</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm">Status</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm text-right">Location</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredSessions.length === 0 ? (
                            <tr><td colSpan={6} className="p-8 text-center text-gray-400">No attendance records found.</td></tr>
                        ) : (
                            filteredSessions.map(session => {
                                const user = users.find(u => u.email === session.user_id);
                                if (!user) return null;

                                return (
                                    <tr key={session.id} className="hover:bg-blue-50/30 transition-colors">
                                        <td className="p-4">
                                            <div className="font-medium text-gray-900">{user.name}</div>
                                            <div className="text-xs text-gray-500">{user.team || 'No Team'}</div>
                                        </td>
                                        <td className="p-4 text-sm text-gray-600">{new Date(session.date).toLocaleDateString()}</td>
                                        <td className="p-4 text-sm text-gray-600">{session.check_in_time}</td>
                                        <td className="p-4 text-sm text-gray-600">{session.check_out_time || '-'}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium 
                         ${session.status === 'Present' ? 'bg-green-100 text-green-800' :
                                                    session.status === 'Half Day' ? 'bg-yellow-100 text-yellow-800' : 
                                                    session.status === 'Holiday' ? 'bg-blue-100 text-blue-800' : 
                                                    'bg-red-100 text-red-800'}`}>
                                                {session.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            {session.check_in_location && (
                                                <button
                                                    onClick={() => {
                                                        try {
                                                            const parsed = typeof session.check_in_location === 'string' 
                                                                ? JSON.parse(session.check_in_location) 
                                                                : session.check_in_location;
                                                            setSelectedLocation(parsed);
                                                        } catch (e) {
                                                            console.error('Failed to parse location', e);
                                                        }
                                                    }}
                                                    className="text-blue-600 hover:underline text-sm inline-flex items-center gap-1"
                                                >
                                                    View Map
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Map Modal */}
            {selectedLocation && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl h-[500px] overflow-hidden animate-scale-in relative">
                        <button
                            onClick={() => setSelectedLocation(null)}
                            className="absolute top-4 right-4 z-[1000] bg-white p-2 rounded-full shadow-md hover:bg-gray-100"
                        >
                            <CloseIcon />
                        </button>
                        <MapContainer
                            center={[selectedLocation.lat, selectedLocation.lng]}
                            zoom={15}
                            style={{ height: '100%', width: '100%' }}
                        >
                            <TileLayer
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            />
                            <Marker position={[selectedLocation.lat, selectedLocation.lng]}>
                                <Popup>{selectedLocation.label}</Popup>
                            </Marker>
                        </MapContainer>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AttendanceReport;
