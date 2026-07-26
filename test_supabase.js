import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jdvyrvflwtjqqwmyqjfk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkdnlydmZsd3RqcXF3bXlxamZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5MTEyNDYsImV4cCI6MjA3OTQ4NzI0Nn0.A8IhbtrGvPn3_v1c6blEJHNnprvUrGB4INbIKImEUDw';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
    console.log('Testing connection to:', supabaseUrl);
    try {
        const { data, error } = await supabase.from('profiles').select('count', { count: 'exact', head: true });
        if (error) {
            console.error('Connection failed:', error.message);
            if (error.message.includes('FetchError') || error.message.includes('404')) {
                console.error('Likely invalid Supabase URL or Project is paused/deleted.');
            }
        } else {
            console.log('Connection successful!');
        }
    } catch (err) {
        console.error('Unexpected error:', err);
    }
}

testConnection();
