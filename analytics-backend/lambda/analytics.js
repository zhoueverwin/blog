// AWS Lambda function for analytics data collection
const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient();

const TABLE_NAME = process.env.ANALYTICS_TABLE_NAME || 'ink-insight-analytics';

// CORS headers
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
};

exports.handler = async (event) => {
    console.log('Analytics Lambda triggered:', JSON.stringify(event, null, 2));

    // Handle CORS preflight
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: corsHeaders,
            body: JSON.stringify({ message: 'CORS preflight successful' })
        };
    }

    try {
        if (event.httpMethod === 'POST') {
            return await handleAnalyticsEvent(event);
        } else if (event.httpMethod === 'GET') {
            return await handleAnalyticsQuery(event);
        } else {
            return {
                statusCode: 405,
                headers: corsHeaders,
                body: JSON.stringify({ error: 'Method not allowed' })
            };
        }
    } catch (error) {
        console.error('Error processing analytics request:', error);
        return {
            statusCode: 500,
            headers: corsHeaders,
            body: JSON.stringify({ error: 'Internal server error' })
        };
    }
};

// Handle analytics event tracking (POST)
async function handleAnalyticsEvent(event) {
    const body = JSON.parse(event.body);
    const timestamp = new Date().toISOString();
    const date = timestamp.split('T')[0]; // YYYY-MM-DD format

    // Create analytics record
    const analyticsRecord = {
        pk: `EVENT#${timestamp}`,
        sk: `EVENT#${body.event}#${timestamp}`,
        gsi1pk: `DATE#${date}`,
        gsi1sk: `EVENT#${body.event}#${timestamp}`,
        gsi2pk: `PAGE#${body.pathname || 'unknown'}`,
        gsi2sk: `EVENT#${timestamp}`,
        gsi3pk: `COUNTRY#${body.location?.country || 'Unknown'}`,
        gsi3sk: `EVENT#${timestamp}`,
        event: body.event,
        timestamp: timestamp,
        date: date,
        url: body.url,
        pathname: body.pathname,
        search: body.search,
        referrer: body.referrer,
        userAgent: body.userAgent,
        screen: body.screen,
        viewport: body.viewport,
        sessionId: body.sessionId,
        userId: body.userId,
        location: body.location || {},
        ttl: Math.floor(Date.now() / 1000) + (365 * 24 * 60 * 60) // 1 year TTL
    };

    // Store in DynamoDB
    await dynamodb.put({
        TableName: TABLE_NAME,
        Item: analyticsRecord
    }).promise();

    console.log('Analytics event stored:', analyticsRecord);

    return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ 
            success: true, 
            message: 'Analytics event recorded',
            eventId: analyticsRecord.pk
        })
    };
}

// Handle analytics data query (GET)
async function handleAnalyticsQuery(event) {
    const timeRange = event.queryStringParameters?.timeRange || '24h';
    const endTime = new Date();
    const startTime = getStartTime(timeRange, endTime);

    console.log(`Querying analytics data from ${startTime} to ${endTime}`);

    // Query page views by date range
    const pageViews = await getPageViewsByDateRange(startTime, endTime);
    
    // Query top pages
    const topPages = await getTopPages(startTime, endTime);
    
    // Query device data
    const devices = await getDeviceData(startTime, endTime);
    
    // Query browser data
    const browsers = await getBrowserData(startTime, endTime);
    
    // Query time series data
    const timeSeries = await getTimeSeriesData(startTime, endTime);
    
    // Query location data
    const locations = await getLocationData(startTime, endTime);

    const analyticsData = {
        pageViews: {
            total: pageViews.total,
            today: pageViews.today,
            thisWeek: pageViews.thisWeek,
            thisMonth: pageViews.thisMonth
        },
        pages: topPages,
        devices: devices,
        browsers: browsers,
        locations: locations,
        timeSeries: timeSeries,
        lastUpdated: new Date().toISOString()
    };

    return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(analyticsData)
    };
}

// Helper function to get start time based on range
function getStartTime(timeRange, endTime) {
    const now = new Date(endTime);
    
    switch (timeRange) {
        case '1h':
            return new Date(now.getTime() - 60 * 60 * 1000);
        case '24h':
            return new Date(now.getTime() - 24 * 60 * 60 * 1000);
        case '7d':
            return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        case '30d':
            return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        default:
            return new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }
}

// Get page views by date range
async function getPageViewsByDateRange(startTime, endTime) {
    const startDate = startTime.toISOString().split('T')[0];
    const endDate = endTime.toISOString().split('T')[0];
    
    const today = new Date().toISOString().split('T')[0];
    const thisWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const thisMonth = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Query for total page views in range
    const totalResult = await dynamodb.query({
        TableName: TABLE_NAME,
        IndexName: 'GSI1',
        KeyConditionExpression: 'gsi1pk = :pk AND gsi1sk BETWEEN :start AND :end',
        FilterExpression: 'event = :event',
        ExpressionAttributeValues: {
            ':pk': `DATE#${startDate}`,
            ':start': `EVENT#page_view#${startTime.toISOString()}`,
            ':end': `EVENT#page_view#${endTime.toISOString()}`,
            ':event': 'page_view'
        }
    }).promise();

    // Get today's count
    const todayResult = await dynamodb.query({
        TableName: TABLE_NAME,
        IndexName: 'GSI1',
        KeyConditionExpression: 'gsi1pk = :pk',
        FilterExpression: 'event = :event',
        ExpressionAttributeValues: {
            ':pk': `DATE#${today}`,
            ':event': 'page_view'
        }
    }).promise();

    // For date ranges spanning multiple days, we need to query each day individually
    // This is a simplified approach - in production you'd use a more efficient method
    let totalCount = totalResult.Items?.length || 0;
    
    // If the range spans multiple days, query each day
    if (startDate !== endDate) {
        const days = Math.ceil((endTime - startTime) / (24 * 60 * 60 * 1000));
        if (days > 1) {
            // Query each day in the range
            const datePromises = [];
            const currentDate = new Date(startTime);
            
            while (currentDate <= endTime) {
                const dateStr = currentDate.toISOString().split('T')[0];
                if (dateStr !== startDate) { // Skip the first day we already queried
                    datePromises.push(
                        dynamodb.query({
                            TableName: TABLE_NAME,
                            IndexName: 'GSI1',
                            KeyConditionExpression: 'gsi1pk = :pk',
                            FilterExpression: 'event = :event',
                            ExpressionAttributeValues: {
                                ':pk': `DATE#${dateStr}`,
                                ':event': 'page_view'
                            }
                        }).promise()
                    );
                }
                currentDate.setDate(currentDate.getDate() + 1);
            }
            
            const dateResults = await Promise.all(datePromises);
            dateResults.forEach(result => {
                totalCount += result.Items?.length || 0;
            });
        }
    }
    
    return {
        total: totalCount,
        today: todayResult.Items?.length || 0,
        thisWeek: 0, // Will be calculated based on time range
        thisMonth: 0  // Will be calculated based on time range
    };
}

// Get top pages
async function getTopPages(startTime, endTime) {
    // For proper aggregation, we'd need a different data model or use a stream processor
    // This simplified version queries by date and aggregates manually
    const pageCounts = {};
    const currentDate = new Date(startTime);
    
    while (currentDate <= endTime) {
        const dateStr = currentDate.toISOString().split('T')[0];
        
        // Query events for this date
        const result = await dynamodb.query({
            TableName: TABLE_NAME,
            IndexName: 'GSI1',
            KeyConditionExpression: 'gsi1pk = :pk',
            FilterExpression: 'event = :event',
            ExpressionAttributeValues: {
                ':pk': `DATE#${dateStr}`,
                ':event': 'page_view'
            }
        }).promise();
        
        // Aggregate page views
        result.Items?.forEach(item => {
            const pathname = item.pathname || 'unknown';
            pageCounts[pathname] = (pageCounts[pathname] || 0) + 1;
        });
        
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return Object.entries(pageCounts)
        .map(([pathname, views]) => ({ pathname, views }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 10);
}

// Get device data
async function getDeviceData(startTime, endTime) {
    const deviceCounts = {};
    const currentDate = new Date(startTime);
    
    while (currentDate <= endTime) {
        const dateStr = currentDate.toISOString().split('T')[0];
        
        // Query events for this date
        const result = await dynamodb.query({
            TableName: TABLE_NAME,
            IndexName: 'GSI1',
            KeyConditionExpression: 'gsi1pk = :pk',
            FilterExpression: 'event = :event',
            ExpressionAttributeValues: {
                ':pk': `DATE#${dateStr}`,
                ':event': 'page_view'
            }
        }).promise();
        
        // Simple device detection based on screen size
        result.Items?.forEach(item => {
            const screen = item.screen || {};
            let deviceType = 'desktop';
            
            if (screen.width && screen.width < 768) {
                deviceType = 'mobile';
            } else if (screen.width && screen.width < 1024) {
                deviceType = 'tablet';
            }
            
            deviceCounts[deviceType] = (deviceCounts[deviceType] || 0) + 1;
        });
        
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return Object.entries(deviceCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);
}

// Get browser data
async function getBrowserData(startTime, endTime) {
    const browserCounts = {};
    const currentDate = new Date(startTime);
    
    while (currentDate <= endTime) {
        const dateStr = currentDate.toISOString().split('T')[0];
        
        // Query events for this date
        const result = await dynamodb.query({
            TableName: TABLE_NAME,
            IndexName: 'GSI1',
            KeyConditionExpression: 'gsi1pk = :pk',
            FilterExpression: 'event = :event',
            ExpressionAttributeValues: {
                ':pk': `DATE#${dateStr}`,
                ':event': 'page_view'
            }
        }).promise();
        
        // Simple browser detection
        result.Items?.forEach(item => {
            const userAgent = item.userAgent || '';
            let browser = 'unknown';
            
            if (userAgent.includes('Chrome')) browser = 'Chrome';
            else if (userAgent.includes('Firefox')) browser = 'Firefox';
            else if (userAgent.includes('Safari')) browser = 'Safari';
            else if (userAgent.includes('Edge')) browser = 'Edge';
            
            browserCounts[browser] = (browserCounts[browser] || 0) + 1;
        });
        
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return Object.entries(browserCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);
}

// Get time series data
async function getTimeSeriesData(startTime, endTime) {
    const hourlyCounts = {};
    const currentDate = new Date(startTime);
    
    while (currentDate <= endTime) {
        const dateStr = currentDate.toISOString().split('T')[0];
        
        // Query events for this date
        const result = await dynamodb.query({
            TableName: TABLE_NAME,
            IndexName: 'GSI1',
            KeyConditionExpression: 'gsi1pk = :pk',
            FilterExpression: 'event = :event',
            ExpressionAttributeValues: {
                ':pk': `DATE#${dateStr}`,
                ':event': 'page_view'
            }
        }).promise();
        
        // Group by hour
        result.Items?.forEach(item => {
            const hour = new Date(item.timestamp).toISOString().substring(0, 13) + ':00:00Z';
            hourlyCounts[hour] = (hourlyCounts[hour] || 0) + 1;
        });
        
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return Object.entries(hourlyCounts)
        .map(([time, count]) => ({ time, count }))
        .sort((a, b) => new Date(a.time) - new Date(b.time));
}

// Get location data
async function getLocationData(startTime, endTime) {
    const countryCounts = {};
    const cityCounts = {};
    const regionCounts = {};
    const currentDate = new Date(startTime);
    
    while (currentDate <= endTime) {
        const dateStr = currentDate.toISOString().split('T')[0];
        
        // Query events for this date
        const result = await dynamodb.query({
            TableName: TABLE_NAME,
            IndexName: 'GSI1',
            KeyConditionExpression: 'gsi1pk = :pk',
            FilterExpression: 'event = :event',
            ExpressionAttributeValues: {
                ':pk': `DATE#${dateStr}`,
                ':event': 'page_view'
            }
        }).promise();
        
        // Group by country, city, and region
        result.Items?.forEach(item => {
            const location = item.location || {};
            const country = location.country || 'Unknown';
            const city = location.city || 'Unknown';
            const region = location.region || 'Unknown';

            countryCounts[country] = (countryCounts[country] || 0) + 1;
            cityCounts[city] = (cityCounts[city] || 0) + 1;
            regionCounts[region] = (regionCounts[region] || 0) + 1;
        });
        
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return {
        countries: Object.entries(countryCounts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10),
        cities: Object.entries(cityCounts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10),
        regions: Object.entries(regionCounts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10)
    };
}
