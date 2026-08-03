const fs = require('fs');
const path = require('path');
const serverPath = path.join(__dirname, 'server.js');
let code = fs.readFileSync(serverPath, 'utf8');

const helperCode = `
const sendWebPush = async (subscription, payload) => {
  try {
    await webpush.sendNotification(subscription, payload);
  } catch (err) {
    if (err.statusCode === 410 || err.statusCode === 404 || (err.message && err.message.includes('p256dh'))) {
      console.warn('Subscription invalid or expired. Removing from database.', subscription.endpoint);
      await pool.query('DELETE FROM push_subscriptions WHERE endpoint = $1', [subscription.endpoint]);
    } else {
      console.error('Push failed:', err);
    }
  }
};
`;

if (!code.includes('const sendWebPush')) {
  // Inject helper after webpush config
  code = code.replace(
    'webpush.setVapidDetails(\n  "mailto:admin@aetheria.local",\n  vapidKeys.publicKey,\n  vapidKeys.privateKey,\n);',
    'webpush.setVapidDetails(\n  "mailto:admin@aetheria.local",\n  vapidKeys.publicKey,\n  vapidKeys.privateKey,\n);\n' + helperCode
  );
}

// Replace all webpush.sendNotification(...)
code = code.replace(/webpush\.sendNotification\(pushSubscription,\s*payload\)\s*\.catch\([^)]+\)\s*;/g, 'await sendWebPush(pushSubscription, payload);');
code = code.replace(/webpush\s*\.sendNotification\(pushSubscription,\s*payload\)\s*\.catch\([^)]+\)\s*;/g, 'await sendWebPush(pushSubscription, payload);');
code = code.replace(/webpush\.sendNotification\(pushSubscription,\s*payload\)\.catch\((.*?)\{([^}]*)\}\);/g, 'await sendWebPush(pushSubscription, payload);');


fs.writeFileSync(serverPath, code, 'utf8');
console.log('Patched server.js with sendWebPush helper!');
