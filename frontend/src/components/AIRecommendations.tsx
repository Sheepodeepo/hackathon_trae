import React, { useState, useEffect } from 'react';
import useSWR from 'swr';
import { aiAPI } from '../lib/api';
import AIProviderConfig from './AIProviderConfig';

interface Recommendation {
  id: string;
  title: string;
  description: string;
  confidence: number;
  category: 'health' | 'nutrition' | 'exercise' | 'behavior' | 'general';
}

interface AIRecommendationsProps {
  petId: string;
  petData?: {
    name: string;
    breed: string;
    age: number;
  };
}

const AIRecommendations: React.FC<AIRecommendationsProps> = ({ petId, petData }) => {
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [customAnswer, setCustomAnswer] = useState<string | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<'openai' | 'claude' | 'gemini'>('openai');
  const [showConfig, setShowConfig] = useState(false);
  
  // Fetch available AI providers
  const { data: providersData } = useSWR('/api/ai/providers', () => aiAPI.getProviders());

  // Fetch general recommendations with selected provider
  const { data: recommendations, error, isLoading, mutate } = useSWR(
    [`/api/ai/recommendations/${petId}`, selectedProvider],
    () => aiAPI.getRecommendations(petId, selectedProvider),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false
    }
  );
  
  // Update selected provider based on available providers
  useEffect(() => {
    if (providersData?.available_providers?.length > 0) {
      const firstAvailable = providersData.available_providers[0];
      if (['openai', 'claude', 'gemini'].includes(firstAvailable)) {
        setSelectedProvider(firstAvailable as 'openai' | 'claude' | 'gemini');
      }
    } else if (providersData?.default_provider) {
      setSelectedProvider(providersData.default_provider as 'openai' | 'claude' | 'gemini');
    }
  }, [providersData]);

  const handleAskQuestion = async () => {
    if (!question.trim()) return;
    
    setIsAsking(true);
    setCustomAnswer(null);
    
    try {
      const data = await aiAPI.askQuestion({
        petId,
        question,
        provider: selectedProvider
      });
      setCustomAnswer(data.answer);
    } catch (error) {
      console.error('Error asking AI:', error);
      setCustomAnswer('Sorry, I couldn\'t process your question right now. Please try again later.');
    } finally {
      setIsAsking(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'health': return '🏥';
      case 'nutrition': return '🍽️';
      case 'exercise': return '🏃';
      case 'behavior': return '🧠';
      default: return '💡';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'health': return 'bg-red-50 border-red-200 text-red-800';
      case 'nutrition': return 'bg-green-50 border-green-200 text-green-800';
      case 'exercise': return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'behavior': return 'bg-purple-50 border-purple-200 text-purple-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'openai': return '🤖';
      case 'claude': return '🧠';
      case 'gemini': return '💎';
      default: return '🤖';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* AI Provider Selection */}
        <div className="glass-card p-8 animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg p-3">
                <span className="text-white text-xl">🤖</span>
              </div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">AI Provider</h3>
            </div>
          <div className="flex items-center space-x-2">
            {providersData && (
              <span className="text-sm text-gray-500">
                {providersData.available_providers.length} of {providersData.all_providers.length} available
              </span>
            )}
            <button
              onClick={() => setShowConfig(true)}
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              Configure
            </button>
          </div>
        </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { value: 'openai', label: 'OpenAI GPT', icon: '🤖' },
            { value: 'claude', label: 'Anthropic Claude', icon: '🧠' },
            { value: 'gemini', label: 'Google Gemini', icon: '💎' }
          ].map((provider) => {
            const isAvailable = providersData?.available_providers.includes(provider.value) ?? false;
            const isSelected = selectedProvider === provider.value;
            
            return (
              <button
                key={provider.value}
                onClick={() => isAvailable && setSelectedProvider(provider.value as any)}
                disabled={!isAvailable}
                className={`relative p-6 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 ${
                  isSelected && isAvailable
                    ? 'border-transparent bg-gradient-to-br from-blue-50 to-purple-50 shadow-lg scale-105'
                    : isAvailable
                    ? 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md'
                    : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                }`}
              >
                <div className="text-center">
                  <div className={`text-4xl mb-3 transform transition-transform duration-300 ${
                    isSelected && isAvailable ? 'scale-110' : 'group-hover:scale-110'
                  }`}>{provider.icon}</div>
                  <div className={`font-semibold mb-1 ${
                    isSelected && isAvailable
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'
                      : 'text-gray-900'
                  }`}>{provider.label}</div>
                  {!isAvailable && (
                    <span className="text-xs text-red-500 font-medium">Not configured</span>
                  )}
                  {isSelected && isAvailable && (
                    <div className="absolute -top-2 -right-2 bg-gradient-to-r from-green-400 to-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                      ✓
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
          {providersData?.available_providers.length === 0 && (
            <div className="col-span-full mt-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl">
              <div className="flex items-center space-x-2">
                <span className="text-xl">⚠️</span>
                <p className="text-sm text-yellow-800 font-medium">
                  No AI providers are currently configured. Please set up API keys in your environment variables.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Ask AI Question */}
        <div className="glass-card p-8 animate-slide-up" style={{animationDelay: '100ms'}}>
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-lg p-3">
              <span className="text-white text-xl">{getProviderIcon(selectedProvider)}</span>
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Ask AI About {petData?.name || 'Your Pet'}
            </h3>
          </div>
        
          <div className="space-y-6">
            <div>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={`Ask anything about ${petData?.name || 'your pet'}'s care, health, or behavior... 🐾`}
                className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 resize-none bg-white shadow-sm hover:shadow-md text-gray-900 font-medium placeholder-gray-400"
                rows={4}
              />
            </div>
          
            <button
              onClick={handleAskQuestion}
              disabled={!question.trim() || isAsking || !providersData?.available_providers.includes(selectedProvider)}
              className="w-full btn-primary py-4 px-6 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transform transition-all duration-300 hover:scale-105 disabled:hover:scale-100 flex items-center justify-center space-x-2"
            >
              {isAsking ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Thinking...</span>
                </>
              ) : (
                <>
                  <span>{getProviderIcon(selectedProvider)}</span>
                  <span>Ask {selectedProvider.charAt(0).toUpperCase() + selectedProvider.slice(1)}</span>
                </>
              )}
            </button>
            {!providersData?.available_providers.includes(selectedProvider) && (
              <div className="p-3 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">⚠️</span>
                  <p className="text-sm text-red-600 font-medium">
                    {selectedProvider.charAt(0).toUpperCase() + selectedProvider.slice(1)} is not configured. Please set up the API key.
                  </p>
                </div>
              </div>
            )}
          
            {customAnswer && (
              <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 rounded-xl shadow-lg animate-fade-in">
                <div className="flex items-start space-x-4">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg p-2 flex-shrink-0">
                    <span className="text-white text-lg">{getProviderIcon(selectedProvider)}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-blue-900 mb-3 flex items-center space-x-2">
                      <span>🎯</span>
                      <span>AI Response:</span>
                    </p>
                    <div className="bg-white bg-opacity-70 rounded-lg p-4 border border-blue-100">
                      <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{customAnswer}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* General Recommendations */}
        <div className="glass-card p-8 animate-slide-up" style={{animationDelay: '200ms'}}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg p-3">
                <span className="text-white text-xl">🎯</span>
              </div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Personalized Recommendations
              </h3>
            </div>
            <button
              onClick={() => mutate()}
              disabled={isLoading}
              className="px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 rounded-xl hover:from-gray-200 hover:to-gray-300 transition-all duration-300 font-medium transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 flex items-center space-x-2"
            >
              <span>🔄</span>
              <span>{isLoading ? 'Loading...' : 'Refresh'}</span>
            </button>
          </div>
        
          {isLoading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-white bg-opacity-50 rounded-xl p-6 border border-gray-200">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gray-300 rounded-lg"></div>
                    <div className="flex-1 space-y-3">
                      <div className="h-5 bg-gray-300 rounded-lg w-3/4"></div>
                      <div className="h-4 bg-gray-300 rounded-lg w-full"></div>
                      <div className="h-3 bg-gray-300 rounded-lg w-1/2"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        
          {error && (
            <div className="p-6 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">❌</span>
                <p className="text-red-800 font-medium">Failed to load recommendations. Please try again.</p>
              </div>
            </div>
          )}
        
          {recommendations && (
            <div className="space-y-6">
              {recommendations.recommendations?.map((rec: Recommendation, index: number) => (
                <div
                  key={rec.id || index}
                  className={`p-6 border-2 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg ${getCategoryColor(rec.category)} bg-opacity-60 backdrop-blur-sm`}
                >
                  <div className="flex items-start space-x-4">
                    <div className="bg-white bg-opacity-80 rounded-lg p-3 flex-shrink-0">
                      <span className="text-2xl">{getCategoryIcon(rec.category)}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg mb-2">{rec.title}</h4>
                      <p className="text-sm opacity-90 leading-relaxed mb-3">{rec.description}</p>
                      {rec.confidence && (
                        <div className="flex items-center space-x-3">
                          <div className="flex-1 bg-white bg-opacity-50 rounded-full h-2">
                            <div 
                              className="bg-current h-2 rounded-full transition-all duration-500"
                              style={{ width: `${rec.confidence * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-semibold opacity-75 bg-white bg-opacity-50 px-2 py-1 rounded-full">
                            {Math.round(rec.confidence * 100)}% confidence
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            
              {recommendations.error && (
                <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">⚠️</span>
                    <p className="text-sm text-yellow-800 font-medium">{recommendations.error}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      
        {/* Quick Tips */}
        <div className="glass-card p-8 animate-slide-up" style={{animationDelay: '300ms'}}>
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg p-3">
              <span className="text-white text-xl">💡</span>
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">Quick Tips</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200 transform transition-all duration-300 hover:scale-105 hover:shadow-lg">
              <h4 className="font-bold text-green-900 mb-2 flex items-center space-x-2">
                <span className="text-lg">💡</span>
                <span>Daily Care</span>
              </h4>
              <p className="text-sm text-green-800 leading-relaxed">Maintain consistent feeding and exercise schedules</p>
            </div>
            <div className="p-5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 transform transition-all duration-300 hover:scale-105 hover:shadow-lg">
              <h4 className="font-bold text-blue-900 mb-2 flex items-center space-x-2">
                <span className="text-lg">📊</span>
                <span>Health Tracking</span>
              </h4>
              <p className="text-sm text-blue-800 leading-relaxed">Log activities daily for better AI insights</p>
            </div>
            <div className="p-5 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200 transform transition-all duration-300 hover:scale-105 hover:shadow-lg">
              <h4 className="font-bold text-purple-900 mb-2 flex items-center space-x-2">
                <span className="text-lg">🏥</span>
                <span>Vet Visits</span>
              </h4>
              <p className="text-sm text-purple-800 leading-relaxed">Schedule regular checkups for preventive care</p>
            </div>
            <div className="p-5 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200 transform transition-all duration-300 hover:scale-105 hover:shadow-lg">
              <h4 className="font-bold text-orange-900 mb-2 flex items-center space-x-2">
                <span className="text-lg">🎯</span>
                <span>Emergency</span>
              </h4>
              <p className="text-sm text-orange-800 leading-relaxed">Contact vet immediately for serious symptoms</p>
            </div>
          </div>
        </div>
      
        {/* AI Provider Configuration Modal */}
        {showConfig && (
          <AIProviderConfig onClose={() => setShowConfig(false)} />
        )}
      </div>
    </div>
  );
};

export default AIRecommendations;