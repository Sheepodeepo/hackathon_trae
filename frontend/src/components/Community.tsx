import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Heart, MessageCircle, Share2, Camera, Users, Sparkles, Trash2 } from 'lucide-react';
import { communityAPI } from '../lib/api';

interface Post {
  id: string;
  user_name: string;
  pet_name: string;
  content: string;
  image_url?: string;
  likes: number;
  comments: number;
  created_at: string;
}

interface PostFormData {
  content: string;
  image?: FileList;
}

const Community: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([
    {
      id: 'post1',
      user_name: 'Sarah Johnson',
      pet_name: 'Luna',
      content: 'Luna had her first vet checkup today! Everything looks great and she\'s growing so fast. The vet said she\'s a very healthy puppy. 🐕💕',
      likes: 12,
      comments: 3,
      created_at: '2024-01-15T10:30:00Z'
    },
    {
      id: 'post2',
      user_name: 'Mike Chen',
      pet_name: 'Whiskers',
      content: 'Does anyone have tips for getting cats to drink more water? Whiskers seems to prefer drinking from the faucet rather than his bowl.',
      likes: 8,
      comments: 7,
      created_at: '2024-01-15T09:15:00Z'
    },
    {
      id: 'post3',
      user_name: 'Emma Davis',
      pet_name: 'Rocky',
      content: 'Rocky learned a new trick today! He can now roll over on command. Training sessions have been going so well. 🎾',
      likes: 15,
      comments: 2,
      created_at: '2024-01-14T16:45:00Z'
    }
  ]);

  const [showPostForm, setShowPostForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<PostFormData>();

  const onSubmit = async (data: PostFormData) => {
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newPost: Post = {
        id: `post${Date.now()}`,
        user_name: 'You',
        pet_name: 'Your Pet',
        content: data.content,
        likes: 0,
        comments: 0,
        created_at: new Date().toISOString()
      };
      
      setPosts([newPost, ...posts]);
      reset();
      setShowPostForm(false);
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - postDate.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  const handleLike = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, likes: post.likes + 1 }
        : post
    ));
  };

  const handleDeletePost = async (postId: string) => {
    setIsDeleting(true);
    try {
      // For now, just remove from local state since we're using mock data
      // await communityAPI.deletePost(postId);
      setPosts(posts.filter(post => post.id !== postId));
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Failed to delete post. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 p-4 space-y-8">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl p-3">
              <Users className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Community</h1>
              <p className="text-gray-600 mt-1 flex items-center">
                <Sparkles className="h-4 w-4 mr-2 text-purple-500" />
                Connect with other pet parents
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowPostForm(!showPostForm)}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl hover:from-purple-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-medium"
          >
            {showPostForm ? 'Cancel' : '✨ Share Update'}
          </button>
        </div>
      </div>

      {/* Post Form */}
      {showPostForm && (
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/30 p-8 transform transition-all duration-500 animate-in slide-in-from-top-4">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-gradient-to-r from-green-400 to-blue-500 rounded-xl p-2">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Share an update</h2>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <textarea
                {...register('content', { 
                  required: 'Please write something to share',
                  minLength: { value: 10, message: 'Post must be at least 10 characters long' },
                  maxLength: { value: 500, message: 'Post must be less than 500 characters' }
                })}
                placeholder="What's new with your pet? Share a story, ask for advice, or celebrate a milestone... 🐾"
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-300 resize-none bg-gray-50/50 hover:bg-white"
              />
              {errors.content && (
                <p className="text-red-500 text-sm mt-2 flex items-center">
                  <span className="mr-1">⚠️</span>
                  {errors.content.message}
                </p>
              )}
            </div>
            
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                <Camera className="h-4 w-4 mr-2 text-purple-500" />
                Add Photo (optional)
              </label>
              <input
                {...register('image')}
                type="file"
                accept="image/*"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition-all duration-300 bg-gray-50/50 hover:bg-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
              />
            </div>
            
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => setShowPostForm(false)}
                className="px-6 py-3 text-gray-600 border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-300 font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl hover:from-purple-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none font-medium"
              >
                {isSubmitting ? (
                  <span className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                    Posting...
                  </span>
                ) : (
                  '🚀 Share Post'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Posts Feed */}
      <div className="space-y-6">
        {posts.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-12 text-center">
            <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">🐾</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">No posts yet</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">Be the first to share something with the community! Your fellow pet parents are waiting to hear from you.</p>
            <button
              onClick={() => setShowPostForm(true)}
              className="px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl hover:from-purple-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-medium"
            >
              ✨ Create First Post
            </button>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
              {/* Post Header */}
              <div className="flex items-center space-x-4 mb-6">
                <div className="bg-gradient-to-r from-purple-400 to-blue-400 rounded-full w-12 h-12 flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-sm">
                    {post.user_name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-gray-900 text-lg">{post.user_name}</h3>
                    <span className="text-purple-400">•</span>
                    <span className="text-sm text-purple-600 bg-purple-50 px-2 py-1 rounded-full font-medium">
                      🐾 {post.pet_name}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{formatTimeAgo(post.created_at)}</p>
                </div>
              </div>
              
              {/* Post Content */}
              <div className="mb-6">
                <p className="text-gray-900 leading-relaxed text-lg">{post.content}</p>
                {post.image_url && (
                  <img 
                    src={post.image_url} 
                    alt="Post image" 
                    className="mt-4 rounded-xl max-w-full h-auto shadow-lg hover:shadow-xl transition-shadow duration-300"
                  />
                )}
              </div>
              
              {/* Post Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-8">
                  <button
                    onClick={() => handleLike(post.id)}
                    className="flex items-center space-x-2 text-gray-600 hover:text-red-500 transition-all duration-300 transform hover:scale-110 group"
                  >
                    <Heart className="h-5 w-5 group-hover:fill-current" />
                    <span className="text-sm font-semibold">{post.likes}</span>
                  </button>
                  
                  <button className="flex items-center space-x-2 text-gray-600 hover:text-blue-500 transition-all duration-300 transform hover:scale-110">
                    <MessageCircle className="h-5 w-5" />
                    <span className="text-sm font-semibold">{post.comments}</span>
                  </button>
                  
                  <button className="flex items-center space-x-2 text-gray-600 hover:text-green-500 transition-all duration-300 transform hover:scale-110">
                    <Share2 className="h-5 w-5" />
                    <span className="text-sm font-semibold">Share</span>
                  </button>
                </div>
                
                {/* Delete Button - Only show for user's own posts */}
                {post.user_name === 'You' && (
                  <button
                    onClick={() => setDeleteConfirm(post.id)}
                    className="flex items-center space-x-2 text-gray-400 hover:text-red-500 transition-all duration-300 transform hover:scale-110 group"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="text-sm font-medium">Delete</span>
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      
      {/* Load More */}
      {posts.length > 0 && (
        <div className="text-center">
          <button className="px-8 py-4 text-purple-600 border-2 border-purple-200 rounded-xl hover:bg-purple-50 hover:border-purple-300 transition-all duration-300 transform hover:scale-105 font-medium shadow-lg hover:shadow-xl bg-white/80 backdrop-blur-sm">
            ✨ Load More Posts
          </button>
        </div>
      )}
      
      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Post</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to delete this post? This action cannot be undone.</p>
            <div className="flex space-x-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeletePost(deleteConfirm)}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Community;