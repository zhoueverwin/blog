// Simple Analytics Dashboard Component
import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RefreshCw, Eye, Users, Clock, TrendingUp } from 'lucide-react'
import analyticsService from '@/services/analyticsService'

const SimpleAnalyticsDashboard = () => {
  const [analyticsData, setAnalyticsData] = useState({
    pageViews: { total: 0, today: 0, thisWeek: 0, thisMonth: 0 },
    pages: [],
    devices: [],
    browsers: [],
    locations: { countries: [], cities: [], regions: [] },
    timeSeries: [],
    lastUpdated: null
  })
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('24h')

  const loadAnalyticsData = async () => {
    setLoading(true)
    try {
      const data = await analyticsService.getAnalyticsData(timeRange)
      setAnalyticsData(data)
    } catch (error) {
      console.error('Error loading analytics data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnalyticsData()
    // Refresh data every 30 seconds
    const interval = setInterval(loadAnalyticsData, 30000)
    return () => clearInterval(interval)
  }, [timeRange])

  const StatsCard = ({ icon: Icon, label, value, subValue, color = 'blue' }) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
            {subValue && (
              <p className="text-xs text-muted-foreground">{subValue}</p>
            )}
          </div>
          <Icon className={`h-8 w-8 text-${color}-500`} />
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h2>
          <p className="text-muted-foreground">
            Real-time page view analytics and insights
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="1h">Last Hour</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
          <Button onClick={loadAnalyticsData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          icon={Eye}
          label="Total Page Views"
          value={analyticsData.pageViews.total.toLocaleString()}
          subValue="All time"
          color="blue"
        />
        <StatsCard
          icon={TrendingUp}
          label="Today"
          value={analyticsData.pageViews.today.toLocaleString()}
          subValue="Last 24 hours"
          color="green"
        />
        <StatsCard
          icon={Users}
          label="This Week"
          value={analyticsData.pageViews.thisWeek.toLocaleString()}
          subValue="Last 7 days"
          color="purple"
        />
        <StatsCard
          icon={Clock}
          label="This Month"
          value={analyticsData.pageViews.thisMonth.toLocaleString()}
          subValue="Last 30 days"
          color="orange"
        />
      </div>

      {/* Top Pages */}
      <Card>
        <CardHeader>
          <CardTitle>Top Pages</CardTitle>
        </CardHeader>
        <CardContent>
          {analyticsData.pages.length > 0 ? (
            <div className="space-y-2">
              {analyticsData.pages.slice(0, 10).map((page, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">{index + 1}</Badge>
                    <span className="font-mono text-sm">{page.pathname}</span>
                  </div>
                  <Badge variant="outline">{page.views} views</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">
              No page view data available
            </p>
          )}
        </CardContent>
      </Card>

      {/* Device & Browser Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Devices</CardTitle>
          </CardHeader>
          <CardContent>
            {analyticsData.devices.length > 0 ? (
              <div className="space-y-2">
                {analyticsData.devices.map((device, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm">{device.name}</span>
                    <Badge variant="outline">{device.count}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No device data available
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Browsers</CardTitle>
          </CardHeader>
          <CardContent>
            {analyticsData.browsers.length > 0 ? (
              <div className="space-y-2">
                {analyticsData.browsers.map((browser, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm">{browser.name}</span>
                    <Badge variant="outline">{browser.count}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No browser data available
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Location Analytics */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Countries</CardTitle>
          </CardHeader>
          <CardContent>
            {analyticsData.locations.countries.length > 0 ? (
              <div className="space-y-2">
                {analyticsData.locations.countries.map((country, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm">{country.name}</span>
                    <Badge variant="outline">{country.count}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No location data available
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cities</CardTitle>
          </CardHeader>
          <CardContent>
            {analyticsData.locations.cities.length > 0 ? (
              <div className="space-y-2">
                {analyticsData.locations.cities.map((city, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm">{city.name}</span>
                    <Badge variant="outline">{city.count}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No city data available
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Regions</CardTitle>
          </CardHeader>
          <CardContent>
            {analyticsData.locations.regions.length > 0 ? (
              <div className="space-y-2">
                {analyticsData.locations.regions.map((region, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm">{region.name}</span>
                    <Badge variant="outline">{region.count}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No region data available
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Last Updated */}
      {analyticsData.lastUpdated && (
        <div className="text-center text-sm text-muted-foreground">
          Last updated: {new Date(analyticsData.lastUpdated).toLocaleString()}
        </div>
      )}
    </div>
  )
}

export default SimpleAnalyticsDashboard
