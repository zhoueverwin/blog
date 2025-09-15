# API Configuration Guide for Ink Insight Blog

## Overview

This guide explains how to configure the API settings in your `.env` file for the Ink Insight blog application. The application uses environment variables to manage API keys, authentication, and external service configurations.

## Environment Variables Structure

### Current `.env` File Configuration

Your current `.env` file contains the following API-related configurations:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://mcgrvexdrjkawtfxqckf.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jZ3J2ZXhkcmprYXd0ZnhxY2tmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc1NjY0MjAsImV4cCI6MjA3MzE0MjQyMH0.mPuMAfcKmv6FiHyRDmoqo0uJo5y1ToaKqlYqNFGrjTI

# Admin Authentication
VITE_ADMIN_USERNAME=admin
VITE_ADMIN_PASSWORD_HASH=1741d4d4cba0a7adaa648b1200762ed8:2fb7e92492e53db4ab7fff2a751921a86dcd3af99005584ac8506af510790a7d5ded469618c6e0f7a1f97fcdfc959f4e7d6d58be3b3bd26ff57ca662be59d151:100000

# Anthropic/DeepSeek API Configuration
ANTHROPIC_BASE_URL=https://api.deepseek.com/anthropic
ANTHROPIC_AUTH_TOKEN=sk-3a03fdedb1c845dc8a8b8064823797aa
API_TIMEOUT_MS=600000
ANTHROPIC_MODEL=deepseek-chat
ANTHROPIC_SMALL_FAST_MODEL=deepseek-chat
CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1
```

## Configuration Instructions

### 1. Supabase Configuration

**Required for database and authentication:**

```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**How to get these values:**
1. Go to your Supabase project dashboard
2. Navigate to Settings > API
3. Copy the "Project URL" for `VITE_SUPABASE_URL`
4. Copy the "anon" public key for `VITE_SUPABASE_ANON_KEY`

### 2. Admin Authentication

**Optional - for simple admin login:**

```bash
VITE_ADMIN_USERNAME=admin
VITE_ADMIN_PASSWORD_HASH=your_hashed_password
```

**To generate a password hash:**
The application uses PBKDF2 with SHA-512 for password hashing. You can:
- Use the existing hash (already configured)
- Or generate a new one using the application's built-in hashing function

### 3. Anthropic/DeepSeek API Configuration

**For AI/LLM integration (currently configured for DeepSeek):**

```bash
ANTHROPIC_BASE_URL=https://api.deepseek.com/anthropic
ANTHROPIC_AUTH_TOKEN=your_deepseek_api_key
ANTHROPIC_MODEL=deepseek-chat
ANTHROPIC_SMALL_FAST_MODEL=deepseek-chat
API_TIMEOUT_MS=600000
CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1
```

**How to configure DeepSeek API:**
1. Get an API key from https://platform.deepseek.com/
2. Replace `sk-3a03fdedb1c845dc8a8b8064823797aa` with your actual DeepSeek API key
3. Keep the base URL and model names as configured

### 4. Environment-Specific Files

The application supports multiple environment files:

- **`.env`** - Development environment (local testing)
- **`.env.production`** - Production environment (deployed version)
- **`.env.example`** - Template for required variables

## Usage in Code

### Accessing Environment Variables

Environment variables are accessed in your React components using:

```javascript
const apiUrl = import.meta.env.VITE_SUPABASE_URL;
const apiKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
```

### Example: Supabase Client Configuration

The Supabase client is configured in `src/api/supabaseClient.js`:

```javascript
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

## Security Considerations

### 1. API Key Protection
- Never commit actual API keys to version control
- Use `.env` files that are added to `.gitignore`
- Keep production keys in secure environments only

### 2. Environment Separation
- Use different keys for development and production
- Test with development keys locally
- Deploy with production keys

### 3. Key Rotation
- Regularly rotate API keys for security
- Update environment variables when keys change

## Troubleshooting

### Common Issues

1. **Environment variables not loading**
   - Ensure variables are prefixed with `VITE_` for Vite to expose them
   - Restart the development server after changing `.env` files

2. **API connection errors**
   - Verify API keys are correct and active
   - Check network connectivity
   - Verify CORS settings in Supabase

3. **Authentication failures**
   - Ensure Supabase project is properly configured
   - Check that Row Level Security (RLS) policies allow access

### Debug Commands

```bash
# Check if environment variables are loading
console.log(import.meta.env);

# Test Supabase connection
const { data, error } = await supabase.from('posts').select('*').limit(1);
```

## Best Practices

1. **Use different environments**: Maintain separate configurations for dev, staging, and prod
2. **Secure sensitive data**: Never expose API keys in client-side code or repositories
3. **Regular audits**: Periodically review and update API configurations
4. **Documentation**: Keep this guide updated with any configuration changes
5. **Backup**: Keep backups of important environment configurations

## Migration from Base44

Note: The application has been migrated from Base44 to Supabase. The Base44 configuration variables are no longer used but remain for reference:

```bash
# Base44 Configuration (legacy - no longer used)
VITE_BASE44_APP_ID=your_base44_app_id_here
```

This configuration guide should help you properly set up and manage all API-related environment variables for your Ink Insight blog application.
