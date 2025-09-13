from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from backend.models import Pet, PetMatch, User
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import uuid
import math

class PetMatchingService:
    def __init__(self):
        self.compatibility_weights = {
            'species': 0.3,
            'size': 0.2,
            'age': 0.15,
            'energy_level': 0.15,
            'temperament': 0.1,
            'location': 0.1
        }
    
    def find_compatible_pets(self, db: Session, pet_id: str, radius_km: float = 50.0, limit: int = 20) -> List[Dict]:
        """Find compatible pets for matching"""
        # Get the source pet
        source_pet = db.query(Pet).filter(Pet.id == pet_id).first()
        if not source_pet:
            return []
        
        # Get potential matches (exclude same owner and already matched pets)
        existing_matches = db.query(PetMatch.matched_pet_id).filter(
            or_(
                PetMatch.pet_id == pet_id,
                PetMatch.matched_pet_id == pet_id
            )
        ).subquery()
        
        potential_matches = db.query(Pet).join(User).filter(
            Pet.id != pet_id,
            Pet.user_id != source_pet.user_id,
            Pet.is_available_for_matching == True,
            ~Pet.id.in_(existing_matches)
        ).all()
        
        # Calculate compatibility scores
        matches = []
        for pet in potential_matches:
            score = self._calculate_compatibility_score(source_pet, pet)
            if score > 0.5:  # Minimum compatibility threshold
                matches.append({
                    'pet_id': pet.id,
                    'pet_name': pet.name,
                    'species': pet.species,
                    'breed': pet.breed,
                    'age': pet.age,
                    'size': pet.size,
                    'energy_level': pet.energy_level,
                    'temperament': pet.temperament,
                    'owner_name': pet.user.username,
                    'compatibility_score': round(score * 100, 1),
                    'match_reasons': self._get_match_reasons(source_pet, pet)
                })
        
        # Sort by compatibility score
        matches.sort(key=lambda x: x['compatibility_score'], reverse=True)
        return matches[:limit]
    
    def create_pet_match(self, db: Session, pet_id: str, matched_pet_id: str, match_type: str = 'playdate') -> Dict:
        """Create a new pet match"""
        # Check if match already exists
        existing_match = db.query(PetMatch).filter(
            or_(
                and_(PetMatch.pet_id == pet_id, PetMatch.matched_pet_id == matched_pet_id),
                and_(PetMatch.pet_id == matched_pet_id, PetMatch.matched_pet_id == pet_id)
            )
        ).first()
        
        if existing_match:
            return self._pet_match_to_dict(existing_match)
        
        # Calculate compatibility score
        pet1 = db.query(Pet).filter(Pet.id == pet_id).first()
        pet2 = db.query(Pet).filter(Pet.id == matched_pet_id).first()
        
        if not pet1 or not pet2:
            raise ValueError("One or both pets not found")
        
        compatibility_score = self._calculate_compatibility_score(pet1, pet2)
        
        # Create new match
        pet_match = PetMatch(
            id=str(uuid.uuid4()),
            pet_id=pet_id,
            matched_pet_id=matched_pet_id,
            match_type=match_type,
            compatibility_score=compatibility_score,
            status='pending',
            created_at=datetime.utcnow()
        )
        
        db.add(pet_match)
        db.commit()
        db.refresh(pet_match)
        
        return self._pet_match_to_dict(pet_match)
    
    def get_pet_matches(self, db: Session, pet_id: str, status: Optional[str] = None) -> List[Dict]:
        """Get matches for a specific pet"""
        query = db.query(PetMatch).filter(
            or_(
                PetMatch.pet_id == pet_id,
                PetMatch.matched_pet_id == pet_id
            )
        )
        
        if status:
            query = query.filter(PetMatch.status == status)
        
        matches = query.order_by(PetMatch.created_at.desc()).all()
        return [self._pet_match_to_dict(match) for match in matches]
    
    def update_match_status(self, db: Session, match_id: str, status: str, notes: Optional[str] = None) -> Dict:
        """Update the status of a pet match"""
        pet_match = db.query(PetMatch).filter(PetMatch.id == match_id).first()
        if not pet_match:
            raise ValueError("Match not found")
        
        pet_match.status = status
        if notes:
            pet_match.notes = notes
        pet_match.updated_at = datetime.utcnow()
        
        db.commit()
        db.refresh(pet_match)
        
        return self._pet_match_to_dict(pet_match)
    
    def get_match_statistics(self, db: Session, pet_id: str) -> Dict:
        """Get matching statistics for a pet"""
        total_matches = db.query(PetMatch).filter(
            or_(
                PetMatch.pet_id == pet_id,
                PetMatch.matched_pet_id == pet_id
            )
        ).count()
        
        successful_matches = db.query(PetMatch).filter(
            or_(
                PetMatch.pet_id == pet_id,
                PetMatch.matched_pet_id == pet_id
            ),
            PetMatch.status == 'accepted'
        ).count()
        
        pending_matches = db.query(PetMatch).filter(
            or_(
                PetMatch.pet_id == pet_id,
                PetMatch.matched_pet_id == pet_id
            ),
            PetMatch.status == 'pending'
        ).count()
        
        avg_compatibility = db.query(func.avg(PetMatch.compatibility_score)).filter(
            or_(
                PetMatch.pet_id == pet_id,
                PetMatch.matched_pet_id == pet_id
            )
        ).scalar() or 0
        
        return {
            'total_matches': total_matches,
            'successful_matches': successful_matches,
            'pending_matches': pending_matches,
            'success_rate': round((successful_matches / total_matches * 100) if total_matches > 0 else 0, 1),
            'average_compatibility': round(avg_compatibility * 100, 1)
        }
    
    def _calculate_compatibility_score(self, pet1: Pet, pet2: Pet) -> float:
        """Calculate compatibility score between two pets"""
        score = 0.0
        
        # Species compatibility
        if pet1.species == pet2.species:
            score += self.compatibility_weights['species']
        elif self._are_species_compatible(pet1.species, pet2.species):
            score += self.compatibility_weights['species'] * 0.7
        
        # Size compatibility
        size_score = self._calculate_size_compatibility(pet1.size, pet2.size)
        score += self.compatibility_weights['size'] * size_score
        
        # Age compatibility
        age_score = self._calculate_age_compatibility(pet1.age, pet2.age)
        score += self.compatibility_weights['age'] * age_score
        
        # Energy level compatibility
        energy_score = self._calculate_energy_compatibility(pet1.energy_level, pet2.energy_level)
        score += self.compatibility_weights['energy_level'] * energy_score
        
        # Temperament compatibility
        temperament_score = self._calculate_temperament_compatibility(pet1.temperament, pet2.temperament)
        score += self.compatibility_weights['temperament'] * temperament_score
        
        return min(score, 1.0)
    
    def _are_species_compatible(self, species1: str, species2: str) -> bool:
        """Check if two species are compatible"""
        compatible_pairs = [
            ('dog', 'cat'),
            ('rabbit', 'guinea_pig'),
            ('bird', 'bird')
        ]
        
        pair = tuple(sorted([species1.lower(), species2.lower()]))
        return pair in [tuple(sorted(cp)) for cp in compatible_pairs]
    
    def _calculate_size_compatibility(self, size1: str, size2: str) -> float:
        """Calculate size compatibility score"""
        size_order = {'small': 1, 'medium': 2, 'large': 3, 'extra_large': 4}
        
        s1 = size_order.get(size1, 2)
        s2 = size_order.get(size2, 2)
        
        diff = abs(s1 - s2)
        if diff == 0:
            return 1.0
        elif diff == 1:
            return 0.8
        elif diff == 2:
            return 0.5
        else:
            return 0.2
    
    def _calculate_age_compatibility(self, age1: int, age2: int) -> float:
        """Calculate age compatibility score"""
        age_diff = abs(age1 - age2)
        if age_diff <= 1:
            return 1.0
        elif age_diff <= 3:
            return 0.8
        elif age_diff <= 5:
            return 0.6
        else:
            return 0.3
    
    def _calculate_energy_compatibility(self, energy1: str, energy2: str) -> float:
        """Calculate energy level compatibility score"""
        energy_order = {'low': 1, 'medium': 2, 'high': 3}
        
        e1 = energy_order.get(energy1, 2)
        e2 = energy_order.get(energy2, 2)
        
        diff = abs(e1 - e2)
        if diff == 0:
            return 1.0
        elif diff == 1:
            return 0.7
        else:
            return 0.4
    
    def _calculate_temperament_compatibility(self, temp1: str, temp2: str) -> float:
        """Calculate temperament compatibility score"""
        compatible_temperaments = {
            'friendly': ['friendly', 'playful', 'calm'],
            'playful': ['playful', 'friendly', 'energetic'],
            'calm': ['calm', 'friendly', 'gentle'],
            'energetic': ['energetic', 'playful'],
            'gentle': ['gentle', 'calm', 'friendly'],
            'protective': ['protective', 'loyal'],
            'independent': ['independent', 'calm']
        }
        
        if temp1 == temp2:
            return 1.0
        elif temp2 in compatible_temperaments.get(temp1, []):
            return 0.8
        else:
            return 0.5
    
    def _get_match_reasons(self, pet1: Pet, pet2: Pet) -> List[str]:
        """Get reasons why two pets are compatible"""
        reasons = []
        
        if pet1.species == pet2.species:
            reasons.append(f"Both are {pet1.species}s")
        
        if pet1.size == pet2.size:
            reasons.append(f"Similar size ({pet1.size})")
        
        if abs(pet1.age - pet2.age) <= 2:
            reasons.append("Similar age")
        
        if pet1.energy_level == pet2.energy_level:
            reasons.append(f"Matching energy level ({pet1.energy_level})")
        
        if pet1.temperament == pet2.temperament:
            reasons.append(f"Compatible temperament ({pet1.temperament})")
        
        return reasons
    
    def _pet_match_to_dict(self, pet_match: PetMatch) -> Dict:
        """Convert PetMatch object to dictionary"""
        return {
            'id': pet_match.id,
            'pet_id': pet_match.pet_id,
            'matched_pet_id': pet_match.matched_pet_id,
            'match_type': pet_match.match_type,
            'compatibility_score': round(pet_match.compatibility_score * 100, 1),
            'status': pet_match.status,
            'notes': pet_match.notes,
            'created_at': pet_match.created_at.isoformat(),
            'updated_at': pet_match.updated_at.isoformat() if pet_match.updated_at else None
        }

# Create service instance
pet_matching_service = PetMatchingService()