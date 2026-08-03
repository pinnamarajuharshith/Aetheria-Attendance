import { supabase } from '../supabaseClient';

export const sendNotification = async (userId: string, title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    try {
        await fetch('/api/notifications/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, title, message, type })
        });
    } catch (err) {
        console.error('Failed to send notification:', err);
    }
};
