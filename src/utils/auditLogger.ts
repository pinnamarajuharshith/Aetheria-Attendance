import { supabase } from '../supabaseClient';

export const logAuditAction = async (user_id: string, action: string, details: string | any) => {
    try {
        const timestamp = new Date().toISOString();
        const detailsString = typeof details === 'string' ? details : JSON.stringify(details);
        
        const { error } = await supabase
            .from('audit_logs')
            .insert([{
                id: crypto.randomUUID(),
                user_id,
                action,
                details: detailsString,
                timestamp,
                created_at: timestamp
            }]);
            
        if (error) {
            console.error('Failed to write audit log:', error);
        }
    } catch (e) {
        console.error('Exception writing audit log:', e);
    }
};
