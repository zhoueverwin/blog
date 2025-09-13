import { supabase } from '@/api/base44Client';

// Mock data for development - will be replaced with actual CloudWatch RUM API calls
const MOCK_ANALYTICS_DATA = {
  pageViews: [
    { path: '/', views: 150, unique: 120, avgDuration: 45.2 },
    { path: '/login', views: 45, unique: 35, avgDuration: 12.8 },
    { path: '/blog', views: 89, unique: 67, avgDuration: 78.3 },
    { path: '/about', views: 34, unique: 28, avgDuration: 32.1 },
  ],
  geographic: [
    { country: 'US', city: 'New York', views: 45 },
    { country: 'GB', city: 'London', views: 32 },
    { country: 'DE', city: 'Berlin', views: 28 },
    { country: 'JP', city: 'Tokyo', views: 24 },
    { country: 'CA', city: 'Toronto', views: 18 },
  ],
  realtime: [
    { timestamp: new Date(Date.now() - 10000), path: '/', country: 'US' },
    { timestamp: new Date(Date.now() - 8000), path: '/login', country: 'GB' },
    { timestamp: new Date(Date.now() - 6000), path: '/blog', country: 'DE' },
    { timestamp: new Date(Date.now() - 4000), path: '/', country: 'US' },
    { timestamp: new Date(Date.now() - 2000), path: '/login', country: 'JP' },
  ]
};

export class AnalyticsService {
  
  // Get page view statistics
  static async getPageViews(startDate, endDate) {
    try {
      // In production, this would call CloudWatch RUM API
      // For now, return mock data or Supabase data
      
      const { data, error } = await supabase
        .from('analytics_page_views')
        .select('*')
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false });

      if (error) {
        console.warn('Using mock analytics data:', error.message);
        return this.getMockPageViews();
      }

      return data.length > 0 ? data : this.getMockPageViews();
    } catch (error) {
      console.error('Error fetching page views:', error);
      return this.getMockPageViews();
    }
  }

  // Get real-time analytics
  static async getRealtimeViews(limit = 20) {
    try {
      const { data, error } = await supabase
        .from('analytics_realtime_views')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(limit);

      if (error) {
        console.warn('Using mock realtime data:', error.message);
        return this.getMockRealtimeViews();
      }

      return data.length > 0 ? data : this.getMockRealtimeViews();
    } catch (error) {
      console.error('Error fetching realtime views:', error);
      return this.getMockRealtimeViews();
    }
  }

  // Get geographic distribution
  static async getGeographicData(date = new Date().toISOString().split('T')[0]) {
    try {
      const { data, error } = await supabase
        .from('analytics_geographic')
        .select('*')
        .eq('date', date)
        .order('view_count', { ascending: false });

      if (error) {
        console.warn('Using mock geographic data:', error.message);
        return this.getMockGeographicData();
      }

      return data.length > 0 ? data : this.getMockGeographicData();
    } catch (error) {
      console.error('Error fetching geographic data:', error);
      return this.getMockGeographicData();
    }
  }

  // Mock data fallbacks
  static getMockPageViews() {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    return [
      { date: today, page_path: '/', view_count: 150, unique_visitors: 120, avg_duration: 45.2 },
      { date: today, page_path: '/login', view_count: 45, unique_visitors: 35, avg_duration: 12.8 },
      { date: yesterday, page_path: '/', view_count: 132, unique_visitors: 98, avg_duration: 42.1 },
      { date: yesterday, page_path: '/login', view_count: 38, unique_visitors: 30, avg_duration: 11.5 },
    ];
  }

  static getMockRealtimeViews() {
    const now = Date.now();
    return [
      { 
        timestamp: new Date(now - 10000).toISOString(), 
        page_path: '/', 
        country_code: 'US', 
        city: 'New York',
        browser: 'Chrome',
        device_type: 'Desktop'
      },
      { 
        timestamp: new Date(now - 8000).toISOString(), 
        page_path: '/login', 
        country_code: 'GB', 
        city: 'London',
        browser: 'Firefox',
        device_type: 'Desktop'
      },
      { 
        timestamp: new Date(now - 6000).toISOString(), 
        page_path: '/blog', 
        country_code: 'DE', 
        city: 'Berlin',
        browser: 'Safari',
        device_type: 'Mobile'
      },
    ];
  }

  static getMockGeographicData() {
    return [
      { country_code: 'US', country_name: 'United States', city: 'New York', view_count: 45 },
      { country_code: 'GB', country_name: 'United Kingdom', city: 'London', view_count: 32 },
      { country_code: 'DE', country_name: 'Germany', city: 'Berlin', view_count: 28 },
      { country_code: 'JP', country_name: 'Japan', city: 'Tokyo', view_count: 24 },
    ];
  }

  // Subscribe to real-time updates
  static subscribeToRealtime(callback) {
    return supabase
      .channel('analytics_realtime')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'analytics_realtime_views' }, 
        callback
      )
      .subscribe();
  }
}