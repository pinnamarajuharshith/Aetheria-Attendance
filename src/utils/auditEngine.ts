import { supabase } from '../supabaseClient';

// This engine runs continuously in the background to monitor and correct attendance
export const startAuditEngine = () => {
  console.log('🛡️ Automated Auditing Mechanism (Audit Engine) started.');

  // Run every 10 seconds for "real-time" monitoring
  const intervalId = setInterval(async () => {
    try {
      const today = new Date().toISOString().split('T')[0];

      // 1. Fetch current attendance sessions
      const { data: sessions, error: sessionError } = await supabase
        .from('attendance_sessions')
        .select('*')
        .eq('date', today);

      if (sessionError || !sessions) return;

      // 2. Fetch profiles to check face recognition data
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('email, name, face_descriptor');

      if (profileError || !profiles) return;

      // 3. Fetch digital twin/audit logs (simulated or real from 'audit_logs' table)
      // Here we assume the digital twin system might flag suspicious activity or
      // record when a user is actually remote vs in-office.
      // We will check for false entries.
      for (const session of sessions) {
        const userProfile = profiles.find((p: any) => p.email === session.user_id);
        
        let shouldCorrect = false;
        let newStatus = session.status;
        let correctionReason = '';

        // Rule A: Face Data Verification
        // If a user checked in but has no face_descriptor registered, it's a false entry (unless manual override)
        if (session.status === 'Present' && (!userProfile?.face_descriptor || userProfile.face_descriptor.length === 0)) {
           // We allow it if the location explicitly says "Manual" or "Override", otherwise it's invalid.
           if (!session.check_in_location?.label?.includes('Manual')) {
              shouldCorrect = true;
              newStatus = 'Invalid - Missing Face Data';
              correctionReason = 'Auto-corrected: User marked present without registered face data.';
           }
        }

        // Rule B: Location vs Digital Twin Log (Simulated logic for real-time anomaly)
        // If they checked in at the HQ Face Scanner but their location is missing or they are flagged.
        if (session.status === 'Present' && session.check_in_location?.label === 'Unknown Location') {
           shouldCorrect = true;
           newStatus = 'Flagged - Location Unknown';
           correctionReason = 'Auto-corrected: Digital Twin detected missing location telemetry.';
        }

        // Execute Correction
        if (shouldCorrect && session.status !== newStatus) {
          console.log(`⚠️ Audit Engine: Correcting session for ${session.user_id}. Reason: ${correctionReason}`);
          
          await supabase
            .from('attendance_sessions')
            .update({ 
              status: newStatus,
              notes: `${session.notes || ''} [AUDIT]: ${correctionReason}`
            })
            .eq('id', session.id);
            
          // Log the action in digital twin / audit logs
          await supabase
             .from('audit_logs')
             .insert([{
                action: 'Automated Attendance Correction',
                user: 'Digital Twin Audit Engine',
                time: new Date().toISOString(),
                status: 'Success',
                details: `Corrected ${session.user_id} to ${newStatus}`
             }]);

          // Dispatch AI Anomaly Push Notification
          try {
            await fetch('/api/notifications/anomaly', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userId: session.user_id,
                newStatus,
                reason: correctionReason
              })
            });
          } catch (e) {
            console.error('Failed to dispatch anomaly push notification:', e);
          }
        }
      }

    } catch (err) {
      console.error('Audit Engine Error:', err);
    }
  }, 10000);

  // Return a cleanup function
  return () => {
    clearInterval(intervalId);
    console.log('🛡️ Audit Engine stopped.');
  };
};
