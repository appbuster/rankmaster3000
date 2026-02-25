'use client'

import { useState, useEffect } from 'react'
import { Search, Filter, Plus, MoreHorizontal, Edit, Copy, Trash2, Eye, Globe, TrendingUp, Calendar, Check, X } from 'lucide-react'
import { toast } from 'sonner'

interface Project {
  id: string
  name: string
  domain: string
  description?: string
  industry: string
  status: 'active' | 'paused' | 'completed'
  keywordCount: number
  avgRanking: number
  createdAt: string
  isActive: boolean
  lastUpdated: string
  userId: string
}

const mockProjects: Project[] = [
  {
    id: '1',
    name: 'E-commerce Store',
    domain: 'example-store.com',
    description: 'Online retail website for fashion products',
    industry: 'E-commerce',
    status: 'active',
    keywordCount: 245,
    avgRanking: 12.5,
    createdAt: '2024-01-15T10:00:00Z',
    isActive: true,
    lastUpdated: '2024-03-15T14:30:00Z',
    userId: 'user1'
  },
  {
    id: '2',
    name: 'Tech Blog',
    domain: 'techinsights.com',
    description: 'Technology news and reviews platform',
    industry: 'Technology',
    status: 'active',
    keywordCount: 156,
    avgRanking: 8.3,
    createdAt: '2024-02-01T09:15:00Z',
    isActive: true,
    lastUpdated: '2024-03-14T16:45:00Z',
    userId: 'user1'
  },
  {
    id: '3',
    name: 'Local Restaurant',
    domain: 'bistro-centrale.com',
    description: 'Fine dining restaurant website',
    industry: 'Food & Beverage',
    status: 'paused',
    keywordCount: 89,
    avgRanking: 15.7,
    createdAt: '2024-01-20T11:30:00Z',
    isActive: false,
    lastUpdated: '2024-03-10T12:20:00Z',
    userId: 'user1'
  },
  {
    id: '4',
    name: 'Fitness App',
    domain: 'fittracker.app',
    description: 'Mobile fitness tracking application',
    industry: 'Health & Fitness',
    status: 'active',
    keywordCount: 312,
    avgRanking: 6.2,
    createdAt: '2024-02-10T14:45:00Z',
    isActive: true,
    lastUpdated: '2024-03-15T18:00:00Z',
    userId: 'user1'
  },
  {
    id: '5',
    name: 'Real Estate Platform',
    domain: 'propfinder.com',
    description: 'Property listings and real estate services',
    industry: 'Real Estate',
    status: 'active',
    keywordCount: 428,
    avgRanking: 9.8,
    createdAt: '2024-01-05T08:20:00Z',
    isActive: true,
    lastUpdated: '2024-03-15T10:15:00Z',
    userId: 'user1'
  },
  {
    id: '6',
    name: 'Educational Platform',
    domain: 'learnmore.edu',
    description: 'Online learning and course platform',
    industry: 'Education',
    status: 'completed',
    keywordCount: 198,
    avgRanking: 11.4,
    createdAt: '2023-12-15T13:10:00Z',
    isActive: false,
    lastUpdated: '2024-02-28T15:30:00Z',
    userId: 'user1'
  },
  {
    id: '7',
    name: 'Photography Studio',
    domain: 'capturemoments.com',
    description: 'Professional photography services',
    industry: 'Creative',
    status: 'active',
    keywordCount: 67,
    avgRanking: 7.9,
    createdAt: '2024-02-20T16:00:00Z',
    isActive: true,
    lastUpdated: '2024-03-13T11:45:00Z',
    userId: 'user1'
  },
  {
    id: '8',
    name: 'SaaS Dashboard',
    domain: 'analytics-pro.com',
    description: 'Business analytics and reporting tool',
    industry: 'Software',
    status: 'active',
    keywordCount: 534,
    avgRanking: 5.6,
    createdAt: '2024-01-25T12:30:00Z',
    isActive: true,
    lastUpdated: '2024-03-15T20:10:00Z',
    userId: 'user1'
  }
]

const industries = ['All Industries', 'E-commerce', 'Technology', 'Food & Beverage', 'Health & Fitness', 'Real Estate', 'Education', 'Creative', 'Software']
const statuses = ['All Status', 'active', 'paused', 'completed']

const SearchBar = ({ placeholder, value, onChange }: { placeholder: string, value: string, onChange: (value: string) => void }) => {
  return (
    <div className="relative flex-1 max-w-md">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
      />
    </div>
  )
}

const FilterBar = ({ filters, activeFilters, onFilterChange }: { 
  filters: string[], 
  activeFilters: Record<string, string>, 
  onFilterChange: (filter: string, value: string) => void 
}) => {
  return (
    <div className="flex gap-3 items-center">
      <Filter className="text-gray-500 w-4 h-4" />
      <select 
        value={activeFilters.status || 'All Status'} 
        onChange={(e) => onFilterChange('status', e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
      >
        {statuses.map(status => (
          <option key={status} value={status}>{status}</option>
        ))}
      </select>
      <select 
        value={activeFilters.industry || 'All Industries'} 
        onChange={(e) => onFilterChange('industry', e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
      >
        {industries.map(industry => (
          <option key={industry} value={industry}>{industry}</option>
        ))}
      </select>
      <select 
        value={activeFilters.dateCreated || 'All Time'} 
        onChange={(e) => onFilterChange('dateCreated', e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
      >
        <option value="All Time">All Time</option>
        <option value="Last 7 days">Last 7 days</option>
        <option value="Last 30 days">Last 30 days</option>
        <option value="Last 3 months">Last 3 months</option>
      </select>
    </div>
  )
}

const ProjectCard = ({ project, isSelected, onSelect, onAction }: { 
  project: Project, 
  isSelected: boolean, 
  onSelect: (id: string) => void,
  onAction: (action: string, project: Project) => void 
}) => {
  const [showMenu, setShowMenu] = useState(false)
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'paused': return 'bg-yellow-100 text-yellow-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getRankingColor = (ranking: number) => {
    if (ranking <= 3) return 'text-green-600'
    if (ranking <= 10) return 'text-yellow-600'
    return 'text-red-600'
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    })
  }

  return (
    <div className={`bg-white rounded-lg border-2 p-6 hover:shadow-md transition-all duration-200 relative ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3 flex-1">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onSelect(project.id)}
            className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg text-gray-900 truncate mb-1">{project.name}</h3>
            <div className="flex items-center gap-1 text-gray-600 mb-2">
              <Globe className="w-4 h-4" />
              <span className="text-sm truncate">{project.domain}</span>
            </div>
            {project.description && (
              <p className="text-sm text-gray-500 line-clamp-2 mb-3">{project.description}</p>
            )}
          </div>
        </div>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <MoreHorizontal className="w-4 h-4 text-gray-500" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[120px]">
              <button
                onClick={() => {
                  onAction('view', project)
                  setShowMenu(false)
                }}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                View
              </button>
              <button
                onClick={() => {
                  onAction('edit', project)
                  setShowMenu(false)
                }}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => {
                  onAction('duplicate', project)
                  setShowMenu(false)
                }}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
              >
                <Copy className="w-4 h-4" />
                Duplicate
              </button>
              <button
                onClick={() => {
                  onAction('delete', project)
                  setShowMenu(false)
                }}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-red-600"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
            {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
          </span>
          <span className="text-xs text-gray-500">{project.industry}</span>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
          <div className="text-center">
            <div className="text-xl font-bold text-gray-900">{project.keywordCount}</div>
            <div className="text-xs text-gray-500">Keywords</div>
          </div>
          <div className="text-center">
            <div className={`text-xl font-bold ${getRankingColor(project.avgRanking)}`}>
              {project.avgRanking.toFixed(1)}
            </div>
            <div className="text-xs text-gray-500">Avg Ranking</div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500 pt-2">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            Created {formatDate(project.createdAt)}
          </div>
          <div>
            Updated {formatDate(project.lastUpdated)}
          </div>
        </div>
      </div>
    </div>
  )
}

const ProjectGrid = ({ projects, selectedProjects, onSelectProject, onProjectAction }: { 
  projects: Project[], 
  selectedProjects: string[], 
  onSelectProject: (id: string) => void,
  onProjectAction: (action: string, project: Project) => void 
}) => {
  if (projects.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="bg-gray-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
          <Globe className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
        <p className="text-gray-500 mb-6">Get started by creating your first project to track keywords and rankings.</p>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
          Create Your First Project
        </button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      {projects.map(project => (
        <ProjectCard 
          key={project.id} 
          project={project} 
          isSelected={selectedProjects.includes(project.id)}
          onSelect={onSelectProject}
          onAction={onProjectAction}
        />
      ))}
    </div>
  )
}

const BulkActions = ({ variant, disabled, selectedCount, onAction }: { 
  variant: string, 
  disabled: boolean, 
  selectedCount: number,
  onAction: (action: string) => void 
}) => {
  const [showMenu, setShowMenu] = useState(false)

  if (disabled) {
    return (
      <button 
        disabled
        className="px-4 py-2 border border-gray-300 text-gray-400 rounded-lg cursor-not-allowed"
      >
        Bulk Actions
      </button>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
      >
        Bulk Actions ({selectedCount})
      </button>
      {showMenu && (
        <div className="absolute left-0 top-10 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[160px]">
          <button
            onClick={() => {
              onAction('activate')
              setShowMenu(false)
            }}
            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-green-600" />
            Activate Selected
          </button>
          <button
            onClick={() => {
              onAction('pause')
              setShowMenu(false)
            }}
            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
          >
            <X className="w-4 h-4 text-yellow-600" />
            Pause Selected
          </button>
          <button
            onClick={() => {
              onAction('delete')
              setShowMenu(false)
            }}
            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-red-600"
          >
            <Trash2 className="w-4 h-4" />
            Delete Selected
          </button>
        </div>
      )}
    </div>
  )
}

const CreateProjectButton = ({ variant, size, onClick }: { variant: string, size: string, onClick: () => void }) => {
  return (
    <button
      onClick={onClick}
      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
    >
      <Plus className="w-5 h-5" />
      Create Project
    </button>
  )
}

const LoadingSkeleton = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-3 flex-1">
              <div className="w-4 h-4 bg-gray-300 rounded mt-1"></div>
              <div className="flex-1">
                <div className="h-5 bg-gray-300 rounded mb-2 w-3/4"></div>
                <div className="h-4 bg-gray-300 rounded mb-3 w-1/2"></div>
                <div className="h-3 bg-gray-300 rounded mb-1 w-full"></div>
                <div className="h-3 bg-gray-300 rounded w-2/3"></div>
              </div>
            </div>
            <div className="w-6 h-6 bg-gray-300 rounded"></div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-6 bg-gray-300 rounded w-16"></div>
              <div className="h-4 bg-gray-300 rounded w-20"></div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
              <div className="text-center">
                <div className="h-6 bg-gray-300 rounded mb-1"></div>
                <div className="h-3 bg-gray-300 rounded"></div>
              </div>
              <div className="text-center">
                <div className="h-6 bg-gray-300 rounded mb-1"></div>
                <div className="h-3 bg-gray-300 rounded"></div>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2">
              <div className="h-3 bg-gray-300 rounded w-24"></div>
              <div className="h-3 bg-gray-300 rounded w-20"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({})
  const [selectedProjects, setSelectedProjects] = useState<string[]>([])

  useEffect(() => {
    // Simulate API call
    const loadProjects = async () => {
      setLoading(true)
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate network delay
      setProjects(mockProjects)
      setLoading(false)
    }

    loadProjects()
  }, [])

  const filteredProjects = projects.filter(project => {
    const matchesSearch = !searchQuery || 
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.industry.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = !activeFilters.status || 
      activeFilters.status === 'All Status' ||
      project.status === activeFilters.status

    const matchesIndustry = !activeFilters.industry || 
      activeFilters.industry === 'All Industries' ||
      project.industry === activeFilters.industry

    const matchesDate = !activeFilters.dateCreated || 
      activeFilters.dateCreated === 'All Time'
      // Additional date filtering logic would go here

    return matchesSearch && matchesStatus && matchesIndustry && matchesDate
  })

  const handleFilterChange = (filter: string, value: string) => {
    setActiveFilters(prev => ({
      ...prev,
      [filter]: value === `All ${filter}` || value === 'All Time' || value === 'All Status' || value === 'All Industries' ? '' : value
    }))
  }

  const handleSelectProject = (id: string) => {
    setSelectedProjects(prev => 
      prev.includes(id) 
        ? prev.filter(projectId => projectId !== id)
        : [...prev, id]
    )
  }

  const handleSelectAll = () => {
    if (selectedProjects.length === filteredProjects.length) {
      setSelectedProjects([])
    } else {
      setSelectedProjects(filteredProjects.map(p => p.id))
    }
  }

  const handleProjectAction = (action: string, project: Project) => {
    switch (action) {
      case 'view':
        toast.success(`Viewing project: ${project.name}`)
        break
      case 'edit':
        toast.success(`Editing project: ${project.name}`)
        break
      case 'duplicate':
        const duplicatedProject = {
          ...project,
          id: Date.now().toString(),
          name: `${project.name} (Copy)`,
          createdAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString()
        }
        setProjects(prev => [duplicatedProject, ...prev])
        toast.success(`Project duplicated: ${project.name}`)
        break
      case 'delete':
        setProjects(prev => prev.filter(p => p.id !== project.id))
        toast.success(`Project deleted: ${project.name}`)
        break
      default:
        break
    }
  }

  const handleBulkAction = (action: string) => {
    const selectedCount = selectedProjects.length
    
    switch (action) {
      case 'activate':
        setProjects(prev => prev.map(project => 
          selectedProjects.includes(project.id) 
            ? { ...project, status: 'active' as const, isActive: true }
            : project
        ))
        toast.success(`${selectedCount} project(s) activated`)
        break
      case 'pause':
        setProjects(prev => prev.map(project => 
          selectedProjects.includes(project.id) 
            ? { ...project, status: 'paused' as const, isActive: false }
            : project
        ))
        toast.success(`${selectedCount} project(s) paused`)
        break
      case 'delete':
        setProjects(prev => prev.filter(project => !selectedProjects.includes(project.id)))
        toast.success(`${selectedCount} project(s) deleted`)
        break
      default:
        break
    }
    
    setSelectedProjects([])
  }

  const handleCreateProject = () => {
    toast.success('Opening project creation form...')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Projects</h1>
          <p className="text-gray-600">Manage and track your SEO projects with comprehensive keyword monitoring and ranking analysis.</p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 items-center flex-1 w-full lg:w-auto">
              <SearchBar 
                placeholder="Search projects..." 
                value={searchQuery}
                onChange={setSearchQuery}
              />
              <FilterBar 
                filters={['status', 'industry', 'dateCreated']}
                activeFilters={activeFilters}
                onFilterChange={handleFilterChange}
              />
            </div>
            <div className="flex gap-3 w-full lg:w-auto justify-end">
              <BulkActions 
                variant="outline"
                disabled={selectedProjects.length === 0}
                selectedCount={selectedProjects.length}
                onAction={handleBulkAction}
              />
              <CreateProjectButton 
                variant="primary"
                size="lg"
                onClick={handleCreateProject}
              />
            </div>
          </div>
          
          {/* Select All */}
          {!loading && filteredProjects.length > 0 && (
            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
              <input
                type="checkbox"
                checked={selectedProjects.length === filteredProjects.length}
                onChange={handleSelectAll}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-600">
                Select all {filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''}
              </span>
              {selectedProjects.length > 0 && (
                <span className="text-sm text-blue-600 ml-2">
                  ({selectedProjects.length} selected)
                </span>
              )}
            </div>
          )}
        </div>

        {/* Results Summary */}
        {!loading && (
          <div className="mb-6 flex items-center justify-between">
            <p className="text-gray-600">
              Showing {filteredProjects.length} of {projects.length} project{projects.length !== 1 ? 's' : ''}
              {searchQuery && ` matching "${searchQuery}"`}
            </p>
            {(activeFilters.status || activeFilters.industry || activeFilters.dateCreated) && (
              <button
                onClick={() => setActiveFilters({})}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Project Grid */}
        {loading ? (
          <LoadingSkeleton />
        ) : (
          <ProjectGrid 
            projects={filteredProjects}
            selectedProjects={selectedProjects}
            onSelectProject={handleSelectProject}
            onProjectAction={handleProjectAction}
          />
        )}

        {/* Stats Footer */}
        {!loading && projects.length > 0 && (
          <div className="mt-8 bg-white rounded-lg border border-gray-200 p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{projects.length}</div>
                <div className="text-sm text-gray-500">Total Projects</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {projects.filter(p => p.status === 'active').length}
                </div>
                <div className="text-sm text-gray-500">Active Projects</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {projects.reduce((sum, p) => sum + p.keywordCount, 0)}
                </div>
                <div className="text-sm text-gray-500">Total Keywords</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {(projects.reduce((sum, p) => sum + p.avgRanking, 0) / projects.length).toFixed(1)}
                </div>
                <div className="text-sm text-gray-500">Avg Ranking</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}