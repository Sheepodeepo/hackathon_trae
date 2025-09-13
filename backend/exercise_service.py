from sqlalchemy.orm import Session
from backend.models import ExercisePlan, ExerciseLog, Pet, User
from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
import uuid

class ExerciseService:
    def create_exercise_plan(
        self,
        db: Session,
        pet_id: str,
        plan_name: str,
        exercise_type: str,
        duration_minutes: int,
        intensity: str,
        frequency_per_week: int,
        description: Optional[str] = None,
        goals: Optional[List[str]] = None,
        veterinarian_approved: bool = False
    ) -> Dict[str, Any]:
        """Create a new exercise plan for a pet"""
        plan = ExercisePlan(
            id=str(uuid.uuid4()),
            pet_id=pet_id,
            plan_name=plan_name,
            exercise_type=exercise_type,
            duration_minutes=duration_minutes,
            intensity=intensity,
            frequency_per_week=frequency_per_week,
            description=description,
            goals=goals or [],
            veterinarian_approved=veterinarian_approved,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        db.add(plan)
        db.commit()
        db.refresh(plan)
        
        return self._plan_to_dict(plan)
    
    def get_pet_exercise_plans(
        self,
        db: Session,
        pet_id: str,
        active_only: bool = True
    ) -> List[Dict[str, Any]]:
        """Get all exercise plans for a specific pet"""
        query = db.query(ExercisePlan).filter(
            ExercisePlan.pet_id == pet_id
        )
        
        if active_only:
            query = query.filter(ExercisePlan.is_active == True)
        
        plans = query.order_by(
            ExercisePlan.created_at.desc()
        ).all()
        
        return [self._plan_to_dict(plan) for plan in plans]
    
    def get_user_exercise_plans(
        self,
        db: Session,
        user_id: str,
        pet_id: Optional[str] = None,
        exercise_type: Optional[str] = None,
        intensity: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """Get exercise plans for user's pets"""
        query = db.query(ExercisePlan).join(Pet).filter(
            Pet.user_id == user_id,
            ExercisePlan.is_active == True
        )
        
        if pet_id:
            query = query.filter(ExercisePlan.pet_id == pet_id)
        
        if exercise_type:
            query = query.filter(ExercisePlan.exercise_type == exercise_type)
        
        if intensity:
            query = query.filter(ExercisePlan.intensity == intensity)
        
        plans = query.order_by(
            ExercisePlan.created_at.desc()
        ).all()
        
        return [self._plan_to_dict(plan) for plan in plans]
    
    def log_exercise(
        self,
        db: Session,
        pet_id: str,
        exercise_plan_id: Optional[str],
        exercise_type: str,
        duration_minutes: int,
        intensity: str,
        notes: Optional[str] = None,
        calories_burned: Optional[int] = None,
        distance_km: Optional[float] = None
    ) -> Dict[str, Any]:
        """Log an exercise session"""
        log = ExerciseLog(
            id=str(uuid.uuid4()),
            pet_id=pet_id,
            exercise_plan_id=exercise_plan_id,
            exercise_type=exercise_type,
            duration_minutes=duration_minutes,
            intensity=intensity,
            notes=notes,
            calories_burned=calories_burned,
            distance_km=distance_km,
            date=datetime.utcnow().date(),
            created_at=datetime.utcnow()
        )
        
        db.add(log)
        db.commit()
        db.refresh(log)
        
        return self._log_to_dict(log)
    
    def get_exercise_logs(
        self,
        db: Session,
        pet_id: str,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        exercise_type: Optional[str] = None,
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """Get exercise logs for a pet"""
        query = db.query(ExerciseLog).filter(
            ExerciseLog.pet_id == pet_id
        )
        
        if start_date:
            query = query.filter(ExerciseLog.date >= start_date.date())
        
        if end_date:
            query = query.filter(ExerciseLog.date <= end_date.date())
        
        if exercise_type:
            query = query.filter(ExerciseLog.exercise_type == exercise_type)
        
        logs = query.order_by(
            ExerciseLog.date.desc(),
            ExerciseLog.created_at.desc()
        ).limit(limit).all()
        
        return [self._log_to_dict(log) for log in logs]
    
    def get_exercise_stats(
        self,
        db: Session,
        pet_id: str,
        days: int = 30
    ) -> Dict[str, Any]:
        """Get exercise statistics for a pet"""
        start_date = datetime.utcnow() - timedelta(days=days)
        
        logs = db.query(ExerciseLog).filter(
            ExerciseLog.pet_id == pet_id,
            ExerciseLog.date >= start_date.date()
        ).all()
        
        if not logs:
            return {
                "total_sessions": 0,
                "total_duration_minutes": 0,
                "total_calories_burned": 0,
                "total_distance_km": 0,
                "average_duration_minutes": 0,
                "sessions_per_week": 0,
                "exercise_types": {},
                "intensity_breakdown": {}
            }
        
        total_duration = sum(log.duration_minutes for log in logs)
        total_calories = sum(log.calories_burned or 0 for log in logs)
        total_distance = sum(log.distance_km or 0 for log in logs)
        
        # Exercise type breakdown
        exercise_types = {}
        for log in logs:
            if log.exercise_type in exercise_types:
                exercise_types[log.exercise_type] += 1
            else:
                exercise_types[log.exercise_type] = 1
        
        # Intensity breakdown
        intensity_breakdown = {}
        for log in logs:
            if log.intensity in intensity_breakdown:
                intensity_breakdown[log.intensity] += 1
            else:
                intensity_breakdown[log.intensity] = 1
        
        weeks_in_period = days / 7
        sessions_per_week = len(logs) / weeks_in_period if weeks_in_period > 0 else 0
        
        return {
            "total_sessions": len(logs),
            "total_duration_minutes": total_duration,
            "total_calories_burned": total_calories,
            "total_distance_km": round(total_distance, 2),
            "average_duration_minutes": round(total_duration / len(logs), 1),
            "sessions_per_week": round(sessions_per_week, 1),
            "exercise_types": exercise_types,
            "intensity_breakdown": intensity_breakdown
        }
    
    def update_exercise_plan(
        self,
        db: Session,
        plan_id: str,
        **updates
    ) -> Optional[Dict[str, Any]]:
        """Update an exercise plan"""
        plan = db.query(ExercisePlan).filter(
            ExercisePlan.id == plan_id
        ).first()
        
        if not plan:
            return None
        
        for key, value in updates.items():
            if hasattr(plan, key):
                setattr(plan, key, value)
        
        plan.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(plan)
        
        return self._plan_to_dict(plan)
    
    def deactivate_exercise_plan(
        self,
        db: Session,
        plan_id: str
    ) -> bool:
        """Deactivate an exercise plan"""
        plan = db.query(ExercisePlan).filter(
            ExercisePlan.id == plan_id
        ).first()
        
        if not plan:
            return False
        
        plan.is_active = False
        plan.updated_at = datetime.utcnow()
        db.commit()
        
        return True
    
    def get_weekly_exercise_schedule(
        self,
        db: Session,
        pet_id: str
    ) -> Dict[str, List[Dict[str, Any]]]:
        """Generate a weekly exercise schedule based on active plans"""
        plans = self.get_pet_exercise_plans(db, pet_id, active_only=True)
        
        if not plans:
            return {}
        
        # Days of the week
        days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        schedule = {day: [] for day in days}
        
        for plan in plans:
            frequency = plan["frequency_per_week"]
            if frequency <= 0:
                continue
            
            # Distribute exercises evenly throughout the week
            days_between = 7 / frequency
            
            for i in range(frequency):
                day_index = int(i * days_between) % 7
                day_name = days[day_index]
                
                schedule[day_name].append({
                    "plan_id": plan["id"],
                    "plan_name": plan["plan_name"],
                    "exercise_type": plan["exercise_type"],
                    "duration_minutes": plan["duration_minutes"],
                    "intensity": plan["intensity"],
                    "description": plan["description"]
                })
        
        return schedule
    
    def _plan_to_dict(self, plan: ExercisePlan) -> Dict[str, Any]:
        """Convert ExercisePlan model to dictionary"""
        return {
            "id": plan.id,
            "pet_id": plan.pet_id,
            "plan_name": plan.plan_name,
            "exercise_type": plan.exercise_type,
            "duration_minutes": plan.duration_minutes,
            "intensity": plan.intensity,
            "frequency_per_week": plan.frequency_per_week,
            "description": plan.description,
            "goals": plan.goals,
            "veterinarian_approved": plan.veterinarian_approved,
            "is_active": plan.is_active,
            "created_at": plan.created_at.isoformat(),
            "updated_at": plan.updated_at.isoformat()
        }
    
    def _log_to_dict(self, log: ExerciseLog) -> Dict[str, Any]:
        """Convert ExerciseLog model to dictionary"""
        return {
            "id": log.id,
            "pet_id": log.pet_id,
            "exercise_plan_id": log.exercise_plan_id,
            "exercise_type": log.exercise_type,
            "duration_minutes": log.duration_minutes,
            "intensity": log.intensity,
            "notes": log.notes,
            "calories_burned": log.calories_burned,
            "distance_km": log.distance_km,
            "date": log.date.isoformat(),
            "created_at": log.created_at.isoformat()
        }

# Create service instance
exercise_service = ExerciseService()