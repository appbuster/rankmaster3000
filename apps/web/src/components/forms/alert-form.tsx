import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';

interface Keyword {
  id: string;
  name: string;
}

interface AlertFormData {
  id: string;
  type: AlertType;
  condition: string;
  isActive: boolean;
  lastTriggeredAt?: string;
  createdAt: string;
  keywordId: string;
}

enum AlertType {
  PRICE = 'PRICE',
  VOLUME = 'VOLUME',
  TREND = 'TREND',
  NEWS = 'NEWS'
}

interface AlertFormProps {
  initialData?: Partial<AlertFormData>;
  keywords: Keyword[];
  onSubmit: (data: AlertFormData) => Promise<void>;
  onCancel: () => void;
}

export const AlertForm: React.FC<AlertFormProps> = ({
  initialData,
  keywords,
  onSubmit,
  onCancel
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<AlertFormData>({
    defaultValues: {
      id: initialData?.id || '',
      type: initialData?.type || AlertType.PRICE,
      condition: initialData?.condition || '',
      isActive: initialData?.isActive ?? true,
      lastTriggeredAt: initialData?.lastTriggeredAt || '',
      createdAt: initialData?.createdAt || new Date().toISOString().split('T')[0],
      keywordId: initialData?.keywordId || ''
    }
  });

  const handleFormSubmit = async (data: AlertFormData) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="alert-form">
      <div className="form-group">
        <label htmlFor="id">ID *</label>
        <input
          id="id"
          type="text"
          {...register('id', {
            required: 'ID is required'
          })}
          disabled={isSubmitting}
        />
        {errors.id && <span className="error">{errors.id.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="type">Type *</label>
        <Controller
          name="type"
          control={control}
          rules={{ required: 'Type is required' }}
          render={({ field }) => (
            <select {...field} id="type" disabled={isSubmitting}>
              <option value="">Select type</option>
              {Object.values(AlertType).map(type => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          )}
        />
        {errors.type && <span className="error">{errors.type.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="condition">Condition *</label>
        <textarea
          id="condition"
          rows={4}
          {...register('condition', {
            required: 'Condition is required',
            minLength: {
              value: 5,
              message: 'Condition must be at least 5 characters'
            }
          })}
          disabled={isSubmitting}
        />
        {errors.condition && <span className="error">{errors.condition.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="isActive">
          <Controller
            name="isActive"
            control={control}
            render={({ field: { value, onChange } }) => (
              <input
                id="isActive"
                type="checkbox"
                checked={value}
                onChange={(e) => onChange(e.target.checked)}
                disabled={isSubmitting}
              />
            )}
          />
          Is Active *
        </label>
      </div>

      <div className="form-group">
        <label htmlFor="lastTriggeredAt">Last Triggered At</label>
        <input
          id="lastTriggeredAt"
          type="datetime-local"
          {...register('lastTriggeredAt')}
          disabled={isSubmitting}
        />
        {errors.lastTriggeredAt && <span className="error">{errors.lastTriggeredAt.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="createdAt">Created At *</label>
        <input
          id="createdAt"
          type="date"
          {...register('createdAt', {
            required: 'Created at is required'
          })}
          disabled={isSubmitting}
        />
        {errors.createdAt && <span className="error">{errors.createdAt.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="keywordId">Keyword *</label>
        <Controller
          name="keywordId"
          control={control}
          rules={{ required: 'Keyword is required' }}
          render={({ field }) => (
            <select {...field} id="keywordId" disabled={isSubmitting}>
              <option value="">Select keyword</option>
              {keywords.map(keyword => (
                <option key={keyword.id} value={keyword.id}>
                  {keyword.name}
                </option>
              ))}
            </select>
          )}
        />
        {errors.keywordId && <span className="error">{errors.keywordId.message}</span>}
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="btn-cancel"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-submit"
        >
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};