import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { healthLogAPI } from '../lib/api';

interface CalendarProps {
  petId?: string;
}

interface HealthLogActivity {
  id: string;
  log_type: string;
  description: string;
  log_date: string;
  pet_id: string;
}

const Calendar: React.FC<CalendarProps> = ({ petId }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activities, setActivities] = useState<HealthLogActivity[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    if (petId) {
      fetchActivities();
    }
  }, [petId, currentDate]);

  const fetchActivities = async () => {
    if (!petId) return;
    
    setLoading(true);
    try {
      const logs = await healthLogAPI.getHealthLogs(petId);
      setActivities(logs);
    } catch (error) {
      console.error('Error fetching health logs:', error);
      // Fallback to mock data
      setActivities([
        {
          id: '1',
          log_type: 'food',
          description: 'Fed morning kibble',
          log_date: new Date().toISOString(),
          pet_id: petId
        },
        {
          id: '2',
          log_type: 'exercise',
          description: '30-minute walk',
          log_date: new Date(Date.now() - 86400000).toISOString(),
          pet_id: petId
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'food': return '🍽️';
      case 'water': return '💧';
      case 'symptoms': return '🏥';
      case 'exercise': return '🏃';
      default: return '📝';
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'food': return 'bg-green-100 text-green-800';
      case 'water': return 'bg-blue-100 text-blue-800';
      case 'symptoms': return 'bg-red-100 text-red-800';
      case 'exercise': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getActivitiesForDate = (day: number) => {
    const dateStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString().split('T')[0];
    return activities.filter(activity => 
      activity.log_date.split('T')[0] === dateStr
    );
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const today = new Date();
  const isCurrentMonth = currentDate.getMonth() === today.getMonth() && currentDate.getFullYear() === today.getFullYear();

  return (
    <div className="bg-white rounded-xl shadow-soft p-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">
          📅 Activity Calendar
        </h3>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigateMonth('prev')}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft className="h-5 w-5 text-gray-600" />
          </button>
          <h4 className="text-lg font-semibold text-gray-800 min-w-[140px] text-center">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h4>
          <button
            onClick={() => navigateMonth('next')}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronRight className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map(day => (
          <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Empty cells for days before month starts */}
        {Array.from({ length: firstDay }, (_, i) => (
          <div key={`empty-${i}`} className="h-20 p-1"></div>
        ))}
        
        {/* Days of the month */}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const dayActivities = getActivitiesForDate(day);
          const isToday = isCurrentMonth && day === today.getDate();
          
          return (
            <div
              key={day}
              className={`h-20 p-1 border border-gray-100 rounded-lg cursor-pointer transition-all duration-200 hover:bg-gray-50 ${
                isToday ? 'bg-blue-50 border-blue-200' : ''
              }`}
              onClick={() => setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
            >
              <div className={`text-sm font-medium mb-1 ${
                isToday ? 'text-blue-600' : 'text-gray-700'
              }`}>
                {day}
              </div>
              
              {/* Activity indicators */}
              <div className="space-y-1">
                {dayActivities.slice(0, 2).map((activity, idx) => (
                  <div
                    key={activity.id}
                    className={`text-xs px-1 py-0.5 rounded text-center ${getActivityColor(activity.log_type)}`}
                    title={activity.description}
                  >
                    <span className="mr-1">{getActivityIcon(activity.log_type)}</span>
                    {activity.log_type}
                  </div>
                ))}
                {dayActivities.length > 2 && (
                  <div className="text-xs text-gray-500 text-center">
                    +{dayActivities.length - 2} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Activity Legend */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <h5 className="text-sm font-medium text-gray-700 mb-3">Activity Types</h5>
        <div className="flex flex-wrap gap-3">
          {[
            { type: 'food', label: 'Food' },
            { type: 'water', label: 'Water' },
            { type: 'exercise', label: 'Exercise' },
            { type: 'symptoms', label: 'Symptoms' }
          ].map(({ type, label }) => (
            <div key={type} className="flex items-center space-x-2">
              <span className="text-sm">{getActivityIcon(type)}</span>
              <span className="text-xs text-gray-600">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Loading indicator */}
      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center rounded-xl">
          <div className="text-gray-500">Loading activities...</div>
        </div>
      )}
    </div>
  );
};

export default Calendar;