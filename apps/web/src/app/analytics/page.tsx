'use client'

import { useState, useEffect } from 'react'
import { Calendar, Download, Settings, TrendingUp, TrendingDown, BarChart3, PieChart, Activity, Users, Target, Zap, Brain, ArrowUpRight, ArrowDownRight, Grip, X, Plus, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'

interface Metric {
  id: string
  name: string
  value: number
  date: string
  change: number
  category: string
}

interface Insight {
  id: string
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
  type: 'opportunity' | 'warning' | 'success'
}

interface Widget {
  id: string
  type: 'chart' | 'stat' | 'table'
  title: string
  size: 'small' | 'medium' | 'large'
  position: { x: number; y: number; w: number; h: number }
  config?: any
}

const mockMetrics: Metric[] = [
  { id: '1', name: 'Total Rankings', value: 1247, date: '2024-01-15', change: 12.5, category: 'rankings' },
  { id: '2', name: 'Average Position', value: 8.3, date: '2024-01-15', change: -2.1, category: 'rankings' },
  { id: '3', name: 'Click-through Rate', value: 3.7, date: '2024-01-15', change: 5.2, category: 'performance' },
  { id: '4', name: 'Organic Traffic', value: 45672, date: '2024-01-15', change: 18.9, category: 'traffic' },
  { id: '5', name: 'Impressions', value: 1234567, date: '2024-01-15', change: 8.4, category: 'visibility' },
  { id: '6', name: 'Keywords Tracked', value: 892, date: '2024-01-15', change: 3.2, category: 'keywords' },
  { id: '7', name: 'Top 10 Keywords', value: 234, date: '2024-01-15', change: 15.7, category: 'rankings' },
  { id: '8', name: 'Featured Snippets', value: 28, date: '2024-01-15', change: 7.1, category: 'features' }
]

const mockInsights: Insight[] = [
  {
    id: '1',
    title: 'Seasonal Traffic Opportunity',
    description: 'Your rankings for "winter gear" keywords are improving. Consider increasing content production for seasonal terms to capture 23% more traffic.',
    impact: 'high',
    type: 'opportunity'
  },
  {
    id: '2',
    title: 'Mobile Performance Warning',
    description: 'Mobile rankings have decreased by 15% over the past month. Core Web Vitals optimization may be needed for mobile experience.',
    impact: 'high',
    type: 'warning'
  },
  {
    id: '3',
    title: 'Content Gap Identified',
    description: 'Competitors are ranking for 47 keywords you\'re not targeting. These represent potential monthly traffic of 12,000 visits.',
    impact: 'medium',
    type: 'opportunity'
  },
  {
    id: '4',
    title: 'Featured Snippet Success',
    description: 'You\'ve gained 12 new featured snippets this month, resulting in a 34% increase in click-through rates for those keywords.',
    impact: 'medium',
    type: 'success'
  },
  {
    id: '5',
    title: 'Local SEO Improvement',
    description: 'Local search visibility has improved by 28%. Consider expanding local content strategy to neighboring markets.',
    impact: 'low',
    type: 'success'
  }
]

const trendData = [
  { date: '2024-01-01', rankings: 1180, traffic: 42000, ctr: 3.2 },
  { date: '2024-01-02', rankings: 1195, traffic: 43500, ctr: 3.4 },
  { date: '2024-01-03', rankings: 1205, traffic: 44200, ctr: 3.5 },
  { date: '2024-01-04', rankings: 1220, traffic: 45100, ctr: 3.6 },
  { date: '2024-01-05', rankings: 1235, traffic: 46800, ctr: 3.8 },
  { date: '2024-01-06', rankings: 1240, traffic: 47500, ctr: 3.7 },
  { date: '2024-01-07', rankings: 1247, traffic: 48200, ctr: 3.9 }
]

const distributionData = [
  { name: 'Position 1-3', value: 145, color: '#10b981' },
  { name: 'Position 4-10', value: 298, color: '#3b82f6' },
  { name: 'Position 11-20', value: 234, color: '#f59e0b' },
  { name: 'Position 21-50', value: 312, color: '#ef4444' },
  { name: 'Position 51+', value: 258, color: '#6b7280' }
]

const timeRangePresets = [
  { label: '7 days', value: '7d' },
  { label: '30 days', value: '30d' },
  { label: '90 days', value: '90d' },
  { label: '1 year', value: '1y' }
]

const metricCategories = [
  { id: 'rankings', label: 'Rankings', icon: TrendingUp },
  { id: 'traffic', label: 'Traffic', icon: Users },
  { id: 'performance', label: 'Performance', icon: Activity },
  { id: 'visibility', label: 'Visibility', icon: Target }
]

export default function AnalyticsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d')
  const [selectedMetrics, setSelectedMetrics] = useState(['rankings', 'traffic', 'performance'])
  const [customizeMode, setCustomizeMode] = useState(false)
  const [widgets, setWidgets] = useState<Widget[]>([
    {
      id: 'trend-chart',
      type: 'chart',
      title: 'Performance Trends',
      size: 'large',
      position: { x: 0, y: 0, w: 8, h: 2 }
    },
    {
      id: 'distribution',
      type: 'chart',
      title: 'Ranking Distribution',
      size: 'medium',
      position: { x: 8, y: 0, w: 4, h: 2 }
    },
    {
      id: 'key-metrics',
      type: 'stat',
      title: 'Key Metrics',
      size: 'large',
      position: { x: 0, y: 2, w: 12, h: 1 }
    }
  ])

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1500)
    return () => clearTimeout(timer)
  }, [])

  const handleTimeRangeChange = (range: string) => {
    setSelectedTimeRange(range)
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      toast.success(`Updated analytics for ${timeRangePresets.find(p => p.value === range)?.label}`)
    }, 800)
  }

  const toggleMetric = (metricId: string) => {
    setSelectedMetrics(prev =>
      prev.includes(metricId)
        ? prev.filter(m => m !== metricId)
        : [...prev, metricId]
    )
  }

  const exportData = (format: 'csv' | 'pdf' | 'excel') => {
    toast.success(`Exporting analytics data as ${format.toUpperCase()}...`)
    setTimeout(() => {
      toast.success(`Analytics data exported successfully as ${format.toUpperCase()}`)
    }, 2000)
  }

  const refreshData = () => {
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      toast.success('Analytics data refreshed successfully')
    }, 1000)
  }

  const filteredMetrics = mockMetrics.filter(metric =>
    selectedMetrics.includes(metric.category)
  )

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <div className="h-8 bg-gray-200 rounded animate-pulse mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3 animate-pulse"></div>
          </div>
          
          <div className="flex flex-col lg:flex-row gap-6 mb-8">
            <div className="flex-1">
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="h-10 bg-gray-200 rounded animate-pulse w-48"></div>
                <div className="h-10 bg-gray-200 rounded animate-pulse w-64"></div>
                <div className="h-10 bg-gray-200 rounded animate-pulse w-32"></div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white p-6 rounded-lg border">
                <div className="h-4 bg-gray-200 rounded animate-pulse mb-4"></div>
                <div className="h-8 bg-gray-200 rounded animate-pulse mb-2"></div>
                <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2"></div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-white p-6 rounded-lg border">
                <div className="h-6 bg-gray-200 rounded animate-pulse mb-6"></div>
                <div className="h-64 bg-gray-200 rounded animate-pulse"></div>
              </div>
            </div>
            <div>
              <div className="bg-white p-6 rounded-lg border">
                <div className="h-6 bg-gray-200 rounded animate-pulse mb-6"></div>
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="border-b pb-4">
                      <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics</h1>
            <p className="text-gray-600">Advanced analytics and insights across all projects and metrics</p>
          </div>
          <div className="flex gap-2 mt-4 sm:mt-0">
            <button
              onClick={refreshData}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCustomizeMode(!customizeMode)}
              className={`p-2 rounded-lg transition-colors ${
                customizeMode
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
              title="Customize Dashboard"
            >
              <Settings className="w-5 h-5" />
            </button>
            <div className="relative group">
              <button className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg text-gray-700 hover:bg-gray-50">
                <Download className="w-4 h-4" />
                Export
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                <button
                  onClick={() => exportData('csv')}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 first:rounded-t-lg"
                >
                  Export as CSV
                </button>
                <button
                  onClick={() => exportData('excel')}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50"
                >
                  Export as Excel
                </button>
                <button
                  onClick={() => exportData('pdf')}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 last:rounded-b-lg"
                >
                  Export as PDF
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 mb-8">
          <div className="flex-1">
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex bg-white border rounded-lg p-1">
                <Calendar className="w-5 h-5 text-gray-400 my-auto ml-3" />
                {timeRangePresets.map((preset) => (
                  <button
                    key={preset.value}
                    onClick={() => handleTimeRangeChange(preset.value)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedTimeRange === preset.value
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex bg-white border rounded-lg p-1 gap-1">
                {metricCategories.map((category) => {
                  const Icon = category.icon
                  const isSelected = selectedMetrics.includes(category.id)
                  return (
                    <button
                      key={category.id}
                      onClick={() => toggleMetric(category.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {category.label}
                    </button>
                  )
                })}
              </div>

              <button
                onClick={() => toast.info('Opening metric configuration...')}
                className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg text-gray-700 hover:bg-gray-50"
              >
                <Plus className="w-4 h-4" />
                Add Metric
              </button>
            </div>
          </div>
        </div>

        {filteredMetrics.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {filteredMetrics.slice(0, 4).map((metric) => (
                <div key={metric.id} className="bg-white p-6 rounded-lg border">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-gray-600">{metric.name}</h3>
                    {metric.change > 0 ? (
                      <ArrowUpRight className="w-4 h-4 text-green-600" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 text-red-600" />
                    )}
                  </div>
                  <div className="mb-2">
                    <span className="text-2xl font-bold text-gray-900">
                      {metric.name.includes('Rate') || metric.name.includes('Position')
                        ? `${metric.value}%`
                        : metric.value.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span
                      className={`text-sm font-medium ${
                        metric.change > 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {metric.change > 0 ? '+' : ''}{metric.change}%
                    </span>
                    <span className="text-sm text-gray-500 ml-1">vs last period</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-2 bg-white p-6 rounded-lg border">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    Performance Trends
                  </h3>
                  {customizeMode && (
                    <button className="p-1 text-gray-400 hover:text-gray-600">
                      <Grip className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="h-80 flex items-end justify-between bg-gray-50 rounded-lg p-4">
                  {trendData.map((data, index) => {
                    const height = (data.rankings / Math.max(...trendData.map(d => d.rankings))) * 100
                    return (
                      <div key={index} className="flex flex-col items-center flex-1">
                        <div
                          className="bg-blue-600 w-8 rounded-t transition-all hover:bg-blue-700"
                          style={{ height: `${height}%`, minHeight: '10px' }}
                          title={`${data.date}: ${data.rankings} rankings`}
                        ></div>
                        <span className="text-xs text-gray-500 mt-2">
                          {new Date(data.date).getDate()}
                        </span>
                      </div>
                    )
                  })}
                </div>
                <div className="flex justify-center mt-4 space-x-6">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-600 rounded-full mr-2"></div>
                    <span className="text-sm text-gray-600">Rankings</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-600 rounded-full mr-2"></div>
                    <span className="text-sm text-gray-600">Traffic</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg border">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-blue-600" />
                    Ranking Distribution
                  </h3>
                  {customizeMode && (
                    <button className="p-1 text-gray-400 hover:text-gray-600">
                      <Grip className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="space-y-4">
                  {distributionData.map((item, index) => {
                    const percentage = (item.value / distributionData.reduce((sum, d) => sum + d.value, 0)) * 100
                    return (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div
                            className="w-3 h-3 rounded-full mr-3"
                            style={{ backgroundColor: item.color }}
                          ></div>
                          <span className="text-sm text-gray-600">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="h-2 rounded-full"
                              style={{
                                backgroundColor: item.color,
                                width: `${percentage}%`
                              }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-900 w-8">
                            {item.value}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-lg border p-12 text-center mb-8">
            <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No Metrics Selected</h3>
            <p className="text-gray-600 mb-4">
              Select metric categories above to view your analytics data
            </p>
            <button
              onClick={() => setSelectedMetrics(['rankings', 'traffic', 'performance'])}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Load Default Metrics
            </button>
          </div>
        )}

        <div className="bg-white rounded-lg border">
          <div className="p-6 border-b">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-600" />
                AI Insights & Recommendations
              </h3>
              {customizeMode && (
                <button className="p-1 text-gray-400 hover:text-gray-600">
                  <Grip className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
          <div className="p-6 max-h-96 overflow-y-auto">
            <div className="space-y-6">
              {mockInsights.map((insight) => (
                <div key={insight.id} className="border-l-4 pl-4" style={{
                  borderColor: insight.type === 'opportunity' ? '#3b82f6' : insight.type === 'warning' ? '#f59e0b' : '#10b981'
                }}>
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{insight.title}</h4>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      insight.impact === 'high'
                        ? 'bg-red-100 text-red-800'
                        : insight.impact === 'medium'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {insight.impact} impact
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">{insight.description}</p>
                  <button className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium">
                    View Details →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}