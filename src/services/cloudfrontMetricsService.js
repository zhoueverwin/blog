// CloudFront Metrics Service - Direct CloudFront distribution metrics
import { CloudWatchClient, GetMetricDataCommand } from '@aws-sdk/client-cloudwatch';

class CloudFrontMetricsService {
  
  static DISTRIBUTION_ID = 'E1N3PC6XPYD02W';
  static REGION = 'us-east-1';
  
  static cloudWatchClient = new CloudWatchClient({ 
    region: this.REGION,
  });

  // Get CloudFront distribution metrics
  static async getCloudFrontMetrics(timeRange = '24h') {
    try {
      console.log('📊 Fetching CloudFront distribution metrics...');
      
      const endTime = new Date();
      const startTime = this.getStartTimeForRange(timeRange, endTime);
      
      const command = new GetMetricDataCommand({
        MetricDataQueries: [
          {
            Id: 'requests',
            MetricStat: {
              Metric: {
                Namespace: 'AWS/CloudFront',
                MetricName: 'Requests',
                Dimensions: [
                  {
                    Name: 'DistributionId',
                    Value: this.DISTRIBUTION_ID
                  },
                  {
                    Name: 'Region',
                    Value: 'Global'
                  }
                ]
              },
              Period: 300, // 5 minutes
              Stat: 'Sum'
            },
            ReturnData: true
          },
          {
            Id: 'bytes_downloaded',
            MetricStat: {
              Metric: {
                Namespace: 'AWS/CloudFront',
                MetricName: 'BytesDownloaded',
                Dimensions: [
                  {
                    Name: 'DistributionId',
                    Value: this.DISTRIBUTION_ID
                  },
                  {
                    Name: 'Region',
                    Value: 'Global'
                  }
                ]
              },
              Period: 300,
              Stat: 'Sum'
            },
            ReturnData: true
          },
          {
            Id: 'error_rate_4xx',
            MetricStat: {
              Metric: {
                Namespace: 'AWS/CloudFront',
                MetricName: '4xxErrorRate',
                Dimensions: [
                  {
                    Name: 'DistributionId',
                    Value: this.DISTRIBUTION_ID
                  },
                  {
                    Name: 'Region',
                    Value: 'Global'
                  }
                ]
              },
              Period: 300,
              Stat: 'Average'
            },
            ReturnData: true
          },
          {
            Id: 'error_rate_5xx',
            MetricStat: {
              Metric: {
                Namespace: 'AWS/CloudFront',
                MetricName: '5xxErrorRate',
                Dimensions: [
                  {
                    Name: 'DistributionId',
                    Value: this.DISTRIBUTION_ID
                  },
                  {
                    Name: 'Region',
                    Value: 'Global'
                  }
                ]
              },
              Period: 300,
              Stat: 'Average'
            },
              ReturnData: true
          },
          {
            Id: 'cache_hit_rate',
            MetricStat: {
              Metric: {
                Namespace: 'AWS/CloudFront',
                MetricName: 'CacheHitRate',
                Dimensions: [
                  {
                    Name: 'DistributionId',
                    Value: this.DISTRIBUTION_ID
                  },
                  {
                    Name: 'Region',
                    Value: 'Global'
                  }
                ]
              },
              Period: 300,
              Stat: 'Average'
            },
            ReturnData: true
          }
        ],
        StartTime: startTime,
        EndTime: endTime
      });

      const response = await this.cloudWatchClient.send(command);
      
      // Process the metrics data
      const metrics = this.processMetricsData(response.MetricDataResults);
      
      return {
        success: true,
        data: metrics,
        timeframe: timeRange,
        timestamp: new Date().toISOString(),
        source: 'cloudfront'
      };

    } catch (error) {
      console.error('❌ Error fetching CloudFront metrics:', error);
      
      return {
        success: false,
        error: error.message,
        data: this.getFallbackData(),
        fallback: true,
        source: 'cloudfront'
      };
    }
  }

  // Process CloudWatch metrics data
  static processMetricsData(metricDataResults) {
    const metrics = {
      totalRequests: 0,
      totalBytesDownloaded: 0,
      errorRate4xx: 0,
      errorRate5xx: 0,
      cacheHitRate: 0,
      timeSeries: {
        requests: [],
        bytesDownloaded: [],
        errorRates: []
      }
    };

    metricDataResults.forEach(result => {
      if (result.Values && result.Values.length > 0) {
        const total = result.Values.reduce((sum, value) => sum + value, 0);
        const average = total / result.Values.length;
        
        switch (result.Id) {
          case 'requests':
            metrics.totalRequests = Math.round(total);
            metrics.timeSeries.requests = result.Timestamps.map((timestamp, index) => ({
              timestamp: timestamp,
              value: result.Values[index]
            }));
            break;
          case 'bytes_downloaded':
            metrics.totalBytesDownloaded = Math.round(total);
            metrics.timeSeries.bytesDownloaded = result.Timestamps.map((timestamp, index) => ({
              timestamp: timestamp,
              value: result.Values[index]
            }));
            break;
          case 'error_rate_4xx':
            metrics.errorRate4xx = average;
            break;
          case 'error_rate_5xx':
            metrics.errorRate5xx = average;
            break;
          case 'cache_hit_rate':
            metrics.cacheHitRate = average;
            break;
        }
      }
    });

    return metrics;
  }

  static getStartTimeForRange(timeRange, endTime) {
    const startTime = new Date(endTime);
    switch (timeRange) {
      case '1h':
        startTime.setHours(startTime.getHours() - 1);
        break;
      case '24h':
        startTime.setDate(startTime.getDate() - 1);
        break;
      case '7d':
        startTime.setDate(startTime.getDate() - 7);
        break;
      default:
        startTime.setDate(startTime.getDate() - 1);
    }
    return startTime;
  }

  static getFallbackData() {
    return {
      totalRequests: 0,
      totalBytesDownloaded: 0,
      errorRate4xx: 0,
      errorRate5xx: 0,
      cacheHitRate: 0,
      timeSeries: {
        requests: [],
        bytesDownloaded: [],
        errorRates: []
      }
    };
  }

  // Get page views (requests) for different time ranges
  static async getPageViews(timeRange = '24h') {
    const result = await this.getCloudFrontMetrics(timeRange);
    return {
      success: result.success,
      data: {
        total: result.data.totalRequests,
        timeRange: timeRange
      }
    };
  }

  // Get performance metrics
  static async getPerformanceMetrics() {
    const result = await this.getCloudFrontMetrics('24h');
    return {
      success: result.success,
      data: {
        totalRequests: result.data.totalRequests,
        errorRate4xx: result.data.errorRate4xx,
        errorRate5xx: result.data.errorRate5xx,
        cacheHitRate: result.data.cacheHitRate,
        totalBytesDownloaded: result.data.totalBytesDownloaded
      }
    };
  }

  // Get geographic data (this would need CloudFront real-time logs)
  static async getGeographicData() {
    // CloudFront metrics don't include geographic data directly
    // This would require CloudFront real-time logs or CloudWatch RUM
    return {
      success: true,
      data: [],
      note: 'Geographic data requires CloudFront real-time logs or CloudWatch RUM'
    };
  }

  // Get real-time views (this would need CloudFront real-time logs)
  static async getRealtimeViews(limit = 10) {
    // CloudFront metrics don't include real-time individual requests
    // This would require CloudFront real-time logs or CloudWatch RUM
    return {
      success: true,
      data: [],
      note: 'Real-time views require CloudFront real-time logs or CloudWatch RUM'
    };
  }
}

export default CloudFrontMetricsService;
