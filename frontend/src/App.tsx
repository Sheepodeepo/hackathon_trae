import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import PetProfile from './components/PetProfile';
import Community from './components/Community';
import PetForm from './components/PetForm';
import HealthLog from './components/HealthLog';
import AIRecommendations from './components/AIRecommendations';
import { healthLogAPI } from './lib/api';

// Navigation component
function Navigation() {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: 'Dashboard', icon: '🏠' },
    { path: '/community', label: 'Community', icon: '👥' },
    { path: '/add-pet', label: 'Add Pet', icon: '🐕' },
    { path: '/health-log', label: 'Health Log', icon: '📝' },
    { path: '/ai-help', label: 'AI Help', icon: '🤖' },
  ];

  return (
    <nav className="bg-white/95 backdrop-blur-md shadow-soft border-b border-gray-200/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 lg:h-18">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-medium">
              <span className="text-xl text-white">🐾</span>
            </div>
            <h1 className="text-xl lg:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              PetCare
            </h1>
          </div>
          
          <div className="hidden md:flex space-x-2 lg:space-x-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`group flex items-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 hover:scale-105 ${
                  location.pathname === item.path
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-medium'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80 hover:shadow-soft'
                }`}
              >
                <span className="text-lg group-hover:scale-110 transition-transform duration-200">{item.icon}</span>
                <span className="hidden lg:block">{item.label}</span>
              </Link>
            ))}
          </div>
          
          <div className="flex items-center space-x-3">
            <button className="p-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/80 transition-all duration-200 hover:scale-105 hover:shadow-soft">
              <span className="text-lg">👤</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile navigation */}
      <div className="md:hidden border-t border-gray-200/50 bg-white/95 backdrop-blur-md">
        <div className="flex justify-around py-3 px-2">
          {navItems.slice(0, 4).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`group flex flex-col items-center py-2 px-3 rounded-lg text-xs font-medium transition-all duration-200 hover:scale-105 min-w-0 flex-1 mx-1 ${
                location.pathname === item.path
                  ? 'text-blue-700 bg-blue-50/80'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50/80'
              }`}
            >
              <span className={`text-lg mb-1 group-hover:scale-110 transition-transform duration-200 ${
                location.pathname === item.path ? 'animate-bounce-in' : ''
              }`}>{item.icon}</span>
              <span className="truncate w-full text-center leading-tight">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

// Main App component
function App() {
  const handleHealthLogSubmit = async (data: any) => {
    try {
      await healthLogAPI.createHealthLog({
        pet_id: data.petId,
        log_type: data.logType,
        description: data.description,
        log_date: `${data.date}T${data.time}:00Z`
      });
      alert('Health log submitted successfully!');
    } catch (error) {
      console.error('Error submitting health log:', error);
      alert('Failed to submit health log. Please try again.');
    }
  };

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Navigation />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 pb-20 md:pb-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/pet/:id" element={<PetProfile />} />
            <Route path="/community" element={<Community />} />
            <Route path="/add-pet" element={
              <div className="max-w-2xl mx-auto animate-fade-in">
                <div className="mb-6 sm:mb-8">
                  <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    Add New Pet
                  </h1>
                  <p className="text-gray-600 text-sm sm:text-base">Create a profile for your furry friend</p>
                </div>
                <PetForm />
              </div>
            } />
            <Route path="/health-log" element={
              <div className="max-w-2xl mx-auto animate-fade-in">
                <div className="mb-6 sm:mb-8">
                  <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    Health Log
                  </h1>
                  <p className="text-gray-600 text-sm sm:text-base">Track your pet's health and activities</p>
                </div>
                <HealthLog onSubmit={handleHealthLogSubmit} />
              </div>
            } />
            <Route path="/ai-help" element={
              <div className="max-w-4xl mx-auto animate-fade-in">
                <div className="mb-6 sm:mb-8">
                  <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    AI Pet Care Assistant
                  </h1>
                  <p className="text-gray-600 text-sm sm:text-base">Get personalized recommendations for your pet</p>
                </div>
                <AIRecommendations />
              </div>
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
