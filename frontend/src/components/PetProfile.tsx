import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import useSWR from 'swr';

interface Pet {
  id: string;
  name: string;
  breed: string;
  age: number;
  photo_url?: string;
  created_at: string;
}

interface HealthLog {
  id: string;
  pet_id: string;
  log_type: string;
  description: string;
  log_date: string;
  created_at: string;
}

const PetProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  
  // Mock data for now - will be replaced with API calls
  const [pet] = useState<Pet>({
    id: id || 'pet1',
    name: 'Buddy',
    breed: 'Golden Retriever',
    age: 3,
    created_at: '2024-01-01T00:00:00Z'
  });

  const [healthLogs] = useState<HealthLog[]>([
    {
      id: 'log1',
      pet_id: id || 'pet1',
      log_type: 'food',
      description: 'Fed morning kibble - 2 cups',
      log_date: '2024-01-15T08:00:00Z',
      created_at: '2024-01-15T08:00:00Z'
    },
    {
      id: 'log2',
      pet_id: id || 'pet1',
      log_type: 'exercise',
      description: '30-minute walk in the park',
      log_date: '2024-01-15T07:30:00Z',
      created_at: '2024-01-15T07:30:00Z'
    },
    {
      id: 'log3',
      pet_id: id || 'pet1',
      log_type: 'water',
      description: 'Refilled water bowl',
      log_date: '2024-01-14T18:00:00Z',
      created_at: '2024-01-14T18:00:00Z'
    }
  ]);

  const getLogTypeIcon = (type: string) => {
    switch (type) {
      case 'food': return '🍽️';
      case 'water': return '💧';
      case 'symptoms': return '🏥';
      case 'exercise': return '🏃';
      default: return '📝';
    }
  };

  const getLogTypeColor = (type: string) => {
    switch (type) {
      case 'food': return 'bg-green-50 border-green-200 text-green-800';
      case 'water': return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'symptoms': return 'bg-red-50 border-red-200 text-red-800';
      case 'exercise': return 'bg-purple-50 border-purple-200 text-purple-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const groupLogsByDate = (logs: HealthLog[]) => {
    const grouped: { [key: string]: HealthLog[] } = {};
    logs.forEach(log => {
      const date = formatDate(log.log_date);
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(log);
    });
    return grouped;
  };

  const groupedLogs = groupLogsByDate(healthLogs);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 space-y-6">
      {/* Header */}
      <div className="glass-card p-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 text-primary hover:text-primary-dark transition-all duration-300 text-sm font-medium group">
            <span className="transform group-hover:-translate-x-1 transition-transform duration-300">←</span>
            <span>Back to Dashboard</span>
          </Link>
          <div className="flex space-x-3">
            <Link
              to={`/health-log?petId=${pet.id}`}
              className="btn-primary flex items-center space-x-2 text-sm"
            >
              <span>📝</span>
              <span>Log Activity</span>
            </Link>
            <Link
              to={`/ai-help?petId=${pet.id}`}
              className="btn-secondary flex items-center space-x-2 text-sm"
            >
              <span>🤖</span>
              <span>AI Insights</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Pet Info Card */}
      <div className="glass-card p-8 animate-slide-up">
        <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
          <div className="relative group">
            <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-full w-32 h-32 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-105">
              {pet.photo_url ? (
                <img src={pet.photo_url} alt={pet.name} className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-md" />
              ) : (
                <span className="text-6xl animate-bounce">🐕</span>
              )}
            </div>
            <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full w-8 h-8 flex items-center justify-center shadow-lg">
              <span className="text-white text-sm">✓</span>
            </div>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">{pet.name}</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200 hover:shadow-md transition-all duration-300">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-xl">🐾</span>
                  <span className="text-sm font-medium text-blue-700">Breed</span>
                </div>
                <p className="font-semibold text-gray-900">{pet.breed}</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200 hover:shadow-md transition-all duration-300">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-xl">🎂</span>
                  <span className="text-sm font-medium text-purple-700">Age</span>
                </div>
                <p className="font-semibold text-gray-900">{pet.age} years old</p>
              </div>
              <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-4 border border-pink-200 hover:shadow-md transition-all duration-300">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-xl">📅</span>
                  <span className="text-sm font-medium text-pink-700">Member since</span>
                </div>
                <p className="font-semibold text-gray-900">{formatDate(pet.created_at)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Health Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { type: 'food', count: healthLogs.filter(log => log.log_type === 'food').length, label: 'Meals Logged', color: 'from-green-400 to-green-600', bg: 'from-green-50 to-green-100' },
          { type: 'water', count: healthLogs.filter(log => log.log_type === 'water').length, label: 'Water Logs', color: 'from-blue-400 to-blue-600', bg: 'from-blue-50 to-blue-100' },
          { type: 'exercise', count: healthLogs.filter(log => log.log_type === 'exercise').length, label: 'Exercise Sessions', color: 'from-purple-400 to-purple-600', bg: 'from-purple-50 to-purple-100' },
          { type: 'symptoms', count: healthLogs.filter(log => log.log_type === 'symptoms').length, label: 'Health Notes', color: 'from-red-400 to-red-600', bg: 'from-red-50 to-red-100' }
        ].map((stat, index) => (
          <div key={stat.type} className={`glass-card p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 animate-slide-up`} style={{animationDelay: `${index * 100}ms`}}>
            <div className={`bg-gradient-to-br ${stat.bg} rounded-xl p-4 border border-opacity-20`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-3xl">{getLogTypeIcon(stat.type)}</span>
                <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${stat.color} animate-pulse`}></div>
              </div>
              <div>
                <p className={`text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-1`}>{stat.count}</p>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Health History */}
      <div className="glass-card p-8 animate-fade-in">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg p-2">
              <span className="text-white text-xl">📊</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Health History</h2>
          </div>
          <Link
            to={`/health-log?petId=${pet.id}`}
            className="btn-primary flex items-center space-x-2 text-sm"
          >
            <span>➕</span>
            <span>Add New Log</span>
          </Link>
        </div>

        {healthLogs.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6 animate-bounce">
              <span className="text-4xl">📝</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">No health logs yet</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">Start tracking {pet.name}'s daily activities to build a comprehensive health profile</p>
            <Link
              to={`/health-log?petId=${pet.id}`}
              className="btn-primary inline-flex items-center space-x-2"
            >
              <span>🚀</span>
              <span>Log First Activity</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedLogs)
              .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
              .map(([date, logs]) => (
                <div key={date}>
                  <h3 className="text-lg font-medium text-gray-900 mb-3 border-b border-gray-200 pb-2">
                    {date}
                  </h3>
                  <div className="space-y-3">
                    {logs
                      .sort((a, b) => new Date(b.log_date).getTime() - new Date(a.log_date).getTime())
                      .map((log) => (
                        <div key={log.id} className="flex items-start space-x-4 p-4 rounded-xl border border-gray-200 bg-gradient-to-r from-white to-gray-50 hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5">
                          <div className="bg-white rounded-full p-2 shadow-sm border border-gray-100">
                            <span className="text-xl">{getLogTypeIcon(log.log_type)}</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getLogTypeColor(log.log_type)} shadow-sm`}>
                                {log.log_type.charAt(0).toUpperCase() + log.log_type.slice(1)}
                              </span>
                              <div className="flex items-center space-x-1 text-sm text-gray-500">
                                <span>🕐</span>
                                <span>{formatTime(log.log_date)}</span>
                              </div>
                            </div>
                            <p className="text-gray-900 font-medium">{log.description}</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PetProfile;