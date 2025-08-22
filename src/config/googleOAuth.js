export const GOOGLE_CONFIG = {
  clientId: process.env.VITE_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID',
  redirectUri: process.env.VITE_GOOGLE_REDIRECT_URI || window.location.origin,
  scope: 'profile email',
  authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenUrl: 'https://oauth2.googleapis.com/token',
  userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo'
};

export const generateAuthUrl = (state) => {
  const params = new URLSearchParams({
    client_id: GOOGLE_CONFIG.clientId,
    redirect_uri: GOOGLE_CONFIG.redirectUri,
    response_type: 'code',
    scope: GOOGLE_CONFIG.scope,
    state: state || Math.random().toString(36).substring(2),
    access_type: 'offline',
    prompt: 'consent'
  });
  
  return `${GOOGLE_CONFIG.authUrl}?${params.toString()}`;
};