'use client'

import { useState } from 'react'
import { 
  User, 
  Bell, 
  Key, 
  CreditCard, 
  Users, 
  Settings as SettingsIcon,
  Save,
  X,
  Copy,
  RefreshCw,
  Plus,
  Mail,
  Shield,
  Trash2,
  Eye,
  EyeOff,
  Camera,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import { toast } from 'sonner'

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('account')
  const [loading, setLoading] = useState(false)
  const [showApiKey, setShowApiKey] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [showInviteForm, setShowInviteForm] = useState(false)

  // Mock data
  const user = {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    plan: 'Professional',
    createdAt: '2024-01-15',
    lastLoginAt: '2024-01-20'
  }

  const [userSettings, setUserSettings] = useState({
    emailNotifications: true,
    pushNotifications: false,
    weeklyReports: true,
    rankingAlerts: true,
    teamUpdates: false,
    securityAlerts: true
  })

  const [profile, setProfile] = useState({
    name: user.name,
    email: user.email,
    company: 'Acme Corp',
    timezone: 'UTC-8'
  })

  const apiKeys = [
    {
      id: '1',
      name: 'Production API',
      key: 'sk_live_1234567890abcdef',
      created: '2024-01-15',
      lastUsed: '2024-01-20',
      permissions: ['read', 'write']
    },
    {
      id: '2',
      name: 'Development API',
      key: 'sk_dev_abcdef1234567890',
      created: '2024-01-10',
      lastUsed: '2024-01-18',
      permissions: ['read']
    }
  ]

  const [teamMembers, setTeamMembers] = useState([
    {
      id: '1',
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: 'Owner',
      status: 'Active',
      joinedAt: '2024-01-15',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face'
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      role: 'Admin',
      status: 'Active',
      joinedAt: '2024-01-16',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=40&h=40&fit=crop&crop=face'
    },
    {
      id: '3',
      name: 'Mike Johnson',
      email: 'mike.johnson@example.com',
      role: 'Member',
      status: 'Pending',
      joinedAt: '2024-01-18',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face'
    },
    {
      id: '4',
      name: 'Sarah Wilson',
      email: 'sarah.wilson@example.com',
      role: 'Member',
      status: 'Active',
      joinedAt: '2024-01-17',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face'
    }
  ])

  const settingsNavItems = [
    { id: 'account', label: 'Account', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'api', label: 'API Access', icon: Key },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'team', label: 'Team', icon: Users }
  ]

  const handleSaveProfile = async () => {
    setLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    toast.success('Profile updated successfully')
    setLoading(false)
  }

  const handleNotificationToggle = (key: string) => {
    setUserSettings(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }))
    toast.success('Notification preferences updated')
  }

  const copyApiKey = (key: string) => {
    navigator.clipboard.writeText(key)
    toast.success('API key copied to clipboard')
  }

  const regenerateApiKey = (keyId: string) => {
    toast.success('API key regenerated successfully')
  }

  const deleteApiKey = (keyId: string) => {
    toast.success('API key deleted successfully')
  }

  const inviteTeamMember = async () => {
    if (!inviteEmail) {
      toast.error('Please enter an email address')
      return
    }

    setLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const newMember = {
      id: String(teamMembers.length + 1),
      name: inviteEmail.split('@')[0],
      email: inviteEmail,
      role: 'Member',
      status: 'Pending',
      joinedAt: new Date().toISOString().split('T')[0],
      avatar: `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face`
    }

    setTeamMembers(prev => [...prev, newMember])
    setInviteEmail('')
    setShowInviteForm(false)
    setLoading(false)
    toast.success('Team member invited successfully')
  }

  const updateMemberRole = (memberId: string, newRole: string) => {
    setTeamMembers(prev => 
      prev.map(member => 
        member.id === memberId ? { ...member, role: newRole } : member
      )
    )
    toast.success('Member role updated')
  }

  const removeMember = (memberId: string) => {
    setTeamMembers(prev => prev.filter(member => member.id !== memberId))
    toast.success('Team member removed')
  }

  const SettingsNav = () => (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen p-6">
      <div className="flex items-center gap-2 mb-8">
        <SettingsIcon className="w-6 h-6 text-blue-600" />
        <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
      </div>
      
      <nav className="space-y-2">
        {settingsNavItems.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === item.id
                  ? 'bg-blue-50 text-blue-600 border border-blue-200'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          )
        })}
      </nav>
    </div>
  )

  const AccountPanel = () => (
    <div className="space-y-8">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Profile Information</h3>
        
        <div className="space-y-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-20 h-20 rounded-lg object-cover"
              />
              <button className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors">
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <div>
              <h4 className="font-medium text-gray-900">{user.name}</h4>
              <p className="text-gray-600">{user.email}</p>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mt-2">
                {user.plan} Plan
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company
              </label>
              <input
                type="text"
                value={profile.company}
                onChange={(e) => setProfile(prev => ({ ...prev, company: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Timezone
              </label>
              <select
                value={profile.timezone}
                onChange={(e) => setProfile(prev => ({ ...prev, timezone: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="UTC-8">Pacific Time (UTC-8)</option>
                <option value="UTC-5">Eastern Time (UTC-5)</option>
                <option value="UTC+0">GMT (UTC+0)</option>
                <option value="UTC+1">Central European (UTC+1)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              <p>Account created: {user.createdAt}</p>
              <p>Last login: {user.lastLoginAt}</p>
            </div>
            <div className="flex gap-3">
              <button className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Search Console Integration</h3>
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Google Search Console</h4>
              <p className="text-sm text-gray-600">Connected and syncing data</p>
            </div>
          </div>
          <button className="px-4 py-2 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
            Manage
          </button>
        </div>
      </div>
    </div>
  )

  const NotificationsPanel = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Notification Preferences</h3>
      
      <div className="space-y-6">
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Email Notifications</h4>
          
          <div className="space-y-4">
            {[
              { key: 'emailNotifications', label: 'Email notifications', description: 'Receive notifications via email' },
              { key: 'weeklyReports', label: 'Weekly reports', description: 'Get weekly ranking summary reports' },
              { key: 'rankingAlerts', label: 'Ranking alerts', description: 'Alerts when rankings change significantly' },
              { key: 'securityAlerts', label: 'Security alerts', description: 'Important account security notifications' }
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h5 className="font-medium text-gray-900">{item.label}</h5>
                  <p className="text-sm text-gray-600">{item.description}</p>
                </div>
                <button
                  onClick={() => handleNotificationToggle(item.key)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    userSettings[item.key as keyof typeof userSettings]
                      ? 'bg-blue-600'
                      : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      userSettings[item.key as keyof typeof userSettings]
                        ? 'translate-x-6'
                        : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Push Notifications</h4>
          
          <div className="space-y-4">
            {[
              { key: 'pushNotifications', label: 'Push notifications', description: 'Receive push notifications in your browser' },
              { key: 'teamUpdates', label: 'Team updates', description: 'Notifications about team member activities' }
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h5 className="font-medium text-gray-900">{item.label}</h5>
                  <p className="text-sm text-gray-600">{item.description}</p>
                </div>
                <button
                  onClick={() => handleNotificationToggle(item.key)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    userSettings[item.key as keyof typeof userSettings]
                      ? 'bg-blue-600'
                      : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      userSettings[item.key as keyof typeof userSettings]
                        ? 'translate-x-6'
                        : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  const APIPanel = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">API Keys</h3>
            <p className="text-gray-600">Manage your API keys for integrating with external tools</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" />
            Generate New Key
          </button>
        </div>

        <div className="space-y-4">
          {apiKeys.map((apiKey) => (
            <div key={apiKey.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-medium text-gray-900">{apiKey.name}</h4>
                  <p className="text-sm text-gray-600">Created {apiKey.created} • Last used {apiKey.lastUsed}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                    {apiKey.permissions.join(', ')}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex-1 flex items-center bg-gray-50 rounded-lg p-3">
                  <code className="flex-1 text-sm text-gray-900 font-mono">
                    {showApiKey ? apiKey.key : '••••••••••••••••••••••••••••••••'}
                  </code>
                  <button
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="p-1 text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                
                <button
                  onClick={() => copyApiKey(apiKey.key)}
                  className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                  title="Copy API key"
                >
                  <Copy className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => regenerateApiKey(apiKey.id)}
                  className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                  title="Regenerate API key"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => deleteApiKey(apiKey.id)}
                  className="p-2 text-red-500 hover:text-red-700 transition-colors"
                  title="Delete API key"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">API Documentation</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">RESTful API</h4>
            <p className="text-sm text-blue-700 mb-3">Access ranking data, manage keywords, and retrieve reports via REST endpoints.</p>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View Documentation →
            </button>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-medium text-green-900 mb-2">Webhooks</h4>
            <p className="text-sm text-green-700 mb-3">Get real-time notifications when ranking changes occur.</p>
            <button className="text-green-600 hover:text-green-700 text-sm font-medium">
              Setup Webhooks →
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  const BillingPanel = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Current Plan</h3>
        
        <div className="flex items-center justify-between p-6 bg-blue-50 rounded-lg border border-blue-200">
          <div>
            <h4 className="text-xl font-semibold text-blue-900">Professional Plan</h4>
            <p className="text-blue-700">$29/month • Billed monthly</p>
            <div className="mt-3 space-y-1">
              <div className="flex items-center gap-2 text-sm text-blue-700">
                <CheckCircle className="w-4 h-4" />
                Up to 1,000 keywords
              </div>
              <div className="flex items-center gap-2 text-sm text-blue-700">
                <CheckCircle className="w-4 h-4" />
                Daily ranking updates
              </div>
              <div className="flex items-center gap-2 text-sm text-blue-700">
                <CheckCircle className="w-4 h-4" />
                White label reports
              </div>
              <div className="flex items-center gap-2 text-sm text-blue-700">
                <CheckCircle className="w-4 h-4" />
                API access
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-900">$29</div>
            <div className="text-blue-700">per month</div>
            <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Upgrade Plan
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Billing History</h3>
        
        <div className="space-y-3">
          {[
            { date: '2024-01-01', amount: '$29.00', status: 'Paid', invoice: 'INV-2024-001' },
            { date: '2023-12-01', amount: '$29.00', status: 'Paid', invoice: 'INV-2023-012' },
            { date: '2023-11-01', amount: '$29.00', status: 'Paid', invoice: 'INV-2023-011' },
            { date: '2023-10-01', amount: '$29.00', status: 'Paid', invoice: 'INV-2023-010' }
          ].map((invoice, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <div>
                  <div className="font-medium text-gray-900">{invoice.invoice}</div>
                  <div className="text-sm text-gray-600">{invoice.date}</div>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  invoice.status === 'Paid' 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-red-100 text-red-700'
                }`}>
                  {invoice.status}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-medium text-gray-900">{invoice.amount}</span>
                <button className="text-blue-600 hover:text-blue-700 text-sm">
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">White Label Reports</h3>
        <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h4 className="font-medium text-purple-900">White Label Enabled</h4>
              <p className="text-sm text-purple-700">Create branded reports for your clients</p>
            </div>
          </div>
          <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            Customize Branding
          </button>
        </div>
      </div>
    </div>
  )

  const TeamPanel = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Team Members</h3>
          <p className="text-gray-600">Manage team access and permissions</p>
        </div>
        <button
          onClick={() => setShowInviteForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Invite Member
        </button>
      </div>

      {showInviteForm && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-4">Invite Team Member</h4>
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="email"
                placeholder="Enter email address"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <button
              onClick={inviteTeamMember}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Mail className="w-4 h-4" />
              )}
              Send Invite
            </button>
            <button
              onClick={() => setShowInviteForm(false)}
              className="p-3 text-gray-500 hover:text-gray-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-900">Member</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-900">Role</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-900">Status</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-900">Joined</th>
              <th className="text-right px-4 py-3 text-sm font-medium text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {teamMembers.map((member) => (
              <tr key={member.id} className="hover:bg-gray-50">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-8 h-8 rounded-lg object-cover"
                    />
                    <div>
                      <div className="font-medium text-gray-900">{member.name}</div>
                      <div className="text-sm text-gray-600">{member.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <select
                    value={member.role}
                    onChange={(e) => updateMemberRole(member.id, e.target.value)}
                    disabled={member.role === 'Owner'}
                    className="text-sm border border-gray-300 rounded px-3 py-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                  >
                    <option value="Owner">Owner</option>
                    <option value="Admin">Admin</option>
                    <option value="Member">Member</option>
                  </select>
                </td>
                <td className="px-4 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    member.status === 'Active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {member.status}
                  </span>
                </td>
                <td className="px-4 py-4 text-sm text-gray-600">
                  {member.joinedAt}
                </td>
                <td className="px-4 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {member.role !== 'Owner' && (
                      <>
                        <button
                          onClick={() => removeMember(member.id)}
                          className="p-2 text-red-500 hover:text-red-700 transition-colors"
                          title="Remove member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {teamMembers.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No team members yet</h4>
            <p className="text-gray-600 mb-4">Invite team members to collaborate on your projects</p>
            <button
              onClick={() => setShowInviteForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Invite Your First Member
            </button>
          </div>
        )}
      </div>
    </div>
  )

  const renderActivePanel = () => {
    switch (activeTab) {
      case 'account':
        return <AccountPanel />
      case 'notifications':
        return <NotificationsPanel />
      case 'api':
        return <APIPanel />
      case 'billing':
        return <BillingPanel />
      case 'team':
        return <TeamPanel />
      default:
        return <AccountPanel />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <SettingsNav />
      
      <div className="flex-1 p-8">
        <div className="max-w-4xl">
          {renderActivePanel()}
        </div>
      </div>
    </div>
  )
}