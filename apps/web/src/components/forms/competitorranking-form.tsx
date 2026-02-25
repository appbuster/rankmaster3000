import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';

interface Competitor {
  id: string;
  name: string;
}

interface Keyword {
  id: string;
  term: string;
}

interface CompetitorRankingFormData {
  id: string;
  position?: number;
  url?: string;
  checkedAt: string;
  competitorId: string;
  keywordId: string;
}

interface CompetitorRankingFormProps {
  initialData?: Partial<CompetitorRankingFormData>;
  competitors: Competitor[];
  keywords: Keyword[];
  onSubmit: (data: CompetitorRankingFormData) => Promise<void>;
  onCancel: () => void;
}

const CompetitorRankingForm: React.FC<CompetitorRankingFormProps> = ({
  initialData,
  competitors,
  keywords,
  onSubmit,
  onCancel
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<CompetitorRankingFormData>({
    defaultValues: {
      id: initialData?.id || '',
      position: initialData?.position || undefined,
      url: initialData?.url || '',
      checkedAt: initialData?.checkedAt || new Date().toISOString().split('T')[0],
      competitorId: initialData?.competitorId || '',
      keywordId: initialData?.keywordId || ''
    }
  });

  const handleFormSubmit = async (data: CompetitorRankingFormData) => {
    setIsLoading(true);
    try {
      await onSubmit(data);
    } finally {
      setIsLoading(false);
    }
  };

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
            required: 'ID is required'
          })}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
        {errors.id && (
          <span className="text-red-500 text-sm">{errors.id.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="position" className="block text-sm font-medium text-gray-700">
          Position
        </label>
        <input
          id="position"
          type="number"
          {...register('position', {
            valueAsNumber: true,
            min: {
              value: 1,
              message: 'Position must be greater than 0'
            }
          })}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
        {errors.position && (
          <span className="text-red-500 text-sm">{errors.position.message}</span>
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
              value: /^https?:\/\/.+/,
              message: 'Please enter a valid URL'
            }
          })}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          placeholder="https://example.com"
        />
        {errors.url && (
          <span className="text-red-500 text-sm">{errors.url.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="checkedAt" className="block text-sm font-medium text-gray-700">
          Checked At *
        </label>
        <input
          id="checkedAt"
          type="date"
          {...register('checkedAt', {
            required: 'Checked at date is required'
          })}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
        {errors.checkedAt && (
          <span className="text-red-500 text-sm">{errors.checkedAt.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="competitorId" className="block text-sm font-medium text-gray-700">
          Competitor *
        </label>
        <Controller
          name="competitorId"
          control={control}
          rules={{ required: 'Competitor is required' }}
          render={({ field }) => (
            <select
              {...field}
              id="competitorId"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select a competitor</option>
              {competitors.map((competitor) => (
                <option key={competitor.id} value={competitor.id}>
                  {competitor.name}
                </option>
              ))}
            </select>
          )}
        />
        {errors.competitorId && (
          <span className="text-red-500 text-sm">{errors.competitorId.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="keywordId" className="block text-sm font-medium text-gray-700">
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
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select a keyword</option>
              {keywords.map((keyword) => (
                <option key={keyword.id} value={keyword.id}>
                  {keyword.term}
                </option>
              ))}
            </select>
          )}
        />
        {errors.keywordId && (
          <span className="text-red-500 text-sm">{errors.keywordId.message}</span>
        )}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {isLoading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

export default CompetitorRankingForm;