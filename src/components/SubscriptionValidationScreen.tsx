import React, { useState } from 'react';
import { ShieldAlert, KeyRound, Building2 } from 'lucide-react';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';

interface SubscriptionValidationScreenProps {
    userRole: string;
    onSubscriptionValid: () => void;
    onLogout: () => void;
}

export default function SubscriptionValidationScreen({
    userRole,
    onSubscriptionValid,
    onLogout
}: SubscriptionValidationScreenProps) {
    const [keyToVerify, setKeyToVerify] = useState('');
    const [loading, setLoading] = useState(false);

    const isAdmin = ['Admin', 'Super Admin', 'Master Admin', 'Company Admin', 'CEO'].includes(userRole);

    const handleVerifyKey = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!keyToVerify.trim()) return;

        setLoading(true);

        // Check if key is active in database
        const { data: keyData, error: keyError } = await supabase
            .from('company_keys')
            .select('id, key, is_active, expires_at')
            .eq('key', keyToVerify.toUpperCase())
            .single();

        if (keyError || !keyData) {
            toast.error('Invalid company key. Please check and try again.');
            setLoading(false);
            return;
        }

        if (!keyData.is_active) {
            toast.error('This company key has been disabled. Please contact sales.');
            setLoading(false);
            return;
        }

        if (keyData.expires_at && new Date(keyData.expires_at) < new Date()) {
            toast.error('This company key has expired. Please renew your subscription.');
            setLoading(false);
            return;
        }

        // Key is valid. Now link it to the user's profile
        const { data: userData } = await supabase.auth.getUser();
        if (!userData?.user) {
            toast.error('Authentication error.');
            setLoading(false);
            return;
        }

        const { error: updateError } = await supabase
            .from('profiles')
            .update({ company_key_id: keyData.id })
            .eq('id', userData?.user.id);

        if (updateError) {
            toast.error('Failed to link your account to this company.');
            console.error(updateError);
            setLoading(false);
            return;
        }

        toast.success('Subscription verified successfully!');
        onSubscriptionValid();
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 relative z-50">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-2 bg-red-500"></div>
                <div className="p-8 pb-10">
                    <div className="flex justify-center mb-6">
                        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 mb-2">
                            <ShieldAlert className="w-8 h-8" />
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
                        No Active Subscription
                    </h2>

                    <p className="text-center text-gray-500 mb-8 px-2">
                        Your account is not linked to an active Aetheria Presence subscription.
                    </p>

                    {!isAdmin ? (
                        <div className="bg-gray-50 rounded-2xl p-6 text-center border border-gray-100">
                            <Building2 className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                            <h3 className="font-semibold text-gray-900 mb-2">Employee Access Blocked</h3>
                            <p className="text-sm text-gray-600">
                                Please ask your company administrator to sign in and activate the system license. You cannot proceed until they do.
                            </p>
                        </div>
                    ) : (
                        <form onSubmit={handleVerifyKey} className="space-y-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                    Enter License Key
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                        <KeyRound className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        value={keyToVerify}
                                        onChange={(e) => setKeyToVerify(e.target.value.toUpperCase())}
                                        className="block w-full pl-11 pr-4 py-3.5 sm:text-sm border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-primary focus:border-brand-primary placeholder-gray-400 bg-gray-50 transition-shadow outline-none border font-mono uppercase"
                                        placeholder="XXXX-XXXX-XXXX"
                                    />
                                </div>
                                <p className="text-xs text-gray-500 text-center mt-2">
                                    As an Admin, you must provide your company's purchased license key.
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-brand-primary hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {loading ? 'Verifying...' : 'Activate Subscription'}
                            </button>
                        </form>
                    )}

                    <div className="mt-8 text-center">
                        <button
                            onClick={onLogout}
                            className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
                        >
                            Sign Out Securely
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
