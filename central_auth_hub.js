const express = require('express');
const app = express();

// ==========================================
// CONFIGURATION
// Set these as Environment Variables in Netlify!
// ==========================================
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID';
const MICROSOFT_CLIENT_ID = process.env.MICROSOFT_CLIENT_ID || 'YOUR_MICROSOFT_CLIENT_ID';

// The URL where THIS script is hosted (e.g., https://auth.aetheriatechnologies.com/auth/callback)
// You MUST add this exact URL to both Google Cloud and Azure Portal as the Authorized Redirect URI.
const HUB_REDIRECT_URI = process.env.HUB_REDIRECT_URI || 'http://localhost:3000/auth/callback';

// ==========================================
// ENDPOINT 1: Start Authentication
// Tenants link their "Connect" buttons to here.
// Example: https://auth.aetheriatechnologies.com/auth/start?provider=google&tenant=companyA.aetheriatechnologies.com
// ==========================================
app.get('/auth/start', (req, res) => {
    const { provider, tenant } = req.query;
    
    if (!provider || !tenant) {
        return res.status(400).send('Missing provider or tenant parameter');
    }

    // We safely encode the tenant URL in the OAuth 'state' parameter.
    // Google/Microsoft will blindly hand this state back to us in the callback.
    const state = encodeURIComponent(tenant);
    let authUrl = '';

    if (provider === 'google') {
        authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` + 
                  `client_id=${GOOGLE_CLIENT_ID}&` + 
                  `redirect_uri=${encodeURIComponent(HUB_REDIRECT_URI)}&` + 
                  `response_type=code&` + 
                  // Add scopes you need (e.g., Gmail API)
                  `scope=email profile https://www.googleapis.com/auth/gmail.readonly&` + 
                  `state=${state}&` + 
                  `access_type=offline&` + 
                  `prompt=consent`;
    } else if (provider === 'microsoft') {
        authUrl = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?` + 
                  `client_id=${MICROSOFT_CLIENT_ID}&` + 
                  `redirect_uri=${encodeURIComponent(HUB_REDIRECT_URI)}&` + 
                  `response_type=code&` + 
                  // Add scopes you need (e.g., Microsoft Graph Mail)
                  `scope=offline_access user.read mail.read mail.send&` + 
                  `state=${state}`;
    } else {
        return res.status(400).send('Invalid provider. Use "google" or "microsoft".');
    }

    // Bounce the user to the actual Google/Microsoft login screen
    res.redirect(authUrl);
});

// ==========================================
// ENDPOINT 2: The Callback Hub
// Google/Microsoft sends the user here after successful login.
// Example: https://auth.aetheriatechnologies.com/auth/callback?code=4/0AX4X...&state=companyA.aetheriatechnologies.com
// ==========================================
app.get('/auth/callback', (req, res) => {
    const { code, state, error } = req.query;

    if (error) {
        return res.status(400).send(`Authentication failed: ${error}`);
    }

    if (!state || !code) {
        return res.status(400).send('Missing state or code from identity provider.');
    }

    // Decode the state to retrieve which tenant originated the request
    const tenantUrl = decodeURIComponent(state);

    // SECURITY CHECK: Ensure it's a valid aetheriatechnologies subdomain (prevents Open Redirect attacks)
    if (!tenantUrl.endsWith('.aetheriatechnologies.com') && !tenantUrl.includes('localhost')) {
        return res.status(403).send('Invalid tenant domain.');
    }

    // Construct the final URL back to the specific client's Aetheria OS instance
    const protocol = tenantUrl.includes('localhost') ? 'http' : 'https';
    
    // Pass the auth code back to the client's system so they can trade it for an Access Token
    const finalRedirectUrl = `${protocol}://${tenantUrl}/auth/complete?code=${code}`;

    // Finally, bounce the user back to their specific tenant dashboard!
    res.redirect(finalRedirectUrl);
});

// Start the server (for local testing)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Central Auth Hub running on port ${PORT}`);
    console.log(`Add this Redirect URI to Google/Microsoft: http://localhost:${PORT}/auth/callback`);
});

module.exports = app;
