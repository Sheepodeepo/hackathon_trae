import openai
import os
from typing import List, Dict, Any, Optional
from datetime import datetime
from abc import ABC, abstractmethod
from enum import Enum

class AIProvider(Enum):
    OPENAI = "openai"
    CLAUDE = "claude"
    GEMINI = "gemini"

class BaseAIProvider(ABC):
    """Abstract base class for AI providers"""
    
    @abstractmethod
    async def generate_recommendations(self, context: str, question: Optional[str] = None) -> str:
        pass
    
    @abstractmethod
    def is_available(self) -> bool:
        pass

class OpenAIProvider(BaseAIProvider):
    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY")
        if self.api_key:
            self.client = openai.OpenAI(api_key=self.api_key)
        else:
            self.client = None
    
    def is_available(self) -> bool:
        return self.client is not None and self.api_key is not None
    
    async def generate_recommendations(self, context: str, question: Optional[str] = None) -> str:
        if not self.is_available():
            raise Exception("OpenAI API key not configured")
        
        if question:
            prompt = f"""
            You are a professional veterinary assistant. Based on the following pet information and health logs, please answer the specific question about this pet.
            
            Pet Information:
            {context}
            
            Question: {question}
            
            Please provide a helpful, accurate response. If the question requires professional veterinary diagnosis, recommend consulting a veterinarian.
            """
        else:
            prompt = f"""
            You are a professional veterinary assistant. Based on the following pet information and health logs, provide 3-5 helpful recommendations for the pet's care and wellbeing.
            
            Pet Information:
            {context}
            
            Please provide practical, actionable recommendations. Focus on:
            1. Daily care routines
            2. Health monitoring
            3. Nutrition advice
            4. Exercise recommendations
            5. When to consult a veterinarian
            
            Format your response as a JSON array of recommendation objects with 'title' and 'description' fields.
            """
        
        response = self.client.chat.completions.create(
            model="gpt-5-mini",
            messages=[
                {"role": "system", "content": "You are a helpful veterinary assistant providing pet care advice. Always recommend consulting a professional veterinarian for serious health concerns."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=500,
            temperature=0.7
        )
        
        return response.choices[0].message.content

class ClaudeProvider(BaseAIProvider):
    def __init__(self):
        self.api_key = os.getenv("ANTHROPIC_API_KEY")
        # Note: anthropic library would be imported here when implemented
        # import anthropic
        # if self.api_key:
        #     self.client = anthropic.Anthropic(api_key=self.api_key)
        self.client = "claude-sonnet-4-20250514"  # Placeholder for future implementation
    
    def is_available(self) -> bool:
        return False  # Disabled until anthropic library is added
        # return self.client is not None and self.api_key is not None
    
    async def generate_recommendations(self, context: str, question: Optional[str] = None) -> str:
        # Placeholder implementation
        raise NotImplementedError("Claude integration coming soon")

class GeminiProvider(BaseAIProvider):
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_API_KEY")
        # Note: google-generativeai library would be imported here when implemented
        # import google.generativeai as genai
        # if self.api_key:
        #     genai.configure(api_key=self.api_key)
        #     self.model = genai.GenerativeModel('gemini-pro')
        self.model = "gemini-2.5-pro"  # Placeholder for future implementation
    
    def is_available(self) -> bool:
        return False  # Disabled until google-generativeai library is added
        # return self.model is not None and self.api_key is not None
    
    async def generate_recommendations(self, context: str, question: Optional[str] = None) -> str:
        # Placeholder implementation
        raise NotImplementedError("Gemini integration coming soon")

class AIService:
    def __init__(self):
        self.providers = {
            AIProvider.OPENAI: OpenAIProvider(),
            AIProvider.CLAUDE: ClaudeProvider(),
            AIProvider.GEMINI: GeminiProvider()
        }
        self.default_provider = AIProvider.OPENAI
    
    def get_available_providers(self) -> List[str]:
        """Return list of available AI providers"""
        return [provider.value for provider, instance in self.providers.items() if instance.is_available()]
    
    def set_default_provider(self, provider: str):
        """Set the default AI provider"""
        try:
            self.default_provider = AIProvider(provider)
        except ValueError:
            raise ValueError(f"Invalid provider: {provider}. Available: {[p.value for p in AIProvider]}")
    
    async def get_pet_recommendations(self, pet_data: Dict[str, Any], health_logs: List[Dict[str, Any]], question: str = None, provider: str = None) -> Dict[str, Any]:
        """
        Generate AI recommendations for pet care based on pet data and health logs
        """
        try:
            # Determine which provider to use
            selected_provider = provider if provider else self.default_provider.value
            
            # Validate provider
            if selected_provider not in [p.value for p in AIProvider]:
                raise ValueError(f"Invalid provider: {selected_provider}")
            
            provider_enum = AIProvider(selected_provider)
            provider_instance = self.providers[provider_enum]
            
            # Check if provider is available
            if not provider_instance.is_available():
                # Fallback to available provider
                available_providers = self.get_available_providers()
                if not available_providers:
                    raise Exception("No AI providers are available")
                
                # Use first available provider
                fallback_provider = AIProvider(available_providers[0])
                provider_instance = self.providers[fallback_provider]
                selected_provider = fallback_provider.value
            
            # Prepare context from pet data and health logs
            context = self._prepare_context(pet_data, health_logs)
            
            # Generate AI response
            ai_response = await provider_instance.generate_recommendations(context, question)
            
            if question:
                return {
                    "success": True,
                    "answer": ai_response,
                    "provider": selected_provider,
                    "timestamp": datetime.now().isoformat()
                }
            else:
                # Try to parse JSON response for recommendations
                try:
                    import json
                    recommendations = json.loads(ai_response)
                    if not isinstance(recommendations, list):
                        raise ValueError("Response is not a list")
                except (json.JSONDecodeError, ValueError):
                    # Fallback to default recommendations if parsing fails
                    recommendations = self._get_default_recommendations(pet_data)
                
                return {
                    "success": True,
                    "recommendations": recommendations,
                    "provider": selected_provider,
                    "timestamp": datetime.now().isoformat()
                }
                
        except Exception as e:
            print(f"AI service error: {e}")
            # Return default recommendations on error
            if question:
                return {
                    "success": False,
                    "answer": "I'm sorry, I couldn't process your question at the moment. Please try again later or consult with a veterinarian for professional advice.",
                    "error": str(e),
                    "provider": selected_provider if 'selected_provider' in locals() else "unknown",
                    "timestamp": datetime.now().isoformat()
                }
            else:
                return {
                    "success": False,
                    "recommendations": self._get_default_recommendations(pet_data),
                    "error": str(e),
                    "provider": selected_provider if 'selected_provider' in locals() else "unknown",
                    "timestamp": datetime.now().isoformat()
                }
    
    def _prepare_context(self, pet_data: Dict[str, Any], health_logs: List[Dict[str, Any]]) -> str:
        """
        Prepare context string from pet data and health logs
        """
        context = f"""
        Pet Name: {pet_data.get('name', 'Unknown')}
        Breed: {pet_data.get('breed', 'Unknown')}
        Age: {pet_data.get('age', 'Unknown')} years
        
        Recent Health Logs:
        """
        
        for log in health_logs[-10:]:  # Last 10 logs
            context += f"- {log.get('log_date', '')}: {log.get('log_type', '').title()} - {log.get('description', '')}\n"
        
        return context
    
    def _get_default_recommendations(self, pet_data: Dict[str, Any]) -> List[Dict[str, str]]:
        """
        Return default recommendations when AI service is unavailable
        """
        return [
            {"title": "Regular Feeding", "description": "Maintain consistent feeding schedule with high-quality pet food."},
            {"title": "Daily Exercise", "description": "Ensure your pet gets adequate daily exercise for their breed and age."},
            {"title": "Health Monitoring", "description": "Monitor your pet's eating, drinking, and bathroom habits daily."},
            {"title": "Veterinary Checkups", "description": "Schedule regular veterinary checkups for preventive care."}
        ]

# Global AI service instance
ai_service = AIService()