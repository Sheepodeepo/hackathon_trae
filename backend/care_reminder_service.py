from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List, Optional
import json

from models import CareReminder, Pet, User

class CareReminderService:
    def __init__(self):
        pass
    
    def create_reminder(self, db: Session, user_id: str, pet_id: str, title: str, 
                       reminder_type: str, due_date: datetime, description: str = None,
                       frequency: str = None, notes: str = None) -> CareReminder:
        """Create a new care reminder"""
        reminder = CareReminder(
            user_id=user_id,
            pet_id=pet_id,
            title=title,
            description=description,
            reminder_type=reminder_type,
            due_date=due_date,
            frequency=frequency,
            notes=notes
        )
        
        db.add(reminder)
        db.commit()
        db.refresh(reminder)
        return reminder
    
    def get_reminders_for_pet(self, db: Session, pet_id: str, user_id: str, 
                             include_completed: bool = False) -> List[CareReminder]:
        """Get all reminders for a specific pet"""
        query = db.query(CareReminder).filter(
            CareReminder.pet_id == pet_id,
            CareReminder.user_id == user_id,
            CareReminder.is_active == True
        )
        
        if not include_completed:
            query = query.filter(CareReminder.is_completed == False)
        
        return query.order_by(CareReminder.due_date.asc()).all()
    
    def get_upcoming_reminders(self, db: Session, user_id: str, days_ahead: int = 7) -> List[CareReminder]:
        """Get upcoming reminders for all user's pets"""
        end_date = datetime.utcnow() + timedelta(days=days_ahead)
        
        return db.query(CareReminder).filter(
            CareReminder.user_id == user_id,
            CareReminder.is_active == True,
            CareReminder.is_completed == False,
            CareReminder.due_date <= end_date
        ).order_by(CareReminder.due_date.asc()).all()
    
    def get_overdue_reminders(self, db: Session, user_id: str) -> List[CareReminder]:
        """Get overdue reminders for all user's pets"""
        return db.query(CareReminder).filter(
            CareReminder.user_id == user_id,
            CareReminder.is_active == True,
            CareReminder.is_completed == False,
            CareReminder.due_date < datetime.utcnow()
        ).order_by(CareReminder.due_date.asc()).all()
    
    def complete_reminder(self, db: Session, reminder_id: str, user_id: str, notes: str = None) -> CareReminder:
        """Mark a reminder as completed"""
        reminder = db.query(CareReminder).filter(
            CareReminder.id == reminder_id,
            CareReminder.user_id == user_id
        ).first()
        
        if not reminder:
            raise ValueError("Reminder not found")
        
        reminder.is_completed = True
        if notes:
            reminder.notes = notes
        
        # If it's a recurring reminder, create the next one
        if reminder.frequency and reminder.frequency != 'once':
            self._create_next_recurring_reminder(db, reminder)
        
        db.commit()
        db.refresh(reminder)
        return reminder
    
    def update_reminder(self, db: Session, reminder_id: str, user_id: str, **kwargs) -> CareReminder:
        """Update a reminder"""
        reminder = db.query(CareReminder).filter(
            CareReminder.id == reminder_id,
            CareReminder.user_id == user_id
        ).first()
        
        if not reminder:
            raise ValueError("Reminder not found")
        
        for key, value in kwargs.items():
            if hasattr(reminder, key):
                setattr(reminder, key, value)
        
        db.commit()
        db.refresh(reminder)
        return reminder
    
    def delete_reminder(self, db: Session, reminder_id: str, user_id: str) -> bool:
        """Delete a reminder (soft delete)"""
        reminder = db.query(CareReminder).filter(
            CareReminder.id == reminder_id,
            CareReminder.user_id == user_id
        ).first()
        
        if not reminder:
            return False
        
        reminder.is_active = False
        db.commit()
        return True
    
    def _create_next_recurring_reminder(self, db: Session, completed_reminder: CareReminder):
        """Create the next reminder in a recurring series"""
        next_due_date = self._calculate_next_due_date(completed_reminder.due_date, completed_reminder.frequency)
        
        if next_due_date:
            next_reminder = CareReminder(
                user_id=completed_reminder.user_id,
                pet_id=completed_reminder.pet_id,
                title=completed_reminder.title,
                description=completed_reminder.description,
                reminder_type=completed_reminder.reminder_type,
                due_date=next_due_date,
                frequency=completed_reminder.frequency,
                notes=None  # Reset notes for new reminder
            )
            
            db.add(next_reminder)
    
    def _calculate_next_due_date(self, current_due_date: datetime, frequency: str) -> Optional[datetime]:
        """Calculate the next due date based on frequency"""
        if frequency == 'daily':
            return current_due_date + timedelta(days=1)
        elif frequency == 'weekly':
            return current_due_date + timedelta(weeks=1)
        elif frequency == 'monthly':
            return current_due_date + timedelta(days=30)  # Approximate
        elif frequency == 'yearly':
            return current_due_date + timedelta(days=365)  # Approximate
        else:
            return None
    
    def get_user_reminders(self, db: Session, user_id: str, pet_id: Optional[str] = None, 
                          reminder_type: Optional[str] = None, status: Optional[str] = None,
                          upcoming_days: Optional[int] = None) -> List[dict]:
        """Get care reminders for a user with optional filters"""
        query = db.query(CareReminder).join(Pet).filter(Pet.user_id == user_id)
        
        if pet_id:
            query = query.filter(CareReminder.pet_id == pet_id)
        
        if reminder_type:
            query = query.filter(CareReminder.reminder_type == reminder_type)
        
        if status:
            query = query.filter(CareReminder.status == status)
        
        if upcoming_days is not None:
            end_date = datetime.now() + timedelta(days=upcoming_days)
            query = query.filter(CareReminder.due_date <= end_date)
        
        reminders = query.order_by(CareReminder.due_date.asc()).all()
        
        return [{
            "id": str(reminder.id),
            "pet_id": str(reminder.pet_id),
            "pet_name": reminder.pet.name,
            "reminder_type": reminder.reminder_type,
            "title": reminder.title,
            "description": reminder.description,
            "due_date": reminder.due_date.isoformat() if reminder.due_date else None,
            "status": reminder.status,
            "frequency": reminder.frequency,
            "frequency_value": reminder.frequency_value,
            "created_at": reminder.created_at.isoformat() if reminder.created_at else None,
            "completed_at": reminder.completed_at.isoformat() if reminder.completed_at else None,
            "completion_notes": reminder.completion_notes
        } for reminder in reminders]

    def get_reminder_stats(self, db: Session, user_id: str, pet_id: Optional[str] = None, days: int = 30) -> dict:
        """Get reminder statistics for a user"""
        query = db.query(CareReminder).join(Pet).filter(Pet.user_id == user_id)
        
        if pet_id:
            query = query.filter(CareReminder.pet_id == pet_id)
        
        # Get date range
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        # Count by status
        total = query.count()
        completed = query.filter(CareReminder.status == "completed").count()
        pending = query.filter(CareReminder.status == "pending").count()
        overdue = query.filter(
            CareReminder.status == "pending",
            CareReminder.due_date < datetime.now()
        ).count()
        
        # Completion rate
        completion_rate = (completed / total * 100) if total > 0 else 0
        
        return {
            "total_reminders": total,
            "completed": completed,
            "pending": pending,
            "overdue": overdue,
            "completion_rate": round(completion_rate, 1),
            "period_days": days
        }

# Create service instance
care_reminder_service = CareReminderService()