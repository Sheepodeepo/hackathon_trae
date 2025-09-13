import React from 'react';

const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Pet Care Dashboard</h1>
        
        {/* Pet Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">🐕</span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Buddy</h3>
                <p className="text-gray-600">Golden Retriever, 3 years</p>
              </div>
            </div>
            <div className="mt-4 flex space-x-2">
              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Healthy</span>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Active</span>
            </div>
          </div>
        </div>
        
        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
              <span className="text-2xl mb-2">🍽️</span>
              <span className="text-sm font-medium text-gray-700">Log Food</span>
            </button>
            <button className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
              <span className="text-2xl mb-2">💧</span>
              <span className="text-sm font-medium text-gray-700">Log Water</span>
            </button>
            <button className="flex flex-col items-center p-4 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
              <span className="text-2xl mb-2">🏥</span>
              <span className="text-sm font-medium text-gray-700">Log Symptoms</span>
            </button>
            <button className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
              <span className="text-2xl mb-2">🤖</span>
              <span className="text-sm font-medium text-gray-700">AI Advice</span>
            </button>
          </div>
        </div>
        
        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <span className="text-lg">🍽️</span>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Fed morning kibble - 2 cups</p>
                <p className="text-xs text-gray-500">Today, 8:00 AM</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <span className="text-lg">💧</span>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Fresh water refilled</p>
                <p className="text-xs text-gray-500">Yesterday, 6:00 PM</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;