// API utility functions for Pet Care App

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '/api' 
  : 'http://localhost:8000/api';

// Generic API request function
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Request failed:', error);
    throw error;
  }
}

// Pet-related API functions
export const petAPI = {
  // Get all pets for a user
  async getPets(): Promise<Pet[]> {
    return apiRequest<Pet[]>('/pets');
  },

  // Get a specific pet by ID
  async getPet(petId: string): Promise<Pet> {
    return apiRequest<Pet>(`/pets/${petId}`);
  },

  // Create a new pet
  async createPet(petData: CreatePetRequest): Promise<Pet> {
    return apiRequest<Pet>('/pets', {
      method: 'POST',
      body: JSON.stringify(petData),
    });
  },

  // Update pet information
  async updatePet(petId: string, petData: Partial<Pet>): Promise<Pet> {
    return apiRequest<Pet>(`/pets/${petId}`, {
      method: 'PUT',
      body: JSON.stringify(petData),
    });
  },

  // Delete a pet
  async deletePet(petId: string): Promise<void> {
    return apiRequest<void>(`/pets/${petId}`, {
      method: 'DELETE',
    });
  },
};

// Health log API functions
export const healthLogAPI = {
  // Get health logs for a pet
  async getHealthLogs(petId: string, limit?: number): Promise<HealthLog[]> {
    const params = limit ? `?limit=${limit}` : '';
    return apiRequest<HealthLog[]>(`/pets/${petId}/health-logs${params}`);
  },

  // Create a new health log entry
  async createHealthLog(healthLogData: CreateHealthLogRequest): Promise<HealthLog> {
    return apiRequest<HealthLog>('/health-logs', {
      method: 'POST',
      body: JSON.stringify(healthLogData),
    });
  },

  // Update a health log entry
  async updateHealthLog(logId: string, healthLogData: Partial<HealthLog>): Promise<HealthLog> {
    return apiRequest<HealthLog>(`/health-logs/${logId}`, {
      method: 'PUT',
      body: JSON.stringify(healthLogData),
    });
  },

  // Delete a health log entry
  async deleteHealthLog(logId: string): Promise<void> {
    return apiRequest<void>(`/health-logs/${logId}`, {
      method: 'DELETE',
    });
  },
};

// AI recommendations API functions
export const aiAPI = {
  // Get available AI providers
  async getProviders(): Promise<AIProvidersResponse> {
    return apiRequest<AIProvidersResponse>('/ai/providers');
  },

  // Get AI recommendations for a pet
  async getRecommendations(petId: string, provider?: string): Promise<AIRecommendationsResponse> {
    const params = provider ? `?provider=${provider}` : '';
    return apiRequest<AIRecommendationsResponse>(`/ai/recommendations/${petId}${params}`);
  },

  // Ask a specific question about a pet
  async askQuestion(questionData: AskQuestionRequest): Promise<AIQuestionResponse> {
    return apiRequest<AIQuestionResponse>('/ai/ask', {
      method: 'POST',
      body: JSON.stringify(questionData),
    });
  },
};

// Community/Posts API functions
export const communityAPI = {
  // Get community posts
  async getPosts(limit?: number, offset?: number): Promise<Post[]> {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    if (offset) params.append('offset', offset.toString());
    const queryString = params.toString() ? `?${params.toString()}` : '';
    
    return apiRequest<Post[]>(`/posts${queryString}`);
  },

  // Create a new post
  async createPost(postData: CreatePostRequest): Promise<Post> {
    return apiRequest<Post>('/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  },

  // Like/unlike a post
  async toggleLike(postId: string): Promise<{ liked: boolean; likeCount: number }> {
    return apiRequest<{ liked: boolean; likeCount: number }>(`/posts/${postId}/like`, {
      method: 'POST',
    });
  },

  // Delete a post
  async deletePost(postId: string): Promise<void> {
    return apiRequest<void>(`/posts/${postId}`, {
      method: 'DELETE',
    });
  },
};

// User authentication API functions
export const authAPI = {
  // Register a new user
  async register(userData: RegisterRequest): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  // Login user
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  // Get current user profile
  async getProfile(): Promise<User> {
    return apiRequest<User>('/auth/profile');
  },

  // Logout user
  async logout(): Promise<void> {
    return apiRequest<void>('/auth/logout', {
      method: 'POST',
    });
  },
};

// Type definitions
export interface Pet {
  id: string;
  name: string;
  breed: string;
  age: number;
  photo_url?: string;
  user_id: string;
  created_at: string;
}

export interface CreatePetRequest {
  name: string;
  breed: string;
  age: number;
  photo_url?: string;
}

export interface HealthLog {
  id: string;
  pet_id: string;
  log_type: 'food' | 'water' | 'symptoms' | 'exercise';
  description: string;
  log_date: string;
  created_at: string;
}

export interface CreateHealthLogRequest {
  pet_id: string;
  log_type: 'food' | 'water' | 'symptoms' | 'exercise';
  description: string;
  log_date: string;
}

export interface AIRecommendationsResponse {
  recommendations: {
    id: string;
    title: string;
    description: string;
    confidence: number;
    category: 'health' | 'nutrition' | 'exercise' | 'behavior' | 'general';
  }[];
  confidence: number;
  timestamp: string;
  error?: string;
}

export interface AskQuestionRequest {
  petId: string;
  question: string;
  provider?: 'openai' | 'claude' | 'gemini';
}

export interface AIProvidersResponse {
  available_providers: string[];
  default_provider: string;
  all_providers: string[];
}

export interface AIQuestionResponse {
  answer: string;
  confidence: number;
  timestamp: string;
  provider: string;
}

export interface Post {
  id: string;
  user_id: string;
  pet_id?: string;
  content: string;
  image_url?: string;
  created_at: string;
  author: {
    name: string;
    avatar?: string;
  };
  pet?: {
    name: string;
    breed: string;
  };
  like_count: number;
  comment_count: number;
  liked_by_user: boolean;
}

export interface CreatePostRequest {
  content: string;
  pet_id?: string;
  image_url?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface RegisterRequest {
  email: string;
  name: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// SWR fetcher function
export const fetcher = (url: string) => apiRequest(url);

// Error handling utility
export class APIError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

// Upload file utility (for pet photos)
export async function uploadFile(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });
  
  if (!response.ok) {
    throw new APIError('Failed to upload file', response.status);
  }
  
  return response.json();
}

export default {
  petAPI,
  healthLogAPI,
  aiAPI,
  communityAPI,
  authAPI,
  fetcher,
  uploadFile,
};