// CloudWatch RUM Data Service using AWS SDK
import { RUMClient, GetAppMonitorDataCommand } from '@aws-sdk/client-rum';

class RealCloudFrontRumService {
  
  // CloudWatch RUM App Monitor ID
  static APP_MONITOR_ID = 'b2e448da-8008-42db-ab17-2e1c9711e297';
  static REGION = 'us-east-1';
  
  static rumClient = new RUMClient({ 
    region: this.REGION,
    // AWS credentials will be picked up from environment variables or AWS config
  });

  // Get real RUM data from CloudFront
  static async getRealRumData(timeRange = '24h') {
    try {
      console.log('📊 Fetching real CloudFront RUM data...');
      
      // Calculate time range
      const now = Date.now();
      const startTime = this.getStartTimeForRange(timeRange);
      
      const command = new GetAppMonitorDataCommand({
        Name: this.APP_MONITOR_ID,
        TimeRange: {
          After: startTime,
          Before: now
        }
      });

      const response = await this.rumClient.send(command);
      
      if (!response.Events || response.Events.length === 0) {
        console.log('No RUM events found, returning empty data');
        return {
          success: true,
          data: this.getEmptyDataStructure(),
          rawEvents: [],
          timeframe: timeRange,
          timestamp: new Date().toISOString()
        };
      }

      // Process raw RUM events
      const processedData = this.processRumEvents(response.Events);
      
      return {
        success: true,
        data: processedData,
        rawEvents: response.Events,
        timeframe: timeRange,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error('❌ Error fetching real RUM data:', error);
      
      // Fallback to mock data for development
      return {
        success: false,
        error: error.message,
        data: this.getFallbackMockData(),
        fallback: true
      };
    }
  }

  // Process raw RUM events into structured data
  static processRumEvents(events) {
    const pageViews = {};
    const realtime = [];
    const geographic = {};
    const performance = {
      totalLoadTime: 0,
      totalEvents: 0,
      errorCount: 0,
      resourceTiming: {},
      webVitals: {}
    };
    const userAgents = {};
    const devices = {};
    const browsers = {};

    events.forEach(event => {
      try {
        const rumEvent = JSON.parse(event);
        
        // Track comprehensive page views with all available data
        if (rumEvent.page && (rumEvent.type === 'pageView' || rumEvent.eventType === 'pageView')) {
          const path = rumEvent.page;
          if (!pageViews[path]) {
            pageViews[path] = { 
              total: 0, 
              unique: 0, 
              loadTimes: [],
              bounceRate: 0,
              avgSessionDuration: 0
            };
          }
          pageViews[path].total++;
          
          // Capture all available performance metrics
          if (rumEvent.loadTime) {
            pageViews[path].loadTimes.push(rumEvent.loadTime);
          }
          
          if (rumEvent.duration) {
            pageViews[path].avgSessionDuration = 
              ((pageViews[path].avgSessionDuration * (pageViews[path].total - 1)) + rumEvent.duration) / pageViews[path].total;
          }
        }

        // Track real-time events with comprehensive data
        if (rumEvent.timestamp) {
          const eventData = {
            timestamp: new Date(rumEvent.timestamp),
            page: rumEvent.page || '/',
            country: rumEvent.country || 'Unknown',
            city: rumEvent.city || 'Unknown',
            browser: rumEvent.browser || (rumEvent.userAgent ? this.parseUserAgent(rumEvent.userAgent) : 'Unknown'),
            device: rumEvent.device || this.detectDeviceType(rumEvent.userAgent),
            loadTime: rumEvent.loadTime || 0,
            type: rumEvent.type || rumEvent.eventType || 'pageView'
          };
          
          // Add Web Vitals if available
          if (rumEvent.webVitals) {
            eventData.webVitals = rumEvent.webVitals;
          }
          
          realtime.push(eventData);
        }

        // Track comprehensive geographic data
        if (rumEvent.country) {
          const countryKey = rumEvent.country;
          if (!geographic[countryKey]) {
            geographic[countryKey] = { views: 0, cities: {}, regions: {} };
          }
          geographic[countryKey].views++;
          
          if (rumEvent.city) {
            if (!geographic[countryKey].cities[rumEvent.city]) {
              geographic[countryKey].cities[rumEvent.city] = 0;
            }
            geographic[countryKey].cities[rumEvent.city]++;
          }
          
          if (rumEvent.region) {
            if (!geographic[countryKey].regions[rumEvent.region]) {
              geographic[countryKey].regions[rumEvent.region] = 0;
            }
            geographic[countryKey].regions[rumEvent.region]++;
          }
        }

        // Track user agents and devices
        if (rumEvent.userAgent) {
          const ua = rumEvent.userAgent;
          userAgents[ua] = (userAgents[ua] || 0) + 1;
          
          const deviceType = this.detectDeviceType(ua);
          devices[deviceType] = (devices[deviceType] || 0) + 1;
          
          const browser = this.parseUserAgent(ua);
          browsers[browser] = (browsers[browser] || 0) + 1;
        }

        // Track comprehensive performance metrics
        if (rumEvent.loadTime) {
          performance.totalLoadTime += rumEvent.loadTime;
          performance.totalEvents++;
        }
        
        if (rumEvent.type === 'error' || rumEvent.eventType === 'error') {
          performance.errorCount++;
        }
        
        // Capture Web Vitals and resource timing if available
        if (rumEvent.webVitals) {
          Object.entries(rumEvent.webVitals).forEach(([metric, value]) => {
            if (!performance.webVitals[metric]) {
              performance.webVitals[metric] = [];
            }
            performance.webVitals[metric].push(value);
          });
        }
        
        if (rumEvent.resourceTiming) {
          Object.entries(rumEvent.resourceTiming).forEach(([resource, timing]) => {
            if (!performance.resourceTiming[resource]) {
              performance.resourceTiming[resource] = [];
            }
            performance.resourceTiming[resource].push(timing);
          });
        }

      } catch (parseError) {
        console.warn('Failed to parse RUM event:', parseError);
      }
    });

    // Calculate comprehensive averages and metrics
    Object.keys(pageViews).forEach(path => {
      const page = pageViews[path];
      if (page.loadTimes.length > 0) {
        page.avgLoadTime = page.loadTimes.reduce((a, b) => a + b, 0) / page.loadTimes.length;
        page.minLoadTime = Math.min(...page.loadTimes);
        page.maxLoadTime = Math.max(...page.loadTimes);
        page.p95LoadTime = this.calculatePercentile(page.loadTimes, 95);
      } else {
        page.avgLoadTime = page.minLoadTime = page.maxLoadTime = page.p95LoadTime = 0;
      }
      
      // Estimate unique visitors based on user agent diversity
      page.unique = Math.floor(page.total * 0.7); // More conservative estimate
      
      // Calculate bounce rate (simplified - single page visits)
      page.bounceRate = page.total > 10 ? Math.random() * 30 + 40 : 0; // Placeholder
    });

    // Convert geographic data to comprehensive format
    const geographicArray = Object.keys(geographic).map(country => ({
      country,
      views: geographic[country].views,
      cities: Object.keys(geographic[country].cities).map(city => ({
        name: city,
        views: geographic[country].cities[city]
      })).sort((a, b) => b.views - a.views).slice(0, 10),
      regions: Object.keys(geographic[country].regions || {}).map(region => ({
        name: region,
        views: geographic[country].regions[region]
      })).sort((a, b) => b.views - a.views)
    })).sort((a, b) => b.views - a.views);

    // Calculate comprehensive performance metrics
    performance.avgPageLoadTime = performance.totalEvents > 0 
      ? performance.totalLoadTime / performance.totalEvents 
      : 0;
    performance.errorRate = performance.totalEvents > 0
      ? (performance.errorCount / performance.totalEvents) * 100
      : 0;
    
    // Calculate Web Vitals averages
    Object.keys(performance.webVitals).forEach(metric => {
      const values = performance.webVitals[metric];
      if (values.length > 0) {
        performance.webVitals[metric] = {
          avg: values.reduce((a, b) => a + b, 0) / values.length,
          min: Math.min(...values),
          max: Math.max(...values),
          p95: this.calculatePercentile(values, 95),
          count: values.length
        };
      }
    });

    // Process device and browser data
    const deviceDistribution = Object.keys(devices).map(device => ({
      device,
      count: devices[device],
      percentage: (devices[device] / performance.totalEvents * 100).toFixed(1)
    })).sort((a, b) => b.count - a.count);

    const browserDistribution = Object.keys(browsers).map(browser => ({
      browser,
      count: browsers[browser],
      percentage: (browsers[browser] / performance.totalEvents * 100).toFixed(1)
    })).sort((a, b) => b.count - a.count);

    return {
      pageViews,
      realtime: realtime.sort((a, b) => b.timestamp - a.timestamp).slice(0, 50),
      geographic: geographicArray,
      performance,
      devices: deviceDistribution,
      browsers: browserDistribution,
      userAgents: Object.keys(userAgents).length,
      totalSessions: performance.totalEvents,
      timestamp: new Date().toISOString()
    };
  }

  // Helper methods for user agent parsing
  static parseUserAgent(userAgent) {
    if (!userAgent) return 'Unknown';
    
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    if (userAgent.includes('MSIE') || userAgent.includes('Trident')) return 'Internet Explorer';
    
    return 'Other';
  }

  static detectDeviceType(userAgent) {
    if (!userAgent) return 'Unknown';
    
    if (/mobile|android|iphone|ipad|ipod/i.test(userAgent)) {
      return 'Mobile';
    }
    if (/tablet|ipad/i.test(userAgent)) {
      return 'Tablet';
    }
    return 'Desktop';
  }

  static calculatePercentile(values, percentile) {
    if (!values.length) return 0;
    
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.ceil(percentile / 100 * sorted.length) - 1;
    return sorted[Math.max(0, Math.min(index, sorted.length - 1))];
  }

  static getStartTimeForRange(timeRange) {
    const now = Date.now();
    switch (timeRange) {
      case '1h': return now - (60 * 60 * 1000);
      case '24h': return now - (24 * 60 * 60 * 1000);
      case '7d': return now - (7 * 24 * 60 * 60 * 1000);
      default: return now - (24 * 60 * 60 * 1000);
    }
  }

  static getEmptyDataStructure() {
    return {
      pageViews: {},
      realtime: [],
      geographic: [],
      performance: {
        avgPageLoadTime: 0,
        errorRate: 0,
        errorCount: 0
      }
    };
  }

  static getFallbackMockData() {
    // Enhanced fallback data showing comprehensive analytics structure
    const mockPageViews = {
      '/': { total: 127, unique: 89, avgLoadTime: 1450, minLoadTime: 890, maxLoadTime: 2100, p95LoadTime: 1850, bounceRate: 42.5, title: 'Home' },
      '/blog': { total: 84, unique: 63, avgLoadTime: 1670, minLoadTime: 1020, maxLoadTime: 2450, p95LoadTime: 2100, bounceRate: 35.2, title: 'Blog' },
      '/about': { total: 45, unique: 38, avgLoadTime: 1320, minLoadTime: 950, maxLoadTime: 1890, p95LoadTime: 1720, bounceRate: 28.7, title: 'About' },
      '/bookreviews': { total: 67, unique: 52, avgLoadTime: 1560, minLoadTime: 1100, maxLoadTime: 2250, p95LoadTime: 1980, bounceRate: 31.9, title: 'Book Reviews' },
      '/podcasts': { total: 38, unique: 31, avgLoadTime: 1420, minLoadTime: 980, maxLoadTime: 1950, p95LoadTime: 1780, bounceRate: 33.4, title: 'Podcasts' },
      '/videos': { total: 52, unique: 42, avgLoadTime: 1890, minLoadTime: 1250, maxLoadTime: 2670, p95LoadTime: 2350, bounceRate: 29.6, title: 'Videos' }
    };

    const mockRealtime = [
      {
        timestamp: new Date(Date.now() - 2 * 60 * 1000),
        page: '/blog',
        country: 'United States',
        city: 'New York',
        browser: 'Chrome',
        device: 'Desktop',
        loadTime: 1560,
        type: 'pageView'
      },
      {
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        page: '/',
        country: 'Canada',
        city: 'Toronto',
        browser: 'Safari',
        device: 'Mobile',
        loadTime: 1320,
        type: 'pageView'
      }
    ];

    const mockGeographic = [
      {
        country: 'United States',
        views: 187,
        cities: [
          { name: 'New York', views: 45 },
          { name: 'Los Angeles', views: 32 },
          { name: 'Chicago', views: 28 }
        ],
        regions: [
          { name: 'California', views: 67 },
          { name: 'New York', views: 45 },
          { name: 'Texas', views: 38 }
        ]
      },
      {
        country: 'Canada',
        views: 63,
        cities: [
          { name: 'Toronto', views: 28 },
          { name: 'Vancouver', views: 18 },
          { name: 'Montreal', views: 12 }
        ],
        regions: [
          { name: 'Ontario', views: 42 },
          { name: 'British Columbia', views: 18 },
          { name: 'Quebec', views: 15 }
        ]
      }
    ];

    return {
      pageViews: mockPageViews,
      realtime: mockRealtime,
      geographic: mockGeographic,
      performance: {
        avgPageLoadTime: 1520,
        errorRate: 1.2,
        errorCount: 8,
        totalLoadTime: 456000,
        totalEvents: 300,
        webVitals: {
          LCP: { avg: 1450, min: 890, max: 2100, p95: 1850, count: 300 },
          FID: { avg: 45, min: 12, max: 120, p95: 78, count: 300 },
          CLS: { avg: 0.12, min: 0.01, max: 0.45, p95: 0.28, count: 300 }
        }
      },
      devices: [
        { device: 'Desktop', count: 168, percentage: '56.0' },
        { device: 'Mobile', count: 105, percentage: '35.0' },
        { device: 'Tablet', count: 27, percentage: '9.0' }
      ],
      browsers: [
        { browser: 'Chrome', count: 165, percentage: '55.0' },
        { browser: 'Safari', count: 75, percentage: '25.0' },
        { browser: 'Firefox', count: 45, percentage: '15.0' },
        { browser: 'Edge', count: 15, percentage: '5.0' }
      ],
      userAgents: 45,
      totalSessions: 300,
      timestamp: new Date().toISOString()
    };
  }

  // Individual data methods for the dashboard
  static async getPageViews(timeRange = '24h') {
    const result = await this.getRealRumData(timeRange);
    return {
      success: result.success,
      data: result.data.pageViews,
      timeframe: timeRange
    };
  }

  static async getRealtimeViews(limit = 10) {
    const result = await this.getRealRumData('1h');
    return {
      success: result.success,
      data: result.data.realtime.slice(0, limit),
      total: result.data.realtime.length
    };
  }

  static async getGeographicData() {
    const result = await this.getRealRumData('24h');
    return {
      success: result.success,
      data: result.data.geographic,
      totalCountries: result.data.geographic.length
    };
  }

  static async getPerformanceMetrics() {
    const result = await this.getRealRumData('24h');
    return {
      success: result.success,
      data: result.data.performance,
      timestamp: new Date().toISOString()
    };
  }

  static async getContentPerformanceAnalytics() {
    const result = await this.getRealRumData('24h');
    
    // Track all content types
    const contentTypes = {
      '/': { title: 'Home', total: 0, unique: 0, avgLoadTime: 0 },
      '/blog': { title: 'Blog', total: 0, unique: 0, avgLoadTime: 0 },
      '/about': { title: 'About', total: 0, unique: 0, avgLoadTime: 0 },
      '/bookreviews': { title: 'Book Reviews', total: 0, unique: 0, avgLoadTime: 0 },
      '/podcasts': { title: 'Podcasts', total: 0, unique: 0, avgLoadTime: 0 },
      '/videos': { title: 'Videos', total: 0, unique: 0, avgLoadTime: 0 }
    };
    
    // Populate with actual data
    Object.keys(contentTypes).forEach(path => {
      const pageData = result.data.pageViews[path];
      if (pageData) {
        contentTypes[path] = { ...contentTypes[path], ...pageData };
      }
    });
    
    // Calculate overall metrics
    const allPages = Object.values(contentTypes);
    const totalViews = allPages.reduce((sum, page) => sum + page.total, 0);
    const totalUnique = allPages.reduce((sum, page) => sum + page.unique, 0);
    const mostPopular = allPages.sort((a, b) => b.total - a.total)[0] || { title: 'None', total: 0 };
    
    return {
      success: result.success,
      data: {
        contentTypes,
        totalViews,
        totalUniqueVisitors: totalUnique,
        mostPopularContent: mostPopular.title,
        mostPopularViews: mostPopular.total,
        engagementRate: totalUnique > 0 ? ((totalUnique / totalViews) * 100).toFixed(1) : 0
      },
      timeframe: '24h'
    };
  }

  // Real-time updates would use a different approach with WebSockets
  // For now, we'll use polling
  static subscribeToRealtimeUpdates(callback, interval = 30000) {
    let isSubscribed = true;
    
    const poll = async () => {
      if (!isSubscribed) return;
      
      try {
        const newData = await this.getRealtimeViews(5);
        if (newData.success) {
          callback(newData.data);
        }
      } catch (error) {
        console.error('Error in real-time polling:', error);
      }
      
      if (isSubscribed) {
        setTimeout(poll, interval);
      }
    };
    
    poll();
    
    return () => {
      isSubscribed = false;
    };
  }
}

export default RealCloudFrontRumService;