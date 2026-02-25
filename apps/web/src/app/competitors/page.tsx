'use client';

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  BarChart3, 
  Eye, 
  Target,
  Users,
  Award,
  ChevronRight,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

// Mock data
const mockCompetitors = [
  {
    id: '1',
    domain: 'competitor1.com',
    name: 'TechCorp Solutions',
    sharedKeywords: 127,
    avgRanking: 8.2,
    trend: 'up',
    trendValue: 12,
    visibility: 78.5,
    organicTraffic: '145K',
    topKeywords: ['saas software', 'business automation', 'cloud platform'],
    isActive: true
  },
  {
    id: '2',
    domain: 'rival-tech.io',
    name: 'RivalTech',
    sharedKeywords: 89,
    avgRanking: 12.7,
    trend: 'down',
    trendValue: -5,
    visibility: 65.2,
    organicTraffic: '98K',
    topKeywords: ['project management', 'team collaboration', 'productivity'],
    isActive: true
  },
  {
    id: '3',
    domain: 'innovateplus.net',
    name: 'InnovatePlus',
    sharedKeywords: 156,
    avgRanking: 6.4,
    trend: 'up',
    trendValue: 18,
    visibility: 82.1,
    organicTraffic: '203K',
    topKeywords: ['innovation software', 'digital transformation', 'enterprise solutions'],
    isActive: true
  },
  {
    id: '4',
    domain: 'marketleader.com',
    name: 'MarketLeader Pro',
    sharedKeywords: 201,
    avgRanking: 4.8,
    trend: 'up',
    trendValue: 7,
    visibility: 91.3,
    organicTraffic: '312K',
    topKeywords: ['market analysis', 'competitive intelligence', 'business insights'],
    isActive: true
  },
  {
    id: '5',
    domain: 'startup-hub.co',
    name: 'StartupHub',
    sharedKeywords: 67,
    avgRanking: 15.3,
    trend: 'up',
    trendValue: 23,
    visibility: 54.7,
    organicTraffic: '76K',
    topKeywords: ['startup tools', 'entrepreneur platform', 'business growth'],
    isActive: true
  },
  {
    id: '6',
    domain: 'enterprise-edge.com',
    name: 'Enterprise Edge',
    sharedKeywords: 134,
    avgRanking: 9.1,
    trend: 'down',
    trendValue: -8,
    visibility: 71.8,
    organicTraffic: '134K',
    topKeywords: ['enterprise software', 'corporate solutions', 'business platform'],
    isActive: true
  }
];

const mockSharedKeywords = [
  { keyword: 'project management software', yourPosition: 5, competitorPosition: 3, searchVolume: 18500, difficulty: 67 },
  { keyword: 'business automation tools', yourPosition: 8, competitorPosition: 12, searchVolume: 12300, difficulty: 58 },
  { keyword: 'team collaboration platform', yourPosition: 12, competitorPosition: 7, searchVolume: 9800, difficulty: 62 },
  { keyword: 'workflow management', yourPosition: 6, competitorPosition: 15, searchVolume: 7600, difficulty: 54 },
  { keyword: 'productivity software', yourPosition: 18, competitorPosition: 4, searchVolume: 15200, difficulty: 71 },
  { keyword: 'task management app', yourPosition: 9, competitorPosition: 11, searchVolume: 11400, difficulty: 59 },
  { keyword: 'remote work tools', yourPosition: 14, competitorPosition: 8, searchVolume: 8900, difficulty: 65 },
  { keyword: 'digital workspace', yourPosition: 22, competitorPosition: 6, searchVolume: 6700, difficulty: 68 }
];

const mockSuggestedCompetitors = [
  { domain: 'growth-masters.com', sharedKeywords: 45, reason: 'High keyword overlap' },
  { domain: 'business-boost.io', sharedKeywords: 38, reason: 'Similar audience targeting' },
  { domain: 'scale-solutions.net', sharedKeywords: 52, reason: 'Competing for same terms' }
];

const mockBenchmarks = [
  { metric: 'Avg. Position', industry: 11.2, yourSite: 8.7, status: 'above' },
  { metric: 'Keyword Visibility', industry: 68.5, yourSite: 73.2, status: 'above' },
  { metric: 'Organic Traffic Growth', industry: 12.3, yourSite: 18.7, status: 'above' },
  { metric: 'Click-through Rate', industry: 3.2, yourSite: 2.9, status: 'below' }
];

const CompetitorCard = ({ competitor, onExpand, onRemove, expanded = false }) => {
  const getTrendIcon = () => {
    if (competitor.trend === 'up') {
      return <TrendingUp className="w-4 h-4 text-green-500" />;
    }
    return <TrendingDown className="w-4 h-4 text-red-500" />;
  };

  const getTrendColor = () => {
    return competitor.trend === 'up' ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">{competitor.name}</h3>
          <p className="text-sm text-gray-600">{competitor.domain}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onExpand(competitor)}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => onRemove(competitor.id)}
            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{competitor.sharedKeywords}</div>
          <div className="text-xs text-blue-600 font-medium">Shared Keywords</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900">{competitor.avgRanking}</div>
          <div className="text-xs text-gray-600 font-medium">Avg. Ranking</div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {getTrendIcon()}
          <span className={`text-sm font-medium ${getTrendColor()}`}>
            {competitor.trendValue > 0 ? '+' : ''}{competitor.trendValue}%
          </span>
        </div>
        <div className="text-sm text-gray-600">
          {competitor.organicTraffic} monthly traffic
        </div>
      </div>

      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-600">Visibility Score</span>
          <span className="text-sm font-medium text-gray-900">{competitor.visibility}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${competitor.visibility}%` }}
          />
        </div>
      </div>

      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-2">Top Keywords</h4>
        <div className="flex flex-wrap gap-1">
          {competitor.topKeywords.slice(0, 2).map((keyword, index) => (
            <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md">
              {keyword}
            </span>
          ))}
          {competitor.topKeywords.length > 2 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded-md">
              +{competitor.topKeywords.length - 2} more
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

const CompetitorGrid = ({ competitors, onExpand, onRemove, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="animate-pulse">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="h-5 bg-gray-200 rounded w-32 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                </div>
                <div className="flex gap-2">
                  <div className="h-8 w-8 bg-gray-200 rounded"></div>
                  <div className="h-8 w-8 bg-gray-200 rounded"></div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="h-16 bg-gray-200 rounded-lg"></div>
                <div className="h-16 bg-gray-200 rounded-lg"></div>
              </div>
              <div className="h-4 bg-gray-200 rounded w-full mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (competitors.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No competitors added yet</h3>
        <p className="text-gray-600 mb-6">Start tracking your competitors to analyze their performance and identify opportunities.</p>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          Add Your First Competitor
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {competitors.map(competitor => (
        <CompetitorCard
          key={competitor.id}
          competitor={competitor}
          onExpand={onExpand}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
};

const ComparisonChart = ({ competitors }) => {
  const [selectedMetric, setSelectedMetric] = useState('visibility');
  
  const metrics = [
    { key: 'visibility', label: 'Visibility Score', color: 'blue' },
    { key: 'avgRanking', label: 'Average Ranking', color: 'green' },
    { key: 'sharedKeywords', label: 'Shared Keywords', color: 'purple' }
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Performance Comparison</h3>
        <select 
          value={selectedMetric} 
          onChange={(e) => setSelectedMetric(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
        >
          {metrics.map(metric => (
            <option key={metric.key} value={metric.key}>{metric.label}</option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {competitors.slice(0, 5).map((competitor, index) => {
          let value = competitor[selectedMetric];
          let maxValue = 100;
          
          if (selectedMetric === 'avgRanking') {
            maxValue = 20;
            value = 20 - value; // Invert for better visualization (lower ranking is better)
          } else if (selectedMetric === 'sharedKeywords') {
            maxValue = Math.max(...competitors.map(c => c.sharedKeywords));
          }
          
          const percentage = (value / maxValue) * 100;
          
          return (
            <div key={competitor.id} className="flex items-center gap-4">
              <div className="w-32 text-sm text-gray-600 truncate">
                {competitor.name}
              </div>
              <div className="flex-1 relative">
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                </div>
              </div>
              <div className="w-16 text-sm font-medium text-gray-900 text-right">
                {selectedMetric === 'avgRanking' ? competitor.avgRanking : 
                 selectedMetric === 'visibility' ? `${competitor.visibility}%` : 
                 competitor.sharedKeywords}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const SharedKeywordsTable = ({ keywords, selectedCompetitor }) => {
  const [sortBy, setSortBy] = useState('searchVolume');
  const [sortOrder, setSortOrder] = useState('desc');

  const sortedKeywords = useMemo(() => {
    return [...keywords].sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });
  }, [keywords, sortBy, sortOrder]);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const getPositionColor = (position) => {
    if (position <= 3) return 'text-green-600 bg-green-50';
    if (position <= 10) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">
          Shared Keywords {selectedCompetitor && `with ${selectedCompetitor.name}`}
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Keywords where both you and your competitor rank
        </p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Keyword
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('yourPosition')}
              >
                Your Position
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('competitorPosition')}
              >
                Competitor Position
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('searchVolume')}
              >
                Search Volume
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('difficulty')}
              >
                Difficulty
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedKeywords.map((keyword, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{keyword.keyword}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPositionColor(keyword.yourPosition)}`}>
                    #{keyword.yourPosition}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPositionColor(keyword.competitorPosition)}`}>
                    #{keyword.competitorPosition}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{keyword.searchVolume.toLocaleString()}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-1 mr-2">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            keyword.difficulty >= 70 ? 'bg-red-500' :
                            keyword.difficulty >= 50 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${keyword.difficulty}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm text-gray-600">{keyword.difficulty}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const DiscoveryPanel = ({ suggestions, onAddCompetitor }) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Target className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Discover Competitors</h3>
      </div>
      
      <p className="text-sm text-gray-600 mb-4">
        Suggested competitors based on keyword overlap and audience targeting
      </p>

      <div className="space-y-3">
        {suggestions.map((suggestion, index) => (
          <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
            <div className="flex-1">
              <div className="font-medium text-gray-900">{suggestion.domain}</div>
              <div className="text-sm text-gray-600">{suggestion.reason}</div>
              <div className="text-xs text-blue-600 mt-1">
                {suggestion.sharedKeywords} shared keywords
              </div>
            </div>
            <button 
              onClick={() => onAddCompetitor(suggestion)}
              className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-700 transition-colors"
            >
              Add
            </button>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <button className="w-full bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-100 transition-colors">
          Analyze More Competitors
        </button>
      </div>
    </div>
  );
};

const BenchmarksPanel = ({ benchmarks }) => {
  const getStatusColor = (status) => {
    return status === 'above' ? 'text-green-600' : 'text-red-600';
  };

  const getStatusIcon = (status) => {
    return status === 'above' ? 
      <TrendingUp className="w-4 h-4 text-green-600" /> : 
      <TrendingDown className="w-4 h-4 text-red-600" />;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Award className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Industry Benchmarks</h3>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Compare your performance against industry averages
      </p>

      <div className="space-y-4">
        {benchmarks.map((benchmark, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">{benchmark.metric}</h4>
              {getStatusIcon(benchmark.status)}
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-gray-600">Your Site</div>
                <div className={`font-semibold ${getStatusColor(benchmark.status)}`}>
                  {benchmark.yourSite}
                  {benchmark.metric.includes('Rate') || benchmark.metric.includes('Growth') ? '%' : ''}
                </div>
              </div>
              <div>
                <div className="text-gray-600">Industry Avg</div>
                <div className="font-medium text-gray-900">
                  {benchmark.industry}
                  {benchmark.metric.includes('Rate') || benchmark.metric.includes('Growth') ? '%' : ''}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors">
          View Detailed Report
        </button>
      </div>
    </div>
  );
};

const AddCompetitorModal = ({ isOpen, onClose, onAdd }) => {
  const [domain, setDomain] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!domain.trim()) {
      toast.error('Please enter a domain');
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onAdd({
        id: Date.now().toString(),
        domain: domain.trim(),
        name: name.trim() || domain.trim(),
        sharedKeywords: Math.floor(Math.random() * 100) + 20,
        avgRanking: Math.round((Math.random() * 15 + 5) * 10) / 10,
        trend: Math.random() > 0.5 ? 'up' : 'down',
        trendValue: Math.floor(Math.random() * 30) - 10,
        visibility: Math.round((Math.random() * 40 + 40) * 10) / 10,
        organicTraffic: `${Math.floor(Math.random() * 200 + 50)}K`,
        topKeywords: ['keyword 1', 'keyword 2', 'keyword 3'],
        isActive: true
      });
      
      setDomain('');
      setName('');
      onClose();
      toast.success('Competitor added successfully');
    } catch (error) {
      toast.error('Failed to add competitor');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Add Competitor</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Domain *
            </label>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="example.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Name (optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Company Name"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
          </div>
          
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Competitor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function CompetitorsPage() {
  const [competitors, setCompetitors] = useState(mockCompetitors);
  const [selectedCompetitor, setSelectedCompetitor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const filteredCompetitors = useMemo(() => {
    if (!searchTerm) return competitors;
    return competitors.filter(competitor => 
      competitor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      competitor.domain.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [competitors, searchTerm]);

  const handleExpandCompetitor = (competitor) => {
    setSelectedCompetitor(competitor);
    toast.success(`Viewing details for ${competitor.name}`);
  };

  const handleRemoveCompetitor = (competitorId) => {
    setCompetitors(prev => prev.filter(c => c.id !== competitorId));
    if (selectedCompetitor && selectedCompetitor.id === competitorId) {
      setSelectedCompetitor(null);
    }
    toast.success('Competitor removed');
  };

  const handleAddCompetitor = (newCompetitor) => {
    setCompetitors(prev => [...prev, newCompetitor]);
  };

  const handleAddSuggestedCompetitor = (suggestion) => {
    const newCompetitor = {
      id: Date.now().toString(),
      domain: suggestion.domain,
      name: suggestion.domain.split('.')[0],
      sharedKeywords: suggestion.sharedKeywords,
      avgRanking: Math.round((Math.random() * 15 + 5) * 10) / 10,
      trend: Math.random() > 0.5 ? 'up' : 'down',
      trendValue: Math.floor(Math.random() * 30) - 10,
      visibility: Math.round((Math.random() * 40 + 40) * 10) / 10,
      organicTraffic: `${Math.floor(Math.random() * 200 + 50)}K`,
      topKeywords: ['keyword 1', 'keyword 2', 'keyword 3'],
      isActive: true
    };
    
    setCompetitors(prev => [...prev, newCompetitor]);
    toast.success(`Added ${suggestion.domain} as competitor`);
  };

  const handleRefreshData = async () => {
    setRefreshing(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success('Competitor data refreshed');
    } catch (error) {
      toast.error('Failed to refresh data');
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Competitors</h1>
              <p className="text-gray-600 mt-2">Track and analyze competitor performance and strategies</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={handleRefreshData}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button className="flex items-center gap-2 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Download className="w-4 h-4" />
                Export
              </button>
              <button 
                onClick={() => setShowAddModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Competitor
              </button>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <Users className="w-8 h-8 text-blue-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{competitors.length}</div>
                <div className="text-sm text-gray-600">Total Competitors</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <Target className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {competitors.reduce((sum, c) => sum + c.sharedKeywords, 0)}
                </div>
                <div className="text-sm text-gray-600">Shared Keywords</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <BarChart3 className="w-8 h-8 text-purple-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {Math.round((competitors.reduce((sum, c) => sum + c.avgRanking, 0) / competitors.length) * 10) / 10}
                </div>
                <div className="text-sm text-gray-600">Avg. Competitor Rank</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 text-orange-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {competitors.filter(c => c.trend === 'up').length}
                </div>
                <div className="text-sm text-gray-600">Trending Up</div>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search competitors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Filter className="w-4 h-4" />
              Filter
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {/* Competitor Grid */}
            <div>
              <CompetitorGrid
                competitors={filteredCompetitors}
                onExpand={handleExpandCompetitor}
                onRemove={handleRemoveCompetitor}
                loading={loading}
              />
            </div>

            {/* Comparison Chart */}
            {competitors.length > 0 && (
              <ComparisonChart competitors={competitors} />
            )}

            {/* Shared Keywords Table */}
            {selectedCompetitor && (
              <SharedKeywordsTable
                keywords={mockSharedKeywords}
                selectedCompetitor={selectedCompetitor}
              />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-
}
