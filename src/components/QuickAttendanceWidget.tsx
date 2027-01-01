import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Camera, Navigation, Coffee, LogOut, Play, ShieldCheck, AlertCircle } from 'lucide-react';

interface QuickAttendanceWidgetProps {
  currentUser?: any;
  onNavigate?: (view: string) => void;
}

export const QuickAttendanceWidget: React.FC<QuickAttendanceWidgetProps> = ({ currentUser, onNavigate }) => {
  const [session, setSession] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [coords, setCoords] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [gpsError, setGpsError] = useState<string>('');

  // 1. Live Digital Clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // 2. Fetch Today's Attendance Session
  const fetchTodaySession = async () => {
    if (!currentUser?.email) return;
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from('attendance_sessions')
        .select('*')
        .eq('user_id', currentUser.email)
        .eq('date', today)
        .order('created_at', { ascending: false })
        .limit(1);

      if (!error && data && data.length > 0) {
        setSession(data[0]);
      } else {
        setSession(null);
      }
    } catch (err) {
      console.error('Error fetching session for widget:', err);
    }
  };

  useEffect(() => {
    fetchTodaySession();
    const interval = setInterval(fetchTodaySession, 15000); // refresh session status every 15s
    return () => clearInterval(interval);
  }, [currentUser]);

  // 3. Get Live GPS Coordinates
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy || 5,
          });
          setGpsError('');
        },
        () => {
          setGpsError('GPS signal unavailable');
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 10000 }
      );
    }
  }, []);

  // Determine attendance status
  const getStatus = () => {
    if (!session) return 'not_started';
    if (session.check_out_time) return 'checked_out';
    if (session.break_start_time && !session.break_end_time) return 'on_break';
    return 'checked_in';
  };

  const status = getStatus();

  // Quick Break Handlers
  const handleToggleBreak = async (type: string) => {
    if (!session || !currentUser?.email) return;
    try {
      if (type === 'start') {
        await supabase.from('attendance_sessions').update({
          break_start_time: new Date().toLocaleTimeString(),
          status: 'On Break'
        }).eq('id', session.id);
      } else {
        await supabase.from('attendance_sessions').update({
          break_end_time: new Date().toLocaleTimeString(),
          status: 'Present'
        }).eq('id', session.id);
      }
      fetchTodaySession();
    } catch (e) {
      console.error('Error toggling break:', e);
    }
  };

  return (
    <div className="bg-gradient-to-r from-[#003B6D] via-[#004F8F] to-[#005B9A] text-white p-6 rounded-2xl shadow-xl border border-blue-400/30 mb-6 relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
      {/* Decorative glass background orb */}
      <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-0 right-1/3 w-32 h-32 bg-indigo-300/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        {/* Left Section: Title, Time & Live GPS Coordinates */}
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-white/10 rounded-xl border border-white/15 backdrop-blur-md">
              <Navigation className="w-5 h-5 text-emerald-300 animate-pulse" />
            </span>
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
              Live Attendance & Geofence Tracking
              <span className="text-xs font-mono bg-blue-900/60 text-blue-200 border border-blue-400/30 px-2.5 py-0.5 rounded-full">
                {currentTime || '00:00:00'}
              </span>
            </h2>
          </div>

          <p className="text-sm text-blue-100 font-medium flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Assigned Work Location: <strong className="text-white">{currentUser?.office_location || currentUser?.branch || 'HQ Campus'}</strong>
            </span>
            {coords ? (
              <span className="flex items-center gap-1 text-xs font-mono bg-black/20 px-2 py-0.5 rounded-md text-emerald-300 border border-emerald-500/20">
                📍 Lat: {coords.lat.toFixed(4)}, Lng: {coords.lng.toFixed(4)} (±{Math.round(coords.accuracy)}m)
              </span>
            ) : gpsError ? (
              <span className="flex items-center gap-1 text-xs font-mono bg-rose-950/40 px-2 py-0.5 rounded-md text-rose-300 border border-rose-500/20">
                <AlertCircle className="w-3.5 h-3.5" /> {gpsError}
              </span>
            ) : (
              <span className="text-xs text-blue-200 italic">Acquiring live GPS satellite lock...</span>
            )}
          </p>

          {/* Status Badge */}
          <div className="pt-1">
            {status === 'checked_in' && (
              <div className="inline-flex items-center gap-2.5 bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 px-3.5 py-1 rounded-full text-sm font-semibold shadow-inner">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Checked In Today • Since {session?.check_in_time || '09:00 AM'}</span>
                <span className="text-xs bg-emerald-950/60 px-2 py-0.5 rounded text-emerald-300 border border-emerald-500/30">Tracking ACTIVE</span>
              </div>
            )}
            {status === 'on_break' && (
              <div className="inline-flex items-center gap-2.5 bg-amber-500/20 text-amber-200 border border-amber-400/40 px-3.5 py-1 rounded-full text-sm font-semibold shadow-inner">
                <Coffee className="w-4 h-4 text-amber-300" />
                <span>Currently On Break • Started at {session?.break_start_time || '13:00'}</span>
                <span className="text-xs bg-amber-950/60 px-2 py-0.5 rounded text-amber-300 border border-amber-500/30">Tracking PAUSED</span>
              </div>
            )}
            {status === 'checked_out' && (
              <div className="inline-flex items-center gap-2.5 bg-rose-500/20 text-rose-200 border border-rose-400/40 px-3.5 py-1 rounded-full text-sm font-semibold shadow-inner">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span>Checked Out Today • At {session?.check_out_time || '18:00'}</span>
                <span className="text-xs bg-rose-950/60 px-2 py-0.5 rounded text-rose-300 border border-rose-500/30">Shift Completed</span>
              </div>
            )}
            {status === 'not_started' && (
              <div className="inline-flex items-center gap-2.5 bg-slate-800/60 text-slate-200 border border-slate-500/40 px-3.5 py-1 rounded-full text-sm font-semibold shadow-inner">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                <span>Ready for Attendance Check-In • Not started today</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Section: Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-start lg:justify-end">
          {status === 'not_started' && (
            <button
              onClick={() => onNavigate?.('Attendance')}
              className="flex-1 sm:flex-initial bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg hover:shadow-emerald-500/30 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 text-sm border border-emerald-400/30 group cursor-pointer"
            >
              <Camera className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span>Check In & Start Tracking</span>
            </button>
          )}

          {status === 'checked_in' && (
            <>
              <button
                onClick={() => handleToggleBreak('start')}
                className="bg-amber-500/90 hover:bg-amber-600 text-white font-semibold px-4.5 py-2.5 rounded-xl shadow transition-all flex items-center gap-2 text-sm border border-amber-400/30 cursor-pointer"
              >
                <Coffee className="w-4 h-4" />
                <span>Take Break</span>
              </button>
              <button
                onClick={() => onNavigate?.('Attendance')}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-md hover:shadow-rose-600/30 transition-all transform hover:-translate-y-0.5 flex items-center gap-2 text-sm border border-rose-400/30 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Check Out</span>
              </button>
            </>
          )}

          {status === 'on_break' && (
            <>
              <button
                onClick={() => handleToggleBreak('end')}
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 text-sm border border-emerald-400/30 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Resume Work</span>
              </button>
              <button
                onClick={() => onNavigate?.('Attendance')}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold px-4.5 py-2.5 rounded-xl shadow transition-all flex items-center gap-2 text-sm border border-rose-400/30 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Check Out</span>
              </button>
            </>
          )}

          {status === 'checked_out' && (
            <button
              onClick={() => onNavigate?.('Attendance')}
              className="bg-white/10 hover:bg-white/20 text-white font-semibold px-4 py-2.5 rounded-xl border border-white/20 transition-all flex items-center gap-2 text-sm cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Re-open Check In</span>
            </button>
          )}

          <button
            onClick={() => onNavigate?.('Live Tracking')}
            className="bg-blue-900/60 hover:bg-blue-800/80 text-blue-100 font-medium px-4 py-3 sm:py-2.5 rounded-xl border border-blue-400/30 transition-all flex items-center justify-center gap-2 text-sm hover:text-white cursor-pointer"
            title="View Live Employee Tracking Map"
          >
            <Navigation className="w-4 h-4 text-blue-300" />
            <span className="whitespace-nowrap">Live Map</span>
          </button>
        </div>
      </div>
    </div>
  );
};
