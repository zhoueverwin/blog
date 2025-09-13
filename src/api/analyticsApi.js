// Analytics API - Server-side only
// This should be called from the browser, not imported directly

const ANALYTICS_API_BASE = '/api/analytics';

export const analyticsApi = {
  // Get CloudFront metrics
  async getCloudFrontMetrics(timeRange = '24h') {
    const response = await fetch(`${ANALYTICS_API_BASE}/cloudfront?timeRange=${timeRange}`);
    if (!response.ok) {
      throw new Error('Failed to fetch CloudFront metrics');
    }
    return response.json();
  },

  // Get RUM data
  async getRumData(timeRange = '24h') {
    const response = await fetch(`${ANALYTICS_API_BASE}/rum?timeRange=${timeRange}`);
    if (!response.ok) {
      throw new Error('Failed to fetch RUM data');
    }
    return response.json();
  },

  // Get page views
  async getPageViews(timeRange = '24h') {
    const response = await fetch(`${ANALYTICS_API_BASE}/pageviews?timeRange=${timeRange}`);
    if (!response.ok) {
      throw new Error('Failed to fetch page views');
    }
    return response.json();
  },

  // Get real-time views
  async getRealtimeViews(limit = 10) {
    const response = await fetch(`${ANALYTICS_API_BASE}/realtime?limit=${limit}`);
    if (!response.ok) {
      throw new Error('Failed to fetch real-time views');
    }
    return response.json();
  },

  // Get geographic data
  async getGeographicData() {
    const response = await fetch(`${ANALYTICS_API_BASE}/geographic`);
    if (!response.ok) {
      throw new Error('Failed to fetch geographic data');
    }
    return response.json();
  },

  // Get performance metrics
  async getPerformanceMetrics() {
    const response = await fetch(`${ANALYTICS_API_BASE}/performance`);
    if (!response.ok) {
      throw new Error('Failed to fetch performance metrics');
    }
    return response.json();
  }
};

export default analyticsApi;
