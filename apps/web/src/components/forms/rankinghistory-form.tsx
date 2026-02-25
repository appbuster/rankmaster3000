import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface RankingHistory {
  id: string;
  position?: number;
  url?: string;
  title?: string;
  description?: string;
  checkedAt: string;
  serpFeatures?: string;
  keywordId: string;
}

interface Keyword {
  id: string;
  name: string;
}

interface RankingHistoryFormProps {
  initialData?: Partial<RankingHistory>;
  keywords: Keyword[];
  onSubmit: (data: RankingHistory) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const RankingHistoryForm: React.FC<RankingHistoryFormProps> = ({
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
  } = useForm<RankingHistory>({
    defaultValues: {
      id: initialData?.id || '',
      position: initialData?.position || undefined,
      url: initialData?.url || '',
      title: initialData?.title || '',
      description: initialData?.description || '',
      checkedAt: initialData?.checkedAt || new Date().toISOString().split('T')[0],
      serpFeatures: initialData?.serpFeatures || '',
      keywordId: initialData?.keywordId || ''
    }
  });

  const onFormSubmit = async (data: RankingHistory) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isFormLoading = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="id" className="block text-sm font-medium text-gray-700 mb-1">
            ID *
          </label>
          <input
            id="id"
            type="text"
            {...register('id', {
              required: 'ID is required'
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isFormLoading}
          />
          {errors.id && (
            <p className="mt-1 text-sm text-red-600">{errors.id.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-1">
            Position
          </label>
          <input
            id="position"
            type="number"
            min="1"
            {...register('position', {
              valueAsNumber: true,
              min: {
                value: 1,
                message: 'Position must be at least 1'
              }
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isFormLoading}
          />
          {errors.position && (
            <p className="mt-1 text-sm text-red-600">{errors.position.message}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-1">
            URL
          </label>
          <input
            id="url"
            type="url"
            {...register('url', {
              pattern: {
                value: /^https?:\/\/.+/,
                message: 'Please enter a valid URL'
              }
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isFormLoading}
            placeholder="https://example.com"
          />
          {errors.url && (
            <p className="mt-1 text-sm text-red-600">{errors.url.message}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Title
          </label>
          <input
            id="title"
            type="text"
            {...register('title')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isFormLoading}
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="description"
            rows={4}
            {...register('description')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isFormLoading}
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="checkedAt" className="block text-sm font-medium text-gray-700 mb-1">
            Checked At *
          </label>
          <input
            id="checkedAt"
            type="date"
            {...register('checkedAt', {
              required: 'Checked at date is required'
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isFormLoading}
          />
          {errors.checkedAt && (
            <p className="mt-1 text-sm text-red-600">{errors.checkedAt.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="keywordId" className="block text-sm font-medium text-gray-700 mb-1">
            Keyword *
          </label>
          <Controller
            name="keywordId"
            control={control}
            rules={{ required: 'Keyword is required' }}
            render={({ field }) => (
              <select
                {...field}
                id="keywordId"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={isFormLoading}
              >
                <option value="">Select a keyword</option>
                {keywords.map((keyword) => (
                  <option key={keyword.id} value={keyword.id}>
                    {keyword.name}
                  </option>
                ))}
              </select>
            )}
          />
          {errors.keywordId && (
            <p className="mt-1 text-sm text-red-600">{errors.keywordId.message}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="serpFeatures" className="block text-sm font-medium text-gray-700 mb-1">
            SERP Features
          </label>
          <textarea
            id="serpFeatures"
            rows={3}
            {...register('serpFeatures')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isFormLoading}
            placeholder="Featured snippets, images, local pack, etc."
          />
          {errors.serpFeatures && (
            <p className="mt-1 text-sm text-red-600">{errors.serpFeatures.message}</p>
          )}
        </div>
      </div>

      <div className="flex justify-end space-x-4 pt-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={isFormLoading}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isFormLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {isFormLoading && (
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
          {isFormLoading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

export default RankingHistoryForm;