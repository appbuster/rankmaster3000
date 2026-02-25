import React from 'react';
import { useForm } from 'react-hook-form';

interface Competitor {
  id: string;
  domain: string;
  name: string;
  createdAt: Date;
  isActive: boolean;
  projectId: string;
}

interface CompetitorFormData {
  id: string;
  domain: string;
  name: string;
  createdAt: string;
  isActive: boolean;
  projectId: string;
}

interface CompetitorFormProps {
  initialData?: Competitor;
  onSubmit: (data: CompetitorFormData) => Promise<void>;
  onCancel: () => void;
  projects?: Array<{ id: string; name: string }>;
}

const CompetitorForm: React.FC<CompetitorFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  projects = []
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<CompetitorFormData>({
    defaultValues: {
      id: initialData?.id || '',
      domain: initialData?.domain || '',
      name: initialData?.name || '',
      createdAt: initialData?.createdAt 
        ? new Date(initialData.createdAt).toISOString().split('T')[0] 
        : new Date().toISOString().split('T')[0],
      isActive: initialData?.isActive ?? true,
      projectId: initialData?.projectId || ''
    }
  });

  const handleFormSubmit = async (data: CompetitorFormData) => {
    try {
      await onSubmit(data);
      if (!initialData) {
        reset();
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const validateDomain = (value: string) => {
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/;
    return domainRegex.test(value) || 'Please enter a valid domain';
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="competitor-form">
      <div className="form-group">
        <label htmlFor="id">ID *</label>
        <input
          id="id"
          type="text"
          {...register('id', {
            required: 'ID is required',
            minLength: {
              value: 1,
              message: 'ID must not be empty'
            }
          })}
          disabled={!!initialData}
          className={errors.id ? 'error' : ''}
        />
        {errors.id && <span className="error-message">{errors.id.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="domain">Domain *</label>
        <input
          id="domain"
          type="text"
          {...register('domain', {
            required: 'Domain is required',
            validate: validateDomain
          })}
          placeholder="example.com"
          className={errors.domain ? 'error' : ''}
        />
        {errors.domain && <span className="error-message">{errors.domain.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="name">Name *</label>
        <input
          id="name"
          type="text"
          {...register('name', {
            required: 'Name is required',
            minLength: {
              value: 2,
              message: 'Name must be at least 2 characters'
            },
            maxLength: {
              value: 100,
              message: 'Name must not exceed 100 characters'
            }
          })}
          className={errors.name ? 'error' : ''}
        />
        {errors.name && <span className="error-message">{errors.name.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="createdAt">Created At *</label>
        <input
          id="createdAt"
          type="date"
          {...register('createdAt', {
            required: 'Created date is required'
          })}
          className={errors.createdAt ? 'error' : ''}
        />
        {errors.createdAt && <span className="error-message">{errors.createdAt.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="projectId">Project *</label>
        <select
          id="projectId"
          {...register('projectId', {
            required: 'Project is required'
          })}
          className={errors.projectId ? 'error' : ''}
        >
          <option value="">Select a project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        {errors.projectId && <span className="error-message">{errors.projectId.message}</span>}
      </div>

      <div className="form-group checkbox-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            {...register('isActive')}
          />
          <span className="checkmark"></span>
          Active
        </label>
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : initialData ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  );
};

export default CompetitorForm;