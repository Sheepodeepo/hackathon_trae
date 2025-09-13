import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { petAPI } from '../lib/api';

interface HealthLogData {
  petId: string;
  logType: 'food' | 'water' | 'symptoms' | 'exercise';
  description: string;
  date: string;
  time: string;
}

interface HealthLogProps {
  petId?: string;
  onSubmit: (data: HealthLogData) => void;
  onCancel?: () => void;
}

const HealthLog: React.FC<HealthLogProps> = ({ petId, onSubmit, onCancel }) => {
  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<HealthLogData>({
    defaultValues: {
      petId: petId || '',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5)
    }
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pets, setPets] = useState<any[]>([]);
  const [loadingPets, setLoadingPets] = useState(false);
  const selectedLogType = watch('logType');

  useEffect(() => {
    if (!petId) {
      fetchPets();
    }
  }, [petId]);

  const fetchPets = async () => {
    setLoadingPets(true);
    try {
      const petsData = await petAPI.getPets();
      setPets(petsData);
    } catch (error) {
      console.error('Error fetching pets:', error);
      // Fallback to mock data if API fails
      setPets([
        { id: 'pet1', name: 'Buddy', breed: 'Golden Retriever' },
        { id: 'pet2', name: 'Luna', breed: 'Border Collie' },
        { id: 'pet3', name: 'Max', breed: 'Labrador' }
      ]);
    } finally {
      setLoadingPets(false);
    }
  };

  const handleFormSubmit = async (data: HealthLogData) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      reset();
    } catch (error) {
      console.error('Error submitting health log:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getLogTypeIcon = (type: string) => {
    switch (type) {
      case 'food': return '🍽️';
      case 'water': return '💧';
      case 'symptoms': return '🏥';
      case 'exercise': return '🏃';
      default: return '📝';
    }
  };

  const getQuickTemplates = (type: string) => {
    switch (type) {
      case 'food':
        return [
          'Fed morning kibble - 1 cup',
          'Fed evening meal - 1 cup',
          'Gave treats during training',
          'Fed wet food - 1 can'
        ];
      case 'water':
        return [
          'Refilled water bowl',
          'Drank normal amount',
          'Drank more than usual',
          'Drank less than usual'
        ];
      case 'symptoms':
        return [
          'Seems lethargic today',
          'Coughing occasionally',
          'Scratching more than usual',
          'Limping on left/right leg'
        ];
      case 'exercise':
        return [
          '30-minute walk',
          'Played fetch in yard',
          'Swimming session',
          'Training session'
        ];
      default:
        return [];
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="glass-card p-8 animate-fade-in">
          <div className="flex items-center space-x-3 mb-8">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg p-3">
              <span className="text-white text-2xl">📝</span>
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Log Health Activity</h2>
          </div>
      
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8">
            {/* Pet Selection (if no petId provided) */}
            {!petId && (
              <div className="animate-slide-up">
                <label htmlFor="petId" className="flex items-center space-x-2 text-sm font-semibold text-gray-700 mb-3">
                  <span className="text-lg">🐕</span>
                  <span>Select Pet *</span>
                </label>
                <select
                  id="petId"
                  {...register('petId', { required: 'Please select a pet' })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-white shadow-sm hover:shadow-md text-gray-900 font-medium"
                  disabled={loadingPets}
                >
                  <option value="">{loadingPets ? 'Loading pets...' : 'Choose a pet...'}</option>
                  {pets.map((pet) => (
                    <option key={pet.id} value={pet.id}>
                      🐕 {pet.name} ({pet.breed})
                    </option>
                  ))}
                </select>
                {errors.petId && (
                  <p className="mt-2 text-sm text-red-500 flex items-center space-x-1">
                    <span>⚠️</span>
                    <span>{errors.petId.message}</span>
                  </p>
                )}
              </div>
            )}

            {/* Log Type */}
            <div className="animate-slide-up" style={{animationDelay: '100ms'}}>
              <label className="flex items-center space-x-2 text-sm font-semibold text-gray-700 mb-4">
                <span className="text-lg">🎯</span>
                <span>Activity Type *</span>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { value: 'food', label: 'Food', icon: '🍽️', color: 'from-green-400 to-green-600', bg: 'from-green-50 to-green-100' },
                  { value: 'water', label: 'Water', icon: '💧', color: 'from-blue-400 to-blue-600', bg: 'from-blue-50 to-blue-100' },
                  { value: 'symptoms', label: 'Symptoms', icon: '🏥', color: 'from-red-400 to-red-600', bg: 'from-red-50 to-red-100' },
                  { value: 'exercise', label: 'Exercise', icon: '🏃', color: 'from-purple-400 to-purple-600', bg: 'from-purple-50 to-purple-100' }
                ].map((type) => (
                  <label key={type.value} className="cursor-pointer group">
                    <input
                      type="radio"
                      value={type.value}
                      {...register('logType', { required: 'Please select an activity type' })}
                      className="sr-only"
                    />
                    <div className={`p-5 border-2 rounded-xl text-center transition-all duration-300 transform group-hover:scale-105 group-hover:shadow-lg ${
                      selectedLogType === type.value
                        ? `border-transparent bg-gradient-to-br ${type.bg} shadow-lg scale-105`
                        : 'border-gray-200 hover:border-gray-300 bg-white shadow-sm'
                    }`}>
                      <div className="text-3xl mb-2 transform transition-transform duration-300 group-hover:scale-110">{type.icon}</div>
                      <div className={`text-sm font-semibold ${
                        selectedLogType === type.value
                          ? `bg-gradient-to-r ${type.color} bg-clip-text text-transparent`
                          : 'text-gray-700'
                      }`}>{type.label}</div>
                    </div>
                  </label>
                ))}
              </div>
              {errors.logType && (
                <p className="mt-3 text-sm text-red-500 flex items-center space-x-1">
                  <span>⚠️</span>
                  <span>{errors.logType.message}</span>
                </p>
              )}
            </div>

            {/* Quick Templates */}
            {selectedLogType && (
              <div className="animate-slide-up" style={{animationDelay: '200ms'}}>
                <label className="flex items-center space-x-2 text-sm font-semibold text-gray-700 mb-4">
                  <span className="text-lg">⚡</span>
                  <span>Quick Templates</span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {getQuickTemplates(selectedLogType).map((template, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        const descriptionField = document.getElementById('description') as HTMLTextAreaElement;
                        if (descriptionField) {
                          descriptionField.value = template;
                          descriptionField.focus();
                        }
                      }}
                      className="p-3 text-left text-sm bg-gradient-to-r from-white to-gray-50 hover:from-blue-50 hover:to-purple-50 rounded-xl border border-gray-200 hover:border-blue-300 transition-all duration-300 transform hover:scale-105 hover:shadow-md font-medium text-gray-700 hover:text-gray-900"
                    >
                      <span className="text-xs text-gray-500 mr-2">💡</span>
                      {template}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="animate-slide-up" style={{animationDelay: '300ms'}}>
              <label htmlFor="description" className="flex items-center space-x-2 text-sm font-semibold text-gray-700 mb-3">
                <span className="text-lg">📝</span>
                <span>Description *</span>
              </label>
              <textarea
                id="description"
                {...register('description', { 
                  required: 'Description is required',
                  minLength: { value: 5, message: 'Description must be at least 5 characters' }
                })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 resize-none bg-white shadow-sm hover:shadow-md text-gray-900 font-medium placeholder-gray-400"
                rows={4}
                placeholder="Describe the activity in detail... 🐾"
              />
              {errors.description && (
                <p className="mt-2 text-sm text-red-500 flex items-center space-x-1">
                  <span>⚠️</span>
                  <span>{errors.description.message}</span>
                </p>
              )}
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-slide-up" style={{animationDelay: '400ms'}}>
              <div>
                <label htmlFor="date" className="flex items-center space-x-2 text-sm font-semibold text-gray-700 mb-3">
                  <span className="text-lg">📅</span>
                  <span>Date *</span>
                </label>
                <input
                  type="date"
                  id="date"
                  {...register('date', { required: 'Date is required' })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-white shadow-sm hover:shadow-md text-gray-900 font-medium"
                />
                {errors.date && (
                  <p className="mt-2 text-sm text-red-500 flex items-center space-x-1">
                    <span>⚠️</span>
                    <span>{errors.date.message}</span>
                  </p>
                )}
              </div>
              
              <div>
                <label htmlFor="time" className="flex items-center space-x-2 text-sm font-semibold text-gray-700 mb-3">
                  <span className="text-lg">🕐</span>
                  <span>Time *</span>
                </label>
                <input
                  type="time"
                  id="time"
                  {...register('time', { required: 'Time is required' })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-white shadow-sm hover:shadow-md text-gray-900 font-medium"
                />
                {errors.time && (
                  <p className="mt-2 text-sm text-red-500 flex items-center space-x-1">
                    <span>⚠️</span>
                    <span>{errors.time.message}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 pt-6 animate-slide-up" style={{animationDelay: '500ms'}}>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 btn-primary py-4 px-6 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform transition-all duration-300 hover:scale-105 disabled:hover:scale-100 flex items-center justify-center space-x-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Logging...</span>
                  </>
                ) : (
                  <>
                    <span>{selectedLogType ? getLogTypeIcon(selectedLogType) : '📝'}</span>
                    <span>Log {selectedLogType ? selectedLogType.charAt(0).toUpperCase() + selectedLogType.slice(1) : 'Activity'}</span>
                  </>
                )}
              </button>
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="flex-1 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 py-4 px-6 rounded-xl hover:from-gray-200 hover:to-gray-300 transition-all duration-300 font-semibold transform hover:scale-105 flex items-center justify-center space-x-2 border border-gray-300 shadow-sm hover:shadow-md"
                >
                  <span>❌</span>
                  <span>Cancel</span>
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HealthLog;