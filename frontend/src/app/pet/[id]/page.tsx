import React from 'react';
import { useParams } from 'react-router-dom';

const PetProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Pet Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-4xl">🐕</span>
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">Buddy</h1>
              <p className="text-lg text-gray-600">Golden Retriever • 3 years old</p>
              <div className="mt-2 flex space-x-2">
                <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">Healthy</span>
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">Active</span>
              </div>
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Edit Profile
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Health History */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Health History</h2>
            <div className="space-y-4">
              <div className="border-l-4 border-green-400 pl-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900">Morning Feeding</p>
                    <p className="text-sm text-gray-600">Fed 2 cups of kibble</p>
                  </div>
                  <span className="text-xs text-gray-500">Today 8:00 AM</span>
                </div>
              </div>
              
              <div className="border-l-4 border-blue-400 pl-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900">Water Refill</p>
                    <p className="text-sm text-gray-600">Fresh water bowl refilled</p>
                  </div>
                  <span className="text-xs text-gray-500">Yesterday 6:00 PM</span>
                </div>
              </div>
              
              <div className="border-l-4 border-yellow-400 pl-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900">Exercise</p>
                    <p className="text-sm text-gray-600">30-minute walk in the park</p>
                  </div>
                  <span className="text-xs text-gray-500">Yesterday 7:00 AM</span>
                </div>
              </div>
            </div>
            
            <button className="mt-4 w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
              View All History
            </button>
          </div>
          
          {/* AI Recommendations */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-xl">🤖</span>
              <h2 className="text-xl font-semibold text-gray-900">AI Recommendations</h2>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-medium text-blue-900 mb-2">Feeding Schedule</h3>
                <p className="text-sm text-blue-800">Based on Buddy's age and breed, consider splitting daily food into 2-3 smaller meals for better digestion.</p>
              </div>
              
              <div className="p-4 bg-green-50 rounded-lg">
                <h3 className="font-medium text-green-900 mb-2">Exercise Routine</h3>
                <p className="text-sm text-green-800">Golden Retrievers need 60-90 minutes of exercise daily. Swimming is excellent for joint health.</p>
              </div>
              
              <div className="p-4 bg-purple-50 rounded-lg">
                <h3 className="font-medium text-purple-900 mb-2">Health Monitoring</h3>
                <p className="text-sm text-purple-800">Watch for hip dysplasia signs common in Golden Retrievers. Regular vet checkups recommended.</p>
              </div>
            </div>
            
            <button className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Get More Recommendations
            </button>
          </div>
        </div>
        
        {/* Quick Actions */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
              <span className="text-2xl mb-2">🍽️</span>
              <span className="text-sm font-medium text-gray-700">Log Feeding</span>
            </button>
            <button className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
              <span className="text-2xl mb-2">💧</span>
              <span className="text-sm font-medium text-gray-700">Log Water</span>
            </button>
            <button className="flex flex-col items-center p-4 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
              <span className="text-2xl mb-2">🏥</span>
              <span className="text-sm font-medium text-gray-700">Log Symptoms</span>
            </button>
            <button className="flex flex-col items-center p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors">
              <span className="text-2xl mb-2">🏃</span>
              <span className="text-sm font-medium text-gray-700">Log Exercise</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PetProfilePage;