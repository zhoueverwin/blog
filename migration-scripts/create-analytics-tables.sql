-- Analytics Tables for Page View Monitoring
-- Run this in your Supabase SQL editor

-- Page views table to store aggregated analytics data
CREATE TABLE IF NOT EXISTS analytics_page_views (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    date DATE NOT NULL,
    page_path TEXT NOT NULL,
    view_count INTEGER DEFAULT 0,
    unique_visitors INTEGER DEFAULT 0,
    avg_duration FLOAT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(date, page_path)
);

-- Real-time page views for current day
CREATE TABLE IF NOT EXISTS analytics_realtime_views (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    page_path TEXT NOT NULL,
    country_code TEXT,
    city TEXT,
    browser TEXT,
    device_type TEXT,
    referrer TEXT
);

-- Geographic data aggregation
CREATE TABLE IF NOT EXISTS analytics_geographic (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    date DATE NOT NULL,
    country_code TEXT NOT NULL,
    country_name TEXT,
    city TEXT,
    view_count INTEGER DEFAULT 0,
    UNIQUE(date, country_code, city)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_analytics_page_views_date ON analytics_page_views(date);
CREATE INDEX IF NOT EXISTS idx_analytics_page_views_path ON analytics_page_views(page_path);
CREATE INDEX IF NOT EXISTS idx_analytics_realtime_timestamp ON analytics_realtime_views(timestamp);
CREATE INDEX IF NOT EXISTS idx_analytics_geographic_date ON analytics_geographic(date);

-- Enable realtime for the realtime views table
ALTER PUBLICATION supabase_realtime ADD TABLE analytics_realtime_views;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for analytics_page_views
CREATE OR REPLACE TRIGGER update_analytics_page_views_updated_at
    BEFORE UPDATE ON analytics_page_views
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Sample data for testing
INSERT INTO analytics_page_views (date, page_path, view_count, unique_visitors, avg_duration)
VALUES 
    (CURRENT_DATE, '/', 150, 120, 45.2),
    (CURRENT_DATE, '/login', 45, 35, 12.8),
    (CURRENT_DATE, '/blog', 89, 67, 78.3),
    (CURRENT_DATE - INTERVAL '1 day', '/', 132, 98, 42.1),
    (CURRENT_DATE - INTERVAL '1 day', '/login', 38, 30, 11.5)
ON CONFLICT (date, page_path) DO NOTHING;