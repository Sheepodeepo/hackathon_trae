import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import Calendar from './Calendar';

interface Pet {
  id: string;
  name: string;
  breed: string;
  age: number;
  photo_url?: string;
}



const Dashboard: React.FC = () => {
  // Mock data for now - will be replaced with API calls
  const [pets] = useState<Pet[]>([
    { id: 'pet1', name: 'Buddy', breed: 'Golden Retriever', age: 3 },
    { id: 'pet2', name: 'Luna', breed: 'Border Collie', age: 2 },
  ]);





  return (
    <div className="space-y-8 p-4 sm:p-6 fade-in">
      {/* Header */}
      <div className="card glow hover-float" style={{ background: 'var(--primary-gradient)' }}>
        <div className="p-6 sm:p-8 text-white">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3 flex items-center gap-3 gradient-text">
            🏠 Pet Care Dashboard
          </h1>
          <p className="text-white/90 text-base sm:text-lg">Keep track of your furry friends' health and happiness</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <Link
          to="/add-pet"
          className="card group cursor-pointer hover-float ripple btn-click scale-in delay-100"
        >
          <div className="p-4 sm:p-6">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-2xl sm:text-3xl glow" style={{ background: 'var(--success-gradient)' }}>
                🐕
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 text-base sm:text-lg group-hover:text-blue-600 duration-normal">Add New Pet</h3>
                <p className="text-gray-600 mt-1 text-sm sm:text-base">Register a new furry friend</p>
              </div>
            </div>
          </div>
        </Link>

        <Link
          to="/health-log"
          className="card group cursor-pointer hover-float ripple btn-click scale-in delay-200"
        >
          <div className="p-4 sm:p-6">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-2xl sm:text-3xl glow" style={{ background: 'var(--primary-gradient)' }}>
                📝
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 text-base sm:text-lg group-hover:text-blue-600 duration-normal">Log Health Activity</h3>
                <p className="text-gray-600 mt-1 text-sm sm:text-base">Track food, water, symptoms</p>
              </div>
            </div>
          </div>
        </Link>

        <Link
          to="/ai-help"
          className="card group cursor-pointer hover-float ripple btn-click scale-in delay-300 sm:col-span-2 lg:col-span-1"
        >
          <div className="p-4 sm:p-6">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-2xl sm:text-3xl glow" style={{ background: 'var(--secondary-gradient)' }}>
                🤖
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 text-base sm:text-lg group-hover:text-blue-600 duration-normal">AI Recommendations</h3>
                <p className="text-gray-600 mt-1 text-sm sm:text-base">Get personalized advice</p>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Pet Overview Cards */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 slide-in-left">
            🐾 Your Pets
          </h2>
          <Link to="/add-pet" className="btn-primary text-sm px-4 py-2 btn-click glow slide-in-right">
            ✨ Add Pet
          </Link>
        </div>
        
        {pets.length === 0 ? (
          <div className="card text-center p-12">
            <div className="text-8xl mb-6 pulse">🐾</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No pets yet</h3>
            <p className="text-gray-600 mb-6 text-lg">Add your first pet to get started with tracking their health</p>
            <Link
              to="/add-pet"
              className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4"
            >
              ✨ Add Your First Pet
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {pets.map((pet, index) => (
              <Link
                key={pet.id}
                to={`/pet/${pet.id}`}
                className={`card group cursor-pointer hover-float ripple btn-click scale-in delay-${(index + 1) * 100}`}
              >
                <div className="p-4 sm:p-6">
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="relative">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center glow" style={{ background: 'var(--warning-gradient)' }}>
                        {pet.photo_url ? (
                          <img src={pet.photo_url} alt={pet.name} className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover" />
                        ) : (
                          <span className="text-2xl sm:text-3xl">🐕</span>
                        )}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center pulse">
                        <span className="text-xs">❤️</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-bold text-gray-900 text-lg sm:text-xl group-hover:text-blue-600 duration-normal">{pet.name}</h3>
                      <p className="text-gray-600 font-medium text-sm sm:text-base">{pet.breed}</p>
                      <p className="text-gray-500 text-xs sm:text-sm flex items-center justify-center gap-1">
                        🎂 {pet.age} years old
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Activity Calendar */}
      <div className="slide-in-up">
        <Calendar petId={pets.length > 0 ? pets[0].id : undefined} />
      </div>
    </div>
  );
};

export default Dashboard;