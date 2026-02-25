import React from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';

interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  lastLoginAt?: Date;
  isActive: boolean;
}

interface UserFormData {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  lastLoginAt?: string;
  isActive: boolean;
}

interface UserFormProps {
  initialData?: Partial<User>;
  onSubmit: (data: UserFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const UserForm: React.FC<UserFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<UserFormData>({
    defaultValues: {
      id: initialData?.id || '',
      email: initialData?.email || '',
      name: initialData?.name || '',
      createdAt: initialData?.createdAt 
        ? new Date(initialData.createdAt).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
      lastLoginAt: initialData?.lastLoginAt 
        ? new Date(initialData.lastLoginAt).toISOString().split('T')[0]
        : '',
      isActive: initialData?.isActive ?? true
    }
  });

  const handleFormSubmit: SubmitHandler<UserFormData> = async (data) => {
    await onSubmit(data);
  };

  const isProcessing = isLoading || isSubmitting;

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
          disabled={isProcessing}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        />
        {errors.id && (
          <p className="mt-1 text-sm text-red-600">{errors.id.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          Email *
        </label>
        <input
          id="email"
          type="email"
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Invalid email address'
            }
          })}
          disabled={isProcessing}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        />
        {errors.email && (
          <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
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
            required: 'Name is required',
            minLength: {
              value: 1,
              message: 'Name must be at least 1 character long'
            }
          })}
          disabled={isProcessing}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="createdAt" className="block text-sm font-medium text-gray-700">
          Created At *
        </label>
        <input
          id="createdAt"
          type="date"
          {...register('createdAt', {
            required: 'Created At is required'
          })}
          disabled={isProcessing}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        />
        {errors.createdAt && (
          <p className="mt-1 text-sm text-red-600">{errors.createdAt.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="lastLoginAt" className="block text-sm font-medium text-gray-700">
          Last Login At
        </label>
        <input
          id="lastLoginAt"
          type="date"
          {...register('lastLoginAt')}
          disabled={isProcessing}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
        />
        {errors.lastLoginAt && (
          <p className="mt-1 text-sm text-red-600">{errors.lastLoginAt.message}</p>
        )}
      </div>

      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            {...register('isActive')}
            disabled={isProcessing}
            className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
          />
          <span className="ml-2 text-sm font-medium text-gray-700">
            Is Active *
          </span>
        </label>
        {errors.isActive && (
          <p className="mt-1 text-sm text-red-600">{errors.isActive.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isProcessing}
          className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isProcessing}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

export default UserForm;