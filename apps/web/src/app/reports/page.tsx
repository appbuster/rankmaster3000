'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, FileText, Download, Share2, Copy, Play, Pause, Edit, Trash2, Plus, BarChart3, Table, TrendingUp, PieChart, DragDropIcon, Eye, Settings, Clock, Users } from 'lucide-react';
import { toast } from 'sonner';

interface Report {
  id: string;
  name: string;
  type: 'template' | 'saved';
  config: string;
  createdAt: Date;
  lastGeneratedAt: Date | null;
  userId: string;
  projectId: string;
  description?: string;
  schedule?: string;
  status?: 'active' | 'paused';
}

interface ReportWidget {
  id: string;
  type: 'chart' | 'table' | 'metric' | 'pie';
  title: string;
  config: any;
  position: { x: number; y: number };
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  widgets: ReportWidget[];
  preview: string;
}

const mockReportTemplates: ReportTemplate[] = [
  {
    id: '1',
    name: 'Marketing Overview',
    description: 'Comprehensive marketing performance metrics',
    category: 'Marketing',
    widgets: [],
    preview: 'marketing-overview'
  },
  {
    id: '2',
    name: 'Sales Performance',
    description: 'Sales metrics and revenue tracking',
    category: 'Sales',
    widgets: [],
    preview: 'sales-performance'
  },
  {
    id: '3',
    name: 'Website Analytics',
    description: 'Traffic, conversions, and user behavior',
    category: 'Analytics',
    widgets: [],
    preview: 'website-analytics'
  },
  {
    id: '4',
    name: 'Social Media Report',
    description: 'Social platform metrics and engagement',
    category: 'Social Media',
    widgets: [],
    preview: 'social-media'
  },
  {
    id: '5',
    name: 'ROI Analysis',
    description: 'Return on investment and profitability',
    category: 'Finance',
    widgets: [],
    preview: 'roi-analysis'
  }
];

const mockSavedReports: Report[] = [
  {
    id: '1',
    name: 'Q4 Marketing Report',
    type: 'saved',
    config: '{"widgets": [], "dateRange": "quarter"}',
    createdAt: new Date('2024-01-15'),
    lastGeneratedAt: new Date('2024-01-20'),
    userId: 'user1',
    projectId: 'project1',
    schedule: 'Weekly',
    status: 'active'
  },
  {
    id: '2',
    name: 'Monthly Sales Dashboard',
    type: 'saved',
    config: '{"widgets": [], "dateRange": "month"}',
    createdAt: new Date('2024-01-10'),
    lastGeneratedAt: new Date('2024-01-18'),
    userId: 'user1',
    projectId: 'project1',
    schedule: 'Monthly',
    status: 'active'
  },
  {
    id: '3',
    name: 'Website Traffic Analysis',
    type: 'saved',
    config: '{"widgets": [], "dateRange": "week"}',
    createdAt: new Date('2024-01-05'),
    lastGeneratedAt: new Date('2024-01-19'),
    userId: 'user1',
    projectId: 'project1',
    schedule: 'Daily',
    status: 'paused'
  },
  {
    id: '4',
    name: 'Client Performance Summary',
    type: 'saved',
    config: '{"widgets": [], "dateRange": "month"}',
    createdAt: new Date('2024-01-01'),
    lastGeneratedAt: new Date('2024-01-17'),
    userId: 'user1',
    projectId: 'project1',
    schedule: 'Bi-weekly',
    status: 'active'
  },
  {
    id: '5',
    name: 'ROI Tracking Report',
    type: 'saved',
    config: '{"widgets": [], "dateRange": "quarter"}',
    createdAt: new Date('2023-12-28'),
    lastGeneratedAt: new Date('2024-01-16'),
    userId: 'user1',
    projectId: 'project1',
    schedule: 'Monthly',
    status: 'active'
  }
];

const availableWidgets = [
  { id: 'chart', icon: BarChart3, title: 'Bar Chart', description: 'Display data in bar format' },
  { id: 'line', icon: TrendingUp, title: 'Line Chart', description: 'Show trends over time' },
  { id: 'pie', icon: PieChart, title: 'Pie Chart', description: 'Visualize proportions' },
  { id: 'table', icon: Table, title: 'Data Table', description: 'Tabular data display' },
];

export default function ReportsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [reports, setReports] = useState<Report[]>([]);
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [isBuilderMode, setIsBuilderMode] = useState(false);
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [draggedWidget, setDraggedWidget] = useState<string | null>(null);
  const [builderWidgets, setBuilderWidgets] = useState<ReportWidget[]>([]);
  const [reportName, setReportName] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'schedule'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setReports(mockSavedReports);
      setTemplates(mockReportTemplates);
      
      const today = new Date();
      const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      setDateRange({
        from: lastWeek.toISOString().split('T')[0],
        to: today.toISOString().split('T')[0]
      });
      
      setIsLoading(false);
    };
    loadData();
  }, []);

  const handleCreateReport = () => {
    if (!reportName.trim()) {
      toast.error('Please enter a report name');
      return;
    }

    const newReport: Report = {
      id: Date.now().toString(),
      name: reportName,
      type: 'saved',
      config: JSON.stringify({ widgets: builderWidgets, dateRange }),
      createdAt: new Date(),
      lastGeneratedAt: null,
      userId: 'user1',
      projectId: 'project1',
      schedule: 'Manual',
      status: 'active'
    };

    setReports(prev => [newReport, ...prev]);
    setIsBuilderMode(false);
    setReportName('');
    setBuilderWidgets([]);
    toast.success('Report created successfully');
  };

  const handleEditReport = (report: Report) => {
    setSelectedReport(report);
    setReportName(report.name);
    try {
      const config = JSON.parse(report.config);
      setBuilderWidgets(config.widgets || []);
      if (config.dateRange) {
        setDateRange(config.dateRange);
      }
    } catch (e) {
      setBuilderWidgets([]);
    }
    setIsBuilderMode(true);
  };

  const handleDeleteReport = (reportId: string) => {
    setReports(prev => prev.filter(r => r.id !== reportId));
    toast.success('Report deleted');
  };

  const handleDuplicateReport = (report: Report) => {
    const duplicatedReport: Report = {
      ...report,
      id: Date.now().toString(),
      name: `${report.name} (Copy)`,
      createdAt: new Date(),
      lastGeneratedAt: null
    };
    setReports(prev => [duplicatedReport, ...prev]);
    toast.success('Report duplicated');
  };

  const handleToggleSchedule = (reportId: string) => {
    setReports(prev => prev.map(report => 
      report.id === reportId 
        ? { ...report, status: report.status === 'active' ? 'paused' : 'active' }
        : report
    ));
    toast.success('Schedule updated');
  };

  const handleExport = (format: 'PDF' | 'Excel' | 'Email') => {
    toast.success(`Exporting report as ${format}...`);
  };

  const handleDragStart = (widgetType: string) => {
    setDraggedWidget(widgetType);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedWidget) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const newWidget: ReportWidget = {
        id: Date.now().toString(),
        type: draggedWidget as any,
        title: `${draggedWidget.charAt(0).toUpperCase() + draggedWidget.slice(1)} Widget`,
        config: {},
        position: { x, y }
      };
      
      setBuilderWidgets(prev => [...prev, newWidget]);
      setDraggedWidget(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const removeWidget = (widgetId: string) => {
    setBuilderWidgets(prev => prev.filter(w => w.id !== widgetId));
  };

  const sortedReports = [...reports].sort((a, b) => {
    let aValue: any, bValue: any;
    
    switch (sortBy) {
      case 'name':
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
        break;
      case 'date':
        aValue = a.createdAt.getTime();
        bValue = b.createdAt.getTime();
        break;
      case 'schedule':
        aValue = a.schedule || '';
        bValue = b.schedule || '';
        break;
      default:
        return 0;
    }
    
    if (sortOrder === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <div className="h-8 bg-gray-200 rounded animate-pulse mb-2"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-1/3"></div>
          </div>
          
          <div className="mb-6 flex gap-4">
            <div className="h-10 bg-gray-200 rounded animate-pulse w-64"></div>
            <div className="h-10 bg-gray-200 rounded animate-pulse w-32"></div>
            <div className="h-10 bg-gray-200 rounded animate-pulse w-32"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-lg border p-4">
                <div className="h-6 bg-gray-200 rounded animate-pulse mb-4"></div>
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-20 bg-gray-200 rounded animate-pulse"></div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg border p-4">
                <div className="h-6 bg-gray-200 rounded animate-pulse mb-4"></div>
                <div className="space-y-3">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-16 bg-gray-200 rounded animate-pulse"></div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg border p-6 h-96">
                <div className="h-full bg-gray-200 rounded animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports</h1>
          <p className="text-gray-600">Generate and manage automated and custom reports</p>
        </div>

        <div className="mb-6 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex gap-2">
              <input
                type="date"
                value={dateRange.from}
                onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="py-2 text-gray-500">to</span>
              <input
                type="date"
                value={dateRange.to}
                onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => handleExport('PDF')}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                PDF
              </button>
              <button
                onClick={() => handleExport('Excel')}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Excel
              </button>
              <button
                onClick={() => handleExport('Email')}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                Email
              </button>
            </div>
          </div>

          <button
            onClick={() => setIsBuilderMode(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Report
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-lg border">
              <div className="p-4 border-b">
                <h3 className="text-lg font-semibold text-gray-900">Report Templates</h3>
              </div>
              <div className="p-4">
                {templates.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No templates available</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {templates.map((template) => (
                      <div
                        key={template.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors hover:border-blue-500 ${
                          selectedTemplate?.id === template.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                        }`}
                        onClick={() => setSelectedTemplate(template)}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-gray-900">{template.name}</h4>
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                            {template.category}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{template.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg border">
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Saved Reports</h3>
                <div className="flex gap-2">
                  <select
                    value={`${sortBy}-${sortOrder}`}
                    onChange={(e) => {
                      const [newSortBy, newSortOrder] = e.target.value.split('-') as [typeof sortBy, typeof sortOrder];
                      setSortBy(newSortBy);
                      setSortOrder(newSortOrder);
                    }}
                    className="text-sm border border-gray-300 rounded px-2 py-1"
                  >
                    <option value="date-desc">Newest First</option>
                    <option value="date-asc">Oldest First</option>
                    <option value="name-asc">Name A-Z</option>
                    <option value="name-desc">Name Z-A</option>
                    <option value="schedule-asc">Schedule A-Z</option>
                  </select>
                </div>
              </div>
              <div className="p-4">
                {sortedReports.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No saved reports</p>
                    <p className="text-sm">Create your first report to get started</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sortedReports.map((report) => (
                      <div
                        key={report.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors hover:border-blue-500 ${
                          selectedReport?.id === report.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                        }`}
                        onClick={() => setSelectedReport(report)}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-gray-900">{report.name}</h4>
                          <div className="flex gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditReport(report);
                              }}
                              className="p-1 hover:bg-gray-100 rounded"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4 text-gray-500" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDuplicateReport(report);
                              }}
                              className="p-1 hover:bg-gray-100 rounded"
                              title="Duplicate"
                            >
                              <Copy className="w-4 h-4 text-gray-500" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleSchedule(report.id);
                              }}
                              className="p-1 hover:bg-gray-100 rounded"
                              title={report.status === 'active' ? 'Pause' : 'Resume'}
                            >
                              {report.status === 'active' ? (
                                <Pause className="w-4 h-4 text-gray-500" />
                              ) : (
                                <Play className="w-4 h-4 text-gray-500" />
                              )}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteReport(report.id);
                              }}
                              className="p-1 hover:bg-gray-100 rounded"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{report.schedule}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>{report.createdAt.toLocaleDateString()}</span>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            report.status === 'active' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {report.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border h-full">
              {isBuilderMode ? (
                <div className="h-full flex flex-col">
                  <div className="p-4 border-b flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Report Builder</h3>
                      <input
                        type="text"
                        placeholder="Report name..."
                        value={reportName}
                        onChange={(e) => setReportName(e.target.value)}
                        className="mt-2 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleCreateReport}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Save Report
                      </button>
                      <button
                        onClick={() => {
                          setIsBuilderMode(false);
                          setReportName('');
                          setBuilderWidgets([]);
                          setSelectedReport(null);
                        }}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex-1 flex">
                    <div className="w-64 border-r p-4">
                      <h4 className="font-medium text-gray-900 mb-3">Widgets</h4>
                      <div className="space-y-2">
                        {availableWidgets.map((widget) => (
                          <div
                            key={widget.id}
                            draggable
                            onDragStart={() => handleDragStart(widget.id)}
                            className="p-3 border border-gray-200 rounded-lg cursor-move hover:border-blue-500 transition-colors"
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <widget.icon className="w-4 h-4 text-gray-600" />
                              <span className="font-medium text-sm">{widget.title}</span>
                            </div>
                            <p className="text-xs text-gray-500">{widget.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div
                      className="flex-1 p-4 relative min-h-96"
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                    >
                      {builderWidgets.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                          <div className="text-center">
                            <DragDropIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                            <p className="text-lg font-medium">Drag widgets here</p>
                            <p className="text-sm">Build your report by dragging widgets from the left panel</p>
                          </div>
                        </div>
                      ) : (
                        <div className="h-full">
                          {builderWidgets.map((widget) => (
                            <div
                              key={widget.id}
                              className="absolute bg-white border border-gray-300 rounded-lg p-4 min-w-48 min-h-32"
                              style={{ 
                                left: Math.min(widget.position.x, 500), 
                                top: Math.min(widget.position.y, 300) 
                              }}
                            >
                              <div className="flex justify-between items-center mb-2">
                                <span className="font-medium text-sm">{widget.title}</span>
                                <button
                                  onClick={() => removeWidget(widget.id)}
                                  className="text-red-500 hover:bg-red-50 p-1 rounded"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                              <div className="h-20 bg-gray-100 rounded flex items-center justify-center text-sm text-gray-500">
                                Widget Preview
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col">
                  <div className="p-4 border-b flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {selectedReport ? 'Report Preview' : selectedTemplate ? 'Template Preview' : 'Report Preview'}
                    </h3>
                    <div className="flex gap-2">
                      <button className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 transition-colors flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        Preview
                      </button>
                      {selectedReport && (
                        <button
                          onClick={() => handleEditReport(selectedReport)}
                          className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 transition-colors flex items-center gap-1"
                        >
                          <Settings className="w-4 h-4" />
                          Edit
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex-1 p-6">
                    {selectedReport ? (
                      <div className="h-full">
                        <div className="mb-6">
                          <h4 className="text-xl font-semibold text-gray-900 mb-2">{selectedReport.name}</h4>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>Created: {selectedReport.createdAt.toLocaleDateString()}</span>
                            <span>Schedule: {selectedReport.schedule}</span>
                            <span>Last Generated: {selectedReport.lastGeneratedAt?.toLocaleDateString() || 'Never'}</span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 h-96">
                          <div className="bg-gray-50 rounded-lg p-4">
                            <h5 className="font-medium text-gray-900 mb-2">Revenue Trend</h5>
                            <div className="h-32 bg-white rounded border flex items-center justify-center text-gray-500">
                              <TrendingUp className="w-8 h-8" />
                            </div>
                            <div className="mt-2 text-sm text-gray-600">
                              <span className="text-green-600">↑ 12.5%</span> vs last period
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 rounded-lg p-4">
                            <h5 className="font-medium text-gray-900 mb-2">Performance Metrics</h5>
                            <div className="h-32 bg-white rounded border flex items-center justify-center text-gray-500">
                              <BarChart3 className="w-8 h-8" />
                            </div>
                            <div className="mt-2 text-sm text-gray-600">
                              <span className="text-blue-600">98.5%</span> success rate
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 rounded-lg p-4">
                            <h5 className="font-medium text-gray-900 mb-2">Channel Distribution</h5>
                            <div className="h-32 bg-white rounded border flex items-center justify-center text-gray-500">
                              <PieChart className="w-8 h-8" />
                            </div>
                            <div className="mt-2 text-sm text-gray-600">
                              Top channel: <span className="font-medium">Email (45%)</span>
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 rounded-lg p-4">
                            <h5 className="font-medium text-gray-900 mb-2">Data Summary</h5>
                            <div className="h-32 bg-white rounded border flex items-center justify-center text-gray-500">
                              <Table className="w-8 h-8" />
                            </div>
                            <div className="mt-2 text-sm text-gray-600">
                              <span className="text-gray-900">1,234</span> total records
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : selectedTemplate ? (
                      <div className="h-full">
                        <div className="mb-6">
                          <h4 className="text-xl font-semibold text-gray-900 mb-2">{selectedTemplate.name}</h4>
                          <p className="text-gray-600">{selectedTemplate.description}</p>
                          <div className="mt-4">
                            <button
                              onClick={() => {
                                setReportName(selectedTemplate.name);
                                setIsBuilderMode(true);
                                setSelectedTemplate(null);
                              }}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                              Use This Template
                            </button>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 h-80">
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="h-full bg-white rounded border flex items-center justify-center text-gray-400">
                              Template Preview
                            </div>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="h-full bg-white rounded border flex items-center justify-center text-gray-400">
                              Sample Content
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex items-center justify-center text-gray-500">
                        <div className="text-center">
                          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                          <h4 className="text-lg font-medium text-gray-900 mb-2">Select a report or template</h4>
                          <p>Choose a saved report or template from the left panel to preview it here</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}