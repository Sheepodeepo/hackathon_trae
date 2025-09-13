import React, { useState } from 'react';

const CommunityPage: React.FC = () => {
  const [newPost, setNewPost] = useState('');
  
  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle post submission
    console.log('New post:', newPost);
    setNewPost('');
  };
  
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Community Feed</h1>
        
        {/* Create Post */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Share an update about your pet</h2>
          <form onSubmit={handleSubmitPost}>
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="What's new with your furry friend?"
              className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
            />
            <div className="mt-4 flex justify-between items-center">
              <button
                type="button"
                className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <span className="text-lg">📷</span>
                <span className="text-sm">Add Photo</span>
              </button>
              <button
                type="submit"
                disabled={!newPost.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                Share
              </button>
            </div>
          </form>
        </div>
        
        {/* Community Posts */}
        <div className="space-y-6">
          {/* Sample Post 1 */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-lg">👤</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Sarah Johnson</p>
                  <p className="text-sm text-gray-500">2 hours ago</p>
                </div>
              </div>
              <p className="text-gray-800 mb-3">
                Max had his first swimming lesson today! 🏊‍♂️ He was a bit nervous at first but ended up loving it. 
                Golden Retrievers really are natural swimmers! 💙
              </p>
              <div className="w-full h-48 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                <span className="text-4xl">🏊‍♂️🐕</span>
              </div>
              <div className="flex items-center space-x-4 text-gray-500">
                <button className="flex items-center space-x-1 hover:text-red-500 transition-colors">
                  <span>❤️</span>
                  <span className="text-sm">12</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-blue-500 transition-colors">
                  <span>💬</span>
                  <span className="text-sm">3</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-green-500 transition-colors">
                  <span>🔄</span>
                  <span className="text-sm">Share</span>
                </button>
              </div>
            </div>
          </div>
          
          {/* Sample Post 2 */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-lg">👤</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Mike Chen</p>
                  <p className="text-sm text-gray-500">5 hours ago</p>
                </div>
              </div>
              <p className="text-gray-800 mb-3">
                Luna learned a new trick today - she can now roll over on command! 🎾 
                Training sessions are going so well. Any tips for teaching "play dead"?
              </p>
              <div className="flex items-center space-x-4 text-gray-500">
                <button className="flex items-center space-x-1 hover:text-red-500 transition-colors">
                  <span>❤️</span>
                  <span className="text-sm">8</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-blue-500 transition-colors">
                  <span>💬</span>
                  <span className="text-sm">5</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-green-500 transition-colors">
                  <span>🔄</span>
                  <span className="text-sm">Share</span>
                </button>
              </div>
            </div>
          </div>
          
          {/* Sample Post 3 */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <span className="text-lg">👤</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Emma Davis</p>
                  <p className="text-sm text-gray-500">1 day ago</p>
                </div>
              </div>
              <p className="text-gray-800 mb-3">
                Vet checkup went great! 🏥 Bella is in perfect health and the vet was impressed with her weight management. 
                Thanks to everyone who recommended Dr. Smith's clinic! 🙏
              </p>
              <div className="flex items-center space-x-4 text-gray-500">
                <button className="flex items-center space-x-1 hover:text-red-500 transition-colors">
                  <span>❤️</span>
                  <span className="text-sm">15</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-blue-500 transition-colors">
                  <span>💬</span>
                  <span className="text-sm">7</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-green-500 transition-colors">
                  <span>🔄</span>
                  <span className="text-sm">Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Load More */}
        <div className="mt-8 text-center">
          <button className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
            Load More Posts
          </button>
        </div>
      </div>
    </div>
  );
};

export default CommunityPage;