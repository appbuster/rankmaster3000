import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface Keyword {
  id: string;
  term: string;
  searchEngine: SearchEngine;
  location?: string;
  device: Device;
  createdAt: Date;
  isActive: boolean;
  projectId: string;
}

enum SearchEngine {
  GOOGLE = 'google',
  BING = 'bing',
  YAHOO = 'yahoo',
  DUCKDUCKGO = 'duckduckgo'
}

enum Device {
  DESKTOP = 'desktop',
  MOBILE = 'mobile',
  TABLET = 'tablet'
}

interface KeywordFormData {
  id: string;
  term: string;
  searchEngine: SearchEngine;
  location?: string;
  device: Device;
  createdAt: string;
  isActive: boolean;
  projectId: string;
}

interface KeywordFormProps {
  initialData?: Partial<Keyword>;
  onSubmit: (data: KeywordFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const KeywordForm: React.FC<KeywordFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting }
  } = useForm<KeywordFormData>({
    defaultValues: {
      id: initialData?.id || '',
      term: initialData?.term || '',
      searchEngine: initialData?.searchEngine || SearchEngine.GOOGLE,
      location: initialData?.location || '',
      device: initialData?.device || Device.DESKTOP,
      createdAt: initialData?.createdAt 
        ? new Date(initialData.createdAt).toISOString().split('T')[0] 
        : new Date().toISOString().split('T')[0],
      isActive: initialData?.isActive ?? true,
      projectId: initialData?.projectId || ''
    }
  });

  const handleFormSubmit = async (data: KeywordFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isFormLoading = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="keyword-form">
      <div className="form-group">
        <label htmlFor="id">ID *</label>
        <input
          id="id"
          type="text"
          {...register('id', {
            required: 'ID is required'
          })}
          disabled={isFormLoading}
        />
        {errors.id && <span className="error">{errors.id.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="term">Term *</label>
        <input
          id="term"
          type="text"
          {...register('term', {
            required: 'Term is required',
            minLength: {
              value: 1,
              message: 'Term must not be empty'
            }
          })}
          disabled={isFormLoading}
        />
        {errors.term && <span className="error">{errors.term.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="searchEngine">Search Engine *</label>
        <Controller
          name="searchEngine"
          control={control}
          rules={{ required: 'Search Engine is required' }}
          render={({ field }) => (
            <select
              id="searchEngine"
              {...field}
              disabled={isFormLoading}
            >
              {Object.values(SearchEngine).map((engine) => (
                <option key={engine} value={engine}>
                  {engine.charAt(0).toUpperCase() + engine.slice(1)}
                </option>
              ))}
            </select>
          )}
        />
        {errors.searchEngine && <span className="error">{errors.searchEngine.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="location">Location</label>
        <input
          id="location"
          type="text"
          {...register('location')}
          disabled={isFormLoading}
        />
      </div>

      <div className="form-group">
        <label htmlFor="device">Device *</label>
        <Controller
          name="device"
          control={control}
          rules={{ required: 'Device is required' }}
          render={({ field }) => (
            <select
              id="device"
              {...field}
              disabled={isFormLoading}
            >
              {Object.values(Device).map((device) => (
                <option key={device} value={device}>
                  {device.charAt(0).toUpperCase() + device.slice(1)}
                </option>
              ))}
            </select>
          )}
        />
        {errors.device && <span className="error">{errors.device.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="createdAt">Created At *</label>
        <input
          id="createdAt"
          type="date"
          {...register('createdAt', {
            required: 'Created At is required'
          })}
          disabled={isFormLoading}
        />
        {errors.createdAt && <span className="error">{errors.createdAt.message}</span>}
      </div>

      <div className="form-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            {...register('isActive')}
            disabled={isFormLoading}
          />
          Is Active
        </label>
      </div>

      <div className="form-group">
        <label htmlFor="projectId">Project ID *</label>
        <input
          id="projectId"
          type="text"
          {...register('projectId', {
            required: 'Project ID is required'
          })}
          disabled={isFormLoading}
        />
        {errors.projectId && <span className="error">{errors.projectId.message}</span>}
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          disabled={isFormLoading}
          className="cancel-button"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isFormLoading}
          className="submit-button"
        >
          {isFormLoading ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};

export default KeywordForm;