'use client';

import { useState, useEffect } from 'react';
import { Search, ChevronRight, ChevronDown, Copy, Check, Play, Eye, EyeOff, Settings, Code, Book, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface APIEndpoint {
  id: string;
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  summary: string;
  description: string;
  category: string;
  parameters: APIParameter[];
  requestBody?: APIRequestBody;
  responses: APIResponse[];
}

interface APIParameter {
  name: string;
  in: 'query' | 'path' | 'header';
  required: boolean;
  type: string;
  description: string;
  example?: string;
}

interface APIRequestBody {
  required: boolean;
  content: {
    [contentType: string]: {
      schema: any;
      example: any;
    };
  };
}

interface APIResponse {
  statusCode: number;
  description: string;
  example: any;
}

const mockEndpoints: APIEndpoint[] = [
  {
    id: '1',
    path: '/api/rankings',
    method: 'GET',
    summary: 'Get Rankings',
    description: 'Retrieve a list of rankings with optional filtering and pagination.',
    category: 'Rankings',
    parameters: [
      {
        name: 'page',
        in: 'query',
        required: false,
        type: 'integer',
        description: 'Page number for pagination',
        example: '1'
      },
      {
        name: 'limit',
        in: 'query',
        required: false,
        type: 'integer',
        description: 'Number of items per page',
        example: '10'
      },
      {
        name: 'category',
        in: 'query',
        required: false,
        type: 'string',
        description: 'Filter by category',
        example: 'technology'
      }
    ],
    responses: [
      {
        statusCode: 200,
        description: 'Successful response',
        example: {
          data: [
            {
              id: 1,
              title: 'Best Programming Languages 2024',
              category: 'technology',
              items: [
                { rank: 1, name: 'JavaScript', score: 95 },
                { rank: 2, name: 'Python', score: 92 },
                { rank: 3, name: 'TypeScript', score: 89 }
              ],
              createdAt: '2024-01-15T10:30:00Z'
            }
          ],
          pagination: {
            page: 1,
            limit: 10,
            total: 50,
            totalPages: 5
          }
        }
      }
    ]
  },
  {
    id: '2',
    path: '/api/rankings/{id}',
    method: 'GET',
    summary: 'Get Ranking by ID',
    description: 'Retrieve a specific ranking by its unique identifier.',
    category: 'Rankings',
    parameters: [
      {
        name: 'id',
        in: 'path',
        required: true,
        type: 'string',
        description: 'Unique ranking identifier',
        example: '123'
      }
    ],
    responses: [
      {
        statusCode: 200,
        description: 'Successful response',
        example: {
          id: 123,
          title: 'Top 10 Web Frameworks',
          description: 'A comprehensive ranking of popular web frameworks',
          category: 'technology',
          items: [
            { rank: 1, name: 'React', score: 98 },
            { rank: 2, name: 'Vue.js', score: 94 },
            { rank: 3, name: 'Angular', score: 91 }
          ],
          createdAt: '2024-01-15T10:30:00Z',
          updatedAt: '2024-01-16T14:22:00Z'
        }
      },
      {
        statusCode: 404,
        description: 'Ranking not found',
        example: {
          error: 'Ranking not found',
          message: 'No ranking exists with the provided ID'
        }
      }
    ]
  },
  {
    id: '3',
    path: '/api/rankings',
    method: 'POST',
    summary: 'Create Ranking',
    description: 'Create a new ranking with items and metadata.',
    category: 'Rankings',
    parameters: [],
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
              category: { type: 'string' },
              items: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    score: { type: 'number' }
                  }
                }
              }
            }
          },
          example: {
            title: 'Best Coffee Shops',
            description: 'Top coffee shops in the city',
            category: 'food',
            items: [
              { name: 'Blue Bottle Coffee', score: 95 },
              { name: 'Stumptown Coffee', score: 92 },
              { name: 'Intelligentsia', score: 89 }
            ]
          }
        }
      }
    },
    responses: [
      {
        statusCode: 201,
        description: 'Ranking created successfully',
        example: {
          id: 456,
          title: 'Best Coffee Shops',
          description: 'Top coffee shops in the city',
          category: 'food',
          items: [
            { rank: 1, name: 'Blue Bottle Coffee', score: 95 },
            { rank: 2, name: 'Stumptown Coffee', score: 92 },
            { rank: 3, name: 'Intelligentsia', score: 89 }
          ],
          createdAt: '2024-01-16T09:15:00Z'
        }
      }
    ]
  },
  {
    id: '4',
    path: '/api/rankings/{id}',
    method: 'PUT',
    summary: 'Update Ranking',
    description: 'Update an existing ranking with new data.',
    category: 'Rankings',
    parameters: [
      {
        name: 'id',
        in: 'path',
        required: true,
        type: 'string',
        description: 'Unique ranking identifier',
        example: '123'
      }
    ],
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
              category: { type: 'string' },
              items: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    score: { type: 'number' }
                  }
                }
              }
            }
          },
          example: {
            title: 'Updated Ranking Title',
            description: 'Updated description',
            category: 'technology',
            items: [
              { name: 'Item 1', score: 98 },
              { name: 'Item 2', score: 95 }
            ]
          }
        }
      }
    },
    responses: [
      {
        statusCode: 200,
        description: 'Ranking updated successfully',
        example: {
          id: 123,
          title: 'Updated Ranking Title',
          description: 'Updated description',
          category: 'technology',
          items: [
            { rank: 1, name: 'Item 1', score: 98 },
            { rank: 2, name: 'Item 2', score: 95 }
          ],
          updatedAt: '2024-01-16T14:22:00Z'
        }
      }
    ]
  },
  {
    id: '5',
    path: '/api/rankings/{id}',
    method: 'DELETE',
    summary: 'Delete Ranking',
    description: 'Delete a specific ranking by its ID.',
    category: 'Rankings',
    parameters: [
      {
        name: 'id',
        in: 'path',
        required: true,
        type: 'string',
        description: 'Unique ranking identifier',
        example: '123'
      }
    ],
    responses: [
      {
        statusCode: 204,
        description: 'Ranking deleted successfully',
        example: null
      },
      {
        statusCode: 404,
        description: 'Ranking not found',
        example: {
          error: 'Ranking not found',
          message: 'No ranking exists with the provided ID'
        }
      }
    ]
  },
  {
    id: '6',
    path: '/api/categories',
    method: 'GET',
    summary: 'Get Categories',
    description: 'Retrieve all available ranking categories.',
    category: 'Categories',
    parameters: [],
    responses: [
      {
        statusCode: 200,
        description: 'Successful response',
        example: {
          data: [
            {
              id: 'technology',
              name: 'Technology',
              count: 25,
              description: 'Tech-related rankings'
            },
            {
              id: 'food',
              name: 'Food & Drinks',
              count: 18,
              description: 'Restaurant and food rankings'
            },
            {
              id: 'entertainment',
              name: 'Entertainment',
              count: 12,
              description: 'Movies, music, and entertainment'
            }
          ]
        }
      }
    ]
  },
  {
    id: '7',
    path: '/api/search',
    method: 'GET',
    summary: 'Search Rankings',
    description: 'Search rankings by title, description, or items.',
    category: 'Search',
    parameters: [
      {
        name: 'q',
        in: 'query',
        required: true,
        type: 'string',
        description: 'Search query',
        example: 'javascript'
      },
      {
        name: 'category',
        in: 'query',
        required: false,
        type: 'string',
        description: 'Filter by category',
        example: 'technology'
      }
    ],
    responses: [
      {
        statusCode: 200,
        description: 'Search results',
        example: {
          query: 'javascript',
          results: [
            {
              id: 1,
              title: 'Best JavaScript Frameworks',
              category: 'technology',
              relevance: 0.95,
              items: [
                { rank: 1, name: 'React', score: 98 },
                { rank: 2, name: 'Vue.js', score: 94 }
              ]
            }
          ],
          totalResults: 1
        }
      }
    ]
  },
  {
    id: '8',
    path: '/api/stats',
    method: 'GET',
    summary: 'Get Statistics',
    description: 'Retrieve platform statistics and analytics.',
    category: 'Analytics',
    parameters: [
      {
        name: 'period',
        in: 'query',
        required: false,
        type: 'string',
        description: 'Time period for stats',
        example: '30d'
      }
    ],
    responses: [
      {
        statusCode: 200,
        description: 'Platform statistics',
        example: {
          totalRankings: 156,
          totalCategories: 8,
          averageItemsPerRanking: 7.2,
          topCategories: [
            { category: 'technology', count: 45 },
            { category: 'food', count: 32 },
            { category: 'entertainment', count: 28 }
          ],
          recentActivity: {
            rankingsCreated: 12,
            rankingsUpdated: 8,
            period: '30d'
          }
        }
      }
    ]
  }
];

const codeExamples = {
  javascript: `fetch('https://api.example.com{{path}}', {
  method: '{{method}}',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  }{{body}}
})
.then(response => response.json())
.then(data => console.log(data));`,
  
  python: `import requests

headers = {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
}

response = requests.{{methodLower}}(
    'https://api.example.com{{path}}',
    headers=headers{{body}}
)

data = response.json()
print(data)`,

  curl: `curl -X {{method}} "https://api.example.com{{path}}" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"{{body}}`,

  php: `<?php
$headers = [
    'Authorization: Bearer YOUR_API_KEY',
    'Content-Type: application/json'
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'https://api.example.com{{path}}');
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_CUSTOMREQUEST, '{{method}}');{{body}}

$response = curl_exec($ch);
curl_close($ch);

$data = json_decode($response, true);
print_r($data);
?>`
};

export default function APIDocumentationPage() {
  const [selectedEndpoint, setSelectedEndpoint] = useState<APIEndpoint>(mockEndpoints[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['Rankings']));
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('https://api.example.com');
  const [showApiKey, setShowApiKey] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [copiedCode, setCopiedCode] = useState(false);
  const [formData, setFormData] = useState<{[key: string]: string}>({});
  const [requestBody, setRequestBody] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);

  useEffect(() => {
    const savedApiKey = localStorage.getItem('api-key');
    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
  }, []);

  useEffect(() => {
    if (apiKey) {
      localStorage.setItem('api-key', apiKey);
    }
  }, [apiKey]);

  const categories = Array.from(new Set(mockEndpoints.map(endpoint => endpoint.category)));
  
  const filteredEndpoints = mockEndpoints.filter(endpoint => 
    endpoint.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
    endpoint.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
    endpoint.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedEndpoints = categories.reduce((acc, category) => {
    acc[category] = filteredEndpoints.filter(endpoint => endpoint.category === category);
    return acc;
  }, {} as {[key: string]: APIEndpoint[]});

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET': return 'bg-green-100 text-green-700 border-green-200';
      case 'POST': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'PUT': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'DELETE': return 'bg-red-100 text-red-700 border-red-200';
      case 'PATCH': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const generateCodeExample = (endpoint: APIEndpoint) => {
    let path = endpoint.path;
    let body = '';
    let methodLower = endpoint.method.toLowerCase();

    // Replace path parameters
    endpoint.parameters.filter(p => p.in === 'path').forEach(param => {
      path = path.replace(`{${param.name}}`, param.example || 'value');
    });

    // Add query parameters
    const queryParams = endpoint.parameters.filter(p => p.in === 'query');
    if (queryParams.length > 0) {
      const params = queryParams.map(p => `${p.name}=${p.example || 'value'}`).join('&');
      path += `?${params}`;
    }

    // Add request body for POST/PUT/PATCH
    if (endpoint.requestBody && ['POST', 'PUT', 'PATCH'].includes(endpoint.method)) {
      const example = endpoint.requestBody.content['application/json']?.example;
      if (example) {
        if (selectedLanguage === 'javascript') {
          body = `,\n  body: JSON.stringify(${JSON.stringify(example, null, 2)})`;
        } else if (selectedLanguage === 'python') {
          body = `,\n    json=${JSON.stringify(example, null, 4).replace(/"/g, "'")}`;
        } else if (selectedLanguage === 'curl') {
          body = ` \\\n  -d '${JSON.stringify(example)}'`;
        } else if (selectedLanguage === 'php') {
          body = `\ncurl_setopt($ch, CURLOPT_POSTFIELDS, '${JSON.stringify(example)}');`;
        }
      }
    }

    return codeExamples[selectedLanguage as keyof typeof codeExamples]
      .replace(/\{\{path\}\}/g, path)
      .replace(/\{\{method\}\}/g, endpoint.method)
      .replace(/\{\{methodLower\}\}/g, methodLower)
      .replace(/\{\{body\}\}/g, body);
  };

  const copyCode = async () => {
    const code = generateCodeExample(selectedEndpoint);
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      toast.success('Code copied to clipboard');
      setTimeout(() => setCopiedCode(false), 2000);
    } catch (error) {
      toast.error('Failed to copy code');
    }
  };

  const handleTryItOut = async () => {
    if (!apiKey) {
      toast.error('Please enter your API key');
      return;
    }

    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setResponse(selectedEndpoint.responses[0].example);
      setIsLoading(false);
      toast.success('Request completed');
    }, 1500);
  };

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Book className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">API Documentation</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Settings className="h-4 w-4 text-gray-500" />
                <select 
                  value={baseUrl} 
                  onChange={(e) => setBaseUrl(e.target.value)}
                  className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="https://api.example.com">Production</option>
                  <option value="https://staging-api.example.com">Staging</option>
                  <option value="https://dev-api.example.com">Development</option>
                </select>
              </div>
              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  placeholder="API Key"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-64 pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-12 gap-6 h-[calc(100vh-8rem)]">
          {/* Left Sidebar - Endpoints Navigation */}
          <div className="col-span-3 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search endpoints..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            
            <div className="overflow-y-auto h-full">
              {Object.entries(groupedEndpoints).map(([category, endpoints]) => (
                <div key={category} className="border-b border-gray-100 last:border-b-0">
                  <button
                    onClick={() => toggleCategory(category)}
                    className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-gray-50"
                  >
                    <span className="font-medium text-gray-700">{category}</span>
                    {expandedCategories.has(category) ? 
                      <ChevronDown className="h-4 w-4 text-gray-500" /> : 
                      <ChevronRight className="h-4 w-4 text-gray-500" />
                    }
                  </button>
                  
                  {expandedCategories.has(category) && (
                    <div className="pb-2">
                      {endpoints.map((endpoint) => (
                        <button
                          key={endpoint.id}
                          onClick={() => setSelectedEndpoint(endpoint)}
                          className={`w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3 ${
                            selectedEndpoint.id === endpoint.id ? 'bg-blue-50 border-r-2 border-blue-600' : ''
                          }`}
                        >
                          <span className={`px-2 py-1 text-xs font-medium rounded border ${getMethodColor(endpoint.method)}`}>
                            {endpoint.method}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{endpoint.summary}</p>
                            <p className="text-xs text-gray-500 truncate">{endpoint.path}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Center Panel - Documentation and Try It Out */}
          <div className="col-span-6 space-y-6 overflow-y-auto">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center space-x-3 mb-3">
                  <span className={`px-3 py-1 text-sm font-medium rounded-md border ${getMethodColor(selectedEndpoint.method)}`}>
                    {selectedEndpoint.method}
                  </span>
                  <code className="text-lg font-mono text-gray-900">{selectedEndpoint.path}</code>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedEndpoint.summary}</h2>
                <p className="text-gray-600">{selectedEndpoint.description}</p>
              </div>

              {/* Parameters */}
              {selectedEndpoint.parameters.length > 0 && (
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Parameters</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">In</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Required</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {selectedEndpoint.parameters.map((param, index) => (
                          <tr key={index}>
                            <td className="px-4 py-3 text-sm font-mono text-gray-900">{param.name}</td>
                            <td className="px-4 py-3 text-sm text-gray-500">
                              <span className="px-2 py-1 bg-gray-100 rounded text-xs">{param.in}</span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500">{param.type}</td>
                            <td className="px-4 py-3 text-sm">
                              {param.required ? (
                                <span className="text-red-600 font-medium">Required</span>
                              ) : (
                                <span className="text-gray-400">Optional</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500">{param.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Request Body */}
              {selectedEndpoint.requestBody && (
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Request Body</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <pre className="text-sm text-gray-800 overflow-x-auto">
                      {JSON.stringify(selectedEndpoint.requestBody.content['application/json']?.example, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {/* Try It Out */}
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Zap className="h-5 w-5 mr-2 text-blue-600" />
                  Try It Out
                </h3>
                
                <div className="space-y-4">
                  {/* Parameter inputs */}
                  {selectedEndpoint.parameters.map((param, index) => (
                    <div key={index}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {param.name}
                        {param.required && <span className="text-red-500 ml-1">*</span>}
                      </label>
                      <input
                        type="text"
                        placeholder={param.example || param.description}
                        value={formData[param.name] || ''}
                        onChange={(e) => handleFormChange(param.name, e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  ))}

                  {/* Request body input */}
                  {selectedEndpoint.requestBody && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Request Body</label>
                      <textarea
                        rows={8}
                        value={requestBody || JSON.stringify(selectedEndpoint.requestBody.content['application/json']?.example, null, 2)}
                        onChange={(e) => setRequestBody(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                      />
                    </div>
                  )}

                  <button
                    onClick={handleTryItOut}
                    disabled={isLoading || !apiKey}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Play className="h-4 w-4" />
                    <span>{isLoading ? 'Sending...' : 'Send Request'}</span>
                  </button>
                </div>
              </div>

              {/* Response */}
              {response && (
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Response</h3>
                  <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-sm text-green-400">
                      {JSON.stringify(response, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {/* Responses Documentation */}
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Responses</h3>
                <div className="space-y-4">
                  {selectedEndpoint.responses.map((response, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg">
                      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded ${
                            response.statusCode >= 200 && response.statusCode < 300 
                              ? 'bg-green-100 text-green-700' 
                              : response.statusCode >= 400 
                              ? 'bg-red-100 text-red-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {response.statusCode}
                          </span>
                          <span className="text-sm font-medium text-gray-900">{response.description}</span>
                        </div>
                      </div>
                      {response.example && (
                        <div className="p-4">
                          <pre className="text-sm text-gray-800 bg-gray-50 rounded p-3 overflow-x-auto">
                            {JSON.stringify(response.example, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Code Examples */}
          <div className="col-span-3 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <Code className="h-5 w-5 mr-2 text-blue-600" />
                  Code Examples
                </h3>
                <button
                  onClick={copyCode}
                  className="flex items-center space-x-1 px-2 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded"
                >
                  {copiedCode ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedCode ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
              
              <div className="flex space-x-1">
                {Object.keys(codeExamples).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLanguage(lang)}
                    className={`px-3 py-1 text-sm font-medium rounded ${
                      selectedLanguage === lang
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    {lang.charAt(0).toUpperCase() + lang.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="p-4 h-full overflow-y-auto">
              <div className="bg-gray-900 rounded-lg p-4 h-full">
                <pre className="text-sm text-gray-100 overflow-x-auto whitespace-pre-wrap">
                  <code>{generateCodeExample(selectedEndpoint)}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}