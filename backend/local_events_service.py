from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from models import LocalEvent, EventParticipant, Pet, User
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import uuid

class LocalEventsService:
    def __init__(self):
        self.event_types = [
            'dog_park_meetup',
            'pet_training_class',
            'adoption_event',
            'pet_show',
            'charity_walk',
            'grooming_workshop',
            'veterinary_clinic',
            'pet_photography',
            'agility_training',
            'socialization_group'
        ]
    
    def create_event(self, db: Session, organizer_id: str, **event_data) -> Dict:
        """Create a new local event"""
        event = LocalEvent(
            id=str(uuid.uuid4()),
            organizer_id=organizer_id,
            title=event_data['title'],
            description=event_data.get('description', ''),
            event_type=event_data['event_type'],
            start_time=event_data['start_time'],
            end_time=event_data['end_time'],
            location_name=event_data['location_name'],
            address=event_data['address'],
            latitude=event_data.get('latitude'),
            longitude=event_data.get('longitude'),
            max_participants=event_data.get('max_participants'),
            registration_fee=event_data.get('registration_fee', 0.0),
            pet_types_allowed=event_data.get('pet_types_allowed', []),
            age_restrictions=event_data.get('age_restrictions'),
            special_requirements=event_data.get('special_requirements'),
            contact_info=event_data.get('contact_info'),
            is_recurring=event_data.get('is_recurring', False),
            recurrence_pattern=event_data.get('recurrence_pattern'),
            status='active',
            created_at=datetime.utcnow()
        )
        
        db.add(event)
        db.commit()
        db.refresh(event)
        
        return self._event_to_dict(event)
    
    def get_events(self, db: Session, 
                   latitude: Optional[float] = None,
                   longitude: Optional[float] = None,
                   radius_km: float = 50.0,
                   event_type: Optional[str] = None,
                   start_date: Optional[datetime] = None,
                   end_date: Optional[datetime] = None,
                   pet_type: Optional[str] = None,
                   limit: int = 50) -> List[Dict]:
        """Get local events with filters"""
        query = db.query(LocalEvent).filter(
            LocalEvent.is_active == True,
            LocalEvent.start_time >= datetime.utcnow()
        )
        
        # Filter by event type
        if event_type:
            query = query.filter(LocalEvent.event_type == event_type)
        
        # Filter by date range
        if start_date:
            query = query.filter(LocalEvent.start_time >= start_date)
        if end_date:
            query = query.filter(LocalEvent.end_time <= end_date)
        
        # Filter by pet type
        if pet_type:
            query = query.filter(
                or_(
                    LocalEvent.pet_types_allowed.is_(None),
                    LocalEvent.pet_types_allowed.contains([pet_type])
                )
            )
        
        # TODO: Add location-based filtering when needed
        # For now, we'll order by start time
        events = query.order_by(LocalEvent.start_time).limit(limit).all()
        
        result = []
        for event in events:
            event_dict = self._event_to_dict(event)
            
            # Add participant count
            participant_count = db.query(EventParticipant).filter(
                EventParticipant.event_id == event.id,
                EventParticipant.status == 'confirmed'
            ).count()
            event_dict['participant_count'] = participant_count
            event_dict['spots_available'] = (
                event.max_participants - participant_count 
                if event.max_participants else None
            )
            
            result.append(event_dict)
        
        return result
    
    def get_event_details(self, db: Session, event_id: str) -> Optional[Dict]:
        """Get detailed information about a specific event"""
        event = db.query(LocalEvent).filter(LocalEvent.id == event_id).first()
        if not event:
            return None
        
        event_dict = self._event_to_dict(event)
        
        # Add participant information
        participants = db.query(EventParticipant).join(Pet).join(User).filter(
            EventParticipant.event_id == event_id,
            EventParticipant.status == 'confirmed'
        ).all()
        
        event_dict['participants'] = [
            {
                'id': p.id,
                'pet_name': p.pet.name,
                'pet_species': p.pet.species,
                'owner_name': p.pet.user.username,
                'registered_at': p.registered_at.isoformat()
            }
            for p in participants
        ]
        
        event_dict['participant_count'] = len(participants)
        event_dict['spots_available'] = (
            event.max_participants - len(participants) 
            if event.max_participants else None
        )
        
        return event_dict
    
    def register_for_event(self, db: Session, event_id: str, pet_id: str, notes: Optional[str] = None) -> Dict:
        """Register a pet for an event"""
        # Check if event exists and is active
        event = db.query(LocalEvent).filter(
            LocalEvent.id == event_id,
            LocalEvent.is_active == True,
            LocalEvent.start_time > datetime.utcnow()
        ).first()
        
        if not event:
            raise ValueError("Event not found or not available for registration")
        
        # Check if pet is already registered
        existing_registration = db.query(EventParticipant).filter(
            EventParticipant.event_id == event_id,
            EventParticipant.pet_id == pet_id
        ).first()
        
        if existing_registration:
            if existing_registration.status == 'confirmed':
                raise ValueError("Pet is already registered for this event")
            else:
                # Update existing registration
                existing_registration.status = 'confirmed'
                existing_registration.notes = notes
                existing_registration.registered_at = datetime.utcnow()
                db.commit()
                return self._participant_to_dict(existing_registration)
        
        # Check if event is full
        if event.max_participants:
            current_participants = db.query(EventParticipant).filter(
                EventParticipant.event_id == event_id,
                EventParticipant.status == 'confirmed'
            ).count()
            
            if current_participants >= event.max_participants:
                raise ValueError("Event is full")
        
        # Check pet type restrictions
        pet = db.query(Pet).filter(Pet.id == pet_id).first()
        if not pet:
            raise ValueError("Pet not found")
        
        if event.pet_types_allowed and pet.species not in event.pet_types_allowed:
            raise ValueError(f"This event does not allow {pet.species}s")
        
        # Create new registration
        participant = EventParticipant(
            id=str(uuid.uuid4()),
            event_id=event_id,
            pet_id=pet_id,
            status='confirmed',
            notes=notes,
            registered_at=datetime.utcnow()
        )
        
        db.add(participant)
        db.commit()
        db.refresh(participant)
        
        return self._participant_to_dict(participant)
    
    def cancel_registration(self, db: Session, event_id: str, pet_id: str) -> bool:
        """Cancel a pet's registration for an event"""
        participant = db.query(EventParticipant).filter(
            EventParticipant.event_id == event_id,
            EventParticipant.pet_id == pet_id
        ).first()
        
        if not participant:
            return False
        
        participant.status = 'cancelled'
        participant.cancelled_at = datetime.utcnow()
        db.commit()
        
        return True
    
    def get_user_events(self, db: Session, user_id: str, include_past: bool = False) -> List[Dict]:
        """Get events that a user's pets are registered for"""
        query = db.query(EventParticipant).join(Pet).join(LocalEvent).filter(
            Pet.user_id == user_id,
            EventParticipant.status == 'confirmed'
        )
        
        if not include_past:
            query = query.filter(LocalEvent.start_time >= datetime.utcnow())
        
        participants = query.order_by(LocalEvent.start_time).all()
        
        result = []
        for participant in participants:
            event_dict = self._event_to_dict(participant.event)
            event_dict['registration_info'] = {
                'pet_name': participant.pet.name,
                'registered_at': participant.registered_at.isoformat(),
                'notes': participant.notes
            }
            result.append(event_dict)
        
        return result
    
    def update_event(self, db: Session, event_id: str, organizer_id: str, **update_data) -> Optional[Dict]:
        """Update an event (only by organizer)"""
        event = db.query(LocalEvent).filter(
            LocalEvent.id == event_id,
            LocalEvent.organizer_id == organizer_id
        ).first()
        
        if not event:
            return None
        
        # Update allowed fields
        allowed_fields = [
            'title', 'description', 'location_name', 'address',
            'max_participants', 'registration_fee', 'pet_types_allowed',
            'age_restrictions', 'special_requirements', 'contact_info'
        ]
        
        for field, value in update_data.items():
            if field in allowed_fields and hasattr(event, field):
                setattr(event, field, value)
        
        event.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(event)
        
        return self._event_to_dict(event)
    
    def cancel_event(self, db: Session, event_id: str, organizer_id: str) -> bool:
        """Cancel an event (only by organizer)"""
        event = db.query(LocalEvent).filter(
            LocalEvent.id == event_id,
            LocalEvent.organizer_id == organizer_id
        ).first()
        
        if not event:
            return False
        
        event.status = 'cancelled'
        event.updated_at = datetime.utcnow()
        
        # Cancel all registrations
        db.query(EventParticipant).filter(
            EventParticipant.event_id == event_id,
            EventParticipant.status == 'confirmed'
        ).update({
            'status': 'cancelled',
            'cancelled_at': datetime.utcnow()
        })
        
        db.commit()
        return True
    
    def get_event_statistics(self, db: Session, organizer_id: str) -> Dict:
        """Get statistics for events organized by a user"""
        total_events = db.query(LocalEvent).filter(
            LocalEvent.organizer_id == organizer_id
        ).count()
        
        active_events = db.query(LocalEvent).filter(
            LocalEvent.organizer_id == organizer_id,
            LocalEvent.status == 'active',
            LocalEvent.start_time >= datetime.utcnow()
        ).count()
        
        past_events = db.query(LocalEvent).filter(
            LocalEvent.organizer_id == organizer_id,
            LocalEvent.end_time < datetime.utcnow()
        ).count()
        
        total_participants = db.query(func.count(EventParticipant.id)).join(LocalEvent).filter(
            LocalEvent.organizer_id == organizer_id,
            EventParticipant.status == 'confirmed'
        ).scalar() or 0
        
        return {
            'total_events': total_events,
            'active_events': active_events,
            'past_events': past_events,
            'total_participants': total_participants,
            'average_participants': round(total_participants / total_events if total_events > 0 else 0, 1)
        }
    
    def _event_to_dict(self, event: LocalEvent) -> Dict:
        """Convert LocalEvent object to dictionary"""
        return {
            'id': event.id,
            'organizer_id': event.organizer_id,
            'title': event.title,
            'description': event.description,
            'event_type': event.event_type,
            'start_time': event.start_time.isoformat(),
            'end_time': event.end_time.isoformat(),
            'location_name': event.location_name,
            'address': event.address,
            'latitude': event.latitude,
            'longitude': event.longitude,
            'max_participants': event.max_participants,
            'registration_fee': float(event.registration_fee) if event.registration_fee else 0.0,
            'pet_types_allowed': event.pet_types_allowed,
            'age_restrictions': event.age_restrictions,
            'special_requirements': event.special_requirements,
            'contact_info': event.contact_info,
            'is_recurring': event.is_recurring,
            'recurrence_pattern': event.recurrence_pattern,
            'status': event.status,
            'created_at': event.created_at.isoformat(),
            'updated_at': event.updated_at.isoformat() if event.updated_at else None
        }
    
    def _participant_to_dict(self, participant: EventParticipant) -> Dict:
        """Convert EventParticipant object to dictionary"""
        return {
            'id': participant.id,
            'event_id': participant.event_id,
            'pet_id': participant.pet_id,
            'status': participant.status,
            'notes': participant.notes,
            'registered_at': participant.registered_at.isoformat(),
            'cancelled_at': participant.cancelled_at.isoformat() if participant.cancelled_at else None
        }

# Create service instance
local_events_service = LocalEventsService()