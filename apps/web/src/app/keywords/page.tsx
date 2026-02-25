'use client'

import { useState, useMemo, useEffect } from 'react'
import { Search, Filter, Plus, Download, Edit, Trash2, ChevronDown, ChevronUp, ArrowUpDown, TrendingUp, TrendingDown, Minus, Lightbulb, Eye, BarChart3, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface Project {
  id: string
  name: string
  domain: string
}

interface Keyword {
  id: string
  term: string
  projectId: string
  project: Project
  searchVolume: number
  difficulty: number
  position: number | null
  previousPosition: number | null
  change: number | null
  url: string | null
  lastChecked: string
  isTracked: boolean
}

interface KeywordSuggestion {
  term: string
  searchVolume: number
  difficulty: number
  opportunity: 'high' | 'medium' | 'low'
  cpc: number
}

// Mock data
const mockProjects: Project[] = [
  { id: '1', name: 'E-commerce Store', domain: 'example-store.com' },
  { id: '2', name: 'Tech Blog', domain: 'techblog.com' },
  { id: '3', name: 'Marketing Agency', domain: 'agency.com' }
]

const mockKeywords: Keyword[] = [
  {
    id: '1',
    term: 'best running shoes',
    projectId: '1',
    project: mockProjects[0],
    searchVolume: 12000,
    difficulty: 65,
    position: 5,
    previousPosition: 7,
    change: 2,
    url: 'https://example-store.com/running-shoes',
    lastChecked: '2024-01-15T10:30:00Z',
    isTracked: true
  },
  {
    id: '2',
    term: 'react hooks tutorial',
    projectId: '2',
    project: mockProjects[1],
    searchVolume: 8500,
    difficulty: 45,
    position: 3,
    previousPosition: 3,
    change: 0,
    url: 'https://techblog.com/react-hooks',
    lastChecked: '2024-01-15T09:15:00Z',
    isTracked: true
  },
  {
    id: '3',
    term: 'digital marketing services',
    projectId: '3',
    project: mockProjects[2],
    searchVolume: 15200,
    difficulty: 78,
    position: null,
    previousPosition: 15,
    change: null,
    url: null,
    lastChecked: '2024-01-15T11:45:00Z',
    isTracked: true
  },
  {
    id: '4',
    term: 'wireless headphones',
    projectId: '1',
    project: mockProjects[0],
    searchVolume: 22000,
    difficulty: 72,
    position: 12,
    previousPosition: 9,
    change: -3,
    url: 'https://example-store.com/headphones',
    lastChecked: '2024-01-15T08:20:00Z',
    isTracked: true
  },
  {
    id: '5',
    term: 'javascript frameworks comparison',
    projectId: '2',
    project: mockProjects[1],
    searchVolume: 6800,
    difficulty: 55,
    position: 8,
    previousPosition: 12,
    change: 4,
    url: 'https://techblog.com/js-frameworks',
    lastChecked: '2024-01-15T07:30:00Z',
    isTracked: true
  },
  {
    id: '6',
    term: 'SEO optimization tips',
    projectId: '3',
    project: mockProjects[2],
    searchVolume: 9200,
    difficulty: 62,
    position: 6,
    previousPosition: 8,
    change: 2,
    url: 'https://agency.com/seo-tips',
    lastChecked: '2024-01-15T12:00:00Z',
    isTracked: true
  },
  {
    id: '7',
    term: 'laptop deals 2024',
    projectId: '1',
    project: mockProjects[0],
    searchVolume: 18500,
    difficulty: 68,
    position: 4,
    previousPosition: 6,
    change: 2,
    url: 'https://example-store.com/laptops',
    lastChecked: '2024-01-15T10:45:00Z',
    isTracked: true
  },
  {
    id: '8',
    term: 'nextjs app router guide',
    projectId: '2',
    project: mockProjects[1],
    searchVolume: 4200,
    difficulty: 38,
    position: 2,
    previousPosition: 4,
    change: 2,
    url: 'https://techblog.com/nextjs-guide',
    lastChecked: '2024-01-15T09:30:00Z',
    isTracked: true
  },
  {
    id: '9',
    term: 'content marketing strategy',
    projectId: '3',
    project: mockProjects[2],
    searchVolume: 11000,
    difficulty: 58,
    position: 9,
    previousPosition: 7,
    change: -2,
    url: 'https://agency.com/content-strategy',
    lastChecked: '2024-01-15T11:15:00Z',
    isTracked: true
  },
  {
    id: '10',
    term: 'smart watch features',
    projectId: '1',
    project: mockProjects[0],
    searchVolume: 13800,
    difficulty: 64,
    position: 11,
    previousPosition: 13,
    change: 2,
    url: 'https://example-store.com/smart-watches',
    lastChecked: '2024-01-15T08:45:00Z',
    isTracked: true
  }
]

const mockSuggestions: KeywordSuggestion[] = [
  { term: 'best budget running shoes', searchVolume: 8200, difficulty: 58, opportunity: 'high', cpc: 1.85 },
  { term: 'react performance optimization', searchVolume: 5100, difficulty: 42, opportunity: 'high', cpc: 2.15 },
  { term: 'local SEO services', searchVolume: 7800, difficulty: 55, opportunity: 'medium', cpc: 3.20 },
  { term: 'gaming laptop reviews', searchVolume: 12500, difficulty: 71, opportunity: 'medium', cpc: 2.45 },
  { term: 'typescript tutorial beginner', searchVolume: 6200, difficulty: 35, opportunity: 'high', cpc: 1.95 }
]

const LoadingSkeleton = () => (
  <div className="animate-pulse">
    <div className="flex gap-4 mb-6">
      <div className="h-10 bg-gray-200 rounded-lg flex-1"></div>
      <div className="h-10 bg-gray-200 rounded-lg w-32"></div>
    </div>
    <div className="bg-white rounded-lg border">
      <div className="p-4 border-b">
        <div className="h-4 bg-gray-200 rounded w-48"></div>
      </div>
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className="p-4 border-b">
          <div className="flex gap-4">
            <div className="h-4 bg-gray-200 rounded w-4"></div>
            <div className="h-4 bg-gray-200 rounded w-48"></div>
            <div className="h-4 bg-gray-200 rounded w-32"></div>
            <div className="h-4 bg-gray-200 rounded w-16"></div>
            <div className="h-4 bg-gray-200 rounded w-16"></div>
            <div className="h-4 bg-gray-200 rounded w-24"></div>
          </div>
        </div>
      ))}
    </div>
  </div>
)

const EmptyState = ({ message, actionLabel, onAction }: { message: string, actionLabel: string, onAction: () => void }) => (
  <div className="text-center py-12">
    <BarChart3 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
    <h3 className="text-lg font-semibold text-gray-900 mb-2">No keywords found</h3>
    <p className="text-gray-500 mb-6">{message}</p>
    <button
      onClick={onAction}
      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
    >
      {actionLabel}
    </button>
  </div>
)

const KeywordSearchBar = ({ value, onChange, placeholder, hasAdvanced }: { 
  value: string
  onChange: (value: string) => void
  placeholder: string
  hasAdvanced: boolean 
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false)

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {hasAdvanced && (
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <Filter className="h-5 w-5" />
          </button>
        )}
      </div>
      
      {showAdvanced && (
        <div className="bg-gray-50 p-4 rounded-lg border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Engine</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                <option>Google</option>
                <option>Bing</option>
                <option>Yahoo</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <input
                type="text"
                placeholder="Enter location"
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Device</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                <option>Desktop</option>
                <option>Mobile</option>
                <option>Tablet</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const KeywordFilters = ({ filters, activeFilters, onFilterChange }: { 
  filters: string[]
  activeFilters: Record<string, any>
  onFilterChange: (filter: string, value: any) => void 
}) => {
  return (
    <div className="flex flex-wrap gap-2">
      {filters.includes('project') && (
        <select
          value={activeFilters.project || ''}
          onChange={(e) => onFilterChange('project', e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All Projects</option>
          {mockProjects.map(project => (
            <option key={project.id} value={project.id}>{project.name}</option>
          ))}
        </select>
      )}

      {filters.includes('rank') && (
        <select
          value={activeFilters.rank || ''}
          onChange={(e) => onFilterChange('rank', e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All Ranks</option>
          <option value="1-3">Top 3</option>
          <option value="4-10">4-10</option>
          <option value="11-50">11-50</option>
          <option value="50+">50+</option>
          <option value="unranked">Unranked</option>
        </select>
      )}

      {filters.includes('change') && (
        <select
          value={activeFilters.change || ''}
          onChange={(e) => onFilterChange('change', e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All Changes</option>
          <option value="improved">Improved</option>
          <option value="declined">Declined</option>
          <option value="no-change">No Change</option>
        </select>
      )}

      {filters.includes('volume') && (
        <select
          value={activeFilters.volume || ''}
          onChange={(e) => onFilterChange('volume', e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All Volumes</option>
          <option value="high">High (10k+)</option>
          <option value="medium">Medium (1k-10k)</option>
          <option value="low">Low (<1k)</option>
        </select>
      )}
    </div>
  )
}

const KeywordsTable = ({ 
  keywords, 
  selectedIds, 
  onSelectionChange, 
  sortField, 
  sortDirection, 
  onSort,
  currentPage,
  totalPages,
  onPageChange 
}: {
  keywords: Keyword[]
  selectedIds: string[]
  onSelectionChange: (ids: string[]) => void
  sortField: string
  sortDirection: 'asc' | 'desc'
  onSort: (field: string) => void
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}) => {
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      onSelectionChange(keywords.map(k => k.id))
    } else {
      onSelectionChange([])
    }
  }

  const handleSelectKeyword = (id: string, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedIds, id])
    } else {
      onSelectionChange(selectedIds.filter(selectedId => selectedId !== id))
    }
  }

  const getRankDisplay = (position: number | null, change: number | null) => {
    if (position === null) {
      return (
        <div className="flex items-center gap-2">
          <span className="text-gray-400">Not ranked</span>
        </div>
      )
    }

    return (
      <div className="flex items-center gap-2">
        <span className="font-medium">{position}</span>
        {change !== null && change !== 0 && (
          <div className={`flex items-center text-xs ${
            change > 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {change > 0 ? (
              <TrendingUp className="h-3 w-3 mr-1" />
            ) : (
              <TrendingDown className="h-3 w-3 mr-1" />
            )}
            {Math.abs(change)}
          </div>
        )}
        {change === 0 && (
          <Minus className="h-3 w-3 text-gray-400" />
        )}
      </div>
    )
  }

  const getSortIcon = (field: string) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4 text-gray-400" />
    return sortDirection === 'asc' ? 
      <ChevronUp className="h-4 w-4 text-blue-600" /> : 
      <ChevronDown className="h-4 w-4 text-blue-600" />
  }

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty < 30) return 'text-green-600 bg-green-100'
    if (difficulty < 70) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  return (
    <div className="bg-white rounded-lg border">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="text-left p-4 w-12">
                <input
                  type="checkbox"
                  checked={selectedIds.length === keywords.length && keywords.length > 0}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-gray-300"
                />
              </th>
              <th className="text-left p-4">
                <button 
                  onClick={() => onSort('term')}
                  className="flex items-center gap-2 font-medium text-gray-900 hover:text-blue-600"
                >
                  Keyword
                  {getSortIcon('term')}
                </button>
              </th>
              <th className="text-left p-4">
                <button 
                  onClick={() => onSort('project')}
                  className="flex items-center gap-2 font-medium text-gray-900 hover:text-blue-600"
                >
                  Project
                  {getSortIcon('project')}
                </button>
              </th>
              <th className="text-left p-4">
                <button 
                  onClick={() => onSort('position')}
                  className="flex items-center gap-2 font-medium text-gray-900 hover:text-blue-600"
                >
                  Rank
                  {getSortIcon('position')}
                </button>
              </th>
              <th className="text-left p-4">
                <button 
                  onClick={() => onSort('searchVolume')}
                  className="flex items-center gap-2 font-medium text-gray-900 hover:text-blue-600"
                >
                  Volume
                  {getSortIcon('searchVolume')}
                </button>
              </th>
              <th className="text-left p-4">
                <button 
                  onClick={() => onSort('difficulty')}
                  className="flex items-center gap-2 font-medium text-gray-900 hover:text-blue-600"
                >
                  Difficulty
                  {getSortIcon('difficulty')}
                </button>
              </th>
              <th className="text-left p-4">Last Updated</th>
              <th className="text-left p-4 w-24">Actions</th>
            </tr>
          </thead>
          <tbody>
            {keywords.map((keyword) => (
              <tr key={keyword.id} className="border-b hover:bg-gray-50">
                <td className="p-4">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(keyword.id)}
                    onChange={(e) => handleSelectKeyword(keyword.id, e.target.checked)}
                    className="rounded border-gray-300"
                  />
                </td>
                <td className="p-4">
                  <div>
                    <div className="font-medium text-gray-900">{keyword.term}</div>
                    {keyword.url && (
                      <div className="text-sm text-gray-500 truncate max-w-xs">{keyword.url}</div>
                    )}
                  </div>
                </td>
                <td className="p-4">
                  <div>
                    <div className="font-medium text-gray-900">{keyword.project.name}</div>
                    <div className="text-sm text-gray-500">{keyword.project.domain}</div>
                  </div>
                </td>
                <td className="p-4">
                  {getRankDisplay(keyword.position, keyword.change)}
                </td>
                <td className="p-4">
                  <span className="font-medium">{keyword.searchVolume.toLocaleString()}</span>
                </td>
                <td className="p-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(keyword.difficulty)}`}>
                    {keyword.difficulty}
                  </span>
                </td>
                <td className="p-4">
                  <div className="text-sm text-gray-900">
                    {new Date(keyword.lastChecked).toLocaleDateString()}
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(keyword.lastChecked).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toast.success('Keyword details opened')}
                      className="text-gray-400 hover:text-blue-600"
                      title="View details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => toast.success('Edit keyword')}
                      className="text-gray-400 hover:text-blue-600"
                      title="Edit keyword"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t">
          <div className="text-sm text-gray-700">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const BulkActionBar = ({ selectedCount, sticky, onAction }: { 
  selectedCount: number
  sticky: boolean
  onAction: (action: string) => void 
}) => {
  if (selectedCount === 0) return null

  const baseClasses = "bg-blue-600 text-white p-4 rounded-lg flex items-center justify-between shadow-lg"
  const stickyClasses = sticky ? "fixed bottom-4 left-4 right-4 z-50 max-w-4xl mx-auto" : ""

  return (
    <div className={`${baseClasses} ${stickyClasses}`}>
      <div className="flex items-center gap-4">
        <span className="font-medium">{selectedCount} keyword{selectedCount > 1 ? 's' : ''} selected</span>
        <div className="flex gap-2">
          <button
            onClick={() => onAction('edit')}
            className="bg-blue-700 hover:bg-blue-800 px-3 py-1 rounded text-sm flex items-center gap-2"
          >
            <Edit className="h-4 w-4" />
            Edit
          </button>
          <button
            onClick={() => onAction('export')}
            className="bg-blue-700 hover:bg-blue-800 px-3 py-1 rounded text-sm flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          <button
            onClick={() => onAction('delete')}
            className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm flex items-center gap-2"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

const SuggestionsPanel = ({ title, collapsible, suggestions }: { 
  title: string
  collapsible: boolean
  suggestions: KeywordSuggestion[]
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false)

  const getOpportunityColor = (opportunity: string) => {
    switch (opportunity) {
      case 'high': return 'text-green-600 bg-green-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className="bg-white rounded-lg border">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">{title}</h3>
        </div>
        {collapsible && (
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-gray-400 hover:text-gray-600"
          >
            {isCollapsed ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
          </button>
        )}
      </div>

      {!isCollapsed && (
        <div className="p-4">
          <div className="space-y-4">
            {suggestions.map((suggestion, index) => (
              <div key={index} className="border rounded-lg p-3 hover:bg-gray-50">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-gray-900 text-sm">{suggestion.term}</h4>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getOpportunityColor(suggestion.opportunity)}`}>
                    {suggestion.opportunity}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-600">
                  <span>Volume: {suggestion.searchVolume.toLocaleString()}</span>
                  <span>Difficulty: {suggestion.difficulty}</span>
                  <span>CPC: ${suggestion.cpc.toFixed(2)}</span>
                </div>
                <div className="mt-2">
                  <button
                    onClick={() => toast.success(`Added "${suggestion.term}" to tracking`)}
                    className="text-blue-600 hover:text-blue-700 text-xs font-medium"
                  >
                    Add to tracking
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t">
            <button
              onClick={() => toast.success('Generating new keyword suggestions...')}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
              Generate More Suggestions
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function KeywordsPage() {
  const [loading, setLoading] = useState(true)
  const [keywords, setKeywords] = useState<Keyword[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [sortField, setSortField] = useState('term')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  const [currentPage, setCurrentPage] = useState(1)
  const [filters, setFilters] = useState<Record<string, any>>({})
  const itemsPerPage = 10

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setKeywords(mockKeywords)
      setLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  const filteredAndSortedKeywords = useMemo(() => {
    let filtered = keywords.filter(keyword => {
      // Search filter
      if (searchTerm && !keyword.term.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false
      }

      // Project filter
      if (filters.project && keyword.projectId !== filters.project) {
        return false
      }

      // Rank filter
      if (filters.rank) {
        const position = keyword.position
        switch (filters.rank) {
          case '1-3':
            if (!position || position > 3) return false
            break
          case '4-10':
            if (!position || position < 4 || position > 10) return false
            break
          case '11-50':
            if (!position || position < 11 || position > 50) return false
            break
          case '50+':
            if (!position || position <= 50) return false
            break
          case 'unranked':
            if (position !== null) return false
            break
        }
      }

      // Change filter
      if (filters.change) {
        const change = keyword.change
        switch (filters.change) {
          case 'improved':
            if (!change || change <= 0) return false
            break
          case 'declined':
            if (!change || change >= 0) return false
            break
          case 'no-change':
            if (change !== 0) return false
            break
        }
      }

      // Volume filter
      if (filters.volume) {
        const volume = keyword.searchVolume
        switch (filters.volume) {
          case 'high':
            if (volume < 10000) return false
            break
          case 'medium':
            if (volume < 1000 || volume >= 10000) return false
            break
          case 'low':
            if (volume >= 1000) return false
            break
        }
      }

      return true
    })

    // Sort
    filtered.sort((a, b) => {
      let aValue: any, bValue: any

      switch (sortField) {
        case 'term':
          aValue = a.term
          bValue = b.term
          break
        case 'project':
          aValue = a.project.name
          bValue = b.project.name
          break
        case 'position':
          aValue = a.position || 999
          bValue = b.position || 999
          break
        case 'searchVolume':
          aValue = a.searchVolume
          bValue = b.searchVolume
          break
        case 'difficulty':
          aValue = a.difficulty
          bValue = b.difficulty
          break
        default:
          return 0
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase()
        bValue = bValue.toLowerCase()
      }

      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
      }
    })

    return filtered
  }, [keywords, searchTerm, filters, sortField, sortDirection])

  const totalPages = Math.ceil(filteredAndSortedKeywords.length / itemsPerPage)
  const paginatedKeywords = filteredAndSortedKeywords.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const handleFilterChange = (filter: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [filter]: value || undefined
    }))
    setCurrentPage(1)
  }

  const handleBulkAction = (action: string) => {
    switch (action) {
      case 'edit':
        toast.success(`Editing ${selectedIds.length} keywords`)
        break
      case 'export':
        toast.success(`Exporting ${selectedIds.length} keywords`)
        break
      case 'delete':
        setKeywords(prev => prev.filter(k => !selectedIds.includes(k.id)))
        setSelectedIds([])
        toast.success(`Deleted ${selectedIds.length} keywords`)
        break
    }
  }

  const handleAddKeyword = () => {
    toast.success('Add new keyword dialog opened')
  }

  const handleExportAll = () => {
    toast.success('Exporting all keywords...')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <LoadingSkeleton />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Keywords</h1>
                <p className="text-gray-600 mt-2">Manage all keywords across projects with ranking data and suggestions</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleExportAll}
                  className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Export All
                </button>
                <button
                  onClick={handleAddKeyword}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Keyword
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            {/* Main Content */}
            <div className="xl:col-span-3">
              {/* Search and Filters */}
              <div className="mb-6">
                <div className="mb-4">
                  <KeywordSearchBar
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search keywords..."
                    hasAdvanced={true}
                  />
                </div>
                <KeywordFilters
                  filters={['project', 'rank', 'change', 'volume']}
                  activeFilters={filters}
                  onFilterChange={handleFilterChange}
                />
              </div>

              {/* Keywords Table */}
              {paginatedKeywords.length === 0 && !loading ? (
                <div className="bg-white rounded-lg border">
                  <EmptyState
                    message="No keywords match your current filters. Try adjusting your search criteria."
                    actionLabel="Add First Keyword"
                    onAction={handleAddKeyword}
                  />
                </div>
              ) : (
                <KeywordsTable
                  keywords={paginatedKeywords}
                  selectedIds={selectedIds}
                  onSelectionChange={setSelectedIds}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              )}
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
              <SuggestionsPanel
                title="Keyword Opportunities"
                collapsible={true}
                suggestions={mockSuggestions}
              />

              {/* Quick Stats */}
              <div className="bg-white rounded-lg border p-4">
                <h3 className="font-semibold text-gray-900 mb-4">Quick Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Keywords</span>
                    <span className="font-medium">{keywords.length}</span>
                  </div>
                  <div className="flex justify-between">
}
