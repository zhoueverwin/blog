// Custom hook for tracking page views in React SPA
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { trackPageView as trackPostHogPageView } from '../lib/posthog'
import analyticsService from '../services/analyticsService'

export const usePageTracking = () => {
  const location = useLocation()

  useEffect(() => {
    try {
      // Track page view on route change
      const pageData = {
        pathname: location.pathname,
        search: location.search,
        url: typeof window !== 'undefined' ? window.location.href : ''
      }

      // Track with PostHog
      trackPostHogPageView(location.pathname, location.search)
      
      // Track with custom analytics service
      analyticsService.trackPageView(pageData)
    } catch (error) {
      console.error('Page tracking error:', error)
    }
  }, [location])
}

export default usePageTracking
