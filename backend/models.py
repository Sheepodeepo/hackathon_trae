from sqlalchemy import Column, String, Integer, DateTime, Text, ForeignKey, Boolean, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, nullable=False)
    name = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    pets = relationship("Pet", back_populates="owner")
    posts = relationship("Post", back_populates="author")
    sessions = relationship("UserSession", back_populates="user")

class Pet(Base):
    __tablename__ = "pets"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    breed = Column(String, nullable=False)
    age = Column(Integer, nullable=False)
    photo_url = Column(String, nullable=True)
    weight = Column(Float, nullable=True)
    gender = Column(String, nullable=True)  # 'male', 'female', 'unknown'
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    owner = relationship("User", back_populates="pets")
    health_logs = relationship("HealthLog", back_populates="pet")
    posts = relationship("Post", back_populates="pet")
    care_plans = relationship("CarePlan", back_populates="pet")
    symptom_analyses = relationship("SymptomAnalysis", back_populates="pet")

class HealthLog(Base):
    __tablename__ = "health_logs"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    pet_id = Column(String, ForeignKey("pets.id"), nullable=False)
    log_type = Column(String, nullable=False)  # 'food', 'water', 'symptoms', 'exercise', 'medication', 'weight', 'temperature'
    description = Column(Text, nullable=False)
    value = Column(Float, nullable=True)  # For numeric values like weight, temperature
    unit = Column(String, nullable=True)  # Unit for the value (kg, °C, etc.)
    log_date = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    pet = relationship("Pet", back_populates="health_logs")

class Post(Base):
    __tablename__ = "posts"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    pet_id = Column(String, ForeignKey("pets.id"), nullable=True)
    content = Column(Text, nullable=False)
    image_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    author = relationship("User", back_populates="posts")
    pet = relationship("Pet", back_populates="posts")

class UserSession(Base):
    __tablename__ = "user_sessions"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    token_hash = Column(String, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="sessions")

class CarePlan(Base):
    __tablename__ = "care_plans"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    pet_id = Column(String, ForeignKey("pets.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    schedule = Column(Text, nullable=True)  # JSON string
    milestones = Column(Text, nullable=True)  # JSON string
    status = Column(String, default="active")  # 'active', 'completed', 'paused'
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    pet = relationship("Pet", back_populates="care_plans")

class SymptomAnalysis(Base):
    __tablename__ = "symptom_analyses"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    pet_id = Column(String, ForeignKey("pets.id"), nullable=False)
    symptoms = Column(Text, nullable=False)  # JSON string
    severity = Column(String, nullable=False)  # 'mild', 'moderate', 'severe'
    analysis = Column(Text, nullable=True)
    recommendations = Column(Text, nullable=True)  # JSON string
    urgency = Column(String, default="low")  # 'low', 'medium', 'high', 'emergency'
    vet_required = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    pet = relationship("Pet", back_populates="symptom_analyses")

class PetFriendlyLocation(Base):
    __tablename__ = "pet_friendly_locations"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    address = Column(String, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    category = Column(String, nullable=False)  # 'park', 'restaurant', 'hotel', 'store', 'vet', 'grooming', 'beach', 'trail', 'cafe'
    description = Column(Text, nullable=True)
    phone = Column(String, nullable=True)
    website = Column(String, nullable=True)
    amenities = Column(Text, nullable=True)  # JSON string: ["water_bowls", "leash_free_area", "pet_menu", "outdoor_seating"]
    photos = Column(Text, nullable=True)  # JSON string: ["url1", "url2"]
    avg_rating = Column(Float, default=0.0)
    review_count = Column(Integer, default=0)
    status = Column(String, default="pending")  # 'pending', 'approved', 'rejected'
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    submitter = relationship("User")
    reviews = relationship("LocationReview", back_populates="location")

class LocationReview(Base):
    __tablename__ = "location_reviews"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    location_id = Column(String, ForeignKey("pet_friendly_locations.id"), nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    rating = Column(Float, nullable=False)  # 1-5 rating
    comment = Column(Text, nullable=True)
    photos = Column(Text, nullable=True)  # JSON string: ["url1", "url2"]
    visit_date = Column(DateTime, nullable=True)
    pet_types = Column(Text, nullable=True)  # JSON string: ["dog", "cat"]
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    location = relationship("PetFriendlyLocation", back_populates="reviews")
    reviewer = relationship("User")