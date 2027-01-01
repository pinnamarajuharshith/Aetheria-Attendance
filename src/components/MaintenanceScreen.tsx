import React from 'react';

interface MaintenanceScreenProps {
    onBypass?: () => void;
    isAdmin?: boolean;
}

const MaintenanceScreen: React.FC<MaintenanceScreenProps> = ({ onBypass, isAdmin }) => {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden text-center p-8 animate-fade-in">
                <div className="mb-6 flex justify-center">
                    <div className="bg-yellow-100 p-4 rounded-full">
                        <svg className="w-16 h-16 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path>
                        </svg>
                    </div>
                </div>

                <h1 className="text-3xl font-bold text-gray-800 mb-2">Developer Mode Active</h1>
                <p className="text-gray-600 mb-6">
                    The platform is currently in Developer Mode. Access is restricted to Administrators only.
                    Please check back later or contact your IT team.
                </p>

                <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                        <h3 className="text-sm font-semibold text-blue-800 mb-1">Expected Completion</h3>
                        <p className="text-blue-600">Within 1 hour</p>
                    </div>

                    {isAdmin && (
                        <button
                            onClick={onBypass}
                            className="w-full bg-gray-800 text-white py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors"
                        >
                            Access as Admin
                        </button>
                    )}

                    <div className="text-xs text-gray-400 mt-8">
                        System ID: JIO-ATT-PROD-V1
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MaintenanceScreen;
