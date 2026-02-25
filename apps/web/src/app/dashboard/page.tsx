'use client';

import { useState, useEffect } from 'react';
import { 
  Search, 
  Bell, 
  User, 
  ChevronDown, 
  Menu, 
  X, 
  TrendingUp, 
  TrendingDown, 
  Eye, 
  Target, 
  AlertTriangle,
  CheckCircle,
  Clock,
  ExternalLink,
  Plus,
  Filter,
  MoreHorizontal,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react';
import { toast } from 'sonner';

// Mock data
const mockMetrics = [
  {
    id: '1',
    title: 'Total Keywords',
    value: '1,247',
    change: '+12.5%',
    trend: 'up' as const,
    icon: Target
  },
  {
    id: '2',
    title: 'Avg Position',
    value: '8.4',
    change: '-2.1',
    trend: 'up' as const,
    icon: TrendingUp
  },
  {
    id: '3',
    title: 'Top 10 Rankings',
    value: '342',
    change: '+18',
    trend: 'up' as const,
    icon: Eye
  },
  {
    id: '4',
    title: 'Active Projects',
    value: '23',
    change: '+3',
    trend: 'up' as const,
    icon: CheckCircle
  }
];

const mockRankingData = [
  { date: '2024-01-01', position: 12.5 },
  { date: '2024-01-02', position: 11.8 },
  { date: '2024-01-03', position: 10.2 },
  { date: '2024-01-04', position: 9.8 },
  { date: '2024-01-05', position: 8.9 },
  { date: '2024-01-06', position: 9.2 },
  { date: '2024-01-07', position: 8.4 },
  { date: '2024-01-08', position: 7.8 },
  { date: '2024-01-09', position: 8.1 },
  { date: '2024-01-10', position: 7.6 }
];

const mockAlerts = [
  {
    id: '1',
    type: 'ranking_drop' as const,
    message: 'Keyword "react development" dropped 5 positions',
    keyword: 'react development',
    project: 'TechCorp Website',
    timestamp: '2024-01-10T08:30:00Z',
    isRead: false
  },
  {
    id: '2',
    type: 'ranking_improvement' as const,
    message: 'Keyword "web design" improved to position 3',
    keyword: 'web design',
    project: 'Design Agency',
    timestamp: '2024-01-10T07:15:00Z',
    isRead: false
  },
  {
    id: '3',
    type: 'new_ranking' as const,
    message: 'New ranking detected for "mobile app"',
    keyword: 'mobile app',
    project: 'Mobile Solutions',
    timestamp: '2024-01-09T16:45:00Z',
    isRead: true
  },
  {
    id: '4',
    type: 'threshold_alert' as const,
    message: 'Average position fell below target threshold',
    keyword: 'seo services',
    project: 'SEO Company',
    timestamp: '2024-01-09T14:20:00Z',
    isRead: true
  },
  {
    id: '5',
    type: 'ranking_improvement' as const,
    message: 'Keyword "digital marketing" reached top 5',
    keyword: 'digital marketing',
    project: 'Marketing Pro',
    timestamp: '2024-01-09T10:30:00Z',
    isRead: true
  }
];

const mockProjects = [
  {
    id: '1',
    name: 'TechCorp Website',
    domain: 'techcorp.com',
    keywords: 45,
    avgPosition: 8.2,
    change: -1.3,
    lastUpdate: '2024-01-10T08:00:00Z',
    status: 'active' as const
  },
  {
    id: '2',
    name: 'Design Agency',
    domain: 'designagency.io',
    keywords: 32,
    avgPosition: 6.7,
    change: 2.1,
    lastUpdate: '2024-01-10T07:30:00Z',
    status: 'active' as const
  },
  {
    id: '3',
    name: 'E-commerce Store',
    domain: 'mystore.shop',
    keywords: 78,
    avgPosition: 12.4,
    change: 0.8,
    lastUpdate: '2024-01-10T06:45:00Z',
    status: 'active' as const
  },
  {
    id: '4',
    name: 'Local Restaurant',
    domain: 'restaurant.local',
    keywords: 23,
    avgPosition: 4.8,
    change: -0.2,
    lastUpdate: '2024-01-10T06:00:00Z',
    status: 'active' as const
  },
  {
    id: '5',
    name: 'Blog Platform',
    domain: 'myblog.com',
    keywords: 156,
    avgPosition: 15.6,
    change: 3.4,
    lastUpdate: '2024-01-09T22:15:00Z',
    status: 'paused' as const
  },
  {
    id: '6',
    name: 'SaaS Product',
    domain: 'saasproduct.com',
    keywords: 89,
    avgPosition: 9.1,
    change: 1.7,
    lastUpdate: '2024-01-09T20:30:00Z',
    status: 'active' as const
  }
];

const sidebarItems = [
  { id: 'dashboard', label: 'Dashboard', icon: TrendingUp, active: true },
  { id: 'projects', label: 'Projects', icon: Target },
  { id: 'keywords', label: 'Keywords', icon: Search },
  { id: 'rankings', label: 'Rankings', icon: Eye },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'settings', label: 'Settings', icon: User }
];

export default function Dashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [timeRange, setTimeRange] = useState('30d');
  const [alerts, setAlerts] = useState(mockAlerts);
  const [projects, setProjects] = useState(mockProjects);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const dismissAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
    toast.success('Alert dismissed');
  };

  const viewProjectDetails = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    toast.info(`Viewing details for ${project?.name}`);
  };

  const createNewProject = () => {
    toast.success('Create new project feature coming soon!');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'ranking_drop':
        return <ArrowDownRight className="h-4 w-4 text-red-500" />;
      case 'ranking_improvement':
        return <ArrowUpRight className="h-4 w-4 text-green-500" />;
      case 'new_ranking':
        return <Plus className="h-4 w-4 text-blue-500" />;
      case 'threshold_alert':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  const MetricSkeleton = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-4 bg-gray-200 rounded animate-pulse w-24 mb-2"></div>
          <div className="h-8 bg-gray-200 rounded animate-pulse w-16 mb-1"></div>
          <div className="h-3 bg-gray-200 rounded animate-pulse w-12"></div>
        </div>
        <div className="h-10 w-10 bg-gray-200 rounded animate-pulse"></div>
      </div>
    </div>
  );

  const ChartSkeleton = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="h-6 bg-gray-200 rounded animate-pulse w-32 mb-6"></div>
      <div className="space-y-3">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4">
            <div className="h-2 bg-gray-200 rounded animate-pulse flex-1"></div>
            <div className="h-2 bg-gray-200 rounded animate-pulse w-8"></div>
          </div>
        ))}
      </div>
    </div>
  );

  const TableSkeleton = () => (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="h-6 bg-gray-200 rounded animate-pulse w-32"></div>
      </div>
      <div className="p-6 space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4">
            <div className="h-4 bg-gray-200 rounded animate-pulse w-32"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
          </div>
        ))}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-50">
        {/* Sidebar Skeleton */}
        <div className="w-64 bg-white border-r border-gray-200 p-6">
          <div className="h-8 bg-gray-200 rounded animate-pulse w-32 mb-8"></div>
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-6 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </div>

        {/* Main Content Skeleton */}
        <div className="flex-1 flex flex-col">
          {/* Top Navbar Skeleton */}
          <div className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="h-8 bg-gray-200 rounded animate-pulse w-64"></div>
              <div className="h-8 bg-gray-200 rounded animate-pulse w-32"></div>
            </div>
          </div>

          {/* Content Skeleton */}
          <div className="flex-1 p-6 space-y-6">
            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricSkeleton />
              <MetricSkeleton />
              <MetricSkeleton />
              <MetricSkeleton />
            </div>

            {/* Charts and Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartSkeleton />
              <ChartSkeleton />
            </div>

            {/* Projects Table */}
            <TableSkeleton />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Left Sidebar */}
      <div className={`${sidebarOpen ? 'block' : 'hidden'} lg:block fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h1 className="text-xl font-bold text-gray-900">RankTracker</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          
          <nav className="flex-1 p-6">
            <ul className="space-y-2">
              {sidebarItems.map((item) => (
                <li key={item.id}>
                  <button
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      item.active 
                        ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' 
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-0">
        {/* Top Navigation */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                <Menu className="h-5 w-5" />
              </button>
              
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search projects, keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 w-96 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 relative">
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  2
                </span>
              </button>

              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100"
                >
                  <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="py-1">
                      <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                        Profile Settings
                      </button>
                      <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                        Account Settings
                      </button>
                      <hr className="my-1" />
                      <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-6 overflow-auto">
          {/* Page Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
            <p className="text-gray-600">Monitor your keyword rankings and performance metrics</p>
          </div>

          {/* Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {mockMetrics.map((metric) => (
              <div key={metric.id} className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                    <p className={`text-sm ${metric.trend === 'up' ? 'text-green-600' : 'text-red-600'} flex items-center`}>
                      {metric.trend === 'up' ? (
                        <TrendingUp className="h-3 w-3 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 mr-1" />
                      )}
                      {metric.change}
                    </p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <metric.icon className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts and Alerts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Ranking Trends Chart */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Ranking Trends</h3>
                <select 
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-1"
                >
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                </select>
              </div>
              
              <div className="relative">
                <svg className="w-full h-64" viewBox="0 0 400 200">
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#2563eb" stopOpacity="0.2"/>
                      <stop offset="100%" stopColor="#2563eb" stopOpacity="0"/>
                    </linearGradient>
                  </defs>
                  
                  {/* Grid lines */}
                  {[...Array(5)].map((_, i) => (
                    <line
                      key={i}
                      x1="0"
                      y1={40 * i + 20}
                      x2="400"
                      y2={40 * i + 20}
                      stroke="#f3f4f6"
                      strokeWidth="1"
                    />
                  ))}
                  
                  {/* Chart line */}
                  <path
                    d={mockRankingData.map((point, index) => {
                      const x = (index / (mockRankingData.length - 1)) * 380 + 20;
                      const y = 180 - (point.position / 15) * 160;
                      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
                    }).join(' ')}
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="2"
                  />
                  
                  {/* Chart area */}
                  <path
                    d={`${mockRankingData.map((point, index) => {
                      const x = (index / (mockRankingData.length - 1)) * 380 + 20;
                      const y = 180 - (point.position / 15) * 160;
                      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
                    }).join(' ')} L 400 180 L 20 180 Z`}
                    fill="url(#gradient)"
                  />
                  
                  {/* Data points */}
                  {mockRankingData.map((point, index) => {
                    const x = (index / (mockRankingData.length - 1)) * 380 + 20;
                    const y = 180 - (point.position / 15) * 160;
                    return (
                      <circle
                        key={index}
                        cx={x}
                        cy={y}
                        r="3"
                        fill="#2563eb"
                      />
                    );
                  })}
                </svg>
                
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>Jan 1</span>
                  <span>Jan 5</span>
                  <span>Jan 10</span>
                </div>
              </div>
            </div>

            {/* Recent Alerts Panel */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Alerts</h3>
                  <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                    View All
                  </button>
                </div>
              </div>
              
              <div className="max-h-80 overflow-y-auto">
                {alerts.length === 0 ? (
                  <div className="p-6 text-center">
                    <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No recent alerts</p>
                    <p className="text-sm text-gray-400">You're all caught up!</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {alerts.slice(0, 5).map((alert) => (
                      <div key={alert.id} className={`p-4 hover:bg-gray-50 ${!alert.isRead ? 'bg-blue-50' : ''}`}>
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0 mt-1">
                            {getAlertIcon(alert.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">
                              {alert.message}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {alert.project} • {formatDate(alert.timestamp)}
                            </p>
                          </div>
                          <div className="flex-shrink-0">
                            <button
                              onClick={() => dismissAlert(alert.id)}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Projects Table */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Recent Projects</h3>
                <div className="flex items-center space-x-3">
                  <button className="flex items-center px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </button>
                  <button
                    onClick={createNewProject}
                    className="flex items-center px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Project
                  </button>
                </div>
              </div>
            </div>
            
            {projects.length === 0 ? (
              <div className="p-12 text-center">
                <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg mb-2">No projects yet</p>
                <p className="text-gray-400 mb-6">Create your first project to start tracking keywords</p>
                <button
                  onClick={createNewProject}
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Project
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Project
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Keywords
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Avg Position
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Change
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Update
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {projects.map((project) => (
                      <tr key={project.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{project.name}</div>
                            <div className="text-sm text-gray-500">{project.domain}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-900">{project.keywords}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-900">{project.avgPosition}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`text-sm flex items-center ${
                            project.change > 0 ? 'text-green-600' : 
                            project.change < 0 ? 'text-red-600' : 'text-gray-500'
                          }`}>
                            {project.change > 0 ? (
                              <TrendingUp className="h-3 w-3 mr-1" />
                            ) : project.change < 0 ? (
                              <TrendingDown className="h-3 w-3 mr-1" />
                            ) : (
                              <Minus className="h-3 w-3 mr-1" />
                            )}
                            {project.change > 0 ? '+' : ''}{project.change}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-500">
                            {formatDate(project.lastUpdate)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            project.status === 'active' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {project.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => viewProjectDetails(project.id)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </button>
                            <button className="text-gray-400 hover:text-gray-600">
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {projects.length > 0 && (
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">1</span> to{' '}
                  <span className="font-medium">{Math.min(10, projects.length)}</span> of{' '}
                  <span className="font-medium">{projects.length}</span> results
                </p>
                <div className="flex items-center space-x-2">
                  <button className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50" disabled>
                    Previous
                  </button>
                  <button className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}