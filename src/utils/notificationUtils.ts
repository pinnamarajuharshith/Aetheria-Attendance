import { supabase } from '../supabaseClient';

export const sendNotification = async (userId: string, title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    try {
        const now = new Date();
        const isoString = now.toISOString(); // ensures standard UTC format
        
        await supabase.from('notifications').insert([{
            user_id: userId,
            title,
            message,
            type,
            is_read: false,
            created_at: isoString
        }]);
    } catch (err) {
        console.error('Failed to send notification:', err);
    }
};
