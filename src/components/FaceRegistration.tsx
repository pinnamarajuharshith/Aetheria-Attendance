import React, { useRef, useState, useEffect } from 'react';
import Webcam from 'react-webcam';
import * as faceapi from 'face-api.js';
import { supabase } from '../supabaseClient';

interface FaceRegistrationProps {
    onComplete: (descriptor?: number[]) => void;
    userId: string;
}

const FaceRegistration: React.FC<FaceRegistrationProps> = ({ onComplete, userId }) => {
    const webcamRef = useRef<Webcam>(null);
    const [isModelLoaded, setIsModelLoaded] = useState(false);
    const [status, setStatus] = useState<'idle' | 'scanning' | 'success' | 'failed'>('idle');
    const [debugInfo, setDebugInfo] = useState<string>('Initializing...');

    useEffect(() => {
        const loadModels = async () => {
            try {
                setDebugInfo('Loading AI Models...');
                const MODEL_URL = '/models';
                await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
                await faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL);
                await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
                setIsModelLoaded(true);
                setDebugInfo('Models Ready. Align face to start.');
            } catch (error: any) {
                console.error("Error loading models:", error);
                setDebugInfo(`Model Error: ${error.message}`);
            }
        };
        loadModels();
    }, []);

    const handleRegister = async () => {
        if (!webcamRef.current || !isModelLoaded) return;
        setStatus('scanning');
        setDebugInfo('Scanning Face...');

        const video = webcamRef.current.video;
        if (!video) return;

        try {
            // Optimize: Use smaller input size for faster detection on slow devices
            const detection = await faceapi.detectSingleFace(
                video,
                new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 })
            ).withFaceLandmarks(true).withFaceDescriptor();

            if (detection) {
                setDebugInfo(`Face Detected! Saving to ${userId}...`);
                // Save descriptor to Supabase
                const descriptor = Array.from(detection.descriptor);

                // Create a timeout promise
                const timeoutPromise = new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Network Timeout: Save took too long.')), 10000)
                );

                try {
                    const updatePromise = supabase
                        .from('profiles')
                        .update({ face_descriptor: JSON.stringify(Array.from(descriptor)) })
                        .eq('email', userId);

                    // Race against timeout
                    const result: any = await Promise.race([updatePromise, timeoutPromise]);
                    const { error } = result;

                    if (error) throw error;

                    setStatus('success');
                    setDebugInfo('Registration Successful!');
                    setTimeout(() => {
                        onComplete(descriptor);
                    }, 1500);

                } catch (err: any) {
                    console.error('Save Error:', err);
                    setStatus('failed');
                    setDebugInfo(`Save Failed: ${err.message}`);
                    return;
                }
            } else {
                setStatus('failed');
                setDebugInfo('No face detected. Please hold still and check lighting.');
            }
        } catch (err: any) {
            console.error(err);
            setStatus('failed');
            setDebugInfo(`Detection Error: ${err.message}`);
        }
    };

    return (
        <div className="w-full min-h-screen bg-[#0B1120] overflow-y-auto">
            <div className="max-w-md mx-auto flex flex-col items-center py-12 px-6">
                <div className="text-center mb-8 mt-4">
                    <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Face Registration</h1>
                    <p className="text-gray-400 text-sm">Align your face within the frame to secure your account.</p>
                </div>

                {/* Camera Container with robust aspect ratio support */}
                <div className="relative w-full max-w-[280px] sm:max-w-sm rounded-3xl overflow-hidden border-4 border-[#005AAC] shadow-[0_0_30px_rgba(0,90,172,0.4)] mb-10 bg-black" style={{ minHeight: '360px' }}>
                    {isModelLoaded ? (
                        (typeof navigator !== 'undefined' && !!navigator.mediaDevices && !!navigator.mediaDevices.getUserMedia) ? (
                            <Webcam
                                ref={webcamRef}
                                audio={false}
                                screenshotFormat="image/jpeg"
                                className="w-full h-full object-cover transform scale-x-[-1] absolute inset-0"
                                videoConstraints={{ facingMode: "user" }}
                                onUserMediaError={(err) => setDebugInfo(`Camera Error: ${err}`)}
                            />
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
                                <p className="text-red-500 font-bold mb-2">Camera Not Supported</p>
                                <p className="text-xs text-gray-300">Your browser blocks camera access. Please open this page in Safari or Chrome directly.</p>
                            </div>
                        )
                    ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-white mb-4"></div>
                            <p className="font-medium animate-pulse">Initializing Security...</p>
                        </div>
                    )}

                    {/* Status Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 bg-black/70 backdrop-blur-md p-3 text-center z-10 border-t border-white/10">
                        <p className={`text-sm font-medium ${status === 'failed' ? 'text-red-400' : 'text-white'}`}>
                            {debugInfo}
                        </p>
                    </div>
                </div>

                <div className="w-full max-w-[280px] sm:max-w-sm space-y-3 pb-8">
                    {status === 'success' ? (
                        <div className="bg-green-500/20 border border-green-500/50 text-green-400 p-4 rounded-2xl text-center font-bold shadow-lg animate-bounce-in">
                            ✅ Registration Complete!
                        </div>
                    ) : (
                        <button
                            onClick={handleRegister}
                            disabled={!isModelLoaded || status === 'scanning'}
                            className={`w-full py-4 rounded-2xl font-bold text-white shadow-xl transition-all transform active:scale-95 text-lg
                              ${isModelLoaded && status !== 'scanning' ? 'bg-[#005AAC] hover:bg-[#004a8f]' : 'bg-gray-700 text-gray-400 cursor-not-allowed'}
                            `}
                        >
                            {status === 'scanning' ? (
                                <span className="flex items-center justify-center gap-3">
                                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Scanning Face...
                                </span>
                            ) : status === 'failed' ? 'Retry Capture' : 'Start Capture'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FaceRegistration;
