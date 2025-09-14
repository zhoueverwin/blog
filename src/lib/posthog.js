// PostHog configuration for page view tracking
import posthog from 'posthog-js'
import { analyticsConfig } from '../config/analytics'

// Initialize PostHog
export const initPostHog = () => {
  try {
    console.log('PostHog config:', analyticsConfig.posthog)
    if (typeof window !== 'undefined' && analyticsConfig.posthog.key !== 'phc_your_project_key_here') {
      posthog.init(analyticsConfig.posthog.key, {
        api_host: analyticsConfig.posthog.host,
        person_profiles: 'identified_only',
        capture_pageview: false, // We'll handle this manually for SPA
        capture_pageleave: true,
        loaded: (posthog) => {
          if (analyticsConfig.development.debug) {
            console.log('PostHog loaded successfully')
          }
        }
      })
    } else if (analyticsConfig.development.debug) {
      console.log('PostHog not initialized - please set VITE_POSTHOG_KEY')
    }
  } catch (error) {
    console.error('PostHog initialization error:', error)
  }
}

// Track page view for SPA navigation
export const trackPageView = (pathname, search = '') => {
  if (typeof window !== 'undefined' && posthog) {
    const fullPath = pathname + search
    posthog.capture('$pageview', {
      $current_url: window.location.origin + fullPath,
      pathname: pathname,
      search: search
    })
  }
}

// Track custom events
export const trackEvent = (eventName, properties = {}) => {
  if (typeof window !== 'undefined' && posthog) {
    posthog.capture(eventName, properties)
  }
}

// Get user properties
export const getUserProperties = () => {
  if (typeof window !== 'undefined' && posthog) {
    return posthog.get_property('$current_url')
  }
  return null
}

export default posthog
