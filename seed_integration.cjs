const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Extract supabase URL and KEY from .env
const envFile = fs.readFileSync(path.join(__dirname, '.env'), 'utf-8');
let SUPABASE_URL = '';
let SUPABASE_KEY = '';

envFile.split('\n').forEach(line => {
  if (line.startsWith('VITE_SUPABASE_URL=')) SUPABASE_URL = line.split('=')[1].trim();
  if (line.startsWith('VITE_SUPABASE_ANON_KEY=')) SUPABASE_KEY = line.split('=')[1].trim();
});

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function addIntegration() {
  const { data, error } = await supabase
    .from('integrations')
    .select('*')
    .eq('name', 'Aetheria SaaS');

  if (error) {
    console.error("Error fetching:", error);
    return;
  }

  if (!data || data.length === 0) {
    console.log("Inserting Aetheria SaaS...");
    const { error: insertErr } = await supabase
      .from('integrations')
      .insert([
        { id: 'I4', name: 'Aetheria SaaS', status: 'Active', last_sync: 'Just now' }
      ]);
    if (insertErr) {
      console.error("Insert Error:", insertErr);
    } else {
      console.log("Successfully inserted Aetheria SaaS.");
    }
  } else {
    console.log("Aetheria SaaS already exists in DB. Updating status options...");
    // Just in case it's there but we want to make sure it's Active
    await supabase.from('integrations').update({ status: 'Active' }).eq('name', 'Aetheria SaaS');
    console.log("Updated existing Aetheria SaaS entry to Active.");
  }
}

addIntegration();
