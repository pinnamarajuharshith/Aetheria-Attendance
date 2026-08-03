const fs = require('fs');
let code = fs.readFileSync('server.js', 'utf8');

const newEndpoint = `
app.post("/api/notifications/send", async (req, res) => {
  try {
    const { userId, title, message, type } = req.body;
    
    // Insert into SQLite
    await pool.query(
      "INSERT INTO notifications (id, user_id, title, message, type, is_read, created_at) VALUES ($1, $2, $3, $4, $5, 0, CURRENT_TIMESTAMP)",
      [crypto.randomUUID(), userId, title, message, type || 'info']
    );

    // Also send a Web Push notification if they are subscribed
    const { rows: subRows } = await pool.query("SELECT * FROM push_subscriptions WHERE user_id = $1", [userId]);
    const payload = JSON.stringify({ title, body: message });
    for (const sub of subRows) {
      const pushSubscription = {
        endpoint: sub.endpoint,
        keys: { p256dh: sub.p256dh, auth: sub.auth },
      };
      sendWebPush(pushSubscription, payload); // Fire and forget
    }

    res.json({ success: true });
  } catch (err) {
    console.error("Failed to send notification:", err);
    res.status(500).json({ error: err.message });
  }
});

`;

if (!code.includes('/api/notifications/send')) {
  code = code.replace('app.post("/api/notifications/test",', newEndpoint + 'app.post("/api/notifications/test",');
  fs.writeFileSync('server.js', code);
  console.log('Injected /api/notifications/send');
} else {
  console.log('Already exists');
}
