import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { UserProfile } from '../types';

interface MoodWidgetProps {
    user: UserProfile;
}

const MOODS = [
    { rating: 1, emoji: '😫', label: 'Stressed' },
    { rating: 2, emoji: '😕', label: 'Anxious' },
    { rating: 3, emoji: '😐', label: 'Okay' },
    { rating: 4, emoji: '🙂', label: 'Good' },
    { rating: 5, emoji: '🤩', label: 'Great' },
];

const MoodWidget: React.FC<MoodWidgetProps> = ({ user }) => {
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        checkTodayMood();
        if (['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(user.role)) {
            fetchTeamMood();
        }
    }, [user]);

    const checkTodayMood = async () => {
        const todayStr = new Date().toISOString().split('T')[0];
        const { data } = await supabase
            .from('daily_moods')
            .select('id')
            .eq('user_id', user.email)
            .gte('created_at', `${todayStr}T00:00:00`)
            .maybeSingle(); // Use maybeSingle to avoid 406 error if no rows

        if (data) setHasSubmitted(true);
        setLoading(false);
    };

    const fetchTeamMood = async () => {
        const todayStr = new Date().toISOString().split('T')[0];
        const { data } = await supabase
            .from('daily_moods')
            .select('mood_rating')
            .gte('created_at', `${todayStr}T00:00:00`);

        if (data && data.length > 0) {
            const avg = data.reduce((acc: any, curr: any) => acc + curr.mood_rating, 0) / data.length;
            setStats({ avg, count: data.length });
        }
    };

    const handleMoodClick = async (rating: number) => {
        if (hasSubmitted) return;

        try {
            const { error } = await supabase
                .from('daily_moods')
                .insert([{
                    user_id: user.email,
                    mood_rating: rating
                }]);

            if (error) throw error;
            setHasSubmitted(true);
            if (['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(user.role)) fetchTeamMood();
            alert('Mood logged! Thanks for sharing.');
        } catch (error) {
            console.error('Error logging mood:', error);
        }
    };

    if (loading) return <div className="animate-pulse h-24 bg-gray-100 rounded-xl"></div>;

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="font-bold text-gray-800 mb-2">
                {['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(user.role) ? 'Team Pulse' : 'How are you feeling today?'}
            </h3>

            {['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(user.role) && stats && (
                <div className="mb-4 p-3 bg-blue-50 rounded-lg flex items-center justify-between">
                    <div>
                        <div className="text-xs text-blue-600 uppercase font-bold">Team Average</div>
                        <div className="text-2xl font-bold text-blue-800">
                            {stats.avg.toFixed(1)} <span className="text-lg">/ 5.0</span>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-xs text-blue-600 uppercase font-bold">Responses</div>
                        <div className="text-xl font-bold text-blue-800">{stats.count}</div>
                    </div>
                </div>
            )}

            {!hasSubmitted ? (
                <div className="flex justify-between gap-2">
                    {MOODS.map((m) => (
                        <button
                            key={m.rating}
                            onClick={() => handleMoodClick(m.rating)}
                            className="flex flex-col items-center p-2 rounded-lg hover:bg-gray-50 transition-transform active:scale-95"
                        >
                            <span className="text-3xl mb-1 filter hover:brightness-110 transition-all">{m.emoji}</span>
                            <span className="text-xs text-gray-500 font-medium">{m.label}</span>
                        </button>
                    ))}
                </div>
            ) : (
                <div className="text-center py-4 text-green-600 bg-green-50 rounded-lg">
                    <span className="text-xl block mb-1">✨</span>
                    <span className="font-medium">Thanks for checking in!</span>
                </div>
            )}
        </div>
    );
};

export default MoodWidget;
