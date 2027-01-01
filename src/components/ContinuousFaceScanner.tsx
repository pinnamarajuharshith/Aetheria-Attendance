import React, { useRef, useState, useEffect } from 'react';
import Webcam from 'react-webcam';
import * as faceapi from 'face-api.js';
import { supabase } from '../supabaseClient';

interface ContinuousFaceScannerProps {
  onBack?: () => void;
}

const ContinuousFaceScanner: React.FC<ContinuousFaceScannerProps> = ({ onBack }) => {
  const webcamRef = useRef<Webcam>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [debugInfo, setDebugInfo] = useState<string>('Initializing Scanner...');
  const [registeredUsers, setRegisteredUsers] = useState<any[]>([]);
  const [lastCheckIn, setLastCheckIn] = useState<{name: string, time: string} | null>(null);

  // Load models and fetch registered users
  useEffect(() => {
    const initScanner = async () => {
      try {
        const MODEL_URL = '/models';
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        setIsModelLoaded(true);
        setDebugInfo('Models loaded. Fetching users...');

        const { data: users, error } = await supabase
          .from('profiles')
          .select('email, name, face_descriptor');

        if (error) throw error;
        
        const usersWithFaces = users.filter((u: any) => u.face_descriptor && u.face_descriptor.length > 0);
        setRegisteredUsers(usersWithFaces);
        setDebugInfo(`Ready. ${usersWithFaces.length} users with face data loaded.`);
      } catch (error: any) {
        console.error("Scanner Init Error:", error);
        setDebugInfo(`Init Error: ${error.message}`);
      }
    };
    initScanner();
  }, []);

  // Continuous scanning loop
  useEffect(() => {
    if (!isModelLoaded || registeredUsers.length === 0) return;

    let scanInterval: any;
    let isProcessing = false;

    const scanFaces = async () => {
      if (isProcessing) return;
      isProcessing = true;

      try {
        const video = webcamRef.current?.video;
        if (!video || video.readyState !== 4) {
          isProcessing = false;
          return;
        }

        const detections = await faceapi.detectAllFaces(
          video,
          new faceapi.TinyFaceDetectorOptions()
        ).withFaceLandmarks().withFaceDescriptors();

        if (detections.length > 0) {
          // Compare each detected face
          for (const detection of detections) {
            let bestMatch = { distance: 1.0, user: null as any };

            for (const user of registeredUsers) {
              const storedDescriptor = new Float32Array(user.face_descriptor);
              const distance = faceapi.euclideanDistance(detection.descriptor, storedDescriptor);
              if (distance < bestMatch.distance) {
                bestMatch = { distance, user };
              }
            }

            // Threshold for match (e.g., 0.5)
            if (bestMatch.distance < 0.5 && bestMatch.user) {
              handleAutoCheckIn(bestMatch.user);
            }
          }
        }
      } catch (err) {
        console.error("Scan error:", err);
      } finally {
        isProcessing = false;
      }
    };

    scanInterval = setInterval(scanFaces, 2000); // Scan every 2 seconds

    return () => clearInterval(scanInterval);
  }, [isModelLoaded, registeredUsers]);

  // Prevent multiple check-ins in a short time
  const recentCheckIns = useRef<string[]>([]);

  const handleAutoCheckIn = async (user: any) => {
    if (recentCheckIns.current.includes(user.email)) return; // Already checked in recently
    recentCheckIns.current.push(user.email);
    
    // Clear lock after 1 minute to allow check-out or re-check-in if needed later
    setTimeout(() => {
      recentCheckIns.current = recentCheckIns.current.filter(e => e !== user.email);
    }, 60000);

    const today = new Date().toISOString().split('T')[0];
    const checkInTime = new Date().toLocaleTimeString();

    try {
      // Check if session exists
      const { data: existing } = await supabase
        .from('attendance_sessions')
        .select('*')
        .eq('user_id', user.email)
        .eq('date', today)
        .single();

      if (!existing) {
        // Create check-in
        await supabase.from('attendance_sessions').insert([{
          user_id: user.email,
          date: today,
          check_in_time: checkInTime,
          check_in_location: { lat: 0, lng: 0, label: 'HQ Face Scanner' },
          status: 'Present'
        }]);
        setLastCheckIn({ name: user.name, time: checkInTime });
      }
    } catch (err: any) {
      console.error("Auto check-in error:", err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-black">
      <div className="p-4 flex justify-between items-center text-white bg-gray-900 border-b border-gray-800 shadow-sm z-10 relative">
        <h1 className="text-xl font-semibold tracking-tight">Kiosk Scanner</h1>
        {onBack && (
          <button onClick={onBack} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-sm font-medium rounded-md transition-colors">
            Exit Kiosk
          </button>
        )}
      </div>

      <div className="flex-1 relative overflow-hidden flex items-center justify-center">
        {isModelLoaded ? (
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            className="absolute inset-0 w-full h-full object-cover"
            videoConstraints={{ facingMode: "user" }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mb-4"></div>
            <p className="text-gray-400">Loading Kiosk Models...</p>
          </div>
        )}

        {/* Minimalist Overlay */}
        <div className="absolute inset-0 border-[10px] border-black/20 pointer-events-none"></div>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
           <div className="w-64 h-80 border-2 border-white/20 rounded-3xl relative">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-brand-primary rounded-tl-3xl"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-brand-primary rounded-tr-3xl"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-brand-primary rounded-bl-3xl"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-brand-primary rounded-br-3xl"></div>
           </div>
        </div>

        {/* Status Overlay */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 bg-black/60 backdrop-blur-md text-white px-6 py-3 rounded-full shadow-lg pointer-events-none whitespace-nowrap">
          {lastCheckIn ? (
            <span className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              {lastCheckIn.name} logged in at {lastCheckIn.time}
            </span>
          ) : (
            <span className="flex items-center gap-2 text-sm text-gray-200">
               <div className="w-2 h-2 rounded-full bg-brand-primary animate-pulse"></div>
               {debugInfo}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContinuousFaceScanner;
