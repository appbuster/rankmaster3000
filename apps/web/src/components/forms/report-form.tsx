import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface User {
  id: string;
  name: string;
}

interface Project {
  id: string;
  name: string;
}

enum ReportType {
  ANALYTICS = 'ANALYTICS',
  FINANCIAL = 'FINANCIAL',
  PERFORMANCE = 'PERFORMANCE',
  CUSTOM = 'CUSTOM'
}

interface Report {
  id: string;
  name: string;
  type: ReportType;
  config: string;
  createdAt: Date;
  lastGeneratedAt?: Date;
  userId: string;
  projectId: string;
}

interface ReportFormData {
  id: string;
  name: string;
  type: ReportType;
  config: string;
  createdAt: string;
  lastGeneratedAt?: string;
  userId: string;
  projectId: string;
}

interface ReportFormProps {
  initialData?: Report;
  users: User[];
  projects: Project[];
  onSubmit: (data: ReportFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const ReportForm: React.FC<ReportFormProps> = ({
  initialData,
  users = [],
  projects = [],
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<ReportFormData>({
    defaultValues: {
      id: initialData?.id || '',
      name: initialData?.name || '',
      type: initialData?.type || ReportType.ANALYTICS,
      config: initialData?.config || '',
      createdAt: initialData?.createdAt 
        ? new Date(initialData.createdAt).toISOString().slice(0, 16)
        : new Date().toISOString().slice(0, 16),
      lastGeneratedAt: initialData?.lastGeneratedAt
        ? new Date(initialData.lastGeneratedAt).toISOString().slice(0, 16)
        : '',
      userId: initialData?.userId || '',
      projectId: initialData?.projectId || ''
    }
  });

  const handleFormSubmit = async (data: ReportFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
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
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isLoading}
        />
        {errors.id && (
          <p className="mt-1 text-sm text-red-600">{errors.id.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
          Name *
        </label>
        <input
          id="name"
          type="text"
          {...register('name', {
            required: 'Name is required'
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isLoading}
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="type" className="block text-sm font-medium text-gray-700">
          Type *
        </label>
        <Controller
          name="type"
          control={control}
          rules={{ required: 'Type is required' }}
          render={({ field }) => (
            <select
              {...field}
              id="type"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              disabled={isLoading}
            >
              <option value="">Select a type</option>
              {Object.values(ReportType).map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          )}
        />
        {errors.type && (
          <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="config" className="block text-sm font-medium text-gray-700">
          Config *
        </label>
        <textarea
          id="config"
          rows={4}
          {...register('config', {
            required: 'Config is required'
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isLoading}
        />
        {errors.config && (
          <p className="mt-1 text-sm text-red-600">{errors.config.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="createdAt" className="block text-sm font-medium text-gray-700">
          Created At *
        </label>
        <input
          id="createdAt"
          type="datetime-local"
          {...register('createdAt', {
            required: 'Created At is required'
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isLoading}
        />
        {errors.createdAt && (
          <p className="mt-1 text-sm text-red-600">{errors.createdAt.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="lastGeneratedAt" className="block text-sm font-medium text-gray-700">
          Last Generated At
        </label>
        <input
          id="lastGeneratedAt"
          type="datetime-local"
          {...register('lastGeneratedAt')}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isLoading}
        />
        {errors.lastGeneratedAt && (
          <p className="mt-1 text-sm text-red-600">{errors.lastGeneratedAt.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="userId" className="block text-sm font-medium text-gray-700">
          User *
        </label>
        <Controller
          name="userId"
          control={control}
          rules={{ required: 'User is required' }}
          render={({ field }) => (
            <select
              {...field}
              id="userId"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              disabled={isLoading}
            >
              <option value="">Select a user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          )}
        />
        {errors.userId && (
          <p className="mt-1 text-sm text-red-600">{errors.userId.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="projectId" className="block text-sm font-medium text-gray-700">
          Project *
        </label>
        <Controller
          name="projectId"
          control={control}
          rules={{ required: 'Project is required' }}
          render={({ field }) => (
            <select
              {...field}
              id="projectId"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              disabled={isLoading}
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          )}
        />
        {errors.projectId && (
          <p className="mt-1 text-sm text-red-600">{errors.projectId.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {isLoading ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};

export default ReportForm;