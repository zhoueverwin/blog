// Analytics configuration
export const analyticsConfig = {
  // PostHog configuration
  posthog: {
    key: import.meta.env.VITE_POSTHOG_KEY || 'phc_your_project_key_here',
    host: import.meta.env.VITE_POSTHOG_HOST || 'https://app.posthog.com'
  },
  
  // Custom analytics API
  api: {
    endpoint: import.meta.env.VITE_ANALYTICS_API || 'https://ws1r2fyc6h.execute-api.us-east-1.amazonaws.com/prod',
    enabled: import.meta.env.VITE_ANALYTICS_ENABLED === 'true' || import.meta.env.MODE === 'production'
  },
  
  // Development settings
  development: {
    enabled: import.meta.env.MODE === 'development',
    debug: true
  }
}

export default analyticsConfig
