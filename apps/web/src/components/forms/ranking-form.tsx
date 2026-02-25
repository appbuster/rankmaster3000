import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface Keyword {
  id: string;
  name: string;
}

interface RankingFormData {
  id: string;
  keywordId: string;
  position?: number;
  previousPosition?: number;
  url?: string;
  searchEngine: SearchEngine;
  lastChecked: string;
  change?: number;
  isTracked: boolean;
}

enum SearchEngine {
  GOOGLE = 'google',
  BING = 'bing',
  YAHOO = 'yahoo',
  DUCKDUCKGO = 'duckduckgo'
}

interface RankingFormProps {
  initialData?: Partial<RankingFormData>;
  keywords: Keyword[];
  onSubmit: (data: RankingFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const RankingForm: React.FC<RankingFormProps> = ({
  initialData,
  keywords,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting }
  } = useForm<RankingFormData>({
    defaultValues: {
      id: initialData?.id || '',
      keywordId: initialData?.keywordId || '',
      position: initialData?.position || undefined,
      previousPosition: initialData?.previousPosition || undefined,
      url: initialData?.url || '',
      searchEngine: initialData?.searchEngine || SearchEngine.GOOGLE,
      lastChecked: initialData?.lastChecked || new Date().toISOString().slice(0, 16),
      change: initialData?.change || undefined,
      isTracked: initialData?.isTracked ?? true
    }
  });

  const handleFormSubmit = async (data: RankingFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isFormLoading = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div>
        <label htmlFor="id" className="block text-sm font-medium text-gray-700">
          ID *
        </label>
        <input
          id="id"
          type="text"
          {...register('id', { 
            required: 'ID is required',
            minLength: { value: 1, message: 'ID cannot be empty' }
          })}
          disabled={isFormLoading}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        />
        {errors.id && (
          <p className="mt-1 text-sm text-red-600">{errors.id.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="keywordId" className="block text-sm font-medium text-gray-700">
          Keyword *
        </label>
        <select
          id="keywordId"
          {...register('keywordId', { required: 'Keyword is required' })}
          disabled={isFormLoading}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        >
          <option value="">Select a keyword</option>
          {keywords.map((keyword) => (
            <option key={keyword.id} value={keyword.id}>
              {keyword.name}
            </option>
          ))}
        </select>
        {errors.keywordId && (
          <p className="mt-1 text-sm text-red-600">{errors.keywordId.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="position" className="block text-sm font-medium text-gray-700">
          Position
        </label>
        <input
          id="position"
          type="number"
          min="1"
          {...register('position', {
            min: { value: 1, message: 'Position must be at least 1' },
            valueAsNumber: true
          })}
          disabled={isFormLoading}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        />
        {errors.position && (
          <p className="mt-1 text-sm text-red-600">{errors.position.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="previousPosition" className="block text-sm font-medium text-gray-700">
          Previous Position
        </label>
        <input
          id="previousPosition"
          type="number"
          min="1"
          {...register('previousPosition', {
            min: { value: 1, message: 'Previous position must be at least 1' },
            valueAsNumber: true
          })}
          disabled={isFormLoading}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        />
        {errors.previousPosition && (
          <p className="mt-1 text-sm text-red-600">{errors.previousPosition.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="url" className="block text-sm font-medium text-gray-700">
          URL
        </label>
        <input
          id="url"
          type="url"
          {...register('url', {
            pattern: {
              value: /^https?:\/\/[\w\-]+(\.[\w\-]+)+([\w\-\.,@?^=%&:/~\+#]*[\w\-\@?^=%&/~\+#])?$/,
              message: 'Please enter a valid URL'
            }
          })}
          disabled={isFormLoading}
          placeholder="https://example.com"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        />
        {errors.url && (
          <p className="mt-1 text-sm text-red-600">{errors.url.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="searchEngine" className="block text-sm font-medium text-gray-700">
          Search Engine *
        </label>
        <select
          id="searchEngine"
          {...register('searchEngine', { required: 'Search engine is required' })}
          disabled={isFormLoading}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        >
          {Object.values(SearchEngine).map((engine) => (
            <option key={engine} value={engine}>
              {engine.charAt(0).toUpperCase() + engine.slice(1)}
            </option>
          ))}
        </select>
        {errors.searchEngine && (
          <p className="mt-1 text-sm text-red-600">{errors.searchEngine.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="lastChecked" className="block text-sm font-medium text-gray-700">
          Last Checked *
        </label>
        <input
          id="lastChecked"
          type="datetime-local"
          {...register('lastChecked', { required: 'Last checked date is required' })}
          disabled={isFormLoading}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        />
        {errors.lastChecked && (
          <p className="mt-1 text-sm text-red-600">{errors.lastChecked.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="change" className="block text-sm font-medium text-gray-700">
          Change
        </label>
        <input
          id="change"
          type="number"
          {...register('change', { valueAsNumber: true })}
          disabled={isFormLoading}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        />
        {errors.change && (
          <p className="mt-1 text-sm text-red-600">{errors.change.message}</p>
        )}
      </div>

      <div>
        <div className="flex items-center">
          <Controller
            name="isTracked"
            control={control}
            rules={{ required: 'Tracking status is required' }}
            render={({ field }) => (
              <input
                id="isTracked"
                type="checkbox"
                checked={field.value}
                onChange={field.onChange}
                disabled={isFormLoading}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded disabled:bg-gray-100"
              />
            )}
          />
          <label htmlFor="isTracked" className="ml-2 block text-sm text-gray-900">
            Is Tracked *
          </label>
        </div>
        {errors.isTracked && (
          <p className="mt-1 text-sm text-red-600">{errors.isTracked.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isFormLoading}
          className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isFormLoading}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 flex items-center"
        >
          {isFormLoading && (
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
          {isFormLoading ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};

export default RankingForm;