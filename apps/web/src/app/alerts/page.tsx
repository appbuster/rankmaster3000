'use client'

import { useState, useMemo } from 'react'
import { Plus, Bell, Settings, Play, Pause, Trash2, Check, Clock, Filter, AlertTriangle, Info, AlertCircle, Zap } from 'lucide-react'
import { toast } from 'sonner'

interface Alert {
  id: string
  type: 'ranking_drop' | 'ranking_gain' | 'traffic_drop' | 'traffic_spike'
  condition: string
  isActive: boolean
  lastTriggeredAt: Date | null
  createdAt: Date
  keywordId: string
}

interface AlertRule {
  id: string
  name: string
  active: boolean
  type: 'ranking_drop' | 'ranking_gain' | 'traffic_drop' | 'traffic_spike'
  condition: string
  notificationMethods: string[]
  keyword: string
  threshold: number
  createdAt: Date
}

interface AlertHistoryItem {
  id: string
  title: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  triggered: Date
  read: boolean
  message: string
  ruleName: string
  keyword: string
}

const mockAlertRules: AlertRule[] = [
  {
    id: '1',
    name: 'Ranking Drop Alert',
    active: true,
    type: 'ranking_drop',
    condition: 'Position drops by more than 5',
    notificationMethods: ['email', 'slack'],
    keyword: 'best running shoes',
    threshold: 5,
    createdAt: new Date('2024-01-15')
  },
  {
    id: '2',
    name: 'Traffic Spike Monitor',
    active: true,
    type: 'traffic_spike',
    condition: 'Traffic increases by more than 50%',
    notificationMethods: ['email'],
    keyword: 'athletic wear',
    threshold: 50,
    createdAt: new Date('2024-01-20')
  },
  {
    id: '3',
    name: 'Critical Ranking Loss',
    active: false,
    type: 'ranking_drop',
    condition: 'Falls out of top 10',
    notificationMethods: ['email', 'sms', 'slack'],
    keyword: 'workout equipment',
    threshold: 10,
    createdAt: new Date('2024-02-01')
  },
  {
    id: '4',
    name: 'Performance Boost Alert',
    active: true,
    type: 'ranking_gain',
    condition: 'Moves into top 3 positions',
    notificationMethods: ['email'],
    keyword: 'fitness tracker',
    threshold: 3,
    createdAt: new Date('2024-02-05')
  },
  {
    id: '5',
    name: 'Traffic Drop Warning',
    active: true,
    type: 'traffic_drop',
    condition: 'Traffic decreases by more than 30%',
    notificationMethods: ['email', 'slack'],
    keyword: 'yoga mats',
    threshold: 30,
    createdAt: new Date('2024-02-10')
  }
]

const mockAlertHistory: AlertHistoryItem[] = [
  {
    id: '1',
    title: 'Ranking Drop Detected',
    severity: 'high',
    triggered: new Date('2024-03-15T10:30:00'),
    read: false,
    message: 'Keyword "best running shoes" dropped from position 3 to 8',
    ruleName: 'Ranking Drop Alert',
    keyword: 'best running shoes'
  },
  {
    id: '2',
    title: 'Traffic Spike Alert',
    severity: 'medium',
    triggered: new Date('2024-03-14T14:22:00'),
    read: true,
    message: 'Traffic for "athletic wear" increased by 75% in the last hour',
    ruleName: 'Traffic Spike Monitor',
    keyword: 'athletic wear'
  },
  {
    id: '3',
    title: 'Performance Improvement',
    severity: 'low',
    triggered: new Date('2024-03-13T09:15:00'),
    read: true,
    message: 'Keyword "fitness tracker" moved to position 2',
    ruleName: 'Performance Boost Alert',
    keyword: 'fitness tracker'
  },
  {
    id: '4',
    title: 'Critical Ranking Loss',
    severity: 'critical',
    triggered: new Date('2024-03-12T16:45:00'),
    read: false,
    message: 'Keyword "workout equipment" fell to position 15',
    ruleName: 'Critical Ranking Loss',
    keyword: 'workout equipment'
  },
  {
    id: '5',
    title: 'Traffic Drop Warning',
    severity: 'medium',
    triggered: new Date('2024-03-11T11:20:00'),
    read: true,
    message: 'Traffic for "yoga mats" decreased by 40% compared to last week',
    ruleName: 'Traffic Drop Warning',
    keyword: 'yoga mats'
  },
  {
    id: '6',
    title: 'Ranking Improvement',
    severity: 'low',
    triggered: new Date('2024-03-10T13:30:00'),
    read: true,
    message: 'Keyword "best running shoes" improved by 3 positions',
    ruleName: 'Ranking Drop Alert',
    keyword: 'best running shoes'
  },
  {
    id: '7',
    title: 'Traffic Anomaly Detected',
    severity: 'high',
    triggered: new Date('2024-03-09T08:45:00'),
    read: false,
    message: 'Unusual traffic pattern detected for "athletic wear"',
    ruleName: 'Traffic Spike Monitor',
    keyword: 'athletic wear'
  }
]

export default function AlertsPage() {
  const [alertRules, setAlertRules] = useState<AlertRule[]>(mockAlertRules)
  const [alertHistory, setAlertHistory] = useState<AlertHistoryItem[]>(mockAlertHistory)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedRuleIds, setSelectedRuleIds] = useState<string[]>([])
  const [selectedHistoryIds, setSelectedHistoryIds] = useState<string[]>([])
  const [severityFilter, setSeverityFilter] = useState<string>('all')
  const [isLoading, setIsLoading] = useState(false)
  const [editingRule, setEditingRule] = useState<AlertRule | null>(null)
  
  const [newRule, setNewRule] = useState({
    name: '',
    type: 'ranking_drop' as const,
    condition: '',
    keyword: '',
    threshold: 0,
    notificationMethods: ['email'] as string[]
  })

  const filteredHistory = useMemo(() => {
    if (severityFilter === 'all') return alertHistory
    return alertHistory.filter(alert => alert.severity === severityFilter)
  }, [alertHistory, severityFilter])

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertCircle className="w-4 h-4 text-red-500" />
      case 'high': return <AlertTriangle className="w-4 h-4 text-orange-500" />
      case 'medium': return <Bell className="w-4 h-4 text-yellow-500" />
      case 'low': return <Info className="w-4 h-4 text-blue-500" />
      default: return <Bell className="w-4 h-4" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-50 border-red-200 text-red-800'
      case 'high': return 'bg-orange-50 border-orange-200 text-orange-800'
      case 'medium': return 'bg-yellow-50 border-yellow-200 text-yellow-800'
      case 'low': return 'bg-blue-50 border-blue-200 text-blue-800'
      default: return 'bg-gray-50 border-gray-200 text-gray-800'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'ranking_drop': return <AlertTriangle className="w-4 h-4 text-red-500" />
      case 'ranking_gain': return <Zap className="w-4 h-4 text-green-500" />
      case 'traffic_drop': return <AlertCircle className="w-4 h-4 text-orange-500" />
      case 'traffic_spike': return <Bell className="w-4 h-4 text-blue-500" />
      default: return <Bell className="w-4 h-4" />
    }
  }

  const toggleRuleActive = (ruleId: string) => {
    setAlertRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, active: !rule.active } : rule
    ))
    toast.success('Alert rule updated')
  }

  const deleteRule = (ruleId: string) => {
    setAlertRules(prev => prev.filter(rule => rule.id !== ruleId))
    toast.success('Alert rule deleted')
  }

  const markAsRead = (alertIds: string[]) => {
    setAlertHistory(prev => prev.map(alert => 
      alertIds.includes(alert.id) ? { ...alert, read: true } : alert
    ))
    setSelectedHistoryIds([])
    toast.success(`${alertIds.length} alert(s) marked as read`)
  }

  const deleteAlerts = (alertIds: string[]) => {
    setAlertHistory(prev => prev.filter(alert => !alertIds.includes(alert.id)))
    setSelectedHistoryIds([])
    toast.success(`${alertIds.length} alert(s) deleted`)
  }

  const snoozeAlerts = (alertIds: string[]) => {
    setSelectedHistoryIds([])
    toast.success(`${alertIds.length} alert(s) snoozed for 1 hour`)
  }

  const createRule = () => {
    if (!newRule.name || !newRule.keyword) {
      toast.error('Please fill in all required fields')
      return
    }

    const rule: AlertRule = {
      id: Date.now().toString(),
      ...newRule,
      active: true,
      condition: `${newRule.condition} (threshold: ${newRule.threshold})`,
      createdAt: new Date()
    }

    setAlertRules(prev => [rule, ...prev])
    setNewRule({
      name: '',
      type: 'ranking_drop',
      condition: '',
      keyword: '',
      threshold: 0,
      notificationMethods: ['email']
    })
    setShowCreateModal(false)
    toast.success('Alert rule created successfully')
  }

  const updateRule = () => {
    if (!editingRule) return

    setAlertRules(prev => prev.map(rule => 
      rule.id === editingRule.id ? editingRule : rule
    ))
    setEditingRule(null)
    toast.success('Alert rule updated successfully')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg p-6 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3 mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg p-6 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Alert Management</h1>
          <p className="text-gray-600">Manage ranking alerts and notification rules</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Alert Rules Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Alert Rules</h2>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create Alert
              </button>
            </div>

            {selectedRuleIds.length > 0 && (
              <div className="flex items-center gap-2 p-4 bg-blue-50 rounded-lg">
                <span className="text-sm text-blue-700">{selectedRuleIds.length} rule(s) selected</span>
                <button
                  onClick={() => {
                    selectedRuleIds.forEach(id => deleteRule(id))
                    setSelectedRuleIds([])
                  }}
                  className="ml-auto px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                >
                  Delete Selected
                </button>
              </div>
            )}

            <div className="space-y-3">
              {alertRules.length === 0 ? (
                <div className="bg-white rounded-lg p-8 text-center">
                  <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Alert Rules</h3>
                  <p className="text-gray-500 mb-4">Create your first alert rule to get notified about ranking changes</p>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                    Create Alert Rule
                  </button>
                </div>
              ) : (
                alertRules.map(rule => (
                  <div key={rule.id} className="bg-white rounded-lg p-4 border border-gray-200 hover:border-gray-300 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={selectedRuleIds.includes(rule.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedRuleIds(prev => [...prev, rule.id])
                            } else {
                              setSelectedRuleIds(prev => prev.filter(id => id !== rule.id))
                            }
                          }}
                          className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex items-center gap-2">
                          {getTypeIcon(rule.type)}
                          <h3 className="font-medium text-gray-900">{rule.name}</h3>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 text-xs rounded-full ${rule.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                          {rule.active ? 'Active' : 'Inactive'}
                        </span>
                        <button
                          onClick={() => toggleRuleActive(rule.id)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          {rule.active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => setEditingRule(rule)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Settings className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteRule(rule.id)}
                          className="p-1 text-gray-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="ml-7 space-y-2">
                      <p className="text-sm text-gray-600">{rule.condition}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>Keyword: {rule.keyword}</span>
                        <span>Methods: {rule.notificationMethods.join(', ')}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Alert History Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Alert History</h2>
              <div className="flex items-center gap-2">
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Severities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
                <Filter className="w-4 h-4 text-gray-400" />
              </div>
            </div>

            {selectedHistoryIds.length > 0 && (
              <div className="flex items-center gap-2 p-4 bg-blue-50 rounded-lg">
                <span className="text-sm text-blue-700">{selectedHistoryIds.length} alert(s) selected</span>
                <div className="ml-auto flex gap-2">
                  <button
                    onClick={() => markAsRead(selectedHistoryIds)}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                  >
                    Mark Read
                  </button>
                  <button
                    onClick={() => snoozeAlerts(selectedHistoryIds)}
                    className="px-3 py-1 bg-yellow-600 text-white text-sm rounded hover:bg-yellow-700"
                  >
                    Snooze
                  </button>
                  <button
                    onClick={() => deleteAlerts(selectedHistoryIds)}
                    className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {filteredHistory.length === 0 ? (
                <div className="bg-white rounded-lg p-8 text-center">
                  <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Alert History</h3>
                  <p className="text-gray-500">Alert notifications will appear here when triggered</p>
                </div>
              ) : (
                filteredHistory.map(alert => (
                  <div key={alert.id} className={`bg-white rounded-lg p-4 border transition-colors ${alert.read ? 'border-gray-200' : 'border-blue-200 bg-blue-50/30'}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={selectedHistoryIds.includes(alert.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedHistoryIds(prev => [...prev, alert.id])
                            } else {
                              setSelectedHistoryIds(prev => prev.filter(id => id !== alert.id))
                            }
                          }}
                          className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex items-center gap-2">
                          {getSeverityIcon(alert.severity)}
                          <h3 className="font-medium text-gray-900">{alert.title}</h3>
                          {!alert.read && <div className="w-2 h-2 bg-blue-600 rounded-full"></div>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 text-xs rounded border ${getSeverityColor(alert.severity)}`}>
                          {alert.severity}
                        </span>
                        <button
                          onClick={() => markAsRead([alert.id])}
                          className="p-1 text-gray-400 hover:text-green-600"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => snoozeAlerts([alert.id])}
                          className="p-1 text-gray-400 hover:text-yellow-600"
                        >
                          <Clock className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="ml-7 space-y-2">
                      <p className="text-sm text-gray-700">{alert.message}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>Rule: {alert.ruleName}</span>
                        <span>Keyword: {alert.keyword}</span>
                        <span>{alert.triggered.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Create Alert Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Alert Rule</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rule Name</label>
                  <input
                    type="text"
                    value={newRule.name}
                    onChange={(e) => setNewRule(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter rule name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Alert Type</label>
                  <select
                    value={newRule.type}
                    onChange={(e) => setNewRule(prev => ({ ...prev, type: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="ranking_drop">Ranking Drop</option>
                    <option value="ranking_gain">Ranking Gain</option>
                    <option value="traffic_drop">Traffic Drop</option>
                    <option value="traffic_spike">Traffic Spike</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Keyword</label>
                  <input
                    type="text"
                    value={newRule.keyword}
                    onChange={(e) => setNewRule(prev => ({ ...prev, keyword: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter keyword to monitor"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Threshold</label>
                  <input
                    type="number"
                    value={newRule.threshold}
                    onChange={(e) => setNewRule(prev => ({ ...prev, threshold: parseInt(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter threshold value"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                  <input
                    type="text"
                    value={newRule.condition}
                    onChange={(e) => setNewRule(prev => ({ ...prev, condition: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe the alert condition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notification Methods</label>
                  <div className="space-y-2">
                    {['email', 'sms', 'slack'].map(method => (
                      <label key={method} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={newRule.notificationMethods.includes(method)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewRule(prev => ({
                                ...prev,
                                notificationMethods: [...prev.notificationMethods, method]
                              }))
                            } else {
                              setNewRule(prev => ({
                                ...prev,
                                notificationMethods: prev.notificationMethods.filter(m => m !== method)
                              }))
                            }
                          }}
                          className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 capitalize">{method}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={createRule}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Create Alert
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Alert Modal */}
        {editingRule && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Alert Rule</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rule Name</label>
                  <input
                    type="text"
                    value={editingRule.name}
                    onChange={(e) => setEditingRule(prev => prev ? ({ ...prev, name: e.target.value }) : null)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Alert Type</label>
                  <select
                    value={editingRule.type}
                    onChange={(e) => setEditingRule(prev => prev ? ({ ...prev, type: e.target.value as any }) : null)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="ranking_drop">Ranking Drop</option>
                    <option value="ranking_gain">Ranking Gain</option>
                    <option value="traffic_drop">Traffic Drop</option>
                    <option value="traffic_spike">Traffic Spike</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Keyword</label>
                  <input
                    type="text"
                    value={editingRule.keyword}
                    onChange={(e) => setEditingRule(prev => prev ? ({ ...prev, keyword: e.target.value }) : null)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Threshold</label>
                  <input
                    type="number"
                    value={editingRule.threshold}
                    onChange={(e) => setEditingRule(prev => prev ? ({ ...prev, threshold: parseInt(e.target.value) || 0 }) : null)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notification Methods</label>
                  <div className="space-y-2">
                    {['email', 'sms', 'slack'].map(method => (
                      <label key={method} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={editingRule.notificationMethods.includes(method)}
                          onChange={(e) => {
                            if (!editingRule) return
                            if (e.target.checked) {
                              setEditingRule({
                                ...editingRule,
                                notificationMethods: [...editingRule.notificationMethods, method]
                              })
                            } else {
                              setEditingRule({
                                ...editingRule,
                                notificationMethods: editingRule.notificationMethods.filter(m => m !== method)
                              })
                            }
                          }}
                          className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 capitalize">{method}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setEditingRule(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={updateRule}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Update Alert
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}