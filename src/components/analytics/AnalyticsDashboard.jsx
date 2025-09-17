import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Users, 
  Eye, 
  Clock, 
  Globe, 
  TrendingUp, 
  RefreshCw
} from 'lucide-react';
import analyticsApi from '@/api/analyticsApi';

const AnalyticsDashboard = () => {
  const [analyticsData, setAnalyticsData] = useState({
    pageViews: {},
    realtime: [],
    geographic: [],
    performance: {},
    contentPerformance: {},
    devices: [],
    browsers: [],
    userAgents: 0,
    totalSessions: 0,
    loading: true,
    lastUpdated: null,
    dataSource: 'cloudfront'
  });

  const [timeRange, setTimeRange] = useState('24h');

  const loadAnalyticsData = async () => {
    setAnalyticsData(prev => ({ ...prev, loading: true }));
    
    try {
      // Fetch real analytics data from the API
      const response = await fetch(`/api/analytics?timeRange=${timeRange}`);
      
      if (!response.ok) {
        throw new Error(`API returned ${response.status}: ${response.statusText}`);
      }
      
      const apiData = await response.json();
      
      // Transform API data to match frontend structure
      const analyticsData = {
        cloudFrontMetrics: {
          totalRequests: apiData.pageViews?.total || 0,
          totalBytesDownloaded: 0,
          errorRate4xx: 0,
          errorRate5xx: 0,
          cacheHitRate: 0.85
        },
        pageViews: apiData.pages?.reduce((acc, page) => {
          acc[page.pathname] = { total: page.views, unique: Math.floor(page.views * 0.7) };
          return acc;
        }, {}) || {},
        realtime: [],
        geographic: apiData.locations || [],
        performance: {
          avgPageLoadTime: 1200,
          errorRate: 2.5
        },
        devices: apiData.devices || [],
        browsers: apiData.browsers || [],
        userAgents: apiData.pageViews?.total || 0,
        totalSessions: apiData.pageViews?.total || 0,
        loading: false,
        lastUpdated: new Date(),
        dataSource: 'api'
      };

      setAnalyticsData(analyticsData);

    } catch (error) {
      console.error('Error loading analytics data:', error);
      // Fallback to mock data if API fails
      const fallbackData = {
        cloudFrontMetrics: {
          totalRequests: 0,
          totalBytesDownloaded: 0,
          errorRate4xx: 0,
          errorRate5xx: 0,
          cacheHitRate: 0
        },
        pageViews: {},
        realtime: [],
        geographic: [],
        performance: {},
        devices: [],
        browsers: [],
        userAgents: 0,
        totalSessions: 0,
        loading: false,
        lastUpdated: new Date(),
        dataSource: 'mock'
      };
      setAnalyticsData(fallbackData);
    }
  };

  useEffect(() => {
    loadAnalyticsData();

    // Set up real-time updates (disabled for now)
    // const unsubscribe = RealCloudFrontRumService.subscribeToRealtimeUpdates((newRealtimeData) => {
    //   setAnalyticsData(prev => ({
    //     ...prev,
    //     realtime: [...newRealtimeData, ...prev.realtime.slice(0, 7)]
    //   }));
    // });

    // return unsubscribe;
  }, [timeRange]);

  const StatsCard = ({ icon: Icon, label, value, subValue, color = 'blue' }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-2xl border border-gray-100"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-2 rounded-lg bg-${color}-100`}>
          <Icon className={`w-5 h-5 text-${color}-600`} />
        </div>
        <TrendingUp className="w-4 h-4 text-gray-400" />
      </div>
      <h3 className="font-heading text-lg font-semibold text-gray-900 mb-2">{label}</h3>
      <p className="font-heading font-bold text-3xl text-gray-900">{value}</p>
      {subValue && <p className="font-body text-sm text-gray-600 mt-1">{subValue}</p>}
    </motion.div>
  );

  const RealtimeEvent = ({ event }) => (
    <div className="flex items-center space-x-3 py-3 border-b border-gray-100 last:border-b-0">
      <div className="flex-shrink-0">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-body text-sm font-medium text-gray-900 truncate">
          {event.page || '/'}
        </p>
        <p className="font-body text-xs text-gray-600">
          {event.city || 'Unknown'}, {event.country || 'Unknown'} • {event.browser || 'Unknown'} • {event.device || 'Unknown'}
        </p>
        {event.loadTime && (
          <p className="font-body text-xs text-gray-500">
            Load time: {(event.loadTime / 1000).toFixed(2)}s
          </p>
        )}
      </div>
      <div className="text-right">
        <p className="font-body text-xs text-gray-500">
          {new Date(event.timestamp).toLocaleTimeString()}
        </p>
        {event.type && event.type !== 'pageView' && (
          <p className="font-body text-xs text-blue-600 capitalize">
            {event.type}
          </p>
        )}
      </div>
    </div>
  );

  if (analyticsData.loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    );
  }

  const contentPerformance = analyticsData.contentPerformance || {
    contentTypes: [],
    totalRequests: 0,
    avgResponseTime: 0,
    cachePerformance: {}
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h2 className="font-heading font-bold text-2xl text-gray-900 mb-2">
            Page View Analytics
          </h2>
          <p className="font-body text-gray-600">
            Website traffic monitoring and performance metrics
          </p>
        </div>
        <div className="flex items-center space-x-4 mt-4 md:mt-0">
          <select 
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="font-body border border-gray-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="1h">Last hour</option>
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
          </select>
          <button
            onClick={loadAnalyticsData}
            className="flex items-center space-x-2 font-body text-sm text-gray-600 hover:text-gray-900"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Data Source Indicator */}
      <div className="mb-4">
        <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
          analyticsData.dataSource === 'cloudfront' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-yellow-100 text-yellow-800'
        }`}>
          <div className={`w-2 h-2 rounded-full mr-2 ${
            analyticsData.dataSource === 'cloudfront' ? 'bg-green-400' : 'bg-yellow-400'
          }`}></div>
          {analyticsData.dataSource === 'cloudfront' ? 'Live Analytics Data' : 'Sample Data (Analytics not active)'}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          icon={Eye}
          label="Page Views"
          value={analyticsData.cloudFrontMetrics?.totalRequests || 0}
          subValue="Total page views"
          color="blue"
        />
        
        <StatsCard
          icon={Users}
          label="Unique Visitors"
          value={Object.values(analyticsData.pageViews || {}).reduce((sum, page) => sum + (page.unique || 0), 0)}
          subValue={`${analyticsData.totalSessions || 0} RUM sessions`}
          color="green"
        />
        
        <StatsCard
          icon={Clock}
          label="Performance Score"
          value={`${(analyticsData.cloudFrontMetrics?.cacheHitRate * 100 || 85).toFixed(1)}%`}
          subValue="Website performance efficiency"
          color="purple"
        />
        
        <StatsCard
          icon={BarChart3}
          label="Error Rate"
          value={`${((analyticsData.cloudFrontMetrics?.errorRate4xx || 0) + (analyticsData.cloudFrontMetrics?.errorRate5xx || 0)).toFixed(2)}%`}
          subValue="4xx + 5xx error rates"
          color="orange"
        />
      </div>

      {/* Website Operational Metrics */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100">
        <h3 className="font-heading font-semibold text-lg text-gray-900 mb-4">Website Operational Metrics</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="font-body text-sm text-gray-600">Total Requests</p>
            <p className="font-heading font-bold text-xl text-gray-900">
              {analyticsData.cloudFrontMetrics?.totalRequests?.toLocaleString() || '0'}
            </p>
          </div>
          
          <div className="text-center">
            <p className="font-body text-sm text-gray-600">Data Transferred</p>
            <p className="font-heading font-bold text-xl text-gray-900">
              {analyticsData.cloudFrontMetrics?.totalBytesDownloaded ? 
                (analyticsData.cloudFrontMetrics.totalBytesDownloaded / 1024 / 1024).toFixed(1) + ' MB' : 
                '0 MB'
              }
            </p>
          </div>
          
          <div className="text-center">
            <p className="font-body text-sm text-gray-600">4xx Error Rate</p>
            <p className="font-heading font-bold text-xl text-gray-900">
              {(analyticsData.cloudFrontMetrics?.errorRate4xx * 100 || 0).toFixed(2)}%
            </p>
          </div>
          
          <div className="text-center">
            <p className="font-body text-sm text-gray-600">5xx Error Rate</p>
            <p className="font-heading font-bold text-xl text-gray-900">
              {(analyticsData.cloudFrontMetrics?.errorRate5xx * 100 || 0).toFixed(2)}%
            </p>
          </div>
        </div>
      </div>

      {/* Page Views Breakdown */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100">
        <h3 className="font-heading font-semibold text-lg text-gray-900 mb-4">Page Views Breakdown</h3>
        
        <div className="space-y-4">
          {Object.entries(analyticsData.pageViews || {}).length > 0 ? (
            Object.entries(analyticsData.pageViews)
              .sort(([,a], [,b]) => (b.total || 0) - (a.total || 0))
              .map(([path, data]) => (
                <div key={path} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-body font-medium text-gray-900">{path === '/' ? 'Home' : path}</h4>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="font-body text-sm text-gray-600">
                        {data.total || 0} views
                      </span>
                      <span className="font-body text-sm text-gray-600">
                        {data.unique || 0} unique
                      </span>
                      {data.avgLoadTime && (
                        <span className="font-body text-sm text-gray-600">
                          {(data.avgLoadTime / 1000).toFixed(2)}s avg
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    {data.bounceRate && (
                      <span className="font-body text-sm text-gray-500">
                        {data.bounceRate.toFixed(1)}% bounce
                      </span>
                    )}
                  </div>
                </div>
              ))
          ) : (
            <p className="font-body text-gray-500 text-center py-8">No page view data available</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Real-time Events */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-semibold text-lg text-gray-900">Real-time Activity</h3>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="font-body text-sm text-gray-600">Live</span>
            </div>
          </div>
          
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {analyticsData.realtime.length > 0 ? (
              analyticsData.realtime.map((event, index) => (
                <RealtimeEvent key={index} event={event} />
              ))
            ) : (
              <p className="font-body text-gray-500 text-center py-8">No recent activity</p>
            )}
          </div>
        </div>

        {/* Content Performance */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100">
          <h3 className="font-heading font-semibold text-lg text-gray-900 mb-4">Content Performance</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-body text-sm font-medium">Total Requests</span>
              <span className="font-body text-sm text-gray-600">{contentPerformance.totalRequests}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="font-body text-sm font-medium">Avg Response Time</span>
              <span className="font-body text-sm text-gray-600">{contentPerformance.avgResponseTime}ms</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="font-body text-sm font-medium">Cache Hit Rate</span>
              <span className="font-body text-sm text-gray-600">{contentPerformance.cachePerformance?.hitRate || '0%'}</span>
            </div>
            
            <div className="pt-4 border-t border-gray-100">
              <h4 className="font-body text-sm font-semibold text-gray-900 mb-3">Content Types</h4>
              <div className="space-y-2">
                {contentPerformance.contentTypes?.slice(0, 5).map((contentType, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="font-body text-xs text-gray-600">{contentType.type}</span>
                    <span className="font-body text-xs font-medium">{contentType.requests} reqs ({contentType.percentage})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Geographic Distribution */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100">
        <h3 className="font-heading font-semibold text-lg text-gray-900 mb-4">Geographic Distribution</h3>
        
        <div className="space-y-4">
          {analyticsData.geographic && analyticsData.geographic.length > 0 ? (
            analyticsData.geographic.slice(0, 10).map((country, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-body font-medium text-gray-900">{country.country}</h4>
                  <span className="font-body text-sm font-medium text-gray-600">{country.views} views</span>
                </div>
                {country.cities && country.cities.length > 0 && (
                  <div className="space-y-1">
                    {country.cities.slice(0, 3).map((city, cityIndex) => (
                      <div key={cityIndex} className="flex items-center justify-between text-sm">
                        <span className="font-body text-gray-600">{city.name}</span>
                        <span className="font-body text-gray-500">{city.views} views</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="font-body text-gray-500 text-center py-8">No geographic data available</p>
          )}
        </div>
      </div>

      {/* Additional Analytics Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100">
          <h3 className="font-heading font-semibold text-lg text-gray-900 mb-4">Device Distribution</h3>
          
          <div className="space-y-3">
            {analyticsData.devices && analyticsData.devices.slice(0, 5).map((device, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="font-body text-sm text-gray-600">{device.device}</span>
                <span className="font-body text-sm font-medium">{device.percentage}%</span>
              </div>
            ))}
            
            {(!analyticsData.devices || analyticsData.devices.length === 0) && (
              <p className="font-body text-gray-500 text-center py-4">No device data available</p>
            )}
          </div>
        </div>

        {/* Browser Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100">
          <h3 className="font-heading font-semibold text-lg text-gray-900 mb-4">Browser Distribution</h3>
          
          <div className="space-y-3">
            {analyticsData.browsers && analyticsData.browsers.slice(0, 5).map((browser, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="font-body text-sm text-gray-600">{browser.browser}</span>
                <span className="font-body text-sm font-medium">{browser.percentage}%</span>
              </div>
            ))}
            
            {(!analyticsData.browsers || analyticsData.browsers.length === 0) && (
              <p className="font-body text-gray-500 text-center py-4">No browser data available</p>
            )}
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100">
        <h3 className="font-heading font-semibold text-lg text-gray-900 mb-4">Performance Metrics</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="font-body text-sm text-gray-600">Avg Load Time</p>
            <p className="font-heading font-bold text-xl text-gray-900">
              {analyticsData.performance?.avgPageLoadTime ? (analyticsData.performance.avgPageLoadTime / 1000).toFixed(2) + 's' : '0.00s'}
            </p>
          </div>
          
          <div className="text-center">
            <p className="font-body text-sm text-gray-600">Error Rate</p>
            <p className="font-heading font-bold text-xl text-gray-900">
              {analyticsData.performance?.errorRate ? analyticsData.performance.errorRate.toFixed(1) + '%' : '0.0%'}
            </p>
          </div>
          
          <div className="text-center">
            <p className="font-body text-sm text-gray-600">Total Sessions</p>
            <p className="font-heading font-bold text-xl text-gray-900">
              {analyticsData.totalSessions || 0}
            </p>
          </div>
          
          <div className="text-center">
            <p className="font-body text-sm text-gray-600">Unique User Agents</p>
            <p className="font-heading font-bold text-xl text-gray-900">
              {analyticsData.userAgents || 0}
            </p>
          </div>
        </div>
        
        {/* Web Vitals */}
        {analyticsData.performance?.webVitals && Object.keys(analyticsData.performance.webVitals).length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-100">
            <h4 className="font-body text-sm font-semibold text-gray-900 mb-3">Web Vitals</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(analyticsData.performance.webVitals).map(([metric, data]) => (
                <div key={metric} className="text-center">
                  <p className="font-body text-xs text-gray-600 uppercase">{metric}</p>
                  <p className="font-heading font-bold text-lg text-gray-900">
                    {typeof data === 'object' ? data.avg : data}
                    {metric === 'CLS' ? '' : 'ms'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Last Updated */}
      {analyticsData.lastUpdated && (
        <div className="text-center">
          <p className="font-body text-xs text-gray-500">
            Last updated: {analyticsData.lastUpdated.toLocaleTimeString()}
          </p>
        </div>
      )}
    </div>
  );
};

export default AnalyticsDashboard;