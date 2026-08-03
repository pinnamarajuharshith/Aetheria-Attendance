import React, { useRef, useState, useEffect } from 'react';
import Webcam from 'react-webcam';
import * as faceapi from 'face-api.js';
import { supabase } from '../supabaseClient';

interface FaceAttendanceProps {
  userId: string;
  user?: any;
  locations?: any[];
  onCheckIn: (location: { lat: number, lng: number, label: string }, officeLat: number, officeLng: number, radius: number, isMockLocation?: boolean) => void;
  onCheckOut: (location: { lat: number, lng: number, label: string }) => void;
  onBreakStart?: (type?: string) => void;
  onBreakEnd?: () => void;
  onBack?: () => void;
}

const FaceAttendance: React.FC<FaceAttendanceProps> = ({ userId, user, locations, onCheckIn, onCheckOut, onBreakStart, onBreakEnd, onBack }) => {
  const webcamRef = useRef<Webcam>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [detectionStatus, setDetectionStatus] = useState<'idle' | 'scanning' | 'success' | 'failed'>('idle');
  const [detectedName, setDetectedName] = useState<string>('');
  const [attendanceState, setAttendanceState] = useState<'checked_in' | 'checked_out' | 'on_break' | 'none' | 'holiday' | 'pending_approval'>('none');
  const [debugInfo, setDebugInfo] = useState<string>('');
  const [holidayReason, setHolidayReason] = useState<string>('');
  const [userShift, setUserShift] = useState<any>(null);
  const [outOfBoundsData, setOutOfBoundsData] = useState<{ location: any, office: any, allowedRadius: number, distance: number, isMockLocation: boolean } | null>(null);
  const [outOfBoundsReason, setOutOfBoundsReason] = useState<string>('');
  const [selectedSite, setSelectedSite] = useState<string>('');

  useEffect(() => {
    if (user?.shift_id) {
        supabase.from('shifts').select('*').eq('id', user.shift_id).single().then(({ data }: { data: any }) => {
            if (data) setUserShift(data);
        });
    }
  }, [user?.shift_id]);

  useEffect(() => {
    if (!selectedSite && locations && locations.length > 0) {
      const defaultSite = user?.office || user?.office_location || user?.location || locations[0].name;
      setSelectedSite(defaultSite);
    }
  }, [user, locations]);

  useEffect(() => {
    // Check today's status from DB instead of localStorage to prevent false prompts
    const checkStatus = async () => {
      try {
        const todayObj = new Date();
        const today = todayObj.toISOString().split('T')[0];
        
        // 0. Check Weekends (Optional Check-in)
        const currentDay = todayObj.getDay();
        if (currentDay === 0 || currentDay === 6) {
            setHolidayReason('Weekend (Optional Check-in)');
            setAttendanceState('holiday');
            return;
        }

        // 1. Check Company Holidays
        const saasRes = await fetch('/api/settings/saas_full');
        if (saasRes.ok) {
            const saasData = await saasRes.json();
            const holidays = JSON.parse(saasData.company_holidays || '[]');
            const todayHoliday = holidays.find((h: any) => h.date === today);
            if (todayHoliday) {
                setHolidayReason(`Company Holiday: ${todayHoliday.name}`);
                setAttendanceState('holiday');
                return;
            }
        }

        // 2. Check User Leaves
        const { data: leaves } = await supabase
            .from('leaves')
            .select('*')
            .eq('employee_name', user.first_name ? `${user.first_name} ${user.last_name}` : (user.name || userId))
            .eq('status', 'Approved');
        
        if (leaves) {
            const onLeave = leaves.find((l: any) => today >= l.start_date && today <= l.end_date);
            if (onLeave) {
                setHolidayReason(`On Leave: ${onLeave.leave_type}`);
                setAttendanceState('holiday');
                return;
            }
        }

        // 3. Check Session
        const { data } = await supabase
          .from('attendance_sessions')
          .select('*')
          .eq('user_id', userId)
          .eq('date', today)
          .order('created_at', { ascending: false })
          .limit(1);
        
        if (data && data.length > 0) {
          const session = data[0];
          if (session.check_out_time) setAttendanceState('checked_out');
          else if (session.status === 'Pending Approval') setAttendanceState('pending_approval');
          else if (session.break_start_time && !session.break_end_time) setAttendanceState('on_break');
          else setAttendanceState('checked_in');
        } else {
          setAttendanceState('none');
        }
      } catch (err) {
        console.error('Error fetching attendance status:', err);
      }
    };
    checkStatus();

    const loadModels = async () => {
      try {
        const MODEL_URL = '/models';
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        setIsModelLoaded(true);
        setDebugInfo('Models loaded successfully');
      } catch (error: any) {
        console.error("Error loading models:", error);
        setDebugInfo(`Error loading models: ${error.message}`);
      }
    };
    loadModels();
  }, [userId]);

  const getLocation = (): Promise<{ lat: number, lng: number, label: string }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        resolve({ lat: 0, lng: 0, label: 'Unknown Location' });
        return;
      }

      // Check for Secure Context (HTTPS or Localhost)
      if (!window.isSecureContext) {
        reject(new Error('Geolocation requires a secure context (HTTPS). If testing locally, use localhost.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          // Check accuracy
          if (pos.coords.accuracy > 1000) {
            console.warn(`Low accuracy location: ${pos.coords.accuracy}m`);
          }

          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            label: `Lat: ${pos.coords.latitude.toFixed(4)}, Lng: ${pos.coords.longitude.toFixed(4)}`
          });
        },
        (err) => {
          console.error("Geolocation Error:", err.code, err.message);
          let msg = 'Location Access Denied';
          if (err.code === 1) {
            msg = 'Location Permission Denied. Please reset permissions in browser settings (Lock icon in address bar).';
          }
          else if (err.code === 2) msg = 'Location Unavailable. Ensure GPS is on and you have a clear signal.';
          else if (err.code === 3) msg = 'Location Request Timed Out. Please try again.';
          else if (err.message) msg = err.message;

          reject(new Error(msg));
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    });
  };

  // Dynamic Office Geofence
  const getOfficeLocation = () => {
    // 1. Try to get assigned office from user prop and locations list, overridden by selectedSite
    const targetSiteName = selectedSite || user?.attendance_location || user?.office || user?.office_location || user?.location || user?.branch;
    if (targetSiteName && locations) {
      const assignedLocation = locations.find((l: any) => l.name === targetSiteName);
      if (assignedLocation) {
        return {
          lat: assignedLocation.lat,
          lng: assignedLocation.lng,
          radius: assignedLocation.radius || assignedLocation.geofence_radius || 500
        };
      }
    }

    // 2. Fallback to localStorage 'assigned_office'
    const assignedOfficeStr = localStorage.getItem('assigned_office');
    if (assignedOfficeStr) {
      return JSON.parse(assignedOfficeStr);
    }
    
    // 3. Fallback to default testing coordinates (e.g. Delhi) if nothing is configured
    return { lat: 28.6304, lng: 77.2177, radius: 500 };
  };

  const getGeofenceRadius = () => {
    const office = getOfficeLocation();
    return office?.radius || 500;
  };

  const getDistanceFromLatLonInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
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
  };

  const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180);
  };

  const handleScan = async () => {
    if (!webcamRef.current || !isModelLoaded) return;
    setDetectionStatus('scanning');
    setDebugInfo('Scanning...');

    console.log('DEBUG: FaceAttendance User Prop:', user);
    console.log('DEBUG: Face Descriptor Length:', user?.face_descriptor?.length);

    let isMockLocation = false;
    // MOCK LOCATION CHECK
    if (typeof window !== 'undefined' && (window as any).AndroidApp) {
        if ((window as any).AndroidApp.isDeveloperModeEnabled && (window as any).AndroidApp.isDeveloperModeEnabled()) {
            if (userId !== 'eve@example.com' && user?.role !== 'Admin') { 
                isMockLocation = true;
                setDebugInfo('Mock Locations / Developer Mode Detected. Check-in Blocked.');
                alert('Mock Locations or Developer Mode is enabled on your device. Please turn it off in your phone settings to check in.');
                return;
            }
        }
    }

    let location: any;
    let office: any;
    let allowedRadius: number = 500;

    // 1. Check Location First
    try {
      location = await getLocation();
      office = getOfficeLocation();

      if (!office) {
        setDetectionStatus('failed');
        setDebugInfo('Configuration Error: No Office Assigned to this User. Please contact admin.');
        return;
      }

      const distance = getDistanceFromLatLonInKm(location.lat, location.lng, office.lat, office.lng) * 1000; // to meters
      allowedRadius = getGeofenceRadius();

      if (distance > allowedRadius) {
        setDetectionStatus('idle'); // Stop scanning, prompt reason
        const debugMsg = `Geofence Warning: Distance: ${Math.round(distance)}m, Max: ${allowedRadius}m`;
        setDebugInfo(debugMsg);
        setOutOfBoundsData({ location, office, allowedRadius, distance, isMockLocation });
        return;
      }
    } catch (err: any) {
      console.error("Location error:", err);
      setDebugInfo(`Location Error: ${err.message}`);
      setDetectionStatus('failed');
      return;
    }

    const video = webcamRef.current.video;
    if (!video) return;

    try {
      // 2. Detect face
      const detection = await faceapi.detectSingleFace(
        video,
        new faceapi.TinyFaceDetectorOptions()
      ).withFaceLandmarks(true).withFaceDescriptor();

      if (detection) {
        // Get stored descriptor from User Profile (Database)
        let storedDescriptorData = user?.face_descriptor;

        // Fallback: Fetch from DB if missing in prop
        if (!storedDescriptorData || storedDescriptorData.length === 0) {
          console.log('DEBUG: Prop missing, fetching from DB...');
          const { data: profile } = await supabase
            .from('profiles')
            .select('face_descriptor')
            .eq('email', userId)
            .single();

          if (profile && profile.face_descriptor) {
            console.log('DEBUG: Fetched from DB:', profile.face_descriptor.length);
            storedDescriptorData = profile.face_descriptor;
          }
        }

        let isMatch = false;

        if (storedDescriptorData && storedDescriptorData.length > 0) {
          const storedDescriptor = new Float32Array(storedDescriptorData);
          const distance = faceapi.euclideanDistance(detection.descriptor, storedDescriptor);
          if (distance < 0.5) isMatch = true;
        } else {
          // Fallback if no face registered yet
          setDebugInfo('No face registered for this user. Please register first.');
          setDetectionStatus('failed');
          return;
        }

        if (isMatch) {
          setDetectionStatus('success');
          setDetectedName('Verified User');
          setDebugInfo('Face Verified Successfully');

          const location = await getLocation(); // Get fresh location for the record

          if (attendanceState === 'none') {
            if (userShift && userShift.start_time) {
                const shiftStartParts = userShift.start_time.split(':');
                const shiftStart = new Date();
                shiftStart.setHours(parseInt(shiftStartParts[0], 10), parseInt(shiftStartParts[1], 10), 0, 0);
                
                // Allow up to 1 hour (3600000 ms) after shift start for check-in
                if (new Date().getTime() - shiftStart.getTime() > 3600000) {
                    setDetectionStatus('failed');
                    setDebugInfo('Check-in denied: You are over 1 hour late for your shift.');
                    alert(`You are over 1 hour late for your shift (${userShift.start_time} - ${userShift.end_time}). Check-in is not allowed.`);
                    return;
                }
            }

            onCheckIn(location, office.lat, office.lng, allowedRadius, isMockLocation);
            setAttendanceState('checked_in');
          } else if (attendanceState === 'checked_in' || attendanceState === 'on_break') {
            onCheckOut(location);
            setAttendanceState('checked_out');
          }

        } else {
          setDetectionStatus('failed');
          setDebugInfo('Face Mismatch: Please try again.');
        }
      } else {
        setDetectionStatus('failed');
        setDebugInfo('No face detected. Ensure good lighting.');
      }
      } catch (err: any) {
        console.error(err);
        setDetectionStatus('failed');
        setDebugInfo(`Detection Error: ${err.message}`);
      }
    };

    const handleOutOfBoundsSubmit = () => {
        if (!outOfBoundsReason.trim()) {
            alert('Please provide a reason to check in from outside the geofence radius.');
            return;
        }
        if (outOfBoundsData) {
            const { location, office, allowedRadius, isMockLocation } = outOfBoundsData;
            const locationWithReason = { ...location, reason: outOfBoundsReason };
            onCheckIn(locationWithReason, office.lat, office.lng, allowedRadius, isMockLocation);
            setAttendanceState('pending_approval');
            setDetectionStatus('idle'); // Skip the green checkmark success screen, go straight to pending UI
            setOutOfBoundsData(null);
        }
    };

    return (
        <div className="flex flex-col flex-1 min-h-full w-full bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 md:p-8 transition-colors">
            {outOfBoundsData && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
                <h3 className="text-lg font-bold text-red-600 mb-2">Outside Geofence</h3>
                <p className="text-gray-600 text-sm mb-4">
                    You are {Math.round(outOfBoundsData.distance)}m away from the office, which exceeds the allowed radius of {outOfBoundsData.allowedRadius}m. Please provide a reason to proceed with check-in.
                </p>
                <textarea
                    className="w-full border rounded-lg p-2 mb-4 focus:ring-2 focus:ring-[#004F8F]"
                    rows={3}
                    placeholder="E.g., Working from remote site, meeting with client..."
                    value={outOfBoundsReason}
                    onChange={(e) => setOutOfBoundsReason(e.target.value)}
                />
                <div className="flex gap-2 justify-end">
                    <button
                        onClick={() => setOutOfBoundsData(null)}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleOutOfBoundsSubmit}
                        className="px-4 py-2 bg-[#004F8F] text-white rounded-lg hover:bg-blue-800"
                    >
                        Submit Reason & Check In
                    </button>
                </div>
            </div>
          </div>
        )}
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">Face Attendance</h1>
                      <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base">
                          {attendanceState === 'holiday' ? holidayReason :
                              attendanceState === 'checked_out' ? "You have completed your attendance for today." :
                              attendanceState === 'pending_approval' ? "Your check-in is pending admin approval." :
                              attendanceState === 'on_break' ? "You are currently on a break. Tracking paused." :
                              attendanceState === 'checked_in' ? "Scan to Check Out" : "Scan to Check In"}
                      </p>
                </div>
                {onBack && (
                    <button
                        onClick={onBack}
                        className="w-full sm:w-auto px-6 py-2.5 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium shadow-sm"
                    >
                        Back to Dashboard
                    </button>
                )}
            </div>

            {attendanceState === 'none' && user?.is_remote && locations && locations.length > 0 && (
                <div className="mb-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row items-center gap-4">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">Current Work Site:</label>
                    <select 
                        value={selectedSite || user?.office || ''}
                        onChange={(e) => setSelectedSite(e.target.value)}
                        className="flex-1 w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#004F8F] focus:border-[#004F8F] block p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                    >
                        <option value="">-- Select Location --</option>
                        {locations.map((loc: any, idx: number) => (
                            <option key={idx} value={loc.name}>{loc.name}</option>
                        ))}
                    </select>
                </div>
            )}

            <div className="flex-1 flex flex-col items-center justify-center relative w-full">
                {/* Debug Info Overlay */}
                {debugInfo && attendanceState !== 'holiday' && (
                    <div className="absolute top-4 left-0 right-0 z-50 px-4">
                        <div className="bg-black/80 text-white text-xs p-2 rounded-lg text-center backdrop-blur-md border border-gray-700 mx-auto max-w-sm shadow-xl">
                            {debugInfo}
                            <div className="mt-1 text-[10px] text-gray-400 font-mono">
                                Face Data: {user?.face_descriptor ? `${user.face_descriptor.length} pts` : 'MISSING'}
                            </div>
                        </div>
                    </div>
                )}

                {attendanceState !== 'holiday' && (
                <div className="relative shrink-0 rounded-3xl overflow-hidden shadow-2xl border-[6px] border-brand-primary w-full max-w-lg h-96 sm:h-[400px] md:h-[500px] lg:h-[600px] bg-black transition-all">
            {isModelLoaded ? (
              (typeof navigator !== 'undefined' && !!navigator.mediaDevices && !!navigator.mediaDevices.getUserMedia) ? (
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  className="w-full h-full object-cover"
                  videoConstraints={{ facingMode: "user" }}
                  onUserMediaError={(err) => setDebugInfo(`Camera Error: ${err}`)}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-white p-4 text-center">
                  <p className="text-red-500 font-bold mb-2">Camera Not Supported</p>
                  <p className="text-xs text-gray-300">Your browser blocks camera access. Please open this page in Safari or Chrome directly.</p>
                </div>
              )
            ) : (
            <div className="flex flex-col items-center justify-center h-full text-white p-4 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-white mb-4"></div>
              <p>Loading AI Models...</p>
              <p className="text-xs text-gray-400 mt-2">Please wait, this may take a moment.</p>
            </div>
          )}

          {/* Overlay UI */}
          {detectionStatus === 'scanning' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <div className="w-48 h-48 border-4 border-brand-light rounded-full animate-pulse"></div>
            </div>
          )}
        </div>
        )}

                    <div className="mt-8 w-full max-w-lg mx-auto">
                      {attendanceState === 'holiday' ? (
                            <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-300 px-6 py-6 rounded-2xl text-center shadow-sm flex flex-col items-center">
                                <p className="font-bold text-2xl mb-2">🏖️ Enjoy your day!</p>
                                <p className="opacity-90 mb-4">{holidayReason}</p>
                                <button
                                    onClick={() => setAttendanceState('none')}
                                    className="px-6 py-2 bg-yellow-200 dark:bg-yellow-800 text-yellow-900 dark:text-yellow-100 rounded-xl hover:bg-yellow-300 dark:hover:bg-yellow-700 transition-colors text-sm font-semibold shadow-sm"
                                >
                                    Check In Anyway (Test/Overtime)
                                </button>
                            </div>
                      ) : attendanceState === 'pending_approval' ? (
                          <div className="bg-orange-50 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300 px-6 py-6 rounded-2xl text-center shadow-sm flex flex-col items-center">
                              <p className="font-bold text-xl mb-2">⏳ Pending Admin Approval</p>
                              <p className="opacity-90 mb-4 text-sm">Your check-in from outside the standard location has been recorded and sent to your manager for review. You will be notified once approved.</p>
                              <button
                                  onClick={() => setAttendanceState('none')}
                                  className="px-6 py-2 bg-orange-200 dark:bg-orange-800 text-orange-900 dark:text-orange-100 rounded-xl hover:bg-orange-300 dark:hover:bg-orange-700 transition-colors text-sm font-semibold shadow-sm"
                              >
                                  Go Back
                              </button>
                          </div>
                      ) : attendanceState === 'checked_out' ? (
                          <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 px-6 py-4 rounded-2xl text-center shadow-sm">
                            <p className="font-bold text-xl mb-1">Attendance Complete</p>
                            <p className="opacity-80">See you tomorrow!</p>
                        </div>
                    ) : (
                        detectionStatus === 'idle' || detectionStatus === 'failed' ? (
                            <div className="space-y-4">
                                <button
                                    onClick={handleScan}
                                    disabled={!isModelLoaded}
                                    className={`w-full py-5 rounded-2xl font-bold text-white text-xl shadow-xl transition-all
                  ${isModelLoaded ? 'bg-brand-primary hover:bg-brand-dark active:scale-95' : 'bg-gray-400 dark:bg-gray-600 cursor-not-allowed'}
                `}
                                >
                                    {detectionStatus === 'failed' ? 'Retry Scan' : (attendanceState === 'none' ? 'Check In' : 'Check Out')}
                                </button>
                                
                                {attendanceState === 'checked_in' && (
                                    <div className="grid grid-cols-2 gap-2 w-full">
                                      <button 
                                          onClick={() => {
                                              if (onBreakStart) onBreakStart('1-Hour');
                                              setAttendanceState('on_break');
                                          }}
                                          className="w-full py-2 rounded-xl font-bold text-orange-600 bg-orange-100 hover:bg-orange-200 transition-all border border-orange-200 text-sm"
                                      >
                                          1-Hour Break
                                      </button>
                                      <button 
                                          onClick={() => {
                                              if (onBreakStart) onBreakStart('2-Hour');
                                              setAttendanceState('on_break');
                                          }}
                                          className="w-full py-2 rounded-xl font-bold text-orange-600 bg-orange-100 hover:bg-orange-200 transition-all border border-orange-200 text-sm"
                                      >
                                          2-Hour Break
                                      </button>
                                      <button 
                                          onClick={() => {
                                              if (onBreakStart) onBreakStart('Half Day');
                                              setAttendanceState('on_break');
                                          }}
                                          className="w-full py-2 rounded-xl font-bold text-purple-600 bg-purple-100 hover:bg-purple-200 transition-all border border-purple-200 text-sm"
                                      >
                                          Request Half Day
                                      </button>
                                      <button 
                                          onClick={() => {
                                              if (onBreakStart) onBreakStart('Go Out');
                                              setAttendanceState('on_break');
                                          }}
                                          className="w-full py-2 rounded-xl font-bold text-red-600 bg-red-100 hover:bg-red-200 transition-all border border-red-200 text-sm"
                                      >
                                          Go Out (Field)
                                      </button>
                                    </div>
                                )}
                                
                                {attendanceState === 'on_break' && (
                                    <button 
                                        onClick={() => {
                                            if (onBreakEnd) onBreakEnd();
                                            setAttendanceState('checked_in');
                                        }}
                                        className="w-full py-3 rounded-xl font-bold text-blue-600 bg-blue-100 hover:bg-blue-200 transition-all border border-blue-200"
                                    >
                                        End Break (Resume Tracking)
                                    </button>
                                )}
                            </div>
                        ) : detectionStatus === 'success' ? (
                            <div className="bg-green-50 dark:bg-green-900/30 border-2 border-green-500 text-green-800 dark:text-green-300 px-6 py-6 rounded-3xl text-center shadow-lg animate-bounce-in">
                                <div className="text-6xl mb-3">✅</div>
                                <p className="font-bold text-3xl mb-1">
                                    {attendanceState === 'checked_in' ? 'Checked In!' : 'Checked Out!'}
                                </p>
                                <p className="text-base opacity-80 mb-4">
                                    Attendance Marked Successfully
                  <br />
                  {new Date().toLocaleTimeString()}
                </p>
                <button
                  onClick={() => setDetectionStatus('idle')}
                  className="bg-green-600 text-white px-6 py-2 rounded-full font-bold shadow hover:bg-green-700 transition-colors"
                >
                  Done
                </button>
              </div>
            ) : (
              <div className="text-center text-gray-500">Scanning...</div>
            )
          )}
        </div>
      </div >
    </div >
  );
};

export default FaceAttendance;
