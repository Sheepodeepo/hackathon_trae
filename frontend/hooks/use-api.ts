import useSWR from 'swr';
import { apiClient, Pet, HealthLog, Post, PetCreate, HealthLogCreate, PostCreate, AIQuestionRequest } from '@/lib/api';

// Custom hook for pets
export function usePets() {
  const { data, error, isLoading, mutate } = useSWR('/pets', () => apiClient.getPets());
  
  return {
    pets: data,
    isLoading,
    isError: error,
    mutate,
  };
}

// Custom hook for single pet
export function usePet(petId: string | null) {
  const { data, error, isLoading, mutate } = useSWR(
    petId ? `/pets/${petId}` : null,
    () => petId ? apiClient.getPet(petId) : null
  );
  
  return {
    pet: data,
    isLoading,
    isError: error,
    mutate,
  };
}

// Custom hook for health logs
export function useHealthLogs(petId: string | null) {
  const { data, error, isLoading, mutate } = useSWR(
    petId ? `/pets/${petId}/health-logs` : null,
    () => petId ? apiClient.getHealthLogs(petId) : null
  );
  
  return {
    healthLogs: data,
    isLoading,
    isError: error,
    mutate,
  };
}

// Custom hook for community posts
export function usePosts() {
  const { data, error, isLoading, mutate } = useSWR('/posts', () => apiClient.getPosts());
  
  return {
    posts: data,
    isLoading,
    isError: error,
    mutate,
  };
}

// Custom hook for AI providers
export function useAIProviders() {
  const { data, error, isLoading } = useSWR('/ai/providers', () => apiClient.getAIProviders());
  
  return {
    providers: data,
    isLoading,
    isError: error,
  };
}

// Mutation hooks for creating/updating data
export function usePetMutations() {
  const { mutate: mutatePets } = usePets();
  
  const createPet = async (petData: PetCreate) => {
    try {
      const newPet = await apiClient.createPet(petData);
      mutatePets(); // Revalidate pets list
      return newPet;
    } catch (error) {
      throw error;
    }
  };
  
  const updatePet = async (petId: string, petData: PetCreate) => {
    try {
      const updatedPet = await apiClient.updatePet(petId, petData);
      mutatePets(); // Revalidate pets list
      return updatedPet;
    } catch (error) {
      throw error;
    }
  };
  
  const deletePet = async (petId: string) => {
    try {
      await apiClient.deletePet(petId);
      mutatePets(); // Revalidate pets list
    } catch (error) {
      throw error;
    }
  };
  
  return {
    createPet,
    updatePet,
    deletePet,
  };
}

export function useHealthLogMutations(petId: string | null) {
  const { mutate: mutateHealthLogs } = useHealthLogs(petId);
  
  const createHealthLog = async (logData: HealthLogCreate) => {
    try {
      const newLog = await apiClient.createHealthLog(logData);
      mutateHealthLogs(); // Revalidate health logs
      return newLog;
    } catch (error) {
      throw error;
    }
  };
  
  const deleteHealthLog = async (logId: string) => {
    try {
      await apiClient.deleteHealthLog(logId);
      mutateHealthLogs(); // Revalidate health logs
    } catch (error) {
      throw error;
    }
  };
  
  return {
    createHealthLog,
    deleteHealthLog,
  };
}

export function usePostMutations() {
  const { mutate: mutatePosts } = usePosts();
  
  const createPost = async (postData: PostCreate) => {
    try {
      const newPost = await apiClient.createPost(postData);
      mutatePosts(); // Revalidate posts list
      return newPost;
    } catch (error) {
      throw error;
    }
  };
  
  return {
    createPost,
  };
}

// AI interaction hooks
export function useAIMutations() {
  const getRecommendations = async (petId: string, provider?: string) => {
    try {
      return await apiClient.getAIRecommendations(petId, provider);
    } catch (error) {
      throw error;
    }
  };
  
  const askQuestion = async (request: AIQuestionRequest) => {
    try {
      return await apiClient.askAIQuestion(request);
    } catch (error) {
      throw error;
    }
  };
  
  const setDefaultProvider = async (provider: string) => {
    try {
      return await apiClient.setDefaultAIProvider(provider);
    } catch (error) {
      throw error;
    }
  };
  
  return {
    getRecommendations,
    askQuestion,
    setDefaultProvider,
  };
}

// Individual mutation hooks for easier component usage
export function useCreatePet() {
  const { createPet } = usePetMutations();
  return {
    trigger: createPet,
    isMutating: false // SWR doesn't provide this for custom mutations
  };
}

export function useUpdatePet() {
  const { updatePet } = usePetMutations();
  return {
    trigger: updatePet,
    isMutating: false
  };
}

export function useDeletePet() {
  const { deletePet } = usePetMutations();
  return {
    trigger: deletePet,
    isMutating: false
  };
}

export function useCreateHealthLog() {
  const { createHealthLog } = useHealthLogMutations(null);
  return {
    trigger: createHealthLog,
    isMutating: false
  };
}

export function useCreatePost() {
  const { createPost } = usePostMutations();
  return {
    trigger: createPost,
    isMutating: false
  };
}

// AI Recommendations hook
export function useAIRecommendations(petId: string) {
  const { data, error, isLoading, mutate } = useSWR(
    petId ? `/ai/recommendations/${petId}` : null,
    () => petId ? apiClient.getAIRecommendations(petId) : null
  );
  
  return {
    data,
    error,
    isLoading,
    mutate
  };
}

// Community Posts hook (alias for usePosts)
export function useCommunityPosts() {
  return usePosts();
}