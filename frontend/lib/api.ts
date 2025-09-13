const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Types based on backend Pydantic models
export interface Pet {
  id: string;
  name: string;
  breed: string;
  age: number;
  photo_url?: string;
  created_at: string;
}

export interface PetCreate {
  name: string;
  breed: string;
  age: number;
  photo_url?: string;
}

export interface HealthLog {
  id: string;
  pet_id: string;
  log_type: string;
  description: string;
  log_date: string;
  created_at: string;
}

export interface HealthLogCreate {
  pet_id: string;
  log_type: string;
  description: string;
  log_date: string;
}

export interface Post {
  id: string;
  content: string;
  pet_id?: string;
  image_url?: string;
  created_at: string;
  author_name: string;
  pet_name?: string;
}

export interface PostCreate {
  content: string;
  pet_id?: string;
  image_url?: string;
}

export interface AIRecommendationRequest {
  pet_id: string;
  provider?: string;
}

export interface AIQuestionRequest {
  pet_id: string;
  question: string;
  provider?: string;
}

// Base API client
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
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
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Pet endpoints
  async getPets(): Promise<Pet[]> {
    return this.request<Pet[]>('/pets');
  }

  async getPet(petId: string): Promise<Pet> {
    return this.request<Pet>(`/pets/${petId}`);
  }

  async createPet(petData: PetCreate): Promise<Pet> {
    return this.request<Pet>('/pets', {
      method: 'POST',
      body: JSON.stringify(petData),
    });
  }

  async updatePet(petId: string, petData: PetCreate): Promise<Pet> {
    return this.request<Pet>(`/pets/${petId}`, {
      method: 'PUT',
      body: JSON.stringify(petData),
    });
  }

  async deletePet(petId: string): Promise<void> {
    return this.request<void>(`/pets/${petId}`, {
      method: 'DELETE',
    });
  }

  // Health log endpoints
  async getHealthLogs(petId: string): Promise<HealthLog[]> {
    return this.request<HealthLog[]>(`/pets/${petId}/health-logs`);
  }

  async createHealthLog(logData: HealthLogCreate): Promise<HealthLog> {
    return this.request<HealthLog>('/health-logs', {
      method: 'POST',
      body: JSON.stringify(logData),
    });
  }

  async deleteHealthLog(logId: string): Promise<void> {
    return this.request<void>(`/health-logs/${logId}`, {
      method: 'DELETE',
    });
  }

  // AI endpoints
  async getAIProviders(): Promise<{ providers: string[]; default: string }> {
    return this.request<{ providers: string[]; default: string }>('/ai/providers');
  }

  async setDefaultAIProvider(provider: string): Promise<{ message: string }> {
    return this.request<{ message: string }>('/ai/provider', {
      method: 'POST',
      body: JSON.stringify({ provider }),
    });
  }

  async getAIRecommendations(petId: string, provider?: string): Promise<{ recommendations: string; provider: string }> {
    return this.request<{ recommendations: string; provider: string }>(`/ai/recommendations/${petId}`, {
      method: 'POST',
      body: JSON.stringify({ pet_id: petId, provider }),
    });
  }

  async askAIQuestion(request: AIQuestionRequest): Promise<{ answer: string; provider: string }> {
    return this.request<{ answer: string; provider: string }>('/ai/ask', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Community posts endpoints
  async getPosts(): Promise<Post[]> {
    return this.request<Post[]>('/posts');
  }

  async createPost(postData: PostCreate): Promise<Post> {
    return this.request<Post>('/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  }
}

// Export singleton instance
export const apiClient = new ApiClient(API_BASE_URL);

// Export individual API functions for convenience
export const {
  getPets,
  getPet,
  createPet,
  updatePet,
  deletePet,
  getHealthLogs,
  createHealthLog,
  deleteHealthLog,
  getAIProviders,
  setDefaultAIProvider,
  getAIRecommendations,
  askAIQuestion,
  getPosts,
  createPost,
} = apiClient;