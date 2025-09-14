// Custom analytics service for page view tracking
import { analyticsConfig } from '../config/analytics'

class AnalyticsService {
  constructor() {
    this.apiEndpoint = analyticsConfig.api.endpoint
    this.isEnabled = analyticsConfig.api.enabled
    console.log('AnalyticsService initialized:', { endpoint: this.apiEndpoint, enabled: this.isEnabled })
  }

  // Track page view
  async trackPageView(pageData) {
    if (!this.isEnabled) {
      console.log('Analytics disabled, would track:', pageData)
      return
    }

    try {
      const payload = {
        event: 'page_view',
        timestamp: new Date().toISOString(),
        url: pageData.url || (typeof window !== 'undefined' ? window.location.href : ''),
        pathname: pageData.pathname || (typeof window !== 'undefined' ? window.location.pathname : ''),
        search: pageData.search || (typeof window !== 'undefined' ? window.location.search : ''),
        referrer: typeof document !== 'undefined' ? document.referrer : '',
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
        screen: {
          width: typeof window !== 'undefined' ? window.screen.width : 0,
          height: typeof window !== 'undefined' ? window.screen.height : 0
        },
        viewport: {
          width: typeof window !== 'undefined' ? window.innerWidth : 0,
          height: typeof window !== 'undefined' ? window.innerHeight : 0
        },
        sessionId: this.getSessionId(),
        userId: this.getUserId()
      }

      const response = await fetch(`${this.apiEndpoint}/analytics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        console.log('Page view tracked successfully')
      } else {
        console.error('Failed to track page view:', response.status, response.statusText)
      }
    } catch (error) {
      console.error('Failed to track page view:', error)
    }
  }

  // Track custom event
  async trackEvent(eventName, properties = {}) {
    if (!this.isEnabled) {
      console.log('Analytics disabled, would track event:', eventName, properties)
      return
    }

    try {
      const payload = {
        event: eventName,
        timestamp: new Date().toISOString(),
        properties,
        sessionId: this.getSessionId(),
        userId: this.getUserId()
      }

      await fetch(`${this.apiEndpoint}/analytics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      })
    } catch (error) {
      console.error('Failed to track event:', error)
    }
  }

  // Get analytics data for admin dashboard
  async getAnalyticsData(timeRange = '24h') {
    try {
      const response = await fetch(`${this.apiEndpoint}/analytics?timeRange=${timeRange}`)
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch analytics data:', error)
      return this.getFallbackData()
    }
  }

  // Generate session ID
  getSessionId() {
    let sessionId = sessionStorage.getItem('analytics_session_id')
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
      sessionStorage.setItem('analytics_session_id', sessionId)
    }
    return sessionId
  }

  // Get user ID (if available)
  getUserId() {
    return localStorage.getItem('user_id') || 'anonymous'
  }

  // Fallback data for development
  getFallbackData() {
    return {
      pageViews: {
        total: 0,
        today: 0,
        thisWeek: 0,
        thisMonth: 0
      },
      pages: [],
      devices: [],
      browsers: [],
      timeSeries: [],
      lastUpdated: new Date().toISOString()
    }
  }
}

export default new AnalyticsService()