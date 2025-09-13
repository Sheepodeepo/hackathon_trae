import React, { useState } from 'react';
import useSWR from 'swr';
import { aiAPI } from '../lib/api';

interface AIProviderConfigProps {
  onClose?: () => void;
}

const AIProviderConfig: React.FC<AIProviderConfigProps> = ({ onClose }) => {
  const [showApiKeys, setShowApiKeys] = useState(false);
  
  // Fetch available AI providers
  const { data: providersData, mutate } = useSWR('/api/ai/providers', () => aiAPI.getProviders());

  const providerDetails = [
    {
      id: 'openai',
      name: 'OpenAI GPT',
      icon: '🤖',
      description: 'Advanced language model for natural conversations',
      envVar: 'OPENAI_API_KEY',
      website: 'https://platform.openai.com/api-keys',
      color: 'green'
    },
    {
      id: 'claude',
      name: 'Anthropic Claude',
      icon: '🧠',
      description: 'Constitutional AI with strong reasoning capabilities',
      envVar: 'ANTHROPIC_API_KEY',
      website: 'https://console.anthropic.com/',
      color: 'purple'
    },
    {
      id: 'gemini',
      name: 'Google Gemini',
      icon: '💎',
      description: 'Google\'s multimodal AI with advanced capabilities',
      envVar: 'GOOGLE_API_KEY',
      website: 'https://makersuite.google.com/app/apikey',
      color: 'blue'
    }
  ];

  const getStatusColor = (isAvailable: boolean) => {
    return isAvailable ? 'text-green-600' : 'text-red-600';
  };

  const getStatusIcon = (isAvailable: boolean) => {
    return isAvailable ? '✅' : '❌';
  };

  const getProviderColor = (color: string, isAvailable: boolean) => {
    const opacity = isAvailable ? '50' : '100';
    switch (color) {
      case 'green': return `bg-green-${opacity} border-green-200`;
      case 'purple': return `bg-purple-${opacity} border-purple-200`;
      case 'blue': return `bg-blue-${opacity} border-blue-200`;
      default: return `bg-gray-${opacity} border-gray-200`;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">AI Provider Configuration</h2>
              <p className="text-gray-600 mt-1">Manage your AI service providers and API keys</p>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <span className="text-2xl">×</span>
              </button>
            )}
          </div>
        </div>

        <div className="p-6">
          {/* Status Overview */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Configuration Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {providersData?.all_providers.length || 0}
                </div>
                <div className="text-sm text-gray-600">Total Providers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {providersData?.available_providers.length || 0}
                </div>
                <div className="text-sm text-gray-600">Configured</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {(providersData?.all_providers.length || 0) - (providersData?.available_providers.length || 0)}
                </div>
                <div className="text-sm text-gray-600">Pending Setup</div>
              </div>
            </div>
          </div>

          {/* Provider Cards */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Available Providers</h3>
            {providerDetails.map((provider) => {
              const isAvailable = providersData?.available_providers.includes(provider.id) ?? false;
              const isDefault = providersData?.default_provider === provider.id;
              
              return (
                <div
                  key={provider.id}
                  className={`border rounded-lg p-4 transition-all ${
                    getProviderColor(provider.color, isAvailable)
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="text-3xl">{provider.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-lg font-semibold text-gray-900">{provider.name}</h4>
                          {isDefault && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600 mt-1">{provider.description}</p>
                        
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-gray-700">Status:</span>
                            <span className={`text-sm font-medium ${getStatusColor(isAvailable)}`}>
                              {getStatusIcon(isAvailable)} {isAvailable ? 'Configured' : 'Not Configured'}
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-gray-700">Environment Variable:</span>
                            <code className="text-sm bg-gray-100 px-2 py-1 rounded">{provider.envVar}</code>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col space-y-2">
                      {!isAvailable && (
                        <a
                          href={provider.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors text-center"
                        >
                          Get API Key
                        </a>
                      )}
                      
                      <button
                        onClick={() => mutate()}
                        className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        Refresh Status
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Setup Instructions */}
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">Setup Instructions</h3>
            <div className="space-y-2 text-sm text-blue-800">
              <p>1. Click "Get API Key" for any provider you want to configure</p>
              <p>2. Create an account and generate an API key on the provider's website</p>
              <p>3. Add the API key to your environment variables (e.g., in .env file)</p>
              <p>4. Restart the application for changes to take effect</p>
              <p>5. Click "Refresh Status" to verify the configuration</p>
            </div>
          </div>

          {/* Environment Variables Help */}
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h3 className="text-lg font-semibold text-yellow-900 mb-3">Environment Variables</h3>
            <p className="text-sm text-yellow-800 mb-3">
              Add these variables to your .env file in the project root:
            </p>
            <div className="bg-gray-900 text-green-400 p-3 rounded text-sm font-mono">
              {providerDetails.map((provider) => (
                <div key={provider.id}>
                  {provider.envVar}=your_api_key_here
                </div>
              ))}
            </div>
          </div>
        </div>

        {onClose && (
          <div className="p-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIProviderConfig;