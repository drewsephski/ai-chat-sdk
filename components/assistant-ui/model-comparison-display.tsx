"use client";

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RefreshCw, TrendingUp, Clock, CheckCircle } from 'lucide-react';

interface ModelStats {
  modelId: string;
  totalRequests: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  successRate: number;
}

interface TimingEntry {
  modelId: string;
  responseTime: number;
  messageLength: number;
  success: boolean;
  timestamp?: string;
}

interface TimingData {
  stats: ModelStats[];
  recentEntries: TimingEntry[];
  timeRangeMinutes: number;
  totalEntries: number;
  generatedAt: string;
}

export function ModelComparisonDisplay() {
  const [timingData, setTimingData] = useState<TimingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState('60');
  const [showTimeRangeMenu, setShowTimeRangeMenu] = useState(false);

  const fetchTimingData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/timing?timeRange=${timeRange}`);
      if (response.ok) {
        const data = await response.json();
        setTimingData(data);
      } else {
        console.error('Failed to fetch timing data:', response.statusText);
        setTimingData(null);
      }
    } catch (error) {
      console.error('Error fetching timing data:', error);
      setTimingData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimingData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchTimingData, 30000);
    return () => clearInterval(interval);
  }, [timeRange, fetchTimingData]);

  const formatModelName = (modelId: string) => {
    return modelId.split(':')[0].replace(/[-/]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatResponseTime = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const timeRangeOptions = [
    { value: '15', label: '15 min' },
    { value: '60', label: '1 hour' },
    { value: '360', label: '6 hours' },
    { value: '1440', label: '24 hours' },
  ];

  if (loading && !timingData) {
    return (
      <div className="border rounded-lg p-8 bg-background">
        <div className="flex items-center justify-center">
          <RefreshCw className="h-6 w-6 animate-spin mr-2" />
          Loading timing data...
        </div>
      </div>
    );
  }

  if (!timingData || !timingData.stats || timingData.stats.length === 0) {
    return (
      <div className="border rounded-lg p-8 bg-background">
        <div className="text-center">
          <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No timing data available yet. Start chatting with models to see performance comparisons.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="border rounded-lg p-6 bg-background">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            <h2 className="text-xl font-semibold">Model Performance Comparison</h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowTimeRangeMenu(!showTimeRangeMenu)}
                className="w-32 justify-between"
              >
                {timeRangeOptions.find(opt => opt.value === timeRange)?.label}
                <span className="ml-2">▼</span>
              </Button>
              {showTimeRangeMenu && (
                <div className="absolute right-0 mt-1 w-32 bg-popover border rounded-md shadow-lg z-10">
                  {timeRangeOptions.map((option) => (
                    <button
                      key={option.value}
                      className="block w-full px-3 py-2 text-left hover:bg-accent hover:text-accent-foreground"
                      onClick={() => {
                        setTimeRange(option.value);
                        setShowTimeRangeMenu(false);
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={fetchTimingData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Last {timingData.timeRangeMinutes || 60} minutes • {timingData.totalEntries || 0} total requests
        </p>
      </div>

      <div className="space-y-4">
        {timingData.stats && timingData.stats.map((stat, index) => (
          <div key={stat.modelId} className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Badge variant={index === 0 ? "default" : "secondary"}>
                  #{index + 1}
                </Badge>
                <h3 className="font-medium">{formatModelName(stat.modelId)}</h3>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={stat.successRate >= 90 ? "default" : stat.successRate >= 70 ? "secondary" : "destructive"}>
                  <CheckCircle className="h-3 w-3 mr-1" />
                  {stat.successRate.toFixed(1)}%
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Avg Response Time</p>
                <p className="font-mono text-lg">{formatResponseTime(stat.averageResponseTime)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Fastest</p>
                <p className="font-mono">{formatResponseTime(stat.minResponseTime)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Slowest</p>
                <p className="font-mono">{formatResponseTime(stat.maxResponseTime)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Requests</p>
                <p className="font-mono">{stat.totalRequests}</p>
              </div>
            </div>

            {/* Simple progress bar showing relative performance */}
            <div className="mt-3">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>Performance Rank</span>
                <span>Faster ← → Slower</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.max(10, 100 - (index / ((timingData.stats?.length || 1) - 1)) * 90)}%`
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t">
        <h4 className="font-medium mb-2">Recent Activity</h4>
        <div className="max-h-32 overflow-y-auto">
          <div className="space-y-1 text-xs">
            {timingData.recentEntries && timingData.recentEntries.slice(-10).reverse().map((entry, index) => (
              <div key={index} className="flex justify-between items-center py-1">
                <span className="font-mono text-muted-foreground">
                  {formatModelName(entry.modelId)}
                </span>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${entry.success ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="font-mono">{formatResponseTime(entry.responseTime)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
