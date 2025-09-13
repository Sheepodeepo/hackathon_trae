from sqlalchemy.orm import Session
from backend.models import DietRecommendation, Pet, User
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
import uuid

class DietRecommendationService:
    def create_recommendation(
        self,
        db: Session,
        pet_id: str,
        food_type: str,
        brand: str,
        amount_per_day: float,
        feeding_frequency: int,
        calories_per_day: int,
        ingredients: List[str],
        nutritional_info: Dict[str, Any],
        special_instructions: Optional[str] = None,
        veterinarian_approved: bool = False
    ) -> Dict[str, Any]:
        """Create a new diet recommendation for a pet"""
        recommendation = DietRecommendation(
            id=str(uuid.uuid4()),
            pet_id=pet_id,
            food_type=food_type,
            brand=brand,
            amount_per_day=amount_per_day,
            feeding_frequency=feeding_frequency,
            calories_per_day=calories_per_day,
            ingredients=ingredients,
            nutritional_info=nutritional_info,
            special_instructions=special_instructions,
            veterinarian_approved=veterinarian_approved,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        db.add(recommendation)
        db.commit()
        db.refresh(recommendation)
        
        return self._recommendation_to_dict(recommendation)
    
    def get_pet_recommendations(
        self,
        db: Session,
        pet_id: str,
        active_only: bool = True
    ) -> List[Dict[str, Any]]:
        """Get all diet recommendations for a specific pet"""
        query = db.query(DietRecommendation).filter(
            DietRecommendation.pet_id == pet_id
        )
        
        if active_only:
            query = query.filter(DietRecommendation.is_active == True)
        
        recommendations = query.order_by(
            DietRecommendation.created_at.desc()
        ).all()
        
        return [self._recommendation_to_dict(rec) for rec in recommendations]
    
    def get_user_recommendations(
        self,
        db: Session,
        user_id: str,
        pet_id: Optional[str] = None,
        food_type: Optional[str] = None,
        veterinarian_approved: Optional[bool] = None
    ) -> List[Dict[str, Any]]:
        """Get diet recommendations for user's pets"""
        query = db.query(DietRecommendation).join(Pet).filter(
            Pet.user_id == user_id,
            DietRecommendation.is_active == True
        )
        
        if pet_id:
            query = query.filter(DietRecommendation.pet_id == pet_id)
        
        if food_type:
            query = query.filter(DietRecommendation.food_type == food_type)
        
        if veterinarian_approved is not None:
            query = query.filter(
                DietRecommendation.veterinarian_approved == veterinarian_approved
            )
        
        recommendations = query.order_by(
            DietRecommendation.created_at.desc()
        ).all()
        
        return [self._recommendation_to_dict(rec) for rec in recommendations]
    
    def update_recommendation(
        self,
        db: Session,
        recommendation_id: str,
        **updates
    ) -> Optional[Dict[str, Any]]:
        """Update a diet recommendation"""
        recommendation = db.query(DietRecommendation).filter(
            DietRecommendation.id == recommendation_id
        ).first()
        
        if not recommendation:
            return None
        
        for key, value in updates.items():
            if hasattr(recommendation, key):
                setattr(recommendation, key, value)
        
        recommendation.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(recommendation)
        
        return self._recommendation_to_dict(recommendation)
    
    def deactivate_recommendation(
        self,
        db: Session,
        recommendation_id: str
    ) -> bool:
        """Deactivate a diet recommendation"""
        recommendation = db.query(DietRecommendation).filter(
            DietRecommendation.id == recommendation_id
        ).first()
        
        if not recommendation:
            return False
        
        recommendation.is_active = False
        recommendation.updated_at = datetime.utcnow()
        db.commit()
        
        return True
    
    def get_nutritional_analysis(
        self,
        db: Session,
        pet_id: str,
        days: int = 7
    ) -> Dict[str, Any]:
        """Get nutritional analysis for a pet's current diet"""
        # Get active recommendations
        recommendations = self.get_pet_recommendations(db, pet_id, active_only=True)
        
        if not recommendations:
            return {
                "total_calories_per_day": 0,
                "total_amount_per_day": 0,
                "feeding_frequency": 0,
                "nutritional_breakdown": {},
                "recommendations_count": 0
            }
        
        total_calories = sum(rec["calories_per_day"] for rec in recommendations)
        total_amount = sum(rec["amount_per_day"] for rec in recommendations)
        avg_frequency = sum(rec["feeding_frequency"] for rec in recommendations) / len(recommendations)
        
        # Aggregate nutritional info
        nutritional_breakdown = {}
        for rec in recommendations:
            for nutrient, value in rec["nutritional_info"].items():
                if nutrient in nutritional_breakdown:
                    nutritional_breakdown[nutrient] += value
                else:
                    nutritional_breakdown[nutrient] = value
        
        return {
            "total_calories_per_day": total_calories,
            "total_amount_per_day": total_amount,
            "average_feeding_frequency": round(avg_frequency, 1),
            "nutritional_breakdown": nutritional_breakdown,
            "recommendations_count": len(recommendations),
            "veterinarian_approved_count": sum(
                1 for rec in recommendations if rec["veterinarian_approved"]
            )
        }
    
    def generate_feeding_schedule(
        self,
        db: Session,
        pet_id: str
    ) -> List[Dict[str, Any]]:
        """Generate a feeding schedule based on active recommendations"""
        recommendations = self.get_pet_recommendations(db, pet_id, active_only=True)
        
        if not recommendations:
            return []
        
        schedule = []
        for rec in recommendations:
            frequency = rec["feeding_frequency"]
            amount_per_feeding = rec["amount_per_day"] / frequency
            
            # Generate feeding times throughout the day
            hours_between_feedings = 24 / frequency
            
            for i in range(frequency):
                feeding_time = int(8 + (i * hours_between_feedings))  # Start at 8 AM
                if feeding_time >= 24:
                    feeding_time -= 24
                
                schedule.append({
                    "time": f"{feeding_time:02d}:00",
                    "food_type": rec["food_type"],
                    "brand": rec["brand"],
                    "amount": round(amount_per_feeding, 2),
                    "calories": round(rec["calories_per_day"] / frequency),
                    "special_instructions": rec["special_instructions"]
                })
        
        # Sort by time
        schedule.sort(key=lambda x: x["time"])
        return schedule
    
    def _recommendation_to_dict(self, recommendation: DietRecommendation) -> Dict[str, Any]:
        """Convert DietRecommendation model to dictionary"""
        return {
            "id": recommendation.id,
            "pet_id": recommendation.pet_id,
            "food_type": recommendation.food_type,
            "brand": recommendation.brand,
            "amount_per_day": recommendation.amount_per_day,
            "feeding_frequency": recommendation.feeding_frequency,
            "calories_per_day": recommendation.calories_per_day,
            "ingredients": recommendation.ingredients,
            "nutritional_info": recommendation.nutritional_info,
            "special_instructions": recommendation.special_instructions,
            "veterinarian_approved": recommendation.veterinarian_approved,
            "is_active": recommendation.is_active,
            "created_at": recommendation.created_at.isoformat(),
            "updated_at": recommendation.updated_at.isoformat()
        }

# Create service instance
diet_recommendation_service = DietRecommendationService()