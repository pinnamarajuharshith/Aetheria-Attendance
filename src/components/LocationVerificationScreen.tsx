import React, { useState } from 'react';
import { MapPin, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

interface LocationVerificationScreenProps {
  session: any;
  onVerify: () => void;
}

const LocationVerificationScreen: React.FC<LocationVerificationScreenProps> = ({ session, onVerify }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleVerifyLocation = () => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Send to backend endpoint
          const response = await fetch(`/api/kiosk-verify-location`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              sessionId: session.id,
              lat: latitude,
              lng: longitude
            })
          });
          
          const data = await response.json();
          if (data.success) {
            setSuccess(true);
            setTimeout(() => {
              onVerify();
            }, 2000);
          } else {
            setError(data.error || "Failed to verify location.");
            setLoading(false);
          }
        } catch (err: any) {
          setError(err.message || "An error occurred.");
          setLoading(false);
        }
      },
      (geoError) => {
        let msg = "Unknown error";
        if (geoError.code === 1) msg = "Location permission denied. Please allow location access.";
        if (geoError.code === 2) msg = "Position unavailable.";
        if (geoError.code === 3) msg = "Location request timed out.";
        setError(msg);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 z-[9999] fixed inset-0">
        <div className="bg-gray-800 p-8 rounded-xl shadow-xl max-w-md w-full text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Location Verified</h2>
          <p className="text-gray-400">Your attendance is now confirmed. Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 z-[9999] fixed inset-0">
      <div className="bg-gray-800 p-8 rounded-xl shadow-xl max-w-md w-full text-center relative overflow-hidden">
        
        <div className="mb-6">
          <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto">
            <MapPin className="w-10 h-10 text-blue-500 animate-bounce" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white mb-4">Verify Your Location</h2>
        <p className="text-gray-300 mb-8">
          You started a check-in at the kiosk. To complete your attendance, please verify your current location.
        </p>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start text-left">
            <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <button
          onClick={handleVerifyLocation}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg transition-colors flex items-center justify-center"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Verifying Location...
            </>
          ) : (
            'Verify Location Now'
          )}
        </button>
      </div>
    </div>
  );
};

export default LocationVerificationScreen;
