'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { 
  Download, 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Eye,
  Globe,
  Calendar,
  Users,
  Search,
  BarChart3,
  FileText,
  Settings
} from 'lucide-react'
import { toast } from 'sonner'

// Mock Data
const projectData = {
  id: '1',
  name: 'TechCorp Website',
  domain: 'techcorp.com',
  description: 'Main corporate website tracking',
  createdAt: '2024-01-15',
  isActive: true,
  userId: 'user1'
}

const keywordsData = [
  {
    id: '1',
    term: 'web development services',
    position: 3,
    previousPosition: 5,
    change: 2,
    searchVolume: 2400,
    url: '/services/web-development',
    lastChecked: '2024-01-20T10:30:00Z'
  },
  {
    id: '2',
    term: 'react development company',
    position: 7,
    previousPosition: 8,
    change: 1,
    searchVolume: 1200,
    url: '/services/react-development',
    lastChecked: '2024-01-20T10:30:00Z'
  },
  {
    id: '3',
    term: 'mobile app development',
    position: 12,
    previousPosition: 10,
    change: -2,
    searchVolume: 3200,
    url: '/services/mobile-apps',
    lastChecked: '2024-01-20T10:30:00Z'
  },
  {
    id: '4',
    term: 'custom software solutions',
    position: 5,
    previousPosition: 5,
    change: 0,
    searchVolume: 890,
    url: '/services/custom-software',
    lastChecked: '2024-01-20T10:30:00Z'
  },
  {
    id: '5',
    term: 'digital transformation',
    position: 15,
    previousPosition: 18,
    change: 3,
    searchVolume: 1500,
    url: '/solutions/digital-transformation',
    lastChecked: '2024-01-20T10:30:00Z'
  }
]

const competitorsData = [
  {
    id: '1',
    name: 'DevPro Solutions',
    domain: 'devpro.com',
    averagePosition: 8.5,
    visibility: 75,
    commonKeywords: 23
  },
  {
    id: '2',
    name: 'WebTech Masters',
    domain: 'webtech.com',
    averagePosition: 12.3,
    visibility: 62,
    commonKeywords: 18
  },
  {
    id: '3',
    name: 'Digital Innovators',
    domain: 'digitalinnovators.com',
    averagePosition: 6.2,
    visibility: 85,
    commonKeywords: 31
  }
]

const changesData = [
  {
    id: '1',
    keyword: 'web development services',
    change: 2,
    from: 5,
    to: 3,
    date: '2024-01-20',
    type: 'improvement'
  },
  {
    id: '2',
    keyword: 'mobile app development',
    change: -2,
    from: 10,
    to: 12,
    date: '2024-01-19',
    type: 'decline'
  },
  {
    id: '3',
    keyword: 'digital transformation',
    change: 3,
    from: 18,
    to: 15,
    date: '2024-01-18',
    type: 'improvement'
  }
]

const chartData = {
  labels: ['Jan 1', 'Jan 5', 'Jan 10', 'Jan 15', 'Jan 20'],
  datasets: [
    {
      label: 'Average Position',
      data: [12.5, 11.8, 10.2, 9.5, 8.7],
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37, 99, 235, 0.1)',
      fill: true
    }
  ]
}

interface ProjectDetailPageProps {
  params: {
    id: string
  }
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const [activeTab, setActiveTab] = useState('overview')
  const [sortColumn, setSortColumn] = useState<string>('')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('asc')
    }
  }

  const handleExportData = () => {
    toast.success('Data exported successfully!')
  }

  const handleAddKeyword = () => {
    toast.success('Add keyword dialog would open here')
  }

  const handleAddCompetitor = () => {
    toast.success('Add competitor dialog would open here')
  }

  const handleGenerateReport = () => {
    toast.success('Report generation started!')
  }

  const getChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-4 w-4 text-green-500" />
    if (change < 0) return <TrendingDown className="h-4 w-4 text-red-500" />
    return <Minus className="h-4 w-4 text-gray-500" />
  }

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600 bg-green-50'
    if (change < 0) return 'text-red-600 bg-red-50'
    return 'text-gray-600 bg-gray-50'
  }

  const ProjectHeader = () => (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div>
              <CardTitle className="text-2xl font-bold text-gray-900">{projectData.name}</CardTitle>
              <div className="flex items-center space-x-4 mt-2">
                <div className="flex items-center text-gray-600">
                  <Globe className="h-4 w-4 mr-2" />
                  <span>{projectData.domain}</span>
                </div>
                <Badge variant={projectData.isActive ? 'default' : 'secondary'}>
                  {projectData.isActive ? 'Active' : 'Inactive'}
                </Badge>
                <div className="flex items-center text-gray-600">
                  <Calendar className="h-4 w-4 mr-2" />
                  <span>Created {new Date(projectData.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={handleExportData}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" onClick={handleGenerateReport}>
              <FileText className="h-4 w-4 mr-2" />
              Generate Report
            </Button>
            <Button variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </CardHeader>
    </Card>
  )

  const RankingSummaryChart = () => (
    <Card>
      <CardHeader>
        <CardTitle>Ranking Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg">
          <div className="text-center">
            <BarChart3 className="h-16 w-16 text-blue-500 mx-auto mb-4" />
            <p className="text-lg font-semibold text-gray-700">Average Position Trending Up</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">8.7</p>
            <p className="text-sm text-gray-500 mt-1">+2.3 positions this week</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  const TopKeywordsTable = () => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Top Keywords</CardTitle>
          <Button onClick={handleAddKeyword}>
            <Plus className="h-4 w-4 mr-2" />
            Add Keyword
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('term')}
                >
                  Keyword
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('position')}
                >
                  Position
                </TableHead>
                <TableHead>Change</TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('searchVolume')}
                >
                  Volume
                </TableHead>
                <TableHead>URL</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {keywordsData.slice(0, 10).map((keyword) => (
                <TableRow key={keyword.id}>
                  <TableCell className="font-medium">{keyword.term}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono">
                      #{keyword.position}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getChangeIcon(keyword.change)}
                      <span className={`text-sm px-2 py-1 rounded ${getChangeColor(keyword.change)}`}>
                        {keyword.change > 0 ? '+' : ''}{keyword.change}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>{keyword.searchVolume.toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-gray-600 max-w-xs truncate">
                    {keyword.url}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )

  const CompetitorChart = () => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Competitor Analysis</CardTitle>
          <Button onClick={handleAddCompetitor}>
            <Plus className="h-4 w-4 mr-2" />
            Add Competitor
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {competitorsData.map((competitor) => (
            <div key={competitor.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <h3 className="font-semibold">{competitor.name}</h3>
                <p className="text-sm text-gray-600">{competitor.domain}</p>
              </div>
              <div className="flex items-center space-x-6">
                <div className="text-center">
                  <p className="text-sm text-gray-500">Avg Position</p>
                  <p className="font-semibold">{competitor.averagePosition}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">Visibility</p>
                  <p className="font-semibold">{competitor.visibility}%</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">Common Keywords</p>
                  <p className="font-semibold">{competitor.commonKeywords}</p>
                </div>
                <div className="w-24 h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 transition-all"
                    style={{ width: `${competitor.visibility}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )

  const ChangesTimeline = () => (
    <Card>
      <CardHeader>
        <CardTitle>Recent Changes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {changesData.map((change) => (
            <div key={change.id} className="flex items-center space-x-4 p-4 border rounded-lg">
              <div className="flex-shrink-0">
                {getChangeIcon(change.change)}
              </div>
              <div className="flex-1">
                <p className="font-medium">{change.keyword}</p>
                <p className="text-sm text-gray-600">
                  Moved from #{change.from} to #{change.to}
                </p>
              </div>
              <div className="text-right">
                <p className={`text-sm font-medium ${change.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {change.change > 0 ? '+' : ''}{change.change} positions
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(change.date).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <ProjectHeader />
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center space-x-2">
            <BarChart3 className="h-4 w-4" />
            <span>Overview</span>
          </TabsTrigger>
          <TabsTrigger value="keywords" className="flex items-center space-x-2">
            <Search className="h-4 w-4" />
            <span>Keywords</span>
          </TabsTrigger>
          <TabsTrigger value="competitors" className="flex items-center space-x-2">
            <Users className="h-4 w-4" />
            <span>Competitors</span>
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Reports</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <RankingSummaryChart />
            </div>
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Keywords</span>
                    <span className="font-semibold">{keywordsData.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Average Position</span>
                    <span className="font-semibold">8.7</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Top 10 Rankings</span>
                    <span className="font-semibold text-green-600">3</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Competitors</span>
                    <span className="font-semibold">{competitorsData.length}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TopKeywordsTable />
            <ChangesTimeline />
          </div>
          
          <CompetitorChart />
        </TabsContent>

        <TabsContent value="keywords" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <TopKeywordsTable />
          </div>
        </TabsContent>

        <TabsContent value="competitors" className="space-y-6">
          <CompetitorChart />
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6 text-center">
                    <FileText className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                    <h3 className="font-semibold mb-2">Weekly Report</h3>
                    <p className="text-sm text-gray-600 mb-4">Comprehensive weekly performance analysis</p>
                    <Button size="sm">Generate</Button>
                  </CardContent>
                </Card>
                
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6 text-center">
                    <BarChart3 className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <h3 className="font-semibold mb-2">Keyword Report</h3>
                    <p className="text-sm text-gray-600 mb-4">Detailed keyword ranking analysis</p>
                    <Button size="sm">Generate</Button>
                  </CardContent>
                </Card>
                
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6 text-center">
                    <Users className="h-12 w-12 text-purple-500 mx-auto mb-4" />
                    <h3 className="font-semibold mb-2">Competitor Report</h3>
                    <p className="text-sm text-gray-600 mb-4">Competitor comparison and insights</p>
                    <Button size="sm">Generate</Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}