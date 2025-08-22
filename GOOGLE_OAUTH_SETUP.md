# Google OAuth 2.0 Setup Guide

## Prerequisites

1. Google Cloud Platform account
2. Project created in Google Cloud Console

## Setup Steps

### 1. Create OAuth 2.0 Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project or create a new one
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth client ID"
5. Configure consent screen if prompted
6. Choose "Web application" as application type
7. Add authorized JavaScript origins:
   - `http://localhost:5173` (development)
   - `http://localhost:5174` (development fallback)
   - Your production domain
8. Add authorized redirect URIs:
   - `http://localhost:5173`
   - `http://localhost:5174`
   - Your production domain
9. Copy the generated Client ID

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
VITE_GOOGLE_REDIRECT_URI=http://localhost:5173
```

### 3. Enable Google+ API (if needed)

1. Go to "APIs & Services" > "Library"
2. Search for "Google+ API"
3. Enable the API

## Features Implemented

- ✅ Google Sign-In button component
- ✅ JWT token validation and decoding
- ✅ User session management
- ✅ Automatic user matching by email
- ✅ Secure token storage (localStorage)
- ✅ Logout functionality
- ✅ Database synchronization with existing users

## User Matching Logic

The system automatically:

1. Finds existing users by email address
2. Updates user profiles with Google information
3. Creates new users if no match found
4. Maintains user roles and existing data

## Security Features

- Token validation with issuer checking
- Expiration checking
- Required claim validation
- Secure redirect URI configuration
- CSRF protection through state parameter

## Testing

1. Run `npm run dev`
2. Click "Sign in with Google" button
3. Complete Google authentication flow
4. Verify user is logged in and session persists
5. Test logout functionality

## Troubleshooting

### Common Issues

1. **Invalid Client ID**: Verify `VITE_GOOGLE_CLIENT_ID` is correct
2. **Redirect URI mismatch**: Check authorized redirect URIs in Google Console
3. **Token validation errors**: Ensure Google+ API is enabled
4. **CORS issues**: Verify authorized JavaScript origins

### Debug Mode

Add to `.env`:
```env
VITE_DEBUG_AUTH=true
```

This will log authentication details to the console.