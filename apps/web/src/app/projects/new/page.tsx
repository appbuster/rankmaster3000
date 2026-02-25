'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Globe, Target, Users, Settings, Plus, X, Eye } from 'lucide-react';
import { toast } from 'sonner';

interface ProjectData {
  name: string;
  domain: string;
  description: string;
  industry: string;
  keywords: string[];
  competitors: string[];
  searchEngine: string;
  location: string;
  device: string;
  trackingFrequency: string;
}

const INDUSTRIES = [
  'E-commerce',
  'Technology',
  'Healthcare',
  'Finance',
  'Education',
  'Real Estate',
  'Marketing',
  'Consulting',
  'Manufacturing',
  'Other'
];

const SEARCH_ENGINES = ['Google', 'Bing', 'Yahoo'];
const DEVICES = ['Desktop', 'Mobile', 'Tablet'];
const TRACKING_FREQUENCIES = ['Daily', 'Weekly', 'Monthly'];

const STEPS = [
  { id: 1, title: 'Basic Info', icon: Globe },
  { id: 2, title: 'Keywords', icon: Target },
  { id: 3, title: 'Competitors', icon: Users },
  { id: 4, title: 'Settings', icon: Settings }
];

export default function AddProjectPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [newKeyword, setNewKeyword] = useState('');
  const [newCompetitor, setNewCompetitor] = useState('');
  
  const [formData, setFormData] = useState<ProjectData>({
    name: '',
    domain: '',
    description: '',
    industry: '',
    keywords: [],
    competitors: [],
    searchEngine: 'Google',
    location: 'United States',
    device: 'Desktop',
    trackingFrequency: 'Weekly'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.name.trim()) {
          newErrors.name = 'Project name is required';
        }
        if (!formData.domain.trim()) {
          newErrors.domain = 'Domain is required';
        } else if (!/^https?:\/\//.test(formData.domain) && !/^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/.test(formData.domain.replace(/^https?:\/\//, ''))) {
          newErrors.domain = 'Please enter a valid domain';
        }
        if (!formData.industry) {
          newErrors.industry = 'Industry is required';
        }
        break;
      case 2:
        if (formData.keywords.length === 0) {
          newErrors.keywords = 'At least one keyword is required';
        }
        break;
      case 3:
        if (formData.competitors.length === 0) {
          newErrors.competitors = 'At least one competitor is required';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleInputChange = (field: keyof ProjectData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const addKeyword = () => {
    if (newKeyword.trim() && !formData.keywords.includes(newKeyword.trim())) {
      setFormData(prev => ({
        ...prev,
        keywords: [...prev.keywords, newKeyword.trim()]
      }));
      setNewKeyword('');
      if (errors.keywords) {
        setErrors(prev => ({ ...prev, keywords: '' }));
      }
    }
  };

  const removeKeyword = (keyword: string) => {
    setFormData(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keyword)
    }));
  };

  const addCompetitor = () => {
    if (newCompetitor.trim() && !formData.competitors.includes(newCompetitor.trim())) {
      setFormData(prev => ({
        ...prev,
        competitors: [...prev.competitors, newCompetitor.trim()]
      }));
      setNewCompetitor('');
      if (errors.competitors) {
        setErrors(prev => ({ ...prev, competitors: '' }));
      }
    }
  };

  const removeCompetitor = (competitor: string) => {
    setFormData(prev => ({
      ...prev,
      competitors: prev.competitors.filter(c => c !== competitor)
    }));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success('Project created successfully!');
      router.push('/projects');
    } catch (error) {
      toast.error('Failed to create project. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter project name"
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Website Domain *
              </label>
              <input
                type="url"
                value={formData.domain}
                onChange={(e) => handleInputChange('domain', e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.domain ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="https://example.com or example.com"
              />
              {errors.domain && <p className="text-red-500 text-sm mt-1">{errors.domain}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Industry *
              </label>
              <select
                value={formData.industry}
                onChange={(e) => handleInputChange('industry', e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.industry ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select industry</option>
                {INDUSTRIES.map(industry => (
                  <option key={industry} value={industry}>{industry}</option>
                ))}
              </select>
              {errors.industry && <p className="text-red-500 text-sm mt-1">{errors.industry}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Brief description of your project (optional)"
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Add Keywords *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter keyword and press Enter"
                />
                <button
                  type="button"
                  onClick={addKeyword}
                  className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
              {errors.keywords && <p className="text-red-500 text-sm mt-1">{errors.keywords}</p>}
            </div>

            {formData.keywords.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">
                  Keywords ({formData.keywords.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {formData.keywords.map((keyword, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-2 rounded-full text-sm"
                    >
                      <span>{keyword}</span>
                      <button
                        type="button"
                        onClick={() => removeKeyword(keyword)}
                        className="text-blue-500 hover:text-blue-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Tips for adding keywords:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Add keywords relevant to your business</li>
                <li>• Include both short and long-tail keywords</li>
                <li>• Consider local keywords if applicable</li>
                <li>• Add competitor brand names</li>
              </ul>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Add Competitor Domains *
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={newCompetitor}
                  onChange={(e) => setNewCompetitor(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addCompetitor()}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="competitor.com or https://competitor.com"
                />
                <button
                  type="button"
                  onClick={addCompetitor}
                  className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
              {errors.competitors && <p className="text-red-500 text-sm mt-1">{errors.competitors}</p>}
            </div>

            {formData.competitors.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">
                  Competitors ({formData.competitors.length})
                </h3>
                <div className="space-y-2">
                  {formData.competitors.map((competitor, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <Globe className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-900">{competitor}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCompetitor(competitor)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Why track competitors?</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Monitor their ranking performance</li>
                <li>• Identify ranking opportunities</li>
                <li>• Benchmark your progress</li>
                <li>• Discover new keywords they rank for</li>
              </ul>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Engine
                </label>
                <select
                  value={formData.searchEngine}
                  onChange={(e) => handleInputChange('searchEngine', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {SEARCH_ENGINES.map(engine => (
                    <option key={engine} value={engine}>{engine}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Device Type
                </label>
                <select
                  value={formData.device}
                  onChange={(e) => handleInputChange('device', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {DEVICES.map(device => (
                    <option key={device} value={device}>{device}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="United States"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tracking Frequency
                </label>
                <select
                  value={formData.trackingFrequency}
                  onChange={(e) => handleInputChange('trackingFrequency', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {TRACKING_FREQUENCIES.map(freq => (
                    <option key={freq} value={freq}>{freq}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Project Settings Summary</h4>
              <div className="text-sm text-blue-800 space-y-1">
                <p>• Rankings will be tracked {formData.trackingFrequency.toLowerCase()}</p>
                <p>• Search engine: {formData.searchEngine}</p>
                <p>• Device type: {formData.device}</p>
                <p>• Location: {formData.location}</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
            Back
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Create New Project</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              {/* Progress Steps */}
              <div className="border-b border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                  {STEPS.map((step) => (
                    <div key={step.id} className="flex items-center">
                      <div
                        className={`flex items-center justify-center w-10 h-10 rounded-full ${
                          step.id <= currentStep
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {step.id < currentStep ? (
                          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          <step.icon className="h-5 w-5" />
                        )}
                      </div>
                      {step.id < STEPS.length && (
                        <div
                          className={`w-16 h-0.5 ml-4 ${
                            step.id < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Step {currentStep}: {STEPS[currentStep - 1].title}
                  </h2>
                  <p className="text-gray-600 mt-1">
                    {currentStep === 1 && 'Enter basic information about your project'}
                    {currentStep === 2 && 'Add keywords you want to track'}
                    {currentStep === 3 && 'Add competitor domains to monitor'}
                    {currentStep === 4 && 'Configure tracking settings'}
                  </p>
                </div>
              </div>

              {/* Form Content */}
              <div className="px-6 py-6">
                {renderStepContent()}
              </div>

              {/* Navigation */}
              <div className="border-t border-gray-200 px-6 py-4 flex justify-between">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </button>

                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {isLoading ? 'Creating Project...' : 'Create Project'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Preview Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 sticky top-8">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-gray-500" />
                  <h3 className="text-lg font-semibold text-gray-900">Project Preview</h3>
                </div>
              </div>

              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Project Name</label>
                  <p className="text-gray-900 mt-1">
                    {formData.name || 'Enter project name'}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Domain</label>
                  <p className="text-gray-900 mt-1">
                    {formData.domain || 'Enter domain'}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Industry</label>
                  <p className="text-gray-900 mt-1">
                    {formData.industry || 'Select industry'}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Keywords</label>
                  <p className="text-gray-900 mt-1">
                    {formData.keywords.length} keyword{formData.keywords.length !== 1 ? 's' : ''}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Competitors</label>
                  <p className="text-gray-900 mt-1">
                    {formData.competitors.length} competitor{formData.competitors.length !== 1 ? 's' : ''}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Tracking Settings</label>
                  <div className="text-sm text-gray-900 mt-1 space-y-1">
                    <p>• {formData.searchEngine} search results</p>
                    <p>• {formData.device} device</p>
                    <p>• {formData.location}</p>
                    <p>• {formData.trackingFrequency} updates</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}